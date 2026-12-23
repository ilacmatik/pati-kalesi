import { Economy, newWorld, CAPM } from '../src/economy.js';
import { RES, GOODS, B, KING_GEAR } from '../src/data.js';
let now = Date.now(); const ok = (c, m) => console.log(c ? 'OK  ' : 'HATA', m);
const w = newWorld(now); w.castle = 9; w.nextId = 50; let id = 10;
for (const [t, lv] of [['oduncu', 7], ['tarla', 7], ['balikci', 7], ['tasocagi', 7], ['pazar', 6], ['ahir', 6], ['suthane', 6], ['firin', 6], ['kasap', 6], ['tugla', 6], ['kisla', 7], ['kumes', 5], ['degirmen', 5], ['arici', 5], ['bag', 5], ['terzi', 5]]) w.bld.push({ id: id++, t, slot: 0, lv, until: 0, w: 1, buf: 0 });
for (let i = 0; i < 9; i++) w.bld.push({ id: id++, t: 'kedievi', slot: i, lv: 9, until: 0, w: 0 });
w.bld[0].lv = 8; w.regions = []; w.carsi = { un: 20000, raf: [{ k: 'sofra', n: 12 }, { k: 'simit', n: 3 }], oto: true };
w.orders = [{ c: 'asci', items: { lokum: 78, misir: 79 }, r: { konserve: 16210 }, xp: 1 }, { c: 'nine', items: { odun: 40 }, r: { konserve: 100 }, xp: 1 }];
for (const k in RES) w.res[k] = 200; w.res.sofra = 5;
const e = new Economy(JSON.parse(JSON.stringify(w)), now);
ok(e.res.sofra === 17, 'raftaki sofra depoya döndü ' + e.res.sofra); ok((e.w.orders[0].items.lokum || 0) < 12, 'dev sipariş yenilendi ' + JSON.stringify(e.w.orders[0].items)); ok(e.w.orders[1].items.odun === 40, 'normal sipariş durdu');
for (let i = 0; i < 4000; i++) { now += 5000; e.tick(now); e.ordersTick(now); e.events.length = 0; }
ok(e.res.sofra === 17, '5,5 saat sonra sofra aynı ' + e.res.sofra); ok(e.cartLoad().load.sofra === undefined && !e.cartLoad().load.tugla, 'oto araba sofra/tuğla almıyor');
const s0 = e.res.sofra; for (let i = 0; i < 300; i++) e.steal(.05); ok(e.res.sofra === s0, 'hırsız sofraya dokunmuyor'); console.log('defter', JSON.stringify(e.w.defter.b).slice(0, 400));
e.res.sofra = e.capOf('sofra'); const g = e.give({ sofra: 10 }); ok(e.w.emanet.sofra === 10 && g.sofra === 10, 'emanet ' + JSON.stringify(e.w.emanet)); e.res.sofra -= 4; e.emanetTick(); ok(e.w.emanet.sofra === 6, 'emanetten girdi');
const h = e.ozelAl({ id: 'x', r: { sofra: 10 } }), h2 = e.ozelAl({ id: 'x', r: { sofra: 10 } }); ok(h && !h2, 'özel hediye bir kez');
console.log('kap', ['odun', 'havuc', 'kek', 'pasta', 'sofra', 'un', 'tugla', 'simit', 'peynir'].map((k) => k + ':' + e.capOf(k)).join(' '), 'çarşı', e.carsiSv, e.rafSayi);
e.w.castle = 7; ok(e.kilit('cilek')?.kale === 8 && e.kilit('pasta')?.kale === 8, 'çilek/pasta kilitli: ' + e.kilitYazi('pasta')); ok(!e.craft(e.done('firin')[0], 'pasta', now).ok, 'kilitli tarif pişmez'); let bad = 0; for (let i = 0; i < 300; i++) for (const k in e.newOrder().items) if (!e.acikMi(k)) bad++; ok(!bad, 'sipariş kilitli ürün istemiyor');
e.w.acikUrun = e.w.acikUrun.filter((k) => e.acikMi(k)); e.w.castle = 8; e.kilitKontrol(); ok(e.events.some((x) => x.type === 'acildi' && x.L.includes('pasta')), 'açılış duyurusu');
for (const sl of Object.keys(KING_GEAR)) { const L = []; for (let i = 0; i < 24; i++) { ((e.w.gear ??= {}).kral ??= {})[sl] = i; const c = e.gearCost('kral', sl); L.push(Object.entries(c).map(([k, v]) => (k === 'konserve' ? '' : k.slice(0, 3)) + v).join('/')); } console.log(sl, L.filter((_, i) => i % 3 === 0 || i < 5).join(' ')); }
console.log('sipariş', JSON.stringify([1, 2, 3, 4].map(() => e.newOrder().items)), 'pop', e.pop, e.used, e.free, 'cap', e.armyCap);
const b = e.done('tugla')[0]; for (const k in RES) e.res[k] = 1e6; b.q = []; b.w = 2; e.craft(b, 'tugla', now); e.upgrade(b, now); const t1 = b.lv; now = b.until + 1000; for (let i = 0; i < 40; i++) { now += 5000; e.tick(now); } ok(b.bitti && b.lv === t1 && b.bag?.tugla >= 1, 'yükselirken üretim sürdü, onay bekliyor'); e.onaylaBina(b, now); ok(b.lv === t1 + 1 && !b.until, 'onayla seviye alındı');
