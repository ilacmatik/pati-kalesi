// v157: binalarda yer bulamayan kediler dört ekipte çalışır. Oyuncu ağırlık verir, sayı kendiliğinden paylaşılır; boş kedi kalmaz.
import { RES, GOODS } from './data.js?v=167';
const f = (n) => n / (n + 60); // ilk kediler çok, sonrakiler az katar
const HAM = ['odun', 'tas', 'demir', ...GOODS.filter((k) => ['havuc', 'marul', 'balik', 'sut', 'bugday', 'misir', 'cilek', 'uzum', 'elma', 'yumurta'].includes(k))];
export const EKIP = {
  yapi: { ad: 'Yapı ekibi', img: 'img/i-insa.png', yazi: (e, n) => `İnşaat süresi %${Math.round(e.yapiAz(n) * 100)} kısa` },
  bekci: { ad: 'Bekçiler', img: 'img/mn/savunma.webp', yazi: (e, n) => `Kapı canı +%${Math.round(e.bekciKapi(n) * 100)}, hırsızlık %${Math.round(e.bekciCal(n) * 100)} az` },
  topla: { ad: 'Toplayıcılar', img: 'img/r-odun.png', yazi: (e, n) => { const k = e.toplaHedef(); return k ? `En eksik ürünü getirir: ${RES[k].ad}, saatte ${Math.round(e.toplaDk(n) * 60 / (RES[k].fiyat || RES[k].deger)).toLocaleString('tr-TR')}` : 'Ham ürün depoların dolu'; } },
  pazar: { ad: 'Pazarcılar', img: 'img/konserve.png', yazi: (e, n) => `Saatte ${Math.round(e.pazarDk(n) * 60).toLocaleString('tr-TR')} konserve kazanır` },
};
export const EkipEko = {
  get ekipAgir() { return (this.w.ekip ??= { yapi: 1, bekci: 1, topla: 1, pazar: 1 }); },
  // en büyük kalan yöntemi: toplam her zaman boştaki kedi sayısına eşit
  ekipSay() {
    const n = Math.max(0, this.free), A = this.ekipAgir, K = Object.keys(EKIP), top = K.reduce((a, k) => a + (A[k] || 0), 0), o = {}; if (!top) { for (const k of K) o[k] = k === 'pazar' ? n : 0; return o; }
    let kal = n; const L = K.map((k) => { const x = n * (A[k] || 0) / top; o[k] = Math.floor(x); kal -= o[k]; return [k, x - Math.floor(x)]; }).sort((a, b) => b[1] - a[1]); for (let i = 0; i < kal; i++) o[L[i % L.length][0]]++; return o;
  },
  ekipAyar(k, d) { const A = this.ekipAgir; if (!EKIP[k]) return false; const v = Math.max(0, Math.min(5, (A[k] || 0) + d)); if (v === A[k] || (!v && Object.keys(EKIP).every((q) => q === k || !A[q]))) return false; A[k] = v; return true; },
  yapiAz(n = this.ekipSay().yapi) { return .5 * f(n); },
  bekciKapi(n = this.ekipSay().bekci) { return .4 * f(n); },
  bekciCal(n = this.ekipSay().bekci) { return .6 * f(n); },
  toplaDk(n = this.ekipSay().topla) { return n * this.ayakIsi * 2; }, // konserve değeri
  pazarDk(n = this.ekipSay().pazar) { return n * this.ayakIsi * 2; },
  toplaHedef() { let b = null, bo = 1; for (const k of HAM) { if (!this.acikMi(k)) continue; const o = (this.res[k] || 0) / Math.max(1, this.capOf(k)); if (o < bo - 1e-6) { bo = o; b = k; } } return b; },
  ekipTick(ms) {
    if (!(ms > 0) || this.free <= 0) return; const S = this.ekipSay(), dk = ms / 60000; this.res.konserve += this.pazarDk(S.pazar) * dk;
    const P = Math.min(24, Math.max(1, Math.ceil(dk / 10))); for (let i = 0; i < P; i++) { const k = this.toplaHedef(); if (!k) break; this.res[k] = Math.min(this.capOf(k), (this.res[k] || 0) + this.toplaDk(S.topla) * dk / P / (RES[k].fiyat || RES[k].deger)); }
  },
};
