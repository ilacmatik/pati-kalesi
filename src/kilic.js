// v184: Kral Tekir'in kılıçları. Krallık seviyesi arttıkça yenisi açılır; en iyisi kendiliğinden takılır, isteyen eskisini seçer.
// Her basamak kralın saldırısına yüzde 3 ekler (takılı olan değil, açılmış en iyi kılıç sayılır: görünüş seçimi güç kaybettirmez).
export const KILIC = [[1, 'Tahta Kılıç', 0xcff6ff], [10, 'Demir Kılıç', 0xdfe8f4], [25, 'Çelik Kılıç', 0xe8f4ff], [50, 'Gümüş Pati', 0x9cc4ff], [100, 'Altın Kral', 0xffe27a], [175, 'Zümrüt Yaprak', 0x6affa0], [250, 'Yakut Alev', 0xff7a3a], [325, 'Buz Kristali', 0x9ae8ff], [400, 'Ejder Dişi', 0x7aff9a], [500, 'Yıldız Kılıcı', 0xb8a8ff], [650, 'Anka Kanadı', 0xffa030], [800, 'Efsaneler Kılıcı', 0xfff2b0]];
export const KILIC_PAY = .03, kilicOf = (lvl) => { let n = 0; KILIC.forEach(([l], i) => { if ((lvl || 1) >= l) n = i; }); return n; }, kilicSinir = (n) => Math.max(0, Math.min(KILIC.length - 1, Math.floor(+n) || 0));
export const KilicEko = {
  kilicEn() { return kilicOf(this.w.lvl); },
  kilicNo() { const n = this.kilicEn(), s = this.w.kilicS; return s == null ? n : Math.min(n, kilicSinir(s)); },
  kilicSec(i) { const n = this.kilicEn(); i = +i; if (!KILIC[i]) return { ok: false }; if (i > n) return { ok: false, why: `Krallık seviyesi ${KILIC[i][0]}` }; if (i === n) delete this.w.kilicS; else this.w.kilicS = i; return { ok: true }; }, // en iyisi seçilince sonraki açılanlar da kendiliğinden takılır
};
