// v181: haftanın aile canavarı: her hafta başka biri gelir, canı ailenin gücüne göre ayarlanır, her gün başka bir askere zayıftır.
import { UNITS } from './data.js?v=183';
export const CANAVAR = [
  { id: 'mamut', ad: 'Buz Mamutu', yer: 'buz' }, { id: 'ahtapot', ad: 'Korsan Ahtapot', yer: 'deniz' }, { id: 'golem', ad: 'Yosunlu Golem', yer: 'orman' }, { id: 'lav', ad: 'Lav Kertenkelesi', yer: 'lav' },
];
export const canavarOf = (wk) => CANAVAR[((wk % CANAVAR.length) + CANAVAR.length) % CANAVAR.length], canavarImg = (wk) => `img/y/cv-${canavarOf(wk).id}.webp`;
const ZAYIF = ['kilicli', 'okcu', 'kalkanli', 'topcu'], gunu = (t) => Math.floor((t + 3 * 3600e3) / 864e5);
export const ZAYIF_ORAN = .2, ZAYIF_KAT = 1.5;
export const zayifOf = (t = Date.now()) => ZAYIF[gunu(t) % ZAYIF.length], zayifAd = (t) => UNITS[zayifOf(t)].ad;
// orduda o askerden en az beşte bir varsa vuruş 1,5 katına çıkar
export function zayifVar(ordu, t = Date.now()) { const n = Object.values(ordu || {}).reduce((a, b) => a + (b > 0 ? b : 0), 0); return n > 0 && (ordu[zayifOf(t)] || 0) / n >= ZAYIF_ORAN; }
// can: son bir haftada oynayan herkesin 7 vuruşu kadar. seri: üst üste yenilen canavar, her biri +%10; kaçarsa bir azalır
export const SERI_SON = 15, HAFTA_VURUS = 7;
export function canavarCan(liste, now = Date.now()) { let t = 0; for (const p of liste || []) { const at = p.at?.toMillis?.() ?? (+p.at || now); if (now - at > 7 * 864e5) continue; t += 3 * (+p.guc || 0) + 500 * (+p.kale || 1); } return Math.max(60000, Math.round(t * HAFTA_VURUS / 1000) * 1000); }
export const seriSonra = (b) => (!b ? 0 : b.hp <= 0 ? Math.min(SERI_SON, (b.seri || 0) + 1) : Math.max(0, (b.seri || 0) - 1));
export const seriKat = (s) => 1 + .1 * (s || 0);
// canı azaldıkça açılan üç sandık: vuran herkes alır
export const ESIK = [[.75, (c) => ({ konserve: 400 * c, h60: 1, parca: 3 })], [.5, (c) => ({ konserve: 600 * c, h60: 1, anahtar: 1 })], [.25, (c) => ({ kristal: 15, h60: 1, parca: 5 })]];
export const esikAcik = (b) => (!b ? 0 : ESIK.filter(([k]) => b.hp <= b.max * k).length);
