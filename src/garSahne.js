// v175: Tren Garı'nın çizimi: gar binası, peron, raylar, tren ve gara mal taşıyan at arabaları (kurallar: gar.js)
import { yanKay } from './dizi.js?v=192';
import * as THREE from 'three';
import { GAR_YER, RAY, GAR_YOL, RES } from './data.js?v=192';
import { merge, P, S, C, B, K, T, COL, vcMat, mesh, copeAt } from './models.js?v=192';
import { isaret, ekIsaret } from './blender3d.js?v=192';
import { buildCart, groundPatch } from './buildings3d.js?v=192';
import { GAR_KALE } from './gar.js?v=192';
import { sikLa } from './yolag.js?v=192';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), PI = Math.PI, hy = Math.hypot, b0 = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const KIR = 0xa8452e, KREM = 0xf4e6c8, MAVI = 0x2f5fa8, KOYU = 0x2b2a33, TAS = 0xcfc3a8, AH = 0x9a6236, CAM = 0xffe08a;
const HAT = sikLa(RAY, .6), UZ = HAT.map(() => 0); for (let i = 1; i < HAT.length; i++) UZ[i] = UZ[i - 1] + hy(HAT[i][0] - HAT[i - 1][0], HAT[i][1] - HAT[i - 1][1]);
const BOY = UZ[UZ.length - 1], DUR = (() => { let e = 0, d = 1e9; HAT.forEach(([x, z], i) => { const u = hy(x - RAY[6][0], z + 57.6); if (u < d) { d = u; e = i; } }); return UZ[e]; })(); // lokomotifin duracağı yer
const hatta = (u) => { let a = 0, b = UZ.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (UZ[m] <= u) a = m; else b = m; } const q = (u - UZ[a]) / (UZ[b] - UZ[a] || 1), [x, z] = HAT[a], [x2, z2] = HAT[b]; return [x + (x2 - x) * q, z + (z2 - z) * q, Math.atan2(x2 - x, z2 - z)]; };

function rayMesh() {
  const p = []; // traversler seyrek ve ince: aralarından çim görünür
  for (let u = .6; u < BOY; u += 1.45) { const [x, z, y] = hatta(u); p.push(P(b0(2.15, .09, .34), (u * 10 | 0) % 3 ? 0x6b4526 : 0x7c5230, [x, .045, z], [0, y, 0])); }
  for (const s of [-1, 1]) for (let i = 2; i < HAT.length; i += 2) { const [x, z, y] = hatta(UZ[i - 2]), [x2, z2, y2] = hatta(UZ[i]), a = [x + Math.cos(y) * s * .62, z - Math.sin(y) * s * .62], b = [x2 + Math.cos(y2) * s * .62, z2 - Math.sin(y2) * s * .62], d = hy(b[0] - a[0], b[1] - a[1]); p.push(P(b0(.1, .13, d + .02), 0xb9c0cc, [(a[0] + b[0]) / 2, .155, (a[1] + b[1]) / 2], [0, Math.atan2(b[0] - a[0], b[1] - a[1]), 0])); }
  const m = mesh(merge(p), vcMat(), false); m.receiveShadow = true; return isaret(m, 'ray');
}
export function garMesh() {
  const p = [], pen = (x, y, z, a = 0, w = .5, h = .85) => { p.push(P(b0(w + .16, h + .16, .06), KREM, [x, y, z], [0, a, 0]), P(b0(w, h, .09), CAM, [x, y, z], [0, a, 0]), P(b0(.05, h, .11), KREM, [x, y, z], [0, a, 0]), P(C(w / 2 + .08, w / 2 + .08, .06, 14), KREM, [x, y + h / 2, z], [PI / 2, 0, a]), P(C(w / 2, w / 2, .09, 14), CAM, [x, y + h / 2, z], [PI / 2, 0, a])); };
  // taş taban ve peron
  p.push(P(B(6.0, .24, 11.4), TAS, [0, .12, 0]), P(B(1.9, .3, 17.4), 0xe2d8c2, [3.55, .15, .6]), P(b0(.16, .32, 17.4), 0xf2c14e, [4.44, .15, .6]));
  // uzun salon: tuğla gövde, mavi çatı, tepede cam fener
  p.push(P(B(4.6, 2.5, 9.6), KIR, [0, 1.45, -.2]), P(b0(4.7, .16, 9.7), KREM, [0, .42, -.2]), P(b0(4.75, .2, 9.75), KREM, [0, 2.7, -.2]));
  for (const s of [-1, 1]) p.push(P(b0(3.05, .16, 10.2), MAVI, [s * 1.2, 3.55, -.2], [0, 0, -s * .62])); p.push(P(b0(1.0, .5, 7.6), CAM, [0, 4.35, -.2]), P(b0(1.25, .1, 7.9), MAVI, [0, 4.64, -.2])); for (let i = 0; i < 8; i++) p.push(P(b0(1.06, .5, .07), KREM, [0, 4.35, -3.75 + i * 1.02]));
  p.push(P(new THREE.CylinderGeometry(2.62, 2.62, .2, 3), KIR, [0, 3.33, 4.5], [-PI / 2, 0, 0], [1, 1, .42]), P(C(.55, .55, .14, 20), KREM, [0, 3.35, 4.68], [PI / 2, 0, 0]), P(C(.42, .42, .16, 6), COL.gold, [0, 3.35, 4.69], [PI / 2, 0, 0]));
  // çatı: krem çıtalar arasında cam bölmeler, sivri pencereler, bacalar
  const ce = (s, u, y) => [s * (1.2 + u * Math.cos(.62)), 3.55 - u * Math.sin(.62) + y * Math.cos(.62), 0];
  for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) { const q = ce(s, 0, .11); p.push(P(b0(3.05, .07, .13), KREM, [q[0], q[1], -4.95 + i * 1.36], [0, 0, -s * .62])); } for (let i = 0; i < 7; i++) if (i % 2) { const q = ce(s, .12, .1); p.push(P(b0(1.75, .05, 1.02), 0xa9e2f5, [q[0], q[1], -4.27 + i * 1.36], [0, 0, -s * .62]), P(b0(.06, .09, 1.02), KREM, [q[0], q[1], -4.27 + i * 1.36], [0, 0, -s * .62])); } p.push(P(b0(.14, .14, 10.3), COL.gold, [s * 2.45, 2.72, -.2])); }
  p.push(P(b0(1.0, .06, 7.5), 0xa9e2f5, [0, 4.7, -.2])); for (let i = 0; i < 9; i++) p.push(P(b0(1.3, .1, .1), KREM, [0, 4.71, -3.95 + i * .94]));
  for (const [x, z] of [[-1.5, -3.3], [1.55, 1.0]]) p.push(P(B(.42, 1.2, .42), KIR, [x, 3.9, z]), P(b0(.54, .12, .54), KREM, [x, 4.5, z]), P(C(.12, .14, .22, 8), KOYU, [x, 4.65, z]));
  for (let i = 0; i < 5; i++) { pen(-2.33, 1.45, -4 + i * 1.75, PI / 2); pen(2.33, 1.45, -4 + i * 1.75, PI / 2); }
  // güney girişi: üç kemer ve merdiven
  for (const x of [-1.45, 1.45]) pen(x, 1.35, 4.63, 0, .7, .95); p.push(P(b0(1.36, 1.55, .1), KREM, [0, 1.0, 4.64]), P(C(.68, .68, .1, 20), KREM, [0, 1.78, 4.64], [PI / 2, 0, 0]), P(b0(1.1, 1.5, .14), 0x5a3420, [0, .98, 4.65]), P(C(.55, .55, .14, 20), 0x5a3420, [0, 1.74, 4.65], [PI / 2, 0, 0]), P(b0(.05, 1.9, .16), KREM, [0, 1.15, 4.66]));
  for (let i = 0; i < 3; i++) p.push(P(b0(2.6 - i * .3, .08, .34), TAS, [0, .04 + i * .08, 6.3 - i * .32]));
  // saat kulesi
  p.push(P(B(1.7, 5.4, 1.7), KIR, [-2.35, 2.85, 3.7]), P(b0(1.86, .18, 1.86), KREM, [-2.35, 2.75, 3.7]), P(b0(1.9, .24, 1.9), KREM, [-2.35, 5.5, 3.7]), P(B(1.6, 1.35, 1.6), KREM, [-2.35, 6.25, 3.7]), P(b0(1.95, .16, 1.95), COL.gold, [-2.35, 6.98, 3.7]), P(K(1.42, 1.55, 4), MAVI, [-2.35, 7.8, 3.7], [0, PI / 4, 0]), P(S(.14, 8, 6), COL.gold, [-2.35, 8.65, 3.7]));
  for (const [x, z, a] of [[0, .82, 0], [-.82, 0, -PI / 2], [.82, 0, PI / 2]]) { const q = (r, y, k) => [-2.35 + x + Math.sin(a) * k, 6.25 + y, 3.7 + z + Math.cos(a) * k]; p.push(P(C(.56, .56, .06, 24), COL.gold, q(0, 0, 0), [PI / 2, 0, a ? -a : 0]), P(C(.48, .48, .08, 24), 0xffffff, q(0, 0, .01), [PI / 2, 0, a ? -a : 0]), P(b0(.05, .34, .04), KOYU, q(0, .14, .06), [0, a, 0]), P(b0(.25, .05, .04), KOYU, [-2.35 + x + Math.sin(a) * .06 + Math.cos(a) * .1, 6.25, 3.7 + z + Math.cos(a) * .06 - Math.sin(a) * .1], [0, a, 0])); }
  for (const s of [-1, 1]) p.push(P(K(.24, .42, 4), MAVI, [-2.35 + s * .62, 7.28, 4.3], [0, PI / 4, 0])); // kedi kulakları
  // peron saçağı, direkler, fenerler
  for (let i = 0; i < 7; i++) { const z = -6.6 + i * 2.4; p.push(P(C(.09, .12, 2.3, 8), KOYU, [3.95, 1.45, z]), P(b0(1.5, .08, .08), KOYU, [3.35, 2.55, z])); if (i % 2) p.push(P(S(.15, 8, 6), 0xffe9a0, [3.95, 2.3, z + .3])); }
  p.push(P(b0(2.05, .1, 15.6), KREM, [3.45, 2.72, .6], [0, 0, -.1]), P(b0(.08, .3, 15.6), KREM, [4.46, 2.5, .6])); for (let i = 0; i < 12; i++) p.push(P(b0(1.86, .06, 1.12), i % 2 ? 0xa9e2f5 : 0xc4322c, [3.45, 2.79, -6.55 + i * 1.3], [0, 0, -.1])); for (let i = 0; i < 26; i++) p.push(P(K(.13, .2, 3), i % 2 ? 0xffffff : 0xc4322c, [4.46, 2.27, -6.9 + i * .6], [PI, 0, 0]));
  // peronda yük: sandık, çuval, fıçı, bank
  for (const [x, z, h, c] of [[3.1, 6.6, .6, 0xc08a50], [3.75, 7.2, .5, 0xb57a42], [3.15, 7.45, .45, 0xc99a5e], [3.1, -7.2, .55, 0xc08a50]]) p.push(P(B(h, h, h), c, [x, .3 + h / 2, z], [0, x * z, 0]), P(b0(h + .03, .06, h + .03), 0x6e4325, [x, .3 + h * .75, z], [0, x * z, 0]));
  for (const [x, z] of [[2.75, 5.8], [3.9, -7.1], [3.4, -6.5]]) p.push(P(S(.27, 9, 7), 0xe8d3a2, [x, .54, z], [0, 0, 0], [.9, 1.1, .8]), P(C(.08, .11, .1, 7), 0xc9a86a, [x, .86, z])); p.push(P(b0(.42, .08, 1.5), 0xc08a50, [2.75, .68, -1]), P(b0(.42, .08, 1.5), 0xc08a50, [2.75, .68, 2.4]));
  return isaret(mesh(merge(p), vcMat()), 'gar');
}
export function lokomotifMesh() {
  const g = new THREE.Group(), p = []; p.push(P(b0(1.2, .22, 3.3), KOYU, [0, .55, 0]), P(C(.52, .52, 1.9, 20), 0xc4322c, [0, 1.15, .55], [PI / 2, 0, 0])); for (const z of [-.3, .3, .9]) p.push(P(T(.53, .035, 5, 22), COL.gold, [0, 1.15, z + .2]));
  p.push(P(C(.5, .54, .16, 20), KOYU, [0, 1.15, 1.55], [PI / 2, 0, 0]), P(C(.4, .4, .06, 20), 0xfff3dc, [0, 1.15, 1.65], [PI / 2, 0, 0])); // yüz
  for (const s of [-1, 1]) p.push(P(K(.2, .36, 4), 0xc4322c, [s * .32, 1.74, 1.3], [0, PI / 4, 0]), P(S(.07, 8, 6), KOYU, [s * .15, 1.22, 1.69]), P(b0(.3, .018, .02), KOYU, [s * .3, 1.08, 1.7], [0, 0, s * .15]), P(b0(.3, .018, .02), KOYU, [s * .3, 1.02, 1.7], [0, 0, -s * .1])); p.push(P(S(.055, 8, 6), 0xff8fa8, [0, 1.1, 1.71]));
  p.push(P(C(.15, .19, .6, 12), KOYU, [0, 1.92, .95]), P(C(.27, .17, .24, 12), KOYU, [0, 2.3, .95]), P(T(.25, .035, 5, 16), COL.gold, [0, 2.42, .95], [PI / 2, 0, 0]), P(S(.21, 10, 7), COL.gold, [0, 1.72, .3]), P(C(.03, .03, .3, 6), COL.gold, [0, 1.75, -.02]));
  p.push(P(B(1.3, 1.25, 1.15), 0x2f5fa8, [0, 1.3, -1.0]), P(b0(1.55, .12, 1.45), 0xc4322c, [0, 2.0, -1.0]), P(b0(.62, .5, 1.2), CAM, [0, 1.55, -1.0], [0, 0, 0], [2.12, 1, .6]), P(b0(1.32, .09, 1.17), COL.gold, [0, 1.12, -1.0]));
  p.push(P(new THREE.CylinderGeometry(.1, .75, .42, 4), COL.gold, [0, .38, 1.75], [0, PI / 4, 0], [1, 1, .7])); for (const s of [-1, 1]) p.push(P(b0(.05, .08, 1.7), 0xd6dbe4, [s * .72, .46, .1])); g.add(isaret(mesh(merge(p), vcMat()), 'loko')); teker(g, [[.42, .85], [.42, .05], [.42, -.75]], .02); return g;
}
function teker(g, L) { const W = (g.userData.teker = []); for (const [r, z] of L) { const q = []; for (const s of [-1, 1]) { q.push(P(C(r, r, .1, 16), KOYU, [s * .62, 0, 0], [0, 0, PI / 2]), P(C(r * .82, r * .82, .12, 16), 0xc4322c, [s * .62, 0, 0], [0, 0, PI / 2]), P(C(r * .25, r * .25, .14, 8), COL.gold, [s * .62, 0, 0], [0, 0, PI / 2])); for (let i = 0; i < 4; i++) q.push(P(b0(.13, r * 1.5, .06), KREM, [s * .62, 0, 0], [i * PI / 4, 0, 0])); } const m = isaret(mesh(merge(q), vcMat()), r > .3 ? 'teker42' : 'teker27'); m.position.set(0, r, z); g.add(m); W.push({ m, r }); } }
const VAGON_RENK = [0x3f8a4a, 0xd98a2c, 0x7a4aa8, 0x2f8fa0, 0xc4506a, 0x8a6a3a];
export function vagonMesh(i = 0, dolu = 0) {
  const g = new THREE.Group(), c = VAGON_RENK[i % 6], p = [P(b0(1.15, .16, 2.3), KOYU, [0, .48, 0]), P(b0(1.3, .1, 2.35), 0x8a5a35, [0, .6, 0])]; for (const s of [-1, 1]) p.push(P(b0(.1, .62, 2.35), c, [s * .62, .95, 0]), P(b0(1.3, .62, .1), c, [0, .95, s * 1.15]), P(b0(.14, .08, 2.4), COL.gold, [s * .62, 1.28, 0]), P(b0(1.36, .08, .14), COL.gold, [0, 1.28, s * 1.15])); p.push(P(b0(.12, .1, .5), KOYU, [0, .48, 1.4]));
  for (let k = 0; k < 4; k++) for (const s of [-1, 1]) p.push(P(b0(.13, .56, .07), 0xffffff, [s * .63, .95, -.85 + k * .57], [0, 0, 0], [1, 1, .6])); g.add(isaret(mesh(merge(p), vcMat()), 'vagon' + i % 6)); teker(g, [[.27, .72], [.27, -.72]]);
  const y = [], u = [[-.28, .7, 0xe8d3a2], [.28, .62, 0xc99a5e], [-.26, .05, 0xc08a50], [.3, -.02, 0xe8d3a2], [-.28, -.62, 0xc99a5e], [.27, -.68, 0xe8d3a2]]; u.forEach(([x, z, r], k) => y.push(k % 2 ? P(b0(.5, .5, .52), r, [x, 1.2, z], [0, k * .3, 0]) : P(S(.33, 8, 6), r, [x, 1.22, z], [0, 0, 0], [.85, 1.05, .9]))); const Y = isaret(mesh(merge(y), vcMat()), 'vagonyuk'); Y.visible = !!dolu; g.add(Y); g.userData.yuk = Y; return g;
}
export function trenGrup(n = 3) { const g = new THREE.Group(), l = lokomotifMesh(); l.position.z = 2.4; g.add(l); for (let i = 0; i < n; i++) { const v = vagonMesh(i, 1); v.position.z = -.7 - i * 2.75; g.add(v); } g.rotation.y = -.55; return g; }

export const GarSahne = {
  garCiz() {
    const e = this.eco; if (!e) return; const lv = e.garLv(), hal = lv ? 'ev' + lv : e.garAcik() ? 'arsa' : ''; if (this._gr?.hal === hal) return; const once = this._gr; if (once?.g) { this.scene.remove(once.g); if (!lv) copeAt(once.g); }
    this._gr = { hal, ev: !!lv }; if (!hal) return; const g = (this._gr.g = new THREE.Group()), [x, z] = GAR_YER; g.position.set(x, 0, z); this.scene.add(g); this._cvK = null;
    if (!lv) { const p = [P(b0(6.2, .04, 11.6), 0xcdb083, [0, .02, 0])]; for (let i = 0; i < 18; i++) { const t = i / 18 * 4, k = t | 0, f = t - k, q = k === 0 ? [-3.1 + f * 6.2, -5.8] : k === 1 ? [3.1, -5.8 + f * 11.6] : k === 2 ? [3.1 - f * 6.2, 5.8] : [-3.1, 5.8 - f * 11.6]; p.push(P(b0(.13, .5, .13), AH, [q[0], .25, q[1]]), P(S(.09, 6, 4), COL.gold, [q[0], .54, q[1]])); } p.push(P(b0(.14, 1.3, .14), 0x7a4e2a, [0, .65, 2]), P(b0(1.7, .8, .1), 0xfff3dc, [0, 1.3, 2.07]), P(b0(1.2, .3, .04), 0xc4322c, [0, 1.25, 2.14]), P(C(.09, .09, .05, 10), KOYU, [-.35, 1.06, 2.15], [PI / 2, 0, 0]), P(C(.09, .09, .05, 10), KOYU, [.35, 1.06, 2.15], [PI / 2, 0, 0]), P(b0(.16, .3, .04), 0xc4322c, [.4, 1.48, 2.14])); g.add(ekIsaret(mesh(merge(p), vcMat()), 'insaat', 'gar0')); return; }
    if (!this._ray) { this._ray = rayMesh(); this.scene.add(this._ray); } const m = garMesh(); g.add(m); this.tabelaEkle(m, 'gar', 'Tren Garı'); m.children.at(-1).position.set(1.2, 5.2, 5.4); m.children.at(-1).scale.setScalar(1.55);
    if (!this._grCol) { this._grCol = 1; const c = this.world.colliders; for (const dz of [-4, -1.5, 1, 3.5]) c.push({ x, z: z + dz, r: 2.7 }); }
    if (once?.hal === 'arsa') { m.scale.set(1, .01, 1); this.grow(m, .05); this.dust(V(x, .3, z), 26, 1.2); this.rings.spawn(V(x, 0, z), 0xffe27a, 5, .7); this.sfx.play('build'); }
  },
  trenKur(n) { const t = this._tr = { P: [lokomotifMesh()], u: 0, v: 0, dur: 'gel' }; for (let i = 0; i < n; i++) t.P.push(vagonMesh(i)); for (const o of t.P) this.scene.add(o); return t; },
  trenSil() { for (const o of this._tr?.P || []) { this.scene.remove(o); copeAt(o); } this._tr = null; },
  trenYaz(dt) { // vagonları raya dizer
    const t = this._tr; let u = t.u; t.P.forEach((o, i) => { const on = i ? 1.15 : 1.35, [x, z] = hatta(Math.max(0, Math.min(BOY, u + on))), [x2, z2] = hatta(Math.max(0, Math.min(BOY, u - on))); o.visible = u > 1.5 && u < BOY - 1.5; o.position.set((x + x2) / 2, .22 + (t.v > .3 ? Math.sin(this.time * 14 + i) * .012 : 0), (z + z2) / 2); o.rotation.y = Math.atan2(x - x2, z - z2); for (const w of o.userData.teker) w.m.rotation.x += t.v * dt / w.r; u -= i ? 2.75 : 3.05; });
  },
  garTickCiz(dt) {
    this.garCiz(); const e = this.eco; if (!e?.w.gar || !dt) return; const now = Date.now(), T = e.w.gar.t, var_ = T && !T.git && now < T.bit; let t = this._tr;
    if (var_ && (!t || t.no !== T.no || t.dur === 'git')) { if (t) this.trenSil(); t = this.trenKur(T.V.length); t.no = T.no; if (this._trGel) this._trGel = 0; else { t.dur = 'dur'; t.u = DUR; } }
    if (!t) return; if (var_ && t.P.length < T.V.length + 1) { const v = vagonMesh(t.P.length - 1); this.scene.add(v); t.P.push(v); } if (!var_ && t.dur !== 'git') { t.dur = 'git'; this.sfx.play('duduk'); }
    if (t.dur === 'gel') { const k = DUR - t.u; t.v = Math.min(9, Math.max(.35, Math.sqrt(2 * .85 * Math.max(0, k)))); t.u = Math.min(DUR, t.u + t.v * dt); if (DUR - t.u < .03) { t.dur = 'dur'; t.v = 0; } } else if (t.dur === 'git') { t.v = Math.min(9, t.v + dt * .9); t.u += t.v * dt; if (t.u > BOY + 22) return this.trenSil(); } else t.v = 0;
    this.trenYaz(dt); T?.V.forEach((v, i) => { const y = t.P[i + 1]?.userData.yuk; if (y && t.no === T.no) { const o = v.ok ? 1 : v.n ? v.y / v.n : 0; y.visible = o > 0 && !(this._garAr || []).some((a) => a.i === i); y.scale.setScalar(.55 + .45 * o); y.position.y = (1 - (.55 + .45 * o)) * .75; } });
    const L = t.P[0]; if (L.visible && (t.dm = (t.dm || 0) - dt) <= 0 && this.nearCam(L.position, 26)) { t.dm = t.v > .5 ? .16 : .7; const a = L.rotation.y; this.parts.emit(V(L.position.x + Math.sin(a) * .95, 2.75, L.position.z + Math.cos(a) * .95), { count: 1, color: 0xf2f4f7, speed: .35, life: 2.2, size: .42, grow: 2.4, gravity: -.9, drag: 1.1, up: .7, jitter: .12 }); if (t.v > 1.5 && Math.random() < .5) this.sfx.play('cuf', .14); }
    this.garArabaTick(dt);
  },
  // yükleme: at arabası Kervansaray'dan gara gider, varınca yük vagona geçer (parası yükleyince gelmiştir)
  garAraba(i) { const A = (this._garAr ??= []); if (A.length > 3 || !this.yolTarif) return; const a = this.eco.done('kervansaray')[0] || this.eco.done('postane')[0] || this.eco.done('pazar')[0], p = a ? this.slotPos(a) : { x: GAR_YOL[0][0], z: GAR_YOL[0][1] }, L = this.yolTarif(p, { x: GAR_YOL.at(-1)[0], z: GAR_YOL.at(-1)[1] }, a?.t === 'kervansaray' ? 2.9 : 1.6, .2); if (!L) return; const m = buildCart(); m.scale.setScalar(1.12); m.userData.load.visible = true; this.scene.add(m); let u = 0; const U = L.map((q, k) => (u += k ? hy(q.x - L[k - 1].x, q.z - L[k - 1].z) : 0)); A.push({ i, m, L, U, s: -A.length * 3, boy: u }); },
  garArabaTick(dt) {
    const A = this._garAr; if (!A?.length) return; const bek = this.raid && (this.raid.state === 'raid' || this.raid.warned); for (const a of [...A]) { if (bek) { a.m.visible = false; if ((a.bk = (a.bk || 0) + dt) > 20) a.s = a.boy; } else a.s += dt * 3.4; if (a.s >= a.boy) { this.scene.remove(a.m); A.splice(A.indexOf(a), 1); if (this.nearCam(V(...[GAR_YER[0], 0, GAR_YER[1]]), 24)) this.sfx.play('collect'); continue; }
      a.m.visible = a.s > 0 && !bek; if (!a.m.visible) continue; let j = a.j || 0; while (j < a.L.length - 2 && a.U[j + 1] < a.s) j++; a.j = j; const p = a.L[j], q = a.L[j + 1], k = (a.s - a.U[j]) / Math.max(.001, a.U[j + 1] - a.U[j]), y = Math.atan2(q.x - p.x, q.z - p.z), f = Math.atan2(Math.sin(y - (a.y ?? y)), Math.cos(y - (a.y ?? y))); a.y = (a.y ?? y) + f * Math.min(1, dt * 7); a.m.position.set(p.x + (q.x - p.x) * k, 0, p.z + (q.z - p.z) * k); a.m.rotation.y = a.y; const U = a.m.userData, t = this.time * 13; U.legs.forEach((l, n) => { l.rotation.x = Math.sin(t + (n % 2) * PI) * .55; }); U.wheels.forEach((w) => { w.rotation.x += dt * 9; }); U.horse.position.y = Math.abs(Math.sin(t)) * .05; }
  },
  garGit() { this.focus(GAR_YER[0] + 2, GAR_YER[1] + 2); },
  garDokun() { this.sfx.unlock(); this.ui.panel?.('gar'); },
  garIc(p) { return this._gr?.hal && (Math.abs(p.x - GAR_YER[0] - 2.2) < 6 && Math.abs(p.z - GAR_YER[1]) < 7.5); },
  garHaber(e) {
    if (e.type === 'trenGeldi') { this._trGel = 1; this.sfx.play('duduk'); if (this.time > 3) this.ui.toast('🚂 Tren gara geliyor', 'Vagonlar boş, dilediğin ürünü yükle', 'img/gar-sef.webp', () => { this.garGit(); this.ui.panel?.('gar'); }); }
    else if (!e.tam && !e.eski) this.ui.toast('🚂 Tren kalktı', e.dolu ? 'Yüklediğin mallar yolda' : 'Bu sefer boş gitti', 'img/gar-sef.webp');
  },
  garBalonCiz() {
    const a = this._gr; let el = this._grEl; const s = this.raid?.state === 'raid' || !a?.hal ? '' : a.ev ? this.eco.garBalon() : 'Tren garı kur'; if (!s) { if (el) el.style.display = 'none'; return; }
    if (!el) { el = this._grEl = document.createElement('div'); this.layer.appendChild(el); el.className = 'bb hazir akv-bb'; el.onpointerdown = (ev) => { ev.stopPropagation(); this.garDokun(); }; } if (el._h !== s) { el._h = s; el._en = 0; el.innerHTML = `<b><img src="img/sim/tren.webp" alt=""> ${s}</b>`; }
    const p = this.project(V(GAR_YER[0] + 1, a.ev ? 5.2 : 1.9, GAR_YER[1] + 1)), g = p.vis && p.x > -40 && p.x < this.W + 40 && p.y > -40 && p.y < this.H + 40; el.style.display = g ? '' : 'none'; if (g) el.style.transform = `translate3d(${p.x + yanKay(p.x, p.y, el._en ||= el.offsetWidth, this.W)}px,${p.y}px,0)`;
  },
};
