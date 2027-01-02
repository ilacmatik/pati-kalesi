// Aşçı Kedi: turun menüsü, müşteri sabrı, ödül
import { TARIFLER, SEF, sefMenu, sefSabir, sefAra, sefYildiz, SefEko } from '../src/sef.js';
let kotu = 0, n = 0; const ok = (k, m) => { n++; if (!k) { kotu++; console.log('HATA', m); } };
for (let i = 0; i < 300; i++) for (const TR of [TARIFLER, TARIFLER.filter((t) => !t.ozel), TARIFLER.slice(0, 5), TARIFLER.slice(0, 2)]) {
  const { M, K } = sefMenu(TR); if (!(M.length && K.length <= SEF.malzeme && new Set(M).size === M.length && M.every((t) => t.k.every((k) => K.includes(k))) && M.some((t) => t.k.length <= 2))) { ok(false, 'menü tutarlı değil'); break; } }
ok(sefMenu(TARIFLER).M.length >= 4, 'tam mutfakta en az dört yemek çıkar');
// en uzun tarif, tur sonunda bile rahat yetişmeli: dokunuş başına 2 sn + pişme + sunma
for (const t of TARIFLER) for (const T of [0, 60, SEF.sure]) ok(sefSabir(T, t) > (t.k.length * 2 + t.pisir + 4) * 2.5, `${t.ad} acele istemez`);
ok(sefAra(0) >= 4.5 && sefAra(SEF.sure) >= 3, 'müşteriler üst üste yığılmaz'); ok(SEF.hazir >= 12, 'hazır yemek hemen yanmaz');
ok(sefYildiz(0) === 0 && sefYildiz(50) === 1 && sefYildiz(SEF.esik[0]) === 2 && sefYildiz(SEF.esik[1]) === 3, 'yıldız sınırları');
const e = { w: { castle: 10, stats: {} }, kilit: () => null, gainXp() {}, give: (o) => o, ...SefEko }, r = e.sefOdul({ tur: 5, puan: 600, sunulan: 9 });
ok(r.y === 3 && r.got.konserve === 3300 && e.w.stats.sef === 9, 'ödül kaleye göre'); ok(e.sefOdul({ tur: 5, puan: 600 }) === null, 'aynı tur iki kez ödül vermez');
if (!kotu) console.log(`OK   Aşçı Kedi (${n} denetim)`); process.exit(kotu ? 1 : 0);
