// v175: toprak yol ağı. Bütün binalar tek parça, kesintisiz toprak yollarla birbirine bağlı; yayalar, at arabaları, devriyeler ve traktör bu yollardan gider
import * as THREE from 'three';
import { ribbon } from './world.js?v=192';
import { MERA, MEYDAN } from './data.js?v=192';
import { DIS_YOL, BOY, grup } from './yerlesim.js?v=192';
import { kisiModel } from './ahali.js?v=192';
import { buildCart } from './buildings3d.js?v=192';
const rnd = (a, b) => a + Math.random() * (b - a), PI = Math.PI, hy = Math.hypot;
export const YAYA = ['kervanci', 'terzi', 'postaci', 'usta', 'cirak', 'banker', 'kalfa', 'hoca', 'doktor'];
// çizgiyi yuvarlatıp eşit aralıklı noktalara böler
export function sikLa(P, adim = .7) {
  const c = new THREE.CatmullRomCurve3(P.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'), n = Math.max(1, Math.round(c.getLength() / adim)), o = []; for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n); o.push([p.x, p.z]); } return o;
}
export const disDevam = (yon, uz) => { const S = sikLa(DIS_YOL[yon], 1), o = []; let u = 0; for (let i = 0; i < S.length; i++) { if (i) u += hy(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]); if (u > uz) break; o.push(S[i]); } return o; };

// yolun yuvarlak ucu: kenarı yumuşak daire (yol dokusunun kenar saydamlığını kullanır)
function yuvar([x, z], r) {
  const n = 18, p = [x, .0145, z], u = [.5, 0], no = [0, 1, 0], ix = []; for (let i = 0; i <= n; i++) { const a = i / n * PI * 2; p.push(x + Math.cos(a) * r, .0145, z + Math.sin(a) * r); u.push(0, Math.sin(a) * .5); no.push(0, 1, 0); if (i < n) ix.push(0, i + 2, i + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(no, 3)); g.setIndex(ix); return g;
}
// rotanın içinden geçtiği binaların çevresinden dolanır. D: [{ x, z, r }]
export function binaDolan(L, D) {
  let R = L; for (const o of D) { const ic = (q) => hy(q[0] - o.x, q[1] - o.z) < o.r; let i = R.findIndex(ic); if (i < 1) continue; let j = i; while (j < R.length && ic(R[j])) j++; if (j >= R.length) continue; const a = R[i - 1], b = R[j], u0 = Math.atan2(a[1] - o.z, a[0] - o.x); let f = Math.atan2(b[1] - o.z, b[0] - o.x) - u0; f = Math.atan2(Math.sin(f), Math.cos(f)); if (Math.abs(f) > 2.7) f = Math.sin(u0 + Math.abs(f) / 2) > 0 ? Math.abs(f) : Math.abs(f) - PI * 2; const n = Math.max(1, Math.round(Math.abs(f) * o.r / .7)), Y = []; for (let k = 1; k < n; k++) { const t = u0 + f * k / n; Y.push([o.x + Math.cos(t) * (o.r + .05), o.z + Math.sin(t) * (o.r + .05)]); } R = [...R.slice(0, i), ...Y, ...R.slice(j)]; } return R;
}

// ---------- ağ: noktalar ve komşular (saf hesap, testler/yolag.mjs dener) ----------
export function agKur(Y) { // Y: [{ P: [[x,z]…], w: ağırlık }]
  const N = [], K = [], H = new Map(), an = (x, z) => Math.floor(x / 1.2) + ',' + Math.floor(z / 1.2), bag = (a, b, w) => { const d = hy(N[a][0] - N[b][0], N[a][1] - N[b][1]) * w + .001; K[a].push([b, d]); K[b].push([a, d]); };
  for (const y of Y) { let o = -1; const kendi = new Set(); y.P.forEach(([x, z]) => { const i = N.length; N.push([x, z]); K.push([]); if (o >= 0) bag(o, i, y.w || 1); const cx = Math.floor(x / 1.2), cz = Math.floor(z / 1.2); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const j of H.get((cx + a) + ',' + (cz + b)) || []) if (!kendi.has(j) && hy(N[j][0] - x, N[j][1] - z) < .85) bag(i, j, 1); kendi.add(i); o = i; }); for (const i of kendi) { const k = an(...N[i]); if (!H.has(k)) H.set(k, []); H.get(k).push(i); } }
  return { N, K };
}
export function agYol(A, a, b) { // iki noktaya en yakın düğümler arasında en kısa yol
  const yakin = ([x, z]) => { let e = -1, d = 3.2; A.N.forEach((n, i) => { const u = hy(n[0] - x, n[1] - z); if (u < d) { d = u; e = i; } }); return e; }, s = yakin(a), t = yakin(b); if (s < 0 || t < 0) return null;
  const D = new Float64Array(A.N.length).fill(1e9), O = new Int32Array(A.N.length).fill(-1), Q = [[0, s]]; D[s] = 0;
  const koy = (q) => { let i = Q.push(q) - 1; while (i) { const u = (i - 1) >> 1; if (Q[u][0] <= q[0]) break; Q[i] = Q[u]; i = u; } Q[i] = q; }, al = () => { const r = Q[0], q = Q.pop(); if (Q.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= Q.length) break; if (c + 1 < Q.length && Q[c + 1][0] < Q[c][0]) c++; if (Q[c][0] >= q[0]) break; Q[i] = Q[c]; i = c; } Q[i] = q; } return r; };
  while (Q.length) { const [d, i] = al(); if (d > D[i]) continue; if (i === t) break; for (const [j, w] of A.K[i]) if (d + w < D[j]) { D[j] = d + w; O[j] = i; koy([d + w, j]); } }
  if (D[t] > 1e8) return null; const L = []; for (let i = t; i >= 0; i = O[i]) L.push(A.N[i]); L.reverse(); L.bedel = D[t]; return L;
}
export const YolAg = {
  // Y: [{ P, en (genişlik; yoksa yalnız ağda, çizimi başka yerde), w }]
  yolAgKur(Y) {
    for (const m of this._agM || []) { this.scene.remove(m); m.geometry.dispose(); } this._agM = []; for (const y of Y) y.P = sikLa(y.P); this._ag = agKur(Y); this._agS = (this._agS || 0) + 1; this._agB = null;
    // bütün yollar dört parçada birleşir: 80 yol 80 çizim olmasın
    const D = new Map(); for (const y of Y) { if (!y.en) continue; const g = ribbon(y.P.filter((_, i) => i % 2 === 0 || i === y.P.length - 1), y.en, this.world.pathMat, .0145).mesh.geometry, u0 = yuvar(y.P[0], y.en / 2), u1 = yuvar(y.P[y.P.length - 1], y.en / 2), o = y.P[y.P.length >> 1], k = `${o[0] > 4}${o[1] > 8}`; if (!D.has(k)) D.set(k, []); D.get(k).push(u0, u1, g); }
    this.world.agVar = 1; for (const m of [...this.world.anaYol, ...Object.values(this.world.pathMeshes)]) m.visible = false;
    for (const L of D.values()) { const G = new THREE.BufferGeometry(), idx = []; let n = 0; for (const g of L) { for (const i of g.index.array) idx.push(i + n); n += g.attributes.position.count; } for (const [ad, b] of [['position', 3], ['uv', 2], ['normal', 3]]) { const d = new Float32Array(n * b); let o = 0; for (const g of L) { d.set(g.attributes[ad].array, o); o += g.attributes[ad].array.length; } G.setAttribute(ad, new THREE.BufferAttribute(d, b)); } L.forEach((g) => g.dispose()); G.setIndex(idx); const m = new THREE.Mesh(G, this.world.pathMat); m.receiveShadow = true; m.renderOrder = 1.5; this.scene.add(m); this._agM.push(m); }
    // yolun üstünde kalan ağaç, kaya ve çalı kalkar
    // güneydeki ağacın tepesi de yolu örter: yolun hemen altı da açılır
    for (const y of Y) y.P.forEach(([x, z], i) => { if (i % 2) return; const r = (y.en || 1.8) / 2; this.world.acikla(x, z, r); this.world.acikla(x, z + 1.7, .5); this.world.calGizle(x, z, r); }); this.world.cimYol(this._ag.N);
    for (const k of this._yaya || []) k.L = null;
  },
  // a'dan b'ye yoldan giden rota: [Vector3…] ya da null. ra, rb: binaların içinde kalan uçlar atılır
  yolTarif(a, b, ra = 0, rb = 0) {
    if (!this._ag) return null; const L = agYol(this._ag, [a.x, a.z], [b.x, b.z]); if (!L) return null; const bd = L.bedel, D = (this._agB ??= this.eco.w.bld.filter((q) => q.lv > 0 && !['kale', 'kule'].includes(grup(q.t))).map((q) => { const p = this.slotPos(q); return { x: p.x, z: p.z, r: (q.t === 'tarla' ? 1.9 : BOY[q.t] || 1.3) + .4 }; }).concat(this.eco.w.castle >= 4 ? [{ x: MEYDAN.cesme[0], z: MEYDAN.cesme[1], r: 1.35 }] : [])).filter((q) => hy(q.x - a.x, q.z - a.z) > .3 && hy(q.x - b.x, q.z - b.z) > .3), o = binaDolan(L.filter(([x, z]) => hy(x - a.x, z - a.z) >= ra && hy(x - b.x, z - b.z) >= rb), D); if (o.length < 2) return null; const V = o.map(([x, z]) => new THREE.Vector3(x, 0, z)); V.bedel = bd; return V;
  },
  yolBina(A, B) { const a = this.slotPos(A), b = this.slotPos(B); return this.yolTarif(a, b, (BOY[A.t] || 1.3) + .35, (BOY[B.t] || 1.3) + .35); },
  // ---------- yayalar ve at arabaları ----------
  // binanın kapısı: ön yüz (güney); yaya buradan içeri girer, buradan çıkar
  kapiYer(b) { const p = this.slotPos(b), r = BOY[b.t] || 1.3; return [p.x, p.z + r * (b.t === 'tarla' ? 0 : .92)]; },
  gezRota(a, b) { // kapıdan kapıya: yolu bulur, uçlarda binanın çevresinden kapıya döner
    const L = this.yolBina(a, b); if (!L) return null; const uc = (B, q) => { const p = this.slotPos(B), r = (BOY[B.t] || 1.3) + .4, k = this.kapiYer(B); if (B.t === 'tarla') return [k]; const u0 = Math.atan2(q.z - p.z, q.x - p.x); let f = PI / 2 - u0; f = Math.atan2(Math.sin(f), Math.cos(f)); const n = Math.max(1, Math.round(Math.abs(f) * r / .8)), O = []; for (let i = 1; i <= n; i++) O.push([p.x + Math.cos(u0 + f * i / n) * r, p.z + Math.sin(u0 + f * i / n) * r]); return [...O, k]; };
    const V = (q) => new THREE.Vector3(q[0], 0, q[1]), R = [...uc(a, L[0]).reverse().map(V), ...L, ...uc(b, L[L.length - 1]).map(V)]; R.bedel = L.bedel; return R;
  },
  // sıradaki durak: ev → iş → çarşı ya da başka iş → ev
  durakSec(k) {
    const B = this._yyB, sec = (L) => L[Math.floor(Math.random() * L.length)], ev = B.filter((b) => b.t === 'kedievi' && b.slot < 3), is = B.filter((b) => b.t !== 'kedievi' && b.t !== 'liman'), ca = B.filter((b) => ['pazar', 'firin', 'kasap', 'hamam', 'banka', 'terzi', 'postane'].includes(b.t));
    if (k.at) return sec(is); k.ad = ((k.ad ?? Math.floor(Math.random() * 3)) + 1) % 3; return k.ad === 1 ? sec(is) : k.ad === 2 ? sec(ca.length ? ca : is) : ev.length && this.eco.w.castle >= 4 ? (k.evi && B.includes(k.evi) ? k.evi : (k.evi = sec(ev))) : sec(is);
  },
  yolcuTick(dt) {
    if (!this.eco || !this._ag || !dt) return; const hedef = this.hafif ? [3, 1] : [7, 2], savas = this.raid && (this.raid.state === 'raid' || this.raid.warned), Y = (this._yaya ??= []);
    if (this.time >= (this._yyT || 0)) { this._yyT = this.time + 2; const B = this.eco.w.bld.filter((b) => b.lv > 0 && !['kule', 'yardimci', 'depo', 'gozlem'].includes(b.t)); this._yyB = B; const n0 = Math.min(hedef[0], B.length >> 1), n1 = B.length > 8 ? hedef[1] : 0;
      for (const [at, n] of [[0, n0], [1, n1]]) { const S = Y.filter((k) => !!k.at === !!at); while (S.length > n) { const k = S.pop(); this.scene.remove(k.m); Y.splice(Y.indexOf(k), 1); } while (S.length < n) { const m = at ? buildCart() : kisiModel(YAYA[(Y.length * 4 + 1) % YAYA.length]); m.scale.setScalar(at ? 1.05 : .84); if (at) m.userData.load.visible = Math.random() < .6; m.visible = false; this.scene.add(m); const k = { m, at, f: rnd(0, 6), bek: rnd(0, 6) }; Y.push(k); S.push(k); } } }
    const B = this._yyB; let hesap = 0; for (const k of Y) {
      if (savas || this.placing) { k.m.visible = false; continue; }
      if (!k.L) { if ((k.bek -= dt) > 0 || hesap || !(B?.length > 1)) continue; hesap = 1; const a = k.son && B.includes(k.son) ? k.son : (k.son = this.durakSec(k)), b = this.durakSec(k), L = a && b && a !== b && (k.at ? this.yolBina(a, b) : this.gezRota(a, b)); if (!L || L.bedel > (k.at ? 60 : 95)) { k.bek = .5; if (Math.random() < .25) k.son = null; continue; } k.L = L; k.i = 0; k.son = b; if (k.at) k.m.userData.load.visible = Math.random() < .7; k.x = L[0].x; k.z = L[0].z; k.yaw = Math.atan2(L[1].x - k.x, L[1].z - k.z); k.gir = 0; }
      const m = k.m, h = k.L[Math.min(k.i + 1, k.L.length - 1)], dx = h.x - k.x, dz = h.z - k.z, d = hy(dx, dz), v = k.at ? 1.7 : 1.15; k.gir = Math.min(1, k.gir + dt * 2.5);
      // kapıda küçülerek içeri girer; evde ve işte bir süre kalır
      if (d < .25) { if (k.i >= k.L.length - 2) { if ((k.cik = (k.cik ?? 1) - dt * 2.5) <= 0) { k.L = null; k.cik = undefined; m.visible = false; k.bek = k.at ? rnd(3, 9) : k.son?.t === 'kedievi' ? rnd(12, 28) : rnd(5, 14); continue; } } else k.i++; } else { k.x += dx / d * Math.min(d, v * dt); k.z += dz / d * Math.min(d, v * dt); const y = Math.atan2(dx, dz), q = Math.atan2(Math.sin(y - k.yaw), Math.cos(y - k.yaw)); k.yaw += q * Math.min(1, dt * 4); }
      // sağdan yürürler: karşılaşınca iç içe geçmesinler; kapıya yaklaşınca ortalanır
      const uc = Math.min(1, Math.min(k.i, k.L.length - 2 - k.i) / 3), s = (k.at ? .12 : .34) * Math.max(0, uc), t = this.time * (k.at ? 9 : 8.5) + k.f; m.visible = this.nearCam(m.position, 30) || !this.hafif; m.position.set(k.x - Math.cos(k.yaw) * s, k.at ? 0 : Math.abs(Math.sin(t)) * .055, k.z + Math.sin(k.yaw) * s); m.rotation.set(0, k.yaw, k.at ? 0 : Math.sin(t) * .06); m.scale.setScalar((k.at ? 1.05 : .84) * Math.max(.01, Math.min(k.gir, k.cik ?? 1)));
      if (k.at) { const U = m.userData; U.legs.forEach((l, i) => { l.rotation.x = Math.sin(t + (i % 2) * PI) * .48; }); U.wheels.forEach((w) => { w.rotation.x += dt * 4; }); U.horse.position.y = Math.abs(Math.sin(t)) * .035; }
    }
  },
  // bir mahallenin çevresini dolaşan halka. G: binaların [{x, z, r}] listesi
  bolgeHalka(G) {
    if (!G.length) return null; const ox = G.map((o) => o.x).sort((a, b) => a - b)[G.length >> 1], oz = G.map((o) => o.z).sort((a, b) => a - b)[G.length >> 1], K = G.filter((o) => hy(o.x - ox, o.z - oz) < 17), N = []; for (const o of K) for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; N.push([o.x + Math.cos(a) * (o.r + 1.7), o.z + Math.sin(a) * (o.r + 1.7)]); }
    N.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), yari = (L) => { const h = []; for (const p of L) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }, H = [...yari(N), ...yari([...N].reverse())]; let P = sikLa([...H, H[0]], 1.3); P.pop();
    const F = this.world.F, B = this.eco.w.bld.filter((b) => b.lv > 0).map((b) => { const p = this.slotPos(b); return [p.x, p.z, (BOY[b.t] || 1.3) + .75]; }), E = [[4, 21, 6.9, 5.4], [1, 50.5, 13, 8.2], [MERA.x, MERA.z, MERA.rx + .9, MERA.rz + .9]], engel = [...B, [14, 22, 5.9], [43, 51, 6.2], [36, 53, 5.2], [46.5, 43.5, 4.6], [31, 54, 4.4], [60, 50.5, 5.3], [55.6, 54, 3.8], [64, 44.5, 4.4], ...this.world.colliders.filter((c) => !c.box && c.r < 1.6).map((c) => [c.x, c.z, c.r + .35])];
    const it = (p) => { let [x, z] = p; for (const [a, b, r] of engel) { const d = hy(x - a, z - b); if (d < r) { const u = d > .01 ? [(x - a) / d, (z - b) / d] : [1, 0]; x = a + u[0] * r; z = b + u[1] * r; } } for (const [a, b, rx, rz] of E) { const d = hy((x - a) / rx, (z - b) / rz); if (d < 1) { x = a + (x - a) / (d || 1); z = b + (z - b) / (d || 1); } } if (x > F.x0 - 1.4 && x < F.x1 + 1.4 && z > F.z0 - 1.4 && z < F.z1 + 1.4) { const m = [[x - F.x0 + 1.4, 0], [F.x1 + 1.4 - x, 1], [z - F.z0 + 1.4, 2], [F.z1 + 1.4 - z, 3]].sort((a, b) => a[0] - b[0])[0][1]; if (m === 0) x = F.x0 - 1.4; else if (m === 1) x = F.x1 + 1.4; else if (m === 2) z = F.z0 - 1.4; else z = F.z1 + 1.4; } return [x, Math.min(z, 57.6)]; };
    for (let t = 0; t < 4; t++) { P = P.map(it); if (t < 3) P = P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length]; return [(a[0] + p[0] * 2 + b[0]) / 4, (a[1] + p[1] * 2 + b[1]) / 4]; }); } return P.length > 4 ? P : null;
  },
  // düşman haritanın kenarından, toprak yolun devamından koşarak gelir; eski çıkış noktasına varınca savaş eskisi gibi işler
  dusmanGel(m) { if (m.st.fly || m.st.dig || m.raider || !DIS_YOL[m.side]) return; const L = disDevam(m.side, 24).reverse(), s = L[0]; m.gel = { L, i: 0, x: m.pos.x, z: m.pos.z }; m.gel.L[L.length - 1] = [m.pos.x, m.pos.z]; m.pos.x = s[0] + rnd(-.8, .8); m.pos.z = s[1] + rnd(-.8, .8); },
  dusmanGelis(m, dt) { const G = m.gel, h = G.L[Math.min(G.i, G.L.length - 1)], dx = h[0] - m.pos.x, dz = h[1] - m.pos.z, d = hy(dx, dz), s = Math.min(d, 8.5 * dt); if (d < .9) { if (++G.i >= G.L.length) m.gel = null; return; } m.pos.x += dx / d * s; m.pos.z += dz / d * s; m.yaw = Math.atan2(dx, dz); m.root.rotation.y = m.yaw; m.walk += dt * 14; },
};
