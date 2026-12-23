// Pati Kalesi — sezon kartı (aylık ödül yolu), hikâye bölümleri (Kral Tekir'in Yolculuğu), kale süsleri.
// Economy'ye karışır.

// ---------------- Sezon kartı: her ay 30 basamak; deneyim kazandıkça sezon puanı dolar ----------------
// v143: 30. basamaktan sonra kart bitmez: 31–60 arası Usta yolu, basamaklar uzar (ilk 30 aynı, kayıtlı ilerleme bozulmaz)
export const SEZON = { basamak: 60, usta: 30, puan: (i) => (i < 30 ? 150 + i * 8 : 420 + (i - 30) * 24) };
export const sezonKey = (t = Date.now()) => { const d = new Date(t + 3 * 3600e3); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`; };
export function sezonOdul(i, c) {
  if (i === 29) return { kostum: 'sampiyon', anahtar: 3, kristal: 30 };
  if (i === 14) return { sus: 'sampiyon', anahtar: 1 };
  if (i === 59) return { anahtar: 8, kristal: 100, parca: 30, konserve: 3000 * c };
  if (i >= 30) return (i + 1) % 5 === 0 ? { anahtar: 2, parca: 6, konserve: 600 * c } : [{ konserve: 350 * c }, { parca: 4 }, { h60: 1 }, { kristal: 12 + (i - 30) }][i % 4];
  if ((i + 1) % 5 === 0) return { anahtar: 1, konserve: 300 * c };
  return [{ konserve: 150 * c }, { parca: 2 }, { h5: 2 }, { kristal: 5 + i }][i % 4];
}

// ---------------- Hikâye: 20 bölüm ----------------
export const HIKAYE = [
  ['Kayıp yumak', 'Kral Tekir\'in en sevdiği yumak kayboldu! İzler köy dışındaki fare inine çıkıyor.', '🧶'],
  ['Fare ini', 'İnin içinde bir sürü fare, çalıntı kılçıkları saklıyor. Hepsini geri al!', '🐭'],
  ['Sokak köpekleri', 'Yolda havlayan bir sürü köpek. Kalkanlılar önde, kılıçlılar arkada!', '🐶'],
  ['Kuzgun tepesi', 'Tepedeki kuzgunlar yumağı gördüklerini söylüyor ama önce savaşmak istiyorlar.', '🐦'],
  ['Tilki hanı', 'Kurnaz tilkiler yumak haritasını satıyor; fiyatı bir düello!', '🦊'],
  ['Köstebek tünelleri', 'Harita yer altını gösteriyor. Kazmacılar olmadan bu tünellerden çıkılmaz.', '⛏'],
  ['Buldok kalesi', 'Yumak Kral Buldok\'un hazinesinde! Kapıları zırhlı muhafızlar bekliyor.', '🐕'],
  ['Kaçış', 'Buldok yumağı alıp nehre kaçtı. Peşine düş!', '🌊'],
  ['Kirpi ormanı', 'Dikenli kirpiler yolu kesti. Kılıçlılar dikenlerden korkmaz!', '🦔'],
  ['Kartal yuvası', 'Yumağı bir kartal kaptı! Avcılar ok yaysın.', '🦅'],
  ['Davul sesleri', 'Davulcu fareler bütün çeteleri topluyor. Önce davulu sustur!', '🥁'],
  ['Kaplumbağa geçidi', 'Kabuklu bir ordu köprüyü tutuyor. Mızraklılar kabuğu deler.', '🐢'],
  ['Ayı mağarası', 'Mağaradaki dev ayı yumağın ipini çözüyor. Hepiniz birlikte!', '🐻'],
  ['Yarasa gecesi', 'Gece çöktü, yarasalar her yerde. Fenerler yansın!', '🦇'],
  ['Kuşatma', 'Fareler yumağı almak için koçbaşıyla kaleye geliyor. Kapıyı tut!', '🪵'],
  ['Kurt Kral', 'Yumağın son parçası Kurt Kral\'ın tacında. Topçular hazır!', '🐺'],
  ['Kar dağları', 'Kurt Kral kaçtı; kar dağlarında iz sürüyoruz.', '🏔'],
  ['Kristal mağarası', 'Parlayan mağarada yumağın ışığı görünüyor.', '💎'],
  ['Ejderin ini', 'Yumak bir ejderin yuvasında! Bu en büyük savaş.', '🐉'],
  ['Eve dönüş', 'Yumak kurtarıldı! Ama ejder peşinde… Son bir savaş, sonra şölen!', '👑'],
];
export const hikayeGuc = (i) => Math.round(120 * Math.pow(1.35, i));
export const hikayeOdul = (i, c) => ({ konserve: 250 * (i + 1) * Math.max(1, Math.min(c, 12)), parca: 2 + Math.floor(i / 2), ...((i + 1) % 5 === 0 ? { anahtar: 1 } : {}) });

// ---------------- Kale süsleri ----------------
export const SUS = {
  cicek: { ad: 'Çiçek tarhı', ikon: '🌷', bonus: { uretim: .01 }, yazi: 'Üretim +%1', cost: (c) => ({ konserve: 400 * c, odun: 60 * c }) },
  bank: { ad: 'Oturak', ikon: '🪑', bonus: { moral: 1 }, yazi: 'Moral +1', cost: (c) => ({ konserve: 250 * c, odun: 80 * c }) },
  fener: { ad: 'Fener', ikon: '🏮', bonus: { ordu: .01 }, yazi: 'Ordu +%1', cost: (c) => ({ konserve: 500 * c, demir: 10 * c }) },
  cesme: { ad: 'Çeşme', ikon: '⛲', bonus: { moral: 3 }, yazi: 'Moral +3', cost: (c) => ({ konserve: 900 * c, tas: 150 * c }) },
  havuz: { ad: 'Süs havuzu', ikon: '🐟', bonus: { moral: 2, uretim: .01 }, yazi: 'Moral +2, üretim +%1', cost: (c) => ({ konserve: 1200 * c, tas: 200 * c }) },
  bayrak: { ad: 'Kraliyet bayrağı', ikon: '🚩', bonus: { ordu: .02 }, yazi: 'Ordu +%2', cost: (c) => ({ konserve: 1000 * c, kristal: 5 }) },
  heykel: { ad: 'Kral heykeli', ikon: '🗿', bonus: { ordu: .02, uretim: .01 }, yazi: 'Ordu +%2, üretim +%1', cost: (c) => ({ konserve: 2000 * c, tas: 300 * c, kristal: 10 }) },
  sampiyon: { ad: 'Şampiyon anıtı', ikon: '🏆', bonus: { ordu: .03, uretim: .03, moral: 3 }, yazi: 'Sezon ödülü: ordu ve üretim +%3, moral +3', ozel: true },
};
export const SUS_YER = [[-4.5, -2.5], [-6, 1], [-7.5, 3.5], [-3, 8.5], [4.5, 8], [9, 8.5], [12.5, 8], [-6.5, 12.5], [-6, 15], [-9.5, 15.5]];
// v112: Büyük Kale'de süsler kale meydanında, kalenin çevresinde düzgün bir halka (yollar boş kalır)
const SUS_BUYUK = (() => { const K = { x: 1.8, z: -5.4 }, L = []; for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) for (const a of [28, 62]) { const t = a * Math.PI / 180; L.push([+(K.x + sx * Math.cos(t) * 5).toFixed(2), +(K.z + sz * Math.sin(t) * 5).toFixed(2)]); } L.push([K.x - 2.6, K.z + 7.8], [K.x + 2.6, K.z + 7.8]); return L; })();
export const susYer = (i, castle) => (castle >= 4 ? SUS_BUYUK : SUS_YER)[i];
const TAVAN = { uretim: .05, ordu: .05, moral: 10 };

export const Sezon = {
  // ---------- sezon ----------
  get sezon() { const k = sezonKey(), S = (this.w.sezon ??= { k, puan: 0, al: -1 }); if (S.k !== k) Object.assign(S, { k, puan: 0, al: -1 }); return S; },
  sezonBasamak() { const S = this.sezon; let p = S.puan, i = 0; while (i < SEZON.basamak && p >= SEZON.puan(i)) { p -= SEZON.puan(i); i++; } return { i, kalan: p, gerek: i < SEZON.basamak ? SEZON.puan(i) : 0 }; },
  sezonHazir() { return this.sezonBasamak().i - 1 - this.sezon.al; },
  sezonPuan(n) { if (n > 0) this.sezon.puan = Math.round((this.sezon.puan + n) * 10) / 10; },
  sezonAl(i) {
    const S = this.sezon; if (i !== S.al + 1 || i >= this.sezonBasamak().i) return { ok: false };
    const r = sezonOdul(i, Math.max(1, this.w.castle)), got = {};
    for (const [k, v] of Object.entries(r)) {
      if (k === 'kostum') { (this.w.ozelKostum ??= {})[v] = 1; got.kostum = v; }
      else if (k === 'sus') { (this.w.susEnv ??= {})[v] = (this.w.susEnv[v] || 0) + 1; got.sus = v; }
      else Object.assign(got, this.give({ [k]: v }));
    }
    S.al = i; return { ok: true, got };
  },
  // ---------- hikâye ----------
  get hikaye() { return (this.w.hikaye ??= { yildiz: [] }); },
  hikayeSavas(i, now) {
    const H = this.hikaye, acik = H.yildiz.length; if (i > acik) return { ok: false, why: 'Önce önceki bölüm' };
    if (H.bekle && now < H.bekle) return { ok: false, why: 'Ordu dinleniyor' };
    const c = Math.max(1, this.w.castle), maliyet = { konserve: 40 * c }; if (!this.canAfford(maliyet)) return { ok: false, why: 'Konserve yetmiyor' };
    const guc = this.towerMyPower(false); if (!guc) return { ok: false, why: 'Orduda asker yok' };
    this.pay(maliyet);
    const oran = guc * (.9 + Math.random() * .2) / hikayeGuc(i), kazandi = oran >= 1, yildiz = kazandi ? (oran >= 1.9 ? 3 : oran >= 1.4 ? 2 : 1) : 0;
    // kayıp: güç oranına göre ordunun bir kısmı yaralanır
    const frac = Math.max(.02, Math.min(.35, .22 / Math.max(.6, oran))); let yarali = 0;
    for (const [k, n] of Object.entries(this.army)) { const l = Math.floor(n * frac); for (let j = 0; j < l; j++) { const r = this.hurtUnit(k); if (r === 'yarali') yarali++; } }
    let got = null, ilk = false;
    if (kazandi) { ilk = i === acik; const once = H.yildiz[i] || 0; H.yildiz[i] = Math.max(once, yildiz); got = {}; if (ilk) { this.give(hikayeOdul(i, c)); Object.assign(got, hikayeOdul(i, c)); } if (yildiz === 3 && once < 3) { this.give({ kristal: 5 + i * 2 }); got.kristal = 5 + i * 2; } if (!Object.keys(got).length) got = null; this.gainXp(30 + i * 8); }
    else H.bekle = now + 10 * 60e3;
    this.w.stats.hikaye = (this.w.stats.hikaye || 0) + (kazandi ? 1 : 0);
    return { ok: true, kazandi, yildiz, oran, yarali, got, ilk };
  },
  // ---------- süsler ----------
  get sus() { return (this.w.sus ??= {}); },
  susKoy(yer, tur) {
    const D = SUS[tur]; if (!D) return { ok: false };
    if (D.ozel) { const env = this.w.susEnv || {}; if (!env[tur]) return { ok: false, why: 'Bu süs sezon ödülüdür' }; env[tur]--; }
    else { const c = D.cost(Math.max(1, this.w.castle)); if (!this.canAfford(c)) return { ok: false, why: 'Kaynak yetmiyor' }; this.pay(c); }
    const eski = this.sus[yer]; if (eski && SUS[eski]?.ozel) (this.w.susEnv ??= {})[eski] = (this.w.susEnv[eski] || 0) + 1;
    this.sus[yer] = tur; return { ok: true };
  },
  susKaldir(yer) { const eski = this.sus[yer]; if (!eski) return; if (SUS[eski]?.ozel) (this.w.susEnv ??= {})[eski] = (this.w.susEnv[eski] || 0) + 1; delete this.sus[yer]; },
  susBonus(tur) { let v = 0; for (const t of Object.values(this.sus)) v += SUS[t]?.bonus?.[tur] || 0; return Math.min(TAVAN[tur], v); },
};
