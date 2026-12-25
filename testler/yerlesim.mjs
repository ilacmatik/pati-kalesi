// v165: bina taşıma kuralları: rastgele binlerce taşımadan sonra yollar açık, binalar ayrı, her tür kendi alanında ve inşa edilebilir kalmalı
import { Economy, newWorld } from '../src/economy.js';
import { SLOTS, B, REGIONS } from '../src/data.js';
import * as Y from '../src/yerlesim.js';
const ok = (c, m) => console.log(c ? 'OK  ' : 'HATA', m), uz = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const ince = (P) => { const o = []; for (let i = 1; i < P.length; i++) for (let k = 0; k <= 1; k += .1) o.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k]); return o; };
let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
const kur = (kale, oran) => { const w = newWorld(Date.now()); w.castle = kale; w.regions = kale >= 10 ? Object.keys(REGIONS) : kale >= 2 ? ['orman', 'gol', 'dag'] : []; w.bld = []; let id = 1;
  for (const [t, L] of Object.entries(SLOTS)) L.forEach((q, i) => { if (q[2] <= kale && (!q[3] || w.regions.includes(q[3])) && (t === 'depo' || R() < oran)) w.bld.push({ id: id++, t, slot: i, lv: 3, until: 0, w: 1 }); }); w.nextId = 500; return new Economy(w); };
for (const [kale, oran] of [[1, 1], [2, .7], [3, 1], [4, .5], [9, 1], [15, .6], [27, 1], [30, .8]]) {
  const e = kur(kale, oran), w = e.w, F = Y.KALE_ALAN[Math.min(kale, 4) - 1], bos0 = Object.fromEntries(Object.keys(SLOTS).map((t) => [t, e.freeSlots(t).length])); let n = 0, red = 0, kotu = [], cesit = new Set();
  for (let tur = 0; tur < 400; tur++) {
    const b = w.bld[Math.floor(R() * w.bld.length)], L = Y.tasiYerleri(w, b.t, b.slot); red += L.filter((q) => !q.ok).length; const I = L.filter((q) => q.ok); if (!I.length) continue; const q = I[Math.floor(R() * I.length)], once = JSON.stringify(b);
    const r = e.tasi(b, q.h); if (!r.ok) { kotu.push('taşınmadı'); continue; } n++; cesit.add(b.t); if (JSON.stringify(b) !== once) kotu.push('bina değişti'); if (r.es) cesit.add(r.es.t);
    const P = Y.yerXZ(w, b.t, b.slot); if (uz(P, [q.x, q.z]) > .01) kotu.push('yanlış yer');
    if (tur % 20 && tur < 380) continue;
    const K = w.bld.map((x) => ({ x, p: Y.yerXZ(w, x.t, x.slot), r: Y.BOY[x.t] || 1.3 }));
    for (let i = 0; i < K.length; i++) { const k = K[i], g = Y.grup(k.x.t), ic = k.p[0] > F.x0 && k.p[0] < F.x1 && k.p[1] > F.z0 && k.p[1] < F.z1;
      for (let j = i + 1; j < K.length; j++) if (uz(k.p, K[j].p) < .5) kotu.push(`üst üste ${k.x.t} ${K[j].x.t}`); else if (g && Y.tasindi(w, k.x.t, k.x.slot) && !['kale', 'kule'].includes(g) && !['kale', 'kule'].includes(Y.grup(K[j].x.t)) && uz(k.p, K[j].p) - k.r - K[j].r < 1 && !(k.x.t === 'tasocagi' && K[j].x.t === 'demir')) kotu.push(`dar ${k.x.t} ${K[j].x.t} ${(uz(k.p, K[j].p) - k.r - K[j].r).toFixed(1)}`);
      if (g === 'kale' && !ic) kotu.push(`${k.x.t} sur dışında`); if (g && !['kale', 'kule'].includes(g) && ic) kotu.push(`${k.x.t} sur içinde`);
      if (g === 'askeri' && !(k.p[0] < -5 && k.p[1] < 5)) kotu.push(`${k.x.t} kamp dışında`); if (['tarla', 'ahir', 'bag', 'kumes'].includes(k.x.t) && k.p[1] < 6) kotu.push(`${k.x.t} kuzeyde`);
      if (g !== 'kale' && g !== 'kule') for (const y of ['n', 'e', 'w']) for (const q2 of ince([...Y.DUSMAN_YOL[y].filter(([a, c]) => !(a > F.x0 - 1.5 && a < F.x1 + 1.5 && c > F.z0 - 1.5 && c < F.z1 + 1.5)), Y.kapiDis(y, Math.min(kale, 4) - 1)])) if (uz(k.p, q2) - k.r < 1.5) { kotu.push(`${k.x.t} düşman yolunda`); break; } }
  }
  for (const t of Object.keys(SLOTS)) if (e.freeSlots(t).length !== bos0[t]) kotu.push(`${t} boş yer sayısı değişti`);
  for (const t of Object.keys(SLOTS)) for (const q of e.freeSlots(t)) if (w.bld.some((x) => uz(Y.yerXZ(w, x.t, x.slot), [q.x, q.z]) < 1)) kotu.push(`${t} dolu yere kurulacak`);
  const kayit = JSON.stringify(w.yer), e2 = new Economy(JSON.parse(JSON.stringify(w))); if (JSON.stringify(e2.w.yer) !== kayit) kotu.push('kayıttan aynı dönmedi');
  ok(!kotu.length && n > 50, `kale ${kale}: ${n} taşıma, ${cesit.size} tür, kurala takılan ${red} ${[...new Set(kotu)].slice(0, 6).join(' | ')}`);
}
{ const e = kur(9, 1), b = (t) => e.w.bld.find((x) => x.t === t), dene = (t, h) => Y.tasiKontrol(e.w, t, b(t).slot, h);
  for (const [t, h, m] of [['kisla', 'firin:0', 'kışla güneye'], ['firin', 'kisla:0', 'fırın askerî kampa'], ['kedievi', 'firin:0', 'ev sur dışına'], ['depo', 'kedievi:3', 'depo'], ['liman', 'firin:0', 'liman karaya'], ['tarla', 'banka:0', 'tarla kuzeye'], ['kule', 'kedievi:0', 'kule ev yerine'], ['pazar', 'firin:0', 'pazar yoldan uzağa']]) { const r = dene(t, h); ok(!r.ok && r.neden, `${m} taşınmıyor: ${r.neden}`); }
  for (const [ad, bozuk] of [['tek yönlü', { 'firin:0': 'kasap:0' }], ['uydurma', { 'firin:0': 'yok:0', 'yok:0': 'firin:0' }], ['kural dışı', { 'kisla:0': 'firin:0', 'firin:0': 'kisla:0' }]]) { const w = JSON.parse(JSON.stringify(e.w)); w.yer = bozuk; ok(!new Economy(w).w.yer, `bozuk kayıt (${ad}) ilk düzene döner`); }
  const w = JSON.parse(JSON.stringify(e.w)); w.castle = 3; const e3 = new Economy(w); const v = e3.w.bld.find((x) => x.t === 'kedievi' && x.slot === 0); e3.tasi(v, 'kedievi:1'); e3.w.castle = 4; const p = Y.yerXZ(e3.w, 'kedievi', 0); ok(e3.w.yer && uz(p, [-3.4, -10.8]) < .01, 'kale büyüyünce taşınan ev yeni düzende doğru yerde'); }
{ const L = Object.keys(SLOTS).map((t) => { const e = kur(27, 1), x = e.w.bld.find((q) => q.t === t); return x && `${t} ${Y.tasiYerleri(e.w, t, x.slot).filter((q) => q.ok).length}`; }).filter(Boolean); console.log('seçenek', L.join(', ')); }
