// Pati Kalesi — kodla kurulan chibi 3D modeller.
// Renkler arşivdeki Flow görsellerinden alındı (assets/arsiv/karakterler, dusmanlar).
import * as THREE from 'three';
import { isaret } from './blender3d.js?v=182';
import { PARLAK, ORTA, pahli, yaprak, parlakMat } from './grafik.js?v=182';

export const COL = {
  orange: 0xf08a2c, orangeD: 0xb9591a, cream: 0xfbe6c8, pink: 0xf3a1a6, blue: 0x2b4fa8, blueD: 0x1d3a80,
  gold: 0xf2c14e, goldD: 0xc9922a, wood: 0xc08a50, woodD: 0x7a4e2a, eyeG: 0x49b04a, black: 0x1b1717, white: 0xffffff,
  grey: 0x8e909a, greyL: 0xbfc1c8, greyD: 0x666a73, steel: 0x9298a2, steelD: 0x5f6570, red: 0xb81e2a, redD: 0x861521,
  leather: 0x7b4a2b, yarn: 0x3c5daa, yarnD: 0x2b4683, bone: 0xf1e6cc,
};

// ---------- yardımcılar ----------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Color();
export const S = (r, w = 14, h = 10) => PARLAK && r > .07 ? new THREE.SphereGeometry(r, Math.max(w, ORTA ? 14 : 20), Math.max(h, ORTA ? 10 : 14)) : new THREE.SphereGeometry(r, w, h);
export const C = (rt, rb, h, s = 12, open = false, ts = 0, tl = Math.PI * 2) => new THREE.CylinderGeometry(rt, rb, h, PARLAK && s >= 10 ? Math.max(s, ORTA ? 14 : 22) : s, 1, open, ts, tl);
export const B = (x, y, z) => PARLAK ? pahli(x, y, z) : new THREE.BoxGeometry(x, y, z);
export const K = (r, h, s = 10) => new THREE.ConeGeometry(r, h, PARLAK && s >= 10 ? Math.max(s, ORTA ? 14 : 24) : s);
export const Cap = (r, l) => new THREE.CapsuleGeometry(r, l, 3, 8);
export const T = (r, t, rs = 6, ts = 18, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, rs, ts, arc);
export const P = (geo, color, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) => ({ geo, color, pos, rot, scl });

// Parçaları renkleri köşe rengi olarak taşıyan tek bir geometride birleştirir (1 çizim çağrısı).
export function merge(parts) {
  let total = 0; const gs = [];
  for (const pt of parts) {
    const g = pt.geo.index ? pt.geo.toNonIndexed() : pt.geo.clone();
    pt.geo.dispose();
    _e.set(pt.rot[0], pt.rot[1], pt.rot[2]); _q.setFromEuler(_e);
    _m.compose(_p.set(pt.pos[0], pt.pos[1], pt.pos[2]), _q, _s.set(pt.scl[0], pt.scl[1], pt.scl[2]));
    g.applyMatrix4(_m);
    gs.push([g, pt.color]); total += g.attributes.position.count;
  }
  const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), col = new Float32Array(total * 3);
  let o = 0;
  for (const [g, color] of gs) {
    const n = g.attributes.position.count;
    pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3);
    _c.set(color);
    for (let i = 0; i < n; i++) { col[(o + i) * 3] = _c.r; col[(o + i) * 3 + 1] = _c.g; col[(o + i) * 3 + 2] = _c.b; }
    o += n; g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.computeBoundingSphere();
  return out;
}

// v145: aynı görünen kediler geometriyi paylaşır; sahneden çıkan nesnenin kendine özel geometrisi ekran belleğinden silinir
const _ortak = new Map();
export function ortak(key, yap) { let g = _ortak.get(key); if (!g) { g = yap(); g.userData.ortak = true; _ortak.set(key, g); } return g; }
export function copeAt(kok) { kok?.traverse?.((o) => { if (o.geometry && !o.geometry.userData.ortak) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); }

export const vcMat = (o = {}) => PARLAK ? parlakMat(o) : new THREE.MeshLambertMaterial({ vertexColors: true, ...o });
export function mesh(geo, mat, shadow = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; return m; }
function grp(x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); return g; }

// Yumuşak yuvarlak gölge (karakterlerin altına)
let _blobTex;
export function blobShadow(r = 0.38) {
  if (!_blobTex) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(.6, 'rgba(0,0,0,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); _blobTex = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(ortak('golge' + r, () => new THREE.PlaneGeometry(r * 2, r * 2)), new THREE.MeshBasicMaterial({ map: _blobTex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.02; m.renderOrder = 1; return m;
}

// =====================================================================
// KEDİ (kral, yumakçı, işçi, yavrular hep aynı iskelet)
// =====================================================================
export function buildCat(o) {
  const kim = JSON.stringify({ ...o, scale: 0 });
  const fur = o.fur, furD = o.furD ?? fur, belly = o.belly ?? COL.cream, eye = o.eye ?? COL.eyeG;
  const mat = vcMat(), y3 = (m, ad, q) => { m.userData.b3c = q || QU; return isaret(m, ad); }, QU = { a: fur, c: belly, k: furD, e: eye, v: o.vest || 0 }, QA = o.patches ? { a: 0xf7f2ea, k: 0xf08a2c, c: 0x3a3230, e: eye } : QU;
  const root = grp();
  const body = grp(); root.add(body);
  const parts = [
    P(S(.3, 16, 12), fur, [0, .45, 0], [0, 0, 0], [1, 1.02, .92]),
    P(S(.22), belly, [0, .42, .13], [0, 0, 0], [1, 1.15, .6]),
    P(S(.36, 18, 14), fur, [0, .98, 0], [0, 0, 0], [1.1, .93, 1]),
    P(S(.12), belly, [.075, .88, .29], [0, 0, 0], [1, .8, .8]),
    P(S(.12), belly, [-.075, .88, .29], [0, 0, 0], [1, .8, .8]),
    P(S(.08), belly, [0, .82, .27]),
    P(S(.045, 10, 8), COL.pink, [0, .93, .37], [0, 0, 0], [1.3, .8, .8]),
    // ağız (küçük "w") ve göğüs tüyü
    P(T(.025, .007, 4, 8, Math.PI), 0x6a3a2a, [-.024, .875, .345], [0, 0, Math.PI]), P(T(.025, .007, 4, 8, Math.PI), 0x6a3a2a, [.024, .875, .345], [0, 0, Math.PI]),
    P(K(.045, .1, 5), belly, [-.05, .62, .255], [.35, 0, Math.PI]), P(K(.05, .12, 5), belly, [0, .6, .265], [.35, 0, Math.PI]), P(K(.045, .1, 5), belly, [.05, .62, .255], [.35, 0, Math.PI]),
  ];
  for (const sx of [1, -1]) {
    parts.push(
      // v100: iri, parlak anime gözler (beyaz zemin, renkli iris, dikey göz bebeği, iki parıltı, üst kirpik)
      P(S(.112, 14, 10), 0xffffff, [.14 * sx, 1.0, .292], [0, 0, 0], [.92, 1.12, .5]),
      P(S(.098, 14, 10), eye, [.142 * sx, .992, .318], [0, 0, 0], [.86, 1.06, .42]),
      P(S(.055, 10, 8), COL.black, [.143 * sx, .99, .343], [0, 0, 0], [.55, 1.15, .3]),
      P(S(.03, 8, 6), COL.white, [.118 * sx, 1.035, .362]), P(S(.014, 6, 4), COL.white, [.165 * sx, .955, .358]),
      P(T(.1, .016, 4, 12, Math.PI * .9), 0x2a1a14, [.142 * sx, 1.0, .342], [0, 0, Math.PI * .05], [.95, 1.1, 1]),
      P(B(.05, .012, .01), 0x2a1a14, [.235 * sx, 1.08, .3], [0, 0, .5 * sx]),
      // yanak allığı ve bıyıklar
      P(S(.055, 8, 6), 0xff9fb0, [.2 * sx, .9, .27], [0, 0, 0], [1.2, .6, .4]),
      ...[-.04, 0, .04].map((dy) => P(C(.005, .005, .26, 3), 0xffffff, [.24 * sx, .88 + dy, .25], [0, 0, Math.PI / 2 + dy * 2.2 * sx])),
      // kulak: dış, iç ve tüy püskülü
      P(K(.13, .24, 8), fur, [.21 * sx, 1.25, 0], [0, 0, -.38 * sx]),
      P(K(.08, .15, 8), o.earIn ?? COL.pink, [.205 * sx, 1.23, .05], [0, 0, -.38 * sx]),
      P(K(.03, .09, 5), belly, [.2 * sx, 1.24, .08], [.2, 0, -.2 * sx]),
    );
  }
  if (o.stripes) {
    parts.push(P(S(.06, 8, 6), furD, [0, 1.31, -.02], [0, 0, 0], [.45, .25, 1.8]));
    for (const sx of [1, -1]) parts.push(P(S(.06, 8, 6), furD, [.11 * sx, 1.29, -.02], [0, 0, .35 * sx], [.45, .25, 1.6]));
    for (const [y, r] of [[.36, .285], [.47, .3], [.58, .27]]) parts.push(P(T(r, .026, 5, 16, Math.PI), furD, [0, y, 0], [-Math.PI / 2, 0, 0], [1, .92, 1]));
  }
  for (const pt of o.patches ?? []) parts.push(P(S(pt.r, 10, 8), pt.c, pt.p, [0, 0, 0], pt.s ?? [1, 1, 1]));
  if (o.vest) parts.push(P(C(.27, .31, .34, 14, true, .3 * Math.PI, 1.4 * Math.PI), o.vest, [0, .5, 0], [0, 0, 0], [1, 1, .95]));
  if (o.crown) {
    parts.push(P(C(.17, .15, .11, 10), COL.gold, [0, 1.36, 0]), P(S(.035, 8, 6), 0xd8262e, [0, 1.36, .165]));
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; parts.push(P(K(.045, .11, 6), COL.gold, [Math.sin(a) * .15, 1.46, Math.cos(a) * .15])); }
  }
  if (o.hat) parts.push(P(C(.33, .33, .03, 18), 0xe3c27a, [0, 1.3, 0]), P(C(.17, .2, .16, 14), 0xe3c27a, [0, 1.38, 0]), P(C(.205, .205, .045, 14), 0xc4322c, [0, 1.33, 0]));
  body.add(y3(mesh(ortak(kim + 'govde', () => merge(parts)), mat), (o.patches ? 'kedi2' : o.stripes ? 'kedi1' : 'kedi0') + (o.vest ? '+yelek' : '') + (o.hat ? '+hasir' : '') + (o.crown ? '+tac' : ''), QA));

  // bacaklar
  const legs = [];
  for (const sx of [1, -1]) {
    const pv = grp(.13 * sx, .28, 0);
    pv.add(y3(mesh(ortak(kim + 'bacak', () => merge([P(Cap(.085, .12), fur, [0, -.12, 0]), P(S(.09), belly, [0, -.24, .04], [0, 0, 0], [1, .6, 1.3])])), mat), 'kedibacak'));
    root.add(pv); legs.push(pv);
  }
  // kollar (sağ kolda "el" bağlantı noktası)
  const arms = [];
  for (const sx of [1, -1]) {
    const pv = grp(.27 * sx, .62, 0);
    pv.add(y3(mesh(ortak(kim + 'kol', () => merge([P(Cap(.07, .14), fur, [0, -.12, 0]), P(S(.075), belly, [0, -.24, 0])])), mat), 'kedikol'));
    const hand = grp(0, -.25, 0); pv.add(hand); pv.userData.hand = hand;
    pv.rotation.z = .25 * sx; pv.rotation.x = -.2;
    body.add(pv); arms.push(pv);
  }
  // kuyruk
  const tail = grp(0, .3, -.25);
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, .08, -.18), new THREE.Vector3(.08, .3, -.28), new THREE.Vector3(.18, .48, -.22)]);
  tail.add(y3(mesh(ortak(kim + 'kuyruk', () => merge([P(new THREE.TubeGeometry(curve, 12, .06, 6), fur), P(S(.065), furD, [.18, .48, -.22])])), mat), 'kedikuyruk'));
  body.add(tail);

  // pelerin (çift taraflı, ayrı sallanır)
  let cape = null;
  if (o.cape) {
    cape = grp(0, .78, 0);
    const cm = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    cape.add(y3(mesh(ortak(kim + 'pelerin', () => merge([
      // v129: pelerin sadece sırtta (ön açık), daha uzun ve arkaya doğru açılan
      P(C(.19, .5, .84, 22, true, .62 * Math.PI, .76 * Math.PI), o.cape, [0, -.42, -.07], [0, 0, 0], [1, 1, 1.05]),
      P(C(.495, .505, .06, 22, true, .62 * Math.PI, .76 * Math.PI), COL.gold, [0, -.82, -.07], [0, 0, 0], [1, 1, 1.05]),
      P(T(.21, .045, 6, 16), COL.gold, [0, 0, 0], [Math.PI / 2, 0, 0]),
      // kürklü yaka (ak kürk, kara benekli) ve altın zincir
      ...Array.from({ length: 9 }, (_, i) => { const a = (.2 + i / 8 * .6) * Math.PI * 2 - Math.PI / 2 + Math.PI; return P(S(.075, 8, 6), i % 3 === 1 ? 0x2a2420 : 0xfaf7f0, [Math.cos(a) * .22, .02, Math.sin(a) * .22]); }),
      P(T(.16, .012, 4, 16, Math.PI), COL.gold, [0, -.08, .12], [Math.PI * .35, 0, Math.PI]), P(S(.04, 8, 6), 0xd8262e, [0, -.24, .2]),
    ])), cm), 'kpelerin', { x: o.cape }));
    body.add(cape);
  }
  const shadow = blobShadow(.42); root.add(shadow);
  root.scale.setScalar(o.scale ?? 1);
  return { root, body, legs, arms, tail, cape, mat, shadow, walk: 0 };
}

export function buildKing(o = {}) {
  const c = buildCat({ fur: o.fur ?? COL.orange, furD: o.furD ?? COL.orangeD, stripes: !o.fur, crown: o.crown ?? true, cape: o.cape ?? COL.blue });
  const sword = grp();
  sword.add(isaret(mesh(ortak('kilic', () => merge([
    P(B(.08, .5, .03), COL.wood, [0, -.3, 0]), P(K(.04, .09, 4), COL.wood, [0, -.59, 0], [Math.PI, Math.PI / 4, 0]),
    P(B(.22, .045, .07), COL.woodD, [0, -.05, 0]), P(C(.028, .028, .13, 6), COL.woodD, [0, .03, 0]), P(S(.04, 8, 6), COL.gold, [0, .1, 0]),
  ])), c.mat), 'el_kral'));
  c.arms[0].userData.hand.add(sword);
  c.sword = sword;
  return c;
}

// yumak: Blender'daki model birim yarıçaplı
export const yumakB = (m, r) => { m.userData.b3o = r; return isaret(m, 'yumak'); };
export function buildYumakci() {
  const c = buildCat({ fur: 0x9a9ca3, furD: 0x6a6c74, belly: 0xe8e8ea, stripes: true, vest: COL.leather, eye: 0x9ccf4a });
  const ball = yumakB(mesh(yarnGeo(.13), vcMat()), .13);
  ball.position.set(0, -.05, .05); c.arms[0].userData.hand.add(ball); c.ball = ball;
  return c;
}

export function buildIsci() {
  return buildCat({
    fur: 0xf7f2ea, furD: 0xe8912f, belly: 0xffffff, hat: true,
    patches: [
      { r: .17, c: 0xe8912f, p: [-.2, 1.08, .05], s: [1, 1, 1.4] }, { r: .15, c: 0x2b2522, p: [.18, 1.12, -.1], s: [1, 1, 1.3] },
      { r: .2, c: 0x2b2522, p: [.15, .52, -.12], s: [1, 1, .8] }, { r: .18, c: 0xe8912f, p: [-.17, .42, -.1], s: [1, 1, .8] },
    ],
  });
}

const KITTENS = [
  { fur: 0xf5f3ef, furD: 0xd9d6d0, belly: 0xffffff },
  { fur: COL.orange, furD: COL.orangeD, stripes: true },
  { fur: 0x9a9ca3, furD: 0x6a6c74, belly: 0xe8e8ea, stripes: true },
  { fur: 0x2c2a2e, furD: 0x1c1a1e, belly: 0x45424a, eye: 0xe8c542, earIn: 0x8a5a66 },
];
export function buildKitten(i) { const c = buildCat({ ...KITTENS[i % 4], scale: .62 }); return c; }

// =====================================================================
// FARE (mızrakçı / kılıçlı / kaptan) — geometriler bir kez kurulur, paylaşılır
// =====================================================================
const mouseGeoCache = {};
function mouseGeos(kind) {
  if (mouseGeoCache[kind]) return mouseGeoCache[kind];
  const cap = kind === 'kaptan';
  const parts = [
    P(S(.24, 14, 10), COL.grey, [0, .32, 0], [0, 0, 0], [1, 1.05, .95]),
    P(S(.17), COL.greyL, [0, .3, .1], [0, 0, 0], [1, 1.1, .6]),
    P(S(.25, 16, 12), COL.grey, [0, .7, 0], [0, 0, 0], [1, .95, 1]),
    P(K(.11, .22, 10), COL.grey, [0, .64, .27], [Math.PI / 2, 0, 0]),
    P(S(.045, 8, 6), COL.pink, [0, .64, .39]),
    P(B(.03, .05, .015), 0xfffbe8, [-.017, .565, .33]), P(B(.03, .05, .015), 0xfffbe8, [.017, .565, .33]),
  ];
  // kask: yarım küre + kenar + burun koruması
  parts.push(P(new THREE.SphereGeometry(.275, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), COL.steel, [0, .78, 0], [0, 0, 0], [1, .95, 1]),P(T(.27, .035, 5, 18), COL.steelD, [0, .78, 0], [Math.PI / 2, 0, 0]), P(B(.05, .14, .04), COL.steelD, [0, .72, .262]));
  for (const sx of [1, -1]) {
    parts.push(
      // v100: göz akı, kızgın kaş, bıyık
      P(S(.06, 8, 6), COL.white, [.09 * sx, .7, .2], [0, 0, 0], [1, 1.1, .6]), P(S(.042, 8, 6), COL.black, [.092 * sx, .695, .228]), P(S(.016, 6, 4), COL.white, [.08 * sx, .715, .258]),
      P(B(.09, .022, .02), 0x3a3030, [.09 * sx, .765, .235], [0, 0, -.45 * sx]),
      ...[-.025, .02].map((dy) => P(C(.004, .004, .22, 3), 0x3a3030, [.13 * sx, .63 + dy, .3], [0, 0, Math.PI / 2 - dy * 3 * sx])),
      P(S(.15, 12, 8), COL.grey, [.27 * sx, .86, -.02], [0, 0, -.3 * sx], [1, 1, .28]),
      P(S(.11, 12, 8), COL.pink, [.27 * sx, .86, .02], [0, 0, -.3 * sx], [1, 1, .2]),
    );
  }
  if (cap) parts.push(P(S(.05, 8, 6), COL.black, [-.09, .73, .22], [0, 0, 0], [1.2, .9, .5]), P(B(.3, .02, .02), COL.black, [0, .78, .2], [0, 0, -.35]));
  // kırmızı sorguç (büyük, referanstaki gibi)
  for (let i = 0; i < 8; i++) {
    const t = -.45 + i * .3, big = 1 - Math.abs(t - .55) * .35;
    parts.push(P(S(.085, 8, 6), i % 2 ? COL.redD : COL.red, [0, .8 + .37 * Math.cos(t), -.37 * Math.sin(t)], [-t, 0, 0], [.75 * big, 2.6 * big, 1.3 * big]));
  }
  if (kind === 'davulcu') parts.push(P(C(.17, .17, .16, 14), 0xc0392b, [0, .36, .26], [Math.PI / 2, 0, 0]), P(C(.172, .172, .02, 14), 0xf6efe2, [0, .36, .35], [Math.PI / 2, 0, 0]), P(T(.17, .015, 4, 14), 0xf2c14e, [0, .36, .18]));
  if (kind === 'sapanci') parts.push(P(C(.2, .25, .5, 12, true, .3 * Math.PI, 1.4 * Math.PI), 0x3f7a3a, [0, .32, -.03]), P(S(.07, 8, 6), 0x8a6a48, [.2, .3, -.15]), P(S(.07, 8, 6), 0x8a6a48, [-.2, .3, -.15]));
  if (cap) parts.push(P(C(.22, .4, .55, 16, true, .4 * Math.PI, 1.2 * Math.PI), 0x9c2a22, [0, .3, -.03]));
  else parts.push(P(C(.22, .25, .22, 12, true, .2 * Math.PI, 1.6 * Math.PI), COL.leather, [0, .36, 0]));
  const tc = new THREE.CatmullRomCurve3([new THREE.Vector3(0, .2, -.2), new THREE.Vector3(0, .12, -.45), new THREE.Vector3(.15, .1, -.65), new THREE.Vector3(.25, .2, -.75)]);
  parts.push(P(new THREE.TubeGeometry(tc, 12, .025, 5), COL.pink));
  const body = merge(parts);
  const leg = merge([P(Cap(.05, .06), COL.pink, [0, -.08, 0]), P(S(.06), COL.pink, [0, -.15, .04], [0, 0, 0], [1, .5, 1.5])]);
  const armL = merge([P(Cap(.045, .1), COL.grey, [0, -.08, 0]), P(S(.05), COL.pink, [0, -.16, 0])]);
  // silah kolu
  const a = 1.3, dir = [0, Math.cos(a), Math.sin(a)];
  const at = (d) => [0, -.16 + dir[1] * d, dir[2] * d];
  const w = [P(Cap(.045, .1), COL.grey, [0, -.08, 0]), P(S(.05), COL.pink, [0, -.16, 0])];
  if (kind === 'mizrakci') w.push(P(C(.018, .018, 1.1, 6), COL.woodD, at(.25), [a, 0, 0]), P(K(.045, .16, 6), COL.steel, at(.87), [a, 0, 0]));
  else if (kind === 'sapanci') w.push(P(C(.015, .015, .35, 5), COL.woodD, at(.15), [a, 0, 0]), P(T(.06, .012, 4, 10), 0x8a6a48, at(.36), [a, 0, 0]), P(S(.04, 6, 4), 0x9a9a9a, at(.45)));
  else if (kind === 'davulcu') w.push(P(C(.012, .012, .32, 5), 0xf6efe2, at(.15), [a, 0, 0]), P(S(.04, 6, 4), 0xc0392b, at(.32)));
  else if (kind === 'kilicli') w.push(P(B(.055, .42, .02), COL.steel, at(.3), [a, 0, 0]), P(B(.16, .03, .05), COL.woodD, at(.08), [a, 0, 0]));
  else { // kaptan: dev çatal
    w.push(P(C(.022, .022, 1.0, 6), 0xc9ccd2, at(.3), [a, 0, 0]), P(B(.16, .03, .02), 0xc9ccd2, at(.8), [a, 0, 0]));
    for (const dx of [-.065, 0, .065]) { const p = at(.9); p[0] = dx; w.push(P(B(.018, .2, .018), 0xc9ccd2, p, [a, 0, 0])); }
  }
  const armR = merge(w);
  // uçan kask (ölünce)
  const hp = [P(new THREE.SphereGeometry(.275, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), COL.steel), P(T(.27, .035, 5, 16), COL.steelD, [0, 0, 0], [Math.PI / 2, 0, 0])];
  for (let i = 0; i < 8; i++) { const t = -.45 + i * .3; hp.push(P(S(.085, 8, 6), i % 2 ? COL.redD : COL.red, [0, .02 + .37 * Math.cos(t), -.37 * Math.sin(t)], [-t, 0, 0], [.75, 2.6, 1.3])); }
  const helmet = merge(hp);
  return (mouseGeoCache[kind] = { body, leg, armL, armR, helmet });
}

export function buildMouse(kind) {
  const g = mouseGeos(kind);
  const mat = vcMat({ emissive: 0xffffff, emissiveIntensity: 0 });
  const root = grp(); const body = grp(); root.add(body);
  body.add(isaret(mesh(g.body, mat, false), kind));
  const legs = [];
  for (const sx of [1, -1]) { const pv = grp(.1 * sx, .18, 0); pv.add(isaret(mesh(g.leg, mat, false), 'fare_bacak')); root.add(pv); legs.push(pv); }
  const armR = grp(.22, .42, .05); armR.add(isaret(mesh(g.armR, mat, false), kind + '_kolR')); body.add(armR);
  const armL = grp(-.22, .42, 0); armL.add(isaret(mesh(g.armL, mat, false), 'fare_kolL')); armL.rotation.z = -.3; body.add(armL);
  const shadow = blobShadow(.36); root.add(shadow);
  if (kind === 'kaptan') root.scale.setScalar(1.55);
  return { root, body, legs, armR, armL, mat, shadow };
}
export function helmetGeo(kind = 'mizrakci') { if (kind === 'kuzgun' || kind === 'kartal' || kind === 'yarasa') { buildCrow(kind); return crowGeos[kind].helmet; } if (kind === 'kostebek') { buildMole(); return moleGeo.helmet; } return (DOGS.has(kind) ? dogGeos(kind) : mouseGeos(kind)).helmet; }

// =====================================================================
// KÖPEKLER (sokak köpeği / buldok asker / Kral Buldok) — farelerle aynı iskelet
// =====================================================================
const DOGS = new Set(['kopek', 'buldok', 'kralbuldok', 'kurtkral', 'rakun', 'tilki', 'ejder', 'kirpi', 'ayi', 'kaplumbaga', 'mamut', 'firtina']);
const dogGeoCache = {};
function dogGeos(kind) {
  if (dogGeoCache[kind]) return dogGeoCache[kind];
  if (kind === 'kurtkral') return (dogGeoCache[kind] = wolfGeos());
  if (kind === 'mamut') return (dogGeoCache[kind] = mamutGeos());
  if (kind === 'firtina' || kind === 'rakun' || kind === 'tilki' || kind === 'ejder' || kind === 'kirpi' || kind === 'ayi' || kind === 'kaplumbaga') return (dogGeoCache[kind] = beastGeos(kind));
  const bull = kind !== 'kopek', king = kind === 'kralbuldok';
  const fur = bull ? (king ? 0xc9a27a : 0xb8a48e) : 0xa86a3a, furL = bull ? 0xeadbc8 : 0xe8c79a, dark = bull ? 0x5a4636 : 0x5a3a20;
  const parts = [
    P(S(.27, 14, 10), fur, [0, .34, 0], [0, 0, 0], [1.1, 1.05, 1]),
    P(S(.19), furL, [0, .31, .11], [0, 0, 0], [1, 1.1, .6]),
    P(S(.28, 16, 12), fur, [0, .74, 0], [0, 0, 0], bull ? [1.15, .9, 1] : [1, .95, 1]),
    P(S(.15, 12, 8), furL, [0, .66, .22], [0, 0, 0], bull ? [1.4, .8, .9] : [1, .8, 1.2]),
    P(S(.06, 8, 6), 0x1b1717, [0, .72, bull ? .35 : .37]),
    P(T(.21, .03, 5, 16), king ? COL.gold : 0xc4322c, [0, .52, .02], [Math.PI / 2, 0, 0]), P(K(.03, .06, 4), 0xd8dce2, [.1, .52, .2], [-.8, 0, 0]), P(K(.03, .06, 4), 0xd8dce2, [-.1, .52, .2], [-.8, 0, 0]), P(C(.04, .04, .02, 8), COL.gold, [0, .46, .22], [Math.PI / 2, 0, 0]),
  ];
  for (const sx of [1, -1]) {
    parts.push(P(S(.068, 8, 6), COL.white, [.11 * sx, .8, .215], [0, 0, 0], [1, 1, .6]), P(S(.048, 8, 6), COL.black, [.112 * sx, .795, .245]), P(S(.018, 6, 4), COL.white, [.1 * sx, .815, .275]), P(B(.1, .025, .02), 0x2a1e18, [.11 * sx, .87, .25], [0, 0, (bull ? -.5 : .3) * sx]));
    if (bull) parts.push(P(S(.1, 10, 8), dark, [.25 * sx, .9, 0], [0, 0, .6 * sx], [1, .5, .9]), P(K(.03, .06, 5), 0xffffff, [.07 * sx, .6, .3], [Math.PI, 0, 0]));
    else parts.push(P(S(.12, 10, 8), dark, [.24 * sx, .78, -.02], [0, 0, .3 * sx], [.5, 1.3, .8]));
  }
  if (kind === 'kopek') parts.push(P(C(.21, .24, .1, 12), 0xc4322c, [0, .53, .02]), P(K(.08, .16, 4), 0xc4322c, [0, .5, .22], [Math.PI / 2 + .3, 0, 0]));
  if (bull) parts.push(P(T(.2, .035, 6, 14), king ? COL.gold : 0x444444, [0, .53, 0], [Math.PI / 2, 0, 0]));
  if (kind === 'buldok') parts.push(P(C(.27, .3, .3, 12, true, .15 * Math.PI, 1.7 * Math.PI), 0x8e909a, [0, .36, 0]));
  if (king) parts.push(P(C(.22, .45, .6, 16, true, .4 * Math.PI, 1.2 * Math.PI), 0x9c1a22, [0, .32, -.03]), P(C(.06, .06, .02, 10), COL.gold, [.12, .5, .25], [Math.PI / 2, 0, 0]));
  const tc = new THREE.CatmullRomCurve3([new THREE.Vector3(0, .25, -.22), new THREE.Vector3(0, .35, -.36), new THREE.Vector3(0, .5, -.38)]);
  parts.push(P(new THREE.TubeGeometry(tc, 8, bull ? .04 : .035, 5), fur));
  const body = merge(parts);
  const leg = merge([P(Cap(.065, .06), fur, [0, -.08, 0]), P(S(.075), furL, [0, -.16, .04], [0, 0, 0], [1, .55, 1.4])]);
  const armL = merge([P(Cap(.06, .1), fur, [0, -.08, 0]), P(S(.065), furL, [0, -.16, 0])]);
  const a = 1.3, dir = [0, Math.cos(a), Math.sin(a)], at = (d) => [0, -.16 + dir[1] * d, dir[2] * d];
  const w = [P(Cap(.06, .1), fur, [0, -.08, 0]), P(S(.065), furL, [0, -.16, 0])];
  if (kind === 'kopek') w.push(P(C(.04, .07, .5, 8), COL.woodD, at(.3), [a, 0, 0]));
  else if (kind === 'buldok') w.push(P(C(.03, .03, .5, 6), COL.woodD, at(.25), [a, 0, 0]), P(S(.12, 8, 6), 0x777a82, at(.55)));
  else { w.push(P(C(.035, .035, .7, 6), COL.gold, at(.35), [a, 0, 0]), P(S(.16, 8, 6), COL.gold, at(.75))); for (let i = 0; i < 6; i++) { const p = at(.75); p[0] += Math.cos(i) * .16; p[1] += Math.sin(i * 2) * .16; w.push(P(K(.04, .1, 4), COL.goldD, p)); } }
  const armR = merge(w);
  let hp;
  if (kind === 'kopek') hp = [P(C(.21, .24, .1, 12), 0xc4322c), P(K(.08, .16, 4), 0xc4322c, [0, -.03, .2], [Math.PI / 2 + .3, 0, 0])];
  else if (kind === 'buldok') hp = [P(new THREE.SphereGeometry(.3, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), 0x8e909a), P(T(.29, .035, 5, 16), 0x5f6570, [0, 0, 0], [Math.PI / 2, 0, 0]), P(K(.05, .14, 6), 0x5f6570, [0, .32, 0])];
  else { hp = [P(C(.2, .18, .13, 10), COL.gold), P(S(.04, 8, 6), 0xd8262e, [0, 0, .2])]; for (let i = 0; i < 5; i++) { const q = i / 5 * Math.PI * 2; hp.push(P(K(.05, .12, 6), COL.gold, [Math.sin(q) * .17, .12, Math.cos(q) * .17])); } }
  // kafa üstü: kask / taç
  const top = kind === 'kopek' ? null : merge(hp.map((q) => ({ ...q, geo: q.geo.clone() })));
  return (dogGeoCache[kind] = { body, leg, armL, armR, helmet: merge(hp), top });
}
// Rakun (maskeli hırsız, çuval), Tilki (turuncu, gür kuyruk), Kertenkele Ejder (yeşil pullu, kanatçıklı boss)
function beastGeos(kind) {
  const R = kind === 'rakun', F = kind === 'tilki', FT = kind === 'firtina', D = kind === 'ejder' || FT, KP = kind === 'kirpi', AY = kind === 'ayi', KB = kind === 'kaplumbaga';
  const fur = R ? 0x8a8d93 : F ? 0xe0782a : KP ? 0x9a7a5a : AY ? 0x6b4426 : KB ? 0x7fae5a : FT ? 0x3a6ad0 : 0x3f8f4a, furL = R ? 0xe2e3e6 : F ? 0xfff3e6 : KP ? 0xeed8b8 : AY ? 0xc79a6a : FT ? 0xbfe4ff : 0xb9d86a, dark = R ? 0x2a2b30 : F ? 0x2a1a10 : KP ? 0x3a2a1a : AY ? 0x2e1d10 : FT ? 0x1c3a80 : 0x1f5a2e;
  const parts = [
    P(S(.27, 14, 10), fur, [0, .34, 0], [0, 0, 0], [1.1, 1.05, D ? 1.2 : 1]), P(S(.19), furL, [0, .31, .11], [0, 0, 0], [1, 1.1, .6]),
    P(S(.26, 16, 12), fur, [0, .74, .02], [0, 0, 0], F ? [.95, .9, 1.05] : D ? [1.1, .85, 1.25] : [1.05, .95, 1]),
    P(S(.13, 12, 8), furL, [0, .66, .24], [0, 0, 0], F ? [.8, .7, 1.6] : D ? [1.3, .6, 1.5] : [1, .8, 1]),
    P(S(.05, 8, 6), 0x1b1717, [0, .7, F ? .44 : D ? .42 : .36]),
  ];
  for (const sx of [1, -1]) {
    const gz = D ? .075 : 0; // ejderin başı uzun: gözler öne
    parts.push(P(S(.066, 8, 6), D ? 0xffd23f : COL.white, [.11 * sx, .8, .225 + gz], [0, 0, 0], [1, 1, .6]), P(S(.044, 8, 6), COL.black, [.112 * sx, .795, .252 + gz]), P(S(.018, 6, 4), COL.white, [.1 * sx, .815, .28 + gz]), P(B(.1, .025, .02), 0x2a1e18, [.11 * sx, .87, .255 + gz], [0, 0, -.45 * sx]));
    if (R) parts.push(P(S(.1, 10, 8), dark, [.1 * sx, .79, .2], [0, 0, 0], [1.2, .55, .6]), P(K(.07, .14, 6), fur, [.17 * sx, 1.0, 0], [0, 0, -.3 * sx]));
    if (F) parts.push(P(K(.08, .2, 6), fur, [.15 * sx, 1.04, 0], [0, 0, -.25 * sx]), P(K(.05, .12, 6), dark, [.16 * sx, 1.08, .02], [0, 0, -.25 * sx]));
    if (D) parts.push(P(K(.06, .22, 6), 0xf2c14e, [.13 * sx, 1.0, -.05], [-.5, 0, -.3 * sx]), P(B(FT ? .72 : .5, .03, .32), FT ? 0x7ac0ff : 0x2f7a3a, [.38 * sx, .62, -.12], [0, 0, .5 * sx]));
  }
  if (R) parts.push(P(S(.2, 10, 8), 0x9c7a4a, [0, .5, -.27], [0, 0, 0], [1, 1.1, .8]), P(T(.07, .02, 4, 10), 0x6e4325, [0, .68, -.25], [Math.PI / 2, 0, 0]));
  if (D) for (let i = 0; i < 5; i++) parts.push(P(K(.05, FT ? .2 : .14, 5), FT ? 0xffe04a : 0xd94a2a, [0, .98 - i * .1, -.05 - i * .07], [-.6, 0, 0]));
  // kirpi: sırtında diken kalkanı
  if (KP) for (let i = 0; i < 26; i++) { const u = i / 26 * Math.PI * 2, v = .3 + (i % 3) * .35, x = Math.sin(u) * Math.cos(v) * .3, y = .5 + Math.sin(v) * .35, z = -Math.abs(Math.cos(u)) * .28 - .02; parts.push(P(K(.035, .2, 4), i % 2 ? 0x3a2a1a : 0x6a5030, [x, y, z], [-1.1 - v * .5, 0, -x * 2])); }
  // kaplumbağa: sırtta altıgen desenli dev kabuk
  if (KB) { parts.push(P(new THREE.SphereGeometry(.44, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0x5a7a3a, [0, .34, -.08], [0, 0, 0], [1, .95, 1.15]), P(T(.43, .04, 5, 18), 0x3f5a2a, [0, .36, -.08], [Math.PI / 2, 0, 0], [1, 1.15, 1])); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; parts.push(P(C(.11, .12, .05, 6), 0x8aa85a, [Math.cos(a) * .24, .66, -.08 + Math.sin(a) * .26], [-.3 * Math.sin(a), 0, .3 * Math.cos(a)])); } parts.push(P(C(.12, .13, .06, 6), 0x9ab86a, [0, .78, -.08])); }
  // ayı: yuvarlak kulaklar, demir göğüslük
  if (AY) { for (const sx of [1, -1]) parts.push(P(S(.08, 8, 6), fur, [.17 * sx, .97, 0])); parts.push(P(C(.29, .31, .26, 12, true, .15 * Math.PI, 1.7 * Math.PI), 0x4a4f58, [0, .4, 0])); }
  // kuyruk: rakunda halkalı, tilkide gür ve beyaz uçlu, ejderde uzun
  const tc = new THREE.CatmullRomCurve3([new THREE.Vector3(0, .25, -.22), new THREE.Vector3(0, .32, -.45), new THREE.Vector3(0, .45, -.6)]);
  parts.push(P(new THREE.TubeGeometry(tc, 10, R ? .07 : F ? .1 : KP || AY ? .04 : .09, 6), fur));
  if (R) for (const t of [.35, .55, .75]) { const q = tc.getPoint(t); parts.push(P(S(.075, 8, 6), dark, [q.x, q.y, q.z])); }
  if (F) { const q = tc.getPoint(1); parts.push(P(S(.11, 8, 6), 0xffffff, [q.x, q.y, q.z])); }
  const body = merge(parts);
  const leg = merge([P(Cap(.065, .06), fur, [0, -.08, 0]), P(S(.075), FT ? 0x2a4ea0 : D ? 0x2f7a3a : furL, [0, -.16, .04], [0, 0, 0], [1, .55, 1.4])]);
  const armL = merge([P(Cap(.06, .1), fur, [0, -.08, 0]), P(S(.065), furL, [0, -.16, 0])]);
  const a = 1.3, dir = [0, Math.cos(a), Math.sin(a)], at = (d) => [0, -.16 + dir[1] * d, dir[2] * d];
  const w = [P(Cap(.06, .1), fur, [0, -.08, 0]), P(S(.065), furL, [0, -.16, 0])];
  if (R) w.push(P(S(.12, 8, 6), 0x9c7a4a, at(.12)));
  if (D) for (let i = 0; i < 3; i++) w.push(P(K(.03, .12, 5), 0xf6efe2, [(i - 1) * .05, -.22, .08], [1.2, 0, 0]));
  const armR = merge(w);
  return { body, leg, armL, armR, helmet: merge([P(S(.01), fur)]), top: null };
}
// Kurt Kral: gri kurt, sivri kulaklar, demir zırh, mor pelerin, dikenli taç, dev topuz
// Buz Mamutu: kahverengi tüylü dev, kıvrık dişler, hortum, sırtında buz
function mamutGeos() {
  const fur = 0x6e4a34, furD = 0x4e3324, ice = 0xa8e2f8, dis = 0xf6ecd2;
  const parts = [P(S(.34, 14, 10), fur, [0, .38, -.04], [0, 0, 0], [1.12, 1.05, 1.15]), P(S(.31, 16, 12), fur, [0, .82, .04], [0, 0, 0], [1.02, 1.05, 1]), P(S(.2, 12, 8), furD, [0, 1.08, .02], [0, 0, 0], [1.05, .8, 1])];
  const eg = (L, r, c) => P(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map((q) => new THREE.Vector3(...q))), 12, r, 7), c);
  parts.push(eg([[0, .78, .3], [0, .6, .46], [0, .4, .48], [0, .28, .58], [0, .34, .68]], .065, fur));
  for (const x of [1, -1]) {
    parts.push(P(S(.055, 8, 6), COL.white, [.13 * x, .9, .28], [0, 0, 0], [1, 1, .6]), P(S(.036, 8, 6), COL.black, [.132 * x, .895, .306]), P(B(.13, .035, .04), 0x2a1a12, [.13 * x, .97, .29], [0, 0, .4 * x]), P(S(.17, 12, 8), furD, [.34 * x, .84, -.02], [0, 0, .25 * x], [.35, 1.15, .95]));
    parts.push(eg([[.13 * x, .7, .28], [.22 * x, .5, .46], [.24 * x, .42, .66], [.14 * x, .55, .8]], .036, dis));
  }
  for (let i = 0; i < 6; i++) parts.push(P(K(.055 + (i % 2) * .025, .24 + (i % 3) * .06, 5), i % 2 ? ice : 0xd8f4ff, [(i % 3 - 1) * .15, .72 - Math.floor(i / 3) * .2, -.36], [-.9, 0, (i % 3 - 1) * -.35]));
  for (let i = 0; i < 9; i++) { const u = i / 9 * Math.PI * 2; parts.push(P(K(.07, .2, 5), furD, [Math.sin(u) * .3, .2, Math.cos(u) * .32 - .04], [Math.PI, 0, 0])); }
  const body = merge(parts), leg = merge([P(C(.1, .11, .2, 9), furD, [0, -.09, 0]), P(S(.03, 6, 4), dis, [.05, -.17, .09]), P(S(.03, 6, 4), dis, [-.05, -.17, .09])]), arm = merge([P(C(.085, .1, .26, 9), furD, [0, -.12, 0]), P(S(.03, 6, 4), dis, [0, -.23, .08])]);
  return { body, leg, armL: arm, armR: arm, helmet: merge([P(S(.01), fur)]), top: null };
}
function wolfGeos() {
  const fur = 0x7d8590, furL = 0xd3d7dd, dark = 0x3f444c, iron = 0x4a4f58;
  const parts = [
    P(S(.28, 14, 10), fur, [0, .34, 0], [0, 0, 0], [1.1, 1.05, 1]),
    P(C(.28, .31, .32, 12, true, .15 * Math.PI, 1.7 * Math.PI), iron, [0, .38, 0]),
    P(S(.28, 16, 12), fur, [0, .76, 0], [0, 0, 0], [1, .95, 1.05]),
    P(K(.13, .32, 10), furL, [0, .68, .33], [Math.PI / 2, 0, 0]),
    P(S(.055, 8, 6), 0x1b1717, [0, .69, .5]),
    P(C(.22, .45, .6, 16, true, .4 * Math.PI, 1.2 * Math.PI), 0x5b2a86, [0, .32, -.03]),
  ];
  for (const sx of [1, -1]) {
    parts.push(P(S(.05, 8, 6), 0xf2c14e, [.11 * sx, .83, .23]), P(S(.022, 6, 4), COL.black, [.11 * sx, .83, .27]), P(B(.1, .025, .02), dark, [.1 * sx, .9, .24], [0, 0, -.4 * sx]));
    parts.push(P(K(.09, .26, 6), fur, [.17 * sx, 1.05, -.03], [0, 0, -.25 * sx]), P(K(.05, .16, 6), dark, [.17 * sx, 1.03, .0], [0, 0, -.25 * sx]));
    parts.push(P(S(.12, 8, 6), iron, [.27 * sx, .6, 0], [0, 0, 0], [1, .7, 1]));
  }
  const tc = new THREE.CatmullRomCurve3([new THREE.Vector3(0, .25, -.22), new THREE.Vector3(0, .3, -.45), new THREE.Vector3(0, .42, -.6)]);
  parts.push(P(new THREE.TubeGeometry(tc, 8, .07, 6), fur));
  const body = merge(parts);
  const leg = merge([P(Cap(.07, .06), fur, [0, -.08, 0]), P(S(.08), dark, [0, -.16, .04], [0, 0, 0], [1, .55, 1.4])]);
  const armL = merge([P(Cap(.065, .1), fur, [0, -.08, 0]), P(S(.07), dark, [0, -.16, 0])]);
  const a = 1.3, dir = [0, Math.cos(a), Math.sin(a)], at = (d) => [0, -.16 + dir[1] * d, dir[2] * d];
  const w = [P(Cap(.065, .1), fur, [0, -.08, 0]), P(S(.07), dark, [0, -.16, 0]), P(C(.04, .06, .8, 8), COL.woodD, at(.35), [a, 0, 0]), P(S(.18, 10, 8), iron, at(.8))];
  for (let i = 0; i < 7; i++) { const p = at(.8); p[0] += Math.cos(i * .9) * .18; p[1] += Math.sin(i * 1.7) * .18; p[2] += Math.sin(i * .9) * .05; w.push(P(K(.045, .12, 4), 0x9298a2, p)); }
  const armR = merge(w);
  const hp = [P(C(.2, .18, .12, 10), iron), P(S(.04, 8, 6), 0x9b4dd6, [0, 0, .2])];
  for (let i = 0; i < 6; i++) { const q = i / 6 * Math.PI * 2; hp.push(P(K(.045, .16, 5), 0x9298a2, [Math.sin(q) * .17, .13, Math.cos(q) * .17])); }
  return { body, leg, armL, armR, helmet: merge(hp), top: merge(hp.map((q) => ({ ...q, geo: q.geo.clone() }))) };
}

// Kuzgun: uçan hırsız. legs = ayaklar, wings = kanat pivotları

const crowGeos = {};
export function buildCrow(kind = 'kuzgun') {
  let crowGeo = crowGeos[kind];
  if (!crowGeo) {
    const eagle = kind === 'kartal', bat = kind === 'yarasa', blk = eagle ? 0x6b4423 : bat ? 0x3a2a4a : 0x23232b, blkL = eagle ? 0x8a5a2e : bat ? 0x5a3a6a : 0x3a3a48;
    const body = merge([
      P(S(.26, 14, 10), blk, [0, .35, 0], [0, 0, 0], [1, .95, 1.25]), P(S(.2, 14, 10), blk, [0, .68, .12]),
      P(K(.07, .22, 8), 0xf2a23c, [0, .64, .36], [Math.PI / 2, 0, 0]),
      P(S(.05, 8, 6), 0xffffff, [.09, .73, .27]), P(S(.05, 8, 6), 0xffffff, [-.09, .73, .27]), P(S(.025, 6, 4), COL.black, [.09, .73, .31]), P(S(.025, 6, 4), COL.black, [-.09, .73, .31]),
      P(new THREE.SphereGeometry(.21, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), eagle ? 0xffffff : COL.steelD, [0, .78, .1]),
      P(B(.3, .04, .32), blkL, [0, .34, -.38], [.3, 0, 0]), P(S(.14, 8, 6), 0xd9c08a, [0, .3, -.15], [0, 0, 0], [1, .8, 1]),
      ...(bat ? [P(K(.07, .2, 5), blk, [.12, .95, .08], [0, 0, -.3]), P(K(.07, .2, 5), blk, [-.12, .95, .08], [0, 0, .3]), P(S(.04, 6, 4), 0xff3a4a, [.08, .74, .3]), P(S(.04, 6, 4), 0xff3a4a, [-.08, .74, .3])] : []),
      ...(eagle ? [P(S(.205, 14, 10), 0xf6f2ea, [0, .68, .12]), P(K(.09, .26, 8), 0xf2c14e, [0, .62, .38], [Math.PI / 2 + .3, 0, 0])] : []),
    ]);
    const wing = bat ? merge([P(B(.6, .03, .34), blkL, [.3, 0, 0]), P(K(.12, .3, 3), blk, [.62, 0, -.08], [0, 0, Math.PI / 2])]) : merge([P(B(.5, .04, .3), blkL, [.25, 0, 0]), P(B(.3, .035, .22), blk, [.55, 0, -.04])]);
    const leg = merge([P(C(.02, .02, .14, 5), 0xf2a23c, [0, -.07, 0]), P(B(.08, .02, .1), 0xf2a23c, [0, -.14, .03])]);
    const helmet = merge([P(new THREE.SphereGeometry(.21, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), COL.steelD)]);
    crowGeo = crowGeos[kind] = { body, wing, leg, helmet };
  }
  const g = crowGeo, mat = vcMat({ emissive: 0xffffff, emissiveIntensity: 0 });
  const root = grp(), body = grp(); root.add(body); body.add(isaret(mesh(g.body, mat, false), kind));
  const legs = []; for (const sx of [1, -1]) { const pv = grp(.08 * sx, .16, 0); pv.add(isaret(mesh(g.leg, mat, false), kind + '_ayak')); body.add(pv); legs.push(pv); }
  const wings = []; for (const sx of [1, -1]) { const pv = grp(.2 * sx, .45, 0); const m = isaret(mesh(g.wing, mat, false), kind + '_kanat'); m.scale.x = sx; pv.add(m); body.add(pv); wings.push(pv); }
  const armR = grp(0, 0, 0), armL = grp(0, 0, 0); body.add(armR, armL);
  const shadow = blobShadow(.34); root.add(shadow);
  return { root, body, legs, armR, armL, mat, shadow, wings };
}
// Köstebek: kazıcı hırsız (madenci kask + fener, kocaman pençeler)
let moleGeo = null;
// Kuşatma araçları (Koçbaşı, Mancınık): fareler değil, tekerlekli ahşap makineler. Flow resimleriyle aynı tasarım.
const siegeGeos = {};
export function buildSiege(kind) {
  const W = 0x8a5a32, WL = 0xb07a45, WD = 0x5e3a1e, IR = 0x6b6f78, RP = 0xc9a66b, MG = 0x9aa0a6, MP = 0xff9fb0;
  if (!siegeGeos[kind]) {
    const p = [];
    // şasi ve iki dingil
    p.push(P(B(.95, .14, 1.7), W, [0, .42, 0]), P(B(.12, .12, 1.8), WD, [.42, .36, 0]), P(B(.12, .12, 1.8), WD, [-.42, .36, 0]));
    for (const z of [-.55, .55]) p.push(P(C(.05, .05, 1.15, 8), WD, [0, .3, z], [0, 0, Math.PI / 2]));
    // fare sürücü kafaları
    const fare = (x, y, z) => { p.push(P(S(.14, 10, 8), MG, [x, y, z]), P(S(.07, 8, 6), MG, [x + .1, y + .1, z], [0, 0, 0], [1, 1, .5]), P(S(.07, 8, 6), MG, [x - .1, y + .1, z], [0, 0, 0], [1, 1, .5]),
      P(S(.03, 6, 4), MP, [x, y - .01, z + .14]), P(S(.022, 6, 4), 0x111111, [x + .05, y + .04, z + .11]), P(S(.022, 6, 4), 0x111111, [x - .05, y + .04, z + .11])); };
    if (kind === 'koc') {
      // eğimli ahşap çatı
      for (const sx of [1, -1]) p.push(P(B(.62, .07, 1.6), WL, [sx * .27, 1.18, -.05], [0, 0, -sx * .62]));
      p.push(P(B(.08, .1, 1.62), WD, [0, 1.38, -.05]));
      for (const x of [.42, -.42]) for (const z of [-.68, .58]) p.push(P(B(.09, .78, .09), WD, [x, .82, z]));
      // asılı kütük ve koç başı
      p.push(P(C(.15, .15, 1.9, 10), 0x7a5230, [0, .78, .15], [Math.PI / 2, 0, 0]));
      for (const z of [-.45, .45]) p.push(P(C(.012, .012, .4, 4), RP, [0, 1.0, z]));
      p.push(P(S(.21, 12, 10), IR, [0, .78, 1.12], [0, 0, 0], [1, 1, 1.1]), P(K(.15, .2, 10), IR, [0, .78, 1.34], [Math.PI / 2, 0, 0]));
      for (const sx of [1, -1]) p.push(P(T(.12, .04, 6, 12, Math.PI * 1.3), 0xd8c9a8, [sx * .17, .86, 1.08], [0, sx * Math.PI / 2, 0]));
      // kirli gri bayrak
      p.push(P(C(.02, .02, .7, 5), WD, [.3, 1.6, -.7]), P(B(.02, .26, .36), 0x8e8a80, [.3, 1.8, -.52]));
      fare(.2, .66, -.55); fare(-.22, .66, -.35);
    } else {
      // mancınık: iki yan dikme, kol, kepçede taş, karşı ağırlık
      for (const sx of [.32, -.32]) p.push(P(B(.1, .9, .1), WD, [sx, .9, .1], [-.25, 0, 0]), P(B(.1, .7, .1), WD, [sx, .8, -.35], [.35, 0, 0]));
      p.push(P(C(.05, .05, .8, 8), IR, [0, 1.28, 0], [0, 0, Math.PI / 2]));
      p.push(P(B(.3, .3, .3), 0x4a4a52, [0, .72, -.2]));
      for (const sx of [1, -1]) p.push(P(T(.06, .02, 5, 10), RP, [sx * .32, 1.0, .05], [Math.PI / 2, 0, 0]));
      p.push(P(C(.03, .03, .9, 5), WD, [.38, 1.25, -.75]), P(B(.02, .24, .34), 0x8e8a80, [.38, 1.5, -.58]));
      fare(.28, .66, .62);
    }
    const geo = merge(p);
    const wheel = merge([P(C(.27, .27, .1, 14), WD, [0, 0, 0], [0, 0, Math.PI / 2]), P(T(.27, .035, 5, 16), IR, [0, 0, 0], [0, Math.PI / 2, 0]),
      P(B(.11, .48, .05), WL, [0, 0, 0]), P(B(.11, .05, .48), WL, [0, 0, 0]), P(C(.07, .07, .14, 8), IR, [0, 0, 0], [0, 0, Math.PI / 2])]);
    const arm = kind === 'mancinik' ? merge([P(B(.1, .1, 1.45), W, [0, 0, .45]), P(C(.16, .12, .12, 10, false), WD, [0, .05, 1.15]), P(S(.13, 10, 8), 0x9a9a9a, [0, .16, 1.15])]) : merge([P(S(.01, 4, 3), W)]);
    siegeGeos[kind] = { geo, wheel, arm };
  }
  const g = siegeGeos[kind], mat = vcMat({ emissive: 0xffffff, emissiveIntensity: 0 });
  const root = grp(), body = grp(); root.add(body); body.add(isaret(mesh(g.geo, mat), kind));
  const legs = [];
  for (const z of [-.55, .55]) { const pv = grp(0, .3, z); for (const x of [.6, -.6]) { const w = isaret(mesh(g.wheel, mat), 'kusatma_teker'); w.position.x = x; pv.add(w); } root.add(pv); legs.push(pv); }
  const armR = grp(0, 1.28, 0); armR.add(isaret(mesh(g.arm, mat), kind + '_kol')); armR.rotation.x = kind === 'mancinik' ? -.55 : 0; body.add(armR);
  const armL = grp(); body.add(armL);
  const shadow = blobShadow(.95); root.add(shadow);
  return { root, body, legs, armR, armL, mat, shadow, siege: true };
}

export function buildMole() {
  if (!moleGeo) {
    const br = 0x6b4a33, brL = 0xb58a66;
    const body = merge([
      P(S(.3, 14, 10), br, [0, .36, 0], [0, 0, 0], [1.05, 1, 1]), P(S(.2), brL, [0, .32, .13], [0, 0, 0], [1, 1.1, .6]),
      P(S(.26, 14, 10), br, [0, .72, .03]), P(S(.07, 8, 6), 0xff8fa3, [0, .68, .3]), P(S(.12, 10, 8), brL, [0, .66, .2], [0, 0, 0], [1, .8, 1]),
      P(S(.03, 6, 4), COL.black, [.08, .77, .23]), P(S(.03, 6, 4), COL.black, [-.08, .77, .23]),
      P(new THREE.SphereGeometry(.27, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), 0xf2c14e, [0, .82, 0]), P(T(.27, .03, 5, 16), 0xc9922a, [0, .82, 0], [Math.PI / 2, 0, 0]),
      P(C(.06, .07, .08, 10), 0xdddddd, [0, .95, .22], [Math.PI / 2.4, 0, 0]), P(S(.045, 8, 6), 0xfff3a0, [0, .96, .27]),
    ]);
    const leg = merge([P(Cap(.06, .05), br, [0, -.08, 0]), P(S(.07), 0xff8fa3, [0, -.15, .04], [0, 0, 0], [1, .5, 1.4])]);
    const claw = [P(Cap(.06, .08), br, [0, -.07, 0]), P(S(.09, 8, 6), 0xff8fa3, [0, -.16, .02], [0, 0, 0], [1.2, .6, 1])];
    for (let i = 0; i < 3; i++) claw.push(P(K(.025, .12, 5), 0xf6efe2, [(i - 1) * .05, -.2, .1], [1.2, 0, 0]));
    const arm = merge(claw);
    const helmet = merge([P(new THREE.SphereGeometry(.27, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), 0xf2c14e), P(T(.27, .03, 5, 16), 0xc9922a, [0, 0, 0], [Math.PI / 2, 0, 0])]);
    moleGeo = { body, leg, arm, helmet };
  }
  const g = moleGeo, mat = vcMat({ emissive: 0xffffff, emissiveIntensity: 0 });
  const root = grp(), body = grp(); root.add(body); body.add(isaret(mesh(g.body, mat, false), 'kostebek'));
  const legs = []; for (const sx of [1, -1]) { const pv = grp(.12 * sx, .18, 0); pv.add(isaret(mesh(g.leg, mat, false), 'kostebek_bacak')); root.add(pv); legs.push(pv); }
  const armR = grp(.26, .45, .05); armR.add(isaret(mesh(g.arm, mat, false), 'kostebek_kol')); body.add(armR);
  const armL = grp(-.26, .45, .05); armL.add(isaret(mesh(g.arm, mat, false), 'kostebek_kol')); armL.rotation.z = -.3; body.add(armL);
  const shadow = blobShadow(.4); root.add(shadow);
  return { root, body, legs, armR, armL, mat, shadow };
}

export function buildDog(kind) {
  const g = dogGeos(kind), mat = vcMat({ emissive: 0xffffff, emissiveIntensity: 0 });
  const root = grp(); const body = grp(); root.add(body);
  body.add(isaret(mesh(g.body, mat, false), kind));
  if (g.top) { const t = isaret(mesh(g.top, mat, false), 'dt_' + kind); t.position.set(0, kind === 'kralbuldok' ? 1.0 : (kind === 'kurtkral' ? 1.02 : .88), 0); body.add(t); }
  const legs = [];
  for (const sx of [1, -1]) { const pv = grp(.12 * sx, .2, 0); pv.add(isaret(mesh(g.leg, mat, false), kind + '_bacak')); root.add(pv); legs.push(pv); }
  const armR = grp(.26, .46, .05); armR.add(isaret(mesh(g.armR, mat, false), kind + '_kolR')); body.add(armR);
  const armL = grp(-.26, .46, 0); armL.add(isaret(mesh(g.armL, mat, false), kind + '_kolL')); armL.rotation.z = -.3; body.add(armL);
  const shadow = blobShadow(.4); root.add(shadow);
  return { root, body, legs, armR, armL, mat, shadow };
}

// =====================================================================
// EŞYALAR
// =====================================================================
export function yarnGeo(r = .12) {
  return merge([P(S(r, 14, 10), COL.yarn), P(T(r * .98, r * .1, 4, 20), COL.yarnD, [0, 0, 0], [.6, 0, 0]), P(T(r * .98, r * .1, 4, 20), COL.yarnD, [0, 0, 0], [-.5, .9, 0]), P(T(r * .98, r * .1, 4, 20), COL.yarnD, [0, 0, 0], [1.5, .3, 0])]);
}
export function kilcikGeo() {
  const p = [P(B(.38, .035, .035), COL.bone), P(S(.08, 10, 8), COL.bone, [.22, 0, 0], [0, 0, 0], [1.1, .8, .55]), P(K(.075, .11, 3), COL.bone, [-.23, 0, 0], [0, 0, Math.PI / 2]),
    P(S(.016, 6, 4), COL.black, [.24, .03, .04])];
  for (let i = 0; i < 5; i++) p.push(P(B(.03, .03, .17 - Math.abs(i - 2) * .02), COL.bone, [-.12 + i * .065, 0, 0], [0, -.25, 0]));
  return merge(p);
}
export function coinGeo() {
  return merge([P(C(.17, .17, .06, 18), COL.gold), P(C(.115, .115, .065, 18), COL.goldD), P(C(.06, .07, .07, 10), 0xf7d77a, [0, 0, 0], [0, 0, 0], [1.4, 1, .8])]);
}
export const coinMat = () => new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .35, roughness: .35, emissive: 0x4a3200, emissiveIntensity: .6 });

// Tırmalama kulesi (okçu kulesi karşılığı)
export function buildCatTree() {
  // Yumakçı kulesi: taş kaide, ahşap ayaklar, korkuluklu seyir platformu, yumak sepeti ve bayrak
  const wood = 0x9c6a3c, woodD = 0x6e4325, stone = 0xa9a59c, stoneD = 0x8a867e, red = 0xc4322c;
  const p = [P(C(.66, .74, .42, 10), stone, [0, .21, 0]), P(T(.7, .05, 5, 20), stoneD, [0, .42, 0], [Math.PI / 2, 0, 0])];
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; p.push(P(B(.22, .14, .16), i % 2 ? stoneD : 0xb8b4ab, [Math.cos(a) * .66, .12, Math.sin(a) * .66], [0, -a, 0])); }
  for (const [x, z] of [[-.36, -.36], [.36, -.36], [-.36, .36], [.36, .36]]) p.push(P(B(.12, 1.6, .12), wood, [x, 1.2, z]));
  for (const y of [.9, 1.5]) { p.push(P(B(.82, .07, .07), woodD, [0, y, .36]), P(B(.82, .07, .07), woodD, [0, y, -.36]), P(B(.07, .07, .82), woodD, [.36, y, 0]), P(B(.07, .07, .82), woodD, [-.36, y, 0])); }
  p.push(P(B(1.3, .12, 1.3), wood, [0, 2.0, 0]), P(B(1.36, .05, 1.36), woodD, [0, 1.93, 0]));
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; for (const t of [-.5, 0, .5]) { const cx = Math.cos(a) * .6 - Math.sin(a) * t, cz = Math.sin(a) * .6 + Math.cos(a) * t; p.push(P(B(.07, .26, .07), woodD, [cx, 2.19, cz])); } }
  p.push(P(B(1.28, .06, .06), wood, [0, 2.32, .6]), P(B(1.28, .06, .06), wood, [0, 2.32, -.6]), P(B(.06, .06, 1.28), wood, [.6, 2.32, 0]), P(B(.06, .06, 1.28), wood, [-.6, 2.32, 0]));
  // v101: çapraz destekler, merdiven, fener, halat
  for (const [ax, az, ry] of [[0, .36, 0], [0, -.36, 0], [.36, 0, Math.PI / 2], [-.36, 0, Math.PI / 2]]) { p.push(P(B(.05, .78, .05), woodD, [ax, 1.2, az], [0, ry, .75]), P(B(.05, .78, .05), woodD, [ax, 1.2, az], [0, ry, -.75])); }
  for (const sx of [-.12, .12]) p.push(P(B(.04, 1.9, .04), wood, [sx, 1.0, .5], [-.12, 0, 0]));
  for (let i = 0; i < 7; i++) p.push(P(B(.26, .035, .035), woodD, [0, .3 + i * .25, .52 - i * .03 + .02]));
  p.push(P(C(.06, .06, .12, 6), 0x2a2420, [-.42, 2.26, .42]), P(S(.06, 8, 6), 0xffc94a, [-.42, 2.26, .42]), P(K(.07, .08, 6), 0x2a2420, [-.42, 2.36, .42]));
  p.push(P(T(.09, .03, 5, 12), 0xc9a06a, [.5, 2.12, -.42], [Math.PI / 2, 0, 0]), P(T(.07, .03, 5, 12), 0xc9a06a, [.5, 2.16, -.42], [Math.PI / 2, 0, 0]));
  // köşede yumak sepeti
  p.push(P(C(.17, .13, .2, 10), 0xc99a5e, [.42, 2.16, .42]), P(S(.08, 8, 6), 0xff7fb0, [.38, 2.3, .4]), P(S(.07, 8, 6), 0x7fb0ff, [.47, 2.29, .46]), P(S(.065, 8, 6), 0xffd23f, [.44, 2.33, .36]));
  // bayrak
  p.push(P(C(.025, .025, 1.0, 5), woodD, [-.55, 2.55, -.55]), P(B(.34, .22, .02), red, [-.38, 2.92, -.55]), P(K(.05, .1, 5), COL.gold || 0xf2c14e, [-.55, 3.1, -.55]));
  const m = mesh(merge(p), vcMat()); m.receiveShadow = true; return m;
}

// Tezgah: tenteli pazar tezgahı
export function buildTezgah() {
  const p = [P(B(2.1, .1, .85), 0xa8743f, [0, .78, 0]), P(B(2.1, .5, .06), 0x8d5c2f, [0, .5, .4])];
  for (const x of [-.95, .95]) for (const z of [-.35, .35]) p.push(P(B(.1, .78, .1), 0x7a5230, [x, .39, z]));
  for (const x of [-1, 1]) p.push(P(B(.09, 2.2, .09), 0x7a5230, [x, 1.1, -.4]), P(B(.07, 1.7, .07), 0x7a5230, [x, .85, .45]));
  for (let i = 0; i < 9; i++) p.push(P(B(.26, .05, 1.15), i % 2 ? 0xffffff : 0xd8342c, [-1.04 + i * .26, 2.02, .02], [-.32, 0, 0]));
  for (let i = 0; i < 9; i++) p.push(P(K(.13, .16, 3), i % 2 ? 0xffffff : 0xd8342c, [-1.04 + i * .26, 1.76, .58], [Math.PI, 0, 0]));
  // v102: tezgahta ürün kasaları (elma, havuç, marul, ekmek), terazi, asılı tabela ve fener
  const urun = [[0xe0303a, 'top'], [0xf08a2c, 'top'], [0x6fbf4a, 'top'], [0xd9a05a, 'ekmek']];
  urun.forEach(([c, t], i) => { const x = -.75 + i * .5; p.push(P(B(.42, .14, .5), 0xc9955a, [x, .9, -.02]), P(B(.44, .03, .52), 0x8a5a35, [x, .97, -.02]));
    for (let j = 0; j < 6; j++) p.push(t === 'ekmek' ? P(Cap(.05, .14), c, [x - .12 + (j % 3) * .12, 1.02, -.12 + Math.floor(j / 3) * .2], [0, 0, Math.PI / 2]) : P(S(.065, 8, 6), c, [x - .12 + (j % 3) * .12, 1.03 + (j % 2) * .02, -.12 + Math.floor(j / 3) * .2])); });
  p.push(P(C(.02, .02, .4, 6), 0x5a5a60, [.9, 1.0, .25]), P(B(.3, .02, .02), 0x5a5a60, [.9, 1.2, .25]), P(C(.08, .06, .03, 10), COL.gold, [.76, 1.08, .25]), P(C(.08, .06, .03, 10), COL.gold, [1.04, 1.12, .25]));
  p.push(P(B(.7, .3, .04), 0xf3e3c3, [0, 1.55, .62]), P(B(.74, .04, .05), 0x7a5230, [0, 1.71, .62]), P(S(.06, 8, 6), 0xd8342c, [-.18, 1.55, .65]), P(S(.06, 8, 6), 0xf08a2c, [0, 1.55, .65]), P(S(.06, 8, 6), 0x6fbf4a, [.18, 1.55, .65]));
  p.push(P(C(.06, .06, .14, 6), 0x2a2420, [-.95, 1.6, .5]), P(S(.06, 8, 6), 0xffc94a, [-.95, 1.6, .5]));
  const m = mesh(merge(p), vcMat()); m.receiveShadow = true; return m;
}

// Ağaç / çalı / taş
const yap = (r) => PARLAK ? yaprak(r) : new THREE.IcosahedronGeometry(r, 1);
export function treeGeo(seed = 0) {
  const r = (a) => ((Math.sin(seed * 91.7 + a * 13.1) * 43758.5) % 1 + 1) % 1;
  const p = [P(C(.16, .24, 1.4, 8), 0x7b5233, [0, .7, 0])];
  for (let i = 0; i < 5; i++) p.push(P(yap(.75 + r(i) * .35), [0x5d9e3c, 0x6fb245, 0x4f8c34][i % 3], [(r(i + 9) - .5) * 1.1, 1.8 + r(i + 3) * .8, (r(i + 5) - .5) * 1.1]));
  // v101: kök kabartısı, dallar, güneş alan açık tepe, bazılarında meyve ya da çiçek
  p.push(P(C(.24, .36, .25, 8), 0x6e4a2e, [0, .12, 0]), P(C(.05, .07, .7, 5), 0x7b5233, [.25, 1.25, .05], [0, 0, -.7]), P(C(.05, .07, .6, 5), 0x7b5233, [-.22, 1.3, -.05], [.2, 0, .7]));
  p.push(P(yap(.5), 0x8fcf5a, [(r(20) - .5) * .4, 2.55 + r(21) * .4, (r(22) - .5) * .4 + .2]));
  const meyve = r(30) < .3 ? [0xe0303a, 0xff8a2c, 0xffd23f][Math.floor(r(31) * 3)] : r(30) > .85 ? 0xffb6d0 : 0;
  if (meyve) for (let i = 0; i < 7; i++) { const a = i * 2.3 + r(40), yy = 1.7 + r(i + 50) * 1.1; p.push(P(S(.09, 6, 4), meyve, [Math.cos(a) * (.85 + r(i + 60) * .2), yy, Math.sin(a) * (.85 + r(i + 60) * .2)])); }
  return merge(p);
}
export function bushGeo(seed = 0) {
  const r = (a) => ((Math.sin(seed * 51.3 + a * 7.7) * 43758.5) % 1 + 1) % 1;
  const p = [];
  for (let i = 0; i < 5; i++) p.push(P(yap(.3 + r(i) * .16), [0x5f9f3a, 0x4f8c34, 0x6fae44][i % 3], [(r(i + 1) - .5) * .85, .28 + r(i + 20) * .08, (r(i + 2) - .5) * .65]));
  p.push(P(yap(.22), 0x8fcf5a, [(r(30) - .5) * .3, .52, (r(31) - .5) * .3 + .1]));
  for (let i = 0; i < 4; i++) p.push(P(K(.05, .14, 4), 0x6fbe4a, [(r(i + 40) - .5) * 1, .5 + r(i + 41) * .1, (r(i + 42) - .5) * .8], [r(i + 43) - .5, 0, r(i + 44) - .5]));
  const fc = [0xff6f91, 0xffd23c, 0xffffff, 0xb07cff][Math.floor(r(9) * 4)];
  for (let i = 0; i < 6; i++) p.push(P(S(.06, 6, 4), fc, [(r(i + 11) - .5) * .9, .45 + r(i + 4) * .2, (r(i + 6) - .5) * .7]));
  return merge(p);
}
export function rockGeo(seed = 0) {
  const r = (a) => ((Math.sin(seed * 31.3 + a * 5.7) * 43758.5) % 1 + 1) % 1;
  // v102: ana kaya + küçük taşlar, tepede yosun, dipte çakıl ve ot
  const p = [P(new THREE.DodecahedronGeometry(.4, 1), 0xa9a49a, [0, .2, 0], [r(1), r(2), 0], [1.2, .7, 1]), P(new THREE.DodecahedronGeometry(.22, 0), 0xbab5ab, [.4, .12, .15], [r(3), 0, r(4)]), P(new THREE.DodecahedronGeometry(.14, 0), 0x96918a, [-.38, .08, .2], [r(5), r(6), 0])];
  p.push(P(S(.26, 8, 6), 0x6f9f4a, [(r(7) - .5) * .2, .42, -.05], [0, 0, 0], [1.3, .3, 1.1]), P(S(.12, 6, 4), 0x7fb05a, [.1, .44, .12], [0, 0, 0], [1.2, .3, 1]));
  for (let i = 0; i < 5; i++) p.push(P(new THREE.DodecahedronGeometry(.045 + r(i + 8) * .04, 0), 0xc8c2b6, [(r(i + 10) - .5) * 1.2, .03, (r(i + 15) - .5) * 1]));
  for (let i = 0; i < 3; i++) p.push(P(K(.04, .2, 4), 0x6fae44, [(r(i + 20) - .5) * 1.1, .1, .35 + r(i + 25) * .2], [r(i + 22) * .4, 0, 0]));
  return merge(p);
}
