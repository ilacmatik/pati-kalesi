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
{ const e2 = new Economy(newWorld(Date.now())); e2.w.castle = 9; e2.w.orders = [{ items: { peynir: 7 } }]; e2.w.bld.push({ id: 901, t: 'pazar', slot: 0, lv: 9, until: 0, w: 1 }); const cap = (k) => e2.capOf(k);
  const kur = (o) => { for (const k of GOODS) e2.res[k] = 0; for (const [k, f] of Object.entries(o)) e2.res[k] = Math.floor(cap(k) * f); };
  kur({ et: .5, sut: .5, peynir: .5, ekmek: .5 }); let L = e2.cartLoad().load; ok(Object.keys(L).length > 0 && Object.entries(L).every(([k, n]) => e2.res[k] - n >= Math.floor(cap(k) * .25)), 'araba payı bırakıyor ' + JSON.stringify(L));
  kur({ et: .8, sut: .8, peynir: .8, ekmek: .8, havuc: .8 }); L = e2.cartLoad().load; ok(['et', 'sut', 'peynir', 'ekmek', 'havuc'].every((k) => L[k] > 0), 'araba her üründen alıyor ' + JSON.stringify(L));
  for (const k of ['et', 'sut', 'peynir', 'ekmek', 'kek']) { kur({ [k]: .6 }); ok(e2.cartLoad().load[k] > 0, 'oto araba alıyor: ' + k); } e2.araba.kat.firin = false; kur({ kek: 1 }); ok(!e2.cartLoad().load.kek, 'kapalı tür binmez'); kur({ sofra: 1, celik: 1 }); ok(!Object.keys(e2.cartLoad().load).length, 'sofra ve malzeme binmez');
  kur({ peynir: .9, et: .9 }); e2.carsi.raf = [null, { k: 'marul', n: 0 }]; e2.carsi.elBos = {}; e2.rafDoldurHepsi(true); ok(e2.carsi.raf[0]?.n > 0 && e2.carsi.raf[0].k === 'peynir', 'boş rafa en kârlı ' + JSON.stringify(e2.carsi.raf[0])); ok(e2.carsi.raf[0].oto === 1, 'oyunun seçtiği raf işaretli');
  { const r0 = e2.carsi.raf, b0 = e2.carsi.elBos; kur({ et: .2, celik: .3 }); e2.w.orders = [{ items: { et: 999 } }]; const kp = e2.rafKap(0); e2.res.et = e2.res.celik = kp * 3; e2.carsi.raf = [{ k: 'et', n: 5 }, { k: 'celik', n: 0 }]; e2.carsi.bosOto = false; e2.rafDoldurHepsi(true); ok(e2.carsi.raf[0].n === kp && e2.carsi.raf[1].n === e2.rafKap(1), 'oyuncunun rafı tam doluyor ' + JSON.stringify(e2.carsi.raf));
    e2.carsi.raf[0].n = 5; e2.carsi.sipAyir = true; e2.rafDoldurHepsi(true); ok(e2.carsi.raf[0].n === 5, 'siparişe ayırınca bekliyor'); e2.carsi.sipAyir = false; e2.carsi.bosOto = true; e2.carsi.raf = r0; e2.carsi.elBos = b0; }
  e2.rafBosalt(0); e2.carsi.elBos = { 0: 1 }; e2.rafDoldurHepsi(true); ok(!e2.carsi.raf[0]?.k, 'elle boşaltılan raf boş kalır'); }
const s0 = e.res.sofra; for (let i = 0; i < 300; i++) e.steal(.05); ok(e.res.sofra === s0, 'hırsız sofraya dokunmuyor'); console.log('defter', JSON.stringify(e.w.defter.b).slice(0, 400));
e.res.sofra = e.capOf('sofra'); const g = e.give({ sofra: 10 }); ok(e.w.emanet.sofra === 10 && g.sofra === 10, 'emanet ' + JSON.stringify(e.w.emanet)); e.res.sofra -= 4; e.emanetTick(); ok(e.w.emanet.sofra === 6, 'emanetten girdi');
const h = e.ozelAl({ id: 'x', r: { sofra: 10 } }), h2 = e.ozelAl({ id: 'x', r: { sofra: 10 } }); ok(h && !h2, 'özel hediye bir kez');
console.log('kap', ['odun', 'havuc', 'kek', 'pasta', 'sofra', 'un', 'tugla', 'simit', 'peynir'].map((k) => k + ':' + e.capOf(k)).join(' '), 'çarşı', e.carsiSv, e.rafSayi);
e.w.castle = 7; ok(e.kilit('cilek')?.kale === 8 && e.kilit('pasta')?.kale === 8, 'çilek/pasta kilitli: ' + e.kilitYazi('pasta')); ok(!e.craft(e.done('firin')[0], 'pasta', now).ok, 'kilitli tarif pişmez'); let bad = 0; for (let i = 0; i < 300; i++) for (const k in e.newOrder().items) if (!e.acikMi(k)) bad++; ok(!bad, 'sipariş kilitli ürün istemiyor');
e.w.acikUrun = e.w.acikUrun.filter((k) => e.acikMi(k)); e.w.castle = 8; e.kilitKontrol(); ok(e.events.some((x) => x.type === 'acildi' && x.L.includes('pasta')), 'açılış duyurusu');
for (const sl of Object.keys(KING_GEAR)) { const L = []; for (let i = 0; i < 24; i++) { ((e.w.gear ??= {}).kral ??= {})[sl] = i; const c = e.gearCost('kral', sl); L.push(Object.entries(c).map(([k, v]) => (k === 'konserve' ? '' : k.slice(0, 3)) + v).join('/')); } console.log(sl, L.filter((_, i) => i % 3 === 0 || i < 5).join(' ')); }
console.log('sipariş', JSON.stringify([1, 2, 3, 4].map(() => e.newOrder().items)), 'pop', e.pop, e.used, e.free, 'cap', e.armyCap);
const b = e.done('tugla')[0]; for (const k in RES) e.res[k] = 1e6; b.q = []; b.w = 2; e.craft(b, 'tugla', now); e.upgrade(b, now); const t1 = b.lv; now = b.until + 1000; for (let i = 0; i < 40; i++) { now += 5000; e.tick(now); } ok(b.bitti && b.lv === t1 && b.bag?.tugla >= 1, 'yükselirken üretim sürdü, onay bekliyor'); e.onaylaBina(b, now); ok(b.lv === t1 + 1 && !b.until, 'onayla seviye alındı');
