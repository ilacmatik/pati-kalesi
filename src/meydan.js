// v175: sur içindeki üç alan: Kraliyet Bahçesi, Tören Meydanı, Köy Çeşmesi (Büyük Kale'den sonra)
import * as THREE from 'three';
import { MEYDAN, UNITS } from './data.js?v=174';
import { merge, P, S, C, B, K, T, COL, vcMat, mesh, copeAt } from './models.js?v=174';
import { buildSoldier } from './army.js?v=174';
const PI = Math.PI, CICEK = [0xff6f9f, 0xffd84a, 0xffffff, 0xb77cff, 0xff8a4a], YESIL = 0x4c9433, YESIL2 = 0x62ad42, TAS = 0xe4dccb, TAS2 = 0xcfc3a8, AGAC = 0x8a5a35, SU = 0x6fd0f2;

function cesme(p, x, z, b) { // b: büyüklük
  p.push(P(C(1.3 * b, 1.42 * b, .16, 24), TAS2, [x, .08, z]), P(C(1.12 * b, 1.16 * b, .42 * b, 24), TAS, [x, .16 + .21 * b, z]), P(C(1.0 * b, 1.0 * b, .04, 24), SU, [x, .17 + .42 * b, z]), P(T(1.09 * b, .08 * b, 6, 26), 0xf5efe2, [x, .16 + .43 * b, z], [PI / 2, 0, 0]),
    P(C(.13 * b, .2 * b, .95 * b, 12), TAS, [x, .16 + .7 * b, z]), P(C(.56 * b, .2 * b, .2 * b, 18), 0xf5efe2, [x, .16 + 1.2 * b, z]), P(C(.48 * b, .48 * b, .03, 18), SU, [x, .16 + 1.31 * b, z]),
    P(S(.17 * b, 12, 9), COL.gold, [x, .16 + 1.52 * b, z]), P(K(.07 * b, .16 * b, 5), COL.gold, [x - .1 * b, .16 + 1.7 * b, z]), P(K(.07 * b, .16 * b, 5), COL.gold, [x + .1 * b, .16 + 1.7 * b, z]));
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; p.push(P(S(.07 * b, 6, 4), 0xc8f1ff, [x + Math.sin(a) * .62 * b, .16 + 1.0 * b, z + Math.cos(a) * .62 * b], [0, 0, 0], [.7, 2.6, .7])); }
}
const lamba = (p, x, z) => p.push(P(C(.05, .08, 1.5, 7), 0x3f3a48, [x, .75, z]), P(S(.17, 10, 8), 0xffe9a0, [x, 1.6, z]), P(K(.2, .16, 8), 0x3f3a48, [x, 1.82, z]));
const bank = (p, x, z, a) => { const c = Math.cos(a), s = Math.sin(a), q = (dx, y, dz) => [x + dx * c + dz * s, y, z - dx * s + dz * c]; p.push(P(B(1.15, .08, .4), 0xc08a50, q(0, .36, 0), [0, a, 0]), P(B(1.15, .34, .07), 0xb57a42, q(0, .62, -.2), [0, a, 0])); for (const k of [-.45, .45]) p.push(P(B(.09, .36, .36), 0x5a4636, q(k, .18, 0), [0, a, 0])); };

function bahce(p, X, Z, w, d) {
  // kum yollar ve ortada yuvarlak meydan
  p.push(P(B(w * 2 - .5, .03, 1.15), 0xe9d9b0, [X, .02, Z]), P(B(1.15, .03, d * 2 - .5), 0xe9d9b0, [X, .021, Z]), P(C(2.05, 2.05, .035, 30), 0xe9d9b0, [X, .022, Z]), P(T(2.05, .06, 5, 34), TAS, [X, .04, Z], [PI / 2, 0, 0]));
  cesme(p, X, Z, .95);
  // çit: dört giriş açık
  for (const s of [-1, 1]) for (const k of [-1, 1]) { const L = w - .9, M = d - .9; p.push(P(B(L, .5, .34), YESIL, [X + k * (.9 + L / 2), .25, Z + s * d]), P(B(L - .1, .1, .4), YESIL2, [X + k * (.9 + L / 2), .5, Z + s * d]), P(B(.34, .5, M), YESIL, [X + s * w, .25, Z + k * (.9 + M / 2)]), P(B(.4, .1, M - .1), YESIL2, [X + s * w, .5, Z + k * (.9 + M / 2)])); }
  for (const s of [-1, 1]) for (const k of [-1, 1]) {
    p.push(P(C(.09, .12, .5, 7), AGAC, [X + s * w, .3, Z + k * d]), P(S(.46, 12, 9), YESIL2, [X + s * w, .92, Z + k * d]), P(S(.3, 10, 8), 0x78c052, [X + s * w, 1.36, Z + k * d]));
    // çiçek tarhı: renk renk sıralar
    const tx = X + s * (w * .62), tz = Z + k * (d * .62); p.push(P(B(2.0, .12, 1.75), 0x7a5230, [tx, .06, tz]), P(B(2.12, .1, .08), TAS, [tx, .08, tz + .9]), P(B(2.12, .1, .08), TAS, [tx, .08, tz - .9]), P(B(.08, .1, 1.8), TAS, [tx + 1.03, .08, tz]), P(B(.08, .1, 1.8), TAS, [tx - 1.03, .08, tz]));
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const c = CICEK[(j + (s > 0 ? 1 : 0) + (k > 0 ? 2 : 0)) % 5], x = tx - .78 + i * .39, z = tz - .62 + j * .41; p.push(P(S(.13, 6, 4), YESIL2, [x, .17, z]), P(S(.115, 7, 5), c, [x, .32, z], [0, 0, 0], [1, .75, 1]), P(S(.045, 5, 3), c === 0xffd84a ? 0xb8651c : 0xffcf3a, [x, .41, z])); }
    lamba(p, X + s * 1.15, Z + k * (d - .35));
  }
  bank(p, X - 2.9, Z - 1.0, 0); bank(p, X + 2.9, Z - 1.0, 0); bank(p, X - 2.9, Z + 1.0, PI); bank(p, X + 2.9, Z + 1.0, PI);
  // güney girişinde güllü kemer
  for (const s of [-1, 1]) p.push(P(C(.06, .06, 1.7, 7), 0xffffff, [X + s * .8, .85, Z + d])); p.push(P(T(.8, .1, 6, 16, PI), YESIL, [X, 1.7, Z + d]));
  for (let i = 0; i < 9; i++) { const a = i / 8 * PI; p.push(P(S(.12, 7, 5), CICEK[i % 2 ? 0 : 2], [X + Math.cos(a) * .82, 1.7 + Math.sin(a) * .82, Z + d + .08])); }
}
function toren(p, X, Z, w, d) {
  p.push(P(B(w * 2 + .3, .05, d * 2 + .3), TAS2, [X, .025, Z]), P(B(w * 2 + .02, .02, d * 2 + .02), 0xb8a988, [X, .055, Z]));
  const n = 8, a = w * 2 / n, m = Math.round(d * 2 / a), b = d * 2 / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) p.push(P(B(a - .06, .03, b - .06), (i + j) % 2 ? 0xe9e1d0 : 0xd6cbb4, [X - w + a * (i + .5), .066, Z - d + b * (j + .5)]));
  // mavi halı ve altın pati
  p.push(P(B(1.5, .03, d * 2 - 1.3), 0x2f5fc4, [X, .092, Z + .6]), P(B(1.7, .025, d * 2 - 1.2), COL.gold, [X, .086, Z + .6]), P(C(.34, .34, .03, 18), COL.gold, [X, .115, Z + 1.7], [0, 0, 0], [1.15, 1, .9])); for (let i = 0; i < 4; i++) { const t = -.75 + i * .5; p.push(P(C(.13, .13, .03, 12), COL.gold, [X + Math.sin(t) * .56, .115, Z + 1.62 - Math.cos(t) * .5])); }
  // kürsü: kralın geçit törenini izlediği yer
  p.push(P(B(3.3, .3, 1.5), TAS, [X, .2, Z - d + .95]), P(B(2.7, .22, 1.1), 0xf5efe2, [X, .45, Z - d + .85]), P(B(1.3, .16, .4), TAS2, [X, .12, Z - d + 1.9]), P(B(.72, .5, .55), 0xc4322c, [X, .8, Z - d + .8]), P(B(.72, .95, .14), 0xc4322c, [X, 1.15, Z - d + .55]), P(B(.84, .1, .2), COL.gold, [X, 1.66, Z - d + .55]));
  for (const s of [-1, 1]) p.push(P(S(.13, 8, 6), COL.gold, [X + s * .4, 1.76, Z - d + .55]), P(C(.28, .22, .34, 10), 0xb5553a, [X + s * 1.15, .73, Z - d + .85]), P(S(.3, 9, 6), YESIL2, [X + s * 1.15, 1.05, Z - d + .85]), P(S(.1, 6, 4), 0xff6f9f, [X + s * 1.15, 1.32, Z - d + .95]));
  // direkler ve flamalar
  for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { const x = X + s * (w - .05), z = Z + k * (d - .1), c = k ? 0x2f5fc4 : 0xc4322c; p.push(P(C(.2, .26, .3, 10), TAS, [x, .2, z]), P(C(.05, .06, 3.1, 7), 0x7a4e2a, [x, 1.7, z]), P(S(.11, 8, 6), COL.gold, [x, 3.32, z]), P(B(.7, 1.15, .05), c, [x - s * .4, 2.55, z]), P(B(.72, .1, .055), COL.gold, [x - s * .4, 2.02, z]), P(C(.13, .13, .06, 10), COL.gold, [x - s * .4, 2.62, z + .01], [PI / 2, 0, 0])); }
}
export const Meydan = {
  meydanTick() {
    const e = this.eco; if (!e || this.time < (this._mdT || 0)) return; this._mdT = this.time + 1; const c = e.w.castle, U = Object.keys(UNITS).filter((k) => (UNITS[k].castle || 1) <= c && !['kazmaci', 'avci'].includes(k)), im = c >= 4 ? U.length + '.' + !!this.hafif : '';
    if (im !== this._mdI) { this._mdI = im; this.meydanKur(U); } if (this._mdA) this._mdA.visible = this.raid?.state !== 'raid'; // akında askerler kapılarda
  },
  meydanKur(U) {
    if (this._md) { for (const m of [this._md, this._mdA]) if (m) { this.scene.remove(m); copeAt(m); } this._md = this._mdA = null; this.world.colliders = this.world.colliders.filter((c) => !c.meydan); } if (!this._mdI) return;
    const p = [], [b, t, k] = [MEYDAN.bahce, MEYDAN.toren, MEYDAN.cesme]; bahce(p, ...b); toren(p, ...t); p.push(P(C(1.5, 1.5, .03, 26), 0xe9d9b0, [k[0], .02, k[1]])); cesme(p, k[0], k[1], .72);
    const m = this._md = mesh(merge(p), vcMat()); m.receiveShadow = true; this.scene.add(m);
    this.world.colliders.push({ x: b[0], z: b[1], r: 1.25, meydan: 1 }, { x: k[0], z: k[1], r: .95, meydan: 1 }, { x: t[0], z: t[1] - t[3] + .9, r: 1.4, meydan: 1 });
    // tören düzeni: halının iki yanında sıra sıra askerler
    if (this.hafif || !U.length) return; const A = this._mdA = new THREE.Group(); let i = 0; for (let r = 0; r < 3; r++) for (const s of [-1, 1]) for (const q of [0, 1]) { const u = buildSoldier(U[(r * 2 + q) % U.length]), o = u.root || u; o.position.set(t[0] + s * (1.45 + q * 1.15), .08, t[1] - .5 + r * 1.35); o.rotation.y = PI; A.add(o); i++; } this.scene.add(A);
  },
};
