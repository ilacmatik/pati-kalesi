// v156 kılçık dengesi
import { Economy, newWorld } from '../src/economy.js'; import { LV } from '../src/levels.js';
let kotu = 0; const ok = (c, m) => { if (!c) kotu++; console.log(c ? 'OK  ' : 'HATA', m); };
let now = 1.8e12; const w = newWorld(now), e = new Economy(w, now); w.castle = 12; w.manuelIsci = true; w.bld.find((b) => b.t === 'depo').lv = 12; const b = { id: 901, t: 'balikci', slot: 0, lv: 10, until: 0, w: 6, buf: 0 }; w.bld.push(b); w.raid.next = now + 1e9; e.res.kilcik = 0; w.last = now;
const saat = e.kilcikHizi(b) * 60; for (let i = 0; i < 60; i++) { now += 60e3; b.w = 6; e.tick(now); } ok(Math.abs(e.res.kilcik - saat) < saat * .1 && saat > 10, `iskele saatte ${Math.round(e.res.kilcik)} kılçık verdi (beklenen ${Math.round(saat)})`);
b.buf = e.bufCap(b); const k0 = e.res.kilcik; now += 600e3; b.w = 6; e.tick(now); ok(e.res.kilcik > k0, 'iskelenin balık deposu doluyken de kılçık gelir'); b.w = 0; ok(e.kilcikHizi(b) === 0, 'işçisiz iskele kılçık vermez');
e.res.kilcik = 1e7; e.kilcikGir(5); ok(e.res.kilcik === 1e7, 'depo sınırının üstündeki kılçık silinmez'); w.heroes = {}; let once = 0, artan = true; for (let l = 2; l <= 60; l++) { w.heroes.karabas = l; const c = e.heroCost('karabas').kilcik; if (c < once) artan = false; once = c; } ok(artan && once < 1600, `kahraman bedeli düzgün artar, 60. seviyede ${once}`); process.exit(kotu);
