// Pati Kalesi — görsel yenilikler (Game'e karışır): mevsim ve hava (kar, yağmur, yaprak, sis), gece baskını ışığı,
// festival bayrakları, tüccar gemisi, hazine X'i ve kazı, yavru kediler, kale terasları, kral kostümü.
import { kralGiydir, kilicTak } from './kral3d.js?v=203';
import { isaret } from './blender3d.js?v=203';
import { GEMI } from './liman.js?v=203';
import { sim, simYaz } from './simge.js?v=203';
import * as THREE from 'three';
import * as M from './models.js?v=203';
import { merge, P, S, C, B as BX, K, mesh, vcMat, buildCat } from './models.js?v=203';
import { SLOTS, RES } from './data.js?v=203';
import { MEVSIM, HAVA } from './yenilik.js?v=203';
import { KAR, PARLAK } from './grafik.js?v=203';
import { yilbasi } from './yilEko.js?v=203';
import { SUS_YER, susYer } from './sezon.js?v=203';

// süs modelleri (birleştirilmiş tek mesh)
function susModel(t) {
  const p = [];
  if (t === 'cicek') { p.push(P(C(.75, .8, .25, 14), 0x8a5a34, [0, .12, 0]), P(C(.68, .68, .06, 14), 0x4a3020, [0, .26, 0])); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .2 + (i % 3) * .17, x = Math.cos(a) * r, z = Math.sin(a) * r; p.push(P(BX(.03, .25, .03), 0x3d8a3a, [x, .4, z]), P(S(.09, 6, 4), [0xe64f6f, 0xf3c33a, 0xffffff, 0xb05ad6][i % 4], [x, .55, z])); } }
  if (t === 'bank') p.push(P(BX(1.3, .1, .45), 0x9a6234, [0, .45, 0]), P(BX(1.3, .4, .08), 0x9a6234, [0, .72, -.2]), P(BX(.1, .45, .4), 0x3a2a20, [-.55, .22, 0]), P(BX(.1, .45, .4), 0x3a2a20, [.55, .22, 0]));
  if (t === 'fener') p.push(P(C(.06, .08, 1.6, 8), 0x2a2420, [0, .8, 0]), P(C(.2, .14, .35, 6), 0xffc24a, [0, 1.75, 0]), P(K(.25, .2, 6), 0x2a2420, [0, 2.02, 0]), P(C(.25, .3, .1, 8), 0x2a2420, [0, .05, 0]));
  if (t === 'cesme') p.push(P(C(.9, 1, .35, 16), 0xc9c2b4, [0, .17, 0]), P(C(.78, .78, .05, 16), 0x4aa6d6, [0, .33, 0]), P(C(.14, .18, .8, 8), 0xc9c2b4, [0, .7, 0]), P(C(.4, .2, .15, 12), 0xc9c2b4, [0, 1.1, 0]), P(S(.14, 8, 6), 0x7cc8f0, [0, 1.25, 0]));
  if (t === 'havuz') p.push(P(C(1.1, 1.15, .2, 18), 0xb8b0a0, [0, .1, 0]), P(C(.98, .98, .04, 18), 0x3e8fc0, [0, .21, 0]), P(BX(.25, .06, .1), 0xff8a2a, [.3, .24, .2], [0, .6, 0]), P(BX(.22, .06, .1), 0xffffff, [-.35, .24, -.1], [0, -.9, 0]), P(S(.12, 6, 4), 0x3d8a3a, [.6, .25, -.5]));
  if (t === 'bayrak') p.push(P(C(.05, .06, 3, 8), 0x6a5038, [0, 1.5, 0]), P(BX(1, .6, .04), 0xd9343c, [.52, 2.6, 0]), P(S(.08, 6, 4), 0xf3c33a, [0, 3.05, 0]), P(S(.14, 8, 6), 0xf3c33a, [.52, 2.6, .03]));
  if (t === 'heykel') p.push(P(BX(1, .5, 1), 0xb0a898, [0, .25, 0]), P(C(.32, .4, .9, 10), 0xd0c8b8, [0, .95, 0]), P(S(.34, 10, 8), 0xd0c8b8, [0, 1.6, 0]), P(K(.12, .22, 4), 0xd0c8b8, [-.18, 1.9, 0]), P(K(.12, .22, 4), 0xd0c8b8, [.18, 1.9, 0]), P(C(.25, .3, .2, 8), 0xf3c33a, [0, 1.95, 0]));
  if (t === 'sampiyon') p.push(P(BX(1.1, .3, 1.1), 0x6a2a9a, [0, .15, 0]), P(BX(.85, .5, .85), 0xd0c8b8, [0, .55, 0]), P(C(.12, .2, .5, 10), 0xf3c33a, [0, 1.05, 0]), P(C(.45, .15, .55, 14), 0xf3c33a, [0, 1.55, 0]), P(BX(.9, .08, .08), 0xf3c33a, [0, 1.5, 0]));
  return p.length ? isaret(mesh(merge(p), MAT), 'sus_' + t) : null;
}

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (a, b) => a + Math.random() * (b - a);
const MAT = vcMat();
const $ = (id) => document.getElementById(id);

function karDoku() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  for (let i = 0; i < 260; i++) { const px = Math.random() * 256, py = Math.random() * 256, r = 6 + Math.random() * 26, g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 14); return t;
}

// kostüm şapkaları (eski gövdeye göre); zindan ve ada sahnesi de kullanır
export function sapkaParca(sapka) {
  const p = [];
  if (sapka === 'kask') p.push(P(new THREE.SphereGeometry(.32, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0xb8bcc4, [0, 1.16, 0], [0, 0, 0], [1.1, .85, 1.1]), P(BX(.06, .3, .06), 0xd9343c, [0, 1.5, 0]));
  if (sapka === 'korsan') p.push(P(C(.36, .4, .12, 12), 0x1c1a1e, [0, 1.25, 0]), P(BX(.7, .22, .12), 0x1c1a1e, [0, 1.36, .05]), P(S(.06, 6, 4), 0xffffff, [0, 1.38, .13]));
  if (sapka === 'hasir') p.push(P(C(.55, .55, .04, 16), 0xe3c47a, [0, 1.22, 0]), P(C(.26, .3, .24, 12), 0xe3c47a, [0, 1.34, 0]), P(C(.31, .31, .05, 12), 0x4f8a3a, [0, 1.27, 0]));
  if (sapka === 'sarik') p.push(P(S(.36, 12, 8), 0xf6f1e6, [0, 1.3, 0], [0, 0, 0], [1, .7, 1]), P(S(.09, 8, 6), 0x2fb87a, [0, 1.38, .3]), P(BX(.03, .22, .03), 0xffffff, [0, 1.5, .28], [-.3, 0, 0]));
  return p;
}
export const Sahne = {
  initSahne() {
    const s = this.scene;
    this.hemi = s.children.find((o) => o.isHemisphereLight);
    this._isik = { hemi: this.hemi?.intensity ?? 1.5, sun: this.sun.intensity, bg: s.background.clone(), fog: s.fog.color.clone(), near: s.fog.near, far: s.fog.far };
    this._gece = 0; this._ortT = 0;
    // yere kar / ıslaklık örtüsü
    const ort = this.ortu = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshBasicMaterial({ map: karDoku(), transparent: true, opacity: 0, depthWrite: false }));
    ort.rotation.x = -Math.PI / 2; ort.position.set(0, .02, -12); ort.renderOrder = 1; s.add(ort);
    const isl = this.islak = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshBasicMaterial({ color: 0x24384a, transparent: true, opacity: 0, depthWrite: false }));
    isl.rotation.x = -Math.PI / 2; isl.position.set(0, .021, -12); isl.renderOrder = 1; s.add(isl);
    // yağış: hafif parçacık bulutu kameranın çevresinde
    const N = 260, g = new THREE.BufferGeometry(), pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { pos[i * 3] = rnd(-22, 22); pos[i * 3 + 1] = rnd(0, 14); pos[i * 3 + 2] = rnd(-22, 22); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.yagis = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: .16, transparent: true, opacity: .85, depthWrite: false }));
    this.yagis.visible = false; this.yagis.frustumCulled = false; s.add(this.yagis);
    this._kostum = null; this.kostumUygula(); setTimeout(() => this.hafifUygula(), 500);
  },

  // düşük kalitede: süs canlılar ve uzak ağaçların yarısı gizlenir
  hafifUygula() {
    const h = !!this.hafif;
    if (h) { for (const L of [this.arilar, this.traktor?.map((x) => x.m), this.baliklar?.flatMap((x) => [x.f, x.halka])]) (L || []).forEach((m) => m && this.scene.remove(m)); this.arilar = []; this.traktor = []; this.baliklar = []; }
    (this.world.trees || []).forEach((m, i) => { if (i >= 62 && i % 2 && !m.userData.gizli) m.visible = !h; });
  },
  // ---------- kale süsleri ----------
  susKur(zorla) {
    const S = this.eco?.w?.sus || {}, imza = JSON.stringify(S) + (this.eco?.w.castle >= 4); if (!zorla && imza === this._susImza) return; this._susImza = imza;
    (this._susM || []).forEach((m) => this.scene.remove(m)); this._susM = [];
    for (const [yer, t] of Object.entries(S)) { const q = susYer(+yer, this.eco?.w.castle || 1), m = q && susModel(t); if (!m) continue; m.position.set(q[0], 0, q[1]); m.rotation.y = (+yer * 1.7) % 6.28; m.castShadow = true; this.scene.add(m); this._susM.push(m); }
  },
  // ---------- kral kostümü ----------
  kostumUygula() {
    const K0 = this.eco?.kostum?.(); const id = K0?.id || 'klasik', kl = this.eco?.kilicNo?.() || 0; if (this._kostum === id) { if (this.king.klNo !== kl) kilicTak(this.king, kl); return; } this._kostum = id;
    const k = M.buildKing({ cape: K0?.cape, fur: K0?.fur, furD: K0?.furD, crown: !K0 || K0.sapka === 'tac' });
    const p = sapkaParca(K0?.sapka);
    let sapkaM = null; if (p.length) k.body.add(sapkaM = mesh(merge(p), k.mat));
    const old = this.king;
    if (old) { if (old.y3) { old.root.remove(old.y3.m); old.y3 = null; } k.root.position.copy(old.root.position); k.root.rotation.y = old.root.rotation.y; k.root.scale.copy(old.root.scale); this.sil(old.root); this.scene.add(k.root); k.arms[0].rotation.order = 'YXZ'; Object.assign(old, k, { pos: k.root.position }); kralGiydir(old, K0, { sapka: sapkaM, hafif: this.kalite === 'endusuk', kilic: kl }); old.klNo = kl; }
  },

  // v153: diyarın toprağı ve göğü
  diyarBoya(id) {
    this._dyr = id; const R = { ova: null, kar: [0xf2f8ff, 0xd3e4f0, [2.6, 2.0, 9]], col: [0xffcf7a, 0xecd29a, [2.7, 1.45, 3.4]], ada: [0xc9f2e4, 0x9fd8e6, [1.25, 1.15, 2.6]] }[id], I = this._isik, m = [this.world.ground.material, this.world.yard.material];
    this._cimR ??= m.map((x) => x.color.clone()); m.forEach((x, i) => { x.color.copy(this._cimR[i]); if (!R) return; if (x.isMeshStandardMaterial) { x.color.r *= R[2][0]; x.color.g *= R[2][1]; x.color.b *= R[2][2]; } else x.color.multiply(new THREE.Color(R[0])); });
    I.bg0 ??= I.bg.clone(); I.fog0 ??= I.fog.clone(); I.bg.copy(R ? new THREE.Color(R[1]) : I.bg0); I.fog.copy(R ? new THREE.Color(R[1]) : I.fog0);
  },
  // ---------- her kare ----------
  updateSahne(dt) {
    const e = this.eco; if (!e || !dt) return;
    const now = Date.now(), yil = !!yilbasi(now), mev = e.mevsim(now).id, hava = e.hava(now);
    this._dh = e.dusmanHiz(now) * .9 * (this.turNe()?.hiz || 1); // v93: düşmanlar biraz yavaş
    // gece baskını ışığı
    const gece = this.raid?.gece && this.raid.state === 'raid' ? 1 : 0;
    this._gece += (gece - this._gece) * Math.min(1, dt * 1.2);
    if (this._dyr !== e.diyar) this.diyarBoya(e.diyar);
    const I = this._isik, gk = this._gece, sisli = this.turNe()?.menzil ? 1 : 0, sis = hava === 'sis' || sisli ? 1 : 0;
    if (this.hemi) this.hemi.intensity = I.hemi * (1 - .62 * gk);
    this.sun.intensity = I.sun * (1 - .7 * gk) * (hava === 'yagmur' || hava === 'firtina' ? .8 : 1);
    this.scene.background.copy(I.bg).lerp(new THREE.Color(0x1a2440), gk * .85);
    this.scene.fog.color.copy(I.fog).lerp(new THREE.Color(0x1a2440), gk * .85).lerp(new THREE.Color(0xd8dde2), sis * (sisli ? .85 : .3) * (1 - gk));
    const z = this.zoom || 1; this.scene.fog.near = 50 * z * (sisli ? .5 : sis ? .75 : 1); this.scene.fog.far = 105 * z * (sisli ? .62 : sis ? .85 : 1); // yakınlaştırmaya göre
    // zemin örtüsü: kışın kar lekeleri, yağmurda ıslak koyuluk
    const karOp = yil ? (e.diyar === 'kar' ? .8 : .62) : mev === 'kis' ? (hava === 'kar' ? .5 : .34) + (e.diyar === 'kar' ? .3 : 0) : 0, isOp = !yil && mev !== 'kis' && (hava === 'yagmur' || hava === 'firtina') ? .13 : 0;
    const om = this.ortu.material, im = this.islak.material, k = Math.min(1, dt * .5);
    /* v202: haritadaki kar yarıya indi: örtü, çatılar ve yağan taneler */ KAR.value += ((yil ? .5 : mev === 'kis' ? (hava === 'kar' ? .43 : .3) : 0) - KAR.value) * k; om.opacity += ((PARLAK ? 0 : karOp * .5) - om.opacity) * k; im.opacity += (isOp - im.opacity) * k;
    this.ortu.visible = om.opacity > .01; this.islak.visible = im.opacity > .01;
    // yağış parçacıkları: kar, yağmur, sonbaharda yaprak
    const tur = yil || hava === 'kar' ? 'kar' : hava === 'yagmur' || hava === 'firtina' ? 'yagmur' : mev === 'sonbahar' ? 'yaprak' : null;
    const Y = this.yagis; Y.visible = !!tur && !this.hafif;
    if (tur && !this.hafif) {
      if (Y._tur !== tur) { Y._tur = tur; Y.material.color.set(tur === 'kar' ? 0xffffff : tur === 'yagmur' ? 0x9ec4e6 : 0xe0802a); Y.material.size = tur === 'kar' ? .18 : tur === 'yagmur' ? .13 : .22; Y.material.opacity = tur === 'yaprak' ? .9 : .75; Y.geometry.setDrawRange(0, tur === 'kar' ? 130 : 260); }
      const c = this.camTarget, a = Y.geometry.attributes.position, arr = a.array, vy = tur === 'kar' ? 1.6 : tur === 'yagmur' ? 14 : 1.2, t = this.time;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] -= vy * dt; if (tur !== 'yagmur') arr[i] += Math.sin(t * 1.3 + i) * dt * (tur === 'yaprak' ? 1.4 : .4);
        if (arr[i + 1] < 0) { arr[i + 1] = rnd(10, 14); arr[i] = rnd(-22, 22); arr[i + 2] = rnd(-22, 22); }
      }
      Y.position.set(c.x, 0, c.z); a.needsUpdate = true;
    }
    this.havaCip(now, mev, hava, yil); this.updateYil(dt); this.updateDost(dt);
    this._ortT -= dt; if (this._ortT <= 0) { this._ortT = 2; this.susKur(); this.festivalKur(e.festival(now)); this.yilKur(now); this.dostKur(); this.kostumUygula(); this.binaAcikla(); }
    this.updateTgemi(now); this.updateHazine(dt); this.updateYavru(dt); if (!this.hafif) this.updateCanli(dt);
  },
  havaCip(now, mev, hava, yil) {
    const el = $('hava'); if (!el) return; const M0 = MEVSIM.find((m) => m.id === mev), H = HAVA[hava], txt = `${M0.ikon} ${yil ? HAVA.kar.ikon : H.ikon}`;
    if (el._y !== txt) { simYaz(el, txt); el.onclick = () => this.ui.toast(yil ? `${M0.ad} · Yılbaşı karı` : `${M0.ad} · ${H.ad}`, `${M0.etki} ${hava !== 'acik' ? H.etki : ''}`, 'img/i-gunluk.png'); }
  },

  // ---------- festival bayrakları (ayın ilk 3 günü) ----------
  festivalKur(on) {
    if (!!this.bayrak === on && (!on || this.bayrak._lv === this.world.level)) return;
    if (this.bayrak) { this.scene.remove(this.bayrak); this.bayrak = null; }
    if (!on) return;
    const F = this.world.F, h = [2.6, 3.2, 3.6][Math.min(2, this.world.level)], p = [], renk = [0xd9343c, 0xf2c14e, 0x3b8fd8, 0x5fb84a, 0xff7fb0];
    const kose = [[F.x0, F.z0], [F.x1, F.z0], [F.x1, F.z1], [F.x0, F.z1], [F.x0, F.z0]];
    for (let s = 0; s < 4; s++) {
      const [ax, az] = kose[s], [bx, bz] = kose[s + 1], L = Math.hypot(bx - ax, bz - az), n = Math.floor(L / .9);
      for (let i = 1; i < n; i++) { const k = i / n, x = ax + (bx - ax) * k, z = az + (bz - az) * k, y = h - Math.sin(k * Math.PI) * .6;
        p.push(P(K(.2, .38, 3), renk[i % renk.length], [x, y - .18, z], [Math.PI, Math.atan2(bx - ax, bz - az), 0])); }
    }
    for (const [x, z] of kose.slice(0, 4)) p.push(P(S(.22, 8, 6), 0xffd25a, [x, h + .4, z]));
    const m = mesh(merge(p), MAT); m._lv = this.world.level; this.scene.add(m); this.bayrak = m;
  },
  kuleMenzil() { return this.menzilCarpan() * (this.eco?.w.castle || 1) >= 10 ? 1.15 : 1; },

  // ---------- tüccar gemisi ----------
  updateTgemi(now) {
    const G = this.eco.tuccarGemi(now);
    if (G && !this.tgemiM && this.world.gemiM) {
      const m = mesh(merge(GEMI.tuccar()), MAT); m.castShadow = true;
      m.position.set(-14.5, 0, 72.6); m.rotation.y = 1.05; this.scene.add(m); this.tgemiM = m;
    }
    if (!G && this.tgemiM) { this.scene.remove(this.tgemiM); this.tgemiM = null; }
    if (this.tgemiM) { this.tgemiM.position.y = Math.sin(now / 700) * .08; this.tgemiM.rotation.z = Math.sin(now / 900) * .04; }
  },
  // ---------- hazine: X işareti, kral üstünde durunca kazar ----------
  updateHazine(dt) {
    const H = this.eco.harita;
    if (H.x == null) { if (this.hazX) { this.scene.remove(this.hazX); this.hazX = null; this.kazEl?.remove(); this.kazEl = null; } return; }
    if (!this.hazX) {
      const p = [P(BX(1.8, .05, .3), 0xd9343c, [0, .05, 0], [0, Math.PI / 4, 0]), P(BX(1.8, .05, .3), 0xd9343c, [0, .05, 0], [0, -Math.PI / 4, 0]), P(C(.05, .05, 1.2, 6), 0x7a4e2a, [1.2, .6, -.6]), P(BX(.6, .4, .05), 0xe3cf98, [1.2, 1.1, -.6]), P(BX(.3, .05, .06), 0xd9343c, [1.2, 1.1, -.57], [0, 0, .7]), P(BX(.3, .05, .06), 0xd9343c, [1.2, 1.1, -.57], [0, 0, -.7])];
      this.hazX = isaret(mesh(merge(p), MAT), 'hazine'); this.hazX.position.set(H.x, 0, H.z); this.scene.add(this.hazX);
    }
    this.hazX.children; this.hazX.rotation.y = Math.sin(this.time) * .05;
    const d = Math.hypot(this.king.pos.x - H.x, this.king.pos.z - H.z);
    if (d < 1.4 && !this.over) {
      H.kaz = (H.kaz || 0) + dt;
      if (!this.kazEl) { this.kazEl = document.createElement('div'); this.kazEl.className = 'kaz-bar'; this.kazEl.innerHTML = sim('<b>⛏ Kazılıyor…</b><div><i></i></div>'); this.layer.appendChild(this.kazEl); }
      const s = this.project(V(H.x, 2.2, H.z)); this.kazEl.style.transform = `translate3d(${s.x}px,${s.y}px,0)`; this.kazEl.querySelector('i').style.width = Math.min(100, H.kaz / 2 * 100) + '%';
      if (Math.random() < dt * 8) this.dust?.(V(H.x + rnd(-.4, .4), .2, H.z + rnd(-.4, .4)), 3, .4, 0xb48a5c);
      if (H.kaz >= 2) {
        const got = this.eco.hazineKaz(Date.now()); this.sfx.play('win'); this.shake = .4;
        this.sparks?.emit(V(H.x, .8, H.z), { count: 40, color: 0xffd84a, speed: 7, life: .7, size: .25, gravity: 5, up: 1.2 });
        this.ui.modal({ title: '💰 Hazine bulundu!', img: 'img/i-harita.png', text: 'Sandık dolusu ganimet: ' + Object.entries(got).filter(([, v]) => v).map(([k, v]) => `${v} ${k.startsWith('p:') ? 'kahraman parçası' : (RES[k]?.ad || k).toLowerCase()}`).join(', ') + '. Yeni harita parçaları seferlerden, gemilerden ve gece baskınlarından düşer.', btn: 'Harika!' });
        this.hud(true);
      }
    } else if (this.kazEl) { H.kaz = 0; this.kazEl.remove(); this.kazEl = null; }
  },
  // ---------- yavru kediler: ilk kedi evinin önünde oynarlar ----------
  updateYavru(dt) {
    const Y = this.eco.w.yavru || [], ev = this.eco.done('kedievi')[0];
    this.yavrular ??= [];
    while (this.yavrular.length > Y.length) { const c = this.yavrular.pop(); this.sil(c.root); }
    if (!ev) return; const sp = this.slotPos(ev), mx = sp.x, mz = sp.z + 2.2;
    while (this.yavrular.length < Y.length) {
      const c = buildCat({ fur: [0xf08a2c, 0x9a9ca3, 0xffffff, 0x2c2a2e][this.yavrular.length % 4], furD: 0x6e4325, stripes: this.yavrular.length % 2 === 0, scale: .45 });
      c.root.position.set(mx + rnd(-1, 1), 0, mz + rnd(-.6, .6)); c.yaw = 0; c.hedef = null; c.bek = rnd(0, 2); this.scene.add(c.root); this.yavrular.push(c);
    }
    for (const c of this.yavrular) {
      const p = c.root.position; let s = 0;
      if (c.bek > 0) c.bek -= dt;
      else { if (!c.hedef) c.hedef = V(mx + rnd(-2.2, 2.2), 0, mz + rnd(-1, 1.4));
        const dx = c.hedef.x - p.x, dz = c.hedef.z - p.z, d = Math.hypot(dx, dz);
        if (d < .15) { c.hedef = null; c.bek = rnd(.8, 3); } else { s = Math.min(1.6, d / dt); p.x += dx / d * s * dt; p.z += dz / d * s * dt; c.yaw = Math.atan2(dx, dz); } }
      c.root.rotation.y = c.yaw; this.animCat(c, dt, s / 1.6);
    }
  },

  // ---------- canlılık: arılar, traktör, zıplayan balıklar ----------
  // ---------- inşaat çubukları: süren inşaat ve yükseltmelerin üstünde kalan süre ----------
  updateInsaat(dt) {
    const e = this.eco; if (!e) return; const now = Date.now(), L = (this._ins ??= new Map()), canli = new Set();
    this._insT = (this._insT || 0) - dt; const yaz = this._insT <= 0; if (yaz) this._insT = .25;
    // v143: binaların üstündeki süre çubukları kalktı; takip soldaki 🏗 düğmesinde
    const liste = [];
    for (const q of liste) {
      canli.add(q.id); let el = L.get(q.id);
      if (!el) { el = document.createElement('div'); el.className = 'ins-bar'; el.innerHTML = '<b></b><div><i></i></div>'; el.onclick = () => { if (q.kale) this.ui.panel?.('kale'); else this.ui.panel?.('bina', q.id); }; this.layer.appendChild(el); L.set(q.id, el); }
      const s = this.project(V(q.x, q.kale ? 7 : 3.9, q.z)); el.style.display = s.vis ? '' : 'none'; el.style.transform = `translate3d(${s.x}px,${s.y}px,0)`;
      if (yaz) { const tot = Math.max(1, q.until - q.start), k = Math.min(1, Math.max(0, (now - q.start) / tot)), kal = Math.ceil((q.until - now) / 1000);
        const sure = kal >= 3600 ? `${Math.floor(kal / 3600)}s ${Math.floor(kal % 3600 / 60)}dk` : kal >= 60 ? `${Math.floor(kal / 60)}:${String(kal % 60).padStart(2, '0')}` : `${kal} sn`;
        simYaz(el.firstChild, `${q.kale ? '🏰' : '🔨'} Sv ${q.lv} · ${sure}`); el.querySelector('i').style.width = (k * 100).toFixed(1) + '%'; }
    }
    for (const [id, el] of L) if (!canli.has(id)) { el.remove(); L.delete(id); }
  },
  updateCanli(dt) {
    this.dt0 = Math.min(.05, dt || .016);
    const e = this.eco, t = this.time;
    // arılar: her arıcının çevresinde 6 arı
    const ar = e.done('arici');
    this.arilar ??= [];
    if (this.arilar.length !== ar.length * 6) {
      this.arilar.forEach((m) => this.scene.remove(m)); this.arilar = [];
      const g = merge([P(S(.07, 6, 4), 0xffc21a, [0, 0, 0], [0, 0, 0], [1, 1, 1.4]), P(BX(.02, .015, .16), 0x2a1a0a, [0, .02, 0]), P(BX(.14, .01, .06), 0xffffff, [0, .07, 0])]);
      // v100: arılar çiçekten çiçeğe gider, her çiçekte biraz durup polen toplar, sonra kovana döner
      ar.forEach((b) => { const q = this.slotPos(b), k = 1.3, cicek = [], kovan = [];
        for (let i = 0; i < 10; i++) { const aa = i * 2.4, r = .4 + (i % 3) * .25; cicek.push([q.x + k * (1.3 + Math.cos(aa) * r), .27 * k + .12, q.z + k * (-.6 + Math.sin(aa) * r)]); }
        for (let i = 0; i < 3; i++) kovan.push([q.x + k * (-1.4 + i * .7), .55 * k, q.z + k * .9]);
        for (let i = 0; i < 6; i++) { const m = isaret(new THREE.Mesh(g, MAT), 'ari'); const p0 = cicek[i % cicek.length]; m.position.set(p0[0], p0[1] + .5, p0[2]); m.userData = { cicek, kovan, f: i * 1.7, dur: 'uc', hedef: cicek[(i * 3) % 10], bek: 0, polen: 0 }; this.scene.add(m); this.arilar.push(m); } });
    }
    for (const m of this.arilar) { const u = m.userData, P0 = m.position;
      if (u.dur === 'kon') { u.bek -= this.dt0 || .016; P0.y = u.hedef[1] + .05 + Math.abs(Math.sin(t * 9 + u.f)) * .03; m.rotation.y += .02;
        if (u.bek <= 0) { u.polen++; u.dur = 'uc'; u.hedef = u.polen >= 4 ? u.kovan[Math.floor(Math.random() * 3)] : u.cicek[Math.floor(Math.random() * u.cicek.length)]; if (u.polen > 4) u.polen = 0; } continue; }
      const dx = u.hedef[0] - P0.x, dz = u.hedef[2] - P0.z, dy = u.hedef[1] + .05 - P0.y, d = Math.hypot(dx, dz), hz = (this.dt0 || .016) * 1.6;
      if (d < .06 && Math.abs(dy) < .08) { u.dur = 'kon'; u.bek = 1 + Math.random() * 1.6; continue; }
      P0.x += dx / (d || 1) * Math.min(d, hz) + Math.sin(t * 7 + u.f) * .006; P0.z += dz / (d || 1) * Math.min(d, hz) + Math.cos(t * 6 + u.f) * .006;
      P0.y += dy * .08 + Math.sin(Math.min(1, d) * Math.PI) * .004 + Math.sin(t * 11 + u.f) * .004; m.rotation.y = Math.atan2(dx, dz) - Math.PI / 2; }
    // traktör: ahırdan süthaneye süt, bağdan fırına üzüm taşır
    const ciftler = [['ahir', 'suthane', 0xffffff], ['bag', 'firin', 0x7a3a8a], ['tarla', 'firin', 0xf2c14e]];
    this.traktor ??= [];
    for (const [a, b, renk] of ciftler) {
      const A = e.done(a).find((x) => x.w > 0), Bb = e.done(b)[0], id = a + b; let T = this.traktor.find((x) => x.id === id);
      if (!A || !Bb) { if (T) { this.scene.remove(T.m); this.traktor.splice(this.traktor.indexOf(T), 1); } continue; }
      if (!T) {
        const p = [P(BX(.7, .4, 1.0), 0xc4322c, [0, .45, .25]), P(BX(.5, .3, .4), 0xc4322c, [0, .75, .5]), P(C(.32, .32, .16, 12), 0x222222, [-.42, .32, -.05], [0, 0, Math.PI / 2]), P(C(.32, .32, .16, 12), 0x222222, [.42, .32, -.05], [0, 0, Math.PI / 2]), P(C(.18, .18, .12, 10), 0x222222, [-.38, .18, .65], [0, 0, Math.PI / 2]), P(C(.18, .18, .12, 10), 0x222222, [.38, .18, .65], [0, 0, Math.PI / 2]),
          P(C(.05, .05, .4, 6), 0x444444, [.2, .95, .7]), P(S(.17, 8, 6), 0xf08a2c, [0, 1.0, -.1]), P(K(.07, .12, 4), 0xf08a2c, [-.1, 1.17, -.1]), P(K(.07, .12, 4), 0xf08a2c, [.1, 1.17, -.1]), P(BX(.8, .12, .9), 0x8a5a35, [0, .35, -.95]), P(C(.13, .13, .45, 8), 0x222222, [-.45, .18, -.95], [0, 0, Math.PI / 2]), P(C(.13, .13, .45, 8), 0x222222, [.45, .18, -.95], [0, 0, Math.PI / 2])];
        const m = isaret(mesh(merge(p), MAT), 'traktor'); m.castShadow = true;
        const yuk = isaret(mesh(merge([P(C(.13, .13, .3, 8), renk, [-.2, .58, -.85]), P(C(.13, .13, .3, 8), renk, [.18, .58, -1.05]), P(C(.13, .13, .3, 8), renk, [.15, .58, -.75])]), MAT), a === 'ahir' ? 'yuk_sut' : 'yuk_uzum'); m.add(yuk);
        T = { id, m, yuk, k: 0, yon: 1, bek: 0 }; this.scene.add(m); this.traktor.push(T);
      }
      const p0 = this.slotPos(A), p1 = this.slotPos(Bb), ox = p1.x - p0.x, oz = p1.z - p0.z, L = Math.hypot(ox, oz) || 1, nx = -oz / L * 2.2, nz = ox / L * 2.2;
      // yeri değişmiş binalar arasında düz gidemez: çevreden dolanan yol çizilir, yol yoksa traktör çıkmaz
const yk = `${A.id}.${Bb.id}.${this.world.level}.${this.yerImza()}${this._agS || 0}`; if (T.yk !== yk || T.yol === undefined) { T.yk = yk; T.yol = this.yolBina?.(A, Bb) || (e.w.konum ? this.dolanYol(V(p0.x, 0, p0.z), V(p1.x, 0, p1.z), 1.6, 1.4) : null); T.gizli = !T.yol && !!e.w.konum; T.bas = 0; if (T.yol) { let u = 0; T.uz = T.yol.map((q, i) => (u += i ? Math.hypot(q.x - T.yol[i - 1].x, q.z - T.yol[i - 1].z) : 0)); } }
      T.m.visible = !T.gizli; if (T.gizli) continue;
      if (T.yol) { const boy = T.uz[T.uz.length - 1] || 1; if (T.bek > 0) T.bek -= dt; else { T.k += T.yon * dt * 2.6 / boy; if (T.k >= 1 || T.k <= 0) { T.k = Math.max(0, Math.min(1, T.k)); T.yon *= -1; T.bek = 2; } }
        const u = T.k * boy; let i = 0; while (i < T.uz.length - 2 && T.uz[i + 1] < u) i++; const a0 = T.yol[i], b0 = T.yol[i + 1] || a0, q = Math.min(1, (u - T.uz[i]) / Math.max(.001, (T.uz[i + 1] ?? 1) - T.uz[i])); T.m.position.set(a0.x + (b0.x - a0.x) * q, Math.abs(Math.sin(t * 9)) * .03, a0.z + (b0.z - a0.z) * q); T.m.rotation.y = Math.atan2((b0.x - a0.x) * T.yon, (b0.z - a0.z) * T.yon); T.yuk.visible = T.yon > 0; continue; }
      if (T.bek > 0) T.bek -= dt; else { T.k += T.yon * dt * 2.6 / L; if (T.k >= 1 || T.k <= 0) { T.k = Math.max(0, Math.min(1, T.k)); T.yon *= -1; T.bek = 2; } }
      const k = T.k, sx = p0.x + nx + ox * k, sz = p0.z + nz + oz * k; // yolun bir yanından gider
      T.m.position.set(sx, Math.abs(Math.sin(t * 9)) * .03, sz); T.m.rotation.y = Math.atan2(ox * T.yon, oz * T.yon); T.yuk.visible = T.yon > 0;
    }
    // balıklar: gölde ve denizde ara sıra zıplar
    this.baliklar ??= []; this._balT = (this._balT ?? 2) - dt;
    if (this._balT <= 0 && this.baliklar.length < 3) {
      this._balT = 1.5 + Math.random() * 2.5; const L = this.world.lakeC, gol = Math.random() < .55 && L;
      const a = Math.random() * 6.28, r = Math.random() * .7, cx = gol ? L.x + Math.cos(a) * L.rx * r : this.camTarget.x + rnd(-14, 14), cz = gol ? L.z + Math.sin(a) * L.rz * r : 58 + Math.random() * 10;
      const f = mesh(merge([P(S(.16, 8, 6), 0x9cc6e0, [0, 0, 0], [0, 0, 0], [1, .8, 2.1]), P(K(.14, .2, 4), 0x7aa8c6, [0, 0, -.36], [Math.PI / 2, 0, 0], [1, 1, .3])]), MAT); isaret(f, 'zipbalik');
      const halka = new THREE.Mesh(new THREE.RingGeometry(.2, .3, 20), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7, depthWrite: false })); halka.rotation.x = -Math.PI / 2; halka.position.set(cx, .06, cz);
      f.position.set(cx, 0, cz); f.rotation.y = Math.random() * 6.28; this.scene.add(f, halka); this.baliklar.push({ f, halka, k: 0 });
    }
    for (let i = this.baliklar.length - 1; i >= 0; i--) {
      const B0 = this.baliklar[i]; B0.k += dt / 1.1; const k = B0.k;
      B0.f.position.y = Math.sin(Math.min(1, k) * Math.PI) * 1.1 - .1; B0.f.rotation.x = (k - .5) * 2.2; B0.f.position.x += Math.sin(B0.f.rotation.y) * dt * 1.2; B0.f.position.z += Math.cos(B0.f.rotation.y) * dt * 1.2; B0.f.visible = k < 1;
      B0.halka.scale.setScalar(1 + k * 3); B0.halka.material.opacity = Math.max(0, .7 - k * .45);
      if (k > 1.6) { this.scene.remove(B0.f, B0.halka); B0.halka.geometry.dispose(); B0.halka.material.dispose(); this.baliklar.splice(i, 1); }
    }
  },
  binaAcikla() {
    const n = this.eco.w.bld.length; if (this._acN === n) return; this._acN = n;
    for (const b of this.eco.w.bld) { const q = this.slotPos(b); this.world.acikla(q.x, q.z, b.t === 'tarla' || b.t === 'bag' ? 3.6 : 3.1); }
  },
};
