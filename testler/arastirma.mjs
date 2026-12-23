import { Economy, newWorld } from '../src/economy.js';
import { RESEARCH, RES } from '../src/data.js';
import { DALLAR } from '../src/arastirma.js';
const now = Date.now(), ok = (c, m) => console.log(c ? 'OK  ' : 'HATA', m), w = newWorld(now); w.castle = 9; w.bld.push({ id: 90, t: 'akademi', slot: 0, lv: 10, until: 0, w: 0 }); w.tech = { depo: 2 };
const e = new Economy(w, now); for (const k in RES) e.res[k] = 1e6;
ok(Object.values(DALLAR).flatMap((d) => d.kol.flat()).sort().join() === Object.keys(RESEARCH).sort().join(), 'bütün araştırmalar ağaçta');
ok(!e.canResearch('kule').ok && e.canResearch('kapi').ok, 'kule kilitli, kapı açık'); ok(e.canResearch('depo').ok, 'eskiden öğrenilen kilitlenmiyor'); e.w.tech.kapi = 3; ok(e.canResearch('kule').ok, 'kapı 3 olunca kule açıldı');
ok(!e.uzmanSec('uretim', 'ambar').ok, 'uzmanlık erken seçilemez'); e.w.tech.orman = 10; const c0 = e.cap; ok(e.uzmanSec('uretim', 'ambar').ok && e.cap > c0, `depo ${c0} > ${e.cap}`); const p = e.res.konserve; ok(e.uzmanSec('uretim', 'tuccar').ok && e.cap === c0 && e.res.konserve === p - 3600, 'değiştirmek ücretli');
ok(e.research('kule', now).ok, 'araştırma başladı');
