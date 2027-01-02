// v173: Akvaryum. Balık al, besle, camı ve suyu temiz tut, yavru büyüt. Tok ve mutlu balık inci biriktirir, inciyle değerli ödül alınır.
// Bakımsız balık ölmez: acıkır, sonra hastalanır; hasta balık inci vermez, ilaçla iyileşir. Economy'ye karışır.
import { AKV_YERLER } from './data.js?v=200';
import { akvYeri } from './yerlesim.js?v=200';
export const AKV_KALE = 6;
const SAAT = 3600e3, GUN = 864e5, ADIM = 20 * 60e3, kis = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), gunu = (now) => Math.floor((now + 3 * SAAT) / GUN);
// yer: kapladığı yer · inci: mutluyken günde · pay: kale bedelinin oranı (konserve) ya da inciF · boy: çizimdeki uzunluk · ham/buyu: saat
export const BALIK_TUR = {
  lepistes: { ad: 'Lepistes', yer: 1, inci: 1, pay: .012, boy: .15, ham: 8, buyu: 12, yavru: 3, huy: 'Kolay yavrular' },
  neon: { ad: 'Neon Tetra', yer: 1, inci: 1, pay: .014, boy: .12, ham: 10, buyu: 12, yavru: 3, suru: 1, huy: 'Dördü bir arada daha çok inci verir' },
  kilic: { ad: 'Kılıçkuyruk', yer: 1, tank: 2, inci: 1.2, pay: .018, boy: .17, ham: 10, buyu: 14, yavru: 3, huy: 'Herkesle iyi geçinir' },
  copcu: { ad: 'Çöpçü Balığı', yer: 1, inci: .7, pay: .02, boy: .15, ham: 14, buyu: 16, yavru: 2, dip: 1, huy: 'Dipte gezer, kiri azaltır' },
  japon: { ad: 'Japon Balığı', yer: 2, tank: 2, inci: 2.4, pay: .04, boy: .2, ham: 16, buyu: 20, yavru: 2, huy: 'Obur ama neşeli' },
  melek: { ad: 'Melek Balığı', yer: 2, tank: 3, inci: 2.8, inciF: 20, boy: .2, ham: 18, buyu: 24, yavru: 2, huy: 'Neon Tetra’yı kovalar' },
  beta: { ad: 'Beta', yer: 2, tank: 4, inci: 3, inciF: 25, boy: .2, ham: 18, buyu: 24, yavru: 2, huy: 'Tek beta ister, Lepistes’e saldırır' },
  diskus: { ad: 'Diskus', yer: 3, tank: 5, inci: 5, inciF: 60, boy: .24, ham: 24, buyu: 30, yavru: 2, kale: 11, nazli: 1, huy: 'Tertemiz ve ılık su ister' },
  arowana: { ad: 'Altın Arowana', yer: 5, tank: 7, inci: 10, inciF: 220, boy: .4, ham: 36, buyu: 48, yavru: 1, kale: 16, huy: 'Efsane. Küçük balıkları kovalar' },
  // v191: Flow çizimi canlılar. tek: hareket karesi yok, 3B gölgelendiricide yüzer · yuk: dipte gövdesi kuma gömülmesin
  aksolotl: { ad: 'Aksolotl', tek: 1, yer: 3, tank: 4, inci: 5, inciF: 70, boy: .27, ham: 26, buyu: 34, yavru: 2, kale: 12, dip: 1, yuk: .1, agir: 1, huy: 'Hep gülümser, dipte ağır ağır gezer' },
  kaplumbaga: { ad: 'Su Kaplumbağası', tek: 1, yer: 4, tank: 5, inci: 7.2, inciF: 130, boy: .27, ham: 32, buyu: 42, yavru: 1, kale: 13, nefes: 1, huy: 'Ara sıra yüzeye çıkıp nefes alır' },
  vatoz: { ad: 'Benekli Vatoz', tek: 1, yer: 4, tank: 6, inci: 7.4, inciF: 150, boy: .36, ham: 32, buyu: 42, yavru: 1, kale: 14, dip: 1, yuk: .13, huy: 'Kumun üstünde süzülür, dibi temizler' },
  // tuzlu su tankı (v184)
  palyaco: { ad: 'Palyaço Balığı', tz: 1, yer: 1, inci: 1.5, inciF: 15, boy: .17, ham: 14, buyu: 18, yavru: 3, huy: 'Anemonu sever, kolay yavrular' },
  cerrah: { ad: 'Mavi Cerrah', tz: 1, yer: 2, inci: 3, inciF: 32, boy: .21, ham: 20, buyu: 26, yavru: 2, huy: 'Durmadan gezer' },
  kelebek: { ad: 'Kelebek Balığı', tz: 1, yer: 2, inci: 3.2, inciF: 38, boy: .2, ham: 20, buyu: 26, yavru: 2, nazli: 1, huy: 'Tertemiz ve ılık su ister' },
  denizati: { ad: 'Denizatı', tz: 1, yer: 2, inci: 3.6, inciF: 50, boy: .125, ham: 22, buyu: 28, yavru: 2, kale: 11, agir: 1, huy: 'Ağır ağır süzülür' },
  balon: { ad: 'Balon Balığı', tz: 1, yer: 3, inci: 5.2, inciF: 80, boy: .23, ham: 26, buyu: 34, yavru: 1, kale: 13, huy: 'Sevimli ama iştahlı' },
  aslan: { ad: 'Aslan Balığı', tz: 1, yer: 4, inci: 8, inciF: 160, boy: .3, ham: 32, buyu: 42, yavru: 1, kale: 15, huy: 'Palyaço balığını kovalar' },
  denizana: { ad: 'Denizanası', tz: 1, tek: 1, yer: 2, inci: 3.5, inciF: 48, boy: .15, ham: 22, buyu: 28, yavru: 2, kale: 10, agir: 1, nabiz: 1, huy: 'Açılıp kapanarak yükselir' },
  ahtapot: { ad: 'Ahtapot', tz: 1, tek: 1, yer: 3, inci: 5.4, inciF: 90, boy: .31, ham: 28, buyu: 36, yavru: 1, kale: 12, huy: 'Meraklı, parmağını takip eder' },
  manta: { ad: 'Manta', tz: 1, tek: 1, yer: 5, inci: 10, inciF: 230, boy: .43, ham: 38, buyu: 50, yavru: 1, kale: 16, huy: 'Efsane. Kanat çırparak süzülür' },
};
// kovalayan → ürken. Ürken balık saklanır, inci vermez
const KOVALA = { melek: ['neon'], beta: ['lepistes', 'beta'], arowana: ['lepistes', 'neon', 'kilic'], aslan: ['palyaco'] };
export const anlasir = (a, b) => !(KOVALA[a]?.includes(b) || KOVALA[b]?.includes(a)) && !((a === 'diskus' && b === 'japon') || (a === 'japon' && b === 'diskus'));
export const RENK = { altin: { ad: 'Altın', f: 'sepia(1) saturate(2.6) hue-rotate(-8deg) brightness(1.12)' }, gece: { ad: 'Gece', f: 'hue-rotate(200deg) saturate(1.5) brightness(.85)' }, gul: { ad: 'Gül', f: 'hue-rotate(310deg) saturate(1.7) brightness(1.08)' } };
export const EKIPMAN = {
  tank: { ad: 'Akvaryum', son: 8, yazi: (l) => `${tankYer(l)} balık yeri` },
  motor: { ad: 'Su motoru', son: 6, yazi: (l) => l < 2 ? 'Suyu süzer' : `Su %${kirAz(l)} geç kirlenir` },
  sepet: { ad: 'Yavru sepeti', son: 5, yazi: (l) => `Nadir renk şansı %${8 + (l - 1) * 3}` },
  isitici: { ad: 'Isıtıcı', son: 5, yazi: (l) => l < 2 ? 'Suyu ılık tutar' : `Yavrular %${(l - 1) * 12} hızlı büyür` },
  isik: { ad: 'Işık', son: 5, yazi: (l) => l < 2 ? 'Akvaryumu aydınlatır' : `İnci +%${(l - 1) * 6}` },
  yemlik: { ad: 'Otomatik yemlik', son: 3, yazi: (l) => l < 1 ? 'Sen yokken acıkanı besler' : `Günde ${l * 8} tutam verir` },
};
// süsler: bir kez alınır, istenince kaldırılıp yeniden konur; her biri inciyi yüzde 1 artırır
export const SUSLER = {
  mercan: { ad: 'Turuncu mercan', b: { inci: 8 } }, yelpaze: { ad: 'Yelpaze mercan', b: { inci: 8 } }, beyin: { ad: 'Beyin mercanı', b: { inci: 8 } }, sunger: { ad: 'Tüp sünger', b: { inci: 10 } }, amfora: { ad: 'Eski amfora', b: { inci: 12 } }, capa: { ad: 'Paslı çapa', b: { inci: 12 } },
  dalgic: { ad: 'Dalgıç başlığı', b: { inci: 18 } }, sandik: { ad: 'Hazine sandığı', b: { inci: 25 } }, heykel: { ad: 'Kedi heykeli', b: { inci: 25 } }, sutun: { ad: 'Batık sütunlar', b: { inci: 30 } }, kemer: { ad: 'Kaya kemeri', b: { inci: 30 } }, gemi: { ad: 'Batık gemi', b: { inci: 60 } },
};
export const INCI_KAT = 1.35, BAKIM_INCI = 3, BAKIM_HEP = 6; // inci verimi ve günlük bakım ödülü
export const TUZ_BEDEL = { inci: 40, konserve: 60000, tas: 6000 }, TUZ_TANK = 4, TUZ_KALE = 9;
// haftanın balığı: herkeste aynı tür, o hafta incisi yarım kat fazla
const TATLI = Object.keys(BALIK_TUR).filter((t) => !BALIK_TUR[t].tz && !BALIK_TUR[t].kale); export const haftaBalik = (now = Date.now()) => TATLI[(Math.floor((now + 3 * SAAT - 4 * GUN) / (7 * GUN)) * 3 + 5) % TATLI.length];
// ---- büyüme mantığı ----
// balık seviyesi: mutlu geçen saat birikir (10, 30, 60 … 450 saat), her seviye inciyi %3 artırır
export const BALIK_SV = 10, svSaat = (l) => 5 * l * (l - 1), svBul = (x) => { let l = 1; while (l < BALIK_SV && x >= svSaat(l + 1)) l++; return l; };
// tür ustalığı: göle salınan balık puan verir; puan ve inciyle yükselir, o türün bütün balıklarına işler
export const USTA_SON = 5, USTA_INCI = [10, 20, 35, 55, 80], ustaPuan = (t, l) => Math.max(1, Math.ceil([3, 6, 10, 15, 22][l] * BALIK_TUR[t].yavru / 3));
// akvaryumun bir sonraki seviyesi için malzemeden başka bir de hedef vardır
export const TANK_HEDEF = [null, ['4 balığın olsun', 4, (A) => A.b.length], ['3 farklı tür tanı', 3, (A) => turSay(A)], ['3 yavru büyüt', 3, (A) => A.dog || 0], ['5 farklı tür tanı', 5, (A) => turSay(A)], ['Bir türde 2. ustalık', 2, (A) => Math.max(0, ...Object.values(A.us || {}).map((u) => u.l))], ['12 yavru büyüt', 12, (A) => A.dog || 0], ['8 farklı tür tanı', 8, (A) => turSay(A)]];
const turSay = (A) => new Set(Object.keys(A.alb).map((k) => k.split(':')[0])).size;
const tankYer = (l) => 8 + 4 * l, kirAz = (l) => (l - 1) * 11;
export const AKV_ODUL = {
  h5: { ad: '6 tane 5 dk hızlandırma', r: { h5: 6 }, inci: 4, gun: 3 }, h60: { ad: '2 saat hızlandırma', r: { h60: 2 }, inci: 8, gun: 3 }, parca: { ad: '12 kahraman parçası', r: { parca: 12 }, inci: 10, gun: 3 },
  anahtar: { ad: '2 Altın Anahtar', r: { anahtar: 2 }, inci: 12, gun: 2 }, altin: { ad: '10 kraliyet altını', altin: 10, inci: 15, gun: 2, kale: 8 }, kristal: { ad: '30 kristal', r: { kristal: 30 }, inci: 9, gun: 2, kale: 10 }, kart: { ad: 'Kart paketi', r: { kart: 1 }, inci: 10, gun: 2 },
};
export const YEM_BEDEL = { bugday: 6, balik: 3 }, YEM_AL = 12, ILAC_BEDEL = { bal: 4, cay: 4 }, CIFT_YEM = 3, TOK_SAAT = 18, HASTA_SAAT = 48;

export const AkvEko = {
  get akv() { return this.w.akv || null; },
  akvAcik() { return this.w.castle >= AKV_KALE; },
  akvBedel() { return { konserve: 4000, odun: 1500, tas: 1200 }; },
  akvKur(now = Date.now()) {
    if (this.akv) return { ok: false }; if (!this.akvAcik()) return { ok: false, why: `${AKV_KALE}. kalede açılır` }; const c = this.akvBedel(); if (!this.canAfford(c)) return { ok: false, why: 'Kaynak yetmiyor' };
    this.pay(c, 'Akvaryum'); const yr = AKV_YERLER.indexOf(akvYeri(this.w)); this.w.akv = { yr, b: [], cam: 30, dip: 10, su: 8, tik: 0, at: now, inci: 0, bir: 3, yem: 12, ilac: 1, ek: { tank: 1, motor: 1, sepet: 1, isitici: 1, isik: 1 }, sepet: 0, sn: 1, alb: {}, us: {}, dog: 0 };
    for (const t of ['lepistes', 'lepistes', 'copcu']) this.akvKoy(t, now, 1).tok = 35; this.gainXp(30); return { ok: true };
  },
  akvKoy(t, now, buyuk, c) { const A = this.akv, f = { id: A.sn++, t, tok: 70, d: buyuk ? now - 30 * GUN : now }; if (c) f.c = c; A.b.push(f); const k = t + (c ? ':' + c : ''); const yeni = !A.alb[k]; A.alb[k] = (A.alb[k] || 0) + 1; if (yeni) A.inci += c ? 5 : 1; return f; },
  akvYer(tz) { return tz ? (this.akv.tz ? 6 + 2 * this.akv.ek.tank : 0) : tankYer(this.akv.ek.tank); }, // tz: tuzlu su tankı
  akvDolu(tz = 0) { return this.akv.b.reduce((a, f) => a + (!!BALIK_TUR[f.t].tz === !!tz ? BALIK_TUR[f.t].yer : 0), 0); },
  akvBos(t) { const z = BALIK_TUR[t].tz; return this.akvYer(z) - this.akvDolu(z); },
  akvBalik(id) { return this.akv?.b.find((f) => f.id === id) || null; },
  yetiskin(f, now = this.akv.at) { return now - f.d >= BALIK_TUR[f.t].buyu * SAAT / (1 + .12 * (this.akv.ek.isitici - 1)); },
  akvSv(f) { return svBul(f.x || 0); },
  akvUsta(t) { return this.akv.us?.[t]?.l || 0; },
  akvBoy(f, now = Date.now()) { return this.yetiskin(f, now) ? .94 + .016 * this.akvSv(f) : .42 + .5 * kis((now - f.d) / (BALIK_TUR[f.t].buyu * SAAT), 0, 1); },
  akvTemiz() { const A = this.akv; return kis(100 - (A.cam * .3 + A.dip * .3 + A.su * .4)); },
  // ürküten balık: { kim } ya da null. Sepetteki balığa kimse dokunamaz
  akvUrken(f) { const A = this.akv; if (A.sepet === f.id) return null; return A.b.find((o) => o.id !== f.id && A.sepet !== o.id && KOVALA[o.t]?.includes(f.t) && this.yetiskin(o)) || null; },
  akvMutlu(f) {
    const A = this.akv, T = BALIK_TUR[f.t], tem = this.akvTemiz() / 100; if (f.h) return 0;
    let m = .45 * Math.min(1, f.tok / 45) + .55 * Math.min(1, tem / (T.nazli ? .85 : .65)); if (f.tok <= 0) m *= .3; if (this.akvUrken(f)) m *= .3;
    if (T.nazli && (A.ek.isitici < 2 || A.b.some((o) => o.t === 'japon'))) m *= .6; return kis(m, 0, 1);
  },
  akvGelir(f) { const A = this.akv, T = BALIK_TUR[f.t]; if (f.h || f.tok <= 0 || !this.yetiskin(f)) return 0; const suru = T.suru && A.b.filter((o) => o.t === f.t).length >= 4 ? 1.4 : 1; return INCI_KAT * T.inci * this.akvMutlu(f) * suru * (f.c ? 1.3 : 1) * (1 + .06 * (A.ek.isik - 1)) * (1 + .03 * (this.akvSv(f) - 1)) * (1 + .06 * this.akvUsta(f.t)) * (1 + .01 * Object.keys(A.sus || {}).length) * (haftaBalik(A.at) === f.t ? 1.5 : 1); },
  akvGunluk() { return this.akv.b.reduce((a, f) => a + this.akvGelir(f), 0); },
  akvTavan() { return Math.max(4, Math.ceil((this.akvYer() + this.akvYer(1)) * 2.6)); }, // toplanmayan inci bir yerde durur
  akvTick(now = Date.now()) {
    const A = this.akv; if (!A) return; if (now - A.at > 21 * GUN) A.at = now - 21 * GUN; if (now < A.at) { A.at = now; return; }
    while (now - A.at >= 1000) { const dt = Math.min(ADIM, now - A.at), s = dt / SAAT; A.at += dt; this.akvAdim(s, A.at); }
  },
  akvAdim(s, t) {
    const A = this.akv, dol = (this.akvDolu() + .6 * this.akvDolu(1)) / 12, cop = Math.min(.4, A.b.reduce((a, f) => a + (f.t === 'copcu' ? .1 : f.t === 'vatoz' ? .2 : 0), 0)), mot = Math.max(.35, 1 - kirAz(A.ek.motor) / 100) * (1 + .8 * A.tik / 100), yuk = .4 + .6 * Math.min(2.5, dol) / (1 + .22 * (A.ek.tank - 1));
    A.cam = kis(A.cam + s * 100 / 80 * yuk); A.dip = kis(A.dip + s * 100 / 64 * yuk * (1 - cop) * (.6 + .4 * mot)); A.su = kis(A.su + s * 100 / 72 * yuk * mot); A.tik = kis(A.tik + s * 100 / 60);
    A.bir = Math.min(this.akvTavan(), A.bir + this.akvGunluk() * s / 24); const pis = this.akvTemiz() < 12; this.akvOtoYem(t);
    for (const f of [...A.b]) {
      f.tok = kis(f.tok - s * 100 / (TOK_SAAT * (f.t === 'japon' ? .8 : 1))); f.ac = f.tok <= 0 || pis ? (f.ac || 0) + s : 0; if (!f.ac) delete f.ac; else if (!f.h && f.ac >= HASTA_SAAT) { f.h = 1; delete f.g; this.emit?.('akv', { k: 'hasta', f }); }
      if (!f.h && this.yetiskin(f, t)) f.x = Math.min(450, +((f.x || 0) + s * this.akvMutlu(f)).toFixed(4)); // mutlu geçen zaman büyütür
      if (f.g && t >= f.g) this.akvDogur(f, t);
    }
  },
  // otomatik yemlik: acıkanlara elle atılan yemin aynısını verir, günlük tutamı sınırlıdır
  akvOtoYem(t) { const A = this.akv, l = A.ek.yemlik || 0; if (!l) return; const g = gunu(t); if (A.oy?.g !== g) A.oy = { g, n: 0 }; while (A.oy.n < l * 8 && A.yem >= 1) { const L = A.b.filter((f) => !f.h && f.tok < 35).sort((a, b) => a.tok - b.tok); if (!L.length) return; A.yem--; A.oy.n++; for (let i = 0; i < 5; i++) { const f = L[i % L.length]; f.tok = kis(f.tok + 22 / Math.sqrt(BALIK_TUR[f.t].yer)); if (this.akvTemiz() >= 12) delete f.ac; } } },
  // ---- süsler ve tuzlu su tankı
  akvSusAl(k) { const A = this.akv, S = SUSLER[k]; if (!S) return { ok: false }; A.sus ??= {}; if (k in A.sus) { A.sus[k] = A.sus[k] ? 0 : 1; return { ok: true, deg: 1, v: A.sus[k] }; } if (A.inci < S.b.inci) return { ok: false, why: 'İnci yetmiyor' }; A.inci -= S.b.inci; A.sus[k] = 1; this.gainXp(8); return { ok: true, v: 1 }; },
  akvTuzKilit() { return this.akv.tz ? '' : this.w.castle < TUZ_KALE ? `${TUZ_KALE}. kalede` : this.akv.ek.tank < TUZ_TANK ? `Akvaryum Sv ${TUZ_TANK}` : ''; },
  akvTuzAc(now = Date.now()) { const A = this.akv, k = this.akvTuzKilit(), { inci, ...c } = TUZ_BEDEL; if (A.tz) return { ok: false }; if (k) return { ok: false, why: k }; if (A.inci < inci) return { ok: false, why: 'İnci yetmiyor' }; if (!this.canAfford(c)) return { ok: false, why: 'Malzeme yetmiyor' }; this.pay(c, 'Tuzlu su tankı'); A.inci -= inci; A.tz = 1; for (let i = 0; i < 2; i++) this.akvKoy('palyaco', now, 1); this.gainXp(40); return { ok: true }; },
  // ---- yavru: çifti oyuncu seçer. Dönen: { ok, L: [[eksikse yazılacak, tamam mı, kalan süre]], a, b }
  akvCift(t, now = Date.now()) {
    const A = this.akv, T = BALIK_TUR[t], H = A.b.filter((f) => f.t === t && this.yetiskin(f, now) && !f.h), D = H.filter((f) => !(f.din > now)), M = D.filter((f) => this.akvMutlu(f) >= .7).sort((a, b) => (b.c ? 1 : 0) - (a.c ? 1 : 0) || (b.x || 0) - (a.x || 0));
    const bek = D.length < 2 && H.length >= 2 ? Math.min(...H.filter((f) => f.din > now).map((f) => f.din)) - now : 0;
    const L = [['İki sağlıklı yetişkin gerek', H.length >= 2], ['Balıklar dinleniyor', D.length >= 2, bek], ['Balıklar yeterince mutlu değil', M.length >= 2], ['Yer yok, göle balık sal', this.akvBos(t) >= T.yer], ['Sepet dolu', !A.sepet], [`${CIFT_YEM} tutam yem gerek`, A.yem >= CIFT_YEM]];
    return { ok: L.every((q) => q[1]), L, a: M[0], b: M[1] };
  },
  akvYavruSay(a, b) { const y = BALIK_TUR[a.t].yavru; return this.akvMutlu(a) >= .9 && this.akvMutlu(b) >= .9 ? y : Math.max(1, y - 1); },
  akvRenkSans(t) { return .08 + .03 * (this.akv.ek.sepet - 1) + .02 * this.akvUsta(t); },
  akvSure(t) { return BALIK_TUR[t].ham * SAAT / (1 + .12 * (this.akv.ek.isitici - 1)); },
  akvEsle(t, now = Date.now()) {
    const C = this.akvCift(t, now), A = this.akv; if (!C.ok) return { ok: false, why: C.L.find((q) => !q[1])?.[0] }; const { a, b } = C; A.yem -= CIFT_YEM; a.g = now + this.akvSure(t); a.es = { n: this.akvYavruSay(a, b), sv: Math.floor((this.akvSv(a) + this.akvSv(b)) / 4), r: [a.c || 0, b.c || 0] };
    A.sepet = a.id; b.din = now + this.akvSure(t); return { ok: true, f: a };
  },
  akvDogur(f, t) {
    const A = this.akv, T = BALIK_TUR[f.t], E = f.es || { n: 1, sv: 0, r: [0, 0] }, n = Math.max(0, Math.min(E.n, Math.floor(this.akvBos(f.t) / T.yer))), R = E.r.filter(Boolean); delete f.g; delete f.es; f.din = t + this.akvSure(f.t);
    let nadir = 0; for (let i = 0; i < n; i++) { const c = R.length && Math.random() < (R.length > 1 ? .75 : .4) ? R[Math.floor(Math.random() * R.length)] : Math.random() < this.akvRenkSans(f.t) ? ['altin', 'gece', 'gul'][Math.floor(Math.random() * 3)] : undefined; if (c) nadir++; const y = this.akvKoy(f.t, t, 0, c); if (E.sv > 1) y.x = svSaat(E.sv); }
    if (A.sepet === f.id) A.sepet = 0; A.dog = (A.dog || 0) + n; this.emit?.('akv', { k: 'dogum', f, n, nadir }); return n;
  },
  akvVazgec(id) { const A = this.akv, f = this.akvBalik(id); if (!f?.g) return { ok: false }; delete f.g; delete f.es; if (A.sepet === id) A.sepet = 0; return { ok: true }; },
  // ---- göle salma ve tür ustalığı ----
  akvSalPuan(f) { return this.yetiskin(f) ? 1 + Math.floor((this.akvSv(f) - 1) / 3) + (f.c ? 3 : 0) : 0; },
  akvSal(id) {
    const A = this.akv, f = this.akvBalik(id); if (!f || f.g) return { ok: false, why: 'Yavru bekliyor' }; if (f.h) return { ok: false, why: 'Önce iyileştir' }; if (A.b.length <= 2) return { ok: false, why: 'En az iki balık kalsın' }; const p = this.akvSalPuan(f); if (!p) return { ok: false, why: 'Büyüyünce salınır' };
    A.b = A.b.filter((o) => o !== f); const U = ((A.us ??= {})[f.t] ??= { l: 0, p: 0 }); U.p += p; return { ok: true, p };
  },
  akvUstaBedel(t) { const l = this.akvUsta(t); return l >= USTA_SON ? null : { puan: ustaPuan(t, l), inci: USTA_INCI[l] }; },
  akvUstaYap(t) { const A = this.akv, c = this.akvUstaBedel(t), U = A.us?.[t]; if (!c) return { ok: false, why: 'En yüksek ustalık' }; if ((U?.p || 0) < c.puan) return { ok: false, why: `${c.puan} göl puanı gerekir` }; if (A.inci < c.inci) return { ok: false, why: 'İnci yetmiyor' }; U.p -= c.puan; A.inci -= c.inci; U.l++; this.gainXp(25); return { ok: true, l: U.l }; },
  // ---- bakım ----
  akvYemAl(n = 1) { const c = { bugday: YEM_BEDEL.bugday * n, balik: YEM_BEDEL.balik * n }; if (this.akv.yem >= 200) return { ok: false, why: 'Yem kabı dolu' }; if (!this.canAfford(c)) return { ok: false, why: 'Buğday ya da balık yetmiyor' }; this.pay(c, 'Balık yemi'); this.akv.yem += YEM_AL * n; return { ok: true }; },
  akvYemAt() { const A = this.akv; if (A.yem < 1) return false; A.yem--; return true; }, // bir tutam: 5 pul
  akvYedi(id) { const f = this.akvBalik(id); if (!f || f.tok >= 97) return false; f.tok = kis(f.tok + 22 / Math.sqrt(BALIK_TUR[f.t].yer)); if (f.tok > 0 && this.akvTemiz() >= 12) delete f.ac; return true; },
  akvCurudu(n = 1) { const A = this.akv; A.dip = kis(A.dip + 1.2 * n); A.su = kis(A.su + .8 * n); },
  akvSil(k, n) { const A = this.akv; A[k] = kis(A[k] - n); },
  akvSuDegis() { const A = this.akv; if (A.su < 15) return { ok: false, why: 'Su zaten temiz' }; A.su = 0; this.gainXp(4); return { ok: true }; },
  akvMotorYika() { const A = this.akv; if (A.tik < 15) return { ok: false, why: 'Motor zaten temiz' }; A.tik = 0; this.gainXp(4); return { ok: true }; },
  akvIlacYap() { if (!this.canAfford(ILAC_BEDEL)) return { ok: false, why: 'Bal ya da çay yetmiyor' }; this.pay(ILAC_BEDEL, 'Balık ilacı'); this.akv.ilac++; return { ok: true }; },
  akvIyi(id) { const A = this.akv, f = this.akvBalik(id); if (!f?.h) return { ok: false }; if (A.ilac < 1) return { ok: false, why: 'İlaç yok, Bakım sekmesinden yap' }; A.ilac--; delete f.h; delete f.ac; f.tok = Math.max(40, f.tok); return { ok: true }; },
  // günlük bakım ödülü: dört işin her biri günde bir kez 3 inci; dördü bitince 6 inci, üst üste her gün 1 fazlası (en çok +6)
  akvBakim(now = this.akv.at) { const A = this.akv, g = gunu(now); let B = A.bk; if (!B || B.g !== g) B = A.bk = { g, y: {}, s: B && B.t && B.g === g - 1 ? B.s : 0 }; return B; },
  akvBakimYap(k, now = this.akv.at) {
    const A = this.akv, B = this.akvBakim(now); if (B.y[k]) return null; B.y[k] = 1; let n = BAKIM_INCI, hep = 0; const temiz = { yem: A.b.every((f) => f.tok >= 45), sunger: A.cam < 15, dip: A.dip < 15, su: A.su < 15 };
    if (!B.t && Object.keys(temiz).every((q) => B.y[q] || temiz[q])) { B.t = 1; B.s = (B.s || 0) + 1; hep = BAKIM_HEP + Math.min(6, B.s - 1); n += hep; } A.inci += n; A.top = (A.top || 0) + n; return { n, hep, s: B.s };
  },
  akvTopla() { const A = this.akv, n = Math.floor(A.bir); if (n < 1) return 0; A.bir -= n; A.inci += n; A.top = (A.top || 0) + n; return n; },
  // ---- dükkân ----
  akvKilit(t) { const T = BALIK_TUR[t]; return T.tz && !this.akv.tz ? 'Tuzlu su tankı' : T.kale > this.w.castle ? `${T.kale}. kalede` : (T.tank || 1) > this.akv.ek.tank ? `Akvaryum Sv ${T.tank}` : ''; },
  akvFiyat(t) { const T = BALIK_TUR[t]; return T.inciF ? { inci: T.inciF } : { konserve: Math.max(300, Math.ceil(this.kaleBedel().konserve * T.pay / 50) * 50) }; },
  akvUyari(t) { const L = new Set(); for (const f of this.akv.b) if (!anlasir(t, f.t)) L.add(BALIK_TUR[f.t].ad); return [...L]; },
  akvAl(t, now = Date.now()) {
    const T = BALIK_TUR[t], A = this.akv; if (!T) return { ok: false }; const kl = this.akvKilit(t); if (kl) return { ok: false, why: kl }; if (this.akvBos(t) < T.yer) return { ok: false, why: 'Akvaryumda yer yok' };
    const c = this.akvFiyat(t); if (c.inci ? A.inci < c.inci : !this.canAfford(c)) return { ok: false, why: c.inci ? 'İnci yetmiyor' : 'Konserve yetmiyor' }; if (c.inci) A.inci -= c.inci; else this.pay(c, 'Balık'); return { ok: true, f: this.akvKoy(t, now, 1) };
  },
  akvSatFiyat(f) { const T = BALIK_TUR[f.t]; return Math.ceil(this.kaleBedel().konserve * (T.pay || T.inci * .012) * .35 * (this.yetiskin(f) ? 1 : .4) * (f.c ? 3 : 1) / 10) * 10; },
  akvSat(id) { const A = this.akv, f = this.akvBalik(id); if (!f) return { ok: false }; if (A.b.length <= 1) return { ok: false, why: 'Son balık kalsın' }; const n = this.akvSatFiyat(f); A.b = A.b.filter((o) => o !== f); if (A.sepet === id) A.sepet = 0; this.add('konserve', n, true); return { ok: true, n }; },
  akvEkBedel(k) {
    const l = this.akv.ek[k] || 0; if (l >= EKIPMAN[k].son) return null; const y = (n) => Math.ceil(n / 5) * 5;
    if (k === 'tank') return { konserve: y(3000 * 2.4 ** l), tas: y(700 * 1.8 ** l), ...(l < 4 ? { tugla: y(12 * 1.5 ** l) } : { cam: y(6 * 1.6 ** l) }) };
    return { konserve: y(1500 * 2.2 ** l), demir: y(60 * 1.9 ** l), ...(l < 3 ? { kalas: y(8 * 1.5 ** l) } : { celik: y(5 * 1.6 ** l) }) };
  },
  akvHedef() { const A = this.akv, H = TANK_HEDEF[A.ek.tank]; if (!H) return null; const v = Math.min(H[1], H[2](A)); return { ad: H[0], v, n: H[1], ok: v >= H[1] }; },
  akvEkKilit(k) { if (k !== 'tank') return ''; const H = this.akvHedef(); return H && !H.ok ? `${H.ad} (${H.v}/${H.n})` : this.akv.ek.tank >= 4 && this.w.castle < 11 ? 'Cam için 11. kale' : ''; },
  akvEkYap(k) { const c = this.akvEkBedel(k), x = this.akvEkKilit(k); if (!c) return { ok: false, why: 'En yüksek seviye' }; if (x) return { ok: false, why: x }; if (!this.canAfford(c)) return { ok: false, why: 'Malzeme yetmiyor' }; this.pay(c, EKIPMAN[k].ad); this.akv.ek[k] = (this.akv.ek[k] || 0) + 1; this.gainXp(20); return { ok: true, lv: this.akv.ek[k] }; },
  akvOdulKalan(k, now = Date.now()) { const G = this.akv.gun; return AKV_ODUL[k].gun - (G?.g === gunu(now) ? G[k] || 0 : 0); },
  akvOdulAl(k, now = Date.now()) {
    const O = AKV_ODUL[k], A = this.akv; if (!O) return { ok: false }; if (O.kale > this.w.castle) return { ok: false, why: `${O.kale}. kalede açılır` }; if (this.akvOdulKalan(k, now) < 1) return { ok: false, why: 'Bugünkü hakkın bitti' }; if (A.inci < O.inci) return { ok: false, why: 'İnci yetmiyor' };
    if (A.gun?.g !== gunu(now)) A.gun = { g: gunu(now) }; A.gun[k] = (A.gun[k] || 0) + 1; A.inci -= O.inci; let got = {}; if (O.altin) this.ocak.al += O.altin; else got = this.give(O.r); return { ok: true, got };
  },
  // binanın üstündeki balon: ihtiyaç karşılanınca kendiliğinden kalkar
  akvBalon() { const A = this.akv; if (!A) return ''; if (A.b.some((f) => f.h)) return 'İlaç ver'; if (A.b.some((f) => f.tok < 40)) return 'Balıkları besle'; if (this.akvTemiz() < 45) return 'Akvaryumu temizle'; if (A.bir >= Math.min(this.akvTavan(), 8)) return `${Math.floor(A.bir)} inci hazır`; return ''; },
  // menüdeki işaret: en acil iş
  akvIs() { const A = this.akv; if (!A) return ''; if (A.b.some((f) => f.h)) return 'Hasta balık var'; if (A.b.some((f) => f.tok < 40)) return 'Balıklar acıktı'; if (this.akvTemiz() < 45) return 'Temizlik zamanı'; if (A.bir >= Math.min(this.akvTavan(), 8)) return `${Math.floor(A.bir)} inci hazır`; return ''; },
};
