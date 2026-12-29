// v181: Efsane Yolu: 250. seviyeden 1000. seviyeye, her 25 seviyede bir ödül. Üç boyutlu parçalar dost.js'te, sayfa efsaneSayfa.js'te.
// Kayıt: w.eyol = { al: [alınan basamaklar], dost: yanında gezen dost ('' ise yok) }
export const EY = { ilk: 250, ara: 25, son: 1000 }, EY_N = (EY.son - EY.ilk) / EY.ara + 1;
export const ARMA_AD = ['Bronz Pati', 'Defneli Bronz', 'Demir Pati', 'Kılıçlı Demir', 'Gümüş Pati', 'Kanatlı Gümüş', 'Safirli Gümüş', 'Taçlı Gümüş', 'Altın Pati', 'Defneli Altın', 'Yakutlu Altın', 'Kanatlı Altın', 'Zümrüt Pati', 'Safir Pati', 'Ametist Pati', 'Elmas Pati'];
export const DOST = { kaplumbaga: { ad: 'Kristal Kaplumbağa', kisa: 'Kaplum\u00adbağa', hiz: .8 }, ayi: { ad: 'Kutup Ayısı', kisa: 'Kutup Ayısı', hiz: .95 }, baykus: { ad: 'Kraliyet Baykuşu', kisa: 'Baykuş', ucar: .75 }, boynuz: { ad: 'Boynuzlu Tay', kisa: 'Boynuzlu Tay', hiz: 1.1 }, ejder: { ad: 'Yavru Ejder', kisa: 'Ejder', ucar: .45 }, anka: { ad: 'Yavru Anka', kisa: 'Anka', ucar: .6 } };
const DOST_YER = { 1: 'kaplumbaga', 5: 'ayi', 9: 'baykus', 15: 'boynuz', 19: 'ejder', 25: 'anka' }, KOS_YER = { 3: 'ejder', 11: 'yildiz', 21: 'anka' };
export const EY_KOSTUM = { ejder: 'Ejder Kral', yildiz: 'Yıldız Kral', anka: 'Anka Kral' };
export const eyLv = (i) => EY.ilk + i * EY.ara;
// basamak i ne verir: arma, dost, kostüm ya da hazine; yanında her zaman malzeme
export function eyOdul(i, c = 1) {
  const k = 1 + i * .06, n = (v) => Math.round(v * k), mal = { konserve: 6000 * c, h60: n(8), parca: n(25), anahtar: n(5), kristal: n(40), kart: 1 };
  if (i % 2 === 0) return { arma: i / 2 + 1, mal, altin: n(10) }; if (DOST_YER[i]) return { dost: DOST_YER[i], mal, altin: n(10) }; if (KOS_YER[i]) return { kostum: KOS_YER[i], mal, altin: n(10) };
  return { hazine: 1, mal: { konserve: 15000 * c, h60: n(20), parca: n(60), anahtar: n(10), kristal: n(120), kart: 3 }, altin: n(30) };
}
// v182'den önce verilen miktarlar: ödülü eskiden almış oyuncuya aradaki fark gönderilir
const eskiOdul = (i, c) => (eyOdul(i).hazine ? { konserve: 5000 * c, anahtar: 5, parca: 20, kristal: 40, altin: 15 } : { konserve: 2000 * c, anahtar: 2, parca: 8, altin: 5 });
export const EfsaneYoluEko = {
  get eyol() { const E = (this.w.eyol ??= { al: [], dost: '' }); E.al ??= []; return E; },
  eyUlas() { const l = this.w.lvl || 1; return l < EY.ilk ? 0 : Math.min(EY_N, Math.floor((l - EY.ilk) / EY.ara) + 1); }, // ulaşılan basamak sayısı
  eyAlindi(i) { return !!this.w.eyol?.al?.includes(i); },
  eyHazir() { let n = 0; for (let i = 0; i < this.eyUlas(); i++) if (!this.eyAlindi(i)) n++; return n; },
  eyAl(i) {
    if (!(Number.isInteger(i) && i >= 0 && i < this.eyUlas())) return { ok: false, why: 'Bu basamağa henüz gelmedin' }; if (this.eyAlindi(i)) return { ok: false, why: 'Bu ödülü aldın' };
    void this.eyol; this.eyFark(); const O = eyOdul(i, Math.max(1, this.w.castle)); this.eyol.al.push(i); const got = this.give(O.mal); this.ocak.al += O.altin; if (O.dost && !this.eyol.dost) this.eyol.dost = O.dost; return { ok: true, O, got };
  },
  eyFark() { // bir kez: eski ödüllerin farkı
    const E = this.w.eyol; if (!E?.al?.length || E.v === 2) { if (E && !E.al?.length) E.v = 2; return null; } E.v = 2; const c = Math.max(1, this.w.castle), T = {}; for (const i of E.al) { const y = eyOdul(i, c), o = eskiOdul(i, c), a = { ...y.mal, altin: y.altin }; for (const k in a) T[k] = (T[k] || 0) + Math.max(0, a[k] - (o[k] || 0)); } this.give(T); return T;
  },
  eyArma() { let k = 0; for (const i of this.w.eyol?.al || []) if (i % 2 === 0) k = Math.max(k, i / 2 + 1); return k; }, // en yüksek arma, 0 ise yok
  eyBonus() { return .01 * (this.w.eyol?.al || []).filter((i) => i % 2 === 0).length; }, // her arma üretim ve orduya %1
  dostVar(id) { const i = Object.keys(DOST_YER).find((k) => DOST_YER[k] === id); return i !== undefined && this.eyAlindi(+i); },
  kostumYol(id) { const i = Object.keys(KOS_YER).find((k) => KOS_YER[k] === id); return i !== undefined && this.eyAlindi(+i); },
  dostSec(id) { if (id && !this.dostVar(id)) return { ok: false, why: 'Bu dostu henüz kazanmadın' }; this.eyol.dost = this.eyol.dost === id ? '' : id; return { ok: true }; },
};
