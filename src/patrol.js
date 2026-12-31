import { sim } from './simge.js?v=187';
import { BOY } from './yerlesim.js?v=187';
// Pati Kalesi — devriye kedileri (görsel), esir patronun zindana götürülmesi ve zindan nöbetçileri.
// Game sınıfına karıştırılır. Ekonomiye etkisi yok; amaç haritada hareket.
import * as THREE from 'three';
import { isaret } from './blender3d.js?v=187';
import { merge, P, S, C, mesh, vcMat } from './models.js?v=187';
import { buildSoldier } from './army.js?v=187';
import { ENEMY, SLOTS } from './data.js?v=187';
import * as M from './models.js?v=187';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (a, b) => a + Math.random() * (b - a);
const angDamp = (a, b, l, dt) => { const d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * (1 - Math.exp(-l * dt)); };
const MAT = vcMat();
const MERKEZ = { x: 2, z: -5 };
// devriye bölgeleri: hangi binaların çevresinde gezerler
// v175: her mahallenin kendi devriyesi var, bölgenin çevresini halka hâlinde dolaşır
const DEVRIYE = [
  { id: 'liman', list: ['liman'], sabit: [[-21, 57.6], [-14.5, 57.2], [-8, 57.6]] },
  { id: 'orman', list: ['kereste', 'oduncu'] },
  { id: 'tarla', list: ['degirmen', 'tarla', 'ahir', 'kumes'] },
  { id: 'carsi', list: ['pazar', 'suthane', 'firin', 'kasap'] },
  { id: 'bahce', list: ['arici', 'meyve', 'cay', 'bag'] },
  { id: 'usta', list: ['anit', 'tugla', 'cam', 'kuyumcu', 'cini', 'demirci', 'tasocagi:1'] },
  { id: 'maden', list: ['tasocagi:2', 'demir', 'kmaden'] },
  { id: 'kuzey', list: ['kervansaray', 'banka', 'hamam', 'terzi', 'postane', 'iksir', 'vergid'] },
  { id: 'ordu', list: ['salon', 'kisla', 'okcu', 'revir', 'topcu', 'surlar', 'talimhane', 'kusatma'] },
];

function devriyeKedi() {
  const c = buildSoldier('mizrakli');
  // fener
  const f = mesh(merge([P(C(.07, .07, .16, 8), 0x3a2a1a, [0, -.12, 0]), P(S(.08, 8, 6), 0xffd25a, [0, -.24, 0])]), MAT); isaret(f, 'elfener');
  if (c.arms[1]) c.arms[1].add(f), f.position.set(0, -.4, .06);
  return c;
}

export const Patrol = {
  initPatrol() { this.devriye = []; this.nobet = []; this.esirKol = null; this._devT = 0; },

  zindanPos() { const b = this.eco?.done('zindan')[0]; if (!b) return null; const p = this.slotPos(b); return V(p.x, 0, p.z); },

  devriyeRota(D) {
    if (D.sabit) return this.eco.done('liman').length ? D.sabit.map(([x, z]) => V(x, 0, z)) : null;
    const bl = D.list.flatMap((q) => { const [t, i] = q.split(':'); return this.eco.done(t).filter((b) => i == null || b.slot === +i); }); if (!bl.length) return null;
    const rk = bl.map((b) => b.id).join() + this.yerImza() + this.world.level + (this.eco.w.regions || []).length + '.' + (this._agS || 0); if (this._rotaK?.[D.id]?.k === rk) return this._rotaK[D.id].L;
    const pts = bl.map((b) => { const p = this.slotPos(b), dx = p.x - MERKEZ.x, dz = p.z - MERKEZ.z, d = Math.hypot(dx, dz) || 1; return V(p.x + dx / d * 2.4, 0, p.z + dz / d * 2.4); });
    pts.sort((a, b) => Math.atan2(a.z - MERKEZ.z, a.x - MERKEZ.x) - Math.atan2(b.z - MERKEZ.z, b.x - MERKEZ.x));
    if (pts.length === 1) { const p = pts[0]; return [V(p.x - 2, 0, p.z), V(p.x + 2, 0, p.z + 1)]; }
    if (this.bolgeHalka) { const H = this.bolgeHalka(bl.map((b) => { const p = this.slotPos(b); return { x: p.x, z: p.z, r: BOY[b.t] || 1.3 }; })); if (H) { const R = H.map(([x, z], i) => { const q = V(x, 0, z); q.gec = i % 11 !== 0; return q; }); R.halka = 1; (this._rotaK ??= {})[D.id] = { k: rk, L: R }; return R; } }
    let L = pts; // yeri değişmiş bina varsa aralarda düz gitmez: bina ve surların çevresinden dolanır
    if (this.eco.w.konum) { L = [pts[0]]; for (let i = 1; i < pts.length; i++) { const Y = this.dolanYol(pts[i - 1], pts[i], -.6, -.6); if (!Y) continue; Y.forEach((q, j) => { q.gec = j < Y.length - 1; L.push(q); }); } if (L.length < 2) L.push(V(L[0].x + 1.5, 0, L[0].z + .5)); }
    (this._rotaK ??= {})[D.id] = { k: rk, L }; return L;
  },

  // binalar değişince devriyeler yeniden kurulur (saniyede bir bakılır)
  devriyeKur() {
    const sakli = this.devriye || [];
    const yeni = [];
    for (const D of DEVRIYE) {
      const rota = this.devriyeRota(D); if (!rota) continue;
      let g = sakli.find((x) => x.id === D.id);
      if (!g) {
        g = { id: D.id, i: 0, yon: 1, bekle: 0, ic: false, kedi: [devriyeKedi(), devriyeKedi()] };
        g.kedi.forEach((c, j) => { c.root.position.set(rota[0].x + j * .7, 0, rota[0].z); c.yaw = 0; this.scene.add(c.root); });
      }
      if (g.rota !== rota && rota.halka && !g.ic) { let e = 0, d = 1e9; const p = g.kedi[0].root.position; rota.forEach((q, i) => { const u = Math.hypot(q.x - p.x, q.z - p.z); if (u < d) { d = u; e = i; } }); g.i = e; } g.rota = rota; g.i = Math.min(g.i, rota.length - 1); yeni.push(g);
    }
    for (const g of sakli) if (!yeni.includes(g)) g.kedi.forEach((c) => this.sil(c.root));
    this.devriye = yeni;
  },

  updatePatrol(dt) {
    if (!this.eco || !dt) return;
    this._devT -= dt; if (this._devT <= 0) { this._devT = 1.5; if (this.hafif) { if (this.devriye.length) { this.devriye.forEach((g) => g.kedi.forEach((c) => this.sil(c.root))); this.devriye = []; } } else this.devriyeKur(); this.nobetKur(); }
    const savas = this.raid && (this.raid.state === 'raid' || this.raid.warned), sg = this.gate('s');
    for (const g of this.devriye) {
      const L = g.kedi[0];
      // savaş: kaleye koş; bitince rotaya dön
      const golBati = g.id === 'liman' ? [V(-18, 0, 52), V(-18.5, 0, 45)] : []; // göle girmesinler: batıdan dolanırlar
      if (savas && !g.ic) { g.ic = true; g.yol = [...golBati, ...this.routeTo(golBati[1] || L.root.position, V(1 + rnd(-2, 2), 0, -3 + rnd(-1.5, 1.5)), sg)]; g.yi = 0; }
      if (!savas && g.ic && !g.donus) { g.donus = true; g.yol = [...this.routeTo(L.root.position, golBati[1] || g.rota[g.i], sg), ...[...golBati].reverse(), g.rota[g.i]]; g.yi = 0; }
      let hedef, hiz = 1.5;
      if (g.yol && g.yi < g.yol.length) { hedef = g.yol[g.yi]; hiz = g.ic && !g.donus ? 3.4 : 2.2; }
      else if (g.ic && !g.donus) hedef = null;
      else {
        if (g.donus) { g.donus = false; g.ic = false; g.yol = null; }
        if (g.bekle > 0) { g.bekle -= dt; hedef = null; } else hedef = g.rota[g.i];
      }
      const p = L.root.position; let sp = 0;
      if (hedef) {
        const dx = hedef.x - p.x, dz = hedef.z - p.z, d = Math.hypot(dx, dz);
        if (d < .35) {
          if (g.yol && g.yi < g.yol.length) g.yi++;
          else { g.bekle = hedef.gec ? 0 : rnd(1.5, 3.5); if (g.rota.halka) g.i = (g.i + 1) % g.rota.length; else { if (g.i + g.yon >= g.rota.length || g.i + g.yon < 0) g.yon *= -1; g.i += g.yon; } }
        } else { sp = Math.min(hiz, d / dt); p.x += dx / d * sp * dt; p.z += dz / d * sp * dt; L.yaw = angDamp(L.yaw, Math.atan2(dx, dz), 8, dt); }
      }
      L.root.rotation.y = L.yaw; this.animCat(L, dt, sp / 2);
      // ikinci kedi lideri yanından takip eder
      const F = g.kedi[1], fp = F.root.position, sx = Math.cos(L.yaw) * .75, sz = -Math.sin(L.yaw) * .75;
      const tx = p.x + sx - Math.sin(L.yaw) * .35, tz = p.z + sz - Math.cos(L.yaw) * .35, fdx = tx - fp.x, fdz = tz - fp.z, fd = Math.hypot(fdx, fdz);
      let fs = 0; if (fd > .05) { fs = Math.min(hiz * 1.2, fd * 4); fp.x += fdx / fd * fs * dt; fp.z += fdz / fd * fs * dt; }
      F.yaw = angDamp(F.yaw, fd > .3 ? Math.atan2(fdx, fdz) : L.yaw, 8, dt); F.root.rotation.y = F.yaw; this.animCat(F, dt, fs / 2);
      if (!sp && !hedef && g.bekle > 0) L.yaw += Math.sin(this.time * 1.3) * dt * .6; // etrafa bakınır
    }
    this.updateEsir(dt);
  },

  // ---------- zindan nöbetçileri: zindan doluyken 10 asker daire olur ----------
  nobetKur() {
    const P0 = this.zindanPos(), dolu = !!(P0 && (this.eco.w.prison || []).length);
    if (this.esirKol) return; // götürülürken nöbet kolun gelişiyle kurulur
    if (dolu && !this.nobet.length) this.nobetYerles(P0, null);
    if (!dolu && this.nobet.length) { this.nobet.forEach((c) => this.sil(c.root)); this.nobet = []; this.esirIkon?.remove(); this.esirIkon = null; }
    if (dolu) this.esirIkonu(P0);
  },
  nobetYerles(P0, hazir) {
    const kinds = ['mizrakli', 'kalkanli', 'kilicli', 'okcu', 'mizrakli', 'kalkanli', 'kilicli', 'okcu', 'mizrakli', 'kalkanli'];
    this.nobet = kinds.map((k, i) => {
      const c = hazir?.[i] || buildSoldier(k), a = i / kinds.length * Math.PI * 2 + .3, r = 2.9;
      if (!hazir) this.scene.add(c.root);
      c.post = V(P0.x + Math.cos(a) * r, 0, P0.z + Math.sin(a) * r); c.bak = Math.atan2(Math.cos(a), Math.sin(a)); c.yaw ??= c.bak;
      if (!hazir) c.root.position.copy(c.post);
      return c;
    });
  },
  esirIkonu(P0) {
    const p = this.eco.w.prison?.[0]; if (!p) return;
    if (!this.esirIkon) { const el = document.createElement('div'); el.className = 'esir-ikon'; el.innerHTML = sim('<img alt=""><i>🔒</i>'); this.layer.appendChild(el); this.esirIkon = el; }
    const img = this.esirIkon.firstChild; if (img.dataset.k !== p.kind) { img.src = ENEMY[p.kind].img; img.dataset.k = p.kind; }
    this.esirIkon._p = V(P0.x, 3.2, P0.z);
  },

  // ---------- yakalanan patron: 10 asker iki sıra halinde zindana götürür ----------
  esirGotur(kind, from) {
    const P0 = this.zindanPos(); if (!P0) return;
    this.nobet.forEach((c) => this.sil(c.root)); this.nobet = [];
    const st = ENEMY[kind], rig = st.siege ? M.buildSiege(kind) : st.model ? M.buildDog(kind) : st.fly ? M.buildCrow(kind) : st.dig ? M.buildMole() : st.dog ? M.buildDog(kind) : M.buildMouse(kind);
    const s0 = Math.min(1.6, (st.scale || 1) * .8); rig.root.scale.setScalar(s0); rig.root.position.set(from.x, 0, from.z); this.scene.add(rig.root);
    rig.root.traverse((o) => { if (o.material && !o.material._gri) { o.material = o.material.clone(); o.material.color?.multiplyScalar?.(.75); o.material._gri = 1; } });
    // ip: patronun boynunda kahverengi halka
    rig.root.add(isaret(mesh(merge([P(new THREE.TorusGeometry(.32, .04, 6, 16), 0x8a5a35, [0, .7, 0], [Math.PI / 2, 0, 0])]), MAT), 'iphalka'));
    const kinds = ['mizrakli', 'kalkanli', 'kilicli', 'okcu', 'mizrakli', 'kalkanli', 'kilicli', 'okcu', 'mizrakli', 'kalkanli'];
    const asker = kinds.map((k, i) => { const c = buildSoldier(k); c.root.position.set(from.x + rnd(-2, 2), 0, from.z + rnd(-2, 2)); c.yaw = 0; this.scene.add(c.root); return c; });
    const near = ['n', 'e', 'w'].map((s) => this.gate(s)).sort((a, b) => Math.hypot(a.cx - from.x, a.cz - from.z) - Math.hypot(b.cx - from.x, b.cz - from.z))[0];
    this.esirKol = { rig, asker, yol: this.routeTo(V(from.x, 0, from.z), V(P0.x, 0, P0.z + 1.6), near), yi: 0, pos: V(from.x, 0, from.z), yaw: 0, P0, bekle: 1.2, gir: 0 };
    this.ui.banner?.(`${st.ad} zindana götürülüyor!`, '10 asker eşlik ediyor 🔒');
  },
  updateEsir(dt) {
    for (const c of this.nobet) { // nöbetçiler yerine gider, dışarı bakar
      const p = c.root.position, dx = c.post.x - p.x, dz = c.post.z - p.z, d = Math.hypot(dx, dz); let sp = 0;
      if (d > .1) { sp = Math.min(2.2, d / dt); p.x += dx / d * sp * dt; p.z += dz / d * sp * dt; c.yaw = angDamp(c.yaw, Math.atan2(dx, dz), 8, dt); } else c.yaw = angDamp(c.yaw, c.bak, 4, dt);
      c.root.rotation.y = c.yaw; this.animCat(c, dt, sp / 2.2);
    }
    if (this.esirIkon?._p) { const s = this.project(this.esirIkon._p); this.esirIkon.style.transform = `translate3d(${s.x}px,${s.y}px,0)`; }
    const K = this.esirKol; if (!K) return;
    let sp = 0;
    if (K.bekle > 0) K.bekle -= dt;
    else if (K.yi < K.yol.length) {
      const h = K.yol[K.yi], dx = h.x - K.pos.x, dz = h.z - K.pos.z, d = Math.hypot(dx, dz);
      if (d < .3) K.yi++; else { sp = Math.min(2, d / dt); K.pos.x += dx / d * sp * dt; K.pos.z += dz / d * sp * dt; K.yaw = angDamp(K.yaw, Math.atan2(dx, dz), 5, dt); }
    } else K.gir += dt;
    // patron ortada, askerler iki yanda 5'er
    K.rig.root.position.set(K.pos.x, 0, K.pos.z); K.rig.root.rotation.y = K.yaw;
    if (K.gir > 0) { const k = Math.min(1, K.gir / 1.2); K.rig.root.position.lerp(K.P0, k); K.rig.root.scale.setScalar(Math.max(.01, K.rig.root.scale.x * (1 - dt * 1.5))); }
    const fx = Math.sin(K.yaw), fz = Math.cos(K.yaw), rx = fz, rz = -fx;
    K.asker.forEach((c, i) => {
      const yan = i % 2 ? 1 : -1, sira = Math.floor(i / 2) - 2, tx = K.pos.x + rx * yan * 1.25 + fx * sira * .85, tz = K.pos.z + rz * yan * 1.25 + fz * sira * .85;
      const p = c.root.position, dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz); let s = 0;
      if (d > .05) { s = Math.min(3, d * 3); p.x += dx / d * s * dt; p.z += dz / d * s * dt; }
      c.yaw = angDamp(c.yaw, d > .4 ? Math.atan2(dx, dz) : K.yaw, 8, dt); c.root.rotation.y = c.yaw; this.animCat(c, dt, Math.max(s, sp) / 2);
    });
    if (K.gir > 1.3) { // patron içeri girdi: götüren 10 asker nöbete geçer
      this.sil(K.rig.root); this.esirKol = null;
      this.nobetYerles(K.P0, K.asker); this.sfx?.play?.('win');
    }
  },
};
