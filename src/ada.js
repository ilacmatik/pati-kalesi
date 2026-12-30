// v181: Aile Adası: günlük üç görev katkı puanı verir. Puan hem ortak adadaki binaları büyütür (gücü bütün aileye işler) hem de haftalık balon yarışında seni yükseltir. Sayfa adaSayfa.js'te.
// Bulut belgesi aile/ada: { k: { bina: puan }, kat: { uid: { ad, n } }, y: { wk, p: { uid: { ad, p, b } } }, g: geçen haftanın y'si }
// Kayıt: w.ada = { gun, g: [{ id, b: başlangıç, n: gereken, al }], kum: verilmemiş katkı, y: { wk, p }, b: balon, od: ödülü alınan hafta, k: binaların son bilinen puanı }
import { hafta } from './aileHedef.js?v=186';
export const ADA_KALE = 6, ADA_ESIK = [100, 300, 700, 1500, 3000];
export const ADA_BINA = {
  agac: ['Bilge Ağaç', 'Üretim', 1, 38, 30], saray: ['Yaz Sarayı', 'Ordu gücü', 1, 50, 52], meydan: ['Panayır Meydanı', 'Satış geliri', 2, 27, 60], fener: ['Büyük Fener', 'İnşaat hızı', 1, 78, 26], sera: ['Cam Sera', 'Sipariş ödülü', 2, 72, 60], tersane: ['Eski Tersane', 'Kazı küreği', 2, 50, 80],
}; // ad, etkisi, seviye başına yüzde (tersanede kürek sayısı), adadaki yeri
const got = (e) => Object.values(e.w.stats.got || {}).reduce((a, b) => a + b, 0);
export const ADA_GOREV = {
  siparis: ['Sipariş teslim et', 'is-megafon', (e) => e.w.stats.orders || 0, () => 4, 'siparis'], savas: ['Saldırı püskürt', 'is-davul', (e) => e.w.stats.raids || 0, () => 2, 'plan'], insa: ['Bina kur ya da yükselt', 'is-odun', (e) => e.w.stats.builds || 0, () => 2, 'insa'],
  ham: ['Ürün topla', 'is-mermer', got, (e) => Math.max(200, Math.round(60 * e.w.castle / 50) * 50 * 2), 'koy'], oyun: ['Mini oyun oyna', 'is-kronometre', (e) => e.w.stats.mini || 0, () => 2, 'oyunlar'], takas: ['Pazarda takas yap', 'is-nal', (e) => e.w.stats.trades || 0, () => 5, 'bina:pazar'],
  kart: ['Kart paketi aç', 'is-yapboz', (e) => e.w.kart?.ac || 0, () => 2, 'album'], zindan: ['Zindanda oda geç', 'is-kristal', (e) => e.w.zin?.oda || 0, () => 5, 'kayipzindan'], kazi: ['Toprak kaz', 'is-inci', (e) => e.w.kazi?.n || 0, () => 15, 'kazi'], minik: ['Yavruna bak', 'is-pati', (e) => e.w.minik?.n || 0, () => 4, 'minik'], kamp: ['Kamp yağmala', 'is-bayrak', (e) => e.w.stats.camps || 0, () => 1, 'sefer'],
};
const KILIT = { zindan: 10, kazi: 12, kart: 5, minik: 4 }, gun = (t) => Math.floor((t + 3 * 3600e3) / 864e5);
export const derbi = (now = Date.now()) => { const g = new Date(now + 3 * 3600e3).getUTCDay(); return g === 0 || g === 6; }; // hafta sonu katkı iki kat
export const adaSv = (p) => { let s = 0; while (s < ADA_ESIK.length && (p || 0) >= ADA_ESIK[s]) s++; return s; };
export const yarisOdul = (sira, c) => ({ konserve: Math.round(3000 * c * [1.6, 1.3, 1.1, .8][Math.min(3, sira - 1)]), anahtar: [4, 3, 2, 1][Math.min(3, sira - 1)], h60: [5, 4, 3, 2][Math.min(3, sira - 1)], parca: [15, 10, 8, 5][Math.min(3, sira - 1)] });
export const yarisSira = (Y) => Object.entries(Y?.p || {}).map(([uid, x]) => ({ uid, ...x })).filter((x) => x.p > 0).sort((a, b) => b.p - a.p);
export const AdaEko = {
  get ada() { const A = (this.w.ada ??= {}); A.g ??= []; A.kum ??= 0; A.k ??= {}; A.b ??= 1; const wk = hafta(); if (A.y?.wk !== wk) A.y = { wk, p: 0 }; return A; },
  adaAcik() { return (this.w.castle || 1) >= ADA_KALE; },
  adaLv(id) { return adaSv(this.w.ada?.k?.[id]); },
  adaB(id) { return .01 * ADA_BINA[id][2] * this.adaLv(id); },
  adaGun(now = Date.now()) {
    const A = this.ada, g = gun(now); if (A.gun === g || !this.adaAcik()) return A.g; if (A.gun > g && A.gun - g < 3) return A.g;
    const L = Object.keys(ADA_GOREV).filter((k) => (KILIT[k] || 0) <= this.w.castle), o = []; let x = (g * 7919 + 13) % 100003; while (o.length < 3 && L.length) { x = (x * 48271 + 11) % 2147483647; o.push(L.splice(x % L.length, 1)[0]); }
    A.gun = g; A.g = o.map((id) => ({ id, b: ADA_GOREV[id][2](this), n: ADA_GOREV[id][3](this) })); return A.g;
  },
  adaIler(q) { return Math.max(0, Math.min(q.n, Math.floor(ADA_GOREV[q.id][2](this) - q.b))); },
  adaHazir(now) { return this.adaAcik() ? this.adaGun(now).filter((q) => !q.al && this.adaIler(q) >= q.n).length : 0; },
  adaGorevAl(i, now = Date.now()) { const q = this.adaGun(now)[i]; if (!q || q.al || this.adaIler(q) < q.n) return { ok: false, why: 'Görev henüz bitmedi' }; q.al = 1; const n = 10 * (derbi(now) ? 2 : 1), A = this.ada; A.kum += n; A.y.p += n; const hepsi = A.g.every((x) => x.al), got = this.give({ konserve: 200 * Math.max(1, this.w.castle), ...(hepsi ? { h60: derbi(now) ? 2 : 1 } : { h5: 2 }) }); this.gainXp(this.xpPay(.02, 15)); return { ok: true, n, got, hepsi }; },
  // adada her gün beş denizkabuğu: hepsi bulununca anahtar ve kart paketi
  adaKabukGun(now = Date.now()) { const A = this.ada, g = gun(now); if (A.kb?.gun !== g && !(A.kb?.gun > g && A.kb.gun - g < 3)) A.kb = { gun: g, L: [], s: [] }; return A.kb; },
  adaKabuk(i, now = Date.now()) { const K = this.adaKabukGun(now); if (!(i >= 0 && i < 5) || K.L.includes(i)) return { ok: false }; K.L.push(i); const hepsi = K.L.length === 5, R = { konserve: 60 * Math.max(1, this.w.castle), h5: 1, ...(hepsi ? { anahtar: 1, h60: 1 } : {}) }; this.give(R); if (hepsi) this.kartVer?.(1); return { ok: true, n: K.L.length, hepsi, R }; },
  // adada gezen aile üyesine el sallamak: kişi başı günde bir küçük hediye
  adaSelam(uid, now = Date.now()) { const K = this.adaKabukGun(now); if (!uid || K.s.includes(uid) || K.s.length >= 12) return null; K.s.push(uid); const R = { konserve: 80 * Math.max(1, this.w.castle), h5: 1 }; this.give(R); return R; },
  adaOku(D) { if (!D?.k) return; const A = this.ada; for (const k in ADA_BINA) A.k[k] = Math.max(+A.k[k] || 0, +D.k[k] || 0); },
  // geçen haftanın yarış ödülü: bir kez
  adaYarisHazir(D, me) { const G = D?.y && D.y.wk < hafta() ? D.y : D?.g, i = yarisSira(G).findIndex((x) => x.uid === me); return i >= 0 && G.wk < hafta() && G.wk >= hafta() - 2 && (this.w.ada?.od || 0) < G.wk ? { sira: i + 1, wk: G.wk } : null; },
  adaYarisAl(D, me) { const h = this.adaYarisHazir(D, me); if (!h) return { ok: false, why: 'Bekleyen ödül yok' }; this.ada.od = h.wk; const R = yarisOdul(h.sira, Math.max(1, this.w.castle)); this.give(R); if (h.sira === 1) this.kartVer?.(2); return { ok: true, sira: h.sira, R }; },
};
// buluttaki belgeye yazar (işlemin içinde çalışır): yarış puanı olduğu gibi yazılır, bina katkısı eklenir
export function adaYaz(D, uid, ad, { wk, p, b, bina, n }) {
  D.k ??= {}; D.kat ??= {}; if (!D.y || D.y.wk < wk) { if (D.y) D.g = D.y; D.y = { wk, p: {} }; }
  if (D.y.wk === wk && p > 0) D.y.p[uid] = { ad, p: Math.max(p, D.y.p[uid]?.p || 0), b };
  if (bina && ADA_BINA[bina] && n > 0) { D.k[bina] = (+D.k[bina] || 0) + n; D.kat[uid] = { ad, n: (D.kat[uid]?.n || 0) + n }; }
  return JSON.parse(JSON.stringify(D));
}
