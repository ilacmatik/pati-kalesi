// Pati Kalesi — görsel yenilikler (Game'e karışır): mevsim ve hava (kar, yağmur, yaprak, sis), gece baskını ışığı,
// festival bayrakları, tüccar gemisi, hazine X'i ve kazı, yavru kediler, kale terasları, kral kostümü.
import * as THREE from 'three';
import * as M from './models.js?v=79';
import { merge, P, S, C, B as BX, K, mesh, vcMat, buildCat } from './models.js?v=79';
import { SLOTS, RES } from './data.js?v=79';
import { MEVSIM, HAVA } from './yenilik.js?v=79';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (a, b) => a + Math.random() * (b - a);
const MAT = vcMat();
const $ = (id) => document.getElementById(id);

function karDoku() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  for (let i = 0; i < 260; i++) { const px = Math.random() * 256, py = Math.random() * 256, r = 6 + Math.random() * 26, g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 14); return t;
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
    this._kostum = null; this.kostumUygula();
  },

  // ---------- kral kostümü ----------
  kostumUygula() {
    const K0 = this.eco?.kostum?.(); const id = K0?.id || 'klasik'; if (this._kostum === id) return; this._kostum = id;
    const k = M.buildKing({ cape: K0?.cape, fur: K0?.fur, furD: K0?.furD, crown: !K0 || K0.sapka === 'tac' });
    const sapka = K0?.sapka, p = [];
    if (sapka === 'kask') p.push(P(new THREE.SphereGeometry(.32, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0xb8bcc4, [0, 1.16, 0], [0, 0, 0], [1.1, .85, 1.1]), P(BX(.06, .3, .06), 0xd9343c, [0, 1.5, 0]));
    if (sapka === 'korsan') p.push(P(C(.36, .4, .12, 12), 0x1c1a1e, [0, 1.25, 0]), P(BX(.7, .22, .12), 0x1c1a1e, [0, 1.36, .05]), P(S(.06, 6, 4), 0xffffff, [0, 1.38, .13]));
    if (sapka === 'hasir') p.push(P(C(.55, .55, .04, 16), 0xe3c47a, [0, 1.22, 0]), P(C(.26, .3, .24, 12), 0xe3c47a, [0, 1.34, 0]), P(C(.31, .31, .05, 12), 0x4f8a3a, [0, 1.27, 0]));
    if (sapka === 'sarik') p.push(P(S(.36, 12, 8), 0xf6f1e6, [0, 1.3, 0], [0, 0, 0], [1, .7, 1]), P(S(.09, 8, 6), 0x2fb87a, [0, 1.38, .3]), P(BX(.03, .22, .03), 0xffffff, [0, 1.5, .28], [-.3, 0, 0]));
    if (p.length) k.body.add(mesh(merge(p), k.mat));
    const old = this.king;
    if (old) { k.root.position.copy(old.root.position); k.root.rotation.y = old.root.rotation.y; k.root.scale.copy(old.root.scale); this.scene.remove(old.root); this.scene.add(k.root); k.arms[0].rotation.order = 'YXZ'; Object.assign(old, k, { pos: k.root.position }); }
  },

  // ---------- her kare ----------
  updateSahne(dt) {
    const e = this.eco; if (!e || !dt) return;
    const now = Date.now(), mev = e.mevsim(now).id, hava = e.hava(now);
    this._dh = e.dusmanHiz(now);
    // gece baskını ışığı
    const gece = this.raid?.gece && this.raid.state === 'raid' ? 1 : 0;
    this._gece += (gece - this._gece) * Math.min(1, dt * 1.2);
    const I = this._isik, gk = this._gece, sis = hava === 'sis' ? 1 : 0;
    if (this.hemi) this.hemi.intensity = I.hemi * (1 - .62 * gk);
    this.sun.intensity = I.sun * (1 - .7 * gk) * (hava === 'yagmur' || hava === 'firtina' ? .8 : 1);
    this.scene.background.copy(I.bg).lerp(new THREE.Color(0x1a2440), gk * .85);
    this.scene.fog.color.copy(I.fog).lerp(new THREE.Color(0x1a2440), gk * .85).lerp(new THREE.Color(0xd8dde2), sis * .3 * (1 - gk));
    const z = this.zoom || 1; this.scene.fog.near = 50 * z * (sis ? .75 : 1); this.scene.fog.far = 105 * z * (sis ? .85 : 1); // yakınlaştırmaya göre
    // zemin örtüsü: kışın kar lekeleri, yağmurda ıslak koyuluk
    const karOp = mev === 'kis' ? (hava === 'kar' ? .5 : .34) : 0, isOp = mev !== 'kis' && (hava === 'yagmur' || hava === 'firtina') ? .13 : 0;
    const om = this.ortu.material, im = this.islak.material, k = Math.min(1, dt * .5);
    om.opacity += (karOp - om.opacity) * k; im.opacity += (isOp - im.opacity) * k;
    this.ortu.visible = om.opacity > .01; this.islak.visible = im.opacity > .01;
    // yağış parçacıkları: kar, yağmur, sonbaharda yaprak
    const tur = hava === 'kar' ? 'kar' : hava === 'yagmur' || hava === 'firtina' ? 'yagmur' : mev === 'sonbahar' ? 'yaprak' : null;
    const Y = this.yagis; Y.visible = !!tur;
    if (tur) {
      if (Y._tur !== tur) { Y._tur = tur; Y.material.color.set(tur === 'kar' ? 0xffffff : tur === 'yagmur' ? 0x9ec4e6 : 0xe0802a); Y.material.size = tur === 'kar' ? .18 : tur === 'yagmur' ? .13 : .22; Y.material.opacity = tur === 'yaprak' ? .9 : .75; }
      const c = this.camTarget, a = Y.geometry.attributes.position, arr = a.array, vy = tur === 'kar' ? 1.6 : tur === 'yagmur' ? 14 : 1.2, t = this.time;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] -= vy * dt; if (tur !== 'yagmur') arr[i] += Math.sin(t * 1.3 + i) * dt * (tur === 'yaprak' ? 1.4 : .4);
        if (arr[i + 1] < 0) { arr[i + 1] = rnd(10, 14); arr[i] = rnd(-22, 22); arr[i + 2] = rnd(-22, 22); }
      }
      Y.position.set(c.x, 0, c.z); a.needsUpdate = true;
    }
    this.havaCip(now, mev, hava);
    this._ortT -= dt; if (this._ortT <= 0) { this._ortT = 2; this.festivalKur(e.festival(now)); this.terasKur(); this.kostumUygula(); }
    this.updateTgemi(now); this.updateHazine(dt); this.updateYavru(dt);
  },
  havaCip(now, mev, hava) {
    const el = $('hava'); if (!el) return; const M0 = MEVSIM.find((m) => m.id === mev), H = HAVA[hava], txt = `${M0.ikon} ${H.ikon}`;
    if (el.textContent !== txt) { el.textContent = txt; el.onclick = () => this.ui.toast(`${M0.ad} · ${H.ad}`, `${M0.etki} ${hava !== 'acik' ? H.etki : ''}`, 'img/i-gunluk.png'); }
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
  // ---------- kale terasları (kale 10+) ----------
  terasKur() {
    const on = (this.eco.w.castle || 1) >= 10; if (!!this.teras === on) return;
    if (!on) { this.scene.remove(this.teras); this.teras = null; return; }
    const p = [];
    for (const [x, z] of [SLOTS.kedievi[10], SLOTS.kedievi[11]]) {
      p.push(P(BX(4.4, .22, 3.6), 0xa9a59c, [x, .11, z]), P(BX(4.6, .08, 3.8), 0x8a867e, [x, .24, z]));
      for (const dx of [-2.1, 2.1]) p.push(P(BX(.22, .5, 3.6), 0x8a867e, [x + dx, .45, z]), P(BX(.5, .25, .5), 0x6f9a3c, [x + dx, .82, z - 1.4]), P(S(.25, 8, 6), 0xff7fb0, [x + dx, 1.05, z - 1.4]));
      p.push(P(BX(1.2, .12, .5), 0xa9a59c, [x, .06, z + 2.0]));
    }
    this.teras = mesh(merge(p), MAT); this.teras.receiveShadow = true; this.scene.add(this.teras);
  },
  kuleMenzil() { return (this.eco?.w.castle || 1) >= 10 ? 1.15 : 1; },

  // ---------- tüccar gemisi ----------
  updateTgemi(now) {
    const G = this.eco.tuccarGemi(now);
    if (G && !this.tgemiM && this.world.gemiM) {
      const m = this.world.gemiM.clone(); m.visible = true; m.scale.setScalar(1.7);
      m.add(mesh(merge([P(BX(1.3, .5, .05), 0x7a2a8a, [0, 2.2, .2]), P(S(.12, 8, 6), 0xf2c14e, [0, 2.95, 0])]), MAT));
      m.position.set(-9.5, 0, 57); m.rotation.y = Math.PI / 2; this.scene.add(m); this.tgemiM = m;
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
      this.hazX = mesh(merge(p), MAT); this.hazX.position.set(H.x, 0, H.z); this.scene.add(this.hazX);
    }
    this.hazX.children; this.hazX.rotation.y = Math.sin(this.time) * .05;
    const d = Math.hypot(this.king.pos.x - H.x, this.king.pos.z - H.z);
    if (d < 1.4 && !this.over) {
      H.kaz = (H.kaz || 0) + dt;
      if (!this.kazEl) { this.kazEl = document.createElement('div'); this.kazEl.className = 'kaz-bar'; this.kazEl.innerHTML = '<b>⛏ Kazılıyor…</b><div><i></i></div>'; this.layer.appendChild(this.kazEl); }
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
    while (this.yavrular.length > Y.length) { const c = this.yavrular.pop(); this.scene.remove(c.root); }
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
};
