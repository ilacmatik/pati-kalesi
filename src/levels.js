// Pati Kalesi — sonsuz seviye formülleri. Tablolardaki ilk seviyeler elle ayarlı, sonrası formülle büyür.
import { B, STORE_CAP, CASTLE, ERAS, ROTATE_REQ, MAX_LV, MAX_CASTLE } from './data.js?v=192';

const grow = (arr, i, mul) => (i < arr.length ? arr[i] : Math.round(arr[arr.length - 1] * Math.pow(mul, i - arr.length + 1)));
const r5 = (v) => (v < 50 ? Math.round(v) : Math.round(v / 5) * 5);

// v105: işlenmiş ürünlerin (un, kek, çelik, tuğla…) pişme süresi çarpanı — eskiden 1,3 idi, çok hızlıydı
export const CRAFT_K = 3.2;
// v153: 20. seviyeden sonra maliyet üretimle birlikte büyür. Eskiden 30. kale için 6 gün, 40. kale için aylarca taş birikmesi gerekiyordu
export const yumusa = (L) => L <= 20 ? L : L <= 30 ? 20 + (L - 20) * .45 : L <= 40 ? 24.5 + (L - 30) * .15 : 26 + (L - 40) * .12; // v158: 30-40 arası da yumuşadı (40. kalenin odunu 85 saatten 34 saate indi)
export const LV = {
  max(t) { return t === 'kule' ? 1 : MAX_LV; },
  // v93: oyuncular yoruluyordu → üretim yavaşladı; hızlı olanlar daha çok (en hızlı binalar en az 6 sn'de bir)
  every(t, lv) { const a = B[t].prod.every, v = lv <= a.length ? a[lv - 1] : Math.max(2, +(a[a.length - 1] * Math.pow(.97, lv - a.length)).toFixed(1)); return +Math.max(6, v * (v < 8 ? 1.6 : v < 15 ? 1.45 : 1.3)).toFixed(1); },
  slots(t, lv) { const a = B[t].slots; if (!a) return 0; return Math.min(12, a[Math.min(lv, a.length) - 1] + Math.floor(lv / 2)); },
  // 8. işçiden sonrası yarım verimle çalışır
  verim(w) { return w <= 8 ? w : 8 + (w - 8) * .5; },
  buf(t, lv) { const a = B[t].buf; return a ? grow(a, lv - 1, 1.22) : 0; },
  // v175: ev sayısı en çok 6. Eskiden bu kalede kurulabilen fazla evlerin işçileri 6 eve bölünür; evKat bunun tavanı.
  // w.evK bugünkü kat: 1'den başlar, işçi yetmeyince kendiliğinden tavana kadar artar (boşta kedi varken artmaz, yemek bitmesin)
  evKat(kale) { return kale < 3 ? 1 : ([0, 0, 0, 7, 9, 10, 12, 13, 14, 15][kale] || 17) / 6; },
  pop(lv) { const a = B.kedievi.pop; return lv <= a.length ? a[lv - 1] : a[a.length - 1] + 2 * (lv - a.length); },
  cap(depoLv) { return grow(STORE_CAP, depoLv, 1.35); },
  carry(depoLv) { return Math.min(60, 12 + 4 * Math.max(0, depoLv - 1)); },
  mcap(lv) { return Math.round(grow(B.pazar.cap, lv - 1, 1.06) * 3); }, // v105: yol uzadı, araba 3 kat yük alır
  trip(lv) { return Math.max(300, 420 - (lv - 1) * 6); }, // v105: at arabası pazara en az 5 dk'da gider gelir (1. seviyede 7 dk)
  yield(k, lv) { return grow(B.tarla.crops[k].yield, lv - 1, 1.12); },
  queue(lv) { const a = B.suthane.queue; return lv <= a.length ? a[lv - 1] : Math.min(20, a[a.length - 1] + (lv - a.length)); },
  helpers(lv) { const a = B.yardimci.helpers; return lv <= a.length ? a[lv - 1] : Math.min(8, a[a.length - 1] + Math.floor((lv - a.length) / 2)); },
  // n. seviyeye çıkmanın maliyeti/süresi/kale şartı
  info(t, n) {
    const a = B[t].lv;
    if (n <= a.length) { const L = a[n - 1]; return { cost: L.cost, time: L.time, castle: Math.max(L.castle || 1, n > 3 ? n - 2 : 1) }; }
    const base = a[a.length - 1], k0 = n - a.length, gec = t !== 'gozlem' && (B[t].castle || 1) >= 10, // v182: geç açılan bina açıldığı kaleden itibaren pahalanır (eskiden 1. kaleden sayıyordu: 20. seviye Çini 237 milyondu)
      k = gec ? Math.max(.15 * (yumusa(n) - a.length), yumusa(n) - yumusa(B[t].castle)) : (yumusa(n) - a.length) * (t === 'gozlem' ? .3 : 1), cost = {}; // gözlemevi zaten pahalı başlar
    for (const [r, v] of Object.entries(base.cost)) cost[r] = r5(v * Math.pow(r === 'konserve' ? 1.4 : 1.36, k));
    if (n >= 5 && !cost.demir && t !== 'demir') cost.demir = r5(8 * Math.pow(1.3, yumusa(n) - 5));
    if (n >= 6) cost.kilcik = r5(3 * Math.pow(n - 5, 1.3)); // kılçık savaştan, iskeleden ve balıklı yemekten gelir
    if (n >= 36 && t !== 'gozlem') cost.yildiz = r5(5 * Math.pow(1.15, n - 36));
    return { cost, time: Math.min(8 * 3600, Math.round(base.time * Math.pow(1.28, k0))), castle: Math.max(base.castle || 1, n - 2) };
  },
};

// ---------------- kale seviyeleri ----------------
export function era(L) { let e = ERAS[0]; for (const x of ERAS) if (L >= x.from) e = x; return e; }
const ROMA = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const roma = (n) => (n <= 10 ? ROMA[n] : String(n));
export function castleName(L) { const e = era(L), i = L - e.from; return i ? `${e.ad} ${roma(i + 1)}` : e.ad; }
export function castleImg(L) { return era(L).img; }
export function maxKule(L) { return [0, 3, 5, 7][Math.min(L, 3)]; }
export function fenceTier(L) { return Math.min(3, L) - 1; }
// L seviyesine çıkmak için: req (sayı), lvReq (bina seviyesi), cost, time
export function castleStep(L) {
  if (L > MAX_CASTLE) return null;
  if (CASTLE[L]?.req) return { req: CASTLE[L].req, lvReq: {}, cost: CASTLE[L].cost, time: CASTLE[L].time };
  const k0 = L - 3, Y = yumusa(L), k = Y - 3, cap = (v) => Math.min(MAX_LV, v), lvReq = { depo: cap(L), kisla: cap(L - 1) };
  lvReq[ROTATE_REQ[(L - 4) % ROTATE_REQ.length]] = cap(L - 1);
  if (L >= 5) lvReq.akademi = cap(Math.max(lvReq.akademi || 0, L - 2));
  if (L >= 31) lvReq.gozlem = cap(L - 29); // Yıldız Kalesi çağı: gözlemevi şart
  if (L >= 11) lvReq.kmaden = cap(L - 10); // Saray çağından sonra kristal madeni şart
  return {
    req: { kedievi: 4, kule: 5 }, lvReq,
    cost: { konserve: r5(1200 * Math.pow(1.42, k)), odun: r5(500 * Math.pow(1.36, k)), tas: r5(400 * Math.pow(1.36, k)), demir: r5(80 * Math.pow(1.36, k - 1)), ...(L >= 6 ? { kalas: r5(30 * Math.pow(1.3, Y - 6)) } : {}), ...(L >= 5 ? { kilcik: r5(40 * Math.pow(1.35, Math.min(L, 15) - 5) * Math.pow(1.2, Math.max(0, Y - 15))) } : {}), ...(L >= 7 ? { tugla: r5(25 * Math.pow(1.3, Y - 7)) } : {}), ...(L >= 9 ? { celik: r5(12 * Math.pow(1.3, Y - 9)) } : {}), ...(L >= 11 ? { kristal: r5(25 * Math.pow(1.3, Math.min(L, 40) - 11) * (1 + Math.max(0, L - 40) * .15)) } : {}), ...(L >= 30 ? { yildiz: r5(20 * Math.pow(1.18, L <= 45 ? L - 30 : 15 + (L - 45) * .3)) } : {}) },
    time: Math.min(12 * 3600, Math.round(900 * Math.pow(1.3, k0))),
  };
}
