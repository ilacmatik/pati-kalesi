// v175: sur içindeki üç alan: Kraliyet Bahçesi, Tören Meydanı, Köy Çeşmesi (Büyük Kale'den sonra)
import * as THREE from 'three';
import { isaret } from './blender3d.js?v=200';
import { MEYDAN, SLOT_BUYUK, UNITS } from './data.js?v=200';
import { merge, P, S, C, B, K, T, COL, vcMat, mesh, copeAt } from './models.js?v=200';
import { kisiModel } from './ahali.js?v=200';
// küçük parçalar az üçgenle: parlak görünümde ortak S ve B yuvarlatılıp ağırlaşıyor
const s0 = (r) => new THREE.SphereGeometry(r, 6, 4), b0 = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const PI = Math.PI, CICEK = [0xff6f9f, 0xffd84a, 0xffffff, 0xb77cff, 0xff8a4a], YESIL = 0x4c9433, YESIL2 = 0x62ad42, TAS = 0xe4dccb, TAS2 = 0xcfc3a8, AGAC = 0x8a5a35, SU = 0x6fd0f2;

function cesme(p, x, z, b) { // b: büyüklük
  p.push(P(C(1.3 * b, 1.42 * b, .16, 24), TAS2, [x, .08, z]), P(C(1.12 * b, 1.16 * b, .42 * b, 24), TAS, [x, .16 + .21 * b, z]), P(C(1.0 * b, 1.0 * b, .04, 24), SU, [x, .17 + .42 * b, z]), P(T(1.09 * b, .08 * b, 6, 26), 0xf5efe2, [x, .16 + .43 * b, z], [PI / 2, 0, 0]),
    P(C(.13 * b, .2 * b, .95 * b, 12), TAS, [x, .16 + .7 * b, z]), P(C(.56 * b, .2 * b, .2 * b, 18), 0xf5efe2, [x, .16 + 1.2 * b, z]), P(C(.48 * b, .48 * b, .03, 18), SU, [x, .16 + 1.31 * b, z]),
    P(S(.17 * b, 12, 9), COL.gold, [x, .16 + 1.52 * b, z]), P(K(.07 * b, .16 * b, 5), COL.gold, [x - .1 * b, .16 + 1.7 * b, z]), P(K(.07 * b, .16 * b, 5), COL.gold, [x + .1 * b, .16 + 1.7 * b, z]));
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; p.push(P(S(.07 * b, 6, 4), 0xc8f1ff, [x + Math.sin(a) * .62 * b, .16 + 1.0 * b, z + Math.cos(a) * .62 * b], [0, 0, 0], [.7, 2.6, .7])); }
}
const lamba = (p, x, z) => p.push(P(C(.05, .08, 1.5, 7), 0x3f3a48, [x, .75, z]), P(S(.17, 10, 8), 0xffe9a0, [x, 1.6, z]), P(K(.2, .16, 8), 0x3f3a48, [x, 1.82, z]));
const bank = (p, x, z, a) => { const c = Math.cos(a), s = Math.sin(a), q = (dx, y, dz) => [x + dx * c + dz * s, y, z - dx * s + dz * c]; p.push(P(B(1.15, .08, .4), 0xc08a50, q(0, .36, 0), [0, a, 0]), P(B(1.15, .34, .07), 0xb57a42, q(0, .62, -.2), [0, a, 0])); for (const k of [-.45, .45]) p.push(P(B(.09, .36, .36), 0x5a4636, q(k, .18, 0), [0, a, 0])); };

// alçak yeşil bordür ve çiçekler: P köşeleri boyunca; ara: [[x, z, yarıçap]] açık kalacak girişler
function bordur(p, KS, ara = [], az = 0) {
  let n = 0; for (let k = 1; k < KS.length; k++) { const [ax, az_] = KS[k - 1], [bx, bz] = KS[k], L = Math.hypot(bx - ax, bz - az_), m = Math.max(1, Math.round(L / .52)), y = Math.atan2(bx - ax, bz - az_);
    for (let i = 0; i < m; i++) { const t = (i + .5) / m, x = ax + (bx - ax) * t, z = az_ + (bz - az_) * t; if (ara.some((q) => Math.hypot(q[0] - x, q[1] - z) < q[2])) continue; n++;
      p.push(P(b0(.3, .24, L / m + .03), n % 2 ? YESIL : 0x57a13a, [x, .12, z], [0, y, 0])); if (az && n % 2) continue; const c = CICEK[(n >> 1) % 5], o = (n % 3 - 1) * .07; p.push(P(s0(.1), c, [x + o, .3, z + o], [0, 0, 0], [1, .75, 1]), P(s0(.04), c === 0xffd84a ? 0xb8651c : 0xffcf3a, [x + o, .38, z + o])); } }
}
const tarh = (p, tx, tz, w, d, k) => { p.push(P(B(w, .12, d), 0x7a5230, [tx, .06, tz])); for (const s of [-1, 1]) p.push(P(B(w + .16, .13, .1), TAS, [tx, .07, tz + s * (d / 2 + .03)]), P(B(.1, .13, d + .16), TAS, [tx + s * (w / 2 + .03), .07, tz])); const a = Math.floor(w / .46), b = Math.floor(d / .46);
  for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const c = CICEK[(j + k) % 5], x = tx + (i - (a - 1) / 2) * (w / a), z = tz + (j - (b - 1) / 2) * (d / b); p.push(P(s0(.14), YESIL2, [x, .17, z]), P(s0(.125), c, [x, .33, z], [0, 0, 0], [1, .75, 1]), P(s0(.048), c === 0xffd84a ? 0xb8651c : 0xffcf3a, [x, .43, z])); } };
const top_ = (p, x, z, k = 1) => p.push(P(C(.09, .12, .5, 7), AGAC, [x, .3, z]), P(S(.46 * k, 12, 9), YESIL2, [x, .9 * k, z]), P(S(.3 * k, 10, 8), 0x78c052, [x, 1.34 * k, z]));
// alanın çevresi: iki uçta kulelere, kaleye bakan köşede süs heykellerine yer bırakan pah. s: -1 batı, 1 doğu (kaleye bakan yön tersi)
const cevre = (X, Z, w, d, s) => { const k = -s, q = (u, v) => [X + u * k, Z + v]; return [q(-w, -d), q(w - 1.4, -d), q(w, -d + 1.5), q(w, .1), q(w - 3.5, d), q(-w + 1.5, d), q(-w, d - 2.6), q(-w, -d)]; };

function bahce(p, X, Z, w, d) {
  const G = [[X, Z + d, 1.05], [X + w, Z - 1.2, 1.05]], O = cevre(X, Z, w, d, -1); bordur(p, O, G);
  // kum yollar: güneyde batı kapısı yoluna, doğuda kuzey kapısı yoluna açılır
  p.push(P(B(w * 2 - 1.4, .03, 1.3), 0xe9d9b0, [X, .02, Z - 1.2]), P(B(1.3, .03, d + 1.6), 0xe9d9b0, [X, .021, Z + d / 2 + .1]), P(B(1.3, .03, d - 2.2), 0xe9d9b0, [X, .021, Z - d / 2 - .4]), P(B(2.6, .03, 1.3), 0xe9d9b0, [X + w + .7, .019, Z - 1.2]), P(C(2.3, 2.3, .035, 30), 0xe9d9b0, [X, .022, Z - 1.2]), P(T(2.3, .06, 5, 34), TAS, [X, .04, Z - 1.2], [PI / 2, 0, 0]));
  cesme(p, X, Z - 1.2, 1.12);
  tarh(p, X - 3.75, Z - 3.5, 3.1, 1.9, 0); tarh(p, X + 3.35, Z - 3.5, 2.6, 1.9, 2); tarh(p, X - 3.35, Z + 1.35, 2.7, 2.2, 1); tarh(p, X + 2.95, Z + .75, 2.3, 1.5, 3); tarh(p, X - 2.5, Z + 3.75, 2.3, 1.1, 4);
  for (const [x, z, k] of [[-5.35, -4.35, 1.1], [4.1, -4.45, 1], [-5.3, 1.6, 1.05], [-1.35, -4.4, .85], [1.35, -4.4, .85], [1.45, 3.9, .95], [-1.45, 3.0, .85], [2.2, 2.75, .9], [-4.3, 4.2, .9]]) top_(p, X + x, Z + z, k);
  for (const [x, z] of [[-1.05, 1.75], [1.05, 1.75], [w - .8, -2.15], [w - .8, -.25], [-w + 1, -1.2]]) lamba(p, X + x, Z + z);
  bank(p, X - 3.1, Z - 2.1, 0); bank(p, X + 3.1, Z - 2.1, 0); bank(p, X - 3.1, Z - .3, PI); bank(p, X + 3.1, Z - .35, PI); bank(p, X + 1.0, Z + 2.9, -PI / 2);
  for (const s of [-1, 1]) p.push(P(C(.06, .06, 1.7, 7), 0xffffff, [X + s * .85, .85, Z + d - .1])); p.push(P(T(.85, .1, 6, 16, PI), YESIL, [X, 1.7, Z + d - .1])); // güllü kemer
  for (let i = 0; i < 9; i++) { const a = i / 8 * PI; p.push(P(s0(.12), CICEK[i % 2 ? 0 : 2], [X + Math.cos(a) * .87, 1.7 + Math.sin(a) * .87, Z + d - .02])); }
}
function toren(p, X, Z, w, d) {
  const G = [[X, Z + d, 1.15], [X - w, Z - 1.2, 1.05]]; bordur(p, cevre(X, Z, w, d, 1), G);
  const pw = w - 1.0, pd = d - .75, PZ = Z - .1; // taş zemin
  p.push(P(B(1.5, .04, 1.2), TAS2, [X, .02, Z + d]), P(B(3.4, .03, 1.3), 0xe9d9b0, [X - w - .4, .02, Z - 1.2]));
  const n = 10, a = pw * 2 / n, m = Math.round(pd * 2 / a), b = pd * 2 / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = X - pw + a * (i + .5), z = PZ - pd + b * (j + .5); if ((x - a / 2 - X + w) * (d - .1) + (Z + .1 - z - b / 2) * 3.5 < 1.6 && z > Z) continue; p.push(P(b0(a + .01, .055, b + .01), 0xb8a988, [x, .03, z]), P(b0(a - .06, .03, b - .06), (i + j) % 2 ? 0xe9e1d0 : 0xd6cbb4, [x, .066, z])); } // kaleye bakan köşe pahlı
  const L = pd * 2 - 1.4; p.push(P(B(1.5, .03, L), 0x2f5fc4, [X, .092, PZ + .7]), P(B(1.7, .025, L + .1), COL.gold, [X, .086, PZ + .7]), P(C(.34, .34, .03, 18), COL.gold, [X, .115, PZ + 2.9], [0, 0, 0], [1.15, 1, .9])); for (let i = 0; i < 4; i++) { const t = -.75 + i * .5; p.push(P(C(.13, .13, .03, 12), COL.gold, [X + Math.sin(t) * .56, .115, PZ + 2.82 - Math.cos(t) * .5])); }
  // kürsü
  const K0 = PZ - pd; p.push(P(B(3.7, .3, 1.5), TAS, [X, .2, K0 + .95]), P(B(3.0, .22, 1.1), 0xf5efe2, [X, .45, K0 + .85]), P(B(1.3, .16, .4), TAS2, [X, .12, K0 + 1.9]), P(B(.72, .5, .55), 0xc4322c, [X, .8, K0 + .8]), P(B(.72, .95, .14), 0xc4322c, [X, 1.15, K0 + .55]), P(B(.84, .1, .2), COL.gold, [X, 1.66, K0 + .55]));
  for (const s of [-1, 1]) p.push(P(s0(.13), COL.gold, [X + s * .4, 1.76, K0 + .55]), P(C(.28, .22, .34, 10), 0xb5553a, [X + s * 1.2, .73, K0 + .85]), P(s0(.3), YESIL2, [X + s * 1.2, 1.05, K0 + .85]), P(s0(.1), 0xff6f9f, [X + s * 1.2, 1.32, K0 + .95]));
  // direkler ve flamalar; köşelerde silah askısı ve talim mankeni
  for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { const x = s < 0 && k > 0 ? X - 2.55 : X + s * (pw - .05), z = PZ + k * (pd - .1), c = k ? 0x2f5fc4 : 0xc4322c; p.push(P(C(.2, .26, .3, 10), TAS, [x, .2, z]), P(C(.05, .06, 3.1, 7), 0x7a4e2a, [x, 1.7, z]), P(s0(.11), COL.gold, [x, 3.32, z]), P(B(.7, 1.15, .05), c, [x - s * .4, 2.55, z]), P(B(.72, .1, .055), COL.gold, [x - s * .4, 2.02, z]), P(C(.13, .13, .06, 10), COL.gold, [x - s * .4, 2.62, z + .01], [PI / 2, 0, 0])); }
  for (const s of [-1, 1]) { const x = X + s * (pw - 1.0), z = K0 + 1.0; p.push(P(B(1.1, .08, .1), AGAC, [x, .85, z]), P(B(1.1, .08, .3), AGAC, [x, .12, z])); for (const u of [-.5, .5]) p.push(P(B(.09, .9, .12), AGAC, [x + u, .45, z])); for (let i = 0; i < 4; i++) p.push(P(C(.025, .025, 1.35, 5), 0x7a4e2a, [x - .33 + i * .22, .75, z + .08], [-.12, 0, 0]), P(K(.06, .22, 5), 0xdfe4ec, [x - .33 + i * .22, 1.52, z - .01], [-.12, 0, 0])); }
}
// depo korumaları: iki yanda nöbetçi kulübesi, mangal ve sınır çiti; askerler ayrı çizilir
function depoKoruma(p, D) {
  for (const s of [-1, 1]) { const x = D[0] + s * 5.35, z = D[1] + .1; p.push(P(B(1.0, .1, 1.0), TAS2, [x, .05, z]), P(B(.86, 1.5, .1), 0x2f5fc4, [x, .85, z - .42])); for (const u of [-1, 1]) p.push(P(B(.1, 1.5, .86), 0x3a6fd0, [x + u * .4, .85, z])); p.push(P(K(.86, .62, 4), 0xc4322c, [x, 1.92, z], [0, PI / 4, 0]), P(s0(.09), COL.gold, [x, 2.27, z]), P(B(.34, .34, .04), COL.gold, [x, 1.5, z + .44], [0, 0, PI / 4]));
    for (const u of [-1, 1]) { const mz = z + u * 2.55; p.push(P(C(.05, .08, .75, 6), 0x3f3a48, [x + s * .35, .38, mz]), P(C(.26, .15, .22, 10), 0x3f3a48, [x + s * .35, .84, mz]), P(K(.17, .42, 7), 0xff9a2c, [x + s * .35, 1.12, mz]), P(K(.09, .26, 6), 0xffe066, [x + s * .35, 1.08, mz + .03])); } }
}
export const Meydan = {
  meydanTick() {
    const e = this.eco; if (!e || this.time < (this._mdT || 0)) return; this._mdT = this.time + 1; const c = e.w.castle, U = Object.keys(UNITS).filter((k) => (UNITS[k].castle || 1) <= c && !['kazmaci', 'avci'].includes(k)), im = c >= 4 ? U.length + '.' + !!this.hafif : '';
    if (im !== this._mdI) { this._mdI = im; this.meydanKur(U); } if (this._mdA) this._mdA.visible = this.raid?.state !== 'raid'; // akında askerler kapılarda
  },
  meydanKur(U) {
    if (this._md) { for (const m of [this._md, this._mdA]) if (m) { this.scene.remove(m); if (m === this._md) copeAt(m); } if (this._mdN) this.scene.remove(this._mdN); this._md = this._mdA = this._mdN = null; this.world.colliders = this.world.colliders.filter((c) => !c.meydan); } if (!this._mdI) return;
    const p = [], [b, t, k] = [MEYDAN.bahce, MEYDAN.toren, MEYDAN.cesme], D = SLOT_BUYUK.depo[0]; bahce(p, ...b); toren(p, ...t); depoKoruma(p, D);
    // yol kenarı: alçak yeşillik ve çiçekle ayrılan evler ve depo tarafı
    bordur(p, [[-11.9, -3.75], [-3.4, -3.75]], [], 1); bordur(p, [[-.35, .9], [-.75, 5.2]], [], 1); bordur(p, [[7, -3.75], [15.3, -3.75]], [], 1); bordur(p, [[2.75, -.7], [2.35, 2.3]], [], 1); bordur(p, [[2.05, 4.6], [1.95, 5.6]], [], 1); p.push(P(C(1.5, 1.5, .03, 26), 0xe9d9b0, [k[0], .02, k[1]])); cesme(p, k[0], k[1], .72);
    const m = this._md = isaret(mesh(merge(p), vcMat()), 'meydan'); m.receiveShadow = true; this.scene.add(m);
    this.world.colliders.push({ x: b[0], z: b[1] - 1.2, r: 1.45, meydan: 1 }, { x: k[0], z: k[1], r: .95, meydan: 1 }, { x: t[0], z: t[1] - t[3] + 1.6, r: 1.4, meydan: 1 }, ...[-1, 1].map((s) => ({ x: D[0] + s * 5.35, z: D[1] + .1, r: .55, meydan: 1 })));
    // depo nöbetçileri: her yanda iki asker
    const N = this._mdN = new THREE.Group(); for (const s of [-1, 1]) for (const u of [-1, 1]) { const m = kisiModel(u > 0 ? 'mizrakli' : 'kilicli'); m.scale.setScalar(.86); m.position.set(D[0] + s * 5.35 + u * .58, 0, D[1] + 1.3); m.rotation.y = u * .2; m.castShadow = true; N.add(m); } this.scene.add(N);
    // tören düzeni: halının iki yanında sıra sıra askerler
    if (this.hafif || !U.length) return; const A = this._mdA = new THREE.Group(); let i = 0; const TS = ['kilicli', 'mizrakli', 'okcu', 'kilicli', 'topcu', 'okcu']; for (let r = 0; r < 3; r++) for (const s of [-1, 1]) for (const q of [0, 1]) { const o = kisiModel(TS[(r * 2 + q) % 6]); o.scale.setScalar(.88); o.position.set(t[0] + s * (1.45 + q * 1.15), .08, t[1] - .6 + r * 1.55); o.rotation.y = PI; o.castShadow = true; A.add(o); i++; } this.scene.add(A);
  },
};
