// v186: İleri Karakol: tek ürün bağışlanır, birlik hazırlanır; birlik gönderilince saldırı ertelenir. (çizim yok; testler/karakol.mjs dener)
import { RAID, RES } from './data.js?v=192';
// ürün: [bedelin ölçüsü (sıradaki kalenin hangi kalemi), oranı]
export const KR_URUN = { konserve: ['konserve', .02], odun: ['odun', .05], tas: ['tas', .05], demir: ['demir', .15], ekmek: ['odun', .02] };
export const KR_STOK = 3, KR_GUN = 6, KR_DK = 20, KR_DKSON = 40;
const gunu = (now) => Math.floor((now + 3 * 3600e3) / 864e5), yuv = (n) => { const b = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, n))) - 1); return Math.max(5, Math.ceil(n / b) * b); };
export const KarakolEko = {
  // n: hazır birlik, g: gün, s: bugünkü bağış sayıları, y: bugün gönderilen, don: birlik döndüğünde saldırıya kalacak süre (ms)
  krHal(now = Date.now()) { const K = (this.w.karakol ??= { n: 0, g: 0, s: {}, y: 0 }), g = gunu(now); if (K.g !== g) { K.g = g; K.s = {}; K.y = 0; } return K; },
  krLv() { return this.lvOf('karakol'); },
  krDk(l = this.krLv()) { return Math.min(KR_DKSON, KR_DK + Math.floor(Math.max(0, l - 1) / 3)); },
  krBedel(k, now = Date.now()) { const U = KR_URUN[k]; return U ? yuv((this.kaleBedel()[U[0]] || 100) * U[1] * Math.pow(1.3, this.krHal(now).s[k] || 0)) : Infinity; },
  krKalanHak(now = Date.now()) { return Math.max(0, KR_GUN - this.krHal(now).y); },
  krBagis(k, now = Date.now()) {
    if (!KR_URUN[k] || !this.krLv()) return { ok: false }; const K = this.krHal(now), n = this.krBedel(k, now); if (K.n >= KR_STOK) return { ok: false, why: `En çok ${KR_STOK} birlik bekler, önce birini gönder` }; if (this.varTop(k) < n) return { ok: false, why: `${RES[k].ad} yetmiyor` };
    this.odeTop({ [k]: n }, 'İleri Karakol'); K.s[k] = (K.s[k] || 0) + 1; K.n++; this.gainXp(5); return { ok: true, n };
  },
  krYolda() { return this.w.karakol?.don != null; },
  krKalan(now = Date.now()) { return this.krYolda() ? Math.max(0, (this.w.raid.next - now - this.w.karakol.don) / 1000) : 0; },
  krGonder(now = Date.now()) {
    const K = this.krHal(now); if (!this.krLv()) return { ok: false }; if (this.krYolda()) return { ok: false, why: 'Birlik zaten yolda' }; if (K.n < 1) return { ok: false, why: 'Hazır birlik yok' }; if (K.y >= KR_GUN) return { ok: false, why: 'Bugünkü gönderme hakkın bitti' };
    const kal = this.w.raid.next - now; if (kal <= (RAID.warn + 1) * 1000) return { ok: false, why: 'Düşman kapıda, artık geç' }; const dk = this.krDk(); K.n--; K.y++; K.don = kal; this.w.raid.next += dk * 60e3; return { ok: true, dk };
  },
  // süre dolunca birlik küçük bir ganimetle döner (ertelenen savaşın ödülünün yarısı)
  krDon(now = Date.now()) { if (!this.krYolda() || this.krKalan(now) > 0) return null; delete this.w.karakol.don; const r = { konserve: Math.round(RAID.reward(this.w.raid.n, this.w.castle) * .5), parca: 1 }; return { r, got: this.give(r) }; },
};
