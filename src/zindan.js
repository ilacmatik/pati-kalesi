// v181: Zindan: on odalık macera. Her odadan sonra üç güçten birini seçersin; 5. ve 10. odada reis bekler. Savaş burada hesaplanır, zindanSayfa.js oynatır.
// Kayıt: w.zin = { sv: seviye, rk: en iyi oda, gun, n: bugün girilen, oda: toplam geçilen, r: sürmekte olan macera }
export const ZIN_KALE = 10, ZIN_ODA = 10, ZIN_HAK = 2;
export const GUC = {
  yumruk: { ad: 'Demir Pati', yazi: 'Vuruşun %25 artar', n: 4 }, alev: { ad: 'Alev Kılıcı', yazi: 'Düşman 3 saniye yanar', n: 3 }, buz: { ad: 'Buz Oku', yazi: 'Düşman %18 yavaş vurur', n: 2 }, can: { ad: 'Büyük Kalp', yazi: 'Canın 30 artar, hemen dolar', n: 3 },
  hancer: { ad: 'Keskin Hançer', yazi: '%15 ihtimalle iki kat vurursun', n: 3 }, hiz: { ad: 'Kanatlı Çizme', yazi: '%18 daha hızlı vurursun', n: 3 }, kalkan: { ad: 'Dikenli Kalkan', yazi: 'Hasarın %15’i silinir, birazı geri döner', n: 3 }, sans: { ad: 'Dört Yapraklı Yonca', yazi: '%10 ihtimalle vuruştan kaçarsın', n: 3 },
  simsek: { ad: 'Şimşek Şişesi', yazi: 'Her 4. vuruşun üç kat', n: 2 }, zehir: { ad: 'Zehir Şişesi', yazi: 'Düşman her saniye canının %1,5’ini yitirir', n: 2 }, zaman: { ad: 'Kum Saati', yazi: 'Düşman 2 saniye donuk başlar', n: 2 }, yumurta: { ad: 'Ejder Yumurtası', yazi: 'Yavru ejder yanında dövüşür', n: 3 },
  boru: { ad: 'Savaş Borusu', yazi: 'İlk üç vuruşun iki kat', n: 2 }, tuy: { ad: 'Anka Tüyü', yazi: 'Bir kez %50 canla geri dönersin', n: 1 }, miknatis: { ad: 'Altın Mıknatısı', yazi: 'Oda ganimeti %40 artar', n: 2 }, kure: { ad: 'Kâhin Küresi', yazi: 'Her odada güçleri bir kez yenile', n: 1 },
};
const DUS = ['kilicli', 'mizrakci', 'sapanci', 'davulcu', 'kopek', 'tilki', 'rakun', 'kirpi', 'yarasa', 'kostebek', 'kuzgun', 'buldok'], REIS = [['kaptan', 'Fare Kaptan'], ['ayi', 'Ayı Reis'], ['kralbuldok', 'Kral Buldok'], ['kurtkral', 'Kurt Kral'], ['ejder', 'Kara Ejder']];
const AD = { kilicli: 'Kılıçlı Fare', mizrakci: 'Mızrakçı Fare', sapanci: 'Sapancı Fare', davulcu: 'Davulcu Fare', kopek: 'Sokak Köpeği', tilki: 'Kurnaz Tilki', rakun: 'Rakun Hırsız', kirpi: 'Kirpi', yarasa: 'Vampir Yarasa', kostebek: 'Köstebek', kuzgun: 'Kuzgun', buldok: 'Buldok' };
export const zinReis = (oda) => oda === 5 || oda === ZIN_ODA, zinKamp = (oda) => oda === 4 || oda === 8;
// oda düşmanı: seviye ve oda büyüdükçe güçlenir
export function zinDusman(sv, oda, tohum = 0) {
  const reis = zinReis(oda), k = Math.pow(1.095, sv - 1) * (1 + .15 * (oda - 1)), R = REIS[(sv - 1 + (oda === ZIN_ODA ? 1 : 0)) % REIS.length], d = DUS[(tohum + oda * 5 + sv * 3) % DUS.length];
  return { id: reis ? R[0] : d, ad: reis ? R[1] : AD[d], reis, can: Math.round((reis ? 108 : 46) * k), vur: Math.round((reis ? 8 : 5.4) * k * 10) / 10, ara: reis ? 1.15 : 1 };
}
const say = (r, g) => (r.g || []).filter((x) => x === g).length;
export const zinCan = (r) => r.tc + 30 * say(r, 'can');
// bütün savaşı baştan hesaplar: [an, kim, tür, hasar, kalan can] olayları; oynatma ekranda
export function zinSavas(r, D, rnd = Math.random) {
  const n = (g) => say(r, g), O = [], tc = zinCan(r); let ben = Math.min(tc, r.can), dus = D.can, t = 0, tuy = n('tuy') && !r.tuy;
  const ara = .8 / (1 + .18 * n('hiz')), dAra = D.ara * (1 + .18 * n('buz')), vur = r.vur * (1 + .25 * n('yumruk')), kacin = 1 - Math.pow(.9, n('sans')), zirh = Math.pow(.85, n('kalkan')), krit = .15 * n('hancer');
  let bT = .4, dT = .7 + 2 * n('zaman'), yT = 1, eT = .9, k = 0, yan = 0; const ol = (kim, tur, h) => O.push([Math.round(t * 100) / 100, kim, tur, Math.round(h), Math.max(0, Math.round(kim === 'ben' ? ben : dus))]);
  while (ben > 0 && dus > 0 && t < 60) {
    t = Math.min(bT, dT, yT, n('yumurta') ? eT : 1e9);
    if (t === bT) { bT += ara; k++; let h = vur * (.9 + rnd() * .2), tur = 'vur'; if (k <= 3 * n('boru')) { h *= 2; tur = 'krit'; } if (n('simsek') && k % (n('simsek') > 1 ? 3 : 4) === 0) { h *= 3; tur = 'simsek'; } else if (rnd() < krit) { h *= 2; tur = 'krit'; } if (n('alev')) yan = 3; dus -= h; ol('dus', tur, h); }
    else if (t === dT) { dT += dAra; if (rnd() < kacin) { ol('ben', 'kacti', 0); continue; } const h = D.vur * (.88 + rnd() * .24) * zirh; ben -= h; ol('ben', 'vur', h); if (n('kalkan')) { const g = h * .25 * n('kalkan'); dus -= g; ol('dus', 'diken', g); } if (ben <= 0 && tuy) { tuy = false; r.tuy = 1; ben = tc * .5; ol('ben', 'tuy', 0); } }
    else if (t === yT) { yT += 1; let h = 0; if (yan > 0) { yan--; h += vur * .16 * n('alev'); } h += D.can * .015 * n('zehir'); if (h) { dus -= h; ol('dus', n('zehir') && !n('alev') ? 'zehir' : 'yan', h); } }
    else { eT += 1.2; const h = r.vur * .4 * n('yumurta'); dus -= h; ol('dus', 'ejder', h); }
  }
  return { O, sure: t, kazandi: dus <= 0 && ben > 0, can: Math.max(0, Math.round(ben)) };
}
export const zinOdaOdul = (sv, oda, c, mik = 0) => { const k = (1 + .12 * (sv - 1)) * (1 + .4 * mik); return { konserve: Math.round(120 * c * (1 + .15 * oda) * k / 10) * 10, ...(oda === 5 ? { anahtar: 1, h60: 1, kristal: Math.round(8 * k) } : oda === ZIN_ODA ? { anahtar: 2, h60: c >= 20 ? 3 : 2, parca: Math.round(6 + Math.min(14, sv)), kristal: Math.round(15 * k), kart: 1 } : oda % 3 === 0 ? { parca: 2 } : {}) }; };
const gun = (t) => Math.floor((t + 3 * 3600e3) / 864e5);
export const ZindanEko = {
  get zin() { const Z = (this.w.zin ??= {}); Z.sv ??= 1; Z.rk ??= 0; Z.oda ??= 0; Z.n ??= 0; return Z; },
  zinAcik() { return (this.w.castle || 1) >= ZIN_KALE; },
  zinHak(now = Date.now()) { const Z = this.zin; return ZIN_HAK + (this.kuralMi?.('macera', now) ? 1 : 0) - (Z.gun === gun(now) ? Z.n : 0); },
  // kahraman yıldızları ve geçilen zindanlar kralı güçlendirir
  zinTemel() { const y = Object.values(this.w.stars || {}).reduce((a, b) => a + (+b || 0), 0), k = 1 + Math.min(.3, y * .005) + .11 * (this.zin.sv - 1); return { can: Math.round(110 * k), vur: Math.round(110 * k) / 10 }; },
  zinGir(now = Date.now(), rnd = Math.random) {
    const Z = this.zin; if (!this.zinAcik()) return { ok: false, why: `${ZIN_KALE}. kalede açılır` }; if (Z.r) return { ok: true, devam: 1 }; if (this.zinHak(now) < 1) return { ok: false, why: 'Bugünkü hakkın bitti, yarın yine gel' };
    if (Z.gun !== gun(now)) { Z.gun = gun(now); Z.n = 0; } Z.n++; const T = this.zinTemel(); Z.r = { oda: 1, tc: T.can, can: T.can, vur: T.vur, g: [], s: null, y: 0, to: Math.floor(rnd() * 12), od: {} }; Z.r.s = this.zinUc(rnd); return { ok: true };
  },
  zinUc(rnd = Math.random) { const r = this.zin.r, L = Object.keys(GUC).filter((g) => say(r, g) < GUC[g].n && !(g === 'kure' && r.oda > 6)), o = []; while (o.length < 3 && L.length) o.push(L.splice(Math.floor(rnd() * L.length), 1)[0]); return o; },
  zinSec(i) { const r = this.zin.r; if (!r?.s) return { ok: false }; if (r.s[i] === undefined) return { ok: false }; const g = r.s[i]; r.g.push(g); if (g === 'can') r.can = zinCan(r); r.s = null; r.y = 0; return { ok: true, g }; },
  zinYenile(rnd) { const r = this.zin.r; if (!r?.s || r.y || !say(r, 'kure')) return false; r.y = 1; r.s = this.zinUc(rnd); return true; },
  zinDinlen() { const r = this.zin.r; if (!r?.s || !zinKamp(r.oda)) return false; r.can = Math.min(zinCan(r), r.can + Math.round(zinCan(r) * .5)); r.s = null; return true; },
  // sıradaki odanın savaşı: sonuç hemen kayda işlenir, ekran sonra oynatır (kapatıp açmak sonucu değiştirmez)
  zinVur(rnd = Math.random) {
    const Z = this.zin, r = Z.r; if (!r || r.s) return null; const D = zinDusman(Z.sv, r.oda, r.to), sv = Z.sv, oda = r.oda, S = zinSavas(r, D, rnd), can0 = r.can; r.can = S.can;
    if (!S.kazandi) { Z.r = null; return { ...S, D, oda, sv, can0, tc: zinCan(r), bitti: 1, od: r.od }; }
    const R = zinOdaOdul(sv, oda, Math.max(1, this.w.castle), say(r, 'miknatis')), kart = R.kart || 0; delete R.kart; const got = this.give(R); if (kart) { this.kartVer?.(kart); got.kart = kart; } for (const [k, v] of Object.entries({ ...R, ...(kart ? { kart } : {}) })) r.od[k] = (r.od[k] || 0) + v;
    Z.oda++; Z.rk = Math.max(Z.rk, (sv - 1) * ZIN_ODA + oda); this.gainXp(this.xpPay(zinReis(oda) ? .03 : .01, 8 + oda * 2));
    if (oda >= ZIN_ODA) { Z.r = null; Z.sv++; return { ...S, D, oda, sv, can0, tc: zinCan(r), bitti: 1, zafer: 1, od: r.od, R }; }
    r.can = Math.min(zinCan(r), r.can + Math.round(zinCan(r) * .12)); r.oda++; r.s = this.zinUc(rnd); return { ...S, D, oda, sv, can0, tc: zinCan(r), od: r.od, R };
  },
};
