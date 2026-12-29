// v180: yılbaşı dönemi ve hediyeleri: Türkiye saatiyle başlar ve biter, günde bir hediye, büyük paket yılda bir kez
import { Economy, newWorld } from '../src/economy.js';
import { yilbasi } from '../src/yilEko.js';
const D = [], T = (y, a, g, s = 12) => Date.UTC(y, a - 1, g, s - 3), e = new Economy(newWorld(T(2026, 12, 28)));
D.push(!yilbasi(T(2026, 12, 28, 23)), yilbasi(T(2026, 12, 29, 0)) === 2027, yilbasi(T(2027, 1, 7, 23)) === 2027, !yilbasi(T(2027, 1, 8, 0)), !yilbasi(T(2026, 7, 5)));
D.push(e.yilHediye(T(2026, 12, 20)) === null, !e.yilAl(T(2026, 12, 20)).ok, !e.w.yil);
let t = T(2026, 12, 30); D.push(e.yilHediye(t) === 'gun', !e.yilAl(t, 2).ok, e.yilAl(t, 1).ok, !e.yilAl(t, 1).ok, e.yilAl(t).i === 0, !e.yilAl(t).ok, e.yilHediye(t) === null, e.yilAl(T(2026, 12, 31, 0)).i === 2);
t = T(2027, 1, 1, 0); const r = e.yilAl(t); D.push(r.h === 'paket' && r.y === 2027 && r.got.anahtar === 3, e.yilAl(t).i === 3, !e.yilAl(t).ok, e.yilHediye(T(2027, 1, 2)) === 'gun', e.yilHediye(T(2027, 1, 9)) === null);
D.push(e.yilHediye(T(2027, 12, 30)) === 'gun', e.yilAl(T(2027, 12, 30)).ok, e.w.yil.y === 2028 && !e.w.yil.p, e.yilHediye(T(2028, 1, 1)) === 'paket');
D.push(e.w.ozelKostum.yilbasi === 1, e.kostumSec('yilbasi').ok, !new Economy(newWorld(t)).kostumSec('yilbasi').ok, JSON.stringify(e.w.yil.d) === '[0]');
const K = new Economy(newWorld(t)); K.w.castle = 12; K.w.bld.push({ id: 91, t: 'pazar', slot: 0, lv: 1 }); K.res.kristal = 40; K.res.konserve = 1e5; D.push(!K.trade('kristal', true, t).ok, K.tradeMax('kristal', true, t) === 0, K.tradeN('kristal', false, 20, t).ok && K.res.kristal === 20 && K.res.konserve > 1e5);
console.log(D.every(Boolean) ? 'OK  ' : 'HATA', `yılbaşı (${D.length} denetim)`, D.map((x, i) => (x ? '' : i)).filter((x) => x !== '').join());
