// v168: bina aralarına taş patika, çiçek ve yeşillik. Binaların o anki yerine göre çizilir, bina taşınınca yeniden kurulur.
// Hepsi iki parça halinde birleşir (yol ve bitki), her karede iş yapmaz.
import * as THREE from 'three';
import { merge, P, B, C, mesh, vcMat } from './models.js?v=198';
import { BOY, grup, yolUzak, PATIKA, PAZAR_YOL, YAVRU_YOL, DIS_YOL, KALE_ALAN, kimlik } from './yerlesim.js?v=198';
import { pathPoints } from './world.js?v=198';
import { GAR_YOL, GAR_YER, MERA, MERKEZ, SLOTS, KEEP_BUYUK, REGIONS, ESER_YERI, ESER_BOY, OYUN_YERI, AKV_YERLER } from './data.js?v=198';
const MAT = vcMat(), CICEK = [0xffffff, 0xffd84a, 0xff7fae, 0xb58cff, 0xff6a5a, 0x7fc8ff];
const S = (r, a = 6, b = 4) => new THREE.SphereGeometry(r, a, b), K = (r, h) => new THREE.ConeGeometry(r, h, 3, 1, true);
const uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), parca = (x, z, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, k = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a.x - dx * k, z - a.z - dz * k); };

// hangi iki bina arasında yol olacak: herkes en yakınına bağlanır, çok yakın olanlar da kendi aralarında
export function patikaAglari(L, kapali) {
  const E = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], d = uz(a, b), ara = d - a.r - b.r; if (ara > 6.5) continue; if (L.some((o) => o !== a && o !== b && parca(o.x, o.z, a, b) < o.r + .45) || kapali(a, b)) continue; E.push({ a, b, ara }); }
  E.sort((x, y) => x.ara - y.ara); const kok = new Map(L.map((o) => [o, o])), bul = (o) => { while (kok.get(o) !== o) o = kok.get(o); return o; }, D = new Map(L.map((o) => [o, 0])), out = [];
  for (const q of E) { const x = bul(q.a), y = bul(q.b); if (x !== y) kok.set(x, y); else if (q.ara > 3.6 || D.get(q.a) > 2 || D.get(q.b) > 2) continue; D.set(q.a, D.get(q.a) + 1); D.set(q.b, D.get(q.b) + 1); out.push(q); } return out;
}

// v171: birbirine bağlanmamış bina kümelerini engellerin çevresinden dolanan yolla bağlar. gecilmez(x, z): su, sur, tepe, kapalı bölge
export function uzakYollar(L, N, gecilmez) {
  const A = 1, X0 = -46, Z0 = -42, W = 110, H = 98, kok = new Map(L.map((o) => [o, o])), bul = (o) => { while (kok.get(o) !== o) o = kok.get(o); return o; }; for (const q of N) { const a = bul(q.a), b = bul(q.b); if (a !== b) kok.set(a, b); }
  const sahip = new Array(W * H), dolu = new Uint8Array(W * H), ix = (x, z) => Math.round((x - X0) / A) + Math.round((z - Z0) / A) * W; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (gecilmez(X0 + i * A, Z0 + j * A)) dolu[i + j * W] = 1;
  for (const o of L) { const R = Math.ceil(o.r + .4); for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { const x = Math.round(o.x) + i, z = Math.round(o.z) + j; if (x < X0 || z < Z0 || x >= X0 + W || z >= Z0 + H || Math.hypot(x - o.x, z - o.z) > o.r + .35) continue; const k = ix(x, z); if (!sahip[k]) sahip[k] = o; } }
  const out = [], yolda = new Set(), umutsuz = new Set();
  for (let tur = 0; tur < 40; tur++) {
    const G = new Map(); for (const o of L) { const k = bul(o); if (!G.has(k)) G.set(k, []); G.get(k).push(o); } if (G.size < 2) break; const S = [...G].filter(([k]) => !umutsuz.has(k)).sort((a, b) => a[1].length - b[1].length)[0]; if (!S || S[1].length === Math.max(...[...G.values()].map((v) => v.length))) break;
    // kümenin bütün binalarından aynı anda yayılır; ilk ulaşılan yabancı bina en yakınıdır
    const U = new Float32Array(W * H).fill(1e9), ONCE = new Int32Array(W * H).fill(-1), kova = []; const it = (k, d) => { const q = Math.floor(d * 2); (kova[q] ??= []).push(k); }; for (const o of S[1]) for (let k = 0; k < W * H; k++) if (sahip[k] === o) { U[k] = 0; it(k, 0); }
    let son = -1; for (let q = 0; q < kova.length && q < 150 && son < 0; q++) for (let n = 0; n < (kova[q]?.length || 0); n++) { const k = kova[q][n]; if (Math.floor(U[k] * 2) !== q) continue; if (sahip[k] && bul(sahip[k]) !== S[0]) { son = k; break; } const x = k % W, z = (k / W) | 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { if (!a && !b) continue; const i = x + a, j = z + b; if (i < 0 || j < 0 || i >= W || j >= H) continue; const m = i + j * W; if (dolu[m] && !sahip[m]) continue; const d = U[k] + (a && b ? 1.41 : 1) * (yolda.has(m) ? .45 : 1); if (d < U[m] - .01) { U[m] = d; ONCE[m] = k; it(m, d); } } }
    if (son < 0) { umutsuz.add(S[0]); continue; } const hedef = sahip[son], R = []; let k = son, bas = null; while (k >= 0) { R.push([X0 + k % W, Z0 + ((k / W) | 0)]); if (sahip[k] && bul(sahip[k]) === S[0]) bas = sahip[k]; yolda.add(k); k = ONCE[k]; }
    const P0 = R.filter(([x, z]) => Math.hypot(x - hedef.x, z - hedef.z) > hedef.r * .9 && Math.hypot(x - bas.x, z - bas.z) > bas.r * .9); kok.set(S[0], bul(hedef)); if (P0.length > 1) { let Q = P0; for (let t = 0; t < 3; t++) Q = Q.map((q, i) => (i && i < Q.length - 1 ? [(Q[i - 1][0] + q[0] * 2 + Q[i + 1][0]) / 4, (Q[i - 1][1] + q[1] * 2 + Q[i + 1][1]) / 4] : q)); out.push({ a: bas, b: hedef, R: Q }); }
  }
  return out;
}

// yol kenarı eşyaları; a: yola bakan yön
function yolEsya(G, tur, x, z, a) {
  const c = Math.cos(a), s = Math.sin(a), q = (dx, y, dz) => [x + dx * c + dz * s, y, z - dx * s + dz * c], r = [0, a, 0];
  if (tur === 'bank') { G.push(P(B(1.2, .08, .42), 0xc08a50, q(0, .38, 0), r), P(B(1.2, .13, .06), 0xb57a42, q(0, .6, -.2), r), P(B(1.2, .13, .06), 0xb57a42, q(0, .8, -.2), r)); for (const k of [-.48, .48]) G.push(P(B(.09, .38, .38), 0x4a4038, q(k, .19, 0), r), P(B(.07, .52, .07), 0x4a4038, q(k, .62, -.22), r)); }
  else if (tur === 'fener') G.push(P(C(.13, .17, .16, 8), 0x5a5048, [x, .08, z]), P(C(.045, .06, 1.55, 6), 0x3f3a48, [x, .85, z]), P(B(.27, .32, .27), 0xffe08a, [x, 1.75, z], r), P(B(.33, .05, .33), 0x3f3a48, [x, 1.58, z], r), P(new THREE.ConeGeometry(.27, .22, 4), 0x3f3a48, [x, 2.02, z], [0, a + Math.PI / 4, 0]));
  else if (tur === 'fici') { G.push(P(C(.27, .24, .5, 10), 0x9a6236, [x, .25, z]), P(C(.285, .285, .05, 10), 0x4a4038, [x, .38, z]), P(C(.27, .27, .05, 10), 0x4a4038, [x, .12, z])); for (let i = 0; i < 5; i++) { const t = i * 1.257; G.push(P(S(.12, 6, 4), 0x5fa038, [x + Math.cos(t) * .15, .55, z + Math.sin(t) * .15]), P(S(.085, 6, 4), CICEK[i % CICEK.length], [x + Math.cos(t) * .16, .68, z + Math.sin(t) * .16])); } }
  else if (tur === 'comlek') { for (const [k, h, f] of [[-.24, .42, 0xc4643e], [.2, .3, 0xe0a050]]) { const [px, , pz] = q(k, 0, 0); G.push(P(C(h * .5, h * .34, h, 10), f, [px, h / 2, pz]), P(S(h * .52, 7, 5), 0x4c9433, [px, h + .1, pz]), P(S(.08, 5, 3), CICEK[k > 0 ? 1 : 3], [px + .06, h + .32, pz + .05])); } }
  else G.push(P(C(.055, .07, 1.5, 6), 0x7a4e2a, [x, .75, z]), P(B(.85, .24, .06), 0xd9a860, q(.12, 1.3, .05), [0, a, .06]), P(B(.7, .22, .06), 0xc89048, q(-.1, 1.0, .05), [0, a, -.07]), P(S(.08, 6, 4), 0xf2c14e, [x, 1.54, z]));
}

export const Cevre = {
  cevreTick() {
    if (this.time < (this._cvT || 0) || this.raid?.state === 'raid' || this.placing) return; this._cvT = this.time + 1.5; const w = this.eco.w, k = `${this.yerImza()}|${w.bld.filter((b) => b.lv > 0).length}.${w.bld.length}|${w.castle}|${(w.regions || []).length}|${Object.values(w.eser || {}).filter((q) => q.lv).length}|${this.hafif}|${this._ae?.x ?? ''}|${this._gr?.ev ? 1 : 0}|${this._trs?.g ? 1 : 0}|${this._tt?.g ? 1 : 0}`; if (k === this._cvK) return; this._cvK = k; this.cevreKur();
  },
  cevreSil() { for (const m of this._cv || []) { this.scene.remove(m); m.geometry?.dispose(); if (m.isGroup) for (const q of m.children) q.dispose(); } this._cv = null; this._cvK = null; },
  cevreKur() {
    const k0 = this._cvK; this.cevreSil(); this._cvK = k0; const e = this.eco, w = e.w, F = KALE_ALAN[3];
    let s = 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const L = w.bld.filter((b) => b.lv > 0 && !['kale', 'kule'].includes(grup(b.t)) && !['depo', 'gozlem'].includes(b.t)).map((b) => { const p = this.slotPos(b); return { x: p.x, z: p.z, r: BOY[b.t] || 1.3, t: b.t, id: kimlik(b) }; }); if (e.done('gozlem').length) L.push({ x: SLOTS.gozlem[0][0], z: 60.6, r: .5, t: 'iskele' }); for (const id in ESER_YERI) if (e.eserBina) L.push({ x: ESER_YERI[id][0], z: ESER_YERI[id][1], r: ESER_BOY[id] || 1.8, t: 'eser' });
    const bolge = (x, z) => Object.keys(REGIONS).some((id) => { const q = REGIONS[id].box; return !e.regionOpen(id) && x > q[0] && x < q[2] && z > q[1] && z < q[3]; }), su = (x, z, p = 0) => ((x - 4) / (6.3 + p)) ** 2 + ((z - 21) / (4.7 + p)) ** 2 < 1 || ((x - 1) / (12.5 + p)) ** 2 + ((z - 50.5) / (7.6 + p)) ** 2 < 1 || z > 59;
    const olmaz = (x, z) => (x > F.x0 - .9 && x < F.x1 + .9 && z > F.z0 - .9 && z < F.z1 + .9) || su(x, z) || Math.hypot(x - 14, z - 22) < 5.4 || Math.hypot(x - 46.5, z - 43.5) < 4.6 || bolge(x, z), yapi = [...(this._gr?.hal ? [-5, -2, 1, 4].map((d) => [GAR_YER[0] + (d % 2 ? 2.4 : -1), GAR_YER[1] + d]) : []), ...Object.values(ESER_YERI), OYUN_YERI, AKV_YERLER[0]];
    const hub = (o) => MERKEZ[o.t] && L.find((q) => q.t === MERKEZ[o.t] && uz(q, o) < 15), MB = L.map((o) => ({ a: hub(o), b: o, ara: 0, genis: 1 })).filter((q) => q.a), bagli = new Set(MB.flatMap((q) => [q.a, q.b]));
    const N = patikaAglari(L, (a, b) => { for (let t = .1; t < 1; t += .1) if (olmaz(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t)) return true; return false; }).filter((q) => !(bagli.has(q.a) && bagli.has(q.b))).concat(MB), G = [];
    // toprak yollar da ağın parçası: güney patikası ve pazar yolu
    const DUR = [PATIKA[3], PATIKA[5], PAZAR_YOL[2], PAZAR_YOL[5], PAZAR_YOL[8], YAVRU_YOL[YAVRU_YOL.length - 1]].map(([x, z]) => ({ x, z, r: .5, t: 'yol' })), N2 = DUR.slice(1, 5).map((q, i) => ({ a: DUR[i], b: q })), UZ = uzakYollar([...L.filter((o) => o.t !== 'iskele' && o.t !== 'liman'), ...DUR], [...N, ...N2], olmaz);
    // v175: her bağlantı tek parça toprak yol: bir binanın altından başlar, ötekinin altında biter, arada kesilmez
    const Y = N.map(({ a, b, genis }) => { const d = uz(a, b) || 1, ux = (b.x - a.x) / d, uz_ = (b.z - a.z) / d, e1 = genis ? (R() - .5) * .5 : (R() - .5) * 1.1; return { P: [[a.x, a.z], [a.x + (b.x - a.x) * .3 - uz_ * e1 * .7, a.z + (b.z - a.z) * .3 + ux * e1 * .7], [a.x + (b.x - a.x) * .7 - uz_ * e1 * .7, a.z + (b.z - a.z) * .7 + ux * e1 * .7], [b.x, b.z]], en: genis ? 1.9 : 1.6 }; });
    for (const u of UZ) Y.push({ P: [[u.a.x, u.a.z], ...[...u.R].reverse().filter((_, i) => i % 3 === 1 && i < u.R.length - 1), [u.b.x, u.b.z]], en: 1.6 });
    const kv = L.find((o) => o.t === 'kervansaray');
    if (kv) { let en = null, ed = 13; for (let i = 0; i < 48; i++) for (let q = 1; q < 11; q += .5) { const a = i / 48 * 6.283, x = kv.x + Math.sin(a) * (kv.r + q), z = kv.z + Math.cos(a) * (kv.r + q), c = q + (Math.cos(a) < .2 ? 2 : 0); if (c < ed && yolUzak(x, z, 0) < .5 && !L.some((o) => o !== kv && parca(o.x, o.z, kv, { x, z }) < o.r + .8)) { ed = c; en = [x, z]; } } if (en) Y.push({ P: [[kv.x, kv.z], [(kv.x + en[0]) / 2, (kv.z + en[1]) / 2 + .5], en], en: 2.2 }); }
    // haritanın kendi yolları (çizimlerini de bu ağ yapar) ve Büyük Kale'de kalenin kapılarına giden yollar
    Y.push({ P: PATIKA, en: 1.8 }, { P: PAZAR_YOL, en: 2 }, { P: YAVRU_YOL, en: 1.7 }); for (const y of Object.keys(this.paths || {})) Y.push({ P: [...[...DIS_YOL[y]].reverse().slice(0, -1), ...pathPoints(y, this.world.level)], en: 2.6, w: 1.8, sus: 0 });
    if (w.castle >= 4) { const K = KEEP_BUYUK, gz = Math.round((F.z0 + 7) / 2); for (const P of [[[K.x, K.z], [2, F.z0 + 3], [2, F.z0 - 1.6]], [[K.x, K.z], [F.x1 - 4, gz], [F.x1 + 1.6, gz]], [[K.x, K.z], [F.x0 + 4, gz], [F.x0 - 1.6, gz]], [[K.x, K.z], [.9, 1.5], [.5, F.z1 + .4]]]) Y.push({ P, en: 2, w: P[1][0] === .9 ? 1 : 8, sus: 0 }); if (e.done('kedievi').length) Y.push({ P: [[-12.3, .1], [-8.8, -.05], [-4.8, -.1], [-2.5, -.45], [1.1, .1]], en: 1.35, sus: 0 }); }
    // kıyı ve tekil yapılar: Liman, Akvaryum, Gözlemevi iskelesi, Oyun Evi
    const yk = (x, z, ...yok) => L.filter((o) => !yok.includes(o.t)).sort((p, q) => Math.hypot(p.x - x, p.z - z) - Math.hypot(q.x - x, q.z - z))[0], ekle = (...P) => Y.push({ P, en: 1.7 });
    const lm = L.find((o) => o.t === 'liman'), isk = L.find((o) => o.t === 'iskele'), ak = this._ae?.x != null && AKV_YERLER.some((q) => q[0] === this._ae.x), AK = AKV_YERLER[0];
    if (lm) { const o = yk(-14.5, 43, 'liman', 'balikci', 'iskele'); if (o) ekle([lm.x, lm.z - .6], [-17.2, 55.6], [-18, 49], [o.x - .4, o.z]); }
    if (ak || isk) { const o = yk(...AK, 'liman', 'balikci', 'iskele'); if (o) ekle([...AK], [(AK[0] + o.x) / 2 + .8, (AK[1] + o.z) / 2 + .6], [o.x, o.z]); } if (isk) ekle([isk.x, isk.z + .4], [10.5, 59], [15.5, 55.4], [...AK]);
    if (this._trs?.g) { const o = yk(...AK, 'liman', 'balikci', 'iskele'); if (!ak && !isk && o) ekle([...AK], [(AK[0] + o.x) / 2 + .8, (AK[1] + o.z) / 2 + .6], [o.x, o.z]); ekle([19.4, 60.4], [19.2, 57.6], [17.2, 54], [...AK]); } // turist iskelesi
    if (this._tt?.g) ekle([25.4, 59.8], [22.6, 58.7], [19.2, 57.6]); // tatil adası köprüsü
    { const o = yk(-15, 43, 'liman', 'balikci', 'iskele'); if (lm) ekle([...OYUN_YERI], [-16, 51.6], [-17.9, 51.4]); else if (o) ekle([...OYUN_YERI], [-16.4, 49.6], [-16, 45.5], [o.x, o.z]); }
    const ah = L.filter((o) => o.t === 'ahir' && this.meraYakin(o)); this.meraKur(ah.length > 0); if (ah.length) { const o = ah.sort((a, b) => Math.hypot(a.x - MERA.kapi[0], a.z - MERA.kapi[1]) - Math.hypot(b.x - MERA.kapi[0], b.z - MERA.kapi[1]))[0]; ekle([MERA.kapi[0] - 1, MERA.kapi[1] + .5], [...MERA.kapi], [o.x, o.z]); }
    if (this._gr?.ev) { if (kv && Math.hypot(kv.x - GAR_YOL[0][0], kv.z - GAR_YOL[0][1]) < 1) Y.push({ P: GAR_YOL, en: 2.2 }); else { Y.push({ P: GAR_YOL.slice(2), en: 2.2 }); const o = yk(18, -30, 'liman', 'balikci', 'iskele'); if (o) ekle([o.x, o.z], [(o.x + GAR_YOL[2][0]) / 2 + .3, (o.z + GAR_YOL[2][1]) / 2 + .3], [...GAR_YOL[2]]); } }
    this.yolAgKur(Y);
    // yol kenarı: çiçek, çalı ve sırayla bank, fener, fıçı, tabela, çömlek
    const AG = this._ag, kare = new Map(), kk = (x, z) => Math.floor(x / 2) + ',' + Math.floor(z / 2); for (const n of AG.N) { const k = kk(...n); if (!kare.has(k)) kare.set(k, []); kare.get(k).push(n); }
    const yolda = (x, z) => { let d = 9; const i = Math.floor(x / 2), j = Math.floor(z / 2); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const n of kare.get((i + a) + ',' + (j + b)) || []) d = Math.min(d, Math.hypot(n[0] - x, n[1] - z)); return d; };
    const insaat = w.bld.filter((b) => !(b.lv > 0)).map((b) => ({ ...this.slotPos(b), r: BOY[b.t] || 1.3 })), engel = [...this.world.colliders.filter((c) => !c.box && c.r < 1.6), ...insaat], dolu = (x, z, p) => engel.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + p), esya = [], bos = (x, z, p, yk) => yolda(x, z) > yk && ((x - MERA.x) / (MERA.rx + 1)) ** 2 + ((z - MERA.z) / (MERA.rz + 1)) ** 2 > 1 && !olmaz(x, z) && !dolu(x, z, p) && !L.some((q) => (q.t === 'tarla' ? Math.abs(q.x - x) < 2.7 && Math.abs(q.z - z) < 1.9 : Math.hypot(q.x - x, q.z - z) < q.r + p)) && !yapi.some((q) => Math.hypot(q[0] - x, q[1] - z) < (q === ESER_YERI.ambar ? 3.4 : 2.3)); let sira = 0;
    for (const y of Y) { if (y.sus === 0) continue; const yr = y.en / 2; let son = 1.5; for (let i = 2; i < y.P.length - 2; i++) { const [x, z] = y.P[i], [x2, z2] = y.P[i + 1], h = Math.hypot(x2 - x, z2 - z) || 1, nx = -(z2 - z) / h, nz = (x2 - x) / h, s = R() < .5 ? -1 : 1; son += h; if (Math.abs(x) > 62) continue;
        if (son > (this.hafif ? 7 : 4.2)) for (const s1 of [s, -s]) { const px = x + nx * s1 * (yr + .62), pz = z + nz * s1 * (yr + .62); if (!bos(px, pz, .5, yr + .3) || esya.some((q) => Math.hypot(q[0] - px, q[1] - pz) < 3.4)) continue; esya.push([px, pz]); { const n0 = G.length, tur = ['bank', 'fener', 'fici', 'bank', 'comlek', 'fener', 'tabela'][sira++ % 7], a0 = Math.atan2(-nx * s1, -nz * s1); yolEsya(G, tur, px, pz, a0); for (let q = n0; q < G.length; q++) G[q].esk = 1; (G.liste ??= []).push({ ad: { fici: 'esfici', tabela: 'yontabela' }[tur] || tur, x: px, z: pz, a: a0, s: 1 }); } son = 0; break; }
        if ((this.hafif && i % 3) || R() > .5) continue; const o = yr + .22 + R() * .35, px = x + nx * o * s, pz = z + nz * o * s; if (!bos(px, pz, .15, yr + .02) || esya.some((q) => Math.hypot(q[0] - px, q[1] - pz) < .95)) continue; this.cevreBitki(G, px, pz, R); } }
    // büyük kervansarayın çevresine çit ve ağaççık
    if (kv) for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, x = kv.x + Math.sin(a) * (kv.r + .55), z = kv.z + Math.cos(a) * (kv.r + .55); if (Math.cos(a) > .93 || olmaz(x, z) || yolda(x, z) < 1.35 || L.some((q) => q !== kv && Math.hypot(q.x - x, q.z - z) < q.r + .35)) continue; if (i % 4 === 0) G.push(P(C(.05, .07, .5, 6), 0x7a5230, [x, .25, z]), P(S(.33, 7, 5), 0x4f9a35, [x, .72, z], [0, 0, 0], [1, 1.15, 1]), P(S(.2, 7, 5), 0x66b545, [x + .1, .95, z + .08])); else this.cevreBitki(G, x, z, R, i % 2); }
    // haritanın dört köşesi ayrı parça: ekranda görünmeyen köşe çizilmez
    this._cv = []; this._cv.liste = G.liste || []; this._cv.eski = []; const kos = new Map(); for (const g of G) { const k = `${g.pos[0] > 4}${g.pos[2] > 0}${g.esk || ''}`; if (!kos.has(k)) kos.set(k, []); kos.get(k).push(g); }
    for (const L4 of kos.values()) { const m = mesh(merge(L4), MAT, false); m.receiveShadow = true; this.scene.add(m); this._cv.push(m); if (L4[0].esk) this._cv.eski.push(m); }
    this._cvSay = { uzak: UZ.length, yol: Y.length, esya: esya.length, bitki: G.length };
  },
  cevreBitki(G, x, z, R, tur = R() < .3 ? 1 : 0) {
    if (tur) { const n0 = G.length, r = .2 + R() * .12; G.push(P(S(r, 7, 4), 0x4c9433, [x, r * .7, z], [0, 0, 0], [1.15, .9, 1]), P(S(r * .7, 6, 3), 0x62ad42, [x + r * .55, r * .75, z + r * .4])); const c = CICEK[Math.floor(R() * 6)]; for (let i = 0; i < 3; i++) G.push(P(S(.05, 4, 2), c, [x + (R() - .5) * r * 1.5, r * 1.35 + R() * .06, z + (R() - .2) * r])); for (let q = n0; q < G.length; q++) G[q].esk = 1; (G.liste ??= []).push({ ad: 'cali', x, z, a: x * 7, s: r * 2.3 }); return; }
    const c = CICEK[Math.floor(R() * 6)], n = 3 + Math.floor(R() * 3); for (let i = 0; i < n; i++) { const a = R() * 6.28, d = R() * .24, h = .15 + R() * .14, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; G.push(P(K(.035, h, 4), 0x5fa038, [px, h / 2, pz]), P(S(.075, 5, 2), c, [px, h + .02, pz], [0, R() * 3, 0], [1, .6, 1]), P(S(.035, 4, 2), c === 0xffd84a ? 0xb8651c : 0xffcf3a, [px, h + .06, pz])); }
  },
};
