// v166: kare kare bina taşıma: rastgele binlerce taşımadan sonra yollar açık, binalar ayrı, her tür kendi alanında ve kalan binalar kurulabilir olmalı
import { Economy, newWorld } from '../src/economy.js';
import { SLOTS, B, REGIONS, slotXZ } from '../src/data.js';
import * as Y from '../src/yerlesim.js';
const ok = (c, m) => console.log(c ? 'OK  ' : 'HATA', m), uz = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const ince = (P) => { const o = []; for (let i = 1; i < P.length; i++) for (let k = 0; k <= 1; k += .1) o.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k]); return o; };
let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, sec = (L) => L[Math.floor(R() * L.length)];
const kur = (kale, oran) => { const w = newWorld(Date.now()); w.castle = kale; w.regions = kale >= 10 ? Object.keys(REGIONS) : kale >= 2 ? ['orman', 'gol', 'dag'] : []; w.bld = []; let id = 1;
  for (const [t, L] of Object.entries(SLOTS)) L.forEach((q, i) => { if (q[2] <= kale && (!q[3] || w.regions.includes(q[3])) && (t === 'depo' || R() < oran)) w.bld.push({ id: id++, t, slot: i, lv: 3, until: 0, w: 1 }); }); w.nextId = 500; return new Economy(w); };
const ic = ['kale', 'kule'];
function denetle(e, kale) {
  const w = e.w, F = Y.KALE_ALAN[Math.min(kale, 4) - 1], kotu = [], K = w.bld.map((x) => ({ x, p: Y.yerXZ(w, x.t, x.slot), r: Y.BOY[x.t] || 1.3, g: Y.grup(x.t), k: !!w.konum?.[Y.kimlik(x)] })), yol = ['n', 'e', 'w'].flatMap((y) => ince([...Y.DUSMAN_YOL[y].filter(([a, c]) => !(a > F.x0 - 1.5 && a < F.x1 + 1.5 && c > F.z0 - 1.5 && c < F.z1 + 1.5)), Y.kapiDis(y, Math.min(kale, 4) - 1)]));
  K.forEach((k, i) => { const sur = k.p[0] > F.x0 && k.p[0] < F.x1 && k.p[1] > F.z0 && k.p[1] < F.z1, t = k.x.t;
    for (let j = i + 1; j < K.length; j++) { const o = K[j], b = uz(k.p, o.p) - k.r - o.r; if ((k.k || o.k) && b < .45 && !['tasocagi demir', 'depo kule'].includes(`${t} ${o.x.t}`)) kotu.push(`dar ${t} ${o.x.t} ${b.toFixed(1)}`); }
    if (!k.k) return; if (ic.includes(k.g) !== sur) kotu.push(`${t} surun yanlış tarafında`); if (k.g === 'askeri' && !(k.p[0] < -4 && k.p[1] < 6)) kotu.push(`${t} kamp dışında`); if (['tarla', 'ahir', 'bag', 'kumes'].includes(t) && k.p[1] < 6) kotu.push(`${t} kuzeyde`);
    if (!ic.includes(k.g) && yol.some((q) => uz(k.p, q) - k.r < 1.4)) kotu.push(`${t} düşman yolunda`); if (!ic.includes(k.g) && t !== 'pazar' && Y.PATIKA.some((q) => uz(k.p, q) < k.r + .5)) kotu.push(`${t} patikada`); if (((k.p[0] - 1) / 12.5) ** 2 + ((k.p[1] - 50.5) / 7.6) ** 2 < 1 && t !== 'balikci') kotu.push(`${t} gölde`); });
  return kotu;
}
for (const [kale, oran] of [[1, 1], [2, .7], [3, 1], [3, .3], [4, .5], [9, 1], [9, .3], [15, .6], [27, 1], [30, .8]]) {
  const e = kur(kale, oran), w = e.w, N0 = w.bld.length; let n = 0, takas = 0, kotu = [], cesit = new Set(), red = 0;
  for (let tur = 0; tur < 260; tur++) {
    const b = sec(w.bld); if (!Y.grup(b.t)) continue; const once = JSON.stringify(b); let h = null; if (R() < .3) { const o = sec(w.bld.filter((x) => x !== b && Y.grup(x.t) === Y.grup(b.t))); if (o) h = Y.yerXZ(w, o.t, o.slot); } if (!h) h = sec(Y.uygunKareler(w, b, ic.includes(Y.grup(b.t)) ? 1 : 2)); if (!h) continue;
    const r = e.tasi(b, h[0], h[1]); if (!r.ok) { red++; continue; } n++; if (r.es) takas++; cesit.add(b.t); if (JSON.stringify(b) !== once) kotu.push('bina değişti'); if (uz(Y.yerXZ(w, b.t, b.slot), h) > .03) kotu.push('yanlış yer'); if (tur % 10 === 0) kotu.push(...denetle(e, kale));
  }
  kotu.push(...denetle(e, kale)); const kayit = JSON.stringify(w.konum), e2 = new Economy(JSON.parse(JSON.stringify(w))); if (JSON.stringify(e2.w.konum) !== kayit) { kotu.push('kayıttan aynı dönmedi'); if (process.env.D) for (const k in w.konum) if (String(w.konum[k]) !== String(e2.w.konum?.[k])) console.log(kale, k, w.konum[k], e2.w.konum?.[k], Y.zemin(w, k.split(':')[0], ...w.konum[k]), w.bld.filter((b) => { const p = Y.yerXZ(w, b.t, b.slot); return uz(p, w.konum[k]) < 6; }).map((b) => b.t + b.slot + ':' + Y.yerXZ(w, b.t, b.slot)).join(' ')); }
  // kalan bütün binalar kurulabiliyor mu
  let kur2 = 0; for (const t of Object.keys(SLOTS)) { const beklenen = SLOTS[t].filter((q, i) => q[2] <= kale && (!q[3] || w.regions.includes(q[3])) && !w.bld.some((x) => x.t === t && x.slot === i)).length; for (let i = 0; i < beklenen; i++) { const L = e.freeSlots(t); if (!L.length) { kotu.push(`${t} için yer kalmadı`); break; } e.canBuild = () => ({ ok: true }); e.pay = () => {}; const r = e.build(t, Date.now(), L[0].i), p = Y.yerXZ(w, t, r.b.slot); if (uz(p, [L[0].x, L[0].z]) > .02) kotu.push(`${t} gösterilen yere kurulmadı`); kur2++; } } kotu.push(...denetle(e, kale));
  ok(!kotu.length && n > 30, `kale ${kale}: ${n} taşıma (${takas} yer değiştirme), ${cesit.size} tür, sonra ${kur2} yeni bina kuruldu ${[...new Set(kotu)].slice(0, 6).join(' | ')}`);
  if (kale === 3) { w.castle = 4; const e4 = new Economy(JSON.parse(JSON.stringify(w))); const D = denetle(e4, 4); ok(!D.length && w.bld.length === e4.w.bld.length, `3. kaleden Büyük Kale'ye geçince düzen sağlam ${D.slice(0, 4).join(' | ')}`); w.castle = 3; }
}
{ const e = kur(9, 1), b = (t) => e.w.bld.find((x) => x.t === t), dene = (t, x, z) => Y.tasiKontrol(e.w, b(t), x, z);
  for (const [t, x, z, m] of [['kisla', -1, 34, 'kışla güneye'], ['firin', -22, -10, 'fırın asker kampına'], ['kedievi', -20, 20, 'ev sur dışına'], ['depo', 0, 20, 'depo'], ['liman', 0, 20, 'liman karaya'], ['tarla', 12, -30, 'tarla kuzeye'], ['kule', 0, 30, 'kule sur dışına'], ['pazar', -30, 40, 'pazar yoldan uzağa'], ['firin', 4, 21, 'fırın gölete'], ['firin', 5, -34, 'fırın düşman yoluna'], ['banka', 0, -5, 'banka sur içine'], ['firin', -3, 13, 'fırın patikaya'], ['balikci', 20, 30, 'balıkçı karaya'], ['kedievi', 2, -12, 'ev kapı yoluna'], ['firin', 75, 20, 'harita dışına']]) { const r = dene(t, x, z); ok(!r.ok && r.neden, `${m} taşınmıyor: ${r.neden}`); }
  { const f = b('firin'), [x, z] = Y.yerXZ(e.w, 'firin', 0); let bir = 0; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (Y.tasiKontrol(e.w, f, Math.round(x) + a, Math.round(z) + c).ok) bir++; ok(bir >= 2, `fırın bir kare kayabiliyor (${bir}/4 yön)`); }
  for (const [ad, k] of [['göle', { 'firin:0': [1, 43] }], ['üst üste', { 'firin:0': [10, 31], 'kasap:0': [10, 31] }], ['sayı değil', { 'firin:0': 'x' }], ['olmayan bina', { 'yok:0': [1, 1] }], ['kamp dışı', { 'kisla:0': [0, 34] }]]) { const w = JSON.parse(JSON.stringify(e.w)); w.konum = k; const e2 = new Economy(w); ok(!denetle(e2, 9).length, `bozuk kayıt (${ad}) düzeliyor`); }
  const w = JSON.parse(JSON.stringify(e.w)); w.yer = { 'firin:0': 'suthane:0', 'suthane:0': 'firin:0' }; const e3 = new Economy(w), p = Y.yerXZ(e3.w, 'firin', 0); ok(!e3.w.yer && uz(p, slotXZ('suthane', 0, 9)) < .01, 'v165 yer değişikliği korunuyor'); }
