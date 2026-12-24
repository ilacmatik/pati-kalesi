// v153: Haftanın günleri: her günün bir konusu, gün boyu süren bir bonusu ve o konudan görevleri var.
// Günün beş görevini bitiren gün damgası alır; haftada 5 damga büyük sandığı açar. Durum w.damga = { h: hafta, L: [gün], al }
export const GUNLER = [
  { id: 'eglence', ad: 'Oyun Günü', gun: 'Pazar', ikon: '🎮', bonus: 'Mini oyun ödülleri 15 dakikada bir yenilenir', gorev: ['mini', 'balik', 'sef'] },
  { id: 'insaat', ad: 'İnşaat Günü', gun: 'Pazartesi', ikon: '🔨', bonus: 'Bütün inşaatlar %15 kısa', gorev: ['build', 'tas', 'odun', 'kral'] },
  { id: 'kahraman', ad: 'Kahraman Günü', gun: 'Salı', ikon: '🦸', bonus: 'Sandıktan yarısı kadar fazla parça', gorev: ['gacha', 'kule', 'kill'] },
  { id: 'pazar', ad: 'Ticaret Günü', gun: 'Çarşamba', ikon: '🪙', bonus: 'Bütün satışlar %15 kârlı', gorev: ['cart', 'siparis', 'takas'] },
  { id: 'savas', ad: 'Savaş Günü', gun: 'Perşembe', ikon: '⚔', bonus: 'Askerlerin canı ve vuruşu %10 fazla', gorev: ['raid', 'sefer', 'kill', 'kule'] },
  { id: 'hasat', ad: 'Hasat Günü', gun: 'Cuma', ikon: '🌾', bonus: 'Odun, taş, demir, balık ve süt %15 hızlı', gorev: ['hasat', 'balik', 'odun', 'tas'] },
  { id: 'mutfak', ad: 'Mutfak Günü', gun: 'Cumartesi', ikon: '🍞', bonus: 'Fırın, süthane ve atölyeler %25 hızlı', gorev: ['islenmis', 'siparis', 'sef'] },
];
export const KISA_GUN = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const TECH = { pazar: { ticaret: .15 }, savas: { saldiri: .1, zirh: .1 }, hasat: { orman: .15, maden: .15, tarim: .15 } };
export const DAMGA = 5;
export const HaftaEko = {
  gunAcik() { return this.w.castle >= 4; },
  gunTema(now = Date.now()) { return this.gunAcik() ? GUNLER[new Date(now).getDay()] : null; },
  gunMu(id, now = Date.now()) { return this.gunTema(now)?.id === id; },
  gunTech(id) { const t = this.gunTema(); return t ? TECH[t.id]?.[id] || 0 : 0; },
  get damga() { const h = this.weekKey(Date.now()); if (this.w.damga?.h !== h) this.w.damga = { h, L: [], al: 0 }; return this.w.damga; },
  damgaVur(now = Date.now()) { const D = this.damga, g = new Date(now).getDay(); if (!this.gunAcik() || D.L.includes(g)) return false; D.L.push(g); return true; },
  damgaOdul() { const c = this.w.castle; return { konserve: 1500 * c, anahtar: 4, parca: 12, h60: 4, ...(c >= 10 ? { kristal: 20 + 2 * c } : {}) }; },
  damgaHazir() { return this.gunAcik() && this.damga.L.length >= DAMGA && !this.damga.al; },
  damgaAl() { if (!this.damgaHazir()) return null; this.damga.al = 1; return this.give(this.damgaOdul()); },
};
