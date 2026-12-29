// v181: aile canavarı: haftalık tür, aile gücüne göre can, seri, zayıf asker, sandık eşikleri
import { canavarOf, canavarCan, seriSonra, seriKat, zayifOf, zayifVar, ESIK, esikAcik, CANAVAR } from '../src/canavar.js';
import { UNITS } from '../src/data.js';
const D = [], ok = (c, m) => D.push(c ? '' : m), t = Date.UTC(2026, 11, 30, 9);
ok(new Set([0, 1, 2, 3].map((w) => canavarOf(2900 + w).id)).size === 4 && canavarOf(-1), 'tür'); const L = [{ guc: 1.69e6, kale: 20, at: t }, { guc: 4e5, kale: 14, at: t - 864e5 }, { guc: 9e9, kale: 50, at: t - 9 * 864e5 }], c = canavarCan(L, t);
ok(c === Math.round((3 * 2.09e6 + 500 * 34) * 7 / 1000) * 1000, 'can ' + c); ok(canavarCan([], t) === 60000 && canavarCan(null, t) === 60000 && Number.isFinite(canavarCan([{ guc: 'x', kale: null }], t)), 'bozuk kayıt'); ok(canavarCan([{ guc: 1e6, kale: 9, at: { toMillis: () => t } }], t) > 2e7, 'sunucu saati');
ok(seriSonra(null) === 0 && seriSonra({ hp: 0 }) === 1 && seriSonra({ hp: 5, seri: 3 }) === 2 && seriSonra({ hp: 5 }) === 0 && seriSonra({ hp: 0, seri: 15 }) === 15 && seriKat(3) === 1.3 && seriKat() === 1, 'seri');
ok(new Set([0, 1, 2, 3].map((g) => zayifOf(t + g * 864e5))).size === 4 && UNITS[zayifOf(t)], 'zayıf'); const z = zayifOf(t); ok(!zayifVar({}, t) && !zayifVar({ [z]: 1, avci: 9 }, t) && zayifVar({ [z]: 2, avci: 8 }, t), 'beşte bir');
ok(ESIK.length === 3 && esikAcik(null) === 0 && esikAcik({ hp: 76, max: 100 }) === 0 && esikAcik({ hp: 75, max: 100 }) === 1 && esikAcik({ hp: 0, max: 100 }) === 3 && CANAVAR.length === 4, 'eşik');
const H = D.filter(Boolean); console.log(H.length ? 'HATA' : 'OK  ', `aile canavarı (${D.length} denetim)`, H.join(', '));
