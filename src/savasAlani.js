// v147: Sefer savaş alanı: ordu kampa varınca gönderilen takım ile düşman karşı karşıya gelir, birkaç saniye kendiliğinden savaşır.
// Sonuç resolveMarch'ta bellidir (rapor); burası onu kendi askerlerinin modelleriyle canlandırır. Köyün sahnesinden ayrıdır, çizici ortaktır.
import * as THREE from 'three';
import { isaret, ekModel } from './blender3d.js?v=202';
import { PARLAK, ORTA, suZaman } from './grafik.js?v=202';
import * as M from './models.js?v=202';
import { Particles } from './fx.js?v=202';
import { buildSoldier } from './army.js?v=202';
import { GORUNUM } from './komutan.js?v=202';
import { ribbon } from './world.js?v=202';
import { UNITS, ENEMY, HEROES, CAMPS } from './data.js?v=202';
import { sim } from './simge.js?v=202';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), kis = (v, a, b) => Math.max(a, Math.min(b, v)), say = (n) => Math.round(n).toLocaleString('tr-TR');
const { P, C, K, S, B } = M, MENZIL = new Set(['okcu', 'avci', 'topcu', 'sapanci', 'buyucu', 'yildizok']);
const DUSMAN = { fare: { boss: 'kaptan', L: [['mizrakci', .45], ['kilicli', .33], ['sapanci', .22]] }, kopek: { boss: 'kralbuldok', L: [['kopek', .45], ['buldok', .33], ['tilki', .22]] }, kurt: { boss: 'kurtkral', L: [['tilki', .4], ['kopek', .35], ['buldok', .25]] } };
const T0 = 1.7, SON = 6.6, BITIS = 8.0; // karşılaşma, son vuruş, sahnenin kapanışı
const EN_COK = 24;

// dev canavarlar: av sahnesinde tek başına orduya karşı
const DEV = { sican: { k: 'kaptan', s: 3.3, r: 1.5 }, domuz: { k: 'domuz', s: 2.9, r: 1.7 }, ayi: { k: 'ayi', s: 4, r: 1.6 } };
function domuzYap() {
  const mat = M.vcMat({ emissive: 0xffffff, emissiveIntensity: 0 }), root = new THREE.Group(), body = new THREE.Group(), K0 = 0x6b4a34, K1 = 0x4a3222; root.add(body);
  const p = [P(S(.46, 14, 10), K0, [0, .62, -.08], [0, 0, 0], [.92, .88, 1.3]), P(S(.33, 12, 9), K0, [0, .66, .52], [0, 0, 0], [1, .95, 1]), P(C(.15, .18, .2, 10), 0xc98a7a, [0, .56, .88], [Math.PI / 2, 0, 0])];
  for (const x of [-1, 1]) p.push(P(S(.03, 6, 4), 0x3a1c14, [x * .06, .57, .985]), P(S(.045, 8, 6), 0x1a0c08, [x * .17, .76, .78]), P(K(.045, .26, 6), 0xf6ecd2, [x * .17, .56, .86], [.5, 0, x * -.5]), P(K(.1, .2, 5), K1, [x * .22, .97, .45], [-.2, 0, x * -.35]));
  for (let i = 0; i < 7; i++) p.push(P(K(.07, .24, 4), K1, [0, 1.04 - Math.abs(i - 2) * .025, .4 - i * .16], [-.5, 0, 0]));
  p.push(P(C(.02, .03, .25, 5), K1, [0, .75, -.72], [-.8, 0, 0])); body.add(isaret(M.mesh(M.merge(p), mat), 'domuz'));
  const legs = [1, -1].map((q) => { const g = new THREE.Group(); g.position.set(0, .34, 0); g.add(isaret(M.mesh(M.merge([P(C(.1, .08, .36, 7), K1, [.24, -.16, .3 * q]), P(C(.1, .08, .36, 7), K1, [-.24, -.16, -.32 * q])]), mat), 'domuz_bacak' + (q > 0 ? 1 : 0))); root.add(g); return g; });
  const armR = new THREE.Group(); body.add(armR); return { root, body, legs, armR, armL: new THREE.Group(), mat };
}
// Blender'daki eklemli dev: gövde, baş, dört uzuv (ön/kol, arka/bacak), kuyruk. [parça, x, y, z, ayna]
const DEV3 = {
  sican: { s: 1.12, b: [0, 1.9, .75], o: [.55, 1.02, .75], a: [.85, .70, -.45], k: [0, .85, -1.5] }, domuz: { s: 1.14, b: [0, 1.55, 1.25], o: [.55, 1.27, .65], a: [.52, 1.27, -1.05], k: [0, 1.7, -1.75] }, ayi: { s: .96, b: [0, 3.05, .12], o: [1.05, 2.7, 0], a: [.55, .95, 0] },
};
export const dusmanYap = (k) => { const E = ENEMY[k]; return k === 'domuz' ? domuzYap() : E.siege ? M.buildSiege(k) : E.model ? M.buildDog(k) : E.fly ? M.buildCrow(k) : E.dig ? M.buildMole() : E.dog ? M.buildDog(k) : M.buildMouse(k); };

// rapordan iki tarafın dizilişi. Düşman sayısı güçlerin oranından gelir (yaklaşık)
const pay = (L, t) => { const say0 = L.map((q) => Math.max(1, Math.round(q.n / t * Math.min(EN_COK, t)))); return L.map((q, i) => ({ ...q, f: Math.min(q.n, say0[i]) })); };
const kayipO = (rep, top) => top ? Object.values(rep.hurt || {}).concat(Object.values(rep.lost || {})).reduce((a, b) => a + b, 0) / top : 0;
export function dizilis(rep) {
  const N = {}; for (const o of [rep.back, rep.hurt, rep.lost]) for (const [k, n] of Object.entries(o || {})) N[k] = (N[k] || 0) + n;
  const biz = Object.entries(N).filter(([, n]) => n > 0).map(([k, n]) => ({ k, n })), top = biz.reduce((a, b) => a + b.n, 0), D = rep.dizi || DUSMAN[rep.id] || DUSMAN.fare; if (rep.tur === 'av') return { biz: pay(biz, top), dus: [], top, dt: 1, dev: rep.id, kayip: kayipO(rep, top) };
  const dt = Math.max(8 + Math.min(20, rep.lvl || 1), Math.round(top * kis(rep.cp / Math.max(1, rep.ap), .1, 2.5)));
  const dus = D.L.map(([k, o]) => ({ k, n: Math.max(1, Math.round(dt * o)) }));
  return { biz: pay(biz, top), dus: pay(dus, dt), top, dt, boss: D.boss, kayip: kayipO(rep, top) };
}

export class SavasAlani {
  constructor(g, rep, bitti) { this.g = g; this.rep = rep; this.bitti = bitti; this.t = 0; this.F = []; this.ok = []; this.sars = 0; this.kur(); this.arayuz(); g.alan = this; document.body.classList.add('alan-acik'); }
  kur() {
    const g = this.g, sc = this.sc = new THREE.Scene(), kopek = this.rep.id === 'kopek' || this.rep.id === 'kurt', tur = this.rep.tur || 'sefer', kule = tur === 'kule'; sc.background = new THREE.Color(kule ? 0x1c1830 : kopek ? 0x8fb48a : 0xa9cf8a); sc.fog = new THREE.Fog(sc.background, 60, 120);
    sc.add(new THREE.HemisphereLight(PARLAK ? 0xbfd8ff : 0xfff0d6, 0x7d9a4a, ORTA ? 1.15 : PARLAK ? .55 : 1.5)); if (PARLAK) { sc.environment = g.scene.environment; sc.environmentIntensity = .42; }
    const sun = new THREE.DirectionalLight(0xffdca8, PARLAK ? 3.4 : 2.6); sun.position.set(-15, 22, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 60 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sc.add(sun); this.sun = sun;
    const av = tur === 'av'; if (av) this.inYeri(); if (kule) this.arena(); else {
    const zemin = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), g.world.ground.material); zemin.rotation.x = -Math.PI / 2; zemin.receiveShadow = true; sc.add(zemin);
    if (!av) sc.add(ribbon([[-2, 26], [.8, 15], [-.6, 6], [.5, -2], [-.4, -10], [1.5, -20], [-1, -30]], 9.5, g.world.pathMat, .014).mesh);
    // çevre: ağaç, çalı, kaya; ortadaki alan boş kalır
    const kon = (geo, x, z, s) => { const m = isaret(M.mesh(geo, g.mat.vc), geo === ca ? 'cali1' : geo === ka ? 'kaya1' : geo === ag[0] ? 'agac0' : 'agac2'); m.position.set(x, 0, z); m.scale.setScalar(s); m.rotation.y = rnd(0, 6); m.receiveShadow = true; sc.add(m); };
    const ag = [M.treeGeo(1), M.treeGeo(2)], ca = M.bushGeo(3), ka = M.rockGeo(4);
    if (av) for (let i = 0; i < 16; i++) { const a = 1.2 + i * .37, r = rnd(15, 21), x = Math.sin(a + .7) * r, z = Math.cos(a + .7) * r; if (x + z < 16) kon(ag[i & 1], x, z, rnd(1.4, 2)); } else
    for (const [x, z] of [[-8, -12], [-9.5, -4], [-10, 5], [-8.5, 13], [8.5, -13], [10, -5], [10.5, 4], [9, 12], [-13, -9], [13, 9], [-6.8, -17.5], [7, 17.5]]) kon(ag[(x + z) & 1], x + rnd(-.6, .6), z + rnd(-.6, .6), rnd(1.2, 1.7));
    if (!av) for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1; kon(i % 3 ? ca : ka, s * rnd(6, 8.4), rnd(-13, 13), rnd(.8, 1.4)); }
    if (tur === 'sefer') this.kamp(kopek); else if (!av) for (let i = 0; i < 9; i++) kon(i % 3 ? ag[i & 1] : ka, -8 + i * 2.1 + rnd(-.5, .5), rnd(-19, -13), rnd(1.2, 1.9));
    }
    this.toz = new Particles(sc, 420, false); this.kiv = new Particles(sc, 260, true);
    // birlikler: yakın dövüşçüler önde, menzilliler arkada
    const D = this.D = dizilis(this.rep); this.B = [];
    this.taraf(D.biz, 1); this.taraf(D.dus, -1);
    const T = g.eco.team.sav.slice(0, 3); T.forEach((id, i) => this.kahraman(id, (i - (T.length - 1) / 2) * 3.4));
    if (D.dev) { const q = DEV[D.dev]; this.dev = this.dovuscu(q.k, -1, V(0, 0, -5), null, 'boss', q); this.devGiy(this.dev, D.dev); } else if (D.boss) this.dovuscu(D.boss, -1, V(0, 0, -2.6), null, 'boss');
    // ölüm sırası: kaybeden taraf tükenir (son kalanlar kaçar), kazanan kendi kaybı kadar eksilir
    const w = this.rep.win; for (const t of [1, -1]) { const L = this.F.filter((f) => f.t === t && !f.onder).sort(() => Math.random() - .5), kaybeden = (t === 1) !== w, n = kaybeden ? L.length : Math.min(L.length - 1, Math.round(L.length * D.kayip));
      L.slice(0, n).forEach((f, i) => { const k = (i + 1) / Math.max(1, n); f.son = T0 + .9 + (SON - T0 - 1.1) * k * rnd(.93, 1); if (kaybeden && (k > .8 || this.rep.olmez)) f.kac = true; }); this.F.filter((f) => f.t === t && f.onder && kaybeden).forEach((f, i) => { f.son = SON - .1 - i * .35; f.kac = f.onder !== 'boss'; }); }
    // av: yaralanan canavar ölmez, kaçar; askerler yalnız kendi kaybı kadar eksilir
    if (this.dev) { this.dev.son = SON - .1; this.dev.kac = !this.rep.win; if (!this.rep.win) { const L = this.F.filter((f) => f.t === 1 && !f.onder), n = Math.min(L.length - 1, Math.round(L.length * D.kayip)); this.F.forEach((f) => { if (f !== this.dev) { f.son = Infinity; f.kac = false; } }); L.slice(0, n).forEach((f, i) => { f.son = T0 + 1.4 + (SON - T0 - 1.8) * (i + 1) / n; }); } }
    this.cam = new THREE.PerspectiveCamera(32, 1, .1, 200); g.renderer.shadowMap.needsUpdate = true;
  }
  // canavar avı: Blender'da yapılan in önü ve canavara özel eşyalar
  inYeri() { const id = this.rep.id, M4 = [[-6.8, -4.4], [-4.4, -7.6]]; for (const ad of ['av_alan', 'av_e_' + id]) ekModel('av', ad).then((m) => { if (m && !this.bittiMi) { m.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); this.sc.add(m); } }).catch(() => {}); if (!ORTA || M4) this.mesale = M4.map(([x, z]) => { const l = new THREE.PointLight(0xff9a40, 34, 11, 1.8); l.position.set(x, 2.6, z); this.sc.add(l); return l; }); }
  async devGiy(f, id) {
    const T = DEV3[id]; if (!T) return; try {
      const al = (p) => ekModel('av', `av_${id}_${p}`), [g, b, o1, o2, a1, a2, k] = await Promise.all([al('g'), al('b'), al('o'), al('o'), al('a'), al('a'), T.k ? al('k') : null]); if (this.bittiMi || !g || !b) return; const R = new THREE.Group(), GV = new THREE.Group(), koy = (m, p, x = 1) => { if (!m) return null; const q = new THREE.Group(); q.position.set(p[0] * x, p[1], p[2]); if (x < 0) q.scale.x = -1; q.add(m); return q; };
      GV.add(g); const d = { R, GV, b: koy(b, T.b), o: [koy(o1, T.o), koy(o2, T.o, -1)], a: [koy(a1, T.a), koy(a2, T.a, -1)], k: koy(k, T.k || [0, 0, 0]), id }; GV.add(d.b, ...d.o); if (d.k) GV.add(d.k); if (id === 'ayi') R.add(...d.a); else GV.add(...d.a); R.add(GV); R.scale.setScalar(T.s / f.s0); R.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
      f.root.children.forEach((c) => { if (c !== f.shadow) c.visible = false; }); f.root.add(R); f.dv = d; this.g.renderer.shadowMap.needsUpdate = true;
    } catch (e) { window.pkHata?.(e, 'canavar'); }
  }
  // devin hareketleri: yürüyüş, soluk, kükreme, canavara özel vuruş
  devCanlan(f, dt, sp, t) {
    const d = f.dv, S = Math.sin; f.walk += dt * sp; const w = f.walk * 2.1, a = Math.min(1, sp / 2), DU = .52; f.vur = Math.max(0, f.vur - dt); const p = f.vur > 0 ? 1 - f.vur / DU : 0, ger = p > 0 ? S(Math.min(1, p / .35) * Math.PI / 2) * (p < .35 ? 1 : Math.max(0, 1 - (p - .35) / .12)) : 0, in_ = p > .35 ? S(Math.min(1, (p - .35) / .65) * Math.PI) : 0, kuk = t < T0 ? S(kis((t - .25) / 1.05, 0, 1) * Math.PI) : f.zipla ? .5 + .5 * S(t * 5) : 0, sol = S(t * 2.2) * .02, ayi = d.id === 'ayi';
    if (f.zipla && ayi) { /* zafer kükremesi */ } d.GV.position.y = Math.abs(S(w)) * .10 * a + sol * .6 - in_ * (ayi ? .18 : .08); d.GV.position.z = in_ * (d.id === 'domuz' ? .9 : .45) - ger * .35; d.GV.rotation.x = (ayi ? .10 : 0) * a - ger * .22 + in_ * (ayi ? .42 : .16) - kuk * (ayi ? .16 : .12); d.GV.rotation.z = S(w) * .05 * a + (f.sars > 0 ? S(t * 60) * .03 : 0); d.GV.scale.set(1 - sol, 1 + sol, 1 - sol);
    d.b.rotation.x = -kuk * .42 + S(t * 1.7) * .04 + (d.id === 'domuz' ? ger * .55 - in_ * .75 : -ger * .3 + in_ * .35); d.b.rotation.y = S(t * .9) * .12 * (1 - a); d.b.rotation.z = kuk * S(t * 24) * .05; if (d.k) { d.k.rotation.y = S(t * 2.4) * .28; d.k.rotation.x = S(t * 1.3) * .08; }
    d.o.forEach((q, i) => { const s = i ? -1 : 1; if (ayi) { q.rotation.x = -S(w) * s * .55 * a - kuk * 1.5 - ger * 2.7 - in_ * .8 + (f.zipla ? -2.2 : 0); q.rotation.z = s * (.10 + kuk * .75 + ger * .25 + S(t * 2.2) * .03); } else { q.rotation.x = S(w + (i ? Math.PI : 0)) * .62 * a - ger * (d.id === 'sican' ? 1.1 : .3) + in_ * .2 - kuk * .25; } }); d.a.forEach((q, i) => { q.rotation.x = -S(w + (i ? Math.PI : 0)) * (ayi ? .5 : .6) * a + (ayi ? 0 : kuk * .08); });
    f.sars = Math.max(0, f.sars - dt);
  }
  kamp(kopek) {
    const p = [], c = kopek ? 0x8a4a2a : 0x7a6a9a, d = kopek ? 0x5e3018 : 0x55486e;
    for (const [x, z, s] of [[-4.6, -13.5, 1.2], [0, -15.6, 1.6], [4.8, -13.2, 1.15]]) p.push(P(K(1.25 * s, 1.9 * s, 7), c, [x, .95 * s, z]), P(K(1.3 * s, .3 * s, 7), d, [x, .15 * s, z]), P(C(.05, .05, .8 * s, 5), 0x7a4e2a, [x, 2.2 * s, z]), P(B(.5 * s, .3 * s, .03), 0xd8321f, [x + .28 * s, 2.4 * s, z]));
    for (let i = -7; i <= 7; i++) if (Math.abs(i) > 1) p.push(P(K(.16, 1.3, 5), 0x7a5230, [i * .95, .65, -10.6 - Math.abs(i % 2) * .15], [.12, 0, 0]));
    p.push(P(C(.5, .6, .15, 8), 0x6b625a, [2.4, .08, -11.8]), P(K(.32, .8, 6), 0xff8a2a, [2.4, .5, -11.8]), P(K(.18, .5, 6), 0xffd84a, [2.4, .45, -11.7]));
    for (const x of [-4.4, 4.4]) p.push(P(C(.06, .06, 2.6, 6), 0x7a4e2a, [x, 1.3, 11.5]), P(B(.95, .62, .04), 0x2f7fe0, [x + .5, 2.2, 11.5]), P(S(.12, 8, 6), 0xf2c14e, [x, 2.66, 11.5]));
    const m = isaret(M.mesh(M.merge(p), this.g.mat.vc), kopek ? 'kamp1' : 'kamp0'); m.receiveShadow = true; this.sc.add(m);
  }
  taraf(L, t) {
    for (const arka of [0, 1]) { const G = L.filter((q) => +MENZIL.has(q.k) === arka); let gen = G.map((q) => Math.min(4, Math.ceil(Math.sqrt(q.f * 1.3)))), top = gen.reduce((a, b) => a + b * .98 + .8, -.8), x = -top / 2;
      G.forEach((q, i) => { const b = { ...q, t, U: [], kalan: q.n }; this.B.push(b); for (let j = 0; j < q.f; j++) { const s = j % gen[i], r = Math.floor(j / gen[i]); this.dovuscu(q.k, t, V(x + s * .98 + rnd(-.08, .08), 0, t * (3.7 + arka * 3.3 + r * .98 + rnd(-.08, .08))), b); } x += gen[i] * .98 + .8; }); }
  }
  // kule katı: meşaleli taş salon
  arena() {
    const p = [P(C(15.5, 15.5, .3, 40), 0x6f6880, [0, -.15, 0]), P(C(12.4, 12.4, .06, 40), 0x857d99, [0, .01, 0]), P(new THREE.TorusGeometry(12.4, .12, 6, 48), 0xd9a83a, [0, .05, 0], [Math.PI / 2, 0, 0])];
    for (let i = 0; i < 26; i++) { const a = rnd(0, 6.28), r = rnd(1, 11.5); p.push(P(B(rnd(.7, 1.5), .03, rnd(.5, 1)), i % 2 ? 0x7a728e : 0x9189a4, [Math.cos(a) * r, .045, Math.sin(a) * r], [0, rnd(0, 1.5), 0])); }
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + .2, x = Math.cos(a) * 13.6, z = Math.sin(a) * 13.6; if (x + z > 9) continue; p.push(P(C(.62, .72, 5.4, 10), 0x5a5470, [x, 2.7, z]), P(B(1.7, .4, 1.7), 0x7d7594, [x, .2, z]), P(B(1.6, .4, 1.6), 0x7d7594, [x, 5.4, z]), P(C(.05, .05, .7, 5), 0x5a3a20, [x * .945, 2.6, z * .945]), P(K(.2, .5, 6), 0xff9a2a, [x * .945, 3.15, z * .945]), P(K(.11, .32, 6), 0xffe27a, [x * .945, 3.1, z * .945])); }
    const m = isaret(M.mesh(M.merge(p), this.g.mat.vc), 'arena'); m.receiveShadow = true; this.sc.add(m); for (const [x, z] of [[-9, -6], [6, -10], [-8, 7]]) { const l = new THREE.PointLight(0xff9a40, 60, 18, 1.8); l.position.set(x, 3.4, z); this.sc.add(l); }
  }
  dovuscu(k, t, p, b, onder, dev) {
    const E = ENEMY[k] || {}, r = t === 1 ? buildSoldier(k) : dusmanYap(k), s = dev ? dev.s : t === 1 ? 1.12 : (E.scale || 1) * (onder ? 1.05 : 1.12);
    r.root.scale.setScalar(s); r.root.position.copy(p); this.sc.add(r.root); const f = Object.assign(r, { k, t, s0: s, pos: r.root.position, yaw: t === 1 ? Math.PI : 0, menzil: MENZIL.has(k) ? 6 : dev ? dev.r + .9 : onder ? 1.5 : 1.05, r: dev ? dev.r : onder ? .62 : .43, dev: !!dev, yuk: E.fly ? 1.1 : 0, hiz: rnd(3.6, 4.4), cd: rnd(0, .7), vur: 0, walk: rnd(0, 6), son: Infinity, b, onder, sars: 0, ev: p.clone() });
    r.root.rotation.y = f.yaw; b?.U.push(f); this.F.push(f); return f;
  }
  kahraman(id, x) {
    const q = GORUNUM[id] || {}, r = M.buildKing({ ...q, fur: q.fur ?? 0xb5682f, crown: false, cape: q.cape ?? 0xb81e2a }), H = HEROES[id], uz = H.units?.length && H.units.every((u) => MENZIL.has(u));
    const hal = new THREE.Mesh(new THREE.RingGeometry(.72, .9, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x4ad0ff, transparent: true, opacity: .9, depthWrite: false })); hal.position.y = .05; r.root.add(hal);
    r.root.scale.setScalar(1.42); r.root.position.set(x, 0, uz ? 6.3 : 2.5); this.sc.add(r.root); r.root.rotation.y = Math.PI;
    this.F.push(Object.assign(r, { k: id, t: 1, s0: 1.42, pos: r.root.position, yaw: Math.PI, menzil: uz ? 6.5 : 1.4, r: .62, yuk: 0, hiz: 4.2, cd: rnd(0, .4), vur: 0, walk: 0, son: Infinity, b: null, onder: id, sars: 0, ev: r.root.position.clone(), hal }));
  }
  arayuz() {
    const g = this.g, r = this.rep, ad = r.ad || CAMPS[r.id].ad, T = g.eco.team.sav.slice(0, 3), el = this.el = document.createElement('div'); el.className = 'sa';
    el.innerHTML = sim(`<div class="sa-ust"><div class="sa-t biz"><img src="img/h-kral.jpg" alt=""><div><small>Sen</small><b>${say(r.ap)}</b><i><u></u></i></div></div><span class="sa-vs">VS</span><div class="sa-t dus"><div><small>${ad}</small><b>${say(r.hp0 ?? r.cp)}</b><i><u></u></i></div><img src="${r.img || ENEMY[this.D.boss].img}" alt=""></div></div>
      <div class="sa-et-kat"></div><div class="sa-mesaj"></div><div class="sa-kah">${T.map((id) => `<div data-h="${id}"><img src="${HEROES[id].img}" alt="${HEROES[id].ad}"><i></i></div>`).join('')}</div><button class="sa-gec">Geç ›</button>`);
    document.body.appendChild(el); el.querySelector('.sa-gec').onclick = () => this.kapat();
    const kat = el.querySelector('.sa-et-kat'); for (const b of this.B) { const e = b.el = document.createElement('div'); e.className = 'sa-et ' + (b.t === 1 ? 'biz' : 'dus'); e.innerHTML = `<img src="${(b.t === 1 ? UNITS : ENEMY)[b.k].img}" alt=""><b>${b.n}</b>`; kat.appendChild(e); }
    this.ms = el.querySelector('.sa-mesaj'); this.can = [...el.querySelectorAll('.sa-t u')]; this.dusB = el.querySelector('.sa-t.dus b'); this.H = T; this.hs = 0; this.mesaj(this.dev ? `${ad}!` : 'Karşı karşıya!');
  }
  mesaj(y, c = '') { this.ms.textContent = y; this.ms.className = 'sa-mesaj ' + c; void this.ms.offsetWidth; this.ms.classList.add('gel'); }
  canli(t) { return this.F.filter((f) => f.t === t && !f.oldu && !f.kaciyor); }
  frame(dt) {
    const g = this.g, t0 = this.t, t = this.t += dt; if (this.dev && t0 < .45 && t >= .45) { g.sfx.play('kukre'); this.sars = .5; this.toz.emit(V(0, .3, -4), { count: 22, color: 0xe0cfa8, speed: 5, life: .7, size: .8, gravity: 0, grow: 1.4 }); } if (this.mesale) { this.mesale.forEach((l, i) => { l.intensity = 30 + Math.sin(t * 11 + i * 2) * 6; }); if (Math.random() < dt * 14) { const l = this.mesale[Math.random() < .5 ? 0 : 1].position; this.kiv.emit(V(l.x + rnd(-.1, .1), 2.2, l.z), { count: 1, color: 0xffa040, speed: .4, up: 1.4, life: .5, size: .3, gravity: -1 }); } } if (t0 < T0 && t >= T0) { this.mesaj('Hücum!'); g.sfx.play('wave'); }
    if (t0 < SON && t >= SON) { this.mesaj(this.rep.win ? 'Zafer!' : this.dev ? 'Canavar kaçtı!' : 'Geri çekiliyoruz', this.rep.win ? 'iyi' : 'kotu'); g.sfx.play(this.rep.win ? 'win' : 'lose'); }
    if (t >= BITIS) return this.kapat();
    // kahraman yetenekleri sırayla
    if (this.hs < this.H.length && t > T0 + 1.2 + this.hs * 1.1 && t < SON - .5) this.yetenek(this.H[this.hs++]);
    const biz = this.canli(1), dus = this.canli(-1), dovus = t >= T0 && t < SON;
    for (const f of this.F) {
      if (f.oldu) { if (f.oldu < 9) { f.oldu += dt; const k = kis(1 - (f.oldu - 1) / .28, 0, 1); f.root.scale.setScalar(f.s0 * Math.max(.001, k)); if (f.dv) { const q = Math.min(1, (f.oldu - 1) / .55), e = q * q; f.root.scale.setScalar(f.s0); f.root.rotation.z = e * 1.5; f.root.position.y = e * .75; if (q >= 1 && !f.dustu) { f.dustu = 1; this.sars = .5; g.sfx.play('crit'); this.toz.emit(V(f.pos.x - 1.6, .3, f.pos.z), { count: 40, color: 0xe0cfa8, speed: 6, life: .9, size: 1, gravity: 0, grow: 1.6 }); } continue; } f.root.rotation.z = (1 - k) * 1.2; if (k <= 0) { f.root.visible = false; f.oldu = 9; } } continue; }
      if (t >= f.son && !f.kaciyor) { if (f.kac) f.kaciyor = true; else { f.oldu = 1; if (f.shadow) f.shadow.visible = false; this.toz.emit(V(f.pos.x, .6, f.pos.z), { count: 9, color: 0xf2ead8, speed: 2.4, life: .5, size: .5, gravity: -1, grow: 1 }); if (Math.random() < .35) g.sfx.play('hit', .1); continue; } }
      let vx = 0, vz = 0, sp = 0; const L = f.t === 1 ? dus : biz;
      if (f.kaciyor) { vz = f.t * 6; vx = f.pos.x * .3; }
      else if (dovus) {
        if (!(f.hdf && !f.hdf.oldu && !f.hdf.kaciyor && f.hT > t)) { let bd = 1e9; f.hdf = null; for (const m of L) { const d = (m.pos.x - f.pos.x) ** 2 + (m.pos.z - f.pos.z) ** 2 * .8; if (d < bd) { bd = d; f.hdf = m; } } f.hT = t + rnd(.35, .7); }
        const m = f.hdf; if (m) { const dx = m.pos.x - f.pos.x, dz = m.pos.z - f.pos.z, d = Math.hypot(dx, dz) || 1, r = f.menzil + m.r - .43; f.bak = Math.atan2(dx, dz); if (d > r) { vx = dx / d * f.hiz; vz = dz / d * f.hiz; } else if ((f.cd -= dt) <= 0) { f.cd = rnd(.55, .85); f.vur = .28; this.vurus(f, m); } }
      } else if (t >= SON) f.zipla = (f.t === 1) === (this.rep.win || !!this.dev);
      if (dovus || f.kaciyor) for (const o of this.F) { if (o === f || o.oldu) continue; const ox = f.pos.x - o.pos.x, oz = f.pos.z - o.pos.z, d2 = ox * ox + oz * oz, mm = f.r + o.r; if (d2 < mm * mm && d2 > 1e-5) { const d = Math.sqrt(d2), k = (mm - d) / mm * 5; const a = f.dev ? .08 : 1; vx += ox / d * k * a; vz += oz / d * k * a; } }
      sp = Math.hypot(vx, vz); f.pos.x += vx * dt; f.pos.z += vz * dt; const hed = f.kaciyor ? Math.atan2(vx, vz) : f.bak ?? f.yaw; let q = ((hed - f.yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; f.yaw += q * Math.min(1, dt * 12); f.root.rotation.y = f.yaw;
      this.canlandir(f, dt, sp > .4 ? sp : 0, t);
    }
    // ok ve yumaklar
    for (let i = this.ok.length - 1; i >= 0; i--) { const o = this.ok[i]; o.t += dt / o.d; const k = Math.min(1, o.t); o.m.position.lerpVectors(o.a, o.b, k); o.m.position.y += Math.sin(k * Math.PI) * o.h; if (o.dik) o.m.lookAt(o.b.x, o.m.position.y - (k - .5) * o.h, o.b.z); if (k >= 1) { this.kiv.emit(o.b, { count: o.dik ? 3 : 12, color: 0xffd27a, speed: 4, life: .28, size: .22 }); this.sc.remove(o.m); this.ok.splice(i, 1); } }
    for (const f of this.F) if (f.hal) f.hal.scale.setScalar(1 + Math.sin(t * 5) * .05);
    this.toz.update(dt); this.kiv.update(dt); this.kamera(dt, t); this.etiket(biz, dus);
    const r = g.renderer; r.shadowMap.needsUpdate = (this._n = (this._n || 0) + 1) % 2 === 1; suZaman.value = performance.now() / 1000; if (g.son) g.son.ciz(this.sc, this.cam); else r.render(this.sc, this.cam);
  }
  canlandir(f, dt, sp, t) {
    if (f.dv) return this.devCanlan(f, dt, sp, t);
    f.walk += dt * sp; const w = f.walk * 3.4, a = Math.min(1, sp / 2); f.legs[0].rotation.x = Math.sin(w) * .85 * a; f.legs[1].rotation.x = -Math.sin(w) * .85 * a;
    f.vur = Math.max(0, f.vur - dt); const v = f.vur > 0 ? Math.sin((1 - f.vur / .28) * Math.PI) : 0, z = f.zipla ? Math.abs(Math.sin(t * 7 + f.walk)) : 0;
    if (f.yuk) { f.pos.y = f.yuk * (f.kaciyor ? 1.6 : 1) - v * .5 + Math.sin(t * 4 + f.walk) * .12; if (f.wings) { const q = Math.sin(t * 16 + f.ev.x * 3) * .7; [f.wings].flat().forEach((k, i) => { if (k?.rotation) k.rotation.z = (i ? -1 : 1) * q; }); } }
    f.body.position.y = Math.abs(Math.sin(w)) * .07 * a + z * .4; if (f.dev) f.body.rotation.y = v * .5; f.body.rotation.z = Math.sin(w) * .07 * a; f.body.rotation.x = a * .1 + v * .16;
    if (f.arms) { f.arms[0].rotation.x = f.zipla ? -2.7 : -.35 - v * 1.7; if (f.arms[1]) f.arms[1].rotation.x = f.zipla ? -2.7 : -Math.sin(w) * .5 * a - .2; if (f.tail) f.tail.rotation.y = Math.sin(t * 3 + f.walk) * .35; if (f.cape) f.cape.rotation.x = a * .6; }
    else if (f.armR) { f.armR.position.z = .05 + v * .3; f.armR.rotation.x = f.zipla ? -2.4 : -v * .5; }
    f.sars = Math.max(0, f.sars - dt); if (f.mat?.emissive) f.mat.emissiveIntensity = f.sars > 0 ? (f.dev || f.onder ? .1 : .35) : 0; const q = f.dev ? 0 : f.sars / .14; f.root.scale.set(f.s0 * (1 + q * .12), f.s0 * (1 - q * .12), f.s0 * (1 + q * .12));
  }
  vurus(f, m) {
    if (f.menzil > 3) {
      const top = f.k === 'topcu' || f.k === 'sapanci', a = V(f.pos.x, 1, f.pos.z), b = V(m.pos.x, .7, m.pos.z), geo = top ? this.g.geo.yarn : M.ortak('alan-ok', () => M.merge([P(C(.022, .022, .6, 4), 0x8a5a35, [0, 0, 0], [Math.PI / 2, 0, 0]), P(K(.05, .14, 4), 0xdfe4ea, [0, 0, .33], [Math.PI / 2, 0, 0])]));
      const o = top ? M.yumakB(new THREE.Mesh(geo, this.g.mat.vc), .15) : isaret(new THREE.Mesh(geo, this.g.mat.vc), 'ok'); if (f.k === 'topcu') o.scale.setScalar(2); this.sc.add(o); this.ok.push({ m: o, a, b, t: 0, d: top ? .6 : .32, h: top ? 2.2 : .9, dik: !top }); if (Math.random() < .3) this.g.sfx.play('swing', .12); m.sars = Math.max(m.sars, 0);
    } else if (f.dev) { // canavarın darbesi yakındakileri savurur
      if (f.dv) f.vur = .52; this.sars = .28; this.g.sfx.play('crit', .1); this.toz.emit(V(m.pos.x, .2, m.pos.z), { count: 16, color: 0xe0cfa8, speed: 5, life: .55, size: .7, gravity: 0, grow: 1.2 });
      for (const q of this.canli(1)) { const x = q.pos.x - f.pos.x, z = q.pos.z - f.pos.z, u = Math.hypot(x, z); if (u < f.r + 1.9) { q.sars = .14; q.pos.x += x / (u || 1) * .75; q.pos.z += z / (u || 1) * .75; } }
    } else { if (!m.dev) m.sars = .14; else if (!(m.parT > this.t)) { m.sars = .1; m.parT = this.t + .45; } this.kiv.emit(V((f.pos.x + m.pos.x) / 2, .8, (f.pos.z + m.pos.z) / 2), { count: f.onder ? 7 : 3, color: 0xffe9a8, speed: 4, life: .2, size: .16 }); if (Math.random() < .22) this.g.sfx.play('hit', .12); }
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
    this.sars = Math.max(0, this.sars - dt); const s = localStorage.getItem('pk_sars') === '0' ? 0 : this.sars * .5, h = V(0, .5, 0); if (this.dev) { const q = kis(1 - (t - T0 + .55) / .7, 0, 1), e = q * q * (3 - 2 * q); h.set(0, .5 + 1.5 * e, -4.4 * e); this._u2 = this._u * (1 - .46 * e); } else this._u2 = this._u; this.cam.position.set(1, 1.28, 1).normalize().multiplyScalar(this._u2).add(h).add(V(rnd(-s, s), rnd(-s, s), 0)); this.cam.lookAt(h); this.cam.updateMatrixWorld();
  }
  etiket(biz, dus) {
    const W = this.g.W || innerWidth, H = this.g.H || innerHeight; const o = (t, L) => { const F = this.F.filter((f) => f.t === t); return kis(F.reduce((a, f) => a + (L.includes(f) ? (f.onder ? 4 : 1) : 0), 0) / F.reduce((a, f) => a + (f.onder ? 4 : 1), 0), 0, 1); };
    this.can[0].style.width = o(1, biz) * 100 + '%'; if (this.dev) { const R = this.rep, h = R.hp0 + (R.hp1 - R.hp0) * kis((this.t - T0 - .5) / (SON - T0 - .7), 0, 1); this.can[1].style.width = kis(h / R.max, 0, 1) * 100 + '%'; this.dusB.textContent = say(h); } else this.can[1].style.width = o(-1, dus) * 100 + '%';
    for (const b of this.B) { const U = b.U.filter((f) => !f.oldu && !f.kaciyor); if (!U.length) { b.el.style.display = 'none'; continue; } let x = 0, z = 0; for (const f of U) { x += f.pos.x; z += f.pos.z; } const p = V(x / U.length, 2.5, z / U.length).project(this.cam), n = Math.max(1, Math.round(b.n * U.length / b.U.length)); if (n !== b.kalan) { b.kalan = n; b.el.lastChild.textContent = n; }
      b.el.style.transform = `translate3d(${((p.x + 1) / 2 * W).toFixed(1)}px,${((1 - p.y) / 2 * H).toFixed(1)}px,0) translate(-50%,-100%)`; }
  }
  kapat() {
    if (this.bittiMi) return; this.bittiMi = true; const g = this.g; g.alan = null; document.body.classList.remove('alan-acik'); this.el.remove(); g.renderer.shadowMap.needsUpdate = true;
    this.sc.traverse((o) => { if (o.geometry && !o.geometry.userData.ortak && o.geometry !== g.geo.yarn) o.geometry.dispose(); if (o.isPoints) o.material.dispose(); if (o.isLight) o.shadow?.dispose?.(); }); for (const f of this.F) f.mat?.dispose?.(); this.bitti?.();
  }
}
