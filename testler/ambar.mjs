// v168: kervan ambarı: depo sınırı aşılmaz, hiçbir mal kaybolmaz, harcadıkça geri gelir
import { Economy, newWorld } from '../src/economy.js';
const D = [], t = Date.now();
for (const c of [2, 6, 11, 25]) { const e = new Economy(newWorld(t)); e.w.castle = c; const top = (k) => (e.res[k] || 0) + (e.w.emanet?.[k] || 0);
  for (const k of ['odun', 'tas', 'demir', 'balik', 'tugla']) { e.res[k] = 0; const C = e.capOf(k), n = C * 4 + 7; e.add(k, n, true); D.push(e.res[k] <= C, top(k) === n); e.res[k] -= Math.min(20, C); e.emanetTick(); D.push(e.res[k] === C, top(k) === n - Math.min(20, C));
    e.res[k] = C + 5000; const once = top(k); e.emanetTick(); D.push(e.res[k] === C, top(k) === once); }
  e.w.emanet = {}; e.res.konserve = e.konserveCap() - 10; e.w.kvOto = false; e.w.kervan = { id: 'koy', yuk: {}, deg: 5000, risk: 0, esc: {}, n: 0, until: t - 1 }; e.kervanTick(t); D.push(e.res.konserve === e.konserveCap(), e.w.emanet.konserve === 4990); e.res.konserve -= 990; e.emanetTick(); D.push(e.w.emanet.konserve === 4000); }
console.log(D.every(Boolean) ? 'OK  ' : 'HATA', `kervan ambarı (${D.length} denetim)`, D.map((x, i) => (x ? '' : i)).filter((x) => x !== '').join());
