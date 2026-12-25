// v153: Büyük Eserler'in 3B modelleri. İlk 5 aşamada yapı yükselir, 6-10 arasında altın süsler eklenir.
import * as THREE from 'three';
import { merge, P, S, C, B, K, T, vcMat, mesh, COL } from './models.js?v=162';

const MAT = vcMat(), TAS = 0xe9e0cb, TASK = 0xcbbd9f, KOYU = 0x6d5a46, MAVI = 0x2f6fc4, TURK = 0x1f9aa3, KIZIL = 0xc23a30, MOR = 0x7a46b4, CAM = 0xffe28a, ALTIN = COL.gold;
const TAU = Math.PI * 2, halka = (n, r, f, a0 = 0) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU; f(Math.sin(a) * r, Math.cos(a) * r, a, i); } };
function yap(p, golge) {
  const g = merge(p), q = g.attributes.position, c = g.attributes.color; for (let i = 0; i < q.count; i++) { const k = .74 + .26 * Math.min(1, Math.max(0, q.getY(i) / .9)); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); } c.needsUpdate = true;
  const m = mesh(g, MAT); m.receiveShadow = true; m.castShadow = false;
  const s = new THREE.Mesh(merge(golge), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); s.castShadow = true; const G = new THREE.Group(); G.add(m, s); return G;
}
// kedi kulaklı küçük tepe süsü
const kulak = (p, y, r, renk) => { for (const s of [-1, 1]) p.push(P(K(r * .42, r * .8, 4), renk, [s * r * .55, y + r * .85, 0], [0, Math.PI / 4, s * -.25])); };
const kaide = (p, r, renk = TAS) => { p.push(P(C(r, r + .12, .16, 24), TASK, [0, .08, 0]), P(C(r - .22, r - .14, .16, 24), renk, [0, .24, 0])); };
const bayrak = (p, x, y, z, renk) => { p.push(P(C(.025, .03, .7, 5), 0x7a4e2a, [x, y + .35, z]), P(B(.32, .2, .02), renk, [x + .17, y + .58, z])); };
const iskele = (p, r, h) => { halka(4, r, (x, z) => p.push(P(C(.045, .05, h, 5), 0x9a6236, [x, h / 2, z])), Math.PI / 4); const k = r * Math.SQRT1_2 * 2; for (const y of [h * .5, h * .95]) for (const s of [-1, 1]) p.push(P(B(k, .06, .1), 0xb9793f, [0, y, s * k / 2]), P(B(.1, .06, k), 0xb9793f, [s * k / 2, y, 0])); };

const YAP = {
  // kubbeli büyük ambar: yanlarda ürün sandıkları
  ambar(p, s, a) {
    kaide(p, 1.75); const h = [.5, 1, 1.35, 1.35, 1.35][s];
    p.push(P(C(1.25, 1.32, h, 16), TAS, [0, .32 + h / 2, 0])); halka(8, 1.3, (x, z) => p.push(P(C(.1, .12, h + .08, 8), a ? ALTIN : TASK, [x, .34 + h / 2, z])), Math.PI / 8);
    if (s >= 1) { p.push(P(B(.72, .9, .12), KOYU, [0, .77, 1.3]), P(S(.36, 14, 9), KOYU, [0, 1.2, 1.29], [0, 0, 0], [1, 1, .17])); for (const x of [-.18, .18]) p.push(P(S(.05, 6, 4), ALTIN, [x * .5, .8, 1.38])); }
    if (s >= 2) p.push(P(C(1.42, 1.42, .14, 20), KIZIL, [0, .39 + h, 0]));
    if (s >= 3) { p.push(P(new THREE.SphereGeometry(1.32, 22, 10, 0, TAU, 0, Math.PI / 2), KIZIL, [0, .46 + h, 0], [0, 0, 0], [1, .85, 1])); halka(8, .92, (x, z, q) => p.push(P(S(.09, 6, 5), ALTIN, [x, 1.18 + h, z])), Math.PI / 8); }
    if (s >= 4) { p.push(P(C(.3, .36, .4, 12), TAS, [0, 1.72 + h, 0]), P(new THREE.SphereGeometry(.38, 14, 8, 0, TAU, 0, Math.PI / 2), KIZIL, [0, 1.9 + h, 0])); kulak(p, 2.06 + h, .26, KIZIL); }
    for (const [x, z, r] of [[-1.35, 1.0, 0xff8a2a], [1.35, 1.0, 0x6bbf3a]]) { p.push(P(B(.42, .3, .36), 0xb9793f, [x, .47, z])); for (let i = 0; i < 4; i++) p.push(P(S(.1, 7, 5), r, [x - .12 + (i % 2) * .24, .66, z - .08 + (i >> 1) * .16])); }
    return [P(C(1.4, 1.4, h + .3, 10), 0xffffff, [0, .4 + h / 2, 0]), ...(s >= 3 ? [P(S(1.3, 10, 6), 0xffffff, [0, .5 + h, 0])] : [])];
  },
  // çizgili fener kulesi, tepede ışık
  fener(p, s, a) {
    kaide(p, 1.6); halka(7, 1.42, (x, z) => p.push(P(S(.2, 7, 5), 0x9a948a, [x, .3, z], [0, x, 0], [1, .7, 1])), .4); const kat = Math.min(4, s + 1), hh = .72;
    for (let i = 0; i < kat; i++) p.push(P(C(.82 - i * .1 - .1, .82 - i * .1, hh, 18), i % 2 ? KIZIL : 0xfff6e4, [0, .32 + hh / 2 + i * hh, 0]));
    p.push(P(B(.42, .66, .14), KOYU, [0, .64, .78]), P(S(.05, 6, 4), ALTIN, [.12, .62, .87])); if (kat > 2) p.push(P(C(.13, .13, .1, 10), CAM, [0, .32 + hh * 2.5, .58], [Math.PI / 2, 0, 0]));
    const y = .32 + kat * hh; p.push(P(C(.62, .5, .14, 18), a ? ALTIN : TASK, [0, y + .06, 0]));
    if (s >= 3) { halka(8, .55, (x, z) => p.push(P(C(.025, .025, .3, 4), ALTIN, [x, y + .27, z]))); p.push(P(T(.55, .03, 4, 18), ALTIN, [0, y + .42, 0], [Math.PI / 2, 0, 0])); }
    if (s >= 4) { p.push(P(C(.34, .34, .55, 12), CAM, [0, y + .4, 0]), P(K(.52, .5, 14), KIZIL, [0, y + .93, 0]), P(S(.1, 8, 6), ALTIN, [0, y + 1.22, 0])); kulak(p, y + .72, .34, KIZIL); }
    return [P(C(.5, .85, kat * hh + (s >= 4 ? 1 : 0), 10), 0xffffff, [0, .32 + (kat * hh + (s >= 4 ? 1 : 0)) / 2, 0])];
  },
  // dört yüzlü saat kulesi
  saat(p, s, a) {
    kaide(p, 1.6); const h = [.7, 1.5, 2.2, 2.2, 2.2][s], kol = a ? ALTIN : TASK;
    p.push(P(B(1.5, .45, 1.5), TASK, [0, .54, 0]), P(B(1.12, h, 1.12), TAS, [0, .72 + h / 2, 0])); for (const x of [-.56, .56]) for (const z of [-.56, .56]) p.push(P(B(.17, h + .06, .17), kol, [x, .74 + h / 2, z]));
    p.push(P(B(.44, .7, .1), KOYU, [0, .95, .58])); const y = .72 + h;
    if (s >= 2) for (let i = 0; i < 4; i++) { const q = i * Math.PI / 2, n = (r, u, d) => [Math.sin(q) * d + Math.cos(q) * r, y - .52 + u, Math.cos(q) * d - Math.sin(q) * r]; p.push(P(C(.42, .42, .06, 20), ALTIN, n(0, 0, .57), i % 2 ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0]), P(S(.37, 16, 8), 0xffffff, n(0, 0, .57), [0, q, 0], [1, 1, .12]), P(B(.045, .26, .03), 0x2a2320, n(0, .1, .63), [0, q, 0]), P(B(.19, .045, .03), 0x2a2320, n(.08, 0, .63), [0, q, 0])); }
    if (s >= 3) p.push(P(B(1.4, .14, 1.4), kol, [0, y + .05, 0]), P(K(1.05, .95, 4), MAVI, [0, y + .58, 0], [0, Math.PI / 4, 0]));
    if (s >= 4) { p.push(P(S(.13, 8, 6), ALTIN, [0, y + 1.12, 0])); halka(4, .92, (x, z) => p.push(P(K(.14, .42, 6), MAVI, [x, y + .32, z]), P(S(.06, 6, 4), ALTIN, [x, y + .56, z])), Math.PI / 4); }
    return [P(B(1.2, h, 1.2), 0xffffff, [0, .72 + h / 2, 0]), ...(s >= 3 ? [P(K(1.05, .95, 4), 0xffffff, [0, y + .58, 0], [0, Math.PI / 4, 0])] : [])];
  },
  // üç katlı şifalı çeşme
  pinar(p, s, a) {
    const su = 0x58cbe8, kol = a ? ALTIN : TASK; p.push(P(C(1.8, 1.88, .3, 28), TASK, [0, .15, 0]), P(C(1.62, 1.62, .06, 28), su, [0, .31, 0]), P(T(1.7, .1, 6, 30), kol, [0, .33, 0], [Math.PI / 2, 0, 0]));
    p.push(P(C(.34, .46, .7, 12), TAS, [0, .6, 0])); if (s >= 1) p.push(P(C(1.05, .45, .26, 22), TAS, [0, 1.02, 0]), P(C(.95, .95, .05, 22), su, [0, 1.15, 0]), P(T(1.02, .06, 5, 24), kol, [0, 1.16, 0], [Math.PI / 2, 0, 0]));
    if (s >= 2) p.push(P(C(.22, .3, .6, 10), TAS, [0, 1.42, 0]), P(C(.62, .26, .2, 18), TAS, [0, 1.76, 0]), P(C(.55, .55, .05, 18), su, [0, 1.86, 0]));
    if (s >= 3) { halka(6, 1.02, (x, z) => p.push(P(C(.035, .06, .82, 5), 0xa8ecfa, [x * 1.06, .74, z * 1.06]))); halka(5, .58, (x, z) => p.push(P(C(.03, .05, .66, 5), 0xa8ecfa, [x * 1.08, 1.5, z * 1.08]))); }
    if (s >= 4) { p.push(P(C(.13, .2, .3, 10), TAS, [0, 2.0, 0]), P(S(.26, 12, 9), a ? ALTIN : 0xfff6e4, [0, 2.34, 0])); kulak(p, 2.28, .24, a ? ALTIN : 0xfff6e4); p.push(P(S(.07, 6, 5), 0x46d58a, [0, 2.36, .24]), P(B(.07, .24, .05), 0x46d58a, [0, 2.36, .25]), P(B(.24, .07, .05), 0x46d58a, [0, 2.36, .25])); }
    halka(6, 1.98, (x, z, q, i) => p.push(P(S(.15, 7, 5), 0x5fae3a, [x, .1, z]), P(S(.07, 6, 4), [0xff7fae, 0xffd84a, 0xffffff][i % 3], [x, .25, z])), .3);
    return [P(C(1.75, 1.85, .34, 14), 0xffffff, [0, .17, 0]), P(C(s >= 1 ? 1 : .4, .4, .4, 10), 0xffffff, [0, .95, 0]), ...(s >= 2 ? [P(C(.5, .25, 1.0, 8), 0xffffff, [0, 1.6, 0])] : [])];
  },
  // yarım daire sahne, perdeler ve sütunlar
  tiyatro(p, s, a) {
    const kol = a ? ALTIN : 0xf4ecd9; p.push(P(C(1.95, 2.05, .18, 28), TASK, [0, .09, 0]), P(B(2.9, .34, 1.25), 0xb9793f, [0, .35, -.35]), P(B(2.9, .06, 1.25), 0xd9a560, [0, .54, -.35]));
    for (let r = 0; r < 2; r++) for (let i = -2; i <= 2; i++) { const q = i * .42, R = 1.25 + r * .42; p.push(P(B(.42, .16 + r * .14, .24), KIZIL, [Math.sin(q) * R, .24 + r * .07, Math.cos(q) * R - .05], [0, q, 0])); }
    const h = [.4, 1.2, 1.7, 1.7, 1.7][s]; p.push(P(B(2.9, h, .2), TAS, [0, .55 + h / 2, -.95])); if (s >= 1) for (const x of [-1.35, -.95, .95, 1.35]) p.push(P(C(.1, .12, h, 10), kol, [x, .55 + h / 2, -.6]), P(B(.28, .1, .28), kol, [x, .58 + h, -.6]));
    if (s >= 2) for (const x of [-1, 1]) for (let i = 0; i < 4; i++) p.push(P(C(.1, .13, h - .1, 8), i % 2 ? 0x8f1f2c : KIZIL, [x * (.34 + i * .15), .55 + h / 2, -.78]));
    if (s >= 3) p.push(P(B(3.3, .24, .95), kol, [0, .74 + h, -.7]), P(K(1.3, .7, 3), MOR, [0, 1.12 + h, -.7], [0, Math.PI, 0], [1.25, 1, .42]));
    if (s >= 4) { p.push(P(S(.3, 14, 9), 0xfff6e4, [-.24, 1.04 + h, -.24], [0, 0, 0], [1, 1.15, .35]), P(S(.3, 14, 9), ALTIN, [.26, 1.0 + h, -.2], [0, 0, 0], [1, 1.15, .35])); for (const [x, y] of [[-.34, 1.1], [-.14, 1.1], [.16, 1.06], [.36, 1.06]]) p.push(P(S(.05, 6, 4), 0x2a2320, [x, y + h, -.08])); bayrak(p, -1.5, .86 + h, -.7, MOR); bayrak(p, 1.4, .86 + h, -.7, KIZIL); }
    return [P(B(2.9, h + .5, .5), 0xffffff, [0, .4 + h / 2, -.85]), P(C(1.9, 1.9, .2, 12), 0xffffff, [0, .1, 0])];
  },
};
export function eserMesh(id, lv) {
  const s = Math.min(5, Math.max(1, lv)) - 1, a = lv >= 6, p = [], g = YAP[id](p, s, a); if (lv < 5) iskele(p, 1.75, 1.2 + s * .55);
  // 6-10: çevreye altın fenerler, bayraklar ve en sonda taç halkası
  if (lv >= 7) halka(6, 2.15, (x, z) => p.push(P(C(.04, .06, .8, 6), ALTIN, [x, .4, z]), P(S(.12, 8, 6), CAM, [x, .88, z])), Math.PI / 6);
  if (lv >= 9) halka(3, 2.2, (x, z, q, i) => bayrak(p, x, 0, z, [MOR, TURK, KIZIL][i]));
  if (lv >= 10) p.push(P(T(2.05, .07, 6, 36), ALTIN, [0, .1, 0], [Math.PI / 2, 0, 0]));
  return yap(p, g);
}
// başlamadan önce: taş temel, plan sehpası ve kum
export function eserArsaMesh() {
  const p = [P(C(1.9, 1.95, .08, 24), 0xc9b48c, [0, .04, 0])]; halka(10, 1.6, (x, z, q, i) => p.push(P(B(.5, .22, .3), i % 2 ? TAS : TASK, [x, .18, z], [0, q, 0])));
  p.push(P(C(.05, .05, 1.0, 5), 0x7a4e2a, [-.3, .5, .1], [0, 0, -.18]), P(C(.05, .05, 1.0, 5), 0x7a4e2a, [.3, .5, .1], [0, 0, .18]), P(B(.95, .66, .06), 0x3d74c4, [0, .95, .16], [-.25, 0, 0]), P(B(.6, .05, .02), 0xffffff, [0, 1.05, .22], [-.25, 0, 0]), P(B(.4, .05, .02), 0xffffff, [-.1, .92, .25], [-.25, 0, 0]), P(K(.4, .4, 10), 0xe2c88f, [.95, .26, -.5]), P(B(.5, .16, .3), TAS, [-.9, .2, -.6]), P(B(.4, .16, .3), TASK, [-.9, .36, -.6]));
  return yap(p, [P(B(.95, .9, .1), 0xffffff, [0, .7, .14])]);
}
