// v147: Sefer savaş alanı: ordu kampa varınca gönderilen takım ile düşman karşı karşıya gelir, birkaç saniye kendiliğinden savaşır.
// Sonuç resolveMarch'ta bellidir (rapor); burası onu kendi askerlerinin modelleriyle canlandırır. Köyün sahnesinden ayrıdır, çizici ortaktır.
import * as THREE from 'three';
import { PARLAK, suZaman } from './grafik.js?v=146';
import * as M from './models.js?v=146';
import { Particles } from './fx.js?v=146';
import { buildSoldier } from './army.js?v=146';
import { GORUNUM } from './komutan.js?v=146';
import { ribbon } from './world.js?v=146';
import { UNITS, ENEMY, HEROES, CAMPS } from './data.js?v=146';
import { sim } from './simge.js?v=146';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), kis = (v, a, b) => Math.max(a, Math.min(b, v)), say = (n) => Math.round(n).toLocaleString('tr-TR');
const { P, C, K, S, B } = M, MENZIL = new Set(['okcu', 'avci', 'topcu', 'sapanci']);
const DUSMAN = { fare: { boss: 'kaptan', L: [['mizrakci', .45], ['kilicli', .33], ['sapanci', .22]] }, kopek: { boss: 'kralbuldok', L: [['kopek', .45], ['buldok', .33], ['tilki', .22]] } };
const T0 = 1.7, SON = 6.6, BITIS = 8.0; // karşılaşma, son vuruş, sahnenin kapanışı
const EN_COK = 24;

// rapordan iki tarafın dizilişi. Düşman sayısı güçlerin oranından gelir (yaklaşık)
export function dizilis(rep) {
  const N = {}; for (const o of [rep.back, rep.hurt, rep.lost]) for (const [k, n] of Object.entries(o || {})) N[k] = (N[k] || 0) + n;
  const biz = Object.entries(N).filter(([, n]) => n > 0).map(([k, n]) => ({ k, n })), top = biz.reduce((a, b) => a + b.n, 0), D = DUSMAN[rep.id] || DUSMAN.fare;
  const dt = Math.max(8 + Math.min(20, rep.lvl), Math.round(top * kis(rep.cp / Math.max(1, rep.ap), .1, 2.5)));
  const pay = (L, t) => { const say0 = L.map((q) => Math.max(1, Math.round(q.n / t * Math.min(EN_COK, t)))); return L.map((q, i) => ({ ...q, f: Math.min(q.n, say0[i]) })); };
  const dus = D.L.map(([k, o]) => ({ k, n: Math.max(1, Math.round(dt * o)) }));
  return { biz: pay(biz, top), dus: pay(dus, dt), top, dt, boss: D.boss, kayip: top ? Object.values(rep.hurt || {}).concat(Object.values(rep.lost || {})).reduce((a, b) => a + b, 0) / top : 0 };
}

export class SavasAlani {
  constructor(g, rep, bitti) { this.g = g; this.rep = rep; this.bitti = bitti; this.t = 0; this.F = []; this.ok = []; this.sars = 0; this.kur(); this.arayuz(); g.alan = this; document.body.classList.add('alan-acik'); }
  kur() {
    const g = this.g, sc = this.sc = new THREE.Scene(), kopek = this.rep.id === 'kopek'; sc.background = new THREE.Color(kopek ? 0x8fb48a : 0xa9cf8a); sc.fog = new THREE.Fog(sc.background, 60, 120);
    sc.add(new THREE.HemisphereLight(PARLAK ? 0xbfd8ff : 0xfff0d6, 0x7d9a4a, PARLAK ? .55 : 1.5)); if (PARLAK) { sc.environment = g.scene.environment; sc.environmentIntensity = .42; }
    const sun = new THREE.DirectionalLight(0xffdca8, PARLAK ? 3.4 : 2.6); sun.position.set(-15, 22, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 60 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sc.add(sun); this.sun = sun;
    const zemin = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), g.world.ground.material); zemin.rotation.x = -Math.PI / 2; zemin.receiveShadow = true; sc.add(zemin);
    sc.add(ribbon([[-2, 26], [.8, 15], [-.6, 6], [.5, -2], [-.4, -10], [1.5, -20], [-1, -30]], 9.5, g.world.pathMat, .014).mesh);
    // çevre: ağaç, çalı, kaya; ortadaki alan boş kalır
    const kon = (geo, x, z, s) => { const m = M.mesh(geo, g.mat.vc); m.position.set(x, 0, z); m.scale.setScalar(s); m.rotation.y = rnd(0, 6); m.receiveShadow = true; sc.add(m); };
    const ag = [M.treeGeo(1), M.treeGeo(2)], ca = M.bushGeo(3), ka = M.rockGeo(4);
    for (const [x, z] of [[-8, -12], [-9.5, -4], [-10, 5], [-8.5, 13], [8.5, -13], [10, -5], [10.5, 4], [9, 12], [-13, -9], [13, 9], [-6.8, -17.5], [7, 17.5]]) kon(ag[(x + z) & 1], x + rnd(-.6, .6), z + rnd(-.6, .6), rnd(1.2, 1.7));
    for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1; kon(i % 3 ? ca : ka, s * rnd(6, 8.4), rnd(-13, 13), rnd(.8, 1.4)); }
    this.kamp(kopek);
    this.toz = new Particles(sc, 420, false); this.kiv = new Particles(sc, 260, true);
    // birlikler: yakın dövüşçüler önde, menzilliler arkada
    const D = this.D = dizilis(this.rep); this.B = [];
    this.taraf(D.biz, 1); this.taraf(D.dus, -1);
    const T = g.eco.team.sav.slice(0, 3); T.forEach((id, i) => this.kahraman(id, (i - (T.length - 1) / 2) * 3.4));
    this.dovuscu(D.boss, -1, V(0, 0, -2.6), null, 'boss');
    // ölüm sırası: kaybeden taraf tükenir (son kalanlar kaçar), kazanan kendi kaybı kadar eksilir
    const w = this.rep.win; for (const t of [1, -1]) { const L = this.F.filter((f) => f.t === t && !f.onder).sort(() => Math.random() - .5), kaybeden = (t === 1) !== w, n = kaybeden ? L.length : Math.min(L.length - 1, Math.round(L.length * D.kayip));
      L.slice(0, n).forEach((f, i) => { const k = (i + 1) / Math.max(1, n); f.son = T0 + .9 + (SON - T0 - 1.1) * k * rnd(.93, 1); if (kaybeden && k > .8) f.kac = true; }); this.F.filter((f) => f.t === t && f.onder && kaybeden).forEach((f, i) => { f.son = SON - .1 - i * .35; f.kac = f.onder !== 'boss'; }); }
    this.cam = new THREE.PerspectiveCamera(32, 1, .1, 200); g.renderer.shadowMap.needsUpdate = true;
  }
  kamp(kopek) {
    const p = [], c = kopek ? 0x8a4a2a : 0x7a6a9a, d = kopek ? 0x5e3018 : 0x55486e;
    for (const [x, z, s] of [[-4.6, -13.5, 1.2], [0, -15.6, 1.6], [4.8, -13.2, 1.15]]) p.push(P(K(1.25 * s, 1.9 * s, 7), c, [x, .95 * s, z]), P(K(1.3 * s, .3 * s, 7), d, [x, .15 * s, z]), P(C(.05, .05, .8 * s, 5), 0x7a4e2a, [x, 2.2 * s, z]), P(B(.5 * s, .3 * s, .03), 0xd8321f, [x + .28 * s, 2.4 * s, z]));
    for (let i = -7; i <= 7; i++) if (Math.abs(i) > 1) p.push(P(K(.16, 1.3, 5), 0x7a5230, [i * .95, .65, -10.6 - Math.abs(i % 2) * .15], [.12, 0, 0]));
    p.push(P(C(.5, .6, .15, 8), 0x6b625a, [2.4, .08, -11.8]), P(K(.32, .8, 6), 0xff8a2a, [2.4, .5, -11.8]), P(K(.18, .5, 6), 0xffd84a, [2.4, .45, -11.7]));
    for (const x of [-4.4, 4.4]) p.push(P(C(.06, .06, 2.6, 6), 0x7a4e2a, [x, 1.3, 11.5]), P(B(.95, .62, .04), 0x2f7fe0, [x + .5, 2.2, 11.5]), P(S(.12, 8, 6), 0xf2c14e, [x, 2.66, 11.5]));
    const m = M.mesh(M.merge(p), this.g.mat.vc); m.receiveShadow = true; this.sc.add(m);
  }
  taraf(L, t) {
    for (const arka of [0, 1]) { const G = L.filter((q) => +MENZIL.has(q.k) === arka); let gen = G.map((q) => Math.min(4, Math.ceil(Math.sqrt(q.f * 1.3)))), top = gen.reduce((a, b) => a + b * .98 + .8, -.8), x = -top / 2;
      G.forEach((q, i) => { const b = { ...q, t, U: [], kalan: q.n }; this.B.push(b); for (let j = 0; j < q.f; j++) { const s = j % gen[i], r = Math.floor(j / gen[i]); this.dovuscu(q.k, t, V(x + s * .98 + rnd(-.08, .08), 0, t * (3.7 + arka * 3.3 + r * .98 + rnd(-.08, .08))), b); } x += gen[i] * .98 + .8; }); }
  }
  dovuscu(k, t, p, b, onder) {
    const E = ENEMY[k], r = t === 1 ? buildSoldier(k) : E.model || E.dog ? M.buildDog(k) : M.buildMouse(k), s = t === 1 ? 1.12 : (E.scale || 1) * (onder ? 1.05 : 1.12);
    r.root.scale.setScalar(s); r.root.position.copy(p); this.sc.add(r.root); const f = Object.assign(r, { k, t, s0: s, pos: r.root.position, yaw: t === 1 ? Math.PI : 0, menzil: MENZIL.has(k) ? 6 : onder ? 1.5 : 1.05, hiz: rnd(3.6, 4.4), cd: rnd(0, .7), vur: 0, walk: rnd(0, 6), son: Infinity, b, onder, sars: 0, ev: p.clone() });
    r.root.rotation.y = f.yaw; b?.U.push(f); this.F.push(f); return f;
  }
  kahraman(id, x) {
    const q = GORUNUM[id] || {}, r = M.buildKing({ ...q, fur: q.fur ?? 0xb5682f, crown: false, cape: q.cape ?? 0xb81e2a }), H = HEROES[id], uz = H.units?.length && H.units.every((u) => MENZIL.has(u));
    const hal = new THREE.Mesh(new THREE.RingGeometry(.72, .9, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x4ad0ff, transparent: true, opacity: .9, depthWrite: false })); hal.position.y = .05; r.root.add(hal);
    r.root.scale.setScalar(1.42); r.root.position.set(x, 0, uz ? 6.3 : 2.5); this.sc.add(r.root); r.root.rotation.y = Math.PI;
    this.F.push(Object.assign(r, { k: id, t: 1, s0: 1.42, pos: r.root.position, yaw: Math.PI, menzil: uz ? 6.5 : 1.4, hiz: 4.2, cd: rnd(0, .4), vur: 0, walk: 0, son: Infinity, b: null, onder: id, sars: 0, ev: r.root.position.clone(), hal }));
  }
  arayuz() {
    const g = this.g, r = this.rep, C0 = CAMPS[r.id], T = g.eco.team.sav.slice(0, 3), el = this.el = document.createElement('div'); el.className = 'sa';
    el.innerHTML = sim(`<div class="sa-ust"><div class="sa-t biz"><img src="img/h-kral.jpg" alt=""><div><small>Sen</small><b>${say(r.ap)}</b><i><u></u></i></div></div><span class="sa-vs">VS</span><div class="sa-t dus"><div><small>${C0.ad} ${r.lvl}</small><b>${say(r.cp)}</b><i><u></u></i></div><img src="${ENEMY[this.D.boss].img}" alt=""></div></div>
      <div class="sa-et-kat"></div><div class="sa-mesaj"></div><div class="sa-kah">${T.map((id) => `<div data-h="${id}"><img src="${HEROES[id].img}" alt="${HEROES[id].ad}"><i></i></div>`).join('')}</div><button class="sa-gec">Geç ›</button>`);
    document.body.appendChild(el); el.querySelector('.sa-gec').onclick = () => this.kapat();
    const kat = el.querySelector('.sa-et-kat'); for (const b of this.B) { const e = b.el = document.createElement('div'); e.className = 'sa-et ' + (b.t === 1 ? 'biz' : 'dus'); e.innerHTML = `<img src="${(b.t === 1 ? UNITS : ENEMY)[b.k].img}" alt=""><b>${b.n}</b>`; kat.appendChild(e); }
    this.ms = el.querySelector('.sa-mesaj'); this.can = [...el.querySelectorAll('.sa-t u')]; this.H = T; this.hs = 0; this.mesaj('Karşı karşıya!');
  }
  mesaj(y, c = '') { this.ms.textContent = y; this.ms.className = 'sa-mesaj ' + c; void this.ms.offsetWidth; this.ms.classList.add('gel'); }
  canli(t) { return this.F.filter((f) => f.t === t && !f.oldu && !f.kaciyor); }
  frame(dt) {
    const g = this.g, t0 = this.t, t = this.t += dt; if (t0 < T0 && t >= T0) { this.mesaj('Hücum!'); g.sfx.play('wave'); }
    if (t0 < SON && t >= SON) { this.mesaj(this.rep.win ? 'Zafer!' : 'Geri çekiliyoruz', this.rep.win ? 'iyi' : 'kotu'); g.sfx.play(this.rep.win ? 'win' : 'lose'); }
    if (t >= BITIS) return this.kapat();
    // kahraman yetenekleri sırayla
    if (this.hs < this.H.length && t > T0 + 1.2 + this.hs * 1.1 && t < SON - .5) this.yetenek(this.H[this.hs++]);
    const biz = this.canli(1), dus = this.canli(-1), dovus = t >= T0 && t < SON;
    for (const f of this.F) {
      if (f.oldu) { if (f.oldu < 9) { f.oldu += dt; const k = kis(1 - (f.oldu - 1) / .28, 0, 1); f.root.scale.setScalar(f.s0 * Math.max(.001, k)); f.root.rotation.z = (1 - k) * 1.2; if (k <= 0) { f.root.visible = false; f.oldu = 9; } } continue; }
      if (t >= f.son && !f.kaciyor) { if (f.kac) f.kaciyor = true; else { f.oldu = 1; this.toz.emit(V(f.pos.x, .6, f.pos.z), { count: 9, color: 0xf2ead8, speed: 2.4, life: .5, size: .5, gravity: -1, grow: 1 }); if (Math.random() < .35) g.sfx.play('hit', .1); continue; } }
      let vx = 0, vz = 0, sp = 0; const L = f.t === 1 ? dus : biz;
      if (f.kaciyor) { vz = f.t * 6; vx = f.pos.x * .3; }
      else if (dovus) {
        if (!(f.hdf && !f.hdf.oldu && !f.hdf.kaciyor && f.hT > t)) { let bd = 1e9; f.hdf = null; for (const m of L) { const d = (m.pos.x - f.pos.x) ** 2 + (m.pos.z - f.pos.z) ** 2 * .8; if (d < bd) { bd = d; f.hdf = m; } } f.hT = t + rnd(.35, .7); }
        const m = f.hdf; if (m) { const dx = m.pos.x - f.pos.x, dz = m.pos.z - f.pos.z, d = Math.hypot(dx, dz) || 1, r = f.menzil + (m.onder ? .35 : 0); f.bak = Math.atan2(dx, dz); if (d > r) { vx = dx / d * f.hiz; vz = dz / d * f.hiz; } else if ((f.cd -= dt) <= 0) { f.cd = rnd(.55, .85); f.vur = .28; this.vurus(f, m); } }
      } else if (t >= SON) f.zipla = (f.t === 1) === this.rep.win;
      if (dovus || f.kaciyor) for (const o of this.F) { if (o === f || o.oldu) continue; const ox = f.pos.x - o.pos.x, oz = f.pos.z - o.pos.z, d2 = ox * ox + oz * oz, mm = f.onder || o.onder ? 1.1 : .86; if (d2 < mm * mm && d2 > 1e-5) { const d = Math.sqrt(d2), k = (mm - d) / mm * 5; vx += ox / d * k; vz += oz / d * k; } }
      sp = Math.hypot(vx, vz); f.pos.x += vx * dt; f.pos.z += vz * dt; const hed = f.kaciyor ? Math.atan2(vx, vz) : f.bak ?? f.yaw; let q = ((hed - f.yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; f.yaw += q * Math.min(1, dt * 12); f.root.rotation.y = f.yaw;
      this.canlandir(f, dt, sp > .4 ? sp : 0, t);
    }
    // ok ve yumaklar
    for (let i = this.ok.length - 1; i >= 0; i--) { const o = this.ok[i]; o.t += dt / o.d; const k = Math.min(1, o.t); o.m.position.lerpVectors(o.a, o.b, k); o.m.position.y += Math.sin(k * Math.PI) * o.h; if (o.dik) o.m.lookAt(o.b.x, o.m.position.y - (k - .5) * o.h, o.b.z); if (k >= 1) { this.kiv.emit(o.b, { count: o.dik ? 3 : 12, color: 0xffd27a, speed: 4, life: .28, size: .22 }); this.sc.remove(o.m); this.ok.splice(i, 1); } }
    for (const f of this.F) if (f.hal) f.hal.scale.setScalar(1 + Math.sin(t * 5) * .05);
    this.toz.update(dt); this.kiv.update(dt); this.kamera(dt, t); this.etiket(biz, dus);
    const r = g.renderer; r.shadowMap.needsUpdate = (this._n = (this._n || 0) + 1) % 2 === 0; suZaman.value = performance.now() / 1000; if (g.son) g.son.ciz(this.sc, this.cam); else r.render(this.sc, this.cam);
  }
  canlandir(f, dt, sp, t) {
    f.walk += dt * sp; const w = f.walk * 3.4, a = Math.min(1, sp / 2); f.legs[0].rotation.x = Math.sin(w) * .85 * a; f.legs[1].rotation.x = -Math.sin(w) * .85 * a;
    f.vur = Math.max(0, f.vur - dt); const v = f.vur > 0 ? Math.sin((1 - f.vur / .28) * Math.PI) : 0, z = f.zipla ? Math.abs(Math.sin(t * 7 + f.walk)) : 0;
    f.body.position.y = Math.abs(Math.sin(w)) * .07 * a + z * .4; f.body.rotation.z = Math.sin(w) * .07 * a; f.body.rotation.x = a * .1 + v * .16;
    if (f.arms) { f.arms[0].rotation.x = f.zipla ? -2.7 : -.35 - v * 1.7; if (f.arms[1]) f.arms[1].rotation.x = f.zipla ? -2.7 : -Math.sin(w) * .5 * a - .2; if (f.tail) f.tail.rotation.y = Math.sin(t * 3 + f.walk) * .35; if (f.cape) f.cape.rotation.x = a * .6; }
    else if (f.armR) { f.armR.position.z = .05 + v * .3; f.armR.rotation.x = f.zipla ? -2.4 : -v * .5; }
    f.sars = Math.max(0, f.sars - dt); if (f.mat?.emissive) f.mat.emissiveIntensity = f.sars > 0 ? .8 : 0; const q = f.sars / .14; f.root.scale.set(f.s0 * (1 + q * .12), f.s0 * (1 - q * .12), f.s0 * (1 + q * .12));
  }
  vurus(f, m) {
    if (f.menzil > 3) {
      const top = f.k === 'topcu' || f.k === 'sapanci', a = V(f.pos.x, 1, f.pos.z), b = V(m.pos.x, .7, m.pos.z), geo = top ? this.g.geo.yarn : M.ortak('alan-ok', () => M.merge([P(C(.022, .022, .6, 4), 0x8a5a35, [0, 0, 0], [Math.PI / 2, 0, 0]), P(K(.05, .14, 4), 0xdfe4ea, [0, 0, .33], [Math.PI / 2, 0, 0])]));
      const o = new THREE.Mesh(geo, this.g.mat.vc); if (f.k === 'topcu') o.scale.setScalar(2); this.sc.add(o); this.ok.push({ m: o, a, b, t: 0, d: top ? .6 : .32, h: top ? 2.2 : .9, dik: !top }); if (Math.random() < .3) this.g.sfx.play('swing', .12); m.sars = Math.max(m.sars, 0);
    } else { m.sars = .14; this.kiv.emit(V((f.pos.x + m.pos.x) / 2, .8, (f.pos.z + m.pos.z) / 2), { count: f.onder ? 7 : 3, color: 0xffe9a8, speed: 4, life: .2, size: .16 }); if (Math.random() < .22) this.g.sfx.play('hit', .12); }
  }
  yetenek(id) {
    const f = this.F.find((q) => q.k === id && !q.oldu && !q.kaciyor), H = HEROES[id]; if (!f) return; const d = this.canli(-1).sort((a, b) => a.pos.distanceTo(f.pos) - b.pos.distanceTo(f.pos))[0], p = d ? d.pos : f.pos;
    this.el.querySelector(`[data-h="${id}"]`)?.classList.add('kullandi'); this.mesaj(`${H.ad}!`, 'yt'); f.vur = .28; this.sars = .35; this.g.sfx.play('crit');
    this.kiv.emit(V(p.x, .5, p.z), { count: 46, color: GORUNUM[id]?.cape ? 0xffb03a : 0x7fe3ff, speed: 8, life: .5, size: .42, gravity: 4, up: 1 }); this.toz.emit(V(p.x, .3, p.z), { count: 14, color: 0xe8d9b8, speed: 4, life: .6, size: .6, gravity: 0, grow: 1.2 });
    for (const m of this.canli(-1)) { const x = m.pos.x - p.x, z = m.pos.z - p.z, u = Math.hypot(x, z); if (u < 2.4) { m.sars = .14; if (!m.onder) { m.pos.x += x / (u || 1) * .5; m.pos.z -= .6; } } }
  }
  kamera(dt, t) {
    const W = this.g.W || innerWidth, H = this.g.H || innerHeight, a = W / H; if (this.cam.aspect !== a) { this.cam.aspect = a; this.cam.updateProjectionMatrix(); }
    const yak = Math.min(1, Math.max(0, (t - T0) / 1.4)), gen = 16 - yak * 3.8, uz = Math.max(gen / (.573 * a), (a > 1 ? 12 : 16) / .573); this._u = this._u ? THREE.MathUtils.damp(this._u, uz, 4, dt) : uz * 1.12;
    this.sars = Math.max(0, this.sars - dt); const s = localStorage.getItem('pk_sars') === '0' ? 0 : this.sars * .5, h = V(0, .5, 0); this.cam.position.set(1, 1.28, 1).normalize().multiplyScalar(this._u).add(h).add(V(rnd(-s, s), rnd(-s, s), 0)); this.cam.lookAt(h); this.cam.updateMatrixWorld();
  }
  etiket(biz, dus) {
    const W = this.g.W || innerWidth, H = this.g.H || innerHeight; const o = (t, L) => { const F = this.F.filter((f) => f.t === t); return kis(F.reduce((a, f) => a + (L.includes(f) ? (f.onder ? 4 : 1) : 0), 0) / F.reduce((a, f) => a + (f.onder ? 4 : 1), 0), 0, 1); };
    this.can[0].style.width = o(1, biz) * 100 + '%'; this.can[1].style.width = o(-1, dus) * 100 + '%';
    for (const b of this.B) { const U = b.U.filter((f) => !f.oldu && !f.kaciyor); if (!U.length) { b.el.style.display = 'none'; continue; } let x = 0, z = 0; for (const f of U) { x += f.pos.x; z += f.pos.z; } const p = V(x / U.length, 2.5, z / U.length).project(this.cam), n = Math.max(1, Math.round(b.n * U.length / b.U.length)); if (n !== b.kalan) { b.kalan = n; b.el.lastChild.textContent = n; }
      b.el.style.transform = `translate3d(${((p.x + 1) / 2 * W).toFixed(1)}px,${((1 - p.y) / 2 * H).toFixed(1)}px,0) translate(-50%,-100%)`; }
  }
  kapat() {
    if (this.bittiMi) return; this.bittiMi = true; const g = this.g; g.alan = null; document.body.classList.remove('alan-acik'); this.el.remove(); g.renderer.shadowMap.needsUpdate = true;
    this.sc.traverse((o) => { if (o.geometry && !o.geometry.userData.ortak && o.geometry !== g.geo.yarn) o.geometry.dispose(); if (o.isPoints) o.material.dispose(); if (o.isLight) o.shadow?.dispose?.(); }); for (const f of this.F) f.mat?.dispose?.(); this.bitti?.();
  }
}
