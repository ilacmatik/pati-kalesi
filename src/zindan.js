// v181: Zindan: on odalık macera. Her odadan sonra üç güçten birini seçersin; 5. ve 10. odada reis bekler. Savaşı zindanOyun.js oynatır; odalar, güçler ve ödüller burada.
// Kayıt: w.zin = { sv: seviye, rk: en iyi oda, gun, n: bugün girilen, oda: toplam geçilen, r: sürmekte olan macera }
export const ZIN_KALE = 10, ZIN_ODA = 10, ZIN_HAK = 2;
export const GUC = {
  yumruk: { ad: 'Demir Pati', yazi: 'Vuruşun %25 artar', n: 4 }, alev: { ad: 'Alev Kılıcı', yazi: 'Vurduğun düşman 3 saniye yanar', n: 3 }, buz: { ad: 'Buz Oku', yazi: 'Vuruşların yavaşlatır, bazen dondurur', n: 2 }, can: { ad: 'Büyük Kalp', yazi: 'Canın 30 artar, hemen dolar', n: 3 },
  hancer: { ad: 'Keskin Hançer', yazi: '%15 ihtimalle iki kat vurursun', n: 3 }, hiz: { ad: 'Kanatlı Çizme', yazi: 'Vuruşun %18, koşun %8 hızlanır', n: 3 }, kalkan: { ad: 'Dikenli Kalkan', yazi: 'Hasarın %15’i silinir, birazı geri döner', n: 3 }, sans: { ad: 'Dört Yapraklı Yonca', yazi: '%10 ihtimalle vuruştan kaçarsın', n: 3 },
  simsek: { ad: 'Şimşek Şişesi', yazi: 'Her 4. vuruşta şimşek üç düşmana sıçrar', n: 2 }, zehir: { ad: 'Zehir Şişesi', yazi: 'Vurduğun düşman zehirlenir, zehir üst üste biner', n: 2 }, zaman: { ad: 'Kum Saati', yazi: 'Düşmanlar her dalgaya 2 saniye donuk başlar', n: 2 }, yumurta: { ad: 'Ejder Yumurtası', yazi: 'Yavru ejder yanında uçar, ateş atar', n: 3 },
  boru: { ad: 'Savaş Borusu', yazi: 'Üçüncü vuruşun çevrendeki herkesi savurur', n: 2 }, tuy: { ad: 'Anka Tüyü', yazi: 'Bir kez %50 canla geri dönersin', n: 1 }, miknatis: { ad: 'Altın Mıknatısı', yazi: 'Oda ganimeti %40 artar', n: 2 }, kure: { ad: 'Kâhin Küresi', yazi: 'Her odada güçleri bir kez yenile', n: 1 },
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
// v182: odanın düşman dalgaları: [[{ k, can, vur, reis }], ...]. Tohum aynıysa oda hep aynı kurulur
const TUR = { kilicli: [1, 1, 1], mizrakci: [1, 1.1, 1], sapanci: [.75, .9, 2], kopek: [1, 1.1, 2], yarasa: [.7, .8, 3], rakun: [1.1, 1, 3], tilki: [.95, 1.1, 4], davulcu: [1.2, .7, 4], kostebek: [1.3, 1.3, 5], kirpi: [1.5, 1, 6], kuzgun: [.85, 1.1, 6], buldok: [2.2, 1.6, 7] };
export function zinDalga(sv, oda, tohum = 0) {
  let x = (sv * 9301 + oda * 49297 + tohum * 233 + 17) % 233280; const r = () => ((x = (x * 9301 + 49297) % 233280) / 233280), D = zinDusman(sv, oda, tohum), k = Math.pow(1.095, sv - 1) * (1 + .13 * (oda - 1)) * (sv === 1 ? .82 : sv === 2 ? .9 : 1), yap = (t) => ({ k: t, can: Math.round(38 * k * TUR[t][0]), vur: Math.round(9 * k * TUR[t][1] * 10) / 10 });
  if (D.reis) return [[{ k: D.id, ad: D.ad, reis: 1, can: Math.round((oda === 5 ? 560 : 900) * k), vur: Math.round(15 * k * 10) / 10 }]];
  const L = Object.keys(TUR).filter((t) => TUR[t][2] <= oda), nd = oda < 2 ? 1 : oda < 8 ? 2 : 3, o = []; for (let d = 0; d < nd; d++) { const n = Math.min(6, 3 + Math.floor(oda * .35) + (d && r() < .5 ? 1 : 0)), W = []; for (let i = 0; i < n; i++) W.push(yap(L[Math.floor(Math.pow(r(), .75) * L.length)])); o.push(W); } return o;
}
export const zinOdaOdul = (sv, oda, c, mik = 0) => { const k = (1 + .12 * (sv - 1)) * (1 + .4 * mik); return { konserve: Math.round(120 * c * (1 + .15 * oda) * k / 10) * 10, ...(oda === 5 ? { anahtar: 1, h60: 1, kristal: Math.round(8 * k) } : oda === ZIN_ODA ? { anahtar: 2, h60: c >= 20 ? 3 : 2, parca: Math.round(6 + Math.min(14, sv)), kristal: Math.round(15 * k), kart: 1 } : oda % 3 === 0 ? { parca: 2 } : {}) }; };
// v193: kralın bir saniyede verebileceği hasarın kat sayısı: seçilen güçler reisin canını da belirler
export const zinGuc = (r) => (1 + .25 * say(r, 'yumruk')) * (1 + .15 * say(r, 'hancer')) * (1 + .18 * say(r, 'hiz')) * (1 + .1 * say(r, 'alev') + .1 * say(r, 'simsek') + .15 * say(r, 'yumurta') + .08 * say(r, 'boru') + .35 * say(r, 'zehir'));
export const ZIN_Z = [.5, 1.5];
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
  // v193: odanın düşmanları oynayana göre ayarlanır. Oranlar kralın kendi canı ve vuruşundan çıkar; zor: yenildikçe yumuşar, rahat yendikçe sertleşir
  get zinZor() { return kis(+this.zin.zor || 1, ZIN_Z[0], ZIN_Z[1]); },
  zinKur(rr = this.zin.r) {
    const sv = this.zin.sv, D = zinDalga(sv, rr.oda, rr.to), z = this.zinZor, art = 1 + Math.min(.12, .012 * (sv - 1)), es = .85 * art / (Math.pow(1.095, sv - 1) * (sv === 1 ? .82 : sv === 2 ? .9 : 1)), c = rr.tc, tc = zinCan(rr), son = rr.oda === ZIN_ODA;
    for (const q of D.flat()) if (q.reis) { q.can = Math.round(3 * rr.vur * zinGuc(rr) * (son ? 32 : 20) * art * (.45 + .55 * z)); q.vur = Math.round(tc * (son ? .145 : .125) * art * z * 10) / 10; } else { q.can = Math.max(8, Math.round(q.can * es * rr.vur / 11 * (.5 + .5 * z))); q.vur = Math.round(Math.min(q.vur * es * c / 110 * z, tc * .15) * 10) / 10; }
    return D;
  },
  // reis odasında bir kez: kral yere düşmez, canının yarısıyla kalkar
  zinPes() { const r = this.zin.r; if (!r || r.pes || !zinReis(r.oda)) return 0; r.pes = 1; return Math.round(zinCan(r) * .5); },
  // oda temizlendi: ganimet kayda işlenir, sıradaki oda ve üç güç hazırlanır
  zinOdaBitir(can, rnd = Math.random) {
    const Z = this.zin, r = Z.r; if (!r || r.s) return null; const sv = Z.sv, oda = r.oda, tc = zinCan(r); r.can = kis(Math.round(can), 1, tc);
    const R = zinOdaOdul(sv, oda, Math.max(1, this.w.castle), say(r, 'miknatis')); this.give(R); for (const [k, v] of Object.entries(R)) r.od[k] = (r.od[k] || 0) + v;
    this.runDus(zinReis(oda) ? 'reis' : 'oda'); Z.oda++; Z.rk = Math.max(Z.rk, (sv - 1) * ZIN_ODA + oda); this.gainXp(this.xpPay(zinReis(oda) ? .03 : .01, 8 + oda * 2));
    if (oda >= ZIN_ODA) { const o = can / tc; Z.zor = kis(this.zinZor * (r.pes ? .97 : o > .6 ? 1.12 : o > .3 ? 1.05 : 1), ...ZIN_Z); Z.r = null; Z.sv++; return { oda, sv, zafer: 1, od: r.od, R }; }
    r.can = Math.min(tc, r.can + Math.round(tc * .12)); r.oda++; if (zinReis(r.oda)) { r.can = tc; r.pes = 0; } /* reis kapısında can dolar */ r.s = this.zinUc(rnd); return { oda, sv, od: r.od, R };
  },
  zinOldu() { const Z = this.zin, r = Z.r; if (!r) return null; Z.r = null; if (r.oda > 1) Z.zor = kis(this.zinZor * .85, ...ZIN_Z); return { oda: r.oda, sv: Z.sv, od: r.od }; },
};
const kis = (v, a, b) => Math.max(a, Math.min(b, v));
