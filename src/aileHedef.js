// v158: Haftalık aile hedefi. Herkesin payı kendi krallığına göre belirlenir, katkı yüzdeyle sayılır: küçük kale de büyük kale kadar yardım eder.
// Belge: aile/hedef → { week, uye, kat: { uid: % }, names, once }
import { B, RES } from './data.js?v=170';
export const hafta = (t = Date.now()) => Math.floor((t + 3 * 3600e3 - 4 * 86400e3) / (7 * 86400e3)); // pazartesi başlar
const ISLENMIS = new Set(Object.values(B).flatMap((d) => Object.keys(d.craft || {})));
export const EN_COK = 150, EN_AZ = 10; // kişi payı en çok %150 sayılır; ödül için en az %10 katkı
export const TIPLER = [
  { id: 'mutfak', ad: 'Aile Sofrası', img: 'img/i-ziyafet.png', yazi: 'Fırın, süthane ve atölyelerde ürün yapın', birim: 'ürün', n: (e) => 25 + 6 * e.w.castle },
  { id: 'savas', ad: 'Omuz Omuza', img: 'img/i-ordu.png', yazi: 'Saldırıları püskürtün', birim: 'saldırı', n: () => 20 },
  { id: 'hasat', ad: 'Büyük Hasat', img: 'img/bol-hasat.jpg', yazi: 'Tarla, orman ve ocaklar tam çalışsın', birim: 'ham ürün', n: (e) => Math.max(400 * e.w.castle, Math.round(e.hamHiz() * 25 / 100) * 100) },
  { id: 'siparis', ad: 'Müşteri Haftası', img: 'img/i-siparis.png', yazi: 'Siparişleri teslim edin', birim: 'sipariş', n: () => 15 },
  { id: 'sefer', ad: 'Sefer Zamanı', img: 'img/i-harita.png', yazi: 'Kampları ve bölgeleri kazanın', birim: 'sefer', n: () => 8 },
];
export const tipi = (wk) => TIPLER[wk % TIPLER.length];
export const KADEME = [1 / 3, 2 / 3, 1];
export const kademeOdul = (i, c, pay) => { const s = Math.max(.6, Math.min(1.5, pay / 100)), k = Math.max(1, c); return [{ konserve: Math.round(900 * k * s), h5: 3 }, { konserve: Math.round(1800 * k * s), parca: Math.round(6 * s), anahtar: 1 }, { konserve: Math.round(3600 * k * s), parca: Math.round(12 * s), anahtar: 2, h60: 2 }][i]; };
// aile çubuğu: üye sayısı × %80 dolunca tamam
export const doluluk = (D) => D ? Math.min(1, Object.values(D.kat || {}).reduce((a, v) => a + Math.min(EN_COK, v), 0) / Math.max(1, (D.uye || 1) * 80)) : 0;

export const HedefEko = {
  // saatte üretilen ham ürün (işçili binalar ve tarlalar)
  hamHiz() { let v = 0; for (const b of this.w.bld) if (b.lv > 0 && b.w > 0 && B[b.t].prod) v += 3600 * Math.min(12, b.w) / this.every(b); else if (b.lv > 0 && b.w > 0 && b.crop) v += 3600 * this.cropYield(b) / this.cropTime(b); return v; },
  hedefHafta(now = Date.now()) {
    const wk = hafta(now), H = this.w.hd; if (H?.wk === wk) return H;
    if (H) this.w.hdOnce = { wk: H.wk, al: H.al, pay: this.hedefPay(H) };
    return (this.w.hd = { wk, n: 0, h: tipi(wk).n(this), al: [], son: 0 });
  },
  hedefSay(tip, n) { const H = this.hedefHafta(); if (tipi(H.wk).id === tip && n > 0) H.n += n; },
  hedefHam(k, n) { if (!ISLENMIS.has(k)) this.hedefSay('hasat', n); },
  hedefPay(H = this.hedefHafta()) { return Math.min(EN_COK, Math.floor(100 * H.n / Math.max(1, H.h))); },
  // D: buluttaki belge. Bu haftanın ya da kaçırılan geçen haftanın sandıkları
  hedefHazir(D, me) {
    const o = []; if (!D) return o; const bak = (K, H, eski) => { const p = K?.kat?.[me] || 0; if (!H || p < EN_AZ) return; const d = doluluk(K); KADEME.forEach((x, i) => { if (d >= x - 1e-9 && !H.al.includes(i)) o.push({ i, p, eski }); }); };
    if (D.week === this.hedefHafta().wk) bak(D, this.w.hd, false); if (D.once && D.once.week === this.w.hdOnce?.wk) bak(D.once, this.w.hdOnce, true); return o;
  },
  hedefAl(D, me) { const L = this.hedefHazir(D, me), top = {}; for (const x of L) { (x.eski ? this.w.hdOnce : this.w.hd).al.push(x.i); const r = kademeOdul(x.i, this.w.castle, x.p); for (const k in r) top[k] = (top[k] || 0) + r[k]; } if (L.length) this.give(top); return L.length ? top : null; },
};
// buluttaki belgeye kendi payımı yazar (cloudPazarYaz içindeki işlemde çalışır)
export function hedefYaz(D, uid, ad, wk, pay, uye) {
  if (D.week !== wk) { const once = D.week ? { week: D.week, uye: D.uye, kat: D.kat || {} } : null; for (const k of Object.keys(D)) delete D[k]; Object.assign(D, { week: wk, uye: Math.max(1, uye), kat: {}, names: {} }); if (once) D.once = once; }
  D.kat = { ...D.kat, [uid]: Math.max(D.kat?.[uid] || 0, pay) }; D.names = { ...D.names, [uid]: ad }; return { ...D };
}
