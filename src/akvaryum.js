// v173: Akvaryum. Balık al, besle, camı ve suyu temiz tut, yavru büyüt. Tok ve mutlu balık inci biriktirir, inciyle değerli ödül alınır.
// Bakımsız balık ölmez: acıkır, sonra hastalanır; hasta balık inci vermez, ilaçla iyileşir. Economy'ye karışır.
export const AKV_KALE = 6;
const SAAT = 3600e3, GUN = 864e5, ADIM = 20 * 60e3, kis = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), gunu = (now) => Math.floor((now + 3 * SAAT) / GUN);
// yer: kapladığı yer · inci: mutluyken günde · pay: kale bedelinin oranı (konserve) ya da inciF · boy: çizimdeki uzunluk · ham/buyu: saat
export const BALIK_TUR = {
  lepistes: { ad: 'Lepistes', yer: 1, inci: 1, pay: .012, boy: .15, ham: 8, buyu: 12, yavru: 3, huy: 'Sürü sever, kolay yavrular' },
  neon: { ad: 'Neon Tetra', yer: 1, inci: 1, pay: .014, boy: .12, ham: 10, buyu: 12, yavru: 3, suru: 1, huy: 'Dördü bir arada daha çok inci verir' },
  kilic: { ad: 'Kılıçkuyruk', yer: 1, inci: 1.2, pay: .018, boy: .17, ham: 10, buyu: 14, yavru: 3, huy: 'Herkesle iyi geçinir' },
  copcu: { ad: 'Çöpçü Balığı', yer: 1, inci: .7, pay: .02, boy: .15, ham: 14, buyu: 16, yavru: 2, dip: 1, huy: 'Dipte gezer, kiri azaltır' },
  japon: { ad: 'Japon Balığı', yer: 2, inci: 2.4, pay: .04, boy: .2, ham: 16, buyu: 20, yavru: 2, huy: 'Obur ama neşeli' },
  melek: { ad: 'Melek Balığı', yer: 2, inci: 2.8, inciF: 20, boy: .2, ham: 18, buyu: 24, yavru: 2, huy: 'Neon Tetra’yı kovalar' },
  beta: { ad: 'Beta', yer: 2, inci: 3, inciF: 25, boy: .2, ham: 18, buyu: 24, yavru: 2, huy: 'Tek beta ister, Lepistes’e saldırır' },
  diskus: { ad: 'Diskus', yer: 3, inci: 5, inciF: 60, boy: .24, ham: 24, buyu: 30, yavru: 2, kale: 11, nazli: 1, huy: 'Tertemiz ve ılık su ister' },
  arowana: { ad: 'Altın Arowana', yer: 5, inci: 10, inciF: 220, boy: .4, ham: 36, buyu: 48, yavru: 1, kale: 16, huy: 'Efsane. Küçük balıkları kovalar' },
};
// kovalayan → ürken. Ürken balık saklanır, inci vermez
const KOVALA = { melek: ['neon'], beta: ['lepistes', 'beta'], arowana: ['lepistes', 'neon', 'kilic'] };
export const anlasir = (a, b) => !(KOVALA[a]?.includes(b) || KOVALA[b]?.includes(a)) && !((a === 'diskus' && b === 'japon') || (a === 'japon' && b === 'diskus'));
export const RENK = { altin: { ad: 'Altın', f: 'sepia(1) saturate(2.6) hue-rotate(-8deg) brightness(1.12)' }, gece: { ad: 'Gece', f: 'hue-rotate(200deg) saturate(1.5) brightness(.85)' }, gul: { ad: 'Gül', f: 'hue-rotate(310deg) saturate(1.7) brightness(1.08)' } };
export const EKIPMAN = {
  tank: { ad: 'Akvaryum', son: 8, yazi: (l) => `${tankYer(l)} balık yeri` },
  motor: { ad: 'Su motoru', son: 6, yazi: (l) => l < 2 ? 'Suyu süzer' : `Su %${kirAz(l)} geç kirlenir` },
  isitici: { ad: 'Isıtıcı', son: 5, yazi: (l) => l < 2 ? 'Suyu ılık tutar' : `Yavrular %${(l - 1) * 12} hızlı büyür` },
  isik: { ad: 'Işık', son: 5, yazi: (l) => l < 2 ? 'Akvaryumu aydınlatır' : `İnci +%${(l - 1) * 6}` },
};
const tankYer = (l) => 8 + 4 * l, kirAz = (l) => (l - 1) * 11;
export const AKV_ODUL = {
  h5: { ad: '3 tane 5 dk hızlandırma', r: { h5: 3 }, inci: 4, gun: 2 }, h60: { ad: '1 saat hızlandırma', r: { h60: 1 }, inci: 8, gun: 2 }, parca: { ad: '5 kahraman parçası', r: { parca: 5 }, inci: 10, gun: 2 },
  anahtar: { ad: 'Altın Anahtar', r: { anahtar: 1 }, inci: 12, gun: 1 }, altin: { ad: '4 kraliyet altını', altin: 4, inci: 15, gun: 1, kale: 8 }, kristal: { ad: '10 kristal', r: { kristal: 10 }, inci: 9, gun: 1, kale: 10 },
};
export const YEM_BEDEL = { bugday: 6, balik: 3 }, YEM_AL = 12, ILAC_BEDEL = { bal: 4, cay: 4 }, TOK_SAAT = 18, HASTA_SAAT = 48, GEBE_ARA = 20;

export const AkvEko = {
  get akv() { return this.w.akv || null; },
  akvAcik() { return this.w.castle >= AKV_KALE; },
  akvBedel() { return { konserve: 4000, odun: 1500, tas: 1200 }; },
  akvKur(now = Date.now()) {
    if (this.akv) return { ok: false }; if (!this.akvAcik()) return { ok: false, why: `${AKV_KALE}. kalede açılır` }; const c = this.akvBedel(); if (!this.canAfford(c)) return { ok: false, why: 'Kaynak yetmiyor' };
    this.pay(c, 'Akvaryum'); this.w.akv = { b: [], cam: 12, dip: 10, su: 8, tik: 0, at: now, inci: 0, bir: 0, yem: 12, ilac: 1, ek: { tank: 1, motor: 1, isitici: 1, isik: 1 }, sepet: 0, sn: 1, alb: {}, esT: now + 4 * SAAT };
    for (const t of ['lepistes', 'lepistes', 'copcu']) this.akvKoy(t, now, 1); this.gainXp(30); return { ok: true };
  },
  akvKoy(t, now, buyuk, c) { const A = this.akv, f = { id: A.sn++, t, tok: 70, d: buyuk ? now - 30 * GUN : now }; if (c) f.c = c; A.b.push(f); const k = t + (c ? ':' + c : ''); const yeni = !A.alb[k]; A.alb[k] = (A.alb[k] || 0) + 1; if (yeni) A.inci += c ? 5 : 1; return f; },
  akvYer() { return tankYer(this.akv.ek.tank); },
  akvDolu() { return this.akv.b.reduce((a, f) => a + BALIK_TUR[f.t].yer, 0); },
  akvBalik(id) { return this.akv?.b.find((f) => f.id === id) || null; },
  yetiskin(f, now = this.akv.at) { return now - f.d >= BALIK_TUR[f.t].buyu * SAAT / (1 + .12 * (this.akv.ek.isitici - 1)); },
  akvBoy(f, now = Date.now()) { return this.yetiskin(f, now) ? 1 : .42 + .5 * kis((now - f.d) / (BALIK_TUR[f.t].buyu * SAAT), 0, 1); },
  akvTemiz() { const A = this.akv; return kis(100 - (A.cam * .3 + A.dip * .3 + A.su * .4)); },
  // ürküten balık: { kim } ya da null. Sepetteki balığa kimse dokunamaz
  akvUrken(f) { const A = this.akv; if (A.sepet === f.id) return null; return A.b.find((o) => o.id !== f.id && A.sepet !== o.id && KOVALA[o.t]?.includes(f.t) && this.yetiskin(o)) || null; },
  akvMutlu(f) {
    const A = this.akv, T = BALIK_TUR[f.t], tem = this.akvTemiz() / 100; if (f.h) return 0;
    let m = .45 * Math.min(1, f.tok / 45) + .55 * Math.min(1, tem / (T.nazli ? .85 : .65)); if (f.tok <= 0) m *= .3; if (this.akvUrken(f)) m *= .3;
    if (T.nazli && (A.ek.isitici < 2 || A.b.some((o) => o.t === 'japon'))) m *= .6; return kis(m, 0, 1);
  },
  akvGelir(f) { const A = this.akv, T = BALIK_TUR[f.t]; if (f.h || f.tok <= 0 || !this.yetiskin(f)) return 0; const suru = T.suru && A.b.filter((o) => o.t === f.t).length >= 4 ? 1.4 : 1; return T.inci * this.akvMutlu(f) * suru * (f.c ? 1.5 : 1) * (1 + .06 * (A.ek.isik - 1)); },
  akvGunluk() { return this.akv.b.reduce((a, f) => a + this.akvGelir(f), 0); },
  akvTavan() { return Math.max(4, Math.ceil(this.akvYer() * 1.6)); }, // toplanmayan inci bir yerde durur
  akvTick(now = Date.now()) {
    const A = this.akv; if (!A) return; if (now - A.at > 21 * GUN) A.at = now - 21 * GUN; if (now < A.at) { A.at = now; return; }
    while (now - A.at >= 1000) { const dt = Math.min(ADIM, now - A.at), s = dt / SAAT; A.at += dt; this.akvAdim(s, A.at); }
  },
  akvAdim(s, t) {
    const A = this.akv, dol = this.akvDolu() / 12, cop = Math.min(.4, A.b.filter((f) => f.t === 'copcu').length * .1), mot = Math.max(.35, 1 - kirAz(A.ek.motor) / 100) * (1 + .8 * A.tik / 100), yuk = .4 + .6 * Math.min(2.5, dol) / (1 + .22 * (A.ek.tank - 1));
    A.cam = kis(A.cam + s * 100 / 80 * yuk); A.dip = kis(A.dip + s * 100 / 64 * yuk * (1 - cop) * (.6 + .4 * mot)); A.su = kis(A.su + s * 100 / 72 * yuk * mot); A.tik = kis(A.tik + s * 100 / 60);
    A.bir = Math.min(this.akvTavan(), A.bir + this.akvGunluk() * s / 24); const pis = this.akvTemiz() < 12;
    for (const f of A.b) {
      f.tok = kis(f.tok - s * 100 / (TOK_SAAT * (f.t === 'japon' ? .8 : 1))); f.ac = f.tok <= 0 || pis ? (f.ac || 0) + s : 0; if (!f.ac) delete f.ac; else if (!f.h && f.ac >= HASTA_SAAT) { f.h = 1; delete f.g; this.emit?.('akv', { k: 'hasta', f }); }
      if (f.g && t >= f.g) { delete f.g; this.akvDogur(f, t); }
    }
    this.akvEslesme(s, t);
  },
  // anlaşan, tok ve mutlu iki yetişkin yavru bekler; yer yoksa beklemez
  akvEslesme(s, t) {
    const A = this.akv; if (A.b.some((f) => f.g) || (A.esT || 0) > t || A.b.length > 40) return;
    const L = Object.keys(BALIK_TUR).filter((k) => { const c = A.b.filter((f) => f.t === k && this.yetiskin(f, t) && !f.h && this.akvMutlu(f) >= .7); return c.length >= 2 && this.akvYer() - this.akvDolu() >= BALIK_TUR[k].yer; }); if (!L.length) return;
    const k = L[Math.floor(Math.random() * L.length)], c = A.b.filter((f) => f.t === k && this.yetiskin(f, t) && !f.h), f = c[Math.floor(Math.random() * c.length)]; f.g = t + BALIK_TUR[k].ham * SAAT / (1 + .12 * (A.ek.isitici - 1)); this.emit?.('akv', { k: 'gebe', f });
  },
  akvDogur(f, t) {
    const A = this.akv, T = BALIK_TUR[f.t], sep = A.sepet === f.id, tehlike = A.b.some((o) => ['melek', 'beta', 'arowana'].includes(o.t) && o.t !== f.t); let n = sep ? T.yavru : tehlike ? 0 : 1; n = Math.min(n, Math.floor((this.akvYer() - this.akvDolu()) / T.yer));
    for (let i = 0; i < n; i++) { const c = f.c && Math.random() < .5 ? f.c : Math.random() < (sep ? .1 : .05) ? ['altin', 'gece', 'gul'][Math.floor(Math.random() * 3)] : undefined; this.akvKoy(f.t, t, 0, c); }
    if (sep) A.sepet = 0; A.esT = t + GEBE_ARA * SAAT; this.emit?.('akv', { k: 'dogum', f, n }); return n;
  },
  akvSepet(id) { const A = this.akv, f = this.akvBalik(id); if (A.sepet === id) { A.sepet = 0; return { ok: true, cik: 1 }; } if (!f?.g) return { ok: false, why: 'Sepet yavru bekleyen balık için' }; A.sepet = id; return { ok: true }; },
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
  akvTopla() { const A = this.akv, n = Math.floor(A.bir); if (n < 1) return 0; A.bir -= n; A.inci += n; A.top = (A.top || 0) + n; return n; },
  // ---- dükkân ----
  akvFiyat(t) { const T = BALIK_TUR[t]; return T.inciF ? { inci: T.inciF } : { konserve: Math.max(300, Math.ceil(this.kaleBedel().konserve * T.pay / 50) * 50) }; },
  akvUyari(t) { const L = new Set(); for (const f of this.akv.b) if (!anlasir(t, f.t)) L.add(BALIK_TUR[f.t].ad); return [...L]; },
  akvAl(t, now = Date.now()) {
    const T = BALIK_TUR[t], A = this.akv; if (!T) return { ok: false }; if (T.kale > this.w.castle) return { ok: false, why: `${T.kale}. kalede gelir` }; if (this.akvYer() - this.akvDolu() < T.yer) return { ok: false, why: 'Akvaryumda yer yok' };
    const c = this.akvFiyat(t); if (c.inci ? A.inci < c.inci : !this.canAfford(c)) return { ok: false, why: c.inci ? 'İnci yetmiyor' : 'Konserve yetmiyor' }; if (c.inci) A.inci -= c.inci; else this.pay(c, 'Balık'); return { ok: true, f: this.akvKoy(t, now, 1) };
  },
  akvSatFiyat(f) { const T = BALIK_TUR[f.t]; return Math.ceil(this.kaleBedel().konserve * (T.pay || T.inci * .012) * .35 * (this.yetiskin(f) ? 1 : .4) * (f.c ? 3 : 1) / 10) * 10; },
  akvSat(id) { const A = this.akv, f = this.akvBalik(id); if (!f) return { ok: false }; if (A.b.length <= 1) return { ok: false, why: 'Son balık kalsın' }; const n = this.akvSatFiyat(f); A.b = A.b.filter((o) => o !== f); if (A.sepet === id) A.sepet = 0; this.add('konserve', n, true); return { ok: true, n }; },
  akvEkBedel(k) {
    const l = this.akv.ek[k]; if (l >= EKIPMAN[k].son) return null; const y = (n) => Math.ceil(n / 5) * 5;
    if (k === 'tank') return { konserve: y(3000 * 2.4 ** l), tas: y(700 * 1.8 ** l), ...(l < 4 ? { tugla: y(12 * 1.5 ** l) } : { cam: y(6 * 1.6 ** l) }) };
    return { konserve: y(1500 * 2.2 ** l), demir: y(60 * 1.9 ** l), ...(l < 3 ? { kalas: y(8 * 1.5 ** l) } : { celik: y(5 * 1.6 ** l) }) };
  },
  akvEkKilit(k) { return k === 'tank' && this.akv.ek.tank >= 4 && this.w.castle < 11 ? 'Cam Ocağı ister, 11. kalede açılır' : ''; },
  akvEkYap(k) { const c = this.akvEkBedel(k), x = this.akvEkKilit(k); if (!c) return { ok: false, why: 'En yüksek seviye' }; if (x) return { ok: false, why: x }; if (!this.canAfford(c)) return { ok: false, why: 'Malzeme yetmiyor' }; this.pay(c, EKIPMAN[k].ad); this.akv.ek[k]++; this.gainXp(20); return { ok: true, lv: this.akv.ek[k] }; },
  akvOdulKalan(k, now = Date.now()) { const G = this.akv.gun; return AKV_ODUL[k].gun - (G?.g === gunu(now) ? G[k] || 0 : 0); },
  akvOdulAl(k, now = Date.now()) {
    const O = AKV_ODUL[k], A = this.akv; if (!O) return { ok: false }; if (O.kale > this.w.castle) return { ok: false, why: `${O.kale}. kalede açılır` }; if (this.akvOdulKalan(k, now) < 1) return { ok: false, why: 'Bugünkü hakkın bitti' }; if (A.inci < O.inci) return { ok: false, why: 'İnci yetmiyor' };
    if (A.gun?.g !== gunu(now)) A.gun = { g: gunu(now) }; A.gun[k] = (A.gun[k] || 0) + 1; A.inci -= O.inci; let got = {}; if (O.altin) this.ocak.al += O.altin; else got = this.give(O.r); return { ok: true, got };
  },
  // menüdeki işaret: en acil iş
  akvIs() { const A = this.akv; if (!A) return ''; if (A.b.some((f) => f.h)) return 'Hasta balık var'; if (A.b.some((f) => f.tok < 25)) return 'Balıklar acıktı'; if (A.b.some((f) => f.g) && !A.sepet) return 'Yavru bekleyen var'; if (this.akvTemiz() < 45) return 'Temizlik zamanı'; if (A.bir >= Math.min(this.akvTavan(), 8)) return `${Math.floor(A.bir)} inci hazır`; return ''; },
};
