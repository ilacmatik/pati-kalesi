// Pati Kalesi — v143: depo güvenliği (defter, emanet, ayrılan mal), kilit tutarlılığı, sipariş ihtiyacı,
// çeşitli kahraman/aksesuar maliyetleri, nüfus dengesi, onaylı inşaat bitişi ve eski kayıt düzeltmesi. Economy'ye karışır.
import { RES, B, GOODS, HEROES, MAX_CASTLE } from './data.js?v=174';
import { castleStep, LV } from './levels.js?v=174';

const GUN = 864e5, gunu = (t) => Math.floor((t + 3 * 3600e3) / GUN);
const deg = (k) => RES[k]?.fiyat || RES[k]?.deger || 1;
// kaynağı üreten bina
export const uretenBina = (k) => RES[k]?.from && B[RES[k].from] ? RES[k].from : Object.keys(B).find((t) => B[t].prod?.res === k || B[t].craft?.[k] || B[t].crops?.[k]) || null;
// elle seçilmedikçe satılmayan mallar: emek isteyen yemekler ve inşaat malzemeleri
export const DEGERLI = ['sofra', 'lokum', 'pasta', 'kek', 'borek', 'pekmez', 'recel', 'simit', 'balikekmek', 'firinbalik', 'ekmek', 'kalas', 'tugla', 'celik', 'cam', 'mucevher', 'cini'];
// tarifin kendi kale şartı (malzemesinin şartı ayrıca aranır)
const TARIF_KALE = { ekmek: 4, sofra: 6 };

const AMBAR = ['odun', 'tas', 'demir', ...GOODS.filter((k) => k !== 'sofra')];
export const Denge = {
  // ---------------- depo defteri: hangi ürün nereye gitti (bugün ve dün)
  yaz(k, n, neden) {
    if (!(n > 0)) return; const g = gunu(Date.now()), D = (this.w.defter ??= { g, b: {}, d: {} });
    if (D.g !== g) { D.d = D.g === g - 1 ? D.b : {}; D.b = {}; D.g = g; }
    const x = (D.b[k] ??= {}); x[neden] = Math.round(((x[neden] || 0) + n) * 10) / 10;
  },
  defterOku(k) { const D = this.w.defter, g = gunu(Date.now()); if (!D) return { bugun: [], dun: [] }; const L = (o) => Object.entries(o?.[k] || {}).sort((a, b) => b[1] - a[1]); return D.g === g ? { bugun: L(D.b), dun: L(D.d) } : { bugun: [], dun: D.g === g - 1 ? L(D.b) : [] }; },
  // ---------------- emanet: depoya sığmayan hediye ve ödüller silinmez, yer açılınca depoya girer
  ambarKoy(k, n) { if (n > 0) { const E = (this.w.emanet ??= {}); E[k] = (E[k] || 0) + n; } },
  get yedekAmbar() { return this.eserLv('ambar') > 0; }, // yedek mal nerede durur: Kraliyet Ambarı kuruluysa orada, değilse Kervansaray'da
  elde(k) { return this.yedekAmbar ? (this.res[k] || 0) + (this.w.emanet?.[k] || 0) : this.res[k] || 0; }, // harcanabilecek toplam
  emanetTick() {
    // v168: kervan ambarı. Depo sınırını aşan mal buraya geçer, depodan kullanıldıkça sınıra kadar geri gelir
    for (const k of AMBAR) { const f = Math.floor((this.res[k] || 0) - this.capOf(k)); if (f > 0) { this.res[k] -= f; this.ambarKoy(k, f); } }
    const E = this.w.emanet; if (!E) return;
    for (const k of Object.keys(E)) { const yer = Math.floor((k === 'konserve' ? this.konserveCap() : this.capOf(k)) - (this.res[k] || 0)); if (yer > 0) { const n = Math.min(yer, E[k]); this.res[k] = (this.res[k] || 0) + n; E[k] -= n; } if (!(E[k] > 0)) delete E[k]; }
  },
  // kendiliğinden satışta (raf doldurma, otomatik araba) dokunulmayacak miktar
  ayrilan(k) {
    if (k === 'sofra' || ['kalas', 'tugla', 'celik', 'cam', 'mucevher', 'cini'].includes(k)) return Infinity;
    return Math.max(this.ihtiyac(k), Math.ceil(this.capOf(k) * .1));
  },
  // ---------------- siparişlerin, mektubun ve toptancının istediği toplam
  ihtiyac(k) {
    let n = 0; for (const o of this.w.orders || []) n += o?.items?.[k] || 0;
    const L = this.w.mektup; if (L && L.until > Date.now()) n += L.items?.[k] || 0;
    const C = this.w.contract; if (C && !C.wait && C.k === k) n += C.n || 0;
    return n;
  },
  // ---------------- kilit: bir ürün bu kalede yapılabilir mi? null = açık, yoksa { kale } ya da { bina }
  kilit(k, derin = 0) {
    if (!RES[k] || k === 'konserve' || k === 'kilcik' || derin > 5) return null;
    const t = uretenBina(k), c = this.w.castle || 1; if (!t) return null;
    const kale = Math.max(B[t].castle || 1, B[t].crops?.[k]?.castle || 1, TARIF_KALE[k] || 1);
    if (kale > c) return { kale, k };
    let bina = this.done(t).length ? null : { bina: t, k };
    for (const a of Object.keys(B[t].craft?.[k]?.in || {})) { const x = this.kilit(a, derin + 1); if (x?.kale) return x; bina ??= x; }
    return bina;
  },
  acikMi(k) { return !this.kilit(k); },
  kilitYazi(k) { const x = this.kilit(k); return !x ? '' : x.kale ? `Kale ${x.kale}. seviyede açılır${x.k !== k ? ` (${RES[x.k].ad.toLowerCase()} ister)` : ''}` : `Önce ${B[x.bina].ad} kur`; },
  // yeni açılan ürünler bir kez duyurulur
  kilitKontrol() {
    const L = Object.keys(RES).filter((k) => GOODS.includes(k) && this.acikMi(k)), A = this.w.acikUrun;
    if (!A) { this.w.acikUrun = L; return; }
    const yeni = L.filter((k) => !A.includes(k)); if (yeni.length) { this.w.acikUrun = [...A, ...yeni]; this.emit('acildi', { L: yeni }); }
  },
  // sipariş adedi: işlenmiş ürün pahalıysa az istenir (78 lokum gibi yapılamayacak siparişler çıkmaz)
  istekKat(k) {
    if (k === 'odun' || k === 'tas') return 1.5; if (k === 'demir') return .35; if (k === 'sofra') return .03;
    const t = uretenBina(k); if (t && B[t].craft) return Math.max(.05, Math.min(.35, 3.2 / Math.pow(deg(k), .95)));
    return k === 'et' || k === 'cilek' ? .3 : k === 'bal' || k === 'uzum' || k === 'elma' || k === 'cay' || k === 'yumurta' ? .6 : 1;
  },
  // ---------------- maliyet malzemesi: her seviyede başka ürün ister, hep açık olanlardan seçer; adet ürünün değerine göre
  malzeme(L, n, hedefDeger) {
    const A = L.filter((k) => this.acikMi(k)), k = (A.length ? A : ['odun'])[n % Math.max(1, A.length)];
    return [k, Math.max(1, Math.min(Math.round(hedefDeger / deg(k)), Math.max(5, Math.floor(this.capOf(k) * .5))))];
  },
  // büyüme: ilk 10 seviye hızlı, sonra yumuşak
  buyume(n, a, b) { return Math.pow(a, Math.min(n, 10)) * Math.pow(b, Math.max(0, n - 10)); },

  // ---------------- nüfus: boştaki kediler inşaata yardım eder, kalabalık krallık daha çok asker besler
  imece() { return this.yapiAz(); },
  evFazla() { return this.pop > 20 && this.free > this.pop * .3; },
  nufusAsker() { return Math.floor(this.pop / 10); },

  // ---------------- inşaat bitince oyuncu onaylar; onaya kadar bina eski seviyesiyle üretmeye devam eder
  get otoOnay() { return this.w.otoOnay ?? (this.w.castle || 1) < 2; }, // ilk kalede (öğretici) kendiliğinden tamamlanır, sonra oyuncu onaylar
  bitenler() { const L = this.w.bld.filter((b) => b.bitti && !b.proje).map((b) => ({ tur: 'bina', b })); for (const [cat, P] of Object.entries(this.projeler)) if (P.bitti) L.push({ tur: 'proje', cat, P }); if (this.w.castleUp?.bitti) L.push({ tur: 'kale' }); return L; },
  onaylaBina(b, now) { if (!b?.bitti || b.proje) return false; delete b.bitti; this.finish(b, now); return true; },
  onaylaProje(cat, now) {
    const P = this.projeler[cat]; if (!P?.bitti) return false; delete this.projeler[cat];
    for (const id of P.ids) { const b = this.byId(id); if (b?.proje !== cat) continue; delete b.bitti; if (b.until) this.finish(b, now); delete b.proje; }
    this.emit('proje', { cat, bitti: true, n: P.ids.length, ids: P.ids }); return true;
  },
  onaylaKale() {
    const U = this.w.castleUp; if (!U?.bitti) return false;
    this.w.castle = U.to; this.w.castleUp = null; delete this.w.kaleH; this.evPts('insaat', 400); this.gainXp(60 * this.w.castle); this.emit('age', { castle: this.w.castle }); this.kilitKontrol(); return true;
  },
  hepsiniOnayla(now) { let n = 0; for (const x of this.bitenler()) n += (x.tur === 'bina' ? this.onaylaBina(x.b, now) : x.tur === 'proje' ? this.onaylaProje(x.cat, now) : this.onaylaKale()) ? 1 : 0; return n; },
  dengeTick(now) { this.emanetTick(); if ((this._kkT || 0) < now) { this._kkT = now + 2000; this.kilitKontrol(); } if (this.otoOnay && this.bitenler().length) this.hepsiniOnayla(now); },

  // ---------------- özel hediye: aynı kimlikli hediye bir hesaba bir kez girer
  ozelAl(o) {
    const id = String(o?.id || ''), A = (this.w.ozelAldi ??= {}); if (!id || A[id]) return null; A[id] = Date.now();
    const r = {}; for (const [k, v] of Object.entries(o.r || {})) if (RES[k] && v > 0) r[k] = Math.min(50, Math.floor(v)); return { got: this.give(r), r };
  },

  // ---------------- eski kayıt düzeltmesi: bir kez çalışır, oyuncunun malını silmez
  gocV143() {
    const w = this.w, G = (w.goc ??= {}); if (G.v143) return; G.v143 = 1;
    // kendiliğinden rafa çıkmış Kral Sofrası ve inşaat malzemesi depoya döner
    for (const r of w.carsi?.raf || []) if (r?.k && r.n > 0 && ['sofra', 'kalas', 'tugla', 'celik'].includes(r.k)) { this.res[r.k] = (this.res[r.k] || 0) + r.n; r.n = 0; delete r.k; }
    // yapılamayacak kadar büyük ya da kilitli ürün isteyen siparişler yenilenir
    const taban = Math.max(4, Math.min(70, this.cap * .1));
    (w.orders || []).forEach((o, i) => { if (o?.items && Object.entries(o.items).some(([k, n]) => !this.acikMi(k) || n > Math.max(2, this.istekKat(k) * taban * 1.6))) w.orders[i] = this.newOrder(); });
    if (w.mektup && Object.entries(w.mektup.items || {}).some(([k, n]) => !this.acikMi(k) || n > Math.max(3, this.istekKat(k) * this.cap * .2))) { const s = w.mektup.until; w.mektup = this.newLetter(Date.now()); w.mektup.until = s; }
    if (w.contract?.k && !this.acikMi(w.contract.k)) w.contract = null;
    w.acikUrun = GOODS.filter((k) => this.acikMi(k));
  },
};
// depo tavanı hiçbir zaman sıradaki kalenin istediğinden küçük olmasın
export function kaleIhtiyac(castle, k) { let m = 0; for (const L of [castle + 1, castle + 2]) if (L <= MAX_CASTLE) m = Math.max(m, castleStep(L)?.cost?.[k] || 0); return m; }
