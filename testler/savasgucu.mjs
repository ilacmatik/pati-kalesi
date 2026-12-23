// v146: güç kıyası, hırsızın seçtiği mallar ve birlikler
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const { calinacak } = await import('../src/savasGucu.js'), { Economy, newWorld } = await import('../src/economy.js'), { UNITS } = await import('../src/data.js');
let k = 0; const ok = (c, ad) => { if (!c) { k++; console.log('HATA', ad); } };
const say = {}; let son = null; for (let i = 0; i < 4000; i++) { son = calinacak(['marul', 'havuc', 'cay', 'tugla', 'demir', 'celik', 'peynir', 'kek'], son); say[son] = (say[son] || 0) + 1; }
ok(!say.marul && !say.havuc, 'değerli mal varken sebze çalınmaz'); ok(say.cay && say.tugla && say.demir && say.celik && say.peynir && say.kek, 'çeşitli mal çalınır'); ok(calinacak(['marul'], null) === 'marul', 'başka şey yoksa sebze'); ok(calinacak([], null) === null, 'boş depo');
{ const e = new Economy(newWorld(Date.now()));
  e.w.castle = 6; Object.assign(e.army, { kilicli: 30, okcu: 30, topcu: 8 }); e.res.yogurt = 0;
  const L = Array.from({ length: 36 }, (_, i) => ({ kind: i % 3 ? 'mizrakci' : 'kopek', side: 'n' })), biz = e.bizGuc(1500).top;
  for (const z of [.7, 1, 2, 4, 6]) for (const n of [2, 10, 22, 60]) { e.w.raid.zor = z; for (const kir of [false, true]) { e.w.raid.kirildi = kir; const r = e.dalgaGuc(L, n, e.dalgaZor(L, n, biz, false)) / biz, g = e.dalgaGuc(L, n, e.dalgaZor(L, n, biz, true)) / biz; ok(r <= .96, `normal akın kazanılabilir z${z} n${n} ${r}`); ok(g >= .97 && g <= 1.19, `güçlü akın sınırda z${z} n${n} ${g}`); } }
  for (const id of ['fare', 'kopek']) for (const lv of [1, 5, 9, 20]) { e.camps[id] = lv; const S = e.otoSec(id); for (const u in UNITS) ok(S[u] <= e.army[u] && S[u] >= 0, 'otomatik seçim eldekini aşmaz'); if (e.seferSans(e.army, id) >= 1 && e.armyPower(e.army, id) > 1.3 * e.campPower(id)) ok(e.seferSans(S, id) >= 1, `otomatik seçim yener ${id} ${lv}`); }
  e.camps.fare = 1; e.birlikKaydet(0, { kilicli: 10, okcu: 5 }); e.army.kilicli = 4; const S = e.birlikYukle(0); ok(S.kilicli === 4 && S.okcu === 5, 'birlik eldeki askere kırpılır'); e.birlikAdla(0, '<b>Kaplan'); ok(e.birlikler[0].ad === 'bKaplan', 'ad temizlenir');
  const now = Date.now(); e.w.raid.next = now + 6e5; ok(e.sendMarch('fare', e.otoSec('fare'), now).ok, 'sefer çıkar'); e.seriBaslat('fare'); e.w.march = null; e.w.reports = [{ win: true }]; e.seriTick(now); ok(e.w.march && e.w.seri.kalan === 3, 'seri devam eder'); e.w.march = null; e.w.reports = [{ win: false }]; e.seriTick(now); ok(!e.w.seri && !e.w.march, 'kayıpta seri durur');
}
console.log(k ? `HATA savaş gücü: ${k}` : 'OK   savaş gücü, hırsız ve birlikler'); process.exit(k ? 1 : 0);
