// v176: büyük liman: rıhtım, iki iskele, deniz feneri, vinç, antrepo; bağlı gemiler ve açıkta balık tutan sandallar
import * as THREE from 'three';
import { giydir3 } from './liman3d.js?v=177';
import { P, S, C, B, K, T, COL, merge, mesh, vcMat } from './models.js?v=177';
const PI = Math.PI, SG = (r) => new THREE.SphereGeometry(r, 8, 6), BG = (x, y, z) => new THREE.BoxGeometry(x, y, z), TH = [0xb98a55, 0xc99a5e, 0xa8774a], AH = 0x7a4e2a, KREM = 0xfff3d6;
export const LIMAN_ONU = [5.8, 11.6]; // sefer gemisinin kalktığı yer (limana göre)
// ---------- rıhtım ----------
export function limanParca() {
  const p = [P(BG(11.6, .5, 2.9), 0xb9b2a2, [0, -.02, .55]), P(BG(11.7, .1, .16), 0xe8dfca, [0, .27, -.88])];
  for (let i = 0; i < 27; i++) p.push(P(BG(.41, .07, 2.75), TH[i % 3], [-5.6 + i * .431, .27, .58]));
  for (const x of [-2.6, 2.6]) { // iskeleler
    for (let i = 0; i < 17; i++) p.push(P(BG(1.15, .07, .4), TH[(i * 2) % 3], [x, .27, 2.2 + i * .43])); p.push(P(BG(2.1, .07, 1.2), TH[1], [x, .29, 9.2]));
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) p.push(P(new THREE.CylinderGeometry(.08, .09, 1.0, 6), AH, [x + s * .56, .12, 2.6 + i * 1.6]), P(new THREE.CylinderGeometry(.1, .1, .07, 6), KREM, [x + s * .56, .62, 2.6 + i * 1.6]));
    for (const s of [-1, 1]) p.push(P(new THREE.CylinderGeometry(.04, .05, 1.15, 6), 0x3a3f4a, [x + s * .9, .85, 9.65]), P(SG(.13), 0xffe08a, [x + s * .9, 1.5, 9.65]), P(new THREE.ConeGeometry(.17, .14, 6), 0x3a3f4a, [x + s * .9, 1.65, 9.65]));
  }
  // deniz feneri: taş kaide, kırmızı beyaz gövde, balkon, ışık odası
  const f = -4.75, fz = .35; p.push(P(C(.95, 1.1, .5, 14), 0xa9a49a, [f, .5, fz])); for (let i = 0; i < 5; i++) { const a = .78 - i * .075; p.push(P(C(a - .075, a, .72, 14), i % 2 ? 0xd9343c : 0xffffff, [f, 1.1 + i * .72, fz])); }
  p.push(P(C(.68, .55, .14, 14), COL.gold, [f, 4.42, fz]), P(C(.34, .34, .6, 12), 0xffe58a, [f, 4.8, fz]), P(K(.56, .62, 14), 0xd9343c, [f, 5.4, fz]), P(S(.1, 8, 6), COL.gold, [f, 5.76, fz]), P(B(.4, .7, .1), 0x6b4122, [f, 1.0, fz - .78]), P(B(.24, .34, .1), 0xffe08a, [f, 2.4, fz - .62])); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; p.push(P(new THREE.CylinderGeometry(.025, .025, .5, 5), 0x3a3f4a, [f + Math.sin(a) * .5, 4.74, fz + Math.cos(a) * .5])); }
  // antrepo: mavi çatılı depo, yük kapısı
  p.push(P(B(2.5, 1.5, 1.7), 0xf2e6cb, [4.35, 1.05, .1]), P(B(2.6, .2, 1.8), 0x9a7652, [4.35, .4, .1])); for (const s of [-1, 1]) p.push(P(B(2.85, .12, 1.3), 0x2f5fc4, [4.35, 2.1, .1 + s * .5], [s * .62, 0, 0])); p.push(P(B(2.9, .14, .18), COL.gold, [4.35, 2.48, .1]), P(B(.95, 1.0, .08), 0x8a5a35, [4.35, .85, .98]), P(B(.06, 1.0, .1), KREM, [4.35, .85, .99]), P(B(.42, .4, .08), 0xffe08a, [3.45, 1.15, .97]), P(B(.42, .4, .08), 0xffe08a, [5.25, 1.15, .97]), P(B(.7, .9, .08), 0x8a5a35, [4.35, .8, -.78]));
  // vinç
  p.push(P(C(.42, .5, .3, 10), 0x6d6f78, [1.15, .45, 1.35]), P(BG(.2, 2.6, .2), AH, [1.15, 1.75, 1.35]), P(BG(.16, .16, 2.5), AH, [1.15, 3.0, 2.0], [-.28, 0, 0]), P(BG(.1, .1, 1.5), 0x9a6236, [1.15, 2.35, 1.85], [-.95, 0, 0]), P(new THREE.CylinderGeometry(.018, .018, 1.5, 4), 0x3a3f4a, [1.15, 2.55, 3.1]), P(BG(.46, .4, .46), 0xc08a50, [1.15, 1.65, 3.1]), P(BG(.5, .06, .5), 0x7a4e2a, [1.15, 1.65, 3.1]));
  // yükler: sandık, fıçı, çuval, halat, ağ
  for (const [x, z, s, c] of [[-1.0, 0, .55, 0xc08a50], [-.4, -.1, .5, 0xb57a42], [-.75, .02, .45, 0xd0a063], [2.35, 1.3, .5, 0xb57a42]]) { const y = x === -.75 ? .78 : .3; p.push(P(BG(s, s, s), c, [x, y + s / 2, z]), P(BG(s + .03, .06, s + .03), 0x7a4e2a, [x, y + s / 2, z])); }
  for (const [x, z] of [[-2.3, .1], [-1.9, -.25], [.25, -.3], [2.6, .1]]) p.push(P(new THREE.CylinderGeometry(.2, .2, .5, 10), 0x9c6a3a, [x, .55, z]), P(new THREE.CylinderGeometry(.215, .215, .06, 10), 0x5a5f68, [x, .62, z]));
  for (const [x, z] of [[.7, .1], [.95, -.15]]) p.push(P(SG(.24), 0xe8d3a2, [x, .47, z], [0, 0, 0], [1, .8, .85])); p.push(P(new THREE.TorusGeometry(.22, .06, 5, 12), 0xd8c08a, [-3.2, .36, 1.5], [PI / 2, 0, 0]), P(new THREE.TorusGeometry(.18, .055, 5, 12), 0xd8c08a, [-3.2, .46, 1.5], [PI / 2, 0, 0]));
  // bayraklı ip
  for (const x of [-3.2, 3.0]) p.push(P(new THREE.CylinderGeometry(.04, .05, 2.5, 6), AH, [x, 1.5, -.7]), P(SG(.08), COL.gold, [x, 2.78, -.7])); for (let i = 0; i < 11; i++) { const u = (i + .5) / 11, x = -3.2 + 6.2 * u; p.push(P(BG(.6, .025, .025), 0x5a3a20, [x, 2.66 - Math.sin(u * PI) * .55, -.7], [0, 0, -Math.cos(u * PI) * .27]), P(new THREE.ConeGeometry(.15, .32, 3), [0xd9343c, 0xf2c14e, 0x3b8fd8, 0x5fb84a][i % 4], [x, 2.5 - Math.sin(u * PI) * .55, -.7], [PI, 0, 0], [1, 1, .2])); }
  return p;
}
// ---------- gemiler (burun +z) ----------
// tekne gövdesi: üstten görünüşü kavisli, burnu sivri; altı daralır
const tekne = (L, W, H, dar = .62, kalk = .16) => {
  const z0 = -L / 2, N = [[0, 1], [.12, 1.02], [.3, 1.04], [.5, 1], [.66, .84], [.8, .6], [.91, .32], [1, .03]], g = new THREE.BufferGeometry(), v = [], ix = [], n = N.length;
  for (const [t, w] of N) { const z = z0 + t * L, y = H + kalk * H * 2 * Math.pow(Math.max(0, t - .45) / .55, 2), zb = z0 + t * L * .9 + L * .02; v.push(-w * W / 2, y, z, w * W / 2, y, z, w * W / 2 * dar, 0, zb, -w * W / 2 * dar, 0, zb); }
  for (let i = 0; i < n - 1; i++) { const a = i * 4, b = a + 4; ix.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2, a + 3, a + 2, b + 2, a + 3, b + 2, b + 3, a, a + 3, b, b, a + 3, b + 3); } ix.push(0, 1, 2, 0, 2, 3);
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(n * 8).fill(0), 2)); g.setIndex(ix); const d = g.toNonIndexed(); d.computeVertexNormals(); d.setIndex([...Array(d.attributes.position.count).keys()]); return d;
};
const govde = (p, L, W, H, r1, r2) => p.push(P(tekne(L, W, H), r1, [0, -.12, 0]), P(tekne(L * 1.02, W * 1.07, .11, .97, .16 * H / .11), r2, [0, H - .17, 0]), P(tekne(L * .88, W * .82, .04, 1, .1 * H / .04), 0xd9ab6c, [0, H - .07, -L * .02]));
const yelken = (p, z, y, w, h, c, s) => { p.push(P(new THREE.CylinderGeometry(.045, .06, y, 6), AH, [0, y / 2 + .2, z]), P(BG(w * 1.08, .06, .06), AH, [0, y * .93, z + .08]), P(BG(w * 1.04, .05, .05), AH, [0, y * .93 - h, z + .1])); for (let i = 0; i < 5; i++) p.push(P(BG(w / 5 + .005, h, .05), i % 2 ? s : c, [(i - 2) * w / 5, y * .93 - h / 2, z + .16 - Math.abs(i - 2) * .035])); p.push(P(BG(.03, .2, .42), s, [0, y + .28, z - .18])); };
export const GEMI = {
  kalyon: () => { const p = []; govde(p, 4.8, 1.35, .82, 0x7a4526, COL.gold); p.push(P(BG(1.3, .62, 1.1), 0x8a5230, [0, 1.05, -1.65]), P(BG(1.42, .09, 1.2), COL.gold, [0, 1.38, -1.65]), P(BG(.95, .28, .05), 0xffe08a, [0, 1.08, -2.21]), P(tekne(4.7, 1.36, .14, .97, .9), 0x2f5fc4, [0, .3, 0])); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.push(P(BG(.05, .16, .2), 0x3a2a1a, [s * .69, .6, -1.1 + i * .75])); yelken(p, .65, 3.7, 1.75, 1.5, KREM, 0x3b6fd0); yelken(p, -.75, 3.2, 1.5, 1.25, KREM, 0x3b6fd0); p.push(P(new THREE.CylinderGeometry(.035, .05, 1.1, 5), AH, [0, .98, 2.6], [1.15, 0, 0])); return p; },
  balikci: () => { const p = []; govde(p, 2.9, .95, .55, 0xffffff, 0xd9343c); p.push(P(tekne(2.8, .9, .1, .97, .6), 0x2f7fc4, [0, .12, 0]), P(BG(.62, .6, .7), 0xf6ecd6, [0, .8, -.55]), P(BG(.76, .08, .84), 0xd9343c, [0, 1.13, -.55]), P(BG(.44, .24, .04), 0x9fdcf2, [0, .88, -.18]), P(new THREE.CylinderGeometry(.03, .04, 1.3, 5), AH, [0, 1.05, .35]), P(BG(.03, .16, .3), 0xf2c14e, [0, 1.65, .2])); for (const [x, z] of [[-.2, .2], [.2, .3], [0, .75]]) p.push(P(SG(.13), 0x8fc7e0, [x, .56, z], [0, 0, 0], [1.4, .6, .8])); return p; },
  yelkenli: () => { const p = []; govde(p, 2.7, .85, .5, 0x2f8f8a, KREM); yelken(p, .1, 2.6, 1.15, 1.35, 0xffffff, 0xe0731e); p.push(P(BG(.5, .26, .6), 0xc99a5e, [0, .58, -.75])); return p; },
  yuk: () => { const p = []; govde(p, 4.6, 1.4, .75, 0x2b3a56, 0xf2c14e); p.push(P(tekne(4.45, 1.36, .13, .97, .6), 0xc4322c, [0, .22, 0]), P(BG(1.05, .75, 1.0), 0xffffff, [0, 1.05, -1.45]), P(BG(1.2, .09, 1.15), 0xc4322c, [0, 1.46, -1.45]), P(BG(.85, .26, .04), 0x9fdcf2, [0, 1.15, -.93]), P(new THREE.CylinderGeometry(.2, .24, .85, 10), 0xc4322c, [0, 1.9, -1.6]), P(new THREE.CylinderGeometry(.21, .21, .2, 10), KREM, [0, 2.0, -1.6])); for (const [x, z, y, c] of [[-.3, -.3, 0, 0xc08a50], [.3, -.3, 0, 0x5f9e4a], [-.3, .35, 0, 0x3b8fd8], [.3, .35, 0, 0xc08a50], [0, 0, .5, 0xe0a03a]]) p.push(P(BG(.52, .48, .52), c, [x, .93 + y, z]), P(BG(.54, .05, .54), 0x7a4e2a, [x, .93 + y, z])); return p; },
  kirmizi: () => { const p = []; govde(p, 2.6, .85, .5, 0xb8323a, KREM); yelken(p, .05, 2.4, 1.1, 1.2, 0xffe9b0, 0xb8323a); return p; },
  tuccar: () => { const p = []; govde(p, 4.4, 1.35, .8, 0x6b2f7a, COL.gold); yelken(p, .5, 3.6, 1.8, 1.6, 0xfff3d6, 0x7a2a8a); yelken(p, -.85, 2.9, 1.3, 1.1, 0xfff3d6, 0x7a2a8a); for (const [x, z, c] of [[-.3, -1.5, 0xc08a50], [.3, -1.5, 0xf2c14e], [0, 1.2, 0xc08a50]]) p.push(P(BG(.42, .4, .42), c, [x, .95, z])); return p; },
  sefer: () => { const p = []; govde(p, 3.0, .95, .55, 0x8a5a35, KREM); yelken(p, .1, 2.8, 1.3, 1.45, 0xffffff, 0xd9343c); p.push(P(BG(.4, .34, .4), 0xc08a50, [0, .62, -.8])); return p; },
  // sandal: kürekli kayık, içinde olta tutan kedi
  sandal: (r, k) => { const p = [P(tekne(2.0, .72, .3), r, [0, -.05, .1]), P(tekne(2.04, .77, .07, .97, .7), KREM, [0, .21, .1]), P(tekne(1.75, .58, .03, 1, 1), 0xc99a5e, [0, .26, .08]), P(BG(.62, .05, .2), AH, [0, .33, -.3])];
    for (const s of [-1, 1]) p.push(P(new THREE.CylinderGeometry(.02, .02, 1.1, 5), AH, [s * .55, .2, -.05], [0, 0, s * 1.15]), P(BG(.2, .03, .1), 0xc99a5e, [s * .98, .02, -.05], [0, 0, s * -.4]));
    p.push(P(SG(.19), 0x3b6fd0, [0, .52, -.28], [0, 0, 0], [1, 1.1, .9]), P(SG(.2), k, [0, .84, -.24]), P(SG(.09), 0xffffff, [0, .79, -.08], [0, 0, 0], [1.3, .8, .8]), P(SG(.03), 0xe07a7a, [0, .82, 0]), P(new THREE.CylinderGeometry(.27, .27, .03, 10), 0xe9cf86, [0, .96, -.26]), P(new THREE.CylinderGeometry(.14, .17, .13, 10), 0xe9cf86, [0, 1.03, -.26])); for (const s of [-1, 1]) p.push(P(new THREE.ConeGeometry(.06, .13, 4), k, [s * .2, .98, -.25], [0, 0, -s * .5]), P(SG(.03), 0x1a1614, [s * .08, .88, -.06]), P(SG(.06), k, [s * .13, .56, -.06]));
    p.push(P(new THREE.CylinderGeometry(.012, .018, 1.3, 4), AH, [.12, .86, .45], [1.05, 0, 0]), P(new THREE.CylinderGeometry(.005, .005, 1.1, 3), 0xffffff, [.12, .62, 1.01]), P(SG(.06), 0xe8352b, [.12, .06, 1.01])); return p; },
};
// [tür, x, z, dönüş, kaçıncı seviyede]
const BAGLI = [['kalyon', -4.35, 5.3, 0, 1], ['balikci', -1.35, 4.1, 0, 1], ['yuk', 4.4, 5.1, 0, 1], ['yelkenli', 1.35, 6.9, 0, 3], ['kirmizi', -4.4, 9.9, .25, 6]];
const ACIK = [[-23.2, 65.6, 1.3, 0xb8323a, 0xf0a04a], [-4.2, 68.2, 1.6, 0x2f7fc4, 0xffffff], [18, 67.6, 2.2, 0x3a9a5a, 0x9a9aa2]];
const M = (p) => { const m = mesh(merge(p), vcMat()); m.castShadow = true; return m; };
export const limanGemileri = (lv) => { const g = new THREE.Group(); for (const [t, x, z, r, s] of BAGLI) if (lv >= s) { const m = M(GEMI[t]()); m.position.set(x, 0, z); m.rotation.y = r; m.userData.ad = t; g.add(m); } return g; };
export const Liman = {
  limanBina() { return this.eco.w.bld.find((b) => b.t === 'liman' && b.lv >= 1); },
  limanTick(dt) {
    const b = this.limanBina(), n = b ? BAGLI.filter((q) => b.lv >= q[4]).length : 0; let L = this._lmn;
    if (L && L.n !== n) { this.scene.remove(L.g); L.g.traverse((o) => o.geometry?.dispose()); L = this._lmn = null; } if (!b) return;
    if (!L) { const p = this.slotPos(b), g = limanGemileri(b.lv); g.children.forEach((m) => { m.position.x += p.x; m.position.z += p.z; m.userData.f = Math.random() * 6; }); const A = ACIK.slice(0, this.hafif ? 2 : 3).map(([x, z, r, c, k], i) => { const m = M(GEMI.sandal(c, k)); m.scale.setScalar(1.25); m.userData = { a: i * 2.1, x, z, r, f: i * 1.7 }; g.add(m); return m; }); this.scene.add(g); L = this._lmn = { g, n, A, B: g.children.slice(0, n) }; }
    if ((this._l3t = (this._l3t ?? .5) - dt) <= 0) { this._l3t = 1; const h = this.hafif, r = this.bm.get(b.id); giydir3(r?.mesh, 'rihtim', h); for (const m of L.B) giydir3(m, m.userData.ad, h); giydir3(this.tgemiM, 'tuccar', h); giydir3(this.world.gemiM, 'sefer', h); }
    if (!dt) return; const c = this.camTarget; if (c && c.z < 34) return; const t = this.time; // uzaktayken hesap yapma
    for (const m of L.B) { const f = m.userData.f; m.position.y = Math.sin(t * 1.1 + f) * .05; m.rotation.z = Math.sin(t * .8 + f) * .035; m.rotation.x = Math.sin(t * .6 + f) * .012; }
    // sandallar: ağır ağır süzülür, ara sıra durup olta bekler
    for (const m of L.A) { const u = m.userData, h = Math.max(0, Math.sin(t * .11 + u.f * 2) + .35); u.a += dt * h * .16 / u.r; m.position.set(u.x + Math.cos(u.a) * u.r * 1.5, Math.sin(t * 1.3 + u.f) * .05, u.z + Math.sin(u.a) * u.r); m.rotation.set(Math.sin(t * .9 + u.f) * .04, Math.atan2(-Math.sin(u.a) * 1.5, Math.cos(u.a)), Math.sin(t * 1.2 + u.f) * .06); }
  },
  limanIc(p) { const b = this.limanBina(); if (!b) return null; const q = this.slotPos(b), x = Math.abs(p.x - q.x), z = p.z - q.z; return x < 5.9 && z > -1.2 && z < 11 ? b : null; },
};
