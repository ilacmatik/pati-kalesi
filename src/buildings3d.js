// Pati Kalesi — krallık binaları, işçi kediler, inek, at arabası (hepsi kodla)
import { isaret } from './blender3d.js?v=191';
import { limanParca } from './liman.js?v=191';
import { MERKEZ_BINA, MERKEZ_OLCEK } from './merkez.js?v=191';
import { BOY } from './yerlesim.js?v=191';
import * as THREE from 'three';
import { ortak, merge, P, S, C, B, K, Cap, T, vcMat, mesh, buildCat, rockGeo, treeGeo, COL, blobShadow } from './models.js?v=191';

const MAT = vcMat();
const grp = (x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); return g; };
// dipte koyulaşma (sahte ortam gölgesi): duvarların alt kısmı hafif karanlık
function ao(geo, h = .9) {
  const p = geo.attributes.position, c = geo.attributes.color;
  for (let i = 0; i < p.count; i++) { const k = .68 + .32 * Math.min(1, Math.max(0, p.getY(i) / h)); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); }
  c.needsUpdate = true; return geo;
}
const M = (parts) => { const m = mesh(ao(merge(parts)), MAT); m.receiveShadow = true; return m; };

// bina zemini: çiğnenmiş toprak / taş, altta yumuşak gölge, köşelerde çim tutamları
const _patch = {};
function patchTex(kind) {
  if (_patch[kind]) return _patch[kind];
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const col = { toprak: [118, 86, 52], tas: [128, 120, 106], kum: [146, 122, 84] }[kind];
  const g = x.createRadialGradient(128, 128, 30, 128, 128, 128);
  g.addColorStop(0, `rgba(${col},.85)`); g.addColorStop(.55, `rgba(${col},.55)`); g.addColorStop(1, `rgba(${col},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 260; i++) { const a = r() * 6.28, d = r() * 100, px = 128 + Math.cos(a) * d, py = 128 + Math.sin(a) * d; x.fillStyle = `rgba(${col.map((v) => v + (r() < .5 ? -30 : 25))},${.35 * (1 - d / 120)})`; x.beginPath(); x.ellipse(px, py, 2 + r() * 6, 1.5 + r() * 4, r() * 3, 0, 6.28); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (_patch[kind] = t);
}
const GROUND = { arici: 'toprak', bag: 'toprak', kasap: 'tas', gozlem: 'tas', kmaden: 'tas', firin: 'tas', iksir: 'toprak', anit: 'tas', banka: 'tas', liman: 'kum', salon: 'tas', zindan: 'tas', demir: 'tas', kisla: 'kum', okcu: 'toprak', topcu: 'toprak', akademi: 'tas', revir: 'kum', tarla: 'toprak', oduncu: 'toprak', tasocagi: 'tas', ahir: 'toprak', pazar: 'kum', balikci: 'kum', depo: 'kum', kedievi: 'kum', suthane: 'tas', yardimci: 'kum', kule: 'kum' };
let _tuft;
export function groundPatch(t, size) {
  const g = grp(), s = size * 2.6;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshLambertMaterial({ map: patchTex(GROUND[t] || 'kum'), color: 0xc8c0b0, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.rotation.x = -Math.PI / 2; m.rotation.z = (size * 7) % 3; m.position.y = .011; m.receiveShadow = true; m.renderOrder = 1; g.add(m);
  const sh = blobShadow(size * 1.05); sh.material.opacity = .85; sh.position.y = .016; sh.renderOrder = 2; g.add(sh);
  if (t !== 'balikci') {
    _tuft ??= merge([P(K(.05, .32, 4), 0x5f9e35, [0, .14, 0], [.2, 0, .15]), P(K(.05, .26, 4), 0x6fb43f, [.07, .12, .03], [0, 0, -.35]), P(K(.045, .22, 4), 0x4f8f2c, [-.06, .1, -.02], [.1, 0, .4]), P(S(.04, 6, 4), 0xffe066, [.05, .27, .02]), P(S(.035, 6, 4), 0xff9ec4, [-.07, .22, 0])]);
    _tuft.userData.ortak = true;
    const n = 10, im = new THREE.InstancedMesh(_tuft, MAT, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    for (let i = 0; i < n; i++) { const a = i / n * 6.28 + size, r = size * (1.05 + (i % 3) * .12); q.setFromEuler(new THREE.Euler(0, a * 3, 0)); sc.setScalar(.8 + (i % 4) * .2); m4.compose(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r), q, sc); im.setMatrixAt(i, m4); }
    g.add(im);
  }
  return g;
}

// ---- ortak parçalar ----
// kedi kulaklı çatı (iki yanında üçgen kulak)
// v100: beşik çatı (kiremit sıraları, mahya, kalkan duvarları) — eskiden tek piramitti
function roof(w, d, h, col, y, ears = true, kalkan = 0xf3e3c3) {
  const hd = d / 2 + .12, L = Math.hypot(hd, h) + .1, a = Math.atan2(h, hd), W = w + .26, p = [];
  const koyu = new THREE.Color(col).multiplyScalar(.8).getHex(), acik = new THREE.Color(col).lerp(new THREE.Color(0xffffff), .15).getHex();
  for (const sg of [1, -1]) {
    const th = sg * a, cz = sg * hd / 2, cy = y + h / 2;
    p.push(P(B(W, .09, L), col, [0, cy, cz], [th, 0, 0]));
    const n = Math.max(3, Math.round(L / .2));
    for (let i = 0; i < n; i++) { const t = -L / 2 + (i + .5) * L / n, oy = .06; // kiremit sırası
      p.push(P(B(W + .02, .05, .07), i % 2 ? koyu : acik, [0, cy + oy * Math.cos(th) - t * Math.sin(th) * sg * sg, cz + oy * Math.sin(th) + t * Math.cos(th)], [th, 0, 0])); }
    p.push(P(B(W + .04, .07, .1), 0x6e4325, [0, y - .02, sg * (hd + .02)]));
  }
  const tri = new THREE.Shape(); tri.moveTo(-hd + .12, 0); tri.lineTo(hd - .12, 0); tri.lineTo(0, h - .06);
  for (const sx of [-1, 1]) p.push(P(new THREE.ExtrudeGeometry(tri, { depth: .08, bevelEnabled: false }), kalkan, [sx * (w / 2 - .02) - (sx > 0 ? .08 : 0) + .04, y, 0], [0, Math.PI / 2, 0]));
  p.push(P(B(W + .1, .11, .16), koyu, [0, y + h + .02, 0]));
  if (ears) for (const sx of [-1, 1]) p.push(P(K(.2, .38, 4), col, [sx * w * .28, y + h + .2, 0], [0, Math.PI / 4, sx * -.3]), P(K(.11, .22, 4), COL.pink, [sx * w * .28, y + h + .18, .05], [0, Math.PI / 4, sx * -.3]));
  return p;
}
function pencere(x, y, z, w = .34, h = .3) {
  return [P(B(w + .1, h + .1, .05), 0xffffff, [x, y, z]), P(B(w, h, .06), 0x8fd0ff, [x, y, z + .01]), P(B(.03, h, .07), 0xffffff, [x, y, z + .02]), P(B(w, .03, .07), 0xffffff, [x, y, z + .02]),
    P(B(.12, h + .06, .04), 0x5f8a3a, [x - w / 2 - .1, y, z + .01]), P(B(.12, h + .06, .04), 0x5f8a3a, [x + w / 2 + .1, y, z + .01]),
    P(B(w + .12, .1, .12), 0x8a5a35, [x, y - h / 2 - .1, z + .05]), P(S(.05, 6, 4), 0xff7fb0, [x - .1, y - h / 2 - .03, z + .06]), P(S(.05, 6, 4), 0xffd84a, [x + .08, y - h / 2 - .03, z + .06])];
}
function house(w, d, h, wall, roofCol, o = {}) {
  const y0 = .18, dx = o.doorX ?? 0, p = [
    P(B(w + .24, .18, d + .24), o.base ?? 0xa9a39a, [0, .09, 0]),
    P(B(w, h, d), wall, [0, y0 + h / 2, 0]),
  ];
  // ahşap iskelet: köşe dikmeleri ve kuşak
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.push(P(B(.11, h, .11), 0x7a4e2a, [sx * (w / 2 - .02), y0 + h / 2, sz * (d / 2 - .02)]));
  p.push(P(B(w + .04, .08, .06), 0x7a4e2a, [0, y0 + h * .55, d / 2 + .01]), P(B(w + .04, .08, .06), 0x7a4e2a, [0, y0 + h - .04, d / 2 + .01]));
  // kapı: kasa, kemer, basamak, tokmak
  p.push(P(B(.62, .86, .05), 0x5a3a20, [dx, y0 + .43, d / 2 + .01]), P(B(.5, .78, .06), 0x8a5a35, [dx, y0 + .39, d / 2 + .02]), P(C(.25, .25, .06, 12, 1, false, 0, Math.PI), 0x8a5a35, [dx, y0 + .78, d / 2 + .02], [Math.PI / 2, 0, Math.PI / 2]),
    P(B(.04, .7, .07), 0x6e4325, [dx - .1, y0 + .38, d / 2 + .03]), P(B(.04, .7, .07), 0x6e4325, [dx + .1, y0 + .38, d / 2 + .03]), P(S(.04, 6, 4), COL.gold, [dx + .16, y0 + .4, d / 2 + .07]), P(B(.7, .08, .22), 0x9a9088, [dx, .2, d / 2 + .15]));
  for (const sx of o.windows ?? [-1, 1]) p.push(...pencere(sx * w * .3, y0 + h * .62, d / 2 + .02));
  if (o.chimney !== false) p.push(P(B(.24, .5, .24), 0xb5553a, [w * .3, y0 + h + (o.roofH ?? .9) * .55, -d * .15]), P(B(.3, .07, .3), 0x8a3a2a, [w * .3, y0 + h + (o.roofH ?? .9) * .55 + .27, -d * .15]));
  p.push(...roof(w + .3, d + .3, o.roofH ?? .9, roofCol, y0 + h, o.ears !== false, new THREE.Color(wall).multiplyScalar(.95).getHex()));
  return p;
}
function barrel(x, z, col = 0x9c6a3c) { return [P(C(.2, .18, .4, 10), col, [x, .2, z]), P(T(.19, .02, 4, 12), 0x555555, [x, .3, z], [Math.PI / 2, 0, 0]), P(T(.19, .02, 4, 12), 0x555555, [x, .1, z], [Math.PI / 2, 0, 0])]; }
function crate(x, z, s = .4, y = 0) { return [P(B(s, s, s), 0xc99a5e, [x, y + s / 2, z]), P(B(s + .02, .05, s + .02), 0x8a5a35, [x, y + s * .5, z])]; }
function sack(x, z, col = 0xe3cf9e) { return [P(S(.2, 8, 6), col, [x, .18, z], [0, 0, 0], [1, .9, 1]), P(C(.06, .09, .1, 6), col, [x, .38, z])]; }
function log(x, y, z, len = 1, rot = 0) { return [P(C(.13, .13, len, 8), 0x8a5a35, [x, y, z], [0, rot, Math.PI / 2]), P(C(.1, .1, .01, 8), 0xe8c79a, [x + Math.cos(rot) * len / 2, y, z - Math.sin(rot) * len / 2], [0, rot, Math.PI / 2])]; }
function flag(x, z, h, col) { return [P(C(.03, .03, h, 6), 0x7a4e2a, [x, h / 2, z]), P(B(.4, .26, .02), col, [x + .2, h - .15, z])]; }

// ---- binalar ----
const BUILD = {
  // v143: evler 5 aşamalı ve her aşamanın kendi çatı rengi var (gri çatı kalktı)
  kedievi(lv) {
    const s = lv < 4 ? 0 : lv < 8 ? 1 : lv < 15 ? 2 : lv < 28 ? 3 : 4, wall = [0xfbe6c8, 0xffe3b4, 0xfffaf0, 0xf8e4ea, 0xfff6da][s], rc = [0xe9a23c, 0xd8532f, 0x2f93a6, 0x7d45b8, 0x1f8f5c][s];
    const w = 1.75 + Math.min(s, 3) * .12, h = [1.05, 1.15, 1.6, 1.65, 1.75][s], d = 1.45, y0 = .18, p = house(w, d, h, wall, rc, { base: [0xb48a5c, 0xc79a66, 0xd8c8a8, 0xe0d2c0, 0xf2c14e][s], roofH: .95 });
    p.push(...flag(-w / 2 - .25, .7, .9, rc));
    p.push(P(S(.1, 8, 6), 0xf08a2c, [-.5, y0 + h * .62, .79]), P(K(.05, .09, 4), 0xf08a2c, [-.56, y0 + h * .62 + .11, .79]), P(K(.05, .09, 4), 0xf08a2c, [-.44, y0 + h * .62 + .11, .79]));
    if (s >= 1) for (const sx of [-1, 1]) p.push(P(B(.44, .16, .2), 0x8a5a35, [sx * (w / 2 - .1), .26, d / 2 + .24]), P(S(.09, 6, 4), 0xff6f9f, [sx * (w / 2 - .22), .4, d / 2 + .24]), P(S(.09, 6, 4), 0xffd84a, [sx * (w / 2 + .02), .4, d / 2 + .24]));
    if (s >= 2) { // ikinci kat balkonu
      p.push(P(B(w * .8, .07, .34), 0x9a6236, [0, y0 + h * .5, d / 2 + .18])); for (let i = 0; i < 5; i++) p.push(P(B(.05, .24, .05), 0xffffff, [-w * .36 + i * w * .18, y0 + h * .5 + .15, d / 2 + .33])); p.push(P(B(w * .8, .05, .07), 0xffffff, [0, y0 + h * .5 + .28, d / 2 + .33])); }
    if (s >= 3) p.push(P(C(.36, .4, h + .55, 12), wall, [w / 2 + .1, (h + .55) / 2 + .1, -.2]), P(K(.52, .85, 12), rc, [w / 2 + .1, h + 1.05, -.2]), P(S(.08, 8, 6), COL.gold, [w / 2 + .1, h + 1.5, -.2]), P(B(.2, .26, .06), 0xffd25a, [w / 2 + .28, h * .8, .14], [0, .5, 0]));
    if (s >= 4) p.push(P(B(w + .5, .06, .12), COL.gold, [0, y0 + h + .02, d / 2 + .28]), P(S(.12, 8, 6), COL.gold, [0, y0 + h + 1.12, 0]));
    return M(p);
  },
  // v143: 4. kale seviyesinden sonra depo tek kulübe değil, bitişik üç ambarlı bir avlu
  depo(lv, buyuk) {
    const s = lv < 4 ? 0 : lv < 8 ? 1 : lv < 15 ? 2 : lv < 28 ? 3 : 4, rc = [buyuk ? 0x3a6fd0 : 0x8a5a35, 0x2f63c8, 0x2456b8, 0x1f4aa8, 0x1a3f98][s], wall = [0xc98f55, 0xf0d9ac, 0xf7e6c4, 0xfff4dc, 0xfffaf0][s], taban = 0xcdb083;
    const kapi = (x, z, w = 1) => [P(B(w, 1.0, .07), 0x7a4a24, [x, .68, z + .03]), P(B(w, .08, .09), 0xe0b070, [x, .68, z + .05], [0, 0, .78]), P(B(w, .08, .09), 0xe0b070, [x, .68, z + .05], [0, 0, -.78]), P(B(w + .16, .1, .1), 0x5a3a20, [x, 1.22, z + .05])];
    const kay = (L, x, z, r = 0) => L.map((q) => ({ ...q, pos: [q.pos[0] + x, q.pos[1], q.pos[2] + z] }));
    if (!buyuk) { const w = 2.4 + s * .15, d = 1.9 + s * .08, h = 1.25 + s * .12, p = house(w, d, h, wall, rc, { windows: [], base: taban, roofH: 1 }); p.push(...kapi(0, d / 2), ...crate(w / 2 + .35, .5), ...crate(w / 2 + .35, .5, .34, .4), ...sack(-w / 2 - .3, .5), ...sack(-w / 2 - .3, .05, 0xd9c08a), ...barrel(w / 2 + .3, -.3)); return M(p); }
    const h = 1.5 + s * .13, p = [P(B(8.2, .1, 3.5), 0xc9ab7a, [0, .05, .1])];
    for (let i = 0; i < 9; i++) p.push(P(B(.03, .012, 3.4), 0xa88a5c, [-3.7 + i * .92, .106, .1]));
    p.push(...house(3.0, 2.2, h + .35, wall, rc, { windows: [], base: taban, roofH: 1.25 }), ...kapi(0, 1.1, 1.3));                                     // orta ambar
    for (const sx of [-1, 1]) { p.push(...kay(house(2.1, 1.8, h - .15, wall, rc, { windows: [], base: taban, roofH: .95, ears: false, chimney: false }), sx * 2.55, -.15), ...kapi(sx * 2.55, .75, .95)); } // yan ambarlar
    // ortadaki pati armalı tente ve flamalar
    p.push(P(C(.3, .3, .06, 16), COL.gold, [0, h + .28, 1.16], [Math.PI / 2, 0, 0]), P(S(.1, 8, 6), 0x8a4a1a, [0, h + .24, 1.2], [0, 0, 0], [1.2, .9, .4])); for (const [x, y] of [[-.12, .36], [0, .41], [.12, .36]]) p.push(P(S(.045, 6, 4), 0x8a4a1a, [x, h + y, 1.2], [0, 0, 0], [1, 1, .4]));
    p.push(...kay(flag(0, 0, 1.0, 0xffd25a), -1.72, 1.25), ...kay(flag(0, 0, 1.0, 0xffd25a), 1.72, 1.25));
    // avlu: seviye arttıkça dolan malzeme yığınları
    p.push(...crate(-3.75, 1.2), ...crate(-3.35, 1.25, .34), ...crate(-3.72, 1.2, .34, .4), ...sack(3.3, 1.3), ...sack(3.65, 1.15, 0xd9c08a), ...barrel(3.75, .7), ...barrel(1.2, 1.55, 0x4f7fb0));
    if (s >= 1) p.push(...sack(3.5, 1.5, 0xf0dcae), ...crate(-1.3, 1.55, .3), ...barrel(-3.85, .7));
    if (s >= 2) for (let i = 0; i < 3; i++) p.push(P(C(.12, .12, 1.0, 8), 0x9c6a3c, [-2.4 + (i % 2) * .26, .22 + (i > 1 ? .22 : 0), 1.45], [0, 0, Math.PI / 2]));
    if (s >= 3) p.push(P(C(.55, .6, 2.3, 14), 0xf0d9ac, [-3.75, 1.2, -.6]), P(K(.72, .8, 14), rc, [-3.75, 2.75, -.6]), P(S(.1, 8, 6), COL.gold, [-3.75, 3.2, -.6])); // tahıl kulesi
    if (s >= 4) p.push(P(C(.55, .6, 2.3, 14), 0xf0d9ac, [3.75, 1.2, -.6]), P(K(.72, .8, 14), rc, [3.75, 2.75, -.6]), P(S(.1, 8, 6), COL.gold, [3.75, 3.2, -.6]), P(B(3.4, .07, .1), COL.gold, [0, h + .52, 1.27]));
    return M(p);
  },
  oduncu(lv) {
    const p = house(1.6, 1.3, 1.0, 0x9c6a3c, 0x5f7f3a, { windows: [1], base: 0x7a5a3a });
    for (let i = 0; i < 3 + lv; i++) p.push(...log(-1.7 + (i % 3) * .02, .14 + Math.floor(i / 3) * .24 + (i % 3 ? 0 : 0), .3 + (i % 3) * .27 - .3, 1.1, Math.PI / 2));
    p.push(P(C(.3, .34, .32, 10), 0x8a5a35, [1.3, .16, .8]), P(C(.27, .27, .01, 10), 0xe8c79a, [1.3, .33, .8]), P(B(.06, .5, .06), 0x7a4e2a, [1.3, .55, .8], [0, 0, .4]), P(B(.22, .16, .04), 0xbfc1c8, [1.2, .76, .8], [0, 0, .4]));
    return M(p);
  },
  tasocagi(lv) {
    const p = [];
    for (let i = 0; i < 5 + lv * 2; i++) { const a = i * 2.1, r = .3 + (i % 3) * .45; p.push(P(S(.35 + (i % 4) * .1, 7, 5), [0x9a9ca3, 0x8e909a, 0xb0b2b8][i % 3], [Math.cos(a) * r, .2, Math.sin(a) * r - .3], [i, i * 2, 0], [1.2, .8, 1])); }
    p.push(P(B(.9, .35, .6), 0x8a5a35, [1.2, .42, .8]), P(C(.16, .16, .08, 10), 0x5a3a20, [.85, .16, 1.12], [0, 0, Math.PI / 2]), P(C(.16, .16, .08, 10), 0x5a3a20, [1.55, .16, 1.12], [0, 0, Math.PI / 2]));
    for (let i = 0; i < 3; i++) p.push(P(S(.12, 6, 4), 0xb0b2b8, [1.0 + i * .2, .68, .8]));
    p.push(P(C(.025, .025, .8, 6), 0x7a4e2a, [-1.2, .4, .9], [0, 0, .6]), P(B(.4, .06, .06), 0x8e909a, [-1.4, .72, .9], [0, 0, -.2]));
    return M(p);
  },
  balikci(lv) {
    const p = [];
    for (let i = 0; i < 6; i++) p.push(P(B(1.2, .08, .32), i % 2 ? 0xb98a55 : 0xa8774a, [0, .32, .2 + i * .34]));
    for (const [x, z] of [[-.55, .2], [.55, .2], [-.55, 2.0], [.55, 2.0]]) p.push(P(C(.07, .07, .7, 6), 0x7a4e2a, [x, .1, z]));
    p.push(...house(1.2, 1.0, .8, 0x7fb3d5, 0xf2f0ea, { windows: [1], ears: true, base: 0x9a7652 }).map((q) => ({ ...q, pos: [q.pos[0], q.pos[1], q.pos[2] - 1] })));
    p.push(...barrel(.4, .5, 0x6f8fb0), P(S(.1, 6, 4), 0x7fb6d9, [.4, .44, .5], [0, 0, 0], [1.8, .6, 1]));
    if (lv > 1) p.push(P(B(.6, .2, 1.4), 0xc08a50, [1.1, .12, 1.4]), P(B(.66, .06, 1.46), 0x8a5a35, [1.1, .22, 1.4]));
    return M(p);
  },
  tarla(lv) {
    const w = 3 + lv * .3, d = 2.6;
    const p = [P(B(w, .12, d), 0x8a5a35, [0, .06, 0])];
    for (let i = 0; i < 5; i++) p.push(P(B(w - .3, .1, .22), 0x6e4325, [0, .14, -d / 2 + .35 + i * (d - .7) / 4]));
    for (let i = 0; i <= 8; i++) for (const s of [-1, 1]) p.push(P(B(.06, .4, .06), 0xd6a35f, [-w / 2 + i * w / 8, .2, s * (d / 2 + .1)]));
    for (const s of [-1, 1]) p.push(P(B(w, .05, .04), 0xd6a35f, [0, .32, s * (d / 2 + .1)]));
    // korkuluk (kedi kafalı)
    p.push(P(C(.04, .04, 1.2, 6), 0x7a4e2a, [w / 2 + .35, .6, -.9]), P(B(.7, .05, .05), 0x7a4e2a, [w / 2 + .35, .9, -.9]), P(S(.18, 8, 6), 0xe3cf9e, [w / 2 + .35, 1.25, -.9]), P(K(.07, .14, 4), 0xe3cf9e, [w / 2 + .28, 1.42, -.9]), P(K(.07, .14, 4), 0xe3cf9e, [w / 2 + .42, 1.42, -.9]), P(C(.25, .25, .04, 10), 0xc4322c, [w / 2 + .35, 1.4, -.9]));
    return M(p);
  },
  pazar(lv) {
    // v134: Büyük Çarşı — sekizgen taş meydan, ortada havuzlu çeşme, çevresinde tenteli tezgâhlar
    const R = 2.45, p = [P(C(R, R + .08, .1, 8), 0xd9c49a, [0, .05, 0], [0, Math.PI / 8, 0]), P(C(R - .5, R - .5, .02, 8), 0xe8d6ae, [0, .11, 0], [0, Math.PI / 8, 0])];
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; p.push(P(B(.06, .015, .7), 0xc4ad80, [Math.cos(a) * 1.15, .12, Math.sin(a) * 1.15], [0, -a, 0])); }
    // çeşme
    p.push(P(C(.55, .6, .22, 14), 0x9a9088, [0, .2, 0]), P(C(.46, .46, .05, 14), 0x5fb6d8, [0, .3, 0]), P(C(.08, .1, .5, 8), 0x9a9088, [0, .5, 0]), P(C(.2, .14, .08, 10), 0x9a9088, [0, .76, 0]), P(S(.1, 8, 6), 0x8fd3ef, [0, .86, 0]), P(C(.14, .14, .02, 8), 0x6fbf4a, [.2, .33, .1]), P(S(.06, 6, 4), 0xff9fc0, [.2, .36, .1]));
    const tente = [[0xd9343c, 0xffffff], [0x2f6fb8, 0xffffff], [0xe0a030, 0xfff3d0], [0x3a9a4a, 0xffffff], [0x8a4ab8, 0xfff0ff], [0xd9343c, 0xfff3d0]];
    const mal = [[0xf08a2c, 0x6fbf4a, 0xd9343c], [0xe8c07a, 0xc98a4a, 0xfff0d0], [0xf4f0e0, 0xffe08a, 0xf2c14e], [0x7fcf5a, 0xf08a2c, 0xb04a8a], [0xc98a4a, 0xe8c07a, 0xff9fc0], [0x6a2a6a, 0xffd84a, 0x6fbf4a]];
    const n = Math.min(6, 3 + Math.floor((lv - 1) / 3));
    for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + Math.PI / 6 + k * Math.PI / 3, x = Math.cos(a) * 1.75, z = Math.sin(a) * 1.75, ry = -a - Math.PI / 2;
      if (k >= n) { p.push(...crate(x, z, .3)); continue; }
      const loc = (dx, dy, dz) => [x + Math.cos(-ry) * dx + Math.sin(-ry) * dz, dy, z - Math.sin(-ry) * dx + Math.cos(-ry) * dz];
      p.push(P(B(.9, .42, .38), 0xb07a45, loc(0, .21, 0), [0, ry, 0]), P(B(.96, .05, .44), 0x7a4e2a, loc(0, .44, 0), [0, ry, 0]));
      for (const sx of [-.44, .44]) for (const sz of [-.2, .28]) p.push(P(C(.03, .03, 1.15, 5), 0x6e4325, loc(sx, .6, sz)));
      for (let t = 0; t < 4; t++) p.push(P(B(.25, .04, .66), tente[k][t % 2], loc(-.36 + t * .24, 1.2, .05), [0, ry, 0]));
      for (let m = 0; m < 3; m++) p.push(P(S(.08, 6, 4), mal[k][m], loc(-.28 + m * .28, .52, .02)), P(S(.07, 6, 4), mal[k][(m + 1) % 3], loc(-.2 + m * .28, .52, -.1)));
      p.push(P(S(.07, 6, 5), 0xffc860, loc(.5, 1.05, .32)), P(S(.06, 6, 5), 0xff6a4a, loc(-.5, 1.05, .32)));
    }
    // giriş kemeri (yol tarafı)
    p.push(P(B(.14, 1.6, .14), 0x8a5a35, [-.75, .8, R - .05]), P(B(.14, 1.6, .14), 0x8a5a35, [.75, .8, R - .05]), P(B(1.75, .22, .18), 0xb8342a, [0, 1.62, R - .05]), P(B(1.2, .14, .02), 0xf2c14e, [0, 1.62, R + .05]));
    // fener direkleri ve bayraklar
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, x = Math.cos(a) * (R - .15), z = Math.sin(a) * (R - .15); p.push(P(C(.03, .04, 1.1, 6), 0x3a2a1a, [x, .55, z]), P(B(.13, .16, .13), 0xffd26a, [x, 1.15, z])); }
    if (lv >= 5) p.push(...flag(-.9, -.9, 2.4, 0xf2c14e), ...flag(.9, -.9, 2.4, 0xd9343c));
    if (lv > 1) p.push(...barrel(-2.05, .2), ...sack(2.05, .2));
    return M(p);
  },
  arici(lv) {
    // kovanlar, çiçek tarhı, küçük kulübe
    const p = house(1.2, 1.0, .85, 0xf6e7c8, 0xe0a030, { windows: [1], base: 0x9a7652 });
    for (let i = 0; i < 2 + lv; i++) { const x = -1.4 + (i % 3) * .7, z = .9 + Math.floor(i / 3) * .7;
      p.push(P(B(.42, .12, .42), 0x8a5a35, [x, .06, z]), P(B(.38, .16, .38), 0xf2c14e, [x, .2, z]), P(B(.38, .16, .38), 0xe0a030, [x, .37, z]), P(B(.44, .05, .44), 0x8a5a35, [x, .48, z]), P(B(.12, .03, .02), 0x3a2a1a, [x, .14, z + .2])); }
    for (let i = 0; i < 10; i++) { const a = i * 2.4, r = .4 + (i % 3) * .25; p.push(P(C(.015, .015, .25, 4), 0x4f8a3a, [1.3 + Math.cos(a) * r, .12, -.6 + Math.sin(a) * r]), P(S(.07, 6, 4), [0xff7fb0, 0xffffff, 0xb07fff, 0xffd84a][i % 4], [1.3 + Math.cos(a) * r, .27, -.6 + Math.sin(a) * r])); }
    for (let i = 0; i < 5; i++) p.push(P(S(.04, 6, 4), 0xffd84a, [-1 + i * .5, .9 + (i % 2) * .25, 1.2 - (i % 3) * .3]), P(B(.06, .01, .03), 0xffffff, [-1 + i * .5, .94 + (i % 2) * .25, 1.2 - (i % 3) * .3]));
    return M(p);
  },
  bag(lv) {
    // asma sıraları ve üzüm salkımları, küçük pres
    const p = [];
    for (let r = 0; r < 3; r++) { const z = -1.1 + r * 1.1;
      p.push(P(B(2.8, .05, .05), 0x7a4e2a, [0, .95, z]));
      for (const x of [-1.4, 0, 1.4]) p.push(P(C(.04, .05, 1.0, 6), 0x6e4325, [x, .5, z]));
      for (let i = 0; i < 5; i++) { const x = -1.2 + i * .6; p.push(P(S(.28, 7, 5), [0x4f8a3a, 0x5c9e3c][i % 2], [x, .9, z], [0, 0, 0], [1, .7, 1])); if ((i + r + lv) % 2) p.push(P(S(.11, 6, 5), [0x6a2a6a, 0x8a3a8a, 0x9bc24a][(i + r) % 3], [x + .1, .65, z + .15], [0, 0, 0], [.8, 1.3, .8])); } }
    p.push(...barrel(1.7, 1.4, 0x7a3a5a), ...barrel(1.25, 1.55));
    return M(p);
  },
  kasap(lv) {
    const p = house(1.9, 1.5, 1.15, 0xf3dcb4, 0xb8342a, { windows: [-1], base: 0x9a9088 });
    // kırmızı-beyaz tente, çengelde etler, kütük tezgah
    for (let i = 0; i < 6; i++) p.push(P(B(.32, .05, .6), i % 2 ? 0xffffff : 0xd9343c, [-.8 + i * .32, 1.15, 1.0], [.45, 0, 0]));
    p.push(P(B(1.9, .05, .05), 0x6e4325, [0, 1.0, 1.25]));
    for (const x of [-.55, -.1, .35]) p.push(P(C(.01, .01, .18, 4), 0x9298a2, [x, .9, 1.25]), P(Cap(.09, .16), 0xd9636a, [x, .7, 1.25]), P(S(.05, 6, 4), 0xf6efe2, [x, .58, 1.25]));
    p.push(P(C(.32, .36, .5, 10), 0x8a5a35, [1.25, .25, .95]), P(C(.33, .33, .02, 10), 0xe8c79a, [1.25, .51, .95]), P(B(.3, .02, .12), 0xc9ccd2, [1.25, .54, .95], [0, .5, 0]));
    if (lv >= 2) p.push(...flag(-1.1, -.8, 1.9, 0xd9343c));
    if (lv >= 3) p.push(P(S(.12, 8, 6), COL.gold, [0, 2.15, 0]));
    return M(p);
  },
  gozlem(lv) {
    const p = [P(C(1.2, 1.3, .2, 16), 0x8e909a, [0, .1, 0]), P(C(.85, .95, 1.8, 14), 0x3a3f6a, [0, 1.1, 0]), P(T(.9, .05, 6, 20), COL.gold, [0, 2.0, 0], [Math.PI / 2, 0, 0])];
    p.push(P(new THREE.SphereGeometry(.92, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0xe8ecf6, [0, 2.0, 0]), P(B(.25, .9, .05), 0x1b1f45, [0, 2.35, .8], [-.6, 0, 0]));
    p.push(P(C(.13, .18, 1.3, 10), 0xc9a24a, [0, 2.8, .45], [-.9, 0, 0]), P(C(.2, .2, .08, 10), 0x7fe3ff, [0, 3.25, .98], [-.9, 0, 0]));
    p.push(P(B(.45, .7, .05), 0x1b1f45, [0, .55, .9]));
    for (let i = 0; i < 5; i++) { const a = i * 1.26; p.push(P(K(.06, .16, 5), 0xffe27a, [Math.cos(a) * 1.1, .4 + (i % 2) * .2, Math.sin(a) * 1.1])); }
    if (lv >= 3) p.push(P(S(.12, 8, 6), COL.gold, [0, 2.95, 0]));
    return M(p);
  },
  ahir(lv) {
    const p = house(2.4, 1.8, 1.3, 0xc43b2c, 0x8a3b2a, { windows: [-1], base: 0x9a7652, roofH: 1.1 });
    p.push(P(B(.9, .9, .07), 0xffffff, [.4, .64, .93]), P(B(.94, .06, .09), 0xffffff, [.4, .64, .95], [0, 0, .78]), P(B(.94, .06, .09), 0xffffff, [.4, .64, .95], [0, 0, -.78]));
    for (let i = 0; i <= 6; i++) p.push(P(B(.06, .5, .06), 0xd6a35f, [1.5 + i * .3, .25, 1.3]));
    p.push(P(B(1.8, .05, .04), 0xd6a35f, [2.4, .42, 1.3]), P(B(.9, .3, .9), 0xf2d06e, [-1.6, .15, .6]), P(B(.9, .3, .9), 0xe8c060, [-1.6, .45, .6], [0, .3, 0], [.9, 1, .9]));
    return M(p);
  },
  suthane(lv) {
    const p = house(2.0, 1.5, 1.1, 0xfafafa, 0x4f7fd0, { base: 0x9aa3b0 });
    for (let i = 0; i < 3 + lv; i++) p.push(P(C(.13, .15, .42, 10), 0xd8dce2, [1.3, .21, -.5 + i * .3]), P(C(.08, .1, .1, 8), 0xd8dce2, [1.3, .47, -.5 + i * .3]));
    p.push(P(C(.25, .25, .18, 12), 0xffd25a, [-1.3, .1, .5]), P(C(.2, .2, .14, 12), 0xffe08a, [-1.3, .26, .5]), P(S(.04, 6, 4), 0xe0b040, [-1.25, .3, .6]));
    return M(p);
  },
  demir(lv) {
    const p = [];
    for (let i = 0; i < 6; i++) { const a = i * 1.7; p.push(P(S(.45 + (i % 3) * .12, 7, 5), [0x5f6570, 0x4a4f58, 0x6a707a][i % 3], [Math.cos(a) * .9, .25, Math.sin(a) * .7 - .5], [i, i, 0], [1.2, .8, 1])); }
    p.push(P(B(1.4, 1.2, .3), 0x5a3a20, [0, .6, -.9]), P(B(1.0, .9, .32), 0x1b1717, [0, .5, -.88]), P(B(1.6, .2, .4), 0x7a4e2a, [0, 1.25, -.85]));
    p.push(P(B(.7, .35, .5), 0x5f6570, [1.1, .4, .7]), P(C(.15, .15, .08, 10), 0x3a2a1a, [.8, .18, .98], [0, 0, Math.PI / 2]), P(C(.15, .15, .08, 10), 0x3a2a1a, [1.4, .18, .98], [0, 0, Math.PI / 2]));
    for (let i = 0; i < 3; i++) p.push(P(B(.22, .1, .12), 0x9aa3b0, [.95 + i * .15, .64, .7]));
    p.push(P(C(.35, .45, 1.0, 8), 0x8a7a6a, [-1.2, .5, .5]), P(S(.18, 6, 4), 0xff8a2c, [-1.2, 1.05, .5]));
    return M(p);
  },
  kisla(lv) {
    const p = house(2.4, 1.6, 1.1, 0xd8c8a8, 0x3b5fae, { base: 0x8e909a, windows: [-1, 1] });
    for (let i = 0; i < 2; i++) p.push(P(C(.05, .05, 1, 6), 0x7a4e2a, [1.6 + i * .6, .5, 1.2]), P(S(.18, 8, 6), 0xd9c08a, [1.6 + i * .6, 1.05, 1.2]), P(S(.12, 8, 6), 0xd9c08a, [1.6 + i * .6, 1.3, 1.2]), P(B(.5, .06, .06), 0x7a4e2a, [1.6 + i * .6, .85, 1.2]));
    p.push(P(B(1.2, .08, .1), 0x7a4e2a, [-1.4, .9, 1.1]), ...[0, 1, 2].map((i) => P(B(.05, .5, .02), 0xd8dce2, [-1.8 + i * .4, .65, 1.15])), P(C(.25, .25, .05, 12), 0x8a5a35, [-1.6, .5, 1.25], [Math.PI / 2, 0, 0]));
    p.push(...flag(1.4, -.8, 2.4, 0x3b5fae));
    return M(p);
  },
  okcu(lv) {
    const p = [P(B(1.8, .1, 1.2), 0x8a5a35, [-.6, .9, -.4]), P(B(1.9, .06, 1.3), 0x5f7f3a, [-.6, 1.4, -.4], [.15, 0, 0])];
    for (const [x, z] of [[-1.4, -.9], [.2, -.9], [-1.4, .1], [.2, .1]]) p.push(P(C(.06, .06, 1.4, 6), 0x7a4e2a, [x, .7, z]));
    for (let i = 0; i < 2; i++) { const x = 1.2 + i * .9; p.push(P(C(.35, .35, .1, 14), 0xf2e6c8, [x, .7, .4], [Math.PI / 2, 0, 0]), P(C(.22, .22, .11, 14), 0xc4322c, [x, .7, .4], [Math.PI / 2, 0, 0]), P(C(.1, .1, .12, 10), 0xf2e6c8, [x, .7, .4], [Math.PI / 2, 0, 0]), P(B(.08, .7, .08), 0x7a4e2a, [x, .35, .33])); }
    p.push(P(B(.6, .3, .4), 0xf2d06e, [-1.2, .15, .9]), P(B(.6, .3, .4), 0xe8c060, [-.5, .15, .9]), ...flag(-1.6, .9, 1.6, 0x2f7a3a));
    return M(p);
  },
  topcu(lv) {
    const p = house(1.8, 1.4, 1.0, 0x9c6a3c, 0x6e4325, { windows: [1], base: 0x7a5a3a });
    p.push(P(B(1.0, .18, .7), 0x8a5a35, [1.6, .25, .6]), P(C(.14, .14, .8, 8), 0x5a3a20, [1.6, .2, .6], [0, 0, Math.PI / 2]), P(B(.1, .9, .1), 0x7a4e2a, [1.6, .6, .4], [-.7, 0, 0]), P(S(.2, 8, 6), 0x3c5daa, [1.6, .95, .1]));
    for (let i = 0; i < 4; i++) p.push(P(S(.22, 8, 6), [0x3c5daa, 0x2b4683][i % 2], [-1.3 + (i % 2) * .4, .22 + Math.floor(i / 2) * .36, .9]));
    return M(p);
  },
  kmaden(lv) {
    const p = [];
    for (let i = 0; i < 6; i++) { const a = i * 1.7; p.push(P(S(.5 + (i % 3) * .12, 7, 5), [0x4a4f63, 0x3d4155, 0x565b70][i % 3], [Math.cos(a) * .9, .25, Math.sin(a) * .7 - .5], [i, i, 0], [1.2, .8, 1])); }
    p.push(P(B(1.4, 1.2, .3), 0x3a2a4a, [0, .6, -.9]), P(B(1.0, .9, .32), 0x0f1020, [0, .5, -.88]), P(B(1.6, .2, .4), 0x5a3a20, [0, 1.25, -.85]));
    for (const [x, z, h, c] of [[1.0, .5, .9, 0x7fe3ff], [1.3, .2, .6, 0xb59cff], [.8, .9, .5, 0x7fe3ff], [-1.1, .6, .8, 0xb59cff], [-.8, .95, .5, 0x7fe3ff]]) p.push(P(K(.16, h, 6), c, [x, h / 2, z], [.15, x, .1]));
    p.push(P(B(.6, .3, .45), 0x5f6570, [0, .2, .9]), P(K(.1, .35, 6), 0x7fe3ff, [-.12, .5, .9]), P(K(.08, .3, 6), 0xb59cff, [.12, .48, .9]));
    return M(p);
  },
  firin(lv) {
    const p = [P(B(2.2, .18, 1.9), 0xb5a58c, [0, .09, 0]), P(B(1.8, 1.2, 1.4), 0xf3dcb4, [0, .78, -.15]), P(K(1.45, .9, 4), 0xc0442c, [0, 1.83, -.15], [0, Math.PI / 4, 0], [1.05, 1, .85])];
    // tuğla fırın kubbesi ve bacası
    p.push(P(new THREE.SphereGeometry(.55, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0xb5532d, [-.55, .18, .75]), P(B(.32, .26, .05), 0x2a1a12, [-.55, .3, 1.27]), P(C(.14, .16, .9, 8), 0x9c4a2a, [.55, 2.1, -.5]));
    // tezgah, ekmekler, kek
    p.push(P(B(.9, .45, .45), 0xc08a50, [.55, .4, .75]), P(S(.14, 8, 6), 0xe0a050, [.35, .72, .75], [0, 0, 0], [1.4, .8, 1]), P(S(.14, 8, 6), 0xe0a050, [.7, .72, .7], [0, 0, 0], [1.4, .8, 1]), P(C(.16, .16, .14, 12), 0xf6e2b0, [.75, .7, .92]), P(C(.17, .17, .03, 12), 0xf08a2c, [.75, .78, .92]));
    p.push(P(B(.45, .65, .05), 0x6e4325, [0, .5, .56]), ...flag(.95, -.9, 1.9, 0xf08a2c));
    if (lv >= 2) p.push(P(B(.6, .06, .6), 0xd9343c, [-.4, 1.25, .58], [.35, 0, 0]));
    if (lv >= 3) p.push(P(S(.12, 8, 6), COL.gold, [0, 2.4, -.15]));
    return M(p);
  },
  iksir(lv) {
    const p = [P(C(1.1, 1.15, .16, 14), 0x8e909a, [0, .08, 0]), P(C(.85, .9, 1.5, 12), 0xb79ad8, [0, .9, -.1]), P(K(1.1, 1.6 + lv * .15, 12), 0x5b2d8a, [0, 2.45 + lv * .07, -.1], [0, 0, .08])];
    p.push(P(S(.12, 8, 6), 0xffe066, [.08, 3.3 + lv * .15, -.1]), P(B(.4, .6, .05), 0x3e2456, [0, .5, .76]), P(B(.3, .3, .04), 0x8fe3ff, [.5, 1.15, .62], [0, .5, 0]));
    // kazan + yeşil iksir
    p.push(P(new THREE.SphereGeometry(.42, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0x2a2a2e, [-.75, .45, .85]), P(C(.38, .38, .04, 14), 0x6dff7a, [-.75, .44, .85]));
    for (const [x, c] of [[.6, 0xff5fa2], [.8, 0x4fc3ff], [1.0, 0xffd23f]]) p.push(P(C(.08, .1, .28, 8), c, [x, .3, .95]), P(C(.03, .03, .08, 6), 0xf6f6f2, [x, .48, .95]));
    return M(p);
  },
  anit(lv) {
    const s = .8 + lv * .25, p = [P(B(2.4, .25, 2.4), 0xb9b4aa, [0, .12, 0]), P(B(1.8, .35, 1.8), 0xcfcac0, [0, .42, 0]), P(B(1.2, .6, 1.2), 0xe2ddd2, [0, .9, 0])];
    const g = COL.gold, y = 1.2;
    // altın kral kedi heykeli
    p.push(P(S(.42 * s, 12, 10), g, [0, y + .5 * s, 0], [0, 0, 0], [1, 1.15, .9]), P(S(.33 * s, 12, 10), g, [0, y + 1.15 * s, .05]));
    for (const x of [-1, 1]) p.push(P(K(.11 * s, .24 * s, 6), g, [x * .2 * s, y + 1.43 * s, .02]));
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; p.push(P(K(.05 * s, .16 * s, 6), 0xffe9a3, [Math.sin(a) * .17 * s, y + 1.55 * s, Math.cos(a) * .17 * s])); }
    p.push(P(C(.2 * s, .2 * s, .05, 12), 0xffe9a3, [0, y + 1.47 * s, 0]), P(C(.04, .04, 1.1 * s, 6), 0xd9d9d9, [.42 * s, y + .7 * s, .1], [0, 0, -.25]), P(C(.13 * s, .02, .3 * s, 8), g, [-.3 * s, y + .3 * s, .3], [1.2, 0, 0]));
    for (const [x, z] of [[-1.05, 1.05], [1.05, 1.05], [-1.05, -1.05], [1.05, -1.05]]) p.push(P(C(.06, .06, .9, 6), 0x7a4e2a, [x, .5, z]), P(S(.11, 8, 6), 0xffd25a, [x, 1.0, z]));
    return M(p);
  },
  banka(lv) {
    const p = [P(B(2.4, .22, 1.9), 0xb9b4aa, [0, .11, 0]), P(B(2.2, .14, 1.7), 0xd8d3c8, [0, .29, 0]), P(B(1.9, 1.3, 1.2), 0xf2ece0, [0, 1.0, -.2])];
    for (const x of [-.8, -.27, .27, .8]) p.push(P(C(.1, .11, 1.3, 10), 0xffffff, [x, 1.0, .6]));
    p.push(P(B(2.1, .15, 1.5), 0xd8d3c8, [0, 1.72, 0]), P(K(1.25, .55, 3), 0xe8e2d6, [0, 2.06, .1], [0, Math.PI / 2, Math.PI / 2], [1, 1.7, .55]));
    p.push(P(C(.32, .32, .07, 18), COL.gold, [0, 2.05, .74], [Math.PI / 2, 0, 0]), P(C(.2, .2, .02, 14), 0xf6d77a, [0, 2.05, .78], [Math.PI / 2, 0, 0]), P(B(.45, .8, .05), 0x6e4325, [0, .76, .42]));
    for (const [x, z] of [[1.25, .85], [-1.25, .85]]) p.push(P(C(.14, .14, .06, 12), COL.gold, [x, .38, z]), P(C(.14, .14, .06, 12), COL.gold, [x, .45, z]));
    return M(p);
  },
  liman() { return M(limanParca()); },
  // v170: Kraliyet Akademisi. Eskisinin iki katı: kubbeli kütüphane, iki kanat, gözlem kulesi, önünde açık kitap anıtı
  akademi(lv) {
    const TAS = 0xf0e6d2, TAS2 = 0xd6c8ab, MAV = 0x2f63c4, MAV2 = 0x234c9c, ALT = COL.gold, CAM = 0xffdf8f, KAP = 0x6b4122, GRI = 0xa9a79f, yari = (r, n = 20) => new THREE.SphereGeometry(r, n, 9, 0, Math.PI * 2, 0, Math.PI / 2);
    const p = [P(B(4.9, .16, 3.9), GRI, [0, .08, -.25]), P(B(4.6, .16, 3.6), 0xbdbab0, [0, .22, -.25])];
    // kanatlar
    for (const k of [-1, 1]) {
      p.push(P(B(1.35, 1.35, 2.2), TAS, [k * 1.5, .97, -.35]), P(B(1.5, .12, 2.35), TAS2, [k * 1.5, 1.68, -.35]), P(K(1.02, .62, 4), MAV, [k * 1.5, 2.03, -.35], [0, Math.PI / 4, 0], [1.02, 1, 1.58]), P(S(.08, 8, 6), ALT, [k * 1.5, 2.38, -.35]));
      p.push(P(B(.42, .66, .06), CAM, [k * 1.5, .95, .77]), P(T(.21, .05, 6, 12, Math.PI), TAS2, [k * 1.5, 1.28, .78]), P(B(.05, .66, .08), KAP, [k * 1.5, .95, .78]), P(B(.42, .05, .08), KAP, [k * 1.5, .98, .78]), P(B(.56, .08, .14), TAS2, [k * 1.5, .59, .8]));
      for (const z of [-.95, -.2]) p.push(P(B(.06, .6, .36), CAM, [k * 2.18, .98, z]), P(B(.08, .6, .05), KAP, [k * 2.18, .98, z]), P(T(.18, .045, 6, 10, Math.PI), TAS2, [k * 2.19, 1.28, z], [0, Math.PI / 2, 0]));
    }
    // büyük salon ve kubbe
    p.push(P(B(1.9, 2.0, 2.5), TAS, [0, 1.3, -.4]), P(B(2.1, .14, 2.7), TAS2, [0, 2.34, -.4]), P(C(.98, 1.04, .62, 20), TAS, [0, 2.7, -.45]), P(C(1.08, 1.08, .1, 20), TAS2, [0, 3.03, -.45]), P(yari(1.02), MAV, [0, 3.06, -.45], [0, 0, 0], [1, 1.08, 1]));
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; p.push(P(B(.2, .34, .05), CAM, [Math.sin(a) * 1.0, 2.72, -.45 + Math.cos(a) * 1.0], [0, a, 0])); }
    for (let i = 0; i < 4; i++) p.push(P(T(1.03, .035, 6, 22, Math.PI), ALT, [0, 3.06, -.45], [0, i * Math.PI / 4, 0], [1, 1.08, 1]));
    p.push(P(C(.2, .24, .22, 10), TAS2, [0, 4.2, -.45]), P(yari(.21, 12), ALT, [0, 4.3, -.45]));
    // halkalı küre: yükseldikçe büyür
    const h = lv >= 15 ? .34 : .24; p.push(P(C(.025, .025, .3, 5), ALT, [0, 4.6, -.45]), P(S(h * .45, 10, 8), 0x6fc4ee, [0, 4.72 + h, -.45]), P(T(h, .028, 6, 20), ALT, [0, 4.72 + h, -.45], [Math.PI / 2 - .4, 0, 0]), P(T(h, .028, 6, 20), ALT, [0, 4.72 + h, -.45], [.3, .7, 0]));
    // sütunlu giriş, alınlıkta altın pati
    p.push(P(B(2.0, .14, .72), TAS2, [0, 1.86, 1.12]), P(new THREE.CylinderGeometry(1.12, 1.12, .66, 3, 1), TAS, [0, 2.15, 1.12], [Math.PI / 2, Math.PI, 0], [1, 1, .5]));
    for (const x of [-.82, -.32, .32, .82]) p.push(P(C(.1, .12, 1.42, 10), 0xffffff, [x, 1.07, 1.3]), P(B(.3, .1, .3), TAS2, [x, .36, 1.3]), P(B(.28, .1, .28), TAS2, [x, 1.76, 1.3]));
    p.push(P(S(.12, 10, 7), ALT, [0, 2.06, 1.47], [0, 0, 0], [1.15, .9, .4])); for (const [x, y] of [[-.14, 2.16], [-.05, 2.23], [.05, 2.23], [.14, 2.16]]) p.push(P(S(.045, 7, 5), ALT, [x, y, 1.47], [0, 0, 0], [1, 1, .5]));
    p.push(P(B(.62, 1.0, .08), KAP, [0, .8, .88]), P(T(.31, .06, 6, 14, Math.PI), ALT, [0, 1.3, .9]), P(C(.31, .31, .06, 14, false, 0, Math.PI), CAM, [0, 1.3, .88], [Math.PI / 2, Math.PI / 2, 0]), P(B(.03, 1.0, .1), 0x4c2c14, [0, .8, .89]), P(S(.04, 6, 5), ALT, [-.09, .8, .95]), P(S(.04, 6, 5), ALT, [.09, .8, .95]));
    for (let i = 0; i < 3; i++) p.push(P(B(2.1 + i * .22, .1, .26), 0xd9d4c6, [0, .25 - i * .09, 1.68 + i * .22])); p.push(P(B(.6, .02, .9), 0xb8323a, [0, .315, 1.35]));
    // gözlem kulesi ve teleskop
    p.push(P(C(.5, .6, 3.1, 14), TAS, [1.72, 1.7, -1.55]), P(C(.6, .6, .12, 14), TAS2, [1.72, 2.1, -1.55]), P(C(.66, .56, .16, 14), TAS2, [1.72, 3.28, -1.55]), P(yari(.58, 16), MAV2, [1.72, 3.36, -1.55]), P(B(.2, .56, .66), 0x1b2438, [1.72, 3.6, -1.24], [-.55, 0, 0]));
    p.push(P(C(.1, .13, 1.0, 10), ALT, [1.72, 3.95, -1.0], [.85, 0, 0]), P(C(.15, .15, .1, 10), 0xffe9a8, [1.72, 4.28, -.63], [.85, 0, 0]), P(B(.2, .38, .06), CAM, [1.72, 2.65, -1.0]), P(B(.2, .38, .06), CAM, [1.72, 1.5, -.97]));
    // önünde açık kitap anıtı, meşaleler, kitap yığını, dünya küresi
    p.push(P(C(.34, .4, .34, 10), TAS2, [-1.72, .2, 1.72]), P(B(.44, .06, .56), 0xfff8e6, [-1.93, .52, 1.72], [0, 0, .32]), P(B(.44, .06, .56), 0xfff8e6, [-1.51, .52, 1.72], [0, 0, -.32]), P(B(.48, .04, .62), MAV, [-1.94, .47, 1.72], [0, 0, .32]), P(B(.48, .04, .62), MAV, [-1.5, .47, 1.72], [0, 0, -.32])); for (const z of [1.56, 1.7, 1.84]) for (const k of [-1, 1]) p.push(P(B(.28, .012, .03), 0x9a8a6c, [-1.72 + k * .22, .565 , z], [0, 0, -k * .32]));
    p.push(P(C(.22, .28, .3, 10), TAS2, [1.72, .18, 1.72]), P(S(.26, 14, 10), 0x4aa3d8, [1.72, .66, 1.72]), P(S(.14, 7, 5), 0x6db84a, [1.63, .74, 1.88], [0, 0, 0], [1.1, .8, .5]), P(S(.11, 7, 5), 0x6db84a, [1.86, .6, 1.87], [0, 0, 0], [.8, 1.1, .5]), P(T(.31, .025, 6, 18), ALT, [1.72, .66, 1.72], [0, .4, .4]));
    for (const [i, c] of [0xb8323a, 0x2f8a4a, 0xd98a1e].entries()) p.push(P(B(.42 - i * .04, .11, .3), c, [-2.2, .36 + i * .115, .95], [0, .3 - i * .35, 0]), P(B(.4 - i * .04, .07, .31), 0xfff4da, [-2.19, .36 + i * .115, .96], [0, .3 - i * .35, 0]));
    if (lv >= 5) for (const x of [-1.15, 1.15]) p.push(P(C(.035, .05, .95, 6), 0x3a3a44, [x, .5, 2.0]), P(S(.12, 8, 6), 0xffd873, [x, 1.05, 2.0]), P(K(.14, .12, 6), 0x3a3a44, [x, 1.2, 2.0]));
    if (lv >= 10) for (const k of [-1, 1]) p.push(P(C(.03, .03, 1.0, 5), KAP, [k * 1.5, 2.8, -.35]), P(B(.4, .26, .03), k < 0 ? 0xb8323a : ALT, [k * 1.5 + .21, 3.14, -.35]));
    return M(p);
  },
  revir(lv) {
    const p = [P(K(1.5, 1.6, 4), 0xf6f6f2, [0, .8, 0], [0, Math.PI / 4, 0], [1.2, 1, 1]), P(B(.12, .5, .04), 0xd9343c, [0, 1.0, 1.0]), P(B(.5, .12, .04), 0xd9343c, [0, 1.0, 1.0])];
    p.push(P(B(.9, .25, .45), 0xb8d8ff, [1.5, .2, .6]), P(B(.9, .25, .45), 0xb8d8ff, [1.5, .2, -.1]), P(C(.08, .1, .25, 8), 0x7fcf9a, [-1.3, .12, .8]), P(C(.08, .1, .25, 8), 0xff9ec4, [-1.1, .12, .9]), ...flag(-1.4, -.6, 1.8, 0xd9343c));
    return M(p);
  },
  salon(lv) {
    const p = [P(B(2.6, .2, 2.0), 0x9a9ca3, [0, .1, 0]), P(B(2.2, 1.5, 1.5), 0xe8dcc6, [0, .95, -.15]), P(B(2.5, .2, 1.8), 0xc9922a, [0, 1.8, -.15]), P(K(1.6, .8, 4), 0xb81e2a, [0, 2.3, -.15], [0, Math.PI / 4, 0], [1.05, 1, .75])];
    for (const x of [-.9, -.3, .3, .9]) p.push(P(C(.1, .1, 1.5, 8), 0xffffff, [x, .95, .7]));
    p.push(P(B(2.4, .15, .3), 0xd8ccb6, [0, 1.75, .7]), P(B(.6, .9, .05), 0x6e4325, [0, .65, .61]));
    for (const x of [-1.15, 1.15]) p.push(P(B(.05, .8, .35), 0xb81e2a, [x, 1.1, .45]), P(S(.06, 8, 6), 0xf2c14e, [x, 1.1, .64]));
    p.push(P(B(.35, .3, .35), 0x9a9ca3, [1.5, .35, .9]), P(Cap(.12, .2), 0xbfc1c8, [1.5, .75, .9]), P(S(.12, 10, 8), 0xbfc1c8, [1.5, 1.0, .9]), P(B(.03, .45, .03), 0xd8dce2, [1.66, .9, .95], [.3, 0, 0]));
    p.push(...flag(-1.3, -.9, 2.6, 0xb81e2a));
    return M(p);
  },
  // v171: daha uzun, iki katlı zindan kulesi
  zindan(lv) {
    const p = [P(C(1.12, 1.2, .3, 12), 0x6f665b, [0, .15, 0]), P(C(.9, 1.05, 3.1, 12), 0x8e8478, [0, 1.8, 0]), P(C(1.02, 1.02, .16, 12), 0x7f7569, [0, 1.95, 0]), P(C(1.12, .95, .34, 12), 0x7f7569, [0, 3.45, 0])];
    for (let i = 0; i < 12; i += 2) { const a = i / 12 * Math.PI * 2; p.push(P(B(.34, .36, .3), 0x8e8478, [Math.sin(a) * 1.0, 3.8, Math.cos(a) * 1.0], [0, a, 0])); }
    for (let i = 0; i < 9; i++) { const a = i * 2.3, y = .5 + (i * .37) % 2.8; p.push(P(B(.3, .16, .05), i % 2 ? 0x9f9588 : 0x7a7166, [Math.sin(a) * (1.02 - y * .035), y, Math.cos(a) * (1.02 - y * .035)], [0, a, 0])); }
    p.push(P(B(.6, .95, .1), 0x5a3a20, [0, .62, .98]), P(T(.3, .06, 5, 12, Math.PI), 0x6f665b, [0, 1.08, 1.0]), P(B(.64, .06, .12), 0x2b2b2b, [0, .45, 1.01]), P(B(.64, .06, .12), 0x2b2b2b, [0, .85, 1.01]), P(B(.13, .15, .07), 0xc9922a, [.18, .64, 1.06]));
    for (const [y, L] of [[1.5, [.9, -.9]], [2.65, [0, 1.25, -1.25]]]) for (const a of L) { const r = 1.0 - (y - 1) * .04; p.push(P(B(.36, .34, .06), 0x1b1717, [Math.sin(a) * r, y, Math.cos(a) * r], [0, a, 0])); for (let i = 0; i < 3; i++) p.push(P(C(.016, .016, .34, 4), 0xa2a8b2, [Math.sin(a) * (r + .03) + Math.cos(a) * (i - 1) * .11, y, Math.cos(a) * (r + .03) - Math.sin(a) * (i - 1) * .11])); }
    for (const x of [-.55, .55]) p.push(P(C(.03, .03, .3, 5), 0x7a4e2a, [x, 1.2, .88]), P(S(.09, 6, 4), 0xff8a2c, [x, 1.42, .88]));
    p.push(P(C(.03, .03, 1.1, 5), 0x4a3a2a, [0, 4.1, 0]), P(B(.5, .3, .03), 0x2b2b34, [.26, 4.45, 0]), P(S(.05, 6, 4), COL.gold, [0, 4.67, 0])); return M(p);
  },
  yardimci(lv) {
    const p = house(1.9, 1.5, 1.1, 0xd9e8c8, 0x5aa04a, { base: 0x9a7652 });
    p.push(...flag(1.2, .9, 1.4, 0xff7fb0));
    p.push(P(C(.3, .3, .05, 14), 0xffffff, [0, 1.12, .78], [Math.PI / 2, 0, 0]), P(S(.1, 8, 6), 0xff7fb0, [0, 1.08, .81]), P(S(.05, 6, 4), 0xff7fb0, [-.1, 1.2, .81]), P(S(.05, 6, 4), 0xff7fb0, [0, 1.24, .81]), P(S(.05, 6, 4), 0xff7fb0, [.1, 1.2, .81]));
    p.push(...sack(-1.25, .6, 0xc9b98a));
    return M(p);
  },
  // ---------- v90 yeni binalar ----------
  kereste(lv) {
    const p = [P(B(2.4, .14, 1.8), 0x8a6a48, [0, .07, 0]), P(B(2.2, .08, 1.6), 0x6e4325, [0, 1.6, 0]), ...roof(2.6, 2.0, .7, 0x5f7f3a, 1.6, false)];
    for (const [x, z] of [[-1, -.7], [1, -.7], [-1, .7], [1, .7]]) p.push(P(C(.07, .08, 1.5, 6), 0x7a4e2a, [x, .82, z]));
    p.push(P(B(1.4, .35, .5), 0x9c6a3c, [0, .4, 0]), P(C(.35, .35, .04, 16), 0xc9ccd2, [0, .7, 0], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 3 + lv; i++) p.push(P(B(1.3, .08, .22), 0xe2b77a, [1.55, .08 + Math.floor(i / 2) * .09, -.4 + (i % 2) * .26]));
    p.push(...log(-1.6, .14, .5, 1, Math.PI / 2), ...log(-1.6, .14, .1, 1, Math.PI / 2));
    return M(p);
  },
  demirci(lv) {
    const p = house(1.6, 1.3, 1.0, 0x8e8478, 0x4a4a52, { windows: [1], base: 0x6a645c, ears: true });
    p.push(P(B(.5, 1.6, .5), 0x7f7569, [-.5, 1.5, -.3]), P(B(.6, .1, .6), 0x6a645c, [-.5, 2.3, -.3]));
    p.push(P(B(.55, .4, .3), 0x3a3a40, [1.25, .2, .9]), P(B(.7, .1, .32), 0x3a3a40, [1.25, .45, .9]), P(S(.12, 6, 4), 0xff7a2a, [-1.1, .3, .9]), P(C(.25, .3, .25, 10), 0x5a5a60, [-1.1, .13, .9]));
    if (lv >= 2) p.push(P(B(.06, .5, .06), 0x7a4e2a, [1.5, .7, .9], [0, 0, .5]), P(B(.2, .12, .12), 0x9298a2, [1.65, .92, .9]));
    return M(p);
  },
  cam(lv) {
    const p = [P(C(.85, 1.05, 1.0, 14), 0x8e9aa8, [0, .5, 0]), P(S(.85, 14, 8), 0xa8b4c0, [0, 1.0, 0], [0, 0, 0], [1, .8, 1]), P(C(.2, .3, .9, 10), 0x5f6a76, [0, 1.95, 0]), P(B(.52, .5, .12), 0xff8a3a, [0, .45, .96]), P(B(.68, .1, .16), 0x5f6a76, [0, .76, .97])];
    const r = [0x4fc3e8, 0xe85a8a, 0x6fd06a, 0xffc93a, 0xa06ae0]; for (let i = 0; i < 3 + Math.min(2, lv); i++) p.push(P(C(.05, .05, .5, 6), 0x7a4e2a, [1.2, .25, -.7 + i * .38]), P(B(.05, .5, .3), r[i], [1.2, .7, -.7 + i * .38]));
    p.push(P(B(.7, .3, .4), 0x9a6236, [-1.2, .15, .5]), P(S(.13, 10, 7), r[0], [-1.36, .42, .5]), P(C(.05, .13, .26, 10), r[4], [-1.1, .43, .5]), P(S(.1, 8, 6), r[1], [-1.0, .4, .62]));
    return M(p);
  },
  kuyumcu(lv) {
    const p = house(1.6, 1.3, 1.05, 0xf2e6d8, 0x7a3fb0, { windows: [1], base: 0xb8a6c8, ears: true }), g = [0x4fc3e8, 0xe84a6a, 0x5fd08a];
    p.push(P(new THREE.OctahedronGeometry(.34, 0), 0x6fd8f5, [0, 2.45, .1]), P(T(.36, .04, 5, 16), 0xf2c14e, [0, 2.45, .1]));
    p.push(P(B(.8, .42, .4), 0x8a5a35, [1.2, .21, .75]), P(B(.86, .05, .46), 0xf2c14e, [1.2, .44, .75])); for (let i = 0; i < 3; i++) p.push(P(new THREE.OctahedronGeometry(.1, 0), g[i], [.95 + i * .25, .56, .75]));
    if (lv >= 2) for (const x of [-.95, .95]) p.push(P(C(.05, .06, .9, 6), 0xf2c14e, [x, .45, .95]), P(new THREE.OctahedronGeometry(.13, 0), g[x > 0 ? 1 : 2], [x, 1.0, .95]));
    return M(p);
  },
  cini(lv) {
    const p = house(1.7, 1.35, 1.1, 0xf4f1e6, 0x1f6fa8, { windows: [1], base: 0x2f8fb0, ears: true }), r = [0x1f6fc8, 0xffffff, 0x2fb0a8, 0xd8402e];
    for (let i = 0; i < 7; i++) p.push(P(B(.2, .2, .05), r[i % 2 ? 1 : i % 4 ? 2 : 0], [-.66 + i * .22, 1.02, .71]));
    p.push(P(C(.36, .46, .8, 12), 0xb5553a, [-1.35, .4, .1]), P(new THREE.SphereGeometry(.36, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0xc4643e, [-1.35, .8, .1]), P(C(.1, .13, .4, 8), 0x7a3a28, [-1.35, 1.25, .1]), P(B(.26, .26, .08), 0xff8a3a, [-1.35, .28, .5]));
    for (let i = 0; i < 2 + Math.min(3, lv); i++) p.push(P(C(.09, .13, .3, 12), r[i % 3], [.75 + (i % 3) * .3, .15, .95 + Math.floor(i / 3) * .28]), P(T(.09, .02, 5, 14), 0xffffff, [.75 + (i % 3) * .3, .3, .95 + Math.floor(i / 3) * .28], [Math.PI / 2, 0, 0]));
    p.push(P(C(.42, .42, .05, 20), 0xffffff, [1.3, .8, .2], [Math.PI / 2, 0, -.2]), P(C(.3, .3, .06, 20), 0x1f6fc8, [1.3, .8, .2], [Math.PI / 2, 0, -.2]), P(C(.14, .14, .07, 8), 0xd8402e, [1.3, .8, .2], [Math.PI / 2, 0, -.2]), P(C(.03, .03, .5, 5), 0x7a4e2a, [1.3, .25, .18]));
    return M(p);
  },
  tugla(lv) {
    const p = [P(C(.95, 1.15, 1.6, 12), 0xb5553a, [0, .8, 0]), P(C(.5, .7, .8, 12), 0x9a4632, [0, 2.0, 0]), P(B(.5, .55, .1), 0x2a1a14, [0, .4, 1.0]), P(S(.18, 6, 4), 0xff8a3a, [0, .35, .98])];
    for (let i = 0; i < 4 + lv * 2; i++) p.push(P(B(.32, .14, .16), [0xc4643e, 0xb5553a][i % 2], [1.3 + (i % 3) * .34, .07 + Math.floor(i / 6) * .15, .5 + Math.floor(i / 3) % 2 * .2]));
    return M(p);
  },
  degirmen(lv) {
    const p = [P(C(.7, .95, 2.2, 10), 0xf1e6d0, [0, 1.1, 0]), P(K(.85, .8, 10), 0xb8342a, [0, 2.6, 0]), P(B(.4, .7, .06), 0x7a4e2a, [0, .45, .88]), P(B(.3, .3, .05), 0x9fd6ff, [0, 1.6, .8])];
    p.push(P(C(.1, .1, .3, 8), 0x6e4325, [0, 2.1, .82], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; p.push(P(B(.22, 1.3, .03), 0xf6efe2, [Math.sin(a) * .7, 2.1 + Math.cos(a) * .7, 1.0], [0, 0, -a])); }
    p.push(...sack(1.1, .7), ...sack(1.35, .95, 0xd9c08a));
    return M(p);
  },
  kumes(lv) {
    const p = house(1.3, 1.0, .7, 0xe8c48a, 0xd9343c, { windows: [], base: 0x9a7652, roofH: .6 });
    p.push(P(B(.06, .5, .06), 0x7a4e2a, [.4, .4, .65], [.5, 0, 0]));
    for (let i = 0; i < 8; i++) { const x = -1.3 + (i % 4) * .35, z = .9 + Math.floor(i / 4) * .35; p.push(P(B(.04, .4, .04), 0xc9a06a, [x, .2, z])); }
    for (let i = 0; i < 2 + lv; i++) { const x = 1.1 + (i % 2) * .4, z = .5 + Math.floor(i / 2) * .4; p.push(P(S(.14, 8, 6), 0xffffff, [x, .16, z], [0, 0, 0], [1.2, 1, 1]), P(S(.08, 6, 4), 0xffffff, [x + .14, .3, z]), P(B(.05, .07, .03), 0xd9343c, [x + .15, .4, z]), P(K(.03, .06, 4), 0xf2a21e, [x + .23, .3, z], [0, 0, -Math.PI / 2])); }
    return M(p);
  },
  cay(lv) {
    const p = [];
    for (let r = 0; r < 3; r++) { p.push(P(B(3, .3, .9), 0x8a6a48, [0, .15 + r * .3, -1 + r * .9])); for (let i = 0; i < 5; i++) p.push(P(S(.3, 7, 5), [0x3f8a3a, 0x4f9a40][(i + r) % 2], [-1.2 + i * .6, .45 + r * .3, -1 + r * .9], [0, 0, 0], [1, .7, 1])); }
    p.push(P(C(.18, .14, .3, 10), 0xd9343c, [1.6, .15, 1.4]), P(C(.1, .14, .2, 10), 0xd9343c, [1.6, .4, 1.4]), P(T(.08, .02, 4, 8), 0xd9343c, [1.75, .2, 1.4]));
    p.push(P(B(.06, .9, .06), 0x7a4e2a, [-1.6, .45, 1.3]), P(K(.4, .5, 8), 0xf3c33a, [-1.6, 1.1, 1.3]));
    return M(p);
  },
  meyve(lv) {
    const p = [];
    for (let i = 0; i < 4 + Math.min(lv, 3); i++) { const x = -1.2 + (i % 3) * 1.2, z = -.9 + Math.floor(i / 3) * 1.1;
      p.push(P(C(.08, .11, .7, 6), 0x6e4325, [x, .35, z]), P(S(.5, 8, 6), 0x4f8a3a, [x, .95, z]));
      for (let j = 0; j < 4; j++) p.push(P(S(.08, 6, 4), 0xd9343c, [x + Math.cos(j * 1.6 + i) * .4, .85 + (j % 2) * .2, z + Math.sin(j * 1.6 + i) * .4])); }
    p.push(P(B(.5, .3, .4), 0x9c6a3c, [1.4, .15, 1.4]));
    for (let j = 0; j < 5; j++) p.push(P(S(.08, 6, 4), 0xd9343c, [1.25 + (j % 3) * .12, .33, 1.35 + Math.floor(j / 3) * .12]));
    return M(p);
  },
  // v171: Sur Ustası: taş atölyesi, örülmekte olan burçlu duvar, vinç ve taş yığınları
  surlar(lv) {
    const T1 = 0xc9bfa8, T2 = 0xb5aa92, AH = 0x8a5a35, p = [P(B(3.0, .1, 2.7), 0xb9a884, [0, .05, 0])];
    // kemerli burçlu sur örneği
    p.push(P(B(.62, 1.75, .7), T1, [-1.12, .92, -.85]), P(B(.62, 1.45, .6), T2, [-.1, .78, -.85]), P(B(.5, .5, .6), T1, [-.6, 1.3, -.85]), P(B(.42, .8, .4), 0x3a322a, [-.6, .5, -.88])); p.push(P(T(.25, .07, 5, 10, Math.PI), T2, [-.6, .98, -.56]));
    for (const x of [-1.32, -.92]) p.push(P(B(.22, .26, .72), T1, [x, 1.92, -.85])); for (const x of [-.52, -.12]) p.push(P(B(.22, .22, .62), T2, [x, 1.64, -.85])); for (let i = 0; i < 6; i++) p.push(P(B(.24, .13, .03), i % 2 ? 0xd9d0bb : 0xa79c84, [-1.22 + (i % 2) * .26, .35 + Math.floor(i / 2) * .5, -.49]));
    p.push(P(B(.34, .3, .5), 0xdcd3bf, [.36, .25, -.85]), P(B(.3, .28, .5), T1, [.34, .54, -.85]));
    // atölye kulübesi
    p.push(P(B(1.15, .95, 1.05), 0xf0dcb4, [.9, .57, .1]), P(K(1.02, .62, 4), 0xd9762a, [.9, 1.35, .1], [0, Math.PI / 4, 0], [1, 1, .95]), P(B(.4, .62, .05), 0x6b4122, [.78, .42, .64]), P(B(.26, .26, .05), 0xffdf8f, [1.24, .66, .64]), P(B(.05, .95, .05), AH, [.34, .57, .63]), P(B(.05, .95, .05), AH, [1.46, .57, .63]), P(B(1.2, .06, .05), AH, [.9, 1.02, .64]), P(C(.09, .11, .5, 7), T2, [1.2, 1.5, -.15]));
    // vinç: kancada blok
    p.push(P(B(.12, 2.5, .12), AH, [-1.2, 1.3, .55]), P(B(1.35, .1, .1), AH, [-.68, 2.5, .55]), P(B(.08, .8, .08), AH, [-.95, 2.2, .55], [0, 0, -.8]), P(C(.02, .02, .85, 4), 0xe8dcc0, [-.12, 2.06, .55]), P(B(.36, .28, .3), 0xdcd3bf, [-.12, 1.5, .55]), P(C(.14, .14, .16, 10), 0x5f6570, [-1.2, .85, .66], [Math.PI / 2, 0, 0]));
    for (const [x, y, z, r] of [[-.75, .2, 1.05, 0], [-.4, .2, 1.05, .1], [-.05, .2, 1.05, 0], [-.58, .42, 1.05, .05], [-.22, .42, 1.05, 0], ...(lv > 1 ? [[-.4, .64, 1.05, .1]] : []), ...(lv > 2 ? [[.3, .2, 1.1, .2]] : [])]) p.push(P(B(.33, .21, .26), (x * 10 | 0) % 2 ? 0xdcd3bf : T1, [x, y, z], [0, r, 0]));
    p.push(P(B(.5, .16, .36), AH, [1.15, .2, 1.08]), P(B(.42, .06, .28), 0xe8e2d4, [1.15, .3, 1.08]), P(C(.02, .02, .4, 4), AH, [1.3, .45, 1.1], [0, 0, -.6]), ...flag(1.42, -.75, 1.5, 0xd9762a));
    return M(p);
  },
  talimhane(lv) {
    const p = [P(C(1.6, 1.6, .08, 20), 0xd8b98a, [0, .04, 0])];
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; p.push(P(B(.06, .5, .06), 0x7a4e2a, [Math.cos(a) * 1.6, .25, Math.sin(a) * 1.6])); }
    for (const x of [-.7, .7]) p.push(P(C(.05, .05, 1.1, 6), 0x7a4e2a, [x, .55, -.3]), P(C(.22, .22, .7, 8), 0xe3c47a, [x, 1.0, -.3]), P(S(.18, 8, 6), 0xe3c47a, [x, 1.45, -.3]), P(B(.6, .06, .06), 0x7a4e2a, [x, 1.1, -.3]));
    p.push(P(C(.3, .3, .05, 12), 0xffffff, [0, .9, .9], [Math.PI / 2, 0, 0]), P(C(.2, .2, .06, 12), 0xd9343c, [0, .9, .9], [Math.PI / 2, 0, 0]), P(C(.08, .08, .07, 12), 0xffffff, [0, .9, .9], [Math.PI / 2, 0, 0]), P(B(.06, .9, .06), 0x7a4e2a, [0, .45, .85]));
    p.push(...flag(-1.3, .8, 1.8, 0xd9343c));
    return M(p);
  },
  // v171: daha uzun gözcü kulesi: iki kat ayak, üstte korkuluklu kat ve çatı
  gozcu(lv) {
    const p = [], AH = 0x7a4e2a, H = 4.9; for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { p.push(P(C(.075, .1, H, 6), AH, [x * .58, H / 2, z * .58], [-z * .035, 0, x * .035]), P(C(.13, .16, .2, 7), 0x9a9088, [x * .68, .1, z * .68]), P(B(.07, 1.35, .07), 0x9c6a3c, [x * .58, H + .65, z * .58])); }
    for (const y of [1.55, 3.2]) for (const q of [0, Math.PI / 2]) for (const k of [-.6, .6]) p.push(P(B(1.3, .08, .07), 0x8a5a35, q ? [k, y, 0] : [0, y, k], [0, q, 0]));
    for (const [y, r] of [[.85, .85], [2.4, -.85], [4.0, .85]]) p.push(P(B(1.75, .06, .05), 0x9c6a3c, [0, y, -.62], [0, 0, r]), P(B(.05, .06, 1.75), 0x9c6a3c, [-.62, y, 0], [r, 0, 0]));
    p.push(P(B(1.6, .12, 1.6), 0x9c6a3c, [0, H, 0])); for (const k of [-1, 1]) p.push(P(B(1.6, .32, .06), 0x8a5a35, [0, H + .25, k * .74]), P(B(.06, .32, 1.6), 0x8a5a35, [k * .74, H + .25, 0]));
    p.push(P(K(1.32, .8, 4), 0x4f7f3a, [0, H + 1.72, 0], [0, Math.PI / 4, 0]), P(C(.03, .03, .9, 4), AH, [0, H + 2.4, 0]), P(B(.44, .26, .02), 0xd9343c, [.22, H + 2.65, 0]));
    for (const x of [-.2, .2]) p.push(P(B(.05, H, .05), 0x6e4325, [x, H / 2, .78], [-.03, 0, 0])); for (let i = 0; i < 12; i++) p.push(P(B(.42, .045, .06), 0xb58050, [0, .35 + i * .39, .84 - i * .012]));
    p.push(P(C(.2, .22, .12, 10), 0x9a9088, [.95, .06, .5]), P(C(.04, .04, .5, 5), AH, [.95, .3, .5]), P(S(.12, 7, 5), 0xff8a2c, [.95, .62, .5])); return M(p);
  },
  // v186: İleri Karakol: kütük duvar, kule, çadır (asıl görünüşü karakol.glb)
  karakol(lv) {
    const p = [P(C(1.7, 1.72, .1, 24), 0xb08a5a, [0, .05, 0])]; for (let i = 0; i < 44; i++) { const a = .36 + i / 43 * (Math.PI * 2 - .72), z = Math.cos(a) * 1.6; p.push(P(C(.06, .1, z > .5 ? .5 : .75, 6), 0x7a4e2a, [Math.sin(a) * 1.6, z > .5 ? .25 : .38, z])); }
    for (const [x, z] of [[-1.1, -1], [-.3, -1], [-1.1, -.2], [-.3, -.2]]) p.push(P(C(.06, .08, 2.9, 6), 0x7a4e2a, [x, 1.45, z])); p.push(P(B(1.1, .1, 1.1), 0x9c6a3c, [-.7, 1.95, -.6]), P(K(.8, .8, 6), 0xd9343c, [-.7, 3.3, -.6]), P(C(.62, .62, .6, 12), 0xf4e4c0, [.66, .4, -.5]), P(K(.72, .75, 12), 0xd9343c, [.66, 1.05, -.5]));
    for (const x of [-.46, .46]) p.push(P(C(.1, .11, 1.4, 7), 0x7a4e2a, [x, .7, 1.6])); p.push(P(B(1.1, .26, .08), 0xd6a35f, [0, 1.18, 1.62])); return M(p);
  },
  kusatma(lv) {
    const p = [P(B(2.6, .14, 2), 0x8a6a48, [0, .07, 0]), P(B(2.4, .08, 1.8), 0x6e4325, [0, 1.8, 0]), ...roof(2.8, 2.2, .6, 0x4a4a52, 1.8, false)];
    for (const [x, z] of [[-1.1, -.8], [1.1, -.8], [-1.1, .8], [1.1, .8]]) p.push(P(C(.08, .09, 1.7, 6), 0x7a4e2a, [x, .9, z]));
    p.push(P(B(1.2, .14, .5), 0x8a5a35, [0, .35, 0]));
    for (const x of [-.5, .5]) for (const z of [-.3, .3]) p.push(P(C(.2, .2, .08, 10), 0x5a3a20, [x, .2, z], [0, 0, Math.PI / 2]));
    p.push(P(B(.12, 1.3, .12), 0x8a5a35, [-.2, .9, 0], [0, 0, -.6]), P(C(.2, .14, .15, 8), 0x6e4325, [-.6, 1.45, 0]), P(S(.17, 8, 6), 0xe8c79a, [-.6, 1.6, 0]));
    p.push(P(C(.2, .2, 1.2, 8), 0x8a5a35, [1.6, .25, .9], [0, 0, Math.PI / 2]), P(S(.22, 8, 6), 0x9298a2, [2.2, .25, .9]));
    return M(p);
  },
  vergid(lv) {
    const p = [P(B(2.2, .2, 1.8), 0xb0aaa0, [0, .1, 0]), P(B(1.9, 1.3, 1.4), 0xf1e6d0, [0, .85, -.1]), P(K(1.5, .6, 4), 0x3b6fd0, [0, 1.8, -.1], [0, Math.PI / 4, 0], [1, 1, .75])];
    for (const x of [-.6, -.2, .2, .6]) p.push(P(C(.07, .07, 1.2, 8), 0xffffff, [x, .8, .7]));
    p.push(P(B(1.8, .12, .25), 0xe8dcc6, [0, 1.46, .7]), P(B(.45, .75, .05), 0x6e4325, [0, .55, .61]));
    p.push(P(C(.22, .22, .05, 16), COL.gold, [0, 1.3, .85], [Math.PI / 2, 0, 0]), P(B(.1, .14, .02), 0x6e4325, [0, 1.3, .88]));
    for (let i = 0; i < 3; i++) p.push(P(B(.3, .06, .4), 0xf6f1e6, [1.3, .25 + i * .07, .7], [0, i * .3, 0]));
    p.push(...barrel(-1.3, .8, 0xc9922a));
    return M(p);
  },
  hamam(lv) {
    const p = [P(B(2.2, .2, 2.0), 0xc9c2b4, [0, .1, 0]), P(B(1.9, 1.1, 1.7), 0xf1ece0, [0, .75, 0]), P(new THREE.SphereGeometry(.85, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0xe6e1d8, [0, 1.3, 0])];
    for (const [x, z] of [[-.7, -.6], [.7, -.6], [-.7, .6], [.7, .6]]) p.push(P(new THREE.SphereGeometry(.3, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0xe6e1d8, [x, 1.3, z]));
    p.push(P(S(.1, 8, 6), COL.gold, [0, 2.2, 0]), P(B(.5, .75, .05), 0x6e4325, [0, .55, .86]));
    for (let i = 0; i < 3; i++) p.push(P(S(.18, 8, 6), 0xffffff, [-.3 + i * .3, 2.1 + i * .25, .2], [0, 0, 0], [1, .7, 1]));
    p.push(P(C(.4, .45, .2, 14), 0xc9c2b4, [1.4, .1, 1.1]), P(C(.36, .36, .03, 14), 0x7cc8f0, [1.4, .21, 1.1]));
    return M(p);
  },
  // v168: avlulu han. Eskisinin üç katı yer kaplar; seviye arttıkça kubbe altınlaşır, sancaklar ve ikinci kat gelir
  kervansaray(lv) {
    const D = 0xe9cf9e, D2 = 0xd2b07a, KIR = 0xb8432f, CIN = 0x2f7f93, KAP = 0x5b3517, ALT = lv >= 10 ? COL.gold : CIN, p = [P(B(4.9, .16, 4.9), 0xb9a884, [0, .08, 0]), P(B(3.1, .04, 2.9), 0xd9c7a0, [0, .18, .1])], kub = (r) => new THREE.SphereGeometry(r, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    // üç kanat: arka iki katlı, yanlar tek kat; avluya bakan kemerler
    p.push(P(B(4.4, 1.9, .95), D, [0, 1.1, -1.85]), P(B(.95, 1.25, 3.4), D, [-1.95, .78, .1]), P(B(.95, 1.25, 3.4), D, [1.95, .78, .1]), P(B(4.55, .12, 1.1), D2, [0, 2.1, -1.85]), P(B(1.1, .12, 3.5), D2, [-1.95, 1.45, .1]), P(B(1.1, .12, 3.5), D2, [1.95, 1.45, .1]));
    for (let i = -3; i <= 3; i++) p.push(P(B(.3, .2, .16), D, [i * .66, 2.25, -1.38]), P(B(.3, .2, .16), D, [i * .66, 2.25, -2.32])); for (let i = 0; i < 5; i++) for (const x of [-2.42, 2.42]) p.push(P(B(.16, .18, .3), D, [x, 1.58, -1.2 + i * .68]));
    for (const x of [-1.05, 0, 1.05]) p.push(P(B(.6, .72, .06), 0x7c5228, [x, .56, -1.36]), P(T(.3, .06, 6, 12, Math.PI), D2, [x, .92, -1.35]), P(C(.3, .3, .06, 14, false, 0, Math.PI), 0x7c5228, [x, .92, -1.36], [Math.PI / 2, Math.PI / 2, 0]), P(B(.3, .36, .06), 0x35506e, [x, 1.62, -1.36]), P(B(.4, .06, .1), D2, [x, 1.4, -1.34]));
    for (const z of [-.75, .15, 1.05]) for (const k of [-1, 1]) p.push(P(B(.06, .66, .5), 0x7c5228, [k * 1.46, .52, z]), P(T(.26, .05, 6, 10, Math.PI), D2, [k * 1.45, .85, z], [0, Math.PI / 2, 0]), P(B(.06, .3, .28), 0x35506e, [k * 2.44, .95, z]));
    // taç kapı
    p.push(P(B(1.1, 1.2, .55), D, [-1.65, .76, 2.05]), P(B(1.1, 1.2, .55), D, [1.65, .76, 2.05]), P(B(.42, 2.1, .75), D2, [-.78, 1.2, 2.1]), P(B(.42, 2.1, .75), D2, [.78, 1.2, 2.1]), P(B(1.98, .55, .75), D, [0, 2.05, 2.1]), P(B(2.15, .12, .9), D2, [0, 2.38, 2.1]), P(T(.57, .1, 8, 16, Math.PI), CIN, [0, 1.2, 2.45]), P(B(.52, 1.25, .06), KAP, [-.52, .78, 2.3], [0, .9, 0]), P(B(.52, 1.25, .06), KAP, [.52, .78, 2.3], [0, -.9, 0]), P(kub(.42), ALT, [0, 2.42, 2.1]), P(S(.07, 8, 6), COL.gold, [0, 2.9, 2.1]));
    for (const x of [-.7, .7]) p.push(P(S(.09, 8, 6), 0xffd873, [x, 1.75, 2.52]), P(B(.05, .12, .05), KAP, [x, 1.87, 2.5]));
    // köşe kuleleri
    for (const [x, z, h] of [[-2.1, -2.05, 2.7], [2.1, -2.05, 2.7], [-2.15, 2.05, 1.85], [2.15, 2.05, 1.85]]) p.push(P(C(.46, .52, h, 12), D, [x, h / 2, z]), P(C(.54, .54, .12, 12), D2, [x, h, z]), P(kub(.46), z < 0 ? ALT : KIR, [x, h + .05, z]), P(S(.06, 6, 5), COL.gold, [x, h + .55, z]), P(B(.12, .3, .05), 0x35506e, [x, h * .68, z + .5]));
    // avlu: şadırvan, develer, halı tezgahı, çuvallar, palmiye
    p.push(P(C(.42, .46, .2, 12), 0xd9d2c4, [-.45, .28, .25]), P(C(.36, .36, .03, 12), 0x6fc4ee, [-.45, .39, .25]), P(C(.06, .08, .4, 8), 0xd9d2c4, [-.45, .55, .25]), P(S(.1, 8, 6), 0x9fdcf7, [-.45, .78, .25]));
    const deve = (x, z, a, renk) => { const c = Math.cos(a), s = Math.sin(a), q = (dx, dy, dz) => [x + dx * c + dz * s, .2 + dy, z - dx * s + dz * c]; p.push(P(S(.26, 9, 7), 0xcfa26a, q(0, .48, 0), [0, a, 0], [1.45, .85, .8]), P(S(.14, 8, 6), 0xb98a55, q(.02, .72, 0)), P(C(.055, .08, .42, 7), 0xcfa26a, q(.4, .66, 0), [0, a, -.5]), P(S(.1, 8, 6), 0xcfa26a, q(.53, .88, 0), [0, a, 0], [1.45, .9, .9]), P(B(.34, .06, .46), renk, q(-.02, .68, 0), [0, a, 0])); for (const dx of [-.22, .22]) for (const dz of [-.11, .11]) p.push(P(C(.035, .03, .42, 5), 0xb98a55, q(dx, .2, dz))); };
    deve(.55, .75, -.7, 0xc93a3a); if (lv >= 4) deve(.75, -.45, 2.5, 0x3b6fd0);
    p.push(P(B(.75, .05, .5), 0xc93a3a, [-.85, 1.0, 1.15], [.25, 0, 0]), P(B(.75, .052, .16), 0xf6e7c4, [-.85, 1.005, 1.15], [.25, 0, 0]), P(C(.03, .03, .8, 5), KAP, [-1.18, .6, 1.35]), P(C(.03, .03, .8, 5), KAP, [-.52, .6, 1.35]), P(B(.6, .3, .28), 0x9a6b3a, [-.85, .34, 1.1])); p.push(...sack(1.05, .25, 0xd9b36a), ...sack(1.12, 0, 0xe3cf9e));
    p.push(P(C(.06, .09, 1.5, 7), 0x8a6238, [-1.05, .95, -.75], [0, 0, .08])); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; p.push(P(S(.3, 6, 4), 0x4a9a3a, [-1.1 + Math.cos(a) * .28, 1.68, -.75 + Math.sin(a) * .28], [0, -a, -.35], [1.2, .16, .42])); }
    if (lv >= 7) for (const x of [-1.5, 1.5]) p.push(P(C(.03, .03, 1.1, 5), KAP, [x, 2.65, -1.85]), P(B(.42, .26, .03), KIR, [x + .23, 3.02, -1.85]));
    return M(p);
  },
  terzi(lv) {
    const p = house(1.6, 1.3, 1.1, 0xf6d6e8, 0xa46ad6, { base: 0x9a7652 });
    p.push(P(B(1.6, .05, .5), 0xff7fb0, [0, 1.25, .85], [.4, 0, 0]));
    p.push(P(C(.04, .04, .8, 6), 0x7a4e2a, [1.3, .4, .9]), P(C(.2, .14, .5, 10), 0x3b6fd0, [1.3, .95, .9]), P(S(.1, 8, 6), 0xe8c79a, [1.3, 1.25, .9]));
    for (let i = 0; i < 3; i++) p.push(P(C(.12, .12, .25, 10), [0xd9343c, 0xf3c33a, 0x3f8a3a][i], [-1.3 + i * .28, .12, .95], [0, 0, Math.PI / 2]));
    return M(p);
  },
  postane(lv) {
    const p = house(1.5, 1.2, 1.0, 0xfff1c8, 0xf2a21e, { base: 0x9a7652 });
    p.push(P(B(.5, .3, .05), 0xffffff, [0, 1.3, .66]), P(B(.4, .02, .06), 0xd9343c, [0, 1.3, .69], [0, 0, .5]), P(B(.4, .02, .06), 0xd9343c, [0, 1.3, .69], [0, 0, -.5]));
    p.push(P(C(.18, .18, .7, 10), 0xd9343c, [1.2, .35, .9]), P(S(.18, 10, 6), 0xd9343c, [1.2, .7, .9]), P(B(.2, .03, .05), 0x2a1a14, [1.2, .6, 1.07]));
    p.push(...crate(-1.2, .9, .35), ...crate(-1.2, .9, .3, .35));
    return M(p);
  },
};
export const BUILD_SIZE = BOY; // yer ölçüleri taşıma kurallarıyla ortak
export const BUILD_ROT = { balikci: Math.PI, tarla: 0, ahir: 0 };

// 2.5D: Flow'dan çizilmiş bina görselleri (seviye kademesine göre). Olmayan binalar 3D modelle kalır.
// w: görselin dünya genişliği, front: binanın ortasından kameraya doğru pano uzaklığı
export const SPRITES = {
  // kedievi: { imgs: ['img/b3-kedievi-1.png'], w: 3.4, front: 1.0 }, // şimdilik kapalı (eski 3D model)
};
const SPR_TEX = {};
const CAM_ELEV = Math.atan2(1.72, Math.SQRT2); // oyun kamerasının yükseklik açısı
export function spriteMesh(t, lv) {
  const S = SPRITES[t]; if (!S) return null;
  const src = S.imgs[Math.min(S.imgs.length - 1, Math.floor((Math.max(1, lv) - 1) / 10))];
  let tex = SPR_TEX[src];
  if (!tex) { tex = SPR_TEX[src] = new THREE.TextureLoader().load(src, (tx) => { tx.userData.ready = true; for (const f of tx.userData.cb || []) f(); }); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; }
  const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: .5, transparent: false });
  const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, .5, 0); // alt kenar yerde
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.userData.sprite = S;
  const fit = () => { const im = tex.image; if (!im?.width) return; m.scale.set(S.w, S.w * im.height / im.width / Math.cos(CAM_ELEV), 1); };
  if (tex.image?.width) fit(); else (tex.userData.cb ??= []).push(fit);
  // kameraya (yatayda) dön: kamera (1, ., 1) yönünde
  m.rotation.y = Math.PI / 4; m.position.set(S.front * Math.SQRT1_2, 0, S.front * Math.SQRT1_2);
  const g = new THREE.Group(); g.add(m); return g;
}
// v146: Oyun Evi: çizgili panayır çadırı, çatısında dev yumak, önünde balık havuzu ve aşçı tezgâhı
export function oyunEviMesh() {
  const p = [P(C(1.75, 1.85, .2, 20), 0xd8c8a8, [0, .1, 0])], N = 12, R = 1.3, H = 1.25;
  for (let i = 0; i < N; i++) { // çizgili duvar ve külah: dilimler sırayla kırmızı ve krem
    const a = i / N * Math.PI * 2, d = Math.PI * 2 / N, c = i % 2 ? 0xfff3dc : 0xe0402f;
    p.push(P(new THREE.CylinderGeometry(R, R, H, 2, 1, true, a, d), c, [0, .2 + H / 2, 0]), P(new THREE.CylinderGeometry(.14, R + .3, 1.15, 2, 1, true, a, d), c, [0, .2 + H + .55, 0]), P(S(.1, 6, 4), i % 2 ? COL.gold : 0x2f93a6, [Math.sin(a + d / 2) * (R + .28), .2 + H, Math.cos(a + d / 2) * (R + .28)]));
  }
  // kapı: perdeli kemer
  p.push(P(B(.9, 1.0, .1), 0x4a2a5a, [0, .7, R - .02]), P(C(.45, .45, .1, 14, 1, false, 0, Math.PI), 0x4a2a5a, [0, 1.2, R - .02], [Math.PI / 2, 0, Math.PI / 2]), P(T(.47, .06, 5, 10, Math.PI), COL.gold, [0, 1.2, R + .04]));
  for (const x of [-.47, .47]) p.push(P(B(.1, 1.0, .12), COL.gold, [x, .7, R + .03]), P(K(.2, .9, 6), 0xf2b52e, [x * .72, .68, R + .06]));
  // tepede yumak
  p.push(P(S(.36, 12, 9), 0xff6fae, [0, 2.85, 0])); for (const r of [[.4, 0, 0], [1.2, .5, 0], [.2, 0, 1.1]]) p.push(P(T(.35, .035, 4, 14), 0xd8427f, [0, 2.85, 0], r));
  for (const sx of [-1, 1]) p.push(P(K(.12, .24, 4), 0xff6fae, [sx * .2, 3.2, 0], [0, Math.PI / 4, sx * -.3]));
  // solda balık havuzu, sağda aşçı tezgâhı
  p.push(P(C(.48, .52, .28, 14), 0x8a5a35, [-1.35, .24, 1.0]), P(C(.42, .42, .03, 14), 0x4fb8e8, [-1.35, .39, 1.0]), P(S(.1, 8, 6), 0xff9a2e, [-1.28, .44, 1.05], [0, 0, 0], [1.6, .7, .7]), P(C(.02, .02, 1.1, 5), 0x7a4e2a, [-1.65, .8, 1.0], [0, 0, -.45]));
  p.push(P(B(.8, .5, .45), 0xb9793f, [1.35, .4, 1.05]), P(B(.9, .07, .55), 0xf2e2c2, [1.35, .68, 1.05]), P(C(.17, .13, .16, 12), 0x3a3f4a, [1.2, .8, 1.05]), P(S(.12, 8, 6), 0xff7a3a, [1.2, .88, 1.05], [0, 0, 0], [1, .6, 1]), P(C(.11, .11, .14, 10), 0xffffff, [1.55, .78, 1.05]), P(S(.15, 10, 8), 0xffffff, [1.55, .92, 1.05]));
  // gölgeyi ayrıntılı model değil, aynı biçimde sade bir gövde düşürür
  const m = M(p), g = new THREE.Mesh(merge([P(C(1.3, 1.3, 1.25, 10), 0xffffff, [0, .82, 0]), P(K(1.6, 1.2, 10), 0xffffff, [0, 2.0, 0]), P(S(.36, 6, 5), 0xffffff, [0, 2.85, 0])]), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  m.castShadow = false; g.castShadow = true; const G = new THREE.Group(); G.add(m, g); return G;
}
// kurulmadan önce: çitle çevrili boş arsa ve levha
export function oyunArsaMesh() {
  const p = [P(C(2.0, 2.0, .04, 24), 0xcdb083, [0, .02, 0])];
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + .3; p.push(P(B(.12, .5, .12), 0x9a6236, [Math.sin(a) * 1.95, .25, Math.cos(a) * 1.95]), P(S(.08, 6, 4), i % 2 ? 0xe0402f : COL.gold, [Math.sin(a) * 1.95, .54, Math.cos(a) * 1.95])); }
  p.push(P(B(.12, 1.1, .12), 0x7a4e2a, [0, .55, 0]), P(B(1.1, .6, .1), 0xf2e2c2, [0, 1.05, .06]), P(S(.17, 12, 8), 0xff6fae, [-.25, 1.05, .13], [0, 0, 0], [1, 1, .4]), P(B(.36, .1, .06), 0xe0402f, [.25, 1.05, .13]), P(B(.1, .36, .06), 0xe0402f, [.25, 1.05, .13]));
  return M(p);
}
// v173: Akvaryum: üstü açık büyük cam havuz, arkasında incili dev istiridye. İçindeki balıklar g.userData.balik ile döner
export function akvaryumMesh() {
  const N = 8, R = 1.42, y0 = .5, H = 1.0, p = [P(C(1.86, 1.96, .2, 20), 0xd8c8a8, [0, .1, 0]), P(C(1.56, 1.66, .32, 18), 0x5f7f96, [0, .34, 0]), P(T(1.5, .06, 6, 24), COL.gold, [0, y0, 0], [Math.PI / 2, 0, 0]), P(C(R - .04, R - .04, .1, 18), 0xf0d898, [0, y0 + .06, 0]), P(T(R, .075, 7, 26), COL.gold, [0, y0 + H, 0], [Math.PI / 2, 0, 0])];
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2 + .39; p.push(P(C(.045, .045, H, 6), COL.gold, [Math.sin(a) * R, y0 + H / 2, Math.cos(a) * R])); }
  for (const [x, z, h, c] of [[-1.0, .1, .7, 0x4fae3a], [-.85, -.4, .85, 0x7ccc48], [1.0, .05, .75, 0x4fae3a], [.85, -.5, .9, 0x7ccc48], [-.95, .5, .5, 0x3f9a4a], [1.0, .45, .55, 0x3f9a4a]]) for (const d of [-.09, .09]) p.push(P(K(.09, h, 5), c, [x + d, y0 + .1 + h / 2, z + d], [.1, 0, d * 2]));
  p.push(P(S(.16, 8, 6), 0xff6f5e, [.6, y0 + .18, .85]), P(K(.12, .36, 6), 0xff8f7e, [.75, y0 + .26, .72]), P(S(.13, 7, 5), 0x8f9aa6, [-.55, y0 + .16, .95], [0, 0, 0], [1.4, .8, 1]));
  // arkada dik duran istiridye: yelpaze dilimleri ve kenar boncukları
  const sy = y0 + H - .02, sz = -1.42; for (let i = 0; i < 9; i++) { const a = (i - 4) * .33, l = 1.25 - Math.abs(i - 4) * .05; p.push(P(K(.2, l, 6), i % 2 ? 0xffc9d6 : 0xff9fb6, [Math.sin(a) * l * .5, sy + Math.cos(a) * l * .5, sz], [0, 0, Math.PI - a], [1, 1, .55]), P(S(.19, 8, 6), i % 2 ? 0xffd9e2 : 0xffb3c4, [Math.sin(a) * l, sy + Math.cos(a) * l, sz], [0, 0, 0], [1, 1, .6])); }
  p.push(P(S(.27, 14, 10), 0xfffafc, [0, sy + .34, sz + .2]), P(B(1.1, .16, .34), COL.gold, [0, sy - .02, sz + .02]), P(B(.9, 1.3, .22), 0x5f7f96, [0, .75, sz - .06]));
  // yanda motor, hortum ve yem fıçısı
  p.push(P(B(.4, .6, .34), 0x2f3b4a, [1.7, .5, .6]), P(B(.3, .18, .04), 0x5fd0e0, [1.7, .6, .79]), P(T(.34, .05, 5, 10, Math.PI), 0xdff6fc, [1.42, .98, .52]), P(C(.26, .22, .46, 10), 0x9a6236, [-1.68, .42, .8]), P(S(.22, 8, 5), 0xff9a4a, [-1.68, .64, .8], [0, 0, 0], [1, .4, 1]));
  const G = new THREE.Group(), m = M(p); m.castShadow = false; G.add(m);
  const su = new THREE.Mesh(new THREE.CylinderGeometry(R - .03, R - .03, H - .14, 22, 1, false), new THREE.MeshLambertMaterial({ color: 0x2fb4e6, emissive: 0x0a5a90, transparent: true, opacity: .5, depthWrite: false })); su.position.y = y0 + (H - .14) / 2 + .02; su.renderOrder = 3; G.add(su);
  const b = grp(0, y0 + .62, .05), bp = []; for (const [a, y, c, k, r] of [[0, .12, 0xff7a10, 1.35, .82], [2.1, -.12, 0x2f5fe8, 1.15, .75], [4.1, .16, 0xffd02a, 1.2, .85], [5.3, -.05, 0xff4f7a, .9, .45]]) { const x = Math.cos(a) * r, z = Math.sin(a) * r, d = -a; bp.push(P(S(.15 * k, 9, 7), c, [x, y, z], [0, d, 0], [.6, .85, 1.5]), P(K(.15 * k, .24 * k, 4), c, [x - Math.sin(d) * .27 * k, y, z - Math.cos(d) * .27 * k], [Math.PI / 2, 0, -d], [1, 1, .5]), P(S(.045 * k, 6, 4), 0x1a1a24, [x + Math.sin(d) * .15 * k + Math.cos(d) * .07 * k, y + .05 * k, z + Math.cos(d) * .15 * k - Math.sin(d) * .07 * k])); } b.add(mesh(merge(bp), MAT)); G.add(b); G.userData.balik = b;
  const g = new THREE.Mesh(merge([P(C(1.5, 1.6, 1.4, 12), 0xffffff, [0, .7, 0]), P(C(1.2, 1.2, .2, 10), 0xffffff, [0, 1.7, -1.45], [Math.PI / 2, 0, 0])]), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); g.castShadow = true; G.add(g); return G;
}
export function akvArsaMesh() {
  const p = [P(C(2.0, 2.0, .04, 24), 0xcdb083, [0, .02, 0])]; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + .3; p.push(P(B(.12, .5, .12), 0x9a6236, [Math.sin(a) * 1.95, .25, Math.cos(a) * 1.95]), P(S(.08, 6, 4), i % 2 ? 0x2f9fb4 : COL.gold, [Math.sin(a) * 1.95, .54, Math.cos(a) * 1.95])); }
  p.push(P(B(.12, 1.1, .12), 0x7a4e2a, [0, .55, 0]), P(B(1.1, .6, .1), 0xdff4fb, [0, 1.05, .06]), P(S(.17, 10, 8), 0xff8a1e, [-.05, 1.05, .13], [0, 0, 0], [1.4, .9, .4]), P(K(.14, .22, 4), 0xff8a1e, [.28, 1.05, .13], [0, 0, Math.PI / 2], [1, 1, .4])); return M(p);
}
const TAMLV = new Set(['akademi', 'kervansaray']); // süsleri gerçek seviyeye göre artanlar
export function buildingMesh(t, lv, castle = 1) {
  if (t === 'kedievi') { const m = BUILD.kedievi(lv); m.scale.setScalar(.8); const g = new THREE.Group(); g.add(m); return g; } if (t === 'depo') return BUILD.depo(lv, castle >= 4);
  const m = MERKEZ_BINA[t] ? M(MERKEZ_BINA[t](Math.max(1, Math.min(lv, 3)))) : BUILD[t](Math.max(1, TAMLV.has(t) ? lv : Math.min(lv, 3))), r = lv < 8 ? 0 : lv < 15 ? 1 : lv < 28 ? 2 : 3; if (MERKEZ_OLCEK[t]) { const g = new THREE.Group(); m.scale.setScalar(MERKEZ_OLCEK[t]); g.add(m); if (r) g.add(rutbe(t, r)); return g; } if (r && !ALAN.has(t)) m.add(rutbe(t, r)); return m;
}
// v143: bina yükseldikçe önüne rütbe süsü: 8+ mavi bayrak ve çiçek, 15+ mor bayrak ve fener, 28+ altın
const ALAN = new Set(['tarla', 'balikci', 'liman', 'gozlem', 'kule', 'bag', 'cay', 'meyve']);
function rutbe(t, r) {
  const s = BUILD_SIZE[t] || 1.2, c = [0, 0x2f7fe0, 0x8a3fc8, 0xf2b52e][r], p = [];
  for (const sx of [-1, 1]) {
    p.push(P(C(.035, .045, 1.5, 6), r === 3 ? COL.gold : 0x7a4e2a, [sx * s * .95, .75, s * .95]), P(B(.3, .52, .03), c, [sx * s * .95 + .18, 1.2, s * .95]), P(K(.15, .14, 4), c, [sx * s * .95 + .18, .88, s * .95], [Math.PI, Math.PI / 4, 0], [1, 1, .15]), P(S(.07, 8, 6), COL.gold, [sx * s * .95, 1.54, s * .95]));
    p.push(P(B(.5, .16, .22), 0x9a6236, [sx * s * .55, .08, s * 1.02])); for (let i = 0; i < 3; i++) p.push(P(S(.08, 6, 4), [0xff6f9f, 0xffd84a, 0xffffff][i], [sx * s * .55 - .16 + i * .16, .22, s * 1.02]));
    if (r >= 2) p.push(P(B(.16, .22, .16), 0xffe08a, [sx * s * .95, .55, s * .95 + .12]), P(K(.14, .12, 4), 0x5a3a20, [sx * s * .95, .72, s * .95 + .12], [0, Math.PI / 4, 0]));
  }
  if (r >= 3) p.push(P(B(s * 1.9, .05, .08), COL.gold, [0, .03, s * 1.18]));
  const m = M(p); m.userData.b3 = 'rutbe'; m.userData.b3yer = [['sancak' + r, -s * .95, s * .95], ['sancak' + r, s * .95, s * .95], ['saksi', -s * .55, s * 1.02], ['saksi', s * .55, s * 1.02]]; return isaret(m, 'rutbe');
}
export const depoKutu = (castle) => castle >= 4 ? [4.1, 1.55] : null; // yarı genişlik, yarı derinlik

// inşaat iskelesi (ilerleme ile yükselir)
export function scaffold(size = 1.2) {
  const s = size, p = [];
  for (const [x, z] of [[-s, -s], [s, -s], [-s, s], [s, s]]) p.push(P(B(.1, 1.8, .1), 0xd6a35f, [x, .9, z]));
  for (const y of [.6, 1.3]) for (const [a, b] of [[[0, -s], [2 * s, .08]], [[0, s], [2 * s, .08]], [[-s, 0], [.08, 2 * s]], [[s, 0], [.08, 2 * s]]]) p.push(P(B(b[0] + .1, .07, b[1] + .1), 0xb98a55, [a[0], y, a[1]]));
  p.push(P(B(s * 2 - .2, .06, .5), 0xc99a5e, [0, 1.3, s - .2]));
  p.push(P(B(s * 1.6, .12, s * 1.6), 0xb5a58c, [0, .06, 0]));
  p.push(...crate(s + .4, s - .2, .35), P(C(.05, .05, .4, 6), 0x7a4e2a, [-s - .3, .2, s], [0, 0, .4]));
  { const m = M(p); m.userData.b3o = size / 1.2; return isaret(m, 'iskele'); }
}

// v143: 3. seviyeden sonra kale çağın renklerini giyer: dört köşe kuleli, sıcak taşlı, ışıklı pencereli; seviye arttıkça kat ve kule eklenir
function kaleCag(level, Q) {
  const W = Q.w[0], W2 = Q.w[1], T0 = Q.t, R0 = Q.r, G = COL.gold, kat = level < 6 ? 0 : level < 10 ? 1 : level < 15 ? 2 : 3, H = 1.75 + kat * .22, p = [];
  const isik = (x, y, z, ry, w = .17, h = .34) => p.push(P(B(w + .09, h + .09, .05), T0, [x, y, z], [0, ry, 0]), P(B(w, h, .07), 0xffdf7a, [x, y, z], [0, ry, 0]));
  const kule = (x, z, r, h, k = 1) => { p.push(P(C(r, r * 1.12, h, 14), W, [x, h / 2, z]), P(C(r * 1.2, r * 1.05, .16, 14), T0, [x, h + .06, z]), P(K(r * 1.38, 1.0 * k, 14), R0, [x, h + .14 + .5 * k, z]), P(T(r * 1.3, .035, 5, 18), G, [x, h + .16, z], [Math.PI / 2, 0, 0]), P(S(.08, 8, 6), G, [x, h + .2 + 1.0 * k, z]));
    for (let i = 0; i < 3; i++) p.push(P(C(r * 1.09, r * 1.11, .05, 14), T0, [x, h * (.25 + i * .25), z])); const a = Math.atan2(x, z); isik(x + Math.sin(a) * r * 1.02, h * .66, z + Math.cos(a) * r * 1.02, a, .13, .28); };
  p.push(P(C(1.75, 1.85, .22, 8), T0, [0, .11, 0]), P(C(1.6, 1.7, .1, 8), W2, [0, .27, 0]));
  p.push(P(B(2.1, H, 2.1), W, [0, .3 + H / 2, 0])); // ana gövde
  for (let y = .62; y < H; y += .42) p.push(P(B(2.13, .045, 2.13), T0, [0, y, 0]));
  for (let i = 0; i < 5; i++) for (const [ax, sg] of [['x', 1], ['x', -1], ['z', 1], ['z', -1]]) { const u = -.84 + i * .42; p.push(P(B(ax === 'x' ? .24 : .2, .24, ax === 'x' ? .2 : .24), W2, ax === 'x' ? [u, H + .42, sg * .98] : [sg * .98, H + .42, u])); }
  for (const [x, z] of [[1.08, 1.08], [-1.08, 1.08], [1.08, -1.08], [-1.08, -1.08]]) kule(x, z, .36, H + .55 + (z < 0 ? .3 : 0));
  // orta kule: çağ ilerledikçe yükselir
  const h2 = H + .95 + kat * .3; p.push(P(C(.72, .8, h2 - H + .4, 16), W2, [0, H + (h2 - H) / 2 + .1, 0]), P(C(.86, .76, .16, 16), T0, [0, h2 + .3, 0]), P(K(1.0, 1.25 + kat * .12, 16), R0, [0, h2 + 1.0 + kat * .06, 0]), P(T(.93, .05, 6, 22), G, [0, h2 + .4, 0], [Math.PI / 2, 0, 0]));
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; isik(Math.sin(a) * .77, H + .72, Math.cos(a) * .77, a, .14, .3); }
  const tepe = h2 + 1.65 + kat * .12; p.push(P(S(.12, 10, 8), G, [0, tepe, 0]), P(C(.028, .028, .8, 6), 0x7a4e2a, [0, tepe + .4, 0]), P(B(.58, .34, .02), Q.f, [.3, tepe + .62, 0]), P(S(.05, 6, 4), G, [0, tepe + .82, 0]));
  // kapı: kemer, demir kuşak, pati arması, merdiven
  p.push(P(B(.98, 1.2, .12), T0, [0, .86, 1.07]), P(C(.49, .49, .12, 16, 1, false, 0, Math.PI), T0, [0, 1.46, 1.07], [Math.PI / 2, 0, Math.PI / 2]), P(B(.78, 1.08, .14), Q.d, [0, .84, 1.09]), P(C(.39, .39, .14, 16, 1, false, 0, Math.PI), Q.d, [0, 1.38, 1.09], [Math.PI / 2, 0, Math.PI / 2]), P(B(.8, .07, .16), Q.b, [0, .62, 1.1]), P(B(.8, .07, .16), Q.b, [0, 1.14, 1.1]), P(S(.05, 6, 4), G, [.14, .88, 1.18]));
  for (let i = 0; i < 3; i++) p.push(P(B(1.2 - i * .1, .1, .22), W2, [0, .28 - i * .1, 1.28 + i * .2]));
  p.push(P(C(.25, .25, .05, 18), G, [0, 1.98, 1.09], [Math.PI / 2, 0, 0]), P(S(.09, 8, 6), 0x8a3a14, [0, 1.95, 1.13], [0, 0, 0], [1.2, .9, .4])); for (const [x, y] of [[-.1, 2.05], [0, 2.09], [.1, 2.05]]) p.push(P(S(.04, 6, 4), 0x8a3a14, [x, y, 1.13], [0, 0, 0], [1, 1, .4]));
  // sancaklar
  for (const [x, z, ry] of [[.68, 1.09, 0], [-.68, 1.09, 0], [1.09, .5, Math.PI / 2], [1.09, -.4, Math.PI / 2]]) p.push(P(B(.32, .82, .03), R0, [x, H - .28, z], [0, ry, 0]), P(K(.165, .16, 4), R0, [x, H - .76, z], [Math.PI, Math.PI / 4 + ry, 0], ry ? [.12, 1, 1] : [1, 1, .12]), P(B(.38, .05, .06), G, [x, H + .14, z], [0, ry, 0]), P(C(.08, .08, .03, 10), G, [x + (ry ? .02 : 0), H - .2, z + (ry ? 0 : .02)], ry ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0]));
  isik(1.07, 1.3, .05, Math.PI / 2);
  if (kat >= 1) for (const sx of [-1, 1]) p.push(P(C(.05, .06, .8, 8), 0x5a3a20, [sx * .85, .5, 1.62]), P(S(.12, 8, 6), 0xffd25a, [sx * .85, .98, 1.62]), P(K(.12, .12, 6), G, [sx * .85, 1.12, 1.62]));
  if (kat >= 2) for (const a of [Math.PI / 2, -Math.PI / 2, Math.PI]) kule(Math.sin(a) * 1.32, Math.cos(a) * 1.32, .26, H + 1.15, .8);
  if (level >= 15) { p.push(P(C(.36, .32, .22, 10), G, [0, tepe - .12, 0])); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; p.push(P(K(.07, .24, 6), G, [Math.sin(a) * .32, tepe + .1, Math.cos(a) * .32])); } }
  return M(p);
}
// kalenin ortasındaki kale binası (seviyeye göre karton / tahta / taş)
export function keepMesh(level, Q) {
  if (level >= 3 && Q) return kaleCag(level, Q);
  const big = level, L = Math.max(1, Math.min(3, level));
  const wall = [0xd8b48a, 0xb27a45, 0xb9b4aa][L - 1], top = [0xc49a6c, 0x8a5a35, 0x8e909a][L - 1], rc = [0x3b6fd0, 0x2b4fa8, 0x1d3a80][L - 1];
  const p = [P(C(1.5, 1.6, .2, 16), top, [0, .1, 0]), P(C(1.15, 1.25, 1.8 + L * .35, 14), wall, [0, 1.0 + L * .17, 0])];
  const h = 1.9 + L * .35;
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; p.push(P(B(.32, .3, .3), top, [Math.sin(a) * 1.15, h + .12, Math.cos(a) * 1.15], [0, a, 0])); }
  p.push(P(K(1.0, 1.1, 14), rc, [0, h + .85, 0]), P(C(.03, .03, .8, 6), 0x7a4e2a, [0, h + 1.7, 0]), P(B(.55, .34, .02), COL.gold, [.28, h + 1.92, 0]));
  p.push(P(B(.8, 1.1, .1), 0x6e4325, [0, .75, 1.2]), P(C(.4, .4, .1, 12, false, 0, Math.PI), 0x6e4325, [0, 1.3, 1.2], [Math.PI / 2, 0, Math.PI / 2]));
  for (const s of [-1, 1]) p.push(P(B(.26, .36, .06), 0xffd25a, [s * .55, h - .6, 1.05], [0, s * .4, 0]));
  // ön kapıda pati arması
  p.push(P(C(.24, .24, .04, 14), COL.gold, [0, h - .1, 1.18], [Math.PI / 2, 0, 0]), P(S(.08, 6, 4), COL.red, [0, h - .13, 1.21]));
  // v101: taş sıraları, mazgal pencereler, asılı sancaklar, kapı çivileri, çatı kuşağı ve tepe topuzu
  const koyu = new THREE.Color(wall).multiplyScalar(.82).getHex();
  for (let y = .45; y < h - .2; y += .38) p.push(P(C(1.17 + (h - y) * .02, 1.19 + (h - y) * .02, .05, 16), koyu, [0, y, 0]));
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .5; if (Math.abs(Math.cos(a)) > .85 && Math.sin(a) > 0) continue; p.push(P(B(.09, .32, .06), 0x2a2420, [Math.sin(a) * 1.17, h * .6, Math.cos(a) * 1.17], [0, a, 0])); }
  for (const s of [-1, 1]) { p.push(P(B(.05, .05, .32), 0x6e4325, [s * .58, h - .25, 1.12]), P(B(.34, .7, .02), 0xb81e2a, [s * .58, h - .62, 1.25], [0, s * .1, 0]), P(K(.17, .14, 4), 0xb81e2a, [s * .58, h - 1.03, 1.25], [Math.PI, Math.PI / 4, 0], [1, 1, .12]), P(C(.08, .08, .02, 10), COL.gold, [s * .58, h - .55, 1.27], [Math.PI / 2, 0, 0])); }
  for (const dx of [-.25, 0, .25]) for (const dy of [.45, .85]) p.push(P(S(.035, 6, 4), 0x9298a2, [dx, dy, 1.26]));
  p.push(P(B(.84, .08, .14), 0x3a3a40, [0, .55, 1.23]), P(B(.84, .08, .14), 0x3a3a40, [0, 1.0, 1.23]));
  p.push(P(T(1.02, .07, 6, 22), COL.gold, [0, h + .32, 0], [Math.PI / 2, 0, 0]), P(S(.12, 10, 8), COL.gold, [0, h + 1.43, 0]));
  // büyük çağlar: yan kuleler, altın kubbe, taç
  if (big >= 6) for (const [x, z] of [[1.3, .9], [-1.3, .9], [1.3, -.9], [-1.3, -.9]]) p.push(P(C(.32, .36, h * .75, 10), wall, [x, h * .375, z]), P(K(.42, .7, 10), big >= 10 ? COL.gold : rc, [x, h * .75 + .35, z]));
  if (big >= 10) p.push(P(S(.5, 12, 8), COL.gold, [0, h + 1.6, 0], [0, 0, 0], [1, .8, 1]));
  if (big >= 15) { p.push(P(C(.4, .36, .25, 10), COL.gold, [0, h + 2.15, 0])); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; p.push(P(K(.08, .25, 6), COL.gold, [Math.sin(a) * .36, h + 2.4, Math.cos(a) * .36])); } }
  return M(p);
}

// ---- tarla ürünleri ----
const CROP = {
  havuc: () => merge([P(K(.07, .28, 6), 0xf08a2c, [0, .05, 0], [Math.PI, 0, 0]), P(K(.06, .2, 5), 0x5fae3a, [0, .28, 0]), P(K(.05, .18, 5), 0x6fbe4a, [.05, .26, 0], [0, 0, -.4])]),
  marul: () => merge([P(S(.17, 8, 6), 0x6fbf4a, [0, .14, 0], [0, 0, 0], [1, .75, 1]), P(S(.12, 8, 6), 0x9fdf6a, [0, .2, 0], [0, 0, 0], [1, .7, 1])]),
  bugday: () => merge([-.06, 0, .06].flatMap((x, i) => [P(C(.012, .015, .42, 4), 0xd9b24a, [x, .21, i * .03 - .03], [0, 0, x]), P(Cap(.03, .1), 0xe8c55a, [x * 1.5, .46, i * .03 - .03], [0, 0, x])])),
  misir: () => merge([P(C(.025, .03, .6, 5), 0x5fae3a, [0, .3, 0]), P(K(.07, .35, 5), 0x6fbe4a, [.08, .35, 0], [0, 0, -.6]), P(K(.07, .35, 5), 0x6fbe4a, [-.08, .4, 0], [0, 0, .6]), P(Cap(.05, .14), 0xf2c14e, [.07, .42, .03], [0, 0, -.3])]),
  cilek: () => merge([P(S(.15, 8, 6), 0x4f9e3a, [0, .1, 0], [0, 0, 0], [1, .55, 1]), P(S(.045, 6, 4), 0xe0303a, [.09, .08, .05]), P(S(.045, 6, 4), 0xe0303a, [-.07, .07, -.06]), P(S(.04, 6, 4), 0xe0303a, [.02, .09, -.1])]),
};
const _cropGeo = {};
export function cropField(kind, lv) {
  const g = grp(), geo = (_cropGeo[kind] ??= CROP[kind]());
  const w = 3 + Math.min(lv, 3) * .3, d = 2.6; // tarla modeli 3. seviyeden sonra büyümez, ekin de taşmaz
  const im = new THREE.InstancedMesh(geo, MAT, 40), m4 = new THREE.Matrix4();
  let n = 0;
  const base = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) { const x = -w / 2 + .45 + c * (w - .9) / 7 + (Math.random() - .5) * .08, z = -d / 2 + .35 + r * (d - .7) / 4 + (Math.random() - .5) * .08; base.push({ x, z, ph: Math.random() * 6.28, of: Math.random() * .15, ry: Math.random() * 6.28 }); m4.makeTranslation(x, .16, z); im.setMatrixAt(n++, m4); }
  im.castShadow = true; g.add(im); g.userData.im = im; g.userData.base = base; g.userData.kind = kind;
  // toprak sıraları (sürülmüş tarla izi)
  const sira = mesh(merge(Array.from({ length: 5 }, (_, r) => P(B(w - .5, .05, .24), 0x6e4a2c, [0, .13, -d / 2 + .35 + r * (d - .7) / 4]))), MAT); sira.receiveShadow = true; g.add(sira);
  return g;
}
// v100: ekin büyümesi: her fide kendi hızında büyür, yeşilden olgun renge döner, rüzgârda sallanır
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _e4 = new THREE.Euler(), _v4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _c4 = new THREE.Color(), _yesil = new THREE.Color(.55, 1, .45);
export function cropAnim(g, p, t) {
  const im = g.userData.im, B0 = g.userData.base; if (!im || !B0) return;
  const olgun = { bugday: 1, misir: 1 }[g.userData.kind];
  for (let i = 0; i < B0.length; i++) { const b = B0[i], q = Math.min(1, Math.max(0, (p - b.of) / (1 - b.of))), s = .12 + .88 * q * q * (3 - 2 * q);
    _e4.set(Math.sin(t * 1.8 + b.ph + b.x * .6) * .14 * s, b.ry, Math.cos(t * 1.5 + b.ph) * .08 * s); _q4.setFromEuler(_e4);
    _m4.compose(_v4.set(b.x, .14, b.z), _q4, _s4.set(.6 + .4 * s, s, .6 + .4 * s)); im.setMatrixAt(i, _m4);
    const r = olgun ? Math.min(1, Math.max(0, (q - .55) / .4)) : Math.min(1, q * 1.4); _c4.copy(_yesil).lerp(new THREE.Color(1, 1, 1), r); im.setColorAt(i, _c4); }
  im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
}

// ---- işçi kediler ----
const WORKER = {
  oduncu: { fur: 0x9c6a3c, furD: 0x6e4325, stripes: true, tool: 'balta' },
  madenci: { fur: 0x8e909a, furD: 0x5f6570, belly: 0xd8d8dc, tool: 'kazma', hat: 'kask' },
  balikci: { fur: 0xf5f3ef, furD: 0xd9d6d0, tool: 'olta', hat: 'sapka' },
  ciftci: { fur: COL.orange, furD: COL.orangeD, stripes: true, tool: 'capa', hat: 'hasir' },
  sutcu: { fur: 0x2c2a2e, furD: 0x1c1a1e, belly: 0xffffff, eye: 0xe8c542, tool: 'kova' },
  yardimci: { fur: 0xf3d6b0, furD: 0xd9a86c, belly: 0xffffff, tool: null },
};
export function buildWorker(kind) {
  const w = WORKER[kind] || WORKER.yardimci;
  const c = buildCat({ fur: w.fur, furD: w.furD, belly: w.belly, eye: w.eye, stripes: w.stripes, hat: w.hat === 'hasir', vest: kind === 'oduncu' ? 0x2f7a3a : (kind === 'sutcu' ? 0x7fb3d5 : null), scale: .72 });
  const hand = c.arms[0].userData.hand, tp = [];
  if (w.tool === 'balta') tp.push(P(C(.025, .025, .5, 6), 0x7a4e2a, [0, -.15, 0]), P(B(.05, .16, .2), 0xbfc1c8, [0, -.38, .08]));
  if (w.tool === 'kazma') tp.push(P(C(.025, .025, .5, 6), 0x7a4e2a, [0, -.15, 0]), P(B(.05, .06, .42), 0x9298a2, [0, -.4, 0], [.2, 0, 0]));
  if (w.tool === 'olta') tp.push(P(C(.015, .02, 1.3, 5), 0x7a4e2a, [0, -.2, .5], [1.2, 0, 0]));
  if (w.tool === 'capa') tp.push(P(C(.025, .025, .6, 6), 0x7a4e2a, [0, -.2, 0]), P(B(.2, .05, .14), 0x9298a2, [0, -.5, .06]));
  if (w.tool === 'kova') tp.push(P(C(.12, .09, .18, 10, true), 0xd8dce2, [0, -.12, 0]), P(T(.1, .012, 4, 10, Math.PI), 0x9298a2, [0, -.02, 0], [0, 0, 0]));
  if (tp.length) hand.add(isaret(mesh(ortak('isci' + kind + 1, () => merge(tp)), MAT), 'el_' + kind));
  if (w.hat === 'kask') c.body.add(isaret(mesh(ortak('isci' + kind + 2, () => merge([P(S(.3, 12, 8, ), 0xf2c14e, [0, 1.2, 0], [0, 0, 0], [1.1, .6, 1.1]), P(C(.06, .06, .06, 8), 0xfff6c8, [0, 1.28, .28], [Math.PI / 2, 0, 0])])), MAT), 'is_madenci'));
  if (w.hat === 'sapka') c.body.add(isaret(mesh(ortak('isci' + kind + 3, () => merge([P(C(.2, .28, .18, 12), 0x3c5daa, [0, 1.35, 0])])), MAT), 'is_balikci'));
  c.kind = kind; c.arms[0].rotation.order = 'YXZ';
  return c;
}

let _inekNo = 0;
export function buildCow() {
  const cins = _inekNo++ % 3 === 1 ? 'sari' : 'inek';
  // v100: ayrı baş (otlarken eğilir), kuyruk, çan, benekler, parlak gözler
  const g = grp(), body = grp(), p = [
    P(Cap(.32, .7), 0xffffff, [0, .62, 0], [Math.PI / 2, 0, 0]),
    P(S(.17, 8, 6), 0x2b2522, [.2, .78, .1], [0, 0, 0], [1, .8, 1.2]), P(S(.14, 8, 6), 0x2b2522, [-.22, .7, -.25]), P(S(.11, 8, 6), 0x2b2522, [.05, .92, -.3], [0, 0, 0], [1.3, .5, 1]),
    P(S(.12, 8, 6), 0xf3a1a6, [0, .3, -.1]), ...[-.05, .05].map((x) => P(C(.02, .015, .08, 5), 0xf3a1a6, [x, .2, -.1])),
  ];
  for (const [x, z] of [[.18, .3], [-.18, .3], [.18, -.35], [-.18, -.35]]) p.push(P(C(.07, .07, .4, 6), 0xffffff, [x, .2, z]), P(C(.075, .075, .08, 6), 0x2b2522, [x, .03, z]));
  body.add(isaret(mesh(merge(p), MAT), cins + '_govde')); g.add(body);
  const head = grp(0, .82, .42); head.add(isaret(mesh(merge([
    P(S(.24, 10, 8), 0xffffff, [0, .05, .18]), P(S(.16, 10, 8), 0xf3a1a6, [0, -.03, .36], [0, 0, 0], [1.2, .8, .8]),
    P(S(.025, 6, 4), 0x9a5a5a, [.05, -.02, .48]), P(S(.025, 6, 4), 0x9a5a5a, [-.05, -.02, .48]),
    P(K(.05, .14, 5), 0xf2e6c8, [.13, .26, .18], [0, 0, -.5]), P(K(.05, .14, 5), 0xf2e6c8, [-.13, .26, .18], [0, 0, .5]),
    P(S(.07, 6, 4), 0xffffff, [.24, .1, .14], [0, 0, -.6], [1.4, .5, .8]), P(S(.07, 6, 4), 0xffffff, [-.24, .1, .14], [0, 0, .6], [1.4, .5, .8]),
    P(S(.045, 8, 6), 0xffffff, [.1, .12, .36]), P(S(.03, 6, 4), 0x1b1717, [.1, .12, .39]), P(S(.012, 4, 4), 0xffffff, [.09, .135, .42]),
    P(S(.045, 8, 6), 0xffffff, [-.1, .12, .36]), P(S(.03, 6, 4), 0x1b1717, [-.1, .12, .39]), P(S(.012, 4, 4), 0xffffff, [-.11, .135, .42]),
    P(S(.09, 8, 6), 0x2b2522, [.12, .2, .12], [0, 0, 0], [1, .6, 1]),
    P(T(.12, .02, 4, 12), 0xd8262e, [0, -.12, .12], [Math.PI / 2.4, 0, 0]), P(C(.045, .06, .08, 8), COL.gold, [0, -.24, .2]),
  ]), MAT), cins + '_bas')); g.add(head);
  const tail = grp(0, .7, -.38); tail.add(isaret(mesh(merge([P(C(.018, .018, .45, 4), 0xffffff, [0, -.22, 0]), P(S(.05, 6, 4), 0x2b2522, [0, -.46, 0])]), MAT), cins + '_kuyruk')); tail.rotation.x = .35; g.add(tail);
  g.userData.head = head; g.userData.tail = tail; g.userData.body = body;
  g.scale.setScalar(.9); return g;
}

export function buildCart() {
  const g = grp(), horse = grp(0, 0, 1.0);
  horse.add(isaret(mesh(merge([
    P(Cap(.24, .6), 0xb07a45, [0, .7, 0], [Math.PI / 2, 0, 0]), P(Cap(.13, .3), 0xb07a45, [0, 1.05, .45], [-.6, 0, 0]),
    P(S(.17, 8, 6), 0xb07a45, [0, 1.22, .62], [0, 0, 0], [.9, .9, 1.4]), P(B(.06, .3, .4), 0x4a2e18, [0, 1.25, .35], [-.4, 0, 0]),
    P(K(.05, .12, 4), 0xb07a45, [.08, 1.38, .55]), P(K(.05, .12, 4), 0xb07a45, [-.08, 1.38, .55]),
    P(S(.045, 6, 4), 0xffffff, [.1, 1.27, .76]), P(S(.03, 6, 4), 0x1b1717, [.11, 1.27, .79]), P(S(.012, 4, 4), 0xffffff, [.105, 1.29, .81]),
    P(S(.045, 6, 4), 0xffffff, [-.1, 1.27, .76]), P(S(.03, 6, 4), 0x1b1717, [-.11, 1.27, .79]), P(S(.012, 4, 4), 0xffffff, [-.105, 1.29, .81]),
    P(B(.06, .2, .02), 0xffffff, [0, 1.24, .82], [-.2, 0, 0]), // alın akıtması
    ...[0, 1, 2, 3, 4].map((i) => P(S(.07, 6, 4), 0x3a2414, [0, 1.38 - i * .1, .5 - i * .13], [0, 0, 0], [.6, 1, 1.2])), // yele
    P(C(.05, .02, .45, 5), 0x3a2414, [0, .7, -.42], [.7, 0, 0]), // kuyruk
    P(T(.2, .025, 4, 14), 0xc4322c, [0, 1.0, .4], [Math.PI / 2 - .6, 0, 0]), P(S(.035, 6, 4), COL.gold, [0, .85, .5]), // koşum ve çıngırak
  ]), MAT), 'at_govde'));
  const legs = [];
  for (const [x, z] of [[.13, .25], [-.13, .25], [.13, -.25], [-.13, -.25]]) { const l = grp(x, .5, z); l.add(isaret(mesh(merge([P(C(.055, .05, .5, 6), 0xb07a45, [0, -.25, 0]), P(C(.06, .06, .06, 6), 0x3a2a1a, [0, -.48, 0])]), MAT), 'at_bacak')); horse.add(l); legs.push(l); }
  g.add(horse);
  const cart = grp(0, 0, -.2);
  cart.add(isaret(mesh(merge([P(B(.9, .35, 1.1), 0xc08a50, [0, .62, 0]), P(B(.96, .06, 1.16), 0x8a5a35, [0, .8, 0]), P(B(.05, .05, .9), 0x7a4e2a, [.22, .55, .8]), P(B(.05, .05, .9), 0x7a4e2a, [-.22, .55, .8])]), MAT), 'araba'));
  const wheels = [];
  for (const s of [-1, 1]) { const w = isaret(mesh(merge([P(C(.3, .3, .08, 12), 0x6e4325, [0, 0, 0], [0, 0, Math.PI / 2]), P(B(.09, .5, .05), 0xd6a35f, [0, 0, 0]), P(B(.09, .05, .5), 0xd6a35f, [0, 0, 0])]), MAT), 'teker'); w.position.set(s * .5, .3, 0); cart.add(w); wheels.push(w); }
  const load = grp(); cart.add(load);
  load.add(isaret(mesh(merge([...sack(-.2, -.2), ...sack(.2, .2, 0xd9c08a), ...crate(.2, -.25, .3), P(S(.12, 6, 4), 0xf08a2c, [-.2, .3, .25]), P(S(.14, 6, 4), 0x6fbf4a, [0, .3, .3])].map((q) => ({ ...q, pos: [q.pos[0], q.pos[1] + .78, q.pos[2]] }))), MAT), 'yuk'));
  g.add(cart);
  g.userData = { horse, legs, wheels, load };
  return g;
}

// çevreye konan ufak süs: odun yığını, taş yığını, süt kutusu (üretim stoğunu gösterir)
export function stockProp(res) {
  if (res === 'odun') return M([...log(0, .14, 0, .8), ...log(0, .14, .27, .8), ...log(0, .38, .13, .8)]);
  if (res === 'tas') return M([P(S(.2, 6, 4), 0x9a9ca3, [0, .15, 0]), P(S(.16, 6, 4), 0xb0b2b8, [.25, .12, .1]), P(S(.14, 6, 4), 0x8e909a, [.1, .3, .05])]);
  if (res === 'balik') return M([...barrel(0, 0, 0x6f8fb0), P(S(.1, 6, 4), 0x7fb6d9, [0, .44, 0], [0, 0, 0], [1.8, .6, 1])]);
  if (res === 'sut') return M([P(C(.13, .15, .42, 10), 0xd8dce2, [0, .21, 0]), P(C(.08, .1, .1, 8), 0xd8dce2, [0, .47, 0])]);
  return M([...crate(0, 0, .35)]);
}

export { treeGeo, rockGeo };
