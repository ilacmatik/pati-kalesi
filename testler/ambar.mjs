// v168: kervan ambarı: depo sınırı aşılmaz, hiçbir mal kaybolmaz, harcadıkça geri gelir
import { Economy, newWorld } from '../src/economy.js';
const D = [], t = Date.now();
for (const c of [2, 6, 11, 25]) { const e = new Economy(newWorld(t)); e.w.castle = c; const top = (k) => (e.res[k] || 0) + (e.w.emanet?.[k] || 0);
  for (const k of ['odun', 'tas', 'demir', 'balik', 'tugla']) { e.res[k] = 0; const C = e.capOf(k), n = C * 4 + 7; e.add(k, n, true); D.push(e.res[k] <= C, top(k) === n); e.res[k] -= Math.min(20, C); e.emanetTick(); D.push(e.res[k] === C, top(k) === n - Math.min(20, C));
    e.res[k] = C + 5000; const once = top(k); e.emanetTick(); D.push(e.res[k] === C, top(k) === once); }
  e.w.emanet = {}; e.res.konserve = e.konserveCap() - 10; e.w.kvOto = false; e.w.kervan = { id: 'koy', yuk: {}, deg: 5000, risk: 0, esc: {}, n: 0, until: t - 1 }; e.kervanTick(t); D.push(e.res.konserve === e.konserveCap(), e.w.emanet.konserve === 4990); e.res.konserve -= 990; e.emanetTick(); D.push(e.w.emanet.konserve === 4000); }
{ const e = new Economy(newWorld(t)); e.w.castle = 12; e.res.odun = 100; e.res.konserve = 50; e.w.emanet = { odun: 900 }; D.push(!e.canAfford({ odun: 500 }), !e.yedekAmbar); e.w.eser = { ambar: { lv: 1 } }; D.push(e.yedekAmbar, e.canAfford({ odun: 500, konserve: 50 }), !e.canAfford({ odun: 1001 })); e.pay({ odun: 500, konserve: 50 }); D.push((e.res.odun || 0) + (e.w.emanet?.odun || 0) === 500, e.res.konserve === 0); e.w.emanet = {}; e.res.odun = 10; e.pay({ odun: 10 }); D.push(e.res.odun === 0); }
console.log(D.every(Boolean) ? 'OK  ' : 'HATA', `kervan ambarı (${D.length} denetim)`, D.map((x, i) => (x ? '' : i)).filter((x) => x !== '').join());
{ // v174: beş eser tek bina
  const { ESER } = await import('../src/eserler.js'), { ESER_YERI } = await import('../src/data.js'), e = new Economy(newWorld(t)); let k = 0; const ok = (c, m) => { if (!c) { k++; console.log('HATA', m); } };
  e.w.castle = 20; ok(Object.keys(ESER_YERI).length === 1 && e.eserBina === 0 && !e.yedekAmbar, 'haritada tek yer'); e.w.eser = { saat: { lv: 2, need: { havuc: 100 }, ver: { havuc: 68 } } }; ok(e.eserBina === 1 && e.yedekAmbar && e.eserLv('saat') === 2 && e.w.eser.saat.ver.havuc === 68, 'eski ilerleme durur'); for (const q in ESER) e.w.eser[q] = { lv: 10 }; ok(e.eserBina === 10, 'son aşama'); if (!k) console.log('OK   eserler tek binada');
}
