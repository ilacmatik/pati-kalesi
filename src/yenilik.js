// Pati Kalesi — yeni sistemler (Economy'ye karışır): mevsim ve hava, tüccar gemisi, başarımlar,
// hazine haritası, festival, yavru kediler, kral kostümleri, usta kediler, kalite, günlük fiyatlar, unvanlar.
import { DIYAR } from './diyar.js?v=186';
import { RES, ITEMS, UNITS } from './data.js?v=186';

const GUN = 86400e3;
export const gunNo = (now) => Math.floor((now + 3 * 3600e3) / GUN); // Türkiye günü
const tohum = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const MEVSIM = [
  { id: 'ilkbahar', ad: 'İlkbahar', ikon: '🌱', etki: 'Yağmurlar sık: yağmurda tarlalar %15 hızlı büyür.' },
  { id: 'yaz', ad: 'Yaz', ikon: '☀️', etki: 'Güneşli günler: tarlalar %15 hızlı büyür.' },
  { id: 'sonbahar', ad: 'Sonbahar', ikon: '🍂', etki: 'Hasat zamanı: pazarda ürünler %10 pahalı satılır.' },
  { id: 'kis', ad: 'Kış', ikon: '❄️', etki: 'Kar: düşmanlar %10 yavaş yürür. Pekmez askerleri ısıtır (+%5 güç).' },
];
export const HAVA = {
  acik: { ad: 'Açık hava', ikon: '🌤', etki: 'Güzel bir gün.' },
  yagmur: { ad: 'Yağmur', ikon: '🌧', etki: 'Tarlalar %15 hızlı büyür.' },
  kar: { ad: 'Kar yağışı', ikon: '🌨', etki: 'Düşmanlar %10 daha yavaş.' },
  sis: { ad: 'Sis', ikon: '🌫', etki: 'Görüş kısa: düşmanları geç görürsün.' },
  firtina: { ad: 'Fırtına', ikon: '⛈', etki: 'Gemi seferleri %20 uzun sürer.' },
};
export const UNVAN = [
  [1, 'Çırak'], [5, 'Kalfa'], [10, 'Usta'], [15, 'Muhtar'], [20, 'Ağa'], [27, 'Bey'], [35, 'Subaşı'], [44, 'Sancakbeyi'], [54, 'Beylerbeyi'], [65, 'Paşa'],
  [77, 'Vezir'], [90, 'Kaptan-ı Derya'], [104, 'Sadrazam'], [119, 'Şehzade'], [135, 'Hünkâr'], [152, 'Sultan'], [170, 'Ulu Sultan'], [190, 'Cihan Sultanı'], [212, 'Efsane Sultan'], [240, 'Ebedi Hükümdar'],
];
export const BAS_KADEME = [['Bronz', '#c98a4a'], ['Gümüş', '#9aa3ad'], ['Altın', '#e0a820'], ['Elmas', '#4fb6d8']];
export const BASARIM = [
  { id: 'savunma', ad: 'Kale Bekçisi', ikon: '🛡', yazi: 'saldırı püskürt', v: (e) => e.w.stats.raids || 0, t: [10, 50, 200, 1000] },
  { id: 'avci', ad: 'Fare Avcısı', ikon: '⚔', yazi: 'düşman yen', v: (e) => e.w.stats.kills || 0, t: [100, 1000, 5000, 25000] },
  { id: 'esir', ad: 'Zindancı', ikon: '🔒', yazi: 'patron yakala', v: (e) => e.w.stats.esir || 0, t: [1, 5, 20, 60] },
  { id: 'gece', ad: 'Gece Bekçisi', ikon: '🌙', yazi: 'gece baskını püskürt', v: (e) => e.w.stats.gece || 0, t: [1, 5, 20, 80] },
  { id: 'gemi', ad: 'Kaptan', ikon: '⛵', yazi: 'gemi seferi', v: (e) => e.w.stats.ships || 0, t: [1, 10, 40, 120] },
  { id: 'siparis', ad: 'Tüccar Ruhu', ikon: '📦', yazi: 'sipariş teslim et', v: (e) => e.w.stats.orders || 0, t: [10, 50, 200, 800] },
  { id: 'pazar', ad: 'Pazarcı', ikon: '⚖', yazi: 'pazarda al-sat', v: (e) => e.w.stats.trades || 0, t: [20, 100, 500, 2000] },
  { id: 'insa', ad: 'Mimar', ikon: '🔨', yazi: 'inşaat ve yükseltme', v: (e) => e.w.stats.builds || 0, t: [20, 100, 300, 1000] },
  { id: 'kale', ad: 'Kale Ağası', ikon: '🏰', yazi: 'kale seviyesi', v: (e) => e.w.castle, t: [3, 6, 10, 20] },
  { id: 'seviye', ad: 'Tecrübeli Kral', ikon: '👑', yazi: 'krallık seviyesi', v: (e) => e.w.lvl || 1, t: [10, 30, 60, 120] },
  { id: 'kule', ad: 'Kule Fatihi', ikon: '🗼', yazi: 'Sonsuz Kule katı', v: (e) => e.tower.best || 0, t: [5, 15, 30, 60] },
  { id: 'ziyafet', ad: 'Sofra Sahibi', ikon: '🍗', yazi: 'ziyafet ver', v: (e) => e.w.stats.feasts || 0, t: [1, 10, 40, 120] },
  { id: 'duello', ad: 'Dost Düellocu', ikon: '🤝', yazi: 'dostluk düellosu', v: (e) => e.w.stats.duel || 0, t: [1, 10, 40, 150] },
  { id: 'hazine', ad: 'Define Avcısı', ikon: '🗺', yazi: 'hazine kaz', v: (e) => e.w.stats.hazine || 0, t: [1, 3, 10, 30] },
  { id: 'kalite', ad: 'Usta Eller', ikon: '⭐', yazi: 'kaliteli ürün çıkar', v: (e) => e.w.stats.kalite || 0, t: [5, 30, 150, 600] },
  { id: 'yavru', ad: 'Kedi Babası', ikon: '🐱', yazi: 'yavru büyüt', v: (e) => e.w.stats.yavru || 0, t: [1, 5, 20, 60] },
  { id: 'tuccar', ad: 'Deniz Tüccarı', ikon: '💎', yazi: 'tüccar gemisinden al', v: (e) => e.w.stats.tgemi || 0, t: [1, 5, 20, 60] },
];
export const KOSTUM = [
  { id: 'klasik', ad: 'Klasik Kral', cape: 0x3b5fae, sapka: 'tac', sart: () => true, yazi: 'Başlangıç kostümü' },
  { id: 'kizil', ad: 'Kızıl Pelerin', cape: 0xc4322c, sapka: 'tac', sart: (e) => (e.w.lvl || 1) >= 10, yazi: 'Krallık seviyesi 10' },
  { id: 'sovalye', ad: 'Şövalye', cape: 0x8e909a, sapka: 'kask', sart: (e) => (e.w.stats.raids || 0) >= 50, yazi: '50 saldırı püskürt' },
  { id: 'korsan', ad: 'Korsan Kaptan', cape: 0x2a2a30, sapka: 'korsan', sart: (e) => (e.w.stats.ships || 0) >= 10, yazi: '10 gemi seferi' },
  { id: 'bahce', ad: 'Bahçıvan', cape: 0x4f8a3a, sapka: 'hasir', sart: (e) => (e.w.stats.kalite || 0) >= 30, yazi: '30 kaliteli ürün' },
  { id: 'kis', ad: 'Kış Kralı', cape: 0xeef4fa, fur: 0xf4efe6, furD: 0xd8d0c4, sapka: 'tac', sart: (e) => !!e.w.kisGordu, yazi: 'Kış mevsiminde oyna' },
  { id: 'altin', ad: 'Altın Kral', cape: 0xe0a820, sapka: 'tac', sart: (e) => e.w.castle >= 10, yazi: 'Saray çağı (kale 10)' },
  { id: 'sampiyon', ad: 'Sezon Şampiyonu', cape: 0x6a2a9a, sapka: 'tac', sart: (e) => !!e.w.ozelKostum?.sampiyon, yazi: 'Sezon kartının 30. basamağı' },
  { id: 'sultan', ad: 'Sultan', cape: 0x7a2a8a, sapka: 'sarik', sart: (e) => e.unvanNo() >= 15, yazi: 'Sultan unvanı' },
  { id: 'yilbasi', ad: 'Yılbaşı Kralı', cape: 0x9a1a2c, sapka: 'tac', ozel: 1, sart: (e) => !!e.w.ozelKostum?.yilbasi, yazi: 'Yeni yıl paketinden çıkar' },
  { id: 'ejder', ad: 'Ejder Kral', cape: 0x1f6a3c, sapka: 'tac', ozel: 1, sart: (e) => e.kostumYol('ejder'), yazi: 'Efsane Yolu, 325. seviye' },
  { id: 'yildiz', ad: 'Yıldız Kral', cape: 0x24307e, sapka: 'tac', ozel: 1, sart: (e) => e.kostumYol('yildiz'), yazi: 'Efsane Yolu, 525. seviye' },
  { id: 'anka', ad: 'Anka Kral', cape: 0xe0481a, sapka: 'tac', ozel: 1, sart: (e) => e.kostumYol('anka'), yazi: 'Efsane Yolu, 775. seviye' },
];
// tüccar gemisi teklifleri: her gelişte 4 tanesi
const TG = [
  { k: 'anahtar', n: 2, f: (c) => ({ kristal: 15 + c * 3 }) },
  { k: 'parca', n: 4, f: (c) => ({ konserve: 500 * c }) },
  { k: 'h60', n: 2, f: (c) => ({ konserve: 350 * c }) },
  { k: 'kristal', n: 40, f: (c) => ({ konserve: 450 * c }) },
  { k: 'yildiz', n: 8, f: (c) => ({ konserve: 700 * c }) },
  { k: 'ib', n: 1, f: (c) => ({ konserve: 250 * c }) },
  { k: 'harita', n: 1, f: (c) => ({ konserve: 600 * c }) },
  { k: 'sofra', n: 2, f: (c) => ({ konserve: 380 * c }) },
  { k: 'demir', n: 150, f: (c) => ({ konserve: 300 * c }) },
];
const HAZINE_YER = [[-30, -10], [24, -22], [-26, 38], [36, 18], [12, -30], [-22, -28], [40, 4], [-38, 14], [16, 46]];
const YAVRU_AD = ['Minnoş', 'Pamuk', 'Tarçın', 'Fındık', 'Boncuk', 'Zeytin', 'Karamel', 'Şeker', 'Paşa', 'Duman', 'Limon', 'Biber', 'Mırmır', 'Lokum', 'Çakıl', 'Kömür'];
const USTA_SN = 3 * 3600;

export const Yenilik = {
  // ---------- mevsim ve hava ----------
  mevsim(now = Date.now()) { const s = DIYAR[this.diyar]?.mevsim; if (s) return MEVSIM.find((m) => m.id === s); return MEVSIM[Math.floor(gunNo(now) / 7) % 4]; },
  hava(now = Date.now()) {
    const blok = Math.floor(now / (3 * 3600e3)), r = tohum(blok), m = this.mevsim(now).id;
    if (m === 'kis') return r < .35 ? 'kar' : r < .45 ? 'sis' : 'acik';
    if (r < (m === 'ilkbahar' ? .35 : m === 'yaz' ? .1 : .22)) return 'yagmur';
    if (r < (m === 'yaz' ? .14 : .34)) return 'sis';
    if (r < (m === 'yaz' ? .2 : .44)) return 'firtina';
    return 'acik';
  },
  tarlaHiz(now = Date.now()) { const m = this.mevsim(now).id, h = this.hava(now); return (DIYAR[this.diyar]?.tarla || 1) * (m === 'yaz' ? 1.15 : 1) * (h === 'yagmur' ? 1.15 : 1); },
  dusmanHiz(now = Date.now()) { return (this.mevsim(now).id === 'kis' ? .9 : 1) * (this.hava(now) === 'kar' ? .92 : 1); },
  satisCarpan(k, now = Date.now()) { return this.yolSat(k) * (this.vergi?.().gelir || 1) * this.gunFiyat(k, now) * (this.mevsim(now).id === 'sonbahar' ? 1.1 : 1) * (this.festival(now) ? 1.2 : 1); },
  // ---------- günlük pazar fiyatı (0,75–1,35) ----------
  gunFiyat(k, now = Date.now()) { const i = Object.keys(RES).indexOf(k); return +(.75 + tohum(gunNo(now) * 31 + i * 7) * .6).toFixed(2); },
  // ---------- unvanlar ----------
  unvanNo() { const L = this.w.lvl || 1; let i = 0; while (i + 1 < UNVAN.length && L >= UNVAN[i + 1][0]) i++; return i; },
  unvan() { const i = this.unvanNo(); return { i, ad: UNVAN[i][1], sonraki: UNVAN[i + 1] || null, bonus: i }; },
  unvanKontrol() {
    const i = this.unvanNo(), w = this.w; if (w.unvanAl == null) { w.unvanAl = i; return; }
    while (w.unvanAl < i) { w.unvanAl++; const c = Math.max(1, w.castle), od = { konserve: 400 * (w.unvanAl + 1) * c, ...(w.unvanAl % 3 === 0 ? { anahtar: 1 } : {}) }; const got = this.give(od); this.emit('unvan', { i: w.unvanAl, ad: UNVAN[w.unvanAl][1], got }); }
  },
  // üretim bonusu: unvan (%1 her biri) ve usta bina (%20)
  ustaMi(b) { return (b.ust || 0) >= USTA_SN; },
  uretimCarpan(b) { return (1 + .01 * this.unvanNo() + this.eyBonus() + this.kartBonus() + this.mnBonus() + this.adaB('agac') + (this.hazineBonus?.() || 0) + (this.susBonus?.('uretim') || 0)) * (this.kuralMi('bereket') ? 1.15 : 1) * (b && this.ustaMi(b) ? 1.2 : 1) * (1 + (b ? this.yolE(b.t, 'hiz') : 0)); },
  orduCarpan() { return (1 + .01 * this.unvanNo() + this.eyBonus() + this.adaB('saray') + (this.hazineBonus?.() || 0) + (this.susBonus?.('ordu') || 0)) * (this.kuralMi('savasci') ? 1.12 : 1) * (this.mevsim().id === 'kis' && (this.res.pekmez || 0) >= 1 ? 1.05 : 1) * (this.w.sofraUntil > Date.now() ? 1 : 1); },
  ustaIlerle(b, dt) { if (b.w > 0 && !this.ustaMi(b)) { b.ust = (b.ust || 0) + dt * Math.min(3, b.w); if (this.ustaMi(b)) this.emit('usta', { b }); } },
  kaliteSans(b, k) { return .07 + (k ? this.uuSeviye(k) * .02 : 0) + (this.ustaMi(b) ? .05 : 0) + ((this.moral?.mut ?? 50) >= 70 ? .03 : 0); },
  // ---------- Kral Sofrası ikramı ----------
  sofraIkram(now) { if ((this.res.sofra || 0) < 1) return { ok: false, why: 'Kral Sofrası yok: Fırın\'da hazırla' }; this.res.sofra--; this.yaz('sofra', 1, 'Kahramanlara ikram'); this.w.sofraUntil = Math.max(now, this.w.sofraUntil || 0) + 3600e3; return { ok: true }; },
  sofraAktif(now = Date.now()) { return (this.w.sofraUntil || 0) > now; },
  // ---------- festival: her ayın ilk 3 günü ----------
  festival(now = Date.now()) { const d = new Date(now + 3 * 3600e3).getUTCDate(); return d <= 3; },
  festivalHazir(now = Date.now()) { return this.festival(now) && this.w.festGun !== gunNo(now); },
  festivalAl(now) { if (!this.festivalHazir(now)) return { ok: false, why: 'Bugünkü festival sandığını aldın' }; this.w.festGun = gunNo(now); const c = Math.max(1, this.w.castle); return { ok: true, got: this.give({ konserve: 300 * c, anahtar: 1, parca: 2 }) }; },
  // ---------- tüccar gemisi ----------
  tuccarGemi(now = Date.now()) {
    if (!this.done('liman').length) return null;
    const G = (this.w.tgemi ??= { next: now + 15 * 60e3 });
    if (G.until && !(G.offers && G.bought)) { G.until = 0; G.next = now; } // yarım kalmış kayıt: gemi yeniden gelir
    if (G.until && now > G.until) { G.until = 0; G.next = now + (6 + tohum(now / 1e5) * 5) * 3600e3; }
    if (!G.until && now >= G.next) {
      G.until = now + 3 * 3600e3; G.bought = []; const r = Math.floor(now / 1000), havuz = TG.map((t, i) => i).sort((a, b) => tohum(r + a) - tohum(r + b));
      G.offers = havuz.slice(0, 4); this.emit('tgemi', {});
    }
    return G.until > now ? G : null;
  },
  tgemiTeklif(i) { const t = TG[i], c = Math.max(1, this.w.castle); return { ...t, fiyat: t.f(c), ad: t.k === 'harita' ? 'Hazine haritası parçası' : (ITEMS[t.k] || RES[t.k])?.ad || t.k, img: t.k === 'harita' ? 'img/i-harita.png' : (ITEMS[t.k] || RES[t.k])?.img }; },
  tgemiAl(j, now) {
    const G = this.tuccarGemi(now); if (!G) return { ok: false, why: 'Gemi limanda değil' };
    const i = G.offers[j]; if (i == null || G.bought.includes(i)) return { ok: false, why: 'Bu satıldı' };
    const T = this.tgemiTeklif(i); if (!this.canAfford(T.fiyat)) return { ok: false, why: 'Yetmiyor', cost: true };
    this.pay(T.fiyat, 'Tüccar gemisi'); G.bought.push(i); this.w.stats.tgemi = (this.w.stats.tgemi || 0) + 1;
    if (T.k === 'harita') this.haritaParca(1); else this.give({ [T.k]: T.n });
    return { ok: true, T };
  },
  // ---------- hazine haritası ----------
  get harita() { return (this.w.harita ??= { n: 0 }); },
  haritaParca(n = 1) {
    const H = this.harita; if (H.x != null) return false;
    H.n = Math.min(4, H.n + n); this.emit('harita', { n: H.n });
    if (H.n >= 4) { const [x, z] = HAZINE_YER[Math.floor(Math.random() * HAZINE_YER.length)]; H.x = x; H.z = z; H.kaz = 0; this.emit('haritaTamam', { x, z }); }
    return true;
  },
  hazineKaz(now) {
    const H = this.harita; if (H.x == null) return null; const c = Math.max(1, this.w.castle);
    const got = this.give({ konserve: 1500 * c, anahtar: 2, kristal: 20 + c * 4, parca: 3 });
    this.w.harita = { n: 0 }; this.w.stats.hazine = (this.w.stats.hazine || 0) + 1; this.gainXp(60 + c * 5);
    return got;
  },
  // ---------- yavru kediler ----------
  yavruTick(now) {
    const w = this.w, Y = (w.yavru ??= []), max = Math.min(4, this.done('kedievi').length);
    w.yavruT ??= now + 2 * 3600e3;
    if (now >= w.yavruT) { if (Y.length < max) { const ad = YAVRU_AD[Math.floor(Math.random() * YAVRU_AD.length)]; Y.push({ ad, at: Math.min(now, w.yavruT), id: Date.now() % 1e9 + Y.length }); this.emit('yavru', { ad }); } w.yavruT = now + 4 * 3600e3; }
    for (let i = Y.length - 1; i >= 0; i--) {
      const y = Y[i]; if (now - y.at < 12 * 3600e3) continue;
      Y.splice(i, 1); w.stats.yavru = (w.stats.yavru || 0) + 1;
      const asker = w.stats.yavru % 2 === 0 && this.armyCount() < this.armyCap;
      if (asker) this.army.kilicli++; else w.popBonus = Math.min(30, (w.popBonus || 0) + 1);
      this.emit('yavruBuyudu', { ad: y.ad, asker });
    }
  },
  yavruAdla(i, ad) { const y = this.w.yavru?.[i]; if (!y) return; y.ad = String(ad).replace(/[<>&"]/g, '').slice(0, 14) || y.ad; },
  // ---------- başarımlar ----------
  basarimDurum(B) { const v = B.v(this), al = (this.w.bas ??= {})[B.id] ?? -1; let ulas = -1; B.t.forEach((t, i) => { if (v >= t) ulas = i; }); return { v, al, ulas, hazir: ulas > al }; },
  basarimHazir() { return BASARIM.filter((B) => this.basarimDurum(B).hazir).length; },
  basarimOdul(i) { const c = Math.max(1, this.w.castle); return { konserve: 250 * (i + 1) * (i + 1) * c, ...(i >= 1 ? { anahtar: i } : {}), ...(i >= 2 ? { kristal: 10 * i * Math.min(c, 10) } : {}) }; },
  basarimAl(id) {
    const B = BASARIM.find((x) => x.id === id), D = this.basarimDurum(B); if (!D.hazir) return { ok: false };
    const i = D.al + 1; this.w.bas[id] = i; return { ok: true, i, got: this.give(this.basarimOdul(i)) };
  },
  rozetler() { return BASARIM.map((B) => [B.id, (this.w.bas || {})[B.id] ?? -1]).filter(([, t]) => t >= 0).map(([id, t]) => `${id}:${t}`); },
  // ---------- kostümler ----------
  kostum() { const id = this.w.kostum || 'klasik'; return KOSTUM.find((k) => k.id === id) || KOSTUM[0]; },
  kostumSec(id) { const K = KOSTUM.find((k) => k.id === id); if (!K) return { ok: false }; if (!K.sart(this)) return { ok: false, why: `Kilitli: ${K.yazi}` }; this.w.kostum = id; return { ok: true, K }; },
  // her tikte: unvan, yavru, tüccar gemisi, kış işareti
  yenilikTick(now) {
    this.unvanKontrol(); this.yavruTick(now); this.tuccarGemi(now); this.adaGun(now);
    if (this.mevsim(now).id === 'kis') this.w.kisGordu = true;
  },
};
