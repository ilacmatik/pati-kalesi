// v175: eski kayıt yeni haritaya geçerken kimsenin işçisi, binası, kaynağı azalmasın; yeni düzen kurallara uysun
import { Economy, newWorld } from '../src/economy.js';
import { SLOTS, REGIONS, slotXZ, ESER_YERI, OYUN_YERI, AKV_YERLER, B } from '../src/data.js';
import { LV } from '../src/levels.js';
import * as Y from '../src/yerlesim.js';
const ok = (c, m) => console.log(c ? 'OK  ' : 'HATA', m), uz = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const ESKI = [0, 3, 5, 7, 9, 10, 12, 13, 14, 15, 17]; let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
let kotu = 0; for (let c = 1; c <= 60; c++) for (let d = 0; d < 6; d++) {
  const w = newWorld(Date.now()); delete w.yerS; w.castle = c; const n = Math.max(1, ESKI[Math.min(10, c)] - (d > 3 ? Math.floor(R() * 9) : 0)); w.bld = w.bld.filter((b) => b.t !== 'kedievi'); for (let i = 0; i < n; i++) w.bld.push({ id: 900 + i, t: 'kedievi', slot: i, lv: Math.max(1, Math.min(60, c - (d % 3 ? Math.floor(R() * c) : 0))), w: 0 }); w.popBonus = 25;
  const once = w.bld.reduce((q, b) => q + (b.t === 'kedievi' ? LV.pop(b.lv) : 0), 0) + 25, e = new Economy(w), E = e.list('kedievi'), p1 = e.pop, e2 = new Economy(JSON.parse(JSON.stringify(e.w)));
  if (p1 !== once || E.length > 6 || new Set(E.map((b) => b.slot)).size !== E.length || E.some((b) => b.slot > 5) || e2.pop !== p1) kotu++; }
ok(!kotu, `360 eski kayıtta işçi azalmadı, ev 6'yı aşmadı (${kotu} sorun)`);
{ const e = new Economy(newWorld(Date.now())), w = e.w; w.castle = 20; for (let i = 0; i < 6; i++) w.bld.push({ id: 900 + i, t: 'kedievi', slot: i, lv: 10, w: 0 }); const p0 = e.pop; let t = Date.now(); for (let i = 0; i < 100; i++) e.evArtis(t += 6e5); ok(e.pop === p0, 'boşta kedi varken nüfus artmaz'); w.bld.push({ id: 99, t: 'firin', slot: 0, lv: 9, w: 0 }); for (let i = 0; i < 100; i++) { w.bld.at(-1).w = e.pop; e.evArtis(t += 6e5); } ok(e.pop === Math.round(p0 * 17 / 6), `işçi yetmeyince 17 evlik nüfusa kadar çıkar ${p0} → ${e.pop}`); }
{ const w = newWorld(Date.now()); delete w.yerS; w.castle = 20; w.regions = Object.keys(REGIONS); w.bld.push({ id: 91, t: 'hamam', slot: 0, lv: 3 }, { id: 92, t: 'kisla', slot: 0, lv: 3 }); w.konum = { 'hamam:0': [-24, 41], 'kisla:0': [-30, -30] }; const e = new Economy(w); ok(String(Y.yerXZ(e.w, 'kisla', 0)) === '-30,-30', 'kuzeydeki elle taşınmış bina yerinde'); ok(!Y.zemin(e.w, 'hamam', ...Y.yerXZ(e.w, 'hamam', 0)), 'güneydeki elle taşınmış bina uygun yerde ' + Y.yerXZ(e.w, 'hamam', 0)); }
// son düzen: hiçbir bina üst üste, yolda, suda değil
{ const L = []; for (const t in SLOTS) SLOTS[t].forEach((q, i) => L.push([`${t}${i}`, slotXZ(t, i, 40), Y.BOY[t] || 1.3, t])); L.push(['ambar', ESER_YERI.ambar, 2.9], ['oyunevi', OYUN_YERI, 1.6], ['akvaryum', AKV_YERLER[0], 1.9]);
  const K = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (uz(L[i][1], L[j][1]) < L[i][2] + L[j][2] + .4) K.push(L[i][0] + ' ' + L[j][0]); ok(!K.length, 'hiçbir bina üst üste değil ' + K.join(', '));
  const S = L.filter(([, [x, z], r, t]) => !['balikci', 'gozlem', 'liman'].includes(t) && (((x - 1) / (12.2 + r)) ** 2 + ((z - 50.5) / (7.2 + r)) ** 2 < 1 || ((x - 4) / (6.3 + r)) ** 2 + ((z - 21) / (4.7 + r)) ** 2 < 1 || z + r > 57)); ok(!S.length, 'suda bina yok ' + S.map((q) => q[0]));
  const w = { castle: 40, regions: Object.keys(REGIONS), bld: [] }, T = SLOTS.tarla.map((q) => Y.zemin(w, 'tarla', q[0], q[1], false)).filter(Boolean); ok(!T.length, 'tarlalar yola, göle, denize, binaya değmiyor ' + T); }
