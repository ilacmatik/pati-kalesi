// v180: yılbaşı dönemi ve hediyeleri (görüntüsü yilbasi.js'te). Kayıt: w.yil = { y: kutlanan yıl, d: açılan kutular (0 = 29 Aralık), p: büyük paket alındı mı }
const TR = 3 * 3600e3;
// 29 Aralık'ta başlar, 7 Ocak gecesi biter (Türkiye saati). Dönen değer girilen yeni yıldır; dönem dışındaysa 0
export function yilbasi(now = Date.now()) { const d = new Date(now + TR), a = d.getUTCMonth(), g = d.getUTCDate(), y = d.getUTCFullYear(); return a === 11 && g >= 29 ? y + 1 : a === 0 && g <= 7 ? y : 0; }
// dönemin kaçıncı günü: 29 Aralık 0, 7 Ocak 9
export const yilSira = (now = Date.now()) => { const d = new Date(now + TR); return d.getUTCMonth() === 11 ? d.getUTCDate() - 29 : d.getUTCDate() + 2; };
const girdi = (now) => new Date(now + TR).getUTCMonth() === 0;
const kayit = (e, now) => { const y = yilbasi(now); if (!e.w.yil?.d || e.w.yil.y !== y) e.w.yil = { y, d: [], p: 0 }; return e.w.yil; };
export const YilEko = {
  // açılmayı bekleyen ilk kutu; kaçırılan günlerin kutusu kapanmaz, dönem bitene kadar bekler
  yilKutu(now = Date.now()) { const y = yilbasi(now), D = this.w.yil?.y === y ? this.w.yil.d || [] : []; if (!y) return -1; for (let i = 0; i <= yilSira(now); i++) if (!D.includes(i)) return i; return -1; },
  yilHediye(now = Date.now()) { const y = yilbasi(now); if (!y) return null; return girdi(now) && !(this.w.yil?.y === y && this.w.yil.p) ? 'paket' : this.yilKutu(now) >= 0 ? 'gun' : null; },
  yilAl(now = Date.now(), i = this.yilKutu(now)) {
    const h = this.yilHediye(now); if (!h) return { ok: false, why: 'Bugünkü hediyeni aldın, yarın yenisi gelir' }; const Y = kayit(this, now), c = Math.max(1, this.w.castle);
    if (h === 'paket') { Y.p = 1; (this.w.ozelKostum ??= {}).yilbasi = 1; return { ok: true, h, y: Y.y, got: this.give({ konserve: 1200 * c, kristal: 50, anahtar: 3, parca: 6 }) }; }
    if (!(i >= 0 && i <= yilSira(now)) || Y.d.includes(i)) return { ok: false, why: 'Bu kutu şimdi açılmaz' }; Y.d.push(i); const ek = [{ anahtar: 1 }, { parca: 2 }, { kristal: 10 }][i % 3]; return { ok: true, h, i, got: this.give({ konserve: 250 * c, ...ek }) };
  },
};
