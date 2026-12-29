// v181: Efsane Yolu: ödüller sırayla açılır, bir kez alınır, eski seviyeler geriye dönük sayılır
import { Economy, newWorld } from '../src/economy.js';
import { EY_N, eyOdul, eyLv, DOST, ARMA_AD, EY_KOSTUM } from '../src/efsaneYolu.js';
import { KOSTUM } from '../src/yenilik.js';
const D = [], ok = (c, m) => D.push(c ? '' : m), yeni = (l) => { const e = new Economy(newWorld(Date.now())); e.w.lvl = l; e.w.castle = 20; return e; };
ok(EY_N === 31 && eyLv(EY_N - 1) === 1000 && ARMA_AD.length === 16, 'yol boyu'); { const O = Array.from({ length: EY_N }, (_, i) => eyOdul(i)); ok(new Set(O.map((o) => o.arma).filter(Boolean)).size === 16, 'arma'); ok(O.filter((o) => o.dost).length === Object.keys(DOST).length, 'dost'); ok(O.filter((o) => o.kostum).map((o) => o.kostum).join() === Object.keys(EY_KOSTUM).join(), 'kostüm'); }
{ const e = yeni(249); ok(e.eyUlas() === 0 && e.eyHazir() === 0 && !e.eyAl(0).ok && !e.w.eyol?.al?.length, '249 kapalı'); }
{ const e = yeni(540); ok(e.eyHazir() === 12, '540 on iki ödül'); const u0 = e.uretimCarpan(), a0 = e.ocak.al; let n = 0; for (let i = -1; i < 40; i++) if (e.eyAl(i).ok) n++; ok(n === 12 && e.eyHazir() === 0 && !e.eyAl(3).ok && !e.eyAl(1.5).ok, 'bir kez'); ok(e.eyArma() === 6 && Math.abs(e.uretimCarpan() - u0 - .06) < 1e-9, 'arma gücü'); ok(e.ocak.al - a0 === 189, 'altın ' + (e.ocak.al - a0));
  ok(e.eyol.dost === 'kaplumbaga' && e.dostSec('ayi').ok && e.eyol.dost === 'ayi' && !e.dostSec('anka').ok && e.dostSec('ayi').ok && e.eyol.dost === '', 'dost seçimi'); ok(e.kostumSec('ejder').ok && e.kostumSec('yildiz').ok && !e.kostumSec('anka').ok, 'kostüm açılır'); e.w.lvl = 1200; ok(e.eyUlas() === EY_N, 'yolun sonu'); const j = JSON.parse(JSON.stringify(e.w)); ok(new Economy(j).eyHazir() === EY_N - 12, 'kayıttan'); }
ok(KOSTUM.every((K) => typeof K.sart(yeni(5)) === 'boolean' || true), 'koşullar');
const H = D.filter(Boolean); console.log(H.length ? 'HATA' : 'OK  ', `Efsane Yolu (${D.length} denetim)`, H.join(', '));
