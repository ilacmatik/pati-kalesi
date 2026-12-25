// Pati Kalesi — kral toplar (ağaç/kaya/göl), işçiler işine yürür, yer seçerek inşa, görevler
import { sim } from './simge.js?v=164';
import * as THREE from 'three';
import { merge, P, C, S, B as BX, vcMat, mesh } from './models.js?v=164';
import { B, RES, REGIONS } from './data.js?v=164';
const odulAd = (k, v) => RES[k] ? `+${v} ${RES[k].ad.toLowerCase()}` : `${v} ${{ h5: "adet 5 dk hızlandırma", h60: "adet 1 saat hızlandırma", anahtar: "altın anahtar" }[k] || k}`;

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const damp = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt));
const angDamp = (a, b, l, dt) => { const d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * (1 - Math.exp(-l * dt)); };
const $ = (id) => document.getElementById(id);
const MAT = vcMat();
const POND = { x: 4, z: 14 };
const TREE_STOCK = 3, ROCK_STOCK = 3, REGROW = 150;

const YURUR = new Set(['oduncu', 'tasocagi', 'tarla', 'demir', 'kmaden']); // işinin başına yürüyen işçiler
let _log, _stone, _fish, _dem, _kri;
const carryGeo = (t) => t === 'oduncu' ? (_log ??= merge([P(C(.08, .08, .5, 8), 0x8a5a35, [0, 0, 0], [0, 0, Math.PI / 2]), P(C(.065, .065, .01, 8), 0xe8c79a, [.25, 0, 0], [0, 0, Math.PI / 2])]))
  : t === 'tasocagi' ? (_stone ??= merge([P(S(.13, 7, 5), 0x9a9ca3, [0, 0, 0], [0, 0, 0], [1.2, .9, 1])]))
  : t === 'demir' ? (_dem ??= merge([P(S(.13, 6, 4), 0x5d6b80, [0, 0, 0], [0, 0, 0], [1.2, .9, 1]), P(S(.07, 5, 4), 0xc98a4a, [.07, .07, .05])]))
  : t === 'kmaden' ? (_kri ??= merge([P(S(.11, 4, 2), 0x5fd0ff, [0, .04, 0], [0, 0, 0], [.8, 1.7, .8]), P(S(.08, 4, 2), 0x9be6ff, [.11, 0, .02], [0, 0, -.5], [.8, 1.5, .8])]))
  : (_fish ??= merge([P(S(.1, 8, 6), 0x7fb6d9, [0, 0, 0], [0, 0, 0], [1.8, .7, .7])]));

export const Gather = {
  // ======================================================== kral da toplar
  updateGather(dt) {
    const K = this.king, w = this.world; if (!this.eco || !dt) return;
    const now = this.time;
    for (const list of [w.trees, w.rocks]) if (list) for (const m of list) {
      const u = m.userData;
      if (u.stock === undefined) { u.stock = list === w.trees ? TREE_STOCK : ROCK_STOCK; u.s0 = m.scale.y; }
      if (u.stock <= 0 && now > u.back) { u.stock = list === w.trees ? TREE_STOCK : ROCK_STOCK; u.grow = 0; }
      if (u.grow !== undefined) { u.grow += dt; const k = Math.min(1, u.grow / .6), e = 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); m.scale.setScalar(u.s0 * (.3 + .7 * e)); if (k >= 1) { m.scale.setScalar(u.s0); delete u.grow; } }
      if (u.shake) { u.shake = Math.max(0, u.shake - dt * 3); m.rotation.z += Math.sin(now * 45) * u.shake * .06; }
    }
    K.gT = (K.gT ?? 0) - dt;
    if (K.atk >= 0 || K.gT > 0 || this.placing) return;
    for (const m of this.mice) if (!m.dead && Math.hypot(m.pos.x - K.pos.x, m.pos.z - K.pos.z) < 6) return;
    const near = (list) => { let best = null, bd = 1e9; if (list) for (const m of list) { if (m.userData.stock <= 0) continue; const d = Math.hypot(m.position.x - K.pos.x, m.position.z - K.pos.z) - (m.userData.r || .8); if (d < 1.0 && d < bd) { bd = d; best = m; } } return best; };
    const tree = near(w.trees), rock = tree ? null : near(w.rocks);
    const obj = tree || rock;
    if (obj) {
      const res = tree ? 'odun' : 'tas', a = Math.atan2(obj.position.x - K.pos.x, obj.position.z - K.pos.z);
      K.atk = 0; K.hitDone = true; K.swingYaw = a; K.yaw = a; K.gT = (tree ? 1.1 : 1.3) * (1 - Math.min(.6, this.eco.techLv('kral') * .04 + this.eco.kingGear('pelerin')));
      this.slashes.spawn(V(K.pos.x, .6, K.pos.z), a); this.sfx.play('chop', .1);
      obj.userData.shake = 1;
      const hp = V(obj.position.x - Math.sin(a) * .5, .7, obj.position.z - Math.cos(a) * .5);
      this.parts.emit(hp, { count: 6, color: tree ? 0xd6a35f : 0xb0b2b8, speed: 3.5, life: .5, size: .13, gravity: 9, up: 1.2 });
      if (tree && Math.random() < .5) this.parts.emit(V(obj.position.x, 2.2 * obj.userData.s0, obj.position.z), { count: 3, color: 0x6fae45, speed: 1.2, life: 1.2, size: .16, gravity: 2, drag: 2 });
      const got = this.eco.add(res, 1);
      if (got) { this.flyIcons(res, hp, 1); this.eco.w.stats.king = (this.eco.w.stats.king || 0) + 1; }
      else { this.eco.emit('full', { k: res }); this.handleEvents(); K.gT = 1.5; return; }
      if (--obj.userData.stock <= 0) {
        obj.userData.back = now + REGROW; obj.scale.setScalar(obj.userData.s0 * .3);
        this.dust(V(obj.position.x, .3, obj.position.z), 12, .7);
        this.floaters.spawn(tree ? 'Ağaç bitti, yeniden büyüyecek' : 'Kaya bitti', V(obj.position.x, 1.6, obj.position.z), 'gain', { life: 1.2 });
      }
      this.hud();
      return;
    }
    // göl kenarında balık
    const L = this.world.lakeC, lx = L ? (K.pos.x - L.x) / (L.rx + 1.2) : 9, lz = L ? (K.pos.z - L.z) / (L.rz + 1.2) : 9, onLake = this.eco.regionOpen('gol') && lx * lx + lz * lz < 1;
    const ex = (K.pos.x - POND.x) / 6.6, ez = (K.pos.z - POND.z) / 5.3;
    if ((ex * ex + ez * ez < 1 || onLake) && K.speed < .6) {
      K.gT = onLake ? 1.6 : 2.2;
      const C0 = onLake ? L : POND, a = Math.atan2(C0.x - K.pos.x, C0.z - K.pos.z); K.yaw = a;
      const wp = V(K.pos.x + Math.sin(a) * 1.4, .1, K.pos.z + Math.cos(a) * 1.4);
      this.parts.emit(wp, { count: 10, color: 0xbfe6ff, speed: 2.5, life: .5, size: .13, gravity: 8, up: 1.5 });
      this.rings.spawn(wp, 0xffffff, 1.2, .4);
      if (Math.random() < .7) { const got = this.eco.add('balik', 1); if (got) { this.flyIcons('balik', wp, 1); this.sfx.play('collect'); this.eco.w.stats.king = (this.eco.w.stats.king || 0) + 1; } else { this.eco.emit('full', { k: 'balik' }); this.handleEvents(); } }
      else this.sfx.play('yarn');
    }
  },

  // ======================================================== işçiler işine yürür
  workerAI(w, b, r, dt, busy) {
    const t = b.t;
    if (!YURUR.has(t)) return this.animWorker(w, dt, busy, t);
    const A = (w.ai ??= { s: 'idle', t: rnd(.2, 1.5), home: w.root.position.clone() });
    if (!w.carry && t !== 'tarla') { w.carry = mesh(carryGeo(t), MAT); w.carry.position.set(0, .55, .32); w.carry.visible = false; w.body.add(w.carry); }
    const go = (p, sp) => {
      const dx = p.x - w.root.position.x, dz = p.z - w.root.position.z, d = Math.hypot(dx, dz);
      if (d < .3) { this.animCat(w, dt, 0); return true; }
      const s = Math.min(sp, d / dt); w.root.position.x += dx / d * s * dt; w.root.position.z += dz / d * s * dt;
      w.root.rotation.y = angDamp(w.root.rotation.y, Math.atan2(dx, dz), 10, dt); this.animCat(w, dt, s / 2);
      w.arms[0].rotation.x = damp(w.arms[0].rotation.x, A.s === 'back' ? -1.2 : -.3, 8, dt);
      return false;
    };
    // v161: bina dolunca da donup kalmazlar: arayı uzatıp ağır ağır çalışırlar
    const agir = !busy; if (agir && t === 'tarla' && A.s !== 'back') A.s = 'idle'; if (agir && t !== 'tarla') busy = true;
    if (A.s === 'idle') {
      if (Math.hypot(A.home.x - w.root.position.x, A.home.z - w.root.position.z) > .3) go(A.home, 1.6);
      else this.animWorker(w, dt, false, t);
      if (busy && (A.t -= dt) <= 0) { A.tgt = this.workSpot(t, r); A.s = 'go'; A.sure = 0; }
    } else if (A.s === 'go') {
      A.sure = (A.sure || 0) + dt;
      if (go(A.tgt.p, 1.9) || A.sure > 16) { A.s = 'work'; A.t = t === 'tarla' ? rnd(2, 3.5) : rnd(5, 8); }
    } else if (A.s === 'work') {
      if (A.tgt.face) w.root.rotation.y = angDamp(w.root.rotation.y, Math.atan2(A.tgt.face.x - w.root.position.x, A.tgt.face.z - w.root.position.z), 10, dt);
      const before = Math.sin(w.phase * 5);
      this.animWorker(w, dt, true, t);
      if (A.tgt.obj && before > 0 && Math.sin(w.phase * 5) <= 0) A.tgt.obj.userData.shake = .7;
      if ((A.t -= dt) <= 0) {
        if (t === 'tarla') { A.tgt = this.workSpot(t, r); A.s = Math.random() < .3 ? 'idle' : 'go'; A.t = .5; }
        else { A.s = 'back'; w.carry.visible = true; }
      }
    } else if (A.s === 'back') {
      if (go(A.home, 1.4)) { w.carry.visible = false; A.s = 'idle'; A.t = agir ? rnd(6, 12) : rnd(.4, 1.4); this.dust(V(w.root.position.x, .2, w.root.position.z), 3, .4); }
    }
  },
  workSpot(t, r) {
    if (t === 'tarla') { const lp = V(rnd(-1.4, 1.4), 0, rnd(-.9, .9)); return { p: r.pos.clone().add(lp), face: null }; }
    // v161: yalnız görünen ve yolu açık ağaç/kayalar (bina kurulurken gizlenenler sayılmaz); liste arada bir yenilenir
    if (!r.isYeri || this.time > r.isYeriT || this.time < r.isYeriT - 60) { r.isYeri = this.isYerleri(t, r); r.isYeriT = this.time + 40; }
    const L = r.isYeri.filter((o) => o.visible && !(o.userData.stock <= 0) && !((o.userData.isT || 0) > this.time)), o = L[Math.floor(Math.random() * L.length)];
    if (o) {
      o.userData.isT = this.time + 9; // iki kedi aynı ağaca yığılmasın
      const a = Math.atan2(r.pos.x - o.position.x, r.pos.z - o.position.z) + rnd(-.35, .35), rr = (o.userData.r || .8) + .4;
      return { p: V(o.position.x + Math.sin(a) * rr, 0, o.position.z + Math.cos(a) * rr), face: o.position, obj: o };
    }
    // yakında yoksa binanın kendi kayası/odun yığını
    const a = rnd(0, 6.28); return { p: V(r.pos.x + Math.cos(a) * 1.8, 0, r.pos.z + Math.sin(a) * 1.8), face: r.pos };
  },

  isYerleri(t, r) {
    const W = this.world, P0 = r.pos, uz = (m) => Math.hypot(m.position.x - P0.x, m.position.z - P0.z);
    const kapali = Object.entries(REGIONS).filter(([id]) => !this.eco.regionOpen(id)).map(([, R]) => R.box);
    const engel = W.colliders.filter((c) => c !== r.col && !c.box && Math.hypot(c.x - P0.x, c.z - P0.z) < 20 + c.r), kutu = W.colliders.filter((c) => c.box && c !== r.col);
    const acik = (m) => {
      const mx = m.position.x, mz = m.position.z, dx = mx - P0.x, dz = mz - P0.z, d = Math.hypot(dx, dz), son = d - (m.userData.r || .8) - .3;
      for (let u = 2; u < son; u += .5) {
        const x = P0.x + dx / d * u, z = P0.z + dz / d * u;
        for (const c of engel) if ((c.x !== mx || c.z !== mz) && Math.hypot(c.x - x, c.z - z) < c.r + .1) return false;
        for (const { box: b } of kutu) if (x > b[0] && x < b[2] && z > b[1] && z < b[3]) return false;
        for (const [ax, az, bx, bz] of this.walls || []) { const ex = bx - ax, ez = bz - az, k = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1), 0, 1); if (Math.hypot(x - ax - ex * k, z - az - ez * k) < .5) return false; }
      }
      return true;
    };
    const aday = ((t === 'oduncu' ? W.trees : t === 'kmaden' ? W.kristaller : W.rocks) || []).filter((m) => m.visible && uz(m) > 2.6 && uz(m) < 17 && !kapali.some((b) => m.position.x > b[0] && m.position.x < b[2] && m.position.z > b[1] && m.position.z < b[3])).sort((a, b) => uz(a) - uz(b));
    const L = []; for (const m of aday.slice(0, 45)) { if (acik(m)) L.push(m); if (L.length >= 7) break; }
    return L;
  },

  // ======================================================== yer seçerek inşa
  startPlace(t) {
    this.endPlace();
    const slots = this.eco.freeSlots(t); if (!slots.length) return;
    if (!this._markTex) {
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
      x.fillStyle = 'rgba(120,255,110,.28)'; x.beginPath(); x.arc(64, 64, 58, 0, 6.28); x.fill();
      x.strokeStyle = '#fff'; x.lineWidth = 7; x.setLineDash([14, 10]); x.beginPath(); x.arc(64, 64, 56, 0, 6.28); x.stroke();
      x.setLineDash([]); x.lineCap = 'round'; x.lineWidth = 12; x.beginPath(); x.moveTo(64, 40); x.lineTo(64, 88); x.moveTo(40, 64); x.lineTo(88, 64); x.stroke();
      this._markTex = new THREE.CanvasTexture(c);
    }
    const marks = slots.map((s) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this._markTex, transparent: true, depthWrite: false }));
      const sz = (t === 'kule' ? 1.6 : 2.8); m.scale.set(sz, sz, 1); m.rotation.x = -Math.PI / 2; m.position.set(s.x, .06, s.z); m.renderOrder = 8; this.scene.add(m); return m;
    });
    this.placing = { t, slots, marks };
    let cx = 0, cz = 0; slots.forEach((s) => { cx += s.x; cz += s.z; }); cx /= slots.length; cz /= slots.length;
    let md = 0; slots.forEach((s) => { md = Math.max(md, Math.hypot(s.x - cx, s.z - cz)); });
    this.focus(cx, cz); this.setZoom(clamp(.9 + md / 9, 1, 2.2));
    $('yer-txt').textContent = slots.length > 1 ? `${B[t].ad}: yeşil dairelerden birine dokun` : `${B[t].ad}: yeşil daireye dokun`;
    $('yer').classList.remove('hidden'); $('hud').classList.add('yerlestir');
  },
  endPlace() {
    if (!this.placing) return;
    for (const m of this.placing.marks) this.scene.remove(m);
    this.placing = null; $('yer').classList.add('hidden'); $('yer').classList.remove('tasi'); document.body.classList.remove('tasiyor'); for (const k of ['yer-ok', 'yer-ilk']) $(k).classList.add('hidden'); $('hud').classList.remove('yerlestir');
  },
  placeTap(p) {
    const P0 = this.placing; let best = null, bd = 2.2;
    P0.slots.forEach((s) => { const d = Math.hypot(p.x - s.x, p.z - s.z); if (d < bd) { bd = d; best = s; } });
    if (!best) return;
    const r = this.eco.build(P0.t, Date.now(), best.i);
    this.endPlace();
    if (r.ok) { this.sfx.play('build'); this.syncKingdom(); this.ui.onBuildStart?.(r.b); }
    else this.ui.toast('Kurulamadı', r.why);
    this.handleEvents(); this.hud(true);
  },
  updatePlace() {
    if (!this.placing) return;
    if (this.placing.tasi) { const P = this.placing; if (this.raid?.state === 'raid' || this.raid?.warned) { this.endPlace(); this.ui.toast('Taşıma durdu', 'Saldırı geliyor, bitince yeniden dene'); return; } const s = 1 + Math.sin(this.time * 6) * .06; for (const q of P.L) { const b = P.boy * (q === P.sec ? 1.15 : q.ok ? s : .72); q.m.scale.set(b, b, 1); } return; }
    const k = 1 + Math.sin(this.time * 6) * .06;
    for (const m of this.placing.marks) { m.scale.x = m.scale.y = (this.placing.t === 'kule' ? 1.6 : 2.8) * k; m.rotation.z += .01; }
  },

  // ======================================================== görev çubuğu
  questHud() {
    const q = this.eco?.quest, el = $('gorev'); if (!el) return;
    if (!q) { el.classList.add('hidden'); return; }
    el.classList.remove('hidden');
    const rw = Object.entries(q.r).map(([k, v]) => odulAd(k, v)).join(', ');
    const html = q.done ? `<b>✅ ${q.t}</b><small>Ödülü al: ${rw}</small>` : `<b>🎯 ${q.t}</b><small>${q.why}</small>`;
    if (html !== this._qh) { el.innerHTML = sim(html); this._qh = html; }
    el.classList.toggle('bitti', q.done);
  },
  questTap() {
    const q = this.eco.quest; if (!q) return;
    this.sfx.unlock();
    if (q.done) {
      this.eco.claimQuest();
      this.ui.toast('Görev tamam!', Object.entries(q.r).map(([k, v]) => odulAd(k, v)).join(', '), 'img/kral-tamam.png', true);
      this.sfx.play('levelup'); for (const [k, v] of Object.entries(q.r)) if (RES[k]) this.flyIcons(k, V(this.king.pos.x, 1.5, this.king.pos.z), v);
      this.handleEvents(); this.hud(true); this.ui.save?.();
    } else if (q.kesif) { this.eco.kesifAc(q.id); const b = q.git && this.eco.done(q.git)[0]; if (b) this.ui.panel?.('bina', b.id); else this.ui.panel?.(q.open, q.arg || ''); this.ui.save?.(); }
    else if (q.go) this.questGo(q);
    else if (q.open) this.ui.panel?.(q.open);
    else this.ui.toast(q.t, q.why);
  },
  // görevin konusuna götür: bina varsa ona, yoksa İnşa listesinde onu göster
  questGo(q) {
    const e = this.eco; let t = q.go;
    const built = e.done(t), any = e.list(t);
    if (q.act) {
      if (t === 'oduncu' && q.t.includes('işçi')) { const b = e.done('oduncu').find((x) => (x.w || 0) < e.slotsOf(x)) || e.w.bld.find((x) => x.lv >= 1 && !x.until && B[x.t].worker && (x.w || 0) < e.slotsOf(x)); if (b) return this.pointTo(b, true); }
      if (built.length) return this.pointTo(built[0], true);
      if (any.length) { this.pointTo(any[0], false); this.ui.toast(`${B[t].ad} inşa ediliyor`, 'Bitince buradan devam et', B[t].img); return; }
    } else if (!e.canBuild(t).ok && any.some((x) => x.until)) {
      // istenen bina zaten yapılıyor
      return this.pointTo(any.find((x) => x.until), false);
    }
    // yok: önce gereken binayı göster (ör. Süthane için Ahır)
    const need = B[t].needs; if (need && !e.done(need).length) { this.ui.toast(`Önce ${B[need].ad} gerekli`, `${B[t].ad} için ${B[need].ad} kur`, B[need].img); t = need; }
    this.ui.panel?.('insa', t);
  },
  // binayı ekranda ortala, üstünde ok göster; istenirse panelini aç
  pointTo(b, open) {
    const q = this.slotPos(b), k = open ? 4.6 : 0; this.focus(q.x + k, q.z + k); // panel açılacaksa bina ekranın üstünde kalsın
    this._hedef = { id: b.id, until: this.time + 4 };
    if (open) setTimeout(() => this.ui.panel?.('bina', b.id), 450);
  },
};
