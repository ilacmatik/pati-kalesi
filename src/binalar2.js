// Pati Kalesi — v90 yeni binaların etkileri, bir seferlik seviye eşitleme, terzi ve postane. Economy'ye karışır.
import { B, RES, MAX_LV, UNITS } from './data.js?v=193';
import { KOSTUM, gunNo } from './yenilik.js?v=193';

export const YENI_BINA = Object.keys(B).filter((t) => B[t].yeni);
const lvx = (e, t) => e.lvOf(t) || 0;
// terzide dikilen kostüm şartsız açık
for (const K of KOSTUM) { const s = K.sart; K.sart = (e) => !!e.w.dikildi?.[K.id] || s(e); }

export const Binalar2 = {
  // kale seviyesinin istediği bina seviyesi (bir sonraki kale yükseltmesi için)
  hedefLv() { return Math.max(1, Math.min(MAX_LV, (this.w.castle || 1) - 2)); },
  // bir seferlik: kurulu bütün binalar kale seviyesinin istediği seviyeye çıkar
  esitleBekliyor() { return !this.w.esitle91 && this.hedefLv() > 1; },
  esitleBir() {
    if (this.w.esitle91) return 0; this.w.esitle91 = 1;
    const h = this.hedefLv(); let n = 0; if (h <= 1) return 0;
    for (const b of this.w.bld) {
      const m = Math.min(h, this.maxLv(b.t)); if (m <= 1) continue;
      if (b.until && (b.to || 0) <= m) { b.until = 0; b.lv = b.to; }
      if (!b.until && b.lv >= 1 && b.lv < m) { b.lv = m; n++; }
    }
    this.autoAssign?.();
    return n;
  },
  // yeni binalar ilk kurulunca doğrudan kalenin istediği seviyeye gelir
  yeniBinaBitti(b) { if (B[b.t].yeni && b.lv === 1) { const m = Math.min(this.hedefLv(), this.maxLv(b.t)); if (m > 1) { b.lv = m; this.emit('yeniSeviye', { b, m }); } } },

  // ---------- etkiler ----------
  surBonus() { return Math.min(.8, .05 * lvx(this, 'surlar')); },
  talimBonus() { return Math.min(.4, .025 * lvx(this, 'talimhane')); },
  gozcuBonus() { return Math.min(.3, .02 * lvx(this, 'gozcu')); },
  kusatmaVar() { return lvx(this, 'kusatma') > 0; },
  kusatmaBonus() { return Math.min(.5, .02 * lvx(this, 'kusatma')); },
  vergiDaireGelir() { return Math.min(.3, .02 * lvx(this, 'vergid')) + (this.uniforma?.()?.id === 'esnaf' ? .1 : 0); },
  hamamMoral() { const l = lvx(this, 'hamam'); return l ? Math.min(10, 2 + Math.floor(l / 2)) : 0; },
  hamamSifa() { return Math.min(1, .05 * lvx(this, 'hamam')); },
  kervanBonus() { return Math.min(.5, .04 * lvx(this, 'kervansaray')); },
  kervanRiskAz() { return Math.min(.5, .03 * lvx(this, 'kervansaray')); },
  // Gelir Uzmanına çay ikramı: vergi %10 indirim (3 çay)
  cayIkram() { return (this.res.cay || 0) >= 3; },

  // ---------- terhis: asker çıkar, eğitim masrafının yarısı geri ----------
  terhisIade(k, n) { const U = UNITS[k], r = {}; if (!U) return r; for (const [a, v] of Object.entries(U.cost || {})) { const x = Math.floor(v * n * .5); if (x > 0) r[a] = x; } return r; },
  terhis(k, n) {
    n = Math.min(Math.floor(n), this.army[k] || 0); if (n <= 0) return { ok: false, why: 'Bu birlikte asker yok' };
    const r = this.terhisIade(k, n); this.army[k] -= n; if (this.w.hedefOrdu?.[k]) this.w.hedefOrdu[k] = Math.max(0, this.w.hedefOrdu[k] - n); this.give(r); this.w.stats.terhis = (this.w.stats.terhis || 0) + n;
    return { ok: true, n, r };
  },
  // terhis düğmesi için: sınırı aşan asker sayısı
  orduFazlasi() { return Math.max(0, this.armyCount() - this.armyCap); },
  // ---------- oynama süresi (yönetici paneli için) ----------
  oyunSay(sn) {
    const O = (this.w.oyun ??= { top: 0, gun: {}, giris: 0 }), g = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
    O.top += sn; O.gun[g] = (O.gun[g] || 0) + sn;
    const k = Object.keys(O.gun).sort(); while (k.length > 14) delete O.gun[k.shift()];
  },
  oyunOzet() {
    const O = this.w.oyun || { top: 0, gun: {}, giris: 0 }, g7 = [];
    for (let i = 6; i >= 0; i--) { const g = new Date(Date.now() + 3 * 3600e3 - i * 864e5).toISOString().slice(0, 10); g7.push(Math.round((O.gun[g] || 0) / 60)); }
    return { top: Math.round(O.top / 60), bugun: g7[6], hafta: g7.reduce((a, b) => a + b, 0), g7, giris: O.giris || 0 };
  },
  // ---------- terzi ----------
  dikMaliyet(i) { const c = Math.max(1, this.w.castle); return { konserve: 1500 * c * (1 + i * .3), [c >= B.kmaden.castle ? 'kristal' : 'celik']: 5 + i * 2, kalas: 10 + i * 5 }; },
  kostumDik(id) {
    if (!lvx(this, 'terzi')) return { ok: false, why: 'Önce Terzi kur' };
    const i = KOSTUM.findIndex((k) => k.id === id), K = KOSTUM[i]; if (!K || K.ozel || K.sart(this)) return { ok: false };
    const c = this.dikMaliyet(i); if (!this.canAfford(c)) return { ok: false, why: 'Kaynak yetmiyor' };
    this.pay(c, 'Terzi'); (this.w.dikildi ??= {})[id] = 1; return { ok: true, K };
  },

  // ---------- postane ----------
  postaHazir(now = Date.now()) { return lvx(this, 'postane') > 0 && this.w.posta !== gunNo(now); },
  postaAc(now = Date.now()) {
    if (!this.postaHazir(now)) return { ok: false };
    this.w.posta = gunNo(now);
    const l = lvx(this, 'postane'), c = Math.max(1, this.w.castle), r = { konserve: Math.round(80 * c * Math.sqrt(l)) };
    const mallar = ['peynir', 'kek', 'borek', 'yumurta', 'cay', 'bal', 'et'].filter((k) => RES[k]), k = mallar[Math.floor(Math.random() * mallar.length)];
    r[k] = 3 + Math.floor(l / 2);
    if (Math.random() < Math.min(.5, .1 + .02 * l)) r.anahtar = 1; else if (Math.random() < .5) r.parca = 1 + Math.floor(l / 8);
    this.give(r); const M = MEKTUP[Math.floor(Math.random() * MEKTUP.length)]; (this.w.postaLog ??= []).unshift({ t: now, kim: M[0], yazi: M[1], r }); this.w.postaLog.length = Math.min(7, this.w.postaLog.length); return { ok: true, r, kim: M[0], yazi: M[1] };
  },
};
const MEKTUP = [['Pamuk Nine', 'Kedilerin karnı tok mu? Sepete biraz yiyecek koydum.'], ['Liman Kaptanı', 'Deniz sakin, yeni yük hazır. Selamlar krala!'], ['Komşu Köy', 'Yolları temizlediğiniz için teşekkürler. Küçük bir hediye yolladık.'], ['Aşçı Mırmır', 'Yeni tarifimi denedim, bütün hanı kokusu sardı!'], ['Eski Muhafız', 'Kapıda durduğum günleri özledim. Askerlere selam.'], ['Dağdaki Bilge', 'Sabırla kazılan taş, sağlam sur olur.']];
