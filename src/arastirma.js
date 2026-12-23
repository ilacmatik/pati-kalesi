// v145: Akademi araştırma ağacı: üç dal, önkoşullar ve her dalda bir uzmanlık seçimi. Economy'ye karışır.
export const DALLAR = {
  uretim: { ad: 'Üretim', ikon: '🌾', renk: '#3f9a3a', kol: [['orman', 'maden', 'depo'], ['tarim', 'ticaret']], uz: { ambar: { ad: 'Dev ambarlar', ikon: '📦', t: 'depo', k: .15, yazi: 'Depo +%15' }, tuccar: { ad: 'Usta tüccar', ikon: '🪙', t: 'ticaret', k: .12, yazi: 'Satış geliri +%12' } } },
  savunma: { ad: 'Savunma', ikon: '🏰', renk: '#3b78c4', kol: [['kapi', 'kule', 'kral']], uz: { kale: { ad: 'Demir kapı', ikon: '🚪', t: 'kapi', k: .2, yazi: 'Kapı canı +%20, bekçiler ağı daha sık atar' }, nisan: { ad: 'Keskin nişan', ikon: '🧶', t: 'kule', k: .18, yazi: 'Kule hasarı +%18' } } },
  ordu: { ad: 'Ordu', ikon: '⚔️', renk: '#c0492f', kol: [['saldiri', 'zirh', 'egitim']], uz: { hucum: { ad: 'Hücum', ikon: '🗡', t: 'saldiri', k: .12, yazi: 'Asker hasarı +%12' }, siper: { ad: 'Siper', ikon: '🛡', t: 'zirh', k: .15, yazi: 'Asker canı +%15' } } },
};
export const ON_LV = 3, UZ_LV = 12; // bir sonrakini açan seviye; uzmanlık için daldaki toplam seviye
const ONCE = {}; for (const D of Object.values(DALLAR)) for (const L of D.kol) L.forEach((id, i) => { if (i) ONCE[id] = L[i - 1]; });
const TUM = Object.fromEntries(Object.values(DALLAR).flatMap((D) => Object.entries(D.uz)));
export const Arastirma = {
  // eskiden öğrenilmiş araştırma kilitlenmez
  onKosul(id) { const o = ONCE[id]; return !o || this.techLv(id) > 0 || this.techLv(o) >= ON_LV ? null : o; },
  dalLv(d) { return DALLAR[d].kol.flat().reduce((t, id) => t + this.techLv(id), 0); },
  uzman(id) { return Object.values(this.w.uzman || {}).includes(id); },
  uzmanTech(t) { let n = 0; for (const u of Object.values(this.w.uzman || {})) if (TUM[u]?.t === t) n += TUM[u].k; return n; },
  uzmanUcret(d) { return this.w.uzman?.[d] ? Math.round(400 * this.w.castle) : 0; }, // ilk seçim bedava, değiştirmek ücretli
  uzmanSec(d, u) {
    if (!DALLAR[d]?.uz[u] || this.w.uzman?.[d] === u) return { ok: false }; if (this.dalLv(d) < UZ_LV) return { ok: false, why: `Bu dalda toplam ${UZ_LV} seviye gerekli` };
    const c = { konserve: this.uzmanUcret(d) }; if (!this.canAfford(c)) return { ok: false, why: 'Konserve yetmiyor' }; this.pay(c, 'Uzmanlık değişimi'); (this.w.uzman ??= {})[d] = u; return { ok: true };
  },
};
