// v180: yılbaşı dönemi ve hediyeleri (görüntüsü yilbasi.js'te). Kayıt: w.yil = { y: kutlanan yıl, g: son hediye günü, n: alınan gün sayısı, p: büyük paket alındı mı }
const TR = 3 * 3600e3, trGun = (t) => Math.floor((t + TR) / 864e5);
// 29 Aralık'ta başlar, 7 Ocak gecesi biter (Türkiye saati). Dönen değer girilen yeni yıldır; dönem dışındaysa 0
export function yilbasi(now = Date.now()) { const d = new Date(now + TR), a = d.getUTCMonth(), g = d.getUTCDate(), y = d.getUTCFullYear(); return a === 11 && g >= 29 ? y + 1 : a === 0 && g <= 7 ? y : 0; }
const girdi = (now) => new Date(now + TR).getUTCMonth() === 0;
const kayit = (e, now) => { const y = yilbasi(now); if (!e.w.yil || e.w.yil.y !== y) e.w.yil = { y, g: 0, n: 0, p: 0 }; return e.w.yil; };
export const YilEko = {
  yilHediye(now = Date.now()) { const y = yilbasi(now); if (!y) return null; const Y = this.w.yil?.y === y ? this.w.yil : null; return girdi(now) && !Y?.p ? 'paket' : Y?.g !== trGun(now) ? 'gun' : null; },
  yilAl(now = Date.now()) {
    const h = this.yilHediye(now); if (!h) return { ok: false, why: 'Bugünkü hediyeni aldın, yarın yenisi gelir' }; const Y = kayit(this, now), c = Math.max(1, this.w.castle);
    if (h === 'paket') { Y.p = 1; return { ok: true, h, y: Y.y, got: this.give({ konserve: 1200 * c, kristal: 50, anahtar: 3, parca: 6 }) }; }
    Y.g = trGun(now); const ek = [{ anahtar: 1 }, { parca: 2 }, { kristal: 10 }][Y.n % 3]; Y.n++; return { ok: true, h, got: this.give({ konserve: 250 * c, ...ek }) };
  },
};
