// Pati Kalesi — ekonomi dengesi (Economy'ye karışır): konserve kasası ve Kraliyet Hazinesi, vergi ve bütçe,
// fazla asker maaşı, depo uyarısı, ürün ustalığı, kervan seferleri, mini oyun ödülleri, kralın günlüğü.
import { RES, B, UNITS, GOODS, MAX_CASTLE, MAX_LV } from './data.js?v=171';
import { castleStep, LV } from './levels.js?v=171';
import { gunNo } from './yenilik.js?v=171';

const SAAT = 3600e3;
// Kraliyet Hazinesi: kasaya sığmayan konserve buraya akar; her seviye kalıcı +%0,5 üretim ve ordu gücü
export const HAZINE = { taban: 50000, kat: 1.45, max: 60, bonus: .005 };
export const VERGI = {
  dusuk: { ad: 'Düşük', ikon: '🙂', gelir: .85, moral: 10, yazi: 'Satış geliri %15 az, kediler mutlu (+10 moral)' },
  orta: { ad: 'Orta', ikon: '😐', gelir: 1, moral: 0, yazi: 'Dengeli' },
  yuksek: { ad: 'Yüksek', ikon: '😾', gelir: 1.25, moral: -12, yazi: 'Satış geliri %25 fazla, kediler huysuz (−12 moral)' },
};
export const KERVAN = [
  { id: 'koy', ad: 'Komşu Köy', ikon: '🏘', saat: 1, carpan: 1.3, risk: .12 },
  { id: 'sehir', ad: 'Liman Şehri', ikon: '🏙', saat: 3, carpan: 1.55, risk: .25 },
  { id: 'baskent', ad: 'Başkent', ikon: '🏰', saat: 6, carpan: 1.85, risk: .4 },
];
// ürün ustalığı: zor (değerli) ürünlerde daha az adet yeter. hedef(i) = 600 · 3^i / değer^0,6
export const USTALIK = { taban: 600, kat: 3, us: .6, seviye: 5, hiz: .05, kalite: .02 };
export const UST_AD = ['Acemi', 'Çırak', 'Kalfa', 'Usta', 'Üstat', 'Efsane'];
const deger = (k) => RES[k]?.fiyat || RES[k]?.deger || 1;

export const Ekonomi2 = {
  // ---------- konserve kasası ----------
  // kasa: önündeki en pahalı yükseltmenin 2 katı (biriktirmek hep mümkün), banka her seviyede +%10
  // v153: eskiden binanın olabileceği en yüksek seviyeye bakıyordu (25. kalede 405 milyar), kasa hiç dolmuyordu. Artık gerçekten sıradaki seviyeye bakar
  konserveCap() {
    const c = this.w.castle || 1, an = `${c}:${this.w.bld.reduce((s, b) => s + b.lv, 0)}:${this.w.bld.length}`;
    if (this._capC !== an) {
      let mx = castleStep(Math.min(MAX_CASTLE, c + 1))?.cost?.konserve || 0;
      for (const t of Object.keys(B)) { if (!B[t].lv || (B[t].castle || 1) > c) continue; const lv = Math.max(0, ...this.done(t).map((b) => b.lv)); mx = Math.max(mx, LV.info(t, Math.min(LV.max(t), c + 2, lv + 1)).cost.konserve || 0); }
      this._capC = an; this._capT = Math.max(20000, mx * 2);
    }
    return Math.round(this._capT * (1 + .1 * this.lvOf('banka')));
  },
  get hzn() { return (this.w.hzn ??= { fon: 0, lv: 0, top: 0 }); },
  hazineMaliyet(lv) { return Math.round(HAZINE.taban * Math.pow(HAZINE.kat, lv)); },
  hazineBonus() { return this.hzn.lv * HAZINE.bonus; },
  hazineEkle(n) {
    const H = this.hzn; H.fon += n; H.top += n; let up = 0;
    while (H.lv < HAZINE.max && H.fon >= this.hazineMaliyet(H.lv)) { H.fon -= this.hazineMaliyet(H.lv); H.lv++; up++; }
    if (H.lv >= HAZINE.max) H.fon = Math.min(H.fon, this.hazineMaliyet(H.lv)); return up;
  },
  kasaTick(now) {
    const cap = this.konserveCap(), fazla = Math.floor((this.res.konserve || 0) - cap); if (this.w.kasaMuh == null) this.w.kasaMuh = fazla > 0 && now ? now + 3 * 864e5 : 0; // v153: sınır daraldı, elinde fazlası olana 3 gün süre
    if (fazla <= 0 || now < this.w.kasaMuh) return;
    this.res.konserve = cap; const ilk = !this.w.hzn, up = this.hazineEkle(fazla);
    const B0 = this.butce; B0.hazine = (B0.hazine || 0) + fazla;
    if (ilk && fazla > cap) this.emit('hazineKuruldu', { n: fazla, lv: this.hzn.lv });
    else if (up) this.emit('hazineSeviye', { lv: this.hzn.lv });
  },
  // ---------- vergi ve bütçe ----------
  vergi() { const v = VERGI[this.w.vergi] || VERGI.orta, l = this.lvOf?.('vergid') || 0; return l ? { ...v, gelir: v.gelir * (1 + this.vergiDaireGelir()), moral: v.moral < 0 ? Math.min(0, v.moral + l) : v.moral } : v; },
  get butce() {
    const hf = Math.floor(gunNo(Date.now()) / 7), B0 = (this.w.butce ??= { hf, gelir: 0, gider: 0, hazine: 0, son: this.res.konserve || 0 });
    if (B0.hf !== hf) { this.w.butceOnce = { gelir: B0.gelir, gider: B0.gider, hazine: B0.hazine }; Object.assign(B0, { hf, gelir: 0, gider: 0, hazine: 0 }); }
    return B0;
  },
  butceTick() { const B0 = this.butce, d = (this.res.konserve || 0) - B0.son; if (d > 0) B0.gelir += d; else B0.gider -= d; B0.son = this.res.konserve || 0; },
  karliBinalar() {
    const o = {};
    for (const b of this.w.bld) { const d = B[b.t]; if (b.lv < 1 || !d.prod || !(b.w > 0)) continue; const v = 60 / this.every(b) * b.w * deger(d.prod.res); o[b.t] = (o[b.t] || 0) + v; }
    return Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 5);
  },
  // ---------- fazla asker maaşı ----------
  maasTick(from, now) {
    const fazla = this.armyCount() - this.armyCap; if (fazla <= 0) { this.w.maas = 0; return; }
    const saat = Math.min(12, (now - from) / SAAT), borc = fazla * 3 * Math.max(1, this.w.castle) * saat;
    this.w.maas = (this.w.maas || 0) + borc; const ode = Math.floor(this.w.maas); if (ode < 1) return;
    if ((this.res.konserve || 0) >= ode) { this.res.konserve -= ode; this.yaz('konserve', ode, 'Fazla asker maaşı'); this.w.maas -= ode; return; }
    // maaş ödenemedi: bir fazla asker krallıktan ayrılır
    this.w.maas = 0; const k = Object.keys(this.army).sort((a, b) => this.army[b] - this.army[a])[0]; if (this.army[k] > 0) { this.army[k]--; this.emit('maas', { k }); }
  },
  maasSaatlik() { const f = this.armyCount() - this.armyCap; return f > 0 ? f * 3 * Math.max(1, this.w.castle) : 0; },
  // ---------- depo uyarısı ----------
  depoDurum() {
    const t = Date.now(); if (this._dd && t - this._ddT < 2000) return this._dd; this._ddT = t; return (this._dd = this._depoDurum());
  },
  _depoDurum() {
    const lv = this.lvOf('depo'), geri = lv < (this.w.castle || 1) - 1, dolu = Object.keys(RES).filter((k) => k !== 'konserve' && this.capOf && (this.res[k] || 0) >= this.capOf(k) * .98 && (this.res[k] || 0) > 0);
    return { geri, dolu, uyar: geri || dolu.length >= 3 };
  },
  // ---------- ürün ustalığı ----------
  uuHedef(k, i) { return Math.max(5, Math.ceil(USTALIK.taban * Math.pow(USTALIK.kat, i) / Math.pow(deger(k), USTALIK.us))); },
  uuSeviye(k) { const n = (this.w.uu || {})[k] || 0; let i = 0; while (i < USTALIK.seviye && n >= this.uuHedef(k, i)) i++; return i; },
  uuHiz(k) { return 1 + this.uuSeviye(k) * USTALIK.hiz; },
  uuSay(k, n) { if (!k || !(n > 0)) return; this.hedefHam(k, n); const U = (this.w.uu ??= {}), once = this.uuSeviye(k); U[k] = (U[k] || 0) + n; const s = this.uuSeviye(k); if (s > once) this.emit('ustalik', { k, s }); },
  // ---------- kervan seferleri ----------
  // v156: her şehir her gün üç ürün arar, onları %40 pahalıya alır
  kervanTalep(id, now = Date.now()) {
    const L = GOODS.filter((k) => k !== 'sofra' && this.acikMi(k)), gun = Math.floor((now + 3 * SAAT) / (24 * SAAT)), o = []; let s = (gun * 7919 + id.length * 104729 + id.charCodeAt(0) * 31) >>> 0;
    while (o.length < Math.min(3, L.length)) { s = (s * 1103515245 + 12345) >>> 0; const k = L[(s >>> 8) % L.length]; if (!o.includes(k)) o.push(k); else L.splice(L.indexOf(k), 1); } return o;
  },
  kervanFazla() { const Y = {}; for (const k of GOODS) { if (['sofra', 'mucevher', 'cini'].includes(k)) continue; const n = Math.floor((this.res[k] || 0) - Math.max(this.ihtiyac(k), this.capOf(k) * .2)); if (n > 0) Y[k] = n; } return Y; },
  kervanHesap(id, yuk, eskort, now = Date.now()) {
    const K = KERVAN.find((x) => x.id === id), T = this.kervanTalep(id, now);
    return { deg: Math.round(Object.entries(yuk).reduce((s, [k, n]) => s + deger(k) * this.yolSat(k) * n * (T.includes(k) ? 1.4 : 1), 0) * K.carpan * this.vergi().gelir * (1 + (this.kervanBonus?.() || 0))), risk: Math.max(.02, K.risk * (1 - .12 * Math.min(8, eskort)) * (1 - (this.kervanRiskAz?.() || 0))) };
  },
  kervanHizlandir(now = Date.now()) { const K = this.w.kervan; if (!K) return { ok: false }; if (this.item('h60') < 1) return { ok: false, why: '1 saat hızlandırma kartın yok' }; this.w.items.h60--; K.until = Math.max(now, K.until - SAAT); K.at -= SAAT; return { ok: true }; },
  kervanGonder(id, yuk, eskort, now) {
    const K = KERVAN.find((x) => x.id === id); if (!K) return { ok: false };
    if (this.w.kervan) return { ok: false, why: 'Kervan zaten yolda' };
    const mallar = Object.entries(yuk).filter(([, n]) => n > 0); if (!mallar.length) return { ok: false, why: 'Kervana mal yükle' };
    for (const [k, n] of mallar) if ((this.res[k] || 0) < n) return { ok: false, why: `${RES[k].ad} yetmiyor` };
    if (eskort > this.armyCount()) return { ok: false, why: 'Yeterli asker yok' };
    for (const [k, n] of mallar) { this.res[k] -= n; this.yaz(k, n, 'Kervan'); }
    const esc = {}; for (let i = 0; i < eskort; i++) { const u = Object.keys(this.army).sort((a, b) => this.army[b] - this.army[a])[0]; this.army[u]--; esc[u] = (esc[u] || 0) + 1; }
    const { deg, risk } = this.kervanHesap(id, Object.fromEntries(mallar), eskort, now);
    this.w.kervan = { id, yuk: Object.fromEntries(mallar), deg, risk, esc, n: eskort, yuk0: now, at: now, until: now + K.saat * SAAT };
    return { ok: true, deg, risk };
  },
  kervanTick(now) {
    const K = this.w.kervan; if (!K) { const S = this.w.kvSon; if (this.w.kvOto && S && now > (this._kvDene || 0)) { this._kvDene = now + 60e3; this.kervanGonder(S.id, this.kervanFazla(), Math.min(S.n, this.armyCount()), now); } return; } if (now < K.until) return;
    for (const [k, n] of Object.entries(K.esc || {})) this.army[k] = (this.army[k] || 0) + n;
    const haydut = Math.random() < K.risk, kaz = haydut ? Math.round(K.deg * .4) : K.deg;
    this.ambarKoy('konserve', kaz); this.emanetTick(); this.w.kervan = null; // kazanç önce kervan ambarına iner, kasada yer varsa hemen geçer
    this.w.kvSon = { id: K.id, n: K.n ?? 2 }; this.w.stats.kervan = (this.w.stats.kervan || 0) + 1;
    this.emit('kervan', { haydut, kaz, deg: K.deg });
    if (this.w.kvOto) this.kervanGonder(K.id, this.kervanFazla(), Math.min(K.n ?? 2, this.armyCount()), now); // otomatik: aynı şehre fazlalarla yeniden çıkar
  },
  // ---------- mini oyunlar ----------
  miniHazir(id, now = Date.now()) { return now - ((this.w.mini || {})[id] || 0) >= this.miniAra(now); },
  miniAra(now = Date.now()) { return (this.gunMu?.('eglence', now) ? 15 : 30) * 60e3; },
  miniOdul(id, puan, now, ek = {}) {
    (this.w.mini ??= {})[id] = now; const c = Math.max(1, this.w.castle), od = { ...ek }, art = (k, n) => { od[k] = (od[k] || 0) + n; };
    if (id === 'balik') { art('balik', 4 + Math.min(60, puan)); art('konserve', Math.min(60, puan) * 9 * c); if (puan >= 12) art('parca', 2); if (puan >= 26) art('anahtar', 1); }
    else { art('konserve', Math.round(Math.min(240, puan) * 2.4) * c); if (puan >= 60) art('parca', 2); if (puan >= 130) art('anahtar', 1); }
    if (id === 'yumak' && !this.w.yumakYeni) { this.w.yumakYeni = 1; if (this.w.miniRekor) this.w.miniRekor.yumak = 0; } // oyun değişti: eski rekor sayılmaz
    const R = (this.w.miniRekor ??= {}); R[id] = Math.max(R[id] || 0, puan);
    this.w.stats.mini = (this.w.stats.mini || 0) + 1; return this.give(od);
  },
  // ---------- kralın günlüğü ----------
  gunlukYaz(ikon, yazi) { const L = (this.w.kgunluk ??= []); L.unshift({ t: Date.now(), ikon, yazi }); if (L.length > 80) L.length = 80; },
  // ilk kez kazanılan kaynak/eşya: bir kez "ne işe yarar" bildirimi
  ilk(k) {
    let G = this.w.gordu;
    if (!G) { G = this.w.gordu = {}; for (const [r, v] of Object.entries(this.res)) if (v > 0) G[r] = 1; for (const i of ['anahtar', 'h5', 'h60', 'ib', 'ic', 'ik']) if (this.item?.(i) > 0) G[i] = 1; if (Object.values(this.w.heroes || {}).some((h) => h?.lv > 0 || h > 0)) G.parca = 1; }
    if (G[k]) return; G[k] = 1; if (k === 'konserve') return; this.emit('ilk', { k });
  },
  ekonomi2Tick(from, now) { this.butceTick(); this.maasTick(from, now); this.kervanTick(now); this.kasaTick(now); this.butce.son = this.res.konserve || 0; },
};
