// v158: Fetih haritası. Kalenin dışında 20 bölge: birliğini yolla, al, muhafız bırak. Bölgeler kendiliğinden ürün gönderir;
// yabancı toprağa komşu olanlara düşman bazen saldırır. İç bölgelere saldırılmaz.
import { RES, UNITS, B } from './data.js?v=181';
const SAAT = 3600e3, DK = 60e3;
// [kale, ad, arazi, ürün, bekçi, merkez x, y, komşular, sınır çizgisi]
export const BOLGE = [
  { ad: 'Papatya Çayırı', arazi: 'cayir', mal: 'havuc', dus: 'kopek', kale: 8, x: 13.3, y: 107.4, kom: [1, 7, 20], d: 'M2.6 86.1L1.9 88.2L1.8 90.9L3.4 98.8L3.4 100.6L2.0 105.5L2.0 108.8L0.6 112.0L1.2 112.9L3.1 113.5L3.4 116.6L2.2 119.2L1.6 125.4L9.0 125.4L16.2 127.4L21.4 127.2L25.1 121.6L26.6 117.4L26.6 115.5L25.0 112.2L26.0 107.8L25.4 106.2L23.5 104.2L22.5 100.9L22.4 95.2L22.9 91.1L22.4 89.1L19.2 87.8L11.2 87.8Z' },
  { ad: 'Söğütlü Dere', arazi: 'cayir', mal: 'balik', dus: 'kilicli', kale: 9, x: 34.0, y: 99.0, kom: [0, 2, 6, 7, 20], d: 'M49.5 89.4L43.4 88.4L40.2 87.2L36.5 87.4L32.4 86.8L27.0 84.5L26.2 84.5L24.9 85.5L22.5 88.9L23.0 91.1L22.5 99.4L23.5 104.0L25.5 106.2L26.1 107.8L25.1 112.2L26.8 115.5L26.8 117.4L25.5 121.0L27.0 119.4L31.8 116.1L34.5 110.9L35.9 109.5L38.4 108.1L43.1 107.2L46.4 105.6L46.2 97.6L48.6 92.4Z' },
  { ad: 'Değirmen Tepesi', arazi: 'cayir', mal: 'bugday', dus: 'tilki', kale: 10, x: 60.6, y: 99.2, kom: [1, 3, 5, 6, 20], d: 'M51.9 85.4L49.6 89.2L48.2 93.6L46.5 97.0L46.5 105.6L48.5 106.1L52.1 105.5L55.8 106.5L57.4 107.9L58.1 110.6L58.9 111.8L61.2 112.9L66.2 113.9L69.1 116.1L72.9 118.0L73.0 115.8L70.9 111.9L71.1 105.5L71.8 103.2L71.8 99.6L72.5 95.6L70.8 92.9L70.4 88.2L61.8 85.5L54.4 86.0Z' },
  { ad: 'Meşe Ormanı', arazi: 'orman', mal: 'odun', dus: 'rakun', kale: 11, x: 84.7, y: 104.7, kom: [2, 4, 5, 20], d: 'M91.6 84.6L86.6 86.1L82.4 88.6L79.9 88.5L76.0 86.2L72.1 86.8L70.5 88.2L70.9 92.9L72.6 95.6L71.9 99.6L71.9 103.2L71.2 105.5L71.0 111.9L73.1 115.8L73.1 118.5L75.1 120.8L76.1 123.1L79.9 125.0L84.6 125.2L87.9 123.9L92.5 124.5L95.5 123.5L97.4 104.2L97.5 98.0L98.8 95.2L98.8 92.1L99.8 88.8L96.9 88.5L94.1 87.2Z' },
  { ad: 'Kuzgun Kayası', arazi: 'dag', mal: 'tas', dus: 'kuzgun', kale: 12, x: 86.3, y: 76.3, kom: [3, 5, 11], d: 'M77.8 62.8L77.1 65.9L74.5 72.1L75.5 75.4L75.1 80.9L76.0 83.4L76.0 86.1L79.9 88.4L81.6 88.6L84.1 87.8L86.6 86.0L91.6 84.5L94.1 87.1L96.9 88.4L99.8 88.6L99.1 84.5L98.0 81.8L96.9 74.8L96.9 71.5L98.0 68.8L98.1 66.2L95.0 66.5L91.5 67.9L90.0 68.0L82.4 62.5L79.5 62.2Z' },
  { ad: 'Bal Vadisi', arazi: 'orman', mal: 'bal', dus: 'ayi', kale: 13, x: 63.6, y: 74.5, kom: [2, 3, 4, 6, 10, 11], d: 'M77.5 62.8L75.5 61.8L72.0 61.1L66.9 63.6L60.9 64.6L53.9 62.4L53.6 64.4L50.6 67.5L49.2 70.8L49.5 75.5L52.1 79.8L52.1 80.9L51.2 82.9L51.8 85.1L54.4 85.9L61.8 85.4L70.4 88.1L72.1 86.6L75.8 86.2L75.9 83.4L75.0 80.9L75.4 75.4L74.4 72.1L77.0 65.9Z' },
  { ad: 'Eski Köprü', arazi: 'cayir', mal: 'yumurta', dus: 'buldok', kale: 14, x: 38.7, y: 75.9, kom: [1, 2, 5, 7, 9, 10], d: 'M53.8 62.4L51.0 61.8L47.9 65.1L46.0 65.9L41.9 65.8L39.1 65.1L33.1 65.8L30.2 64.0L27.4 63.6L24.0 71.5L24.1 73.1L26.8 81.1L26.9 83.1L26.4 84.4L28.1 84.6L32.4 86.6L36.5 87.2L40.2 87.1L43.4 88.2L49.5 89.2L51.8 85.4L51.1 82.9L52.0 80.9L52.0 79.8L49.4 75.5L49.1 70.8L50.5 67.5L53.5 64.4Z' },
  { ad: 'Çamlı Geçit', arazi: 'orman', mal: 'kalas', dus: 'kirpi', kale: 16, x: 14.2, y: 75.5, kom: [0, 1, 6, 8], d: 'M27.2 63.5L25.4 62.1L18.6 65.8L16.1 66.0L14.8 65.4L12.8 63.4L11.2 62.8L9.8 62.8L5.4 63.8L4.1 64.6L2.9 66.8L0.5 67.0L2.0 71.5L2.1 74.9L3.1 77.8L3.9 82.4L3.8 84.1L2.6 86.0L11.2 87.6L19.2 87.6L22.4 89.0L24.8 85.5L26.4 84.2L26.8 83.1L26.5 80.5L24.0 73.1L23.9 71.5Z' },
  { ad: 'Kızıl Kum', arazi: 'col', mal: 'uzum', dus: 'sapanci', kale: 18, x: 11.8, y: 53.6, kom: [7, 9, 15], d: 'M0.2 41.8L0.0 49.6L0.9 51.2L1.2 53.6L0.6 59.2L0.0 61.4L0.0 65.9L0.5 66.9L2.6 66.8L4.6 64.0L9.0 62.8L11.8 62.8L15.1 65.5L17.8 65.9L25.4 62.0L25.1 59.9L23.4 56.0L23.9 51.0L22.9 47.9L24.8 44.9L16.0 42.9L12.6 42.8L9.1 41.5L7.1 41.5L4.6 42.1L2.9 42.0L0.9 41.2Z' },
  { ad: 'Vaha', arazi: 'col', mal: 'elma', dus: 'tilki', kale: 20, x: 37.7, y: 54.6, kom: [6, 8, 10, 14], d: 'M23.1 47.4L24.0 51.0L23.6 56.5L25.2 59.9L25.5 62.0L27.4 63.5L30.2 63.9L33.1 65.6L39.1 65.0L41.9 65.6L46.0 65.8L47.9 65.0L50.9 61.8L50.9 55.8L53.4 53.6L53.6 52.5L49.9 49.6L49.1 46.0L47.9 44.8L43.5 44.4L37.1 44.9L32.5 44.4L27.8 44.8L26.1 43.9L24.9 44.9Z' },
  { ad: 'Demir Dağı', arazi: 'dag', mal: 'demir', dus: 'kostebek', kale: 22, x: 61.8, y: 52.6, kom: [5, 6, 9, 11, 13, 14], d: 'M51.5 40.0L49.2 45.1L49.5 48.4L50.6 50.2L53.6 52.2L53.8 53.1L51.0 55.8L51.0 61.6L54.8 62.2L56.5 63.4L59.2 63.8L60.9 64.5L62.5 64.5L67.6 63.2L72.2 61.0L71.9 59.4L73.1 56.6L72.2 52.2L74.5 49.9L75.2 47.2L75.2 44.6L72.5 42.5L70.5 42.4L69.2 42.9L66.4 45.2L64.6 46.0L63.0 46.1L62.0 45.8L60.1 43.4L56.6 42.8L55.2 40.8Z' },
  { ad: 'Sisli Bataklık', arazi: 'orman', mal: 'cay', dus: 'kaplumbaga', kale: 24, x: 86.6, y: 54.3, kom: [4, 5, 10, 12], d: 'M75.4 44.6L75.4 47.2L74.6 49.9L72.4 52.2L72.4 53.5L73.2 55.8L73.0 57.4L72.0 59.4L72.4 61.0L75.5 61.6L77.6 62.8L79.5 62.1L82.4 62.4L90.0 67.9L91.5 67.8L95.0 66.4L98.1 66.1L98.0 62.2L96.6 52.5L99.1 47.1L98.5 43.0L88.2 42.8L83.0 44.8L80.5 44.8L77.6 43.9Z' },
  { ad: 'Kristal Mağara', arazi: 'kristal', mal: 'kristal', dus: 'yarasa', kale: 26, x: 87.9, y: 31.3, kom: [11, 13, 19], d: 'M93.6 18.4L90.5 17.1L88.5 17.1L81.4 20.8L77.8 21.0L78.9 24.2L80.4 26.6L80.5 27.8L78.6 31.4L78.8 39.1L77.4 43.8L82.0 44.8L84.4 44.2L86.6 43.0L88.2 42.6L98.5 42.9L96.5 36.6L96.9 32.5L96.6 25.9L97.6 21.6Z' },
  { ad: 'Taş Ocakları', arazi: 'dag', mal: 'tugla', dus: 'koc', kale: 28, x: 65.7, y: 31.3, kom: [10, 12, 14, 18, 19], d: 'M51.1 23.0L52.8 27.8L51.8 32.4L53.2 35.8L53.1 36.9L51.5 39.9L55.2 40.6L56.6 42.6L60.1 43.2L62.0 45.6L63.0 46.0L65.4 45.6L70.5 42.2L72.5 42.4L75.2 44.5L77.2 43.8L78.6 39.1L78.5 31.4L80.1 28.8L80.4 27.2L78.8 24.2L77.6 21.0L75.5 18.8L68.8 20.0L67.6 19.5L65.4 17.0L63.5 16.5L60.4 18.5L56.6 19.9L54.0 21.8Z' },
  { ad: 'Kervan Durağı', arazi: 'col', mal: 'peynir', dus: 'rakun', kale: 30, x: 39.9, y: 33.5, kom: [9, 10, 13, 15, 17, 18], d: 'M51.0 22.9L47.5 20.1L44.4 19.8L42.2 20.8L38.6 23.9L35.8 24.8L32.2 24.8L29.2 23.0L27.1 23.0L28.4 25.8L28.5 28.0L28.0 30.6L26.1 35.1L26.1 37.0L26.8 39.0L26.1 43.8L27.8 44.6L31.0 44.2L36.1 44.8L38.9 44.4L47.0 44.4L48.2 44.9L49.1 45.9L49.2 44.6L51.5 39.1L53.1 36.5L52.9 34.9L51.6 32.4L52.6 28.5L52.5 26.9Z' },
  { ad: 'Güneş Tapınağı', arazi: 'col', mal: 'cam', dus: 'kralbuldok', kale: 32, x: 15.4, y: 32.2, kom: [8, 14, 16, 17], d: 'M5.6 21.9L4.1 24.1L3.4 27.0L3.5 32.8L2.9 37.2L0.8 41.1L3.9 42.0L9.1 41.4L12.6 42.6L16.0 42.8L24.5 44.8L26.0 43.9L26.6 40.4L26.0 35.1L27.6 31.4L28.4 28.0L28.2 25.8L27.1 23.1L23.9 21.4L19.0 21.8L12.6 21.2L9.6 20.1L8.2 20.2Z' },
  { ad: 'Kar Yaylası', arazi: 'kar', mal: 'et', dus: 'kartal', kale: 34, x: 10.9, y: 11.2, kom: [15, 17], d: 'M1.2 0.0L1.2 3.5L0.1 8.0L0.5 13.1L0.0 16.0L0.8 18.0L2.4 20.4L2.4 23.8L3.2 26.9L4.0 24.1L5.1 22.2L8.6 20.0L12.6 21.1L19.0 21.6L23.8 21.2L21.6 16.9L21.2 7.0L20.6 3.0L19.9 1.2L17.1 1.4L11.5 0.0Z' },
  { ad: 'Buzul Geçidi', arazi: 'kar', mal: 'celik', dus: 'mamut', kale: 36, x: 34.3, y: 11.8, kom: [14, 15, 16, 18], d: 'M20.0 1.2L20.8 3.0L21.4 7.0L21.8 16.9L24.0 21.4L26.9 22.9L29.2 22.9L31.8 24.5L34.9 24.8L38.6 23.8L43.5 19.9L45.1 19.6L47.2 20.0L46.2 18.2L46.5 11.8L48.6 9.0L48.6 4.9L49.5 3.0L48.0 1.6L46.8 1.0L41.4 1.4L38.5 3.2L34.9 3.6L27.5 0.2Z' },
  { ad: 'Yıldız Gölü', arazi: 'kar', mal: 'yildiz', dus: 'kurtkral', kale: 38, x: 60.8, y: 11.9, kom: [13, 14, 17, 19], d: 'M49.5 3.1L48.8 4.9L49.0 8.2L46.6 11.8L46.4 18.2L47.4 20.0L50.9 22.8L54.0 21.6L55.9 20.1L58.9 19.1L63.5 16.4L65.4 16.9L67.6 19.4L68.8 19.9L75.5 18.6L75.8 16.1L74.9 11.1L76.0 9.0L76.1 7.5L72.5 4.0L67.4 3.2L63.2 3.4L60.1 4.1L57.0 3.4L52.2 4.0Z' },
  { ad: 'Ejder Zirvesi', arazi: 'kristal', mal: 'mucevher', dus: 'firtina', kale: 40, x: 86.8, y: 11.4, kom: [12, 13, 18], d: 'M96.8 2.6L90.8 5.1L87.8 5.0L81.6 2.9L75.1 2.9L72.8 3.9L72.8 4.4L76.2 7.5L76.1 9.0L75.0 11.1L75.9 16.1L75.6 18.8L76.2 19.8L77.6 20.9L80.4 20.9L87.8 17.2L90.5 17.0L93.6 18.2L97.8 21.5L98.6 19.6L98.5 15.8L99.9 12.4L99.9 7.4L97.9 5.2Z' },
];
export const YURT = { x: 49.7, y: 118.2, d: 'M79.9 125.1L78.9 124.4L76.6 123.8L75.0 120.8L72.2 117.6L69.1 116.2L66.2 114.0L61.2 113.0L58.9 111.9L58.0 110.6L57.2 107.9L56.0 106.8L52.1 105.6L48.5 106.2L46.2 105.8L43.1 107.4L38.4 108.2L35.4 110.0L31.9 116.1L26.5 120.0L21.5 127.2L24.9 127.9L29.4 127.9L31.1 126.6L35.2 125.4L40.2 125.5L43.1 124.4L47.9 125.0L50.5 124.1L53.5 123.9L63.4 124.9L70.5 127.9L73.6 127.9Z' }; // 20: bizim krallık
export const BOLGE_MAX = 5, FETIH_KALE = BOLGE[0].kale;
const kis = (v, a, b) => Math.max(a, Math.min(b, v));

export const FetihEko = {
  get fetih() { return (this.w.fetih ??= { b: {}, yol: null, sal: null, sonraki: 0, rap: [] }); },
  bolgem(i) { return this.w.fetih?.b[i] || null; },
  get bolgeSay() { return Object.keys(this.w.fetih?.b || {}).length; },
  fetihAsker() { const F = this.w.fetih; if (!F) return 0; let n = 0; for (const x of Object.values(F.b)) n += this.armyCount(x.gar); return n + (F.yol ? this.armyCount(F.yol.units) : 0); },
  fetihGuc(U) { let a = 0; for (const [k, n] of Object.entries(U)) if (n > 0 && UNITS[k]) { const s = this.unitStats(k); a += n * (s.hp * .25 + s.dmg * 3 * (k === 'topcu' ? 1.6 : 1)) / 10; } return Math.round(a); },
  // tam ordunun gücü kabaca 16 × kale^2,6: bölge, kendi kalesindeki ordunun %40'ını ister. Kaybedilen bölge daha kolay geri alınır
  bolgeGuc(i) { return Math.round(16 * .4 * Math.pow(BOLGE[i].kale, 2.6) * (this.w.fetih?.eski?.[i] ? .65 : 1)); },
  bolgeSinir(i) { return BOLGE[i].kom.some((j) => j < 20 && !this.bolgem(j)); },
  bolgeDurum(i) { const R = BOLGE[i]; if (this.bolgem(i)) return 'bizim'; if (!R.kom.some((j) => j === 20 || this.bolgem(j))) return 'uzak'; return this.w.castle < R.kale ? 'kilit' : 'acik'; },
  surMul(i) { return 1 + .15 * ((this.bolgem(i)?.lv || 1) - 1); },
  bolgeSav(i) { const x = this.bolgem(i); return x ? Math.round(this.fetihGuc(x.gar) * this.surMul(i)) : 0; },
  // saatte gelen adet (konserve değeri kale^1,6 ile büyür)
  bolgeGelir(i, lv = this.bolgem(i)?.lv || 1) { const R = BOLGE[i], M = RES[R.mal]; return 45 * Math.pow(R.kale, 1.6) * (1 + .3 * (lv - 1)) / (M.fiyat || M.deger || 400); },
  // v172: istenen mal, bölge alınabildiği kalede yapılabilen mal olsun: 8-10. kale çelik+tuğla, 11-27 çelik+cam, 28 ve üstü çini
  bolgeUcret(i) { const l = this.bolgem(i)?.lv || 1, k = BOLGE[i].kale; return { konserve: Math.round(9 * Math.pow(k, 2.8) * l / 100) * 100, ...(l < 3 ? { kalas: 10 * l + k, tugla: 10 * l + k } : ((n) => k >= B.cini.castle ? { cini: n } : { celik: 5 * n, ...(k >= B.cam.castle ? { cam: 3 * n } : { tugla: 12 * n }) })(3 * (l - 2) + Math.round(k / 8))) }; },
  bolgeYukselt(i) { const x = this.bolgem(i); if (!x) return { ok: false }; if (x.lv >= BOLGE_MAX) return { ok: false, why: 'En yüksek seviye' }; const c = this.bolgeUcret(i); if (!this.canAfford(c)) return { ok: false, why: 'Malzeme yetmiyor', cost: true }; this.pay(c, 'Bölge güçlendirme'); x.lv++; this.gainXp(30); return { ok: true, lv: x.lv }; },
  // ordunun oranı (her türden aynı pay)
  orduPay(o) { const U = {}; for (const k in UNITS) { const n = Math.floor((this.army[k] || 0) * o); if (n > 0) U[k] = n; } return U; },
  fetihSans(U, i) { return kis((this.fetihGuc(U) / Math.max(1, this.bolgeGuc(i)) - .9) / .2, 0, 1); },
  // kesin kazandıran en küçük pay
  fetihOneri(i) { for (let p = 5; p <= 100; p += 5) if (this.fetihSans(this.orduPay(p / 100), i) >= 1) return p; return 100; },
  fetihSure(i) { return (10 + 2 * i) * DK; },
  fetihGonder(i, pay, now) {
    const F = this.fetih, D = this.bolgeDurum(i); if (F.yol) return { ok: false, why: 'Fetih ordusu zaten yolda' }; if (D === 'uzak') return { ok: false, why: 'Önce komşu bir bölgeyi al' }; if (D === 'kilit') return { ok: false, why: `${BOLGE[i].kale}. kalede açılır` }; if (D === 'bizim') return { ok: false, why: 'Bu bölge zaten senin' };
    const U = this.orduPay(pay / 100); if (!this.armyCount(U)) return { ok: false, why: 'Orduda asker yok: önce kışlada eğit' };
    for (const [k, n] of Object.entries(U)) this.army[k] -= n; F.yol = { i, units: U, at: now, until: now + this.fetihSure(i) }; return { ok: true, sure: this.fetihSure(i) / 1000 };
  },
  fetihGeri(now) { const F = this.fetih; if (!F.yol) return { ok: false }; for (const [k, n] of Object.entries(F.yol.units)) this.army[k] = (this.army[k] || 0) + n; F.yol = null; return { ok: true }; },
  // d: +1 / -1 → kaledeki ordudan (ya da muhafızdan) onda bir kadar asker; en az 5
  muhafiz(i, d) {
    const x = this.bolgem(i); if (!x) return { ok: false }; const kay = d > 0 ? this.army : x.gar, top = this.armyCount(kay); if (!top) return { ok: false, why: d > 0 ? 'Kalede asker kalmadı' : 'Muhafız yok' };
    let kal = Math.min(top, Math.max(5, Math.round(top / 10))), n = 0; const L = Object.keys(UNITS).filter((k) => kay[k] > 0).sort((a, b) => kay[b] - kay[a]), o = Math.min(1, kal / top);
    for (const k of L) { const m = Math.min(kal, Math.ceil(kay[k] * o)); if (!m) continue; kay[k] -= m; if (d > 0) x.gar[k] = (x.gar[k] || 0) + m; else { this.army[k] = (this.army[k] || 0) + m; if (!x.gar[k]) delete x.gar[k]; } kal -= m; n += m; } return { ok: true, n };
  },
  fetihYara(U, oran) { const S = { kalan: {}, yarali: 0, kayip: 0 }; for (const [k, n] of Object.entries(U)) { const l = Math.min(n, Math.round(n * oran)); if (n - l) S.kalan[k] = n - l; for (let j = 0; j < l; j++) { this.army[k] = (this.army[k] || 0) + 1; const r = this.hurtUnit(k); if (r === 'yarali') S.yarali++; else if (r === 'kayip') S.kayip++; } } return S; },
  fetihBitir(now) {
    const F = this.fetih, Y = F.yol, i = Y.i, g = this.bolgeGuc(i), a = this.fetihGuc(Y.units), win = a >= g * (.9 + Math.random() * .2), S = this.fetihYara(Y.units, kis(g / Math.max(1, a) * (win ? .22 : .5), .03, .7)); F.yol = null; let odul = null;
    if (win) {
      // muhafız: olası bir saldırıyı rahat karşılayacak kadarı kalır, gerisi eve döner
      const kg = this.fetihGuc(S.kalan), pay = kis(this.akinGuc(i) * 1.35 / Math.max(1, kg), .1, 1), gar = {}; for (const [k, n] of Object.entries(S.kalan)) { const m = Math.min(n, Math.ceil(n * pay)); if (m) gar[k] = m; if (n - m) this.army[k] = (this.army[k] || 0) + n - m; }
      const ilk = !F.gor?.[i]; (F.gor ??= {})[i] = 1; F.b[i] = { lv: F.eski?.[i] || 1, gar, at: now }; if (F.eski) delete F.eski[i];
      odul = this.give(ilk ? { konserve: Math.round(18 * Math.pow(BOLGE[i].kale, 2.3)), parca: 4 + Math.floor(i / 2), anahtar: 1, h60: 1 } : { konserve: Math.round(4 * Math.pow(BOLGE[i].kale, 2.3)) }); this.gainXp(60 + 10 * i); F.sonraki ||= now + 4 * SAAT; this.hedefSay('sefer', 1);
    } else for (const [k, n] of Object.entries(S.kalan)) this.army[k] = (this.army[k] || 0) + n;
    this.fetihRapor({ tur: 'fetih', i, win, a, g, yarali: S.yarali, kayip: S.kayip, odul, at: now });
  },
  fetihRapor(r) { const F = this.fetih; F.rap.unshift(r); F.rap.length = Math.min(F.rap.length, 5); this.emit('fetih', r); },
  akinGuc(i) { return Math.round(16 * .4 * Math.pow(BOLGE[i].kale, 2.6) * .55); },
  akinBasla(now, rast = Math.random) {
    const F = this.fetih, L = Object.keys(F.b).map(Number).filter((i) => this.bolgeSinir(i)); if (L.length < 1 || this.bolgeSay < 2) return false;
    const i = L[Math.floor(rast() * L.length)], S = { i, at: now, until: now + 2 * SAAT, guc: Math.round(this.akinGuc(i) * (.8 + rast() * .5)) }; F.sal = S; this.emit('fetihAkin', S); return true;
  },
  akinBitir(now) {
    const F = this.fetih, S = F.sal, x = F.b[S.i]; F.sal = null; F.sonraki = now + (6 + Math.random() * 3) * SAAT; if (!x) return;
    const sav = this.bolgeSav(S.i), win = sav >= S.guc * (.95 + Math.random() * .1); let odul = null, Y;
    if (win) { Y = this.fetihYara(x.gar, kis(S.guc / Math.max(1, sav) * .15, .02, .3)); x.gar = Y.kalan; odul = this.give({ konserve: Math.round(6 * Math.pow(BOLGE[S.i].kale, 2.3)), kilcik: 10 + BOLGE[S.i].kale * 3 }); this.gainXp(40); }
    else { Y = this.fetihYara(x.gar, .5); for (const [k, n] of Object.entries(Y.kalan)) this.army[k] = (this.army[k] || 0) + n; (F.eski ??= {})[S.i] = x.lv; delete F.b[S.i]; }
    this.fetihRapor({ tur: 'akin', i: S.i, win, a: sav, g: S.guc, yarali: Y.yarali, kayip: Y.kayip, odul, at: now });
  },
  // from: son sayım; ürün doğrudan depoya girer. Yeni akın yalnız oyun açıkken başlar
  fetihTick(from, now, offline) {
    const F = this.w.fetih; if (!F) return; const dt = Math.max(0, now - from) / SAAT;
    if (dt > 0) for (const i in F.b) { const R = BOLGE[i], v = this.bolgeGelir(+i) * dt; if (R && (this.res[R.mal] || 0) < this.capOf(R.mal)) this.res[R.mal] = Math.min(this.capOf(R.mal), (this.res[R.mal] || 0) + v); }
    if (F.yol && F.yol.until <= now) this.fetihBitir(now); if (F.sal && F.sal.until <= now) this.akinBitir(now);
    if (!offline && !F.sal && F.sonraki && now >= F.sonraki) { if (!this.akinBasla(now)) F.sonraki = now + SAAT; }
  },
};
