// v181: Minik yavru: sepette bulunur, beslenir, yıkanır, oynanır, uyur; büyüyünce krallığa katılır ve yeni yavru gelir. Sayfa minikSayfa.js'te. (Evlerde doğan yavrulardan ayrıdır: w.yavru)
// Kayıt: w.minik = { ad, s: sevgi, i: { ac, uyku, temiz, oyun } → son bakım anı ve doluluk, n: bakım sayısı, g: hediye günü, b: [büyüyenler] }
export const MN_KALE = 4, MN_EVRE = [0, 80, 220, 420], MN_BUYU = 700, MN_SAAT = 14, MN_AD = ['Sepette bebek', 'Oyuncu yavru', 'Gezgin yavru', 'Küçük prens'], MN_ENCOK = 10;
export const BAKIM = { ac: ['Besle', ['sut', 'mama', 'vitamin', 'pasta'], 'Karnı aç'], temiz: ['Yıka', ['havlu', 'firca', 'kuvet', 'kuvet'], 'Banyo istiyor'], oyun: ['Oyna', ['yumak', 'tuy', 'top', 'kilic'], 'Canı sıkıldı'], uyku: ['Uyut', ['yatak', 'yatak', 'yatak', 'yatak'], 'Uykusu geldi'] };
const gun = (t) => Math.floor((t + 3 * 3600e3) / 864e5), H = MN_SAAT * 3600e3;
export const MinikEko = {
  get minik() { const M = (this.w.minik ??= {}); M.i ??= {}; M.s ??= 0; M.n ??= 0; M.b ??= []; return M; },
  mnAcik() { return (this.w.castle || 1) >= MN_KALE; },
  mnDolu(k, now = Date.now()) { const x = this.w.minik?.i?.[k]; return x ? Math.max(0, Math.min(100, x[1] - (now - x[0]) / H * 100)) : 35; },
  mnEvre() { const s = this.w.minik?.s || 0; let i = 0; while (i < 3 && s >= MN_EVRE[i + 1]) i++; return i; },
  mnMutlu(now) { return Math.round(Object.keys(BAKIM).reduce((a, k) => a + this.mnDolu(k, now), 0) / 4); },
  mnBekleyen(now) { return this.w.minik?.ad ? Object.keys(BAKIM).filter((k) => this.mnDolu(k, now) < 45) : []; },
  mnAdla(ad) { const a = String(ad || '').replace(/[<>&"'`]/g, '').trim().slice(0, 14); if (!a) return { ok: false, why: 'Bir ad yaz' }; this.minik.ad = a; return { ok: true }; },
  mnBak(k, now = Date.now()) {
    if (!BAKIM[k] || !this.mnAcik()) return { ok: false, why: `${MN_KALE}. kalede açılır` }; const M = this.minik; if (!M.ad) return { ok: false, why: 'Önce yavruna ad ver' }; const d = this.mnDolu(k, now); if (d >= 80) return { ok: false, why: { ac: 'Karnı tok', temiz: 'Pırıl pırıl zaten', oyun: 'Biraz dinlensin', uyku: 'Uykusunu almış' }[k] };
    const ev = this.mnEvre(); M.i[k] = [now, 100]; M.n++; const x = Math.round(4 + (100 - d) * .1); M.s += x; this.gainXp(4); return { ok: true, x, evre: this.mnEvre() > ev ? this.mnEvre() : 0, esya: BAKIM[k][1][ev] };
  },
  // başını okşamak: günde on kez küçük sevgi
  mnOksa(now = Date.now()) { const M = this.minik; if (!M.ad) return 0; if (M.ok?.gun !== gun(now)) M.ok = { gun: gun(now), n: 0 }; if (M.ok.n >= 10) return 0; M.ok.n++; M.s += 1; return 1; },
  // dört ihtiyacı da iyiyken günde bir hediye getirir
  mnHediyeVar(now = Date.now()) { return !!this.w.minik?.ad && this.w.minik.g !== gun(now) && Object.keys(BAKIM).every((k) => this.mnDolu(k, now) >= 50); },
  mnHediye(now = Date.now()) { if (!this.mnHediyeVar(now)) return { ok: false, why: 'Dört ihtiyacı da iyi olunca hediye getirir' }; const c = Math.max(1, this.w.castle), e = this.mnEvre(); this.minik.g = gun(now); const R = { konserve: 250 * c * (e + 1), ...(e >= 2 ? { h60: e - 1 } : { h5: 3 + 2 * e }), ...(e >= 1 ? { parca: 1 + e } : {}), ...(e >= 3 ? { anahtar: 1 } : {}) }; const kart = e >= 2 ? 1 : 0; if (kart) this.kartVer?.(1); return { ok: true, R, kart, got: this.give(R) }; },
  mnBuyur() { return (this.w.minik?.s || 0) >= MN_BUYU; },
  mnBuyut(now = Date.now()) { if (!this.mnBuyur()) return { ok: false, why: 'Biraz daha büyümesi gerek' }; const M = this.minik, ad = M.ad, c = Math.max(1, this.w.castle); M.b.push({ ad, at: now }); const R = { konserve: 4000 * c, anahtar: 3, h60: 4, parca: 15, kristal: 30 }; this.give(R); this.kartVer?.(2); M.ad = ''; M.s = 0; M.i = {}; return { ok: true, ad, R, n: M.b.length }; },
  mnBonus() { return .01 * Math.min(MN_ENCOK, this.w.minik?.b?.length || 0); }, // büyüyen her yavru üretim +%1, en çok %10
};
