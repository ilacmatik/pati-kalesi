// v175: Tren Garı (kurallar; çizimi garSahne.js). Tren 4 saatte bir saatinde gelir, 1 saat bekler, her vagon bu kalede yapılabilen bir ürün ister.
// w.gar: { lv, at, t: garda duran tren { no, bit, git, V: [{ k, n, y, p, ok }] }, s: sıradaki trenin listesi { no, V } }
import { RES } from './data.js?v=176';
import { castleStep } from './levels.js?v=176';
const SAAT = 3600e3, deger = (k) => RES[k]?.fiyat || RES[k]?.deger || 1;
export const GAR_KALE = 8, TREN_ARA = 4 * SAAT, TREN_BEKLE = SAAT;
export const TREN_KAT = 2.35; // pazar fiyatının katı; kervanın en uzak şehri 1.85, o gün aradığı malda 2.59 verir ama haydut riski vardır
export const GAR_LV = [
  { kale: 8, vagon: 2, cost: { konserve: 9000, odun: 2500, tas: 2500, demir: 300 } },
  { kale: 10, vagon: 3, cost: { konserve: 18000, odun: 5000, tas: 5000, demir: 600, kalas: 60 } },
  { kale: 13, vagon: 4, cost: { konserve: 50000, odun: 12000, tas: 12000, demir: 1500, tugla: 120 } },
  { kale: 17, vagon: 5, cost: { konserve: 200000, odun: 40000, tas: 40000, demir: 5000, celik: 80 } },
  { kale: 22, vagon: 6, cost: { konserve: 650000, odun: 110000, tas: 110000, demir: 14000, cam: 120 } },
];
const ODUL = [{ anahtar: 1 }, { parca: 3 }, { h60: 1 }]; // tam yüklenen tren: sırayla
const blok = (now) => Math.floor((now + 3 * SAAT) / TREN_ARA), basi = (no) => no * TREN_ARA - 3 * SAAT; // 00, 04, 08, 12, 16, 20 (Türkiye)

export const Gar = {
  get gar() { return this.w.gar; },
  garLv() { return this.w.gar?.lv || 0; },
  garAcik() { return this.w.castle >= GAR_KALE; },
  // sıradaki seviye: { ok, why, L, n }
  garSonraki() {
    const n = this.garLv() + 1, L = GAR_LV[n - 1]; if (!L) return null; if (this.w.castle < L.kale) return { ok: false, why: `${L.kale}. kalede açılır`, L, n, kilit: 1 };
    return this.canAfford(L.cost) ? { ok: true, L, n } : { ok: false, why: 'Kaynak yetmiyor', L, n };
  },
  garYap(now = Date.now()) {
    const S = this.garSonraki(); if (!S?.ok) return { ok: false, why: S?.why || 'En yüksek seviye' }; this.pay(S.L.cost, 'Tren Garı'); const ilk = !this.w.gar, G = (this.w.gar ??= { lv: 0, at: now }); G.lv = S.n; this.gainXp?.(20 + S.n * 15);
    if (ilk) { // ilk tren beklemeden gelir
      const no = blok(now), b = basi(no); if (now < b + TREN_BEKLE) this.garTick(now); else { G.t = { no: 'ilk', bit: Math.min(now + TREN_BEKLE, basi(no + 1) - 5 * 60e3), V: this.trenListe(no) }; this.emit('trenGeldi', {}); this.garTick(now); }
    } else for (const T of [G.t && !G.t.git ? G.t : null, G.s]) if (T && T.V.length < S.L.vagon) T.V.push(...this.trenListe(T.no === 'ilk' ? 1 : T.no, S.L.vagon - T.V.length, T.V.map((v) => v.k)));
    return { ok: true, n: S.n, ilk };
  },
  // bir vagonun isteyeceği adet: el emeği ürün az, tarla ve hayvan ürünü çok
  trenAdet(k, r = 1) {
    const c = this.w.castle, kt = this.istekKat(k), usta = kt < .3 && !['demir', 'et', 'cilek'].includes(k) || ['yogurt', 'kalas', 'tugla'].includes(k), v = usta ? 900 + 105 * c : (kt >= 1 ? 620 : 330) * c, n = v * r / deger(k);
    const yuvar = n >= 1000 ? 50 : n >= 200 ? 10 : n >= 40 ? 5 : 1; return Math.max(3, Math.round(Math.min(n, this.capOf(k) * .45) / yuvar) * yuvar);
  },
  trenListe(no, adet = GAR_LV[Math.max(0, this.garLv() - 1)].vagon, yok = []) {
    let s = ((typeof no === 'number' ? no : 1) * 7919 + this.w.castle * 131 + yok.length * 977) >>> 0; const R = () => (s = (s * 1103515245 + 12345) >>> 0, ((s >>> 8) & 65535) / 65536);
    const onc = (this.w.gar?.t?.V || []).map((v) => v.k), P = [...new Set(this.orderPool())].filter((k) => !yok.includes(k) && !['kristal', 'yildiz', 'sofra', 'mucevher', 'cini'].includes(k)), ham = P.filter((k) => this.istekKat(k) >= .3 && !['yogurt', 'kalas'].includes(k)), usta = P.filter((k) => !ham.includes(k)), O = [];
    for (let i = 0; i < adet; i++) { let L = ((i + yok.length) % 2 ? usta : ham).filter((k) => !O.some((v) => v.k === k)); if (!L.length) L = P.filter((k) => !O.some((v) => v.k === k)); if (!L.length) break; const T = L.filter((k) => !onc.includes(k)), k = (T.length ? T : L)[Math.floor(R() * (T.length || L.length))], n = this.trenAdet(k, .85 + R() * .3); O.push({ k, n, y: 0 }); } return O;
  },
  trenFiyat(k, n) { return Math.round(deger(k) * this.yolSat(k) * n * TREN_KAT * this.vergi().gelir * (1 + (this.kervanBonus?.() || 0)) / 5) * 5; },
  tren(now = Date.now()) { const T = this.w.gar?.t; return T && !T.git && now < T.bit ? T : null; },
  trenSonra(now = Date.now()) { return basi(blok(now) + 1); },
  // bütün vagonlar dolunca: sıradaki kalenin konservesinden küçük pay + sırayla eşya
  trenTamOdul(no) { const m = castleStep(this.w.castle + 1)?.cost?.konserve || 4e6, v = GAR_LV[Math.max(0, this.garLv() - 1)].vagon; return { konserve: Math.round(m * .05 * v / 6 / 10) * 10, ...ODUL[(typeof no === 'number' ? no : 0) % 3] }; },
  vagonYukle(i, now = Date.now()) {
    const T = this.tren(now), v = T?.V[i]; if (!v) return { ok: false, why: 'Tren garda değil' }; if (v.ok) return { ok: false }; const var_ = Math.floor(Math.min(this.elde(v.k), v.n - v.y)); if (var_ < 1) return { ok: false, why: `${RES[v.k].ad} yok` };
    this.pay({ [v.k]: var_ }, 'Tren'); v.y += var_; if (v.y < v.n) return { ok: true, n: var_, k: v.k };
    v.ok = 1; v.p = this.trenFiyat(v.k, v.n); this.ambarKoy('konserve', v.p); this.emanetTick(); this.gainXp?.(Math.min(400, Math.ceil(v.p / 40))); let tam = null;
    if (T.V.every((q) => q.ok)) { tam = this.trenTamOdul(T.no); const { konserve, ...es } = tam; this.ambarKoy('konserve', konserve); this.emanetTick(); this.give(es); T.tam = tam; T.bit = Math.min(T.bit, now + 25e3); this.w.stats.tren = (this.w.stats.tren || 0) + 1; }
    return { ok: true, n: var_, k: v.k, dolu: v.p, tam };
  },
  garTick(now) {
    const G = this.w.gar; if (!G) return; const no = blok(now), b = basi(no);
    if (G.t && !G.t.git && now >= G.t.bit) { // yarım kalan vagonun malı da parasıyla gider, ceza yok
      let p = 0; for (const v of G.t.V) if (!v.ok && v.y > 0) { v.p = this.trenFiyat(v.k, v.y); p += v.p; } if (p) { this.ambarKoy('konserve', p); this.emanetTick(); } G.t.git = now; this.emit('trenGitti', { p, tam: G.t.tam, eski: now - G.t.bit > 60e3 }); }
    if (now < b + TREN_BEKLE && G.t?.no !== no && (!G.t || G.t.git)) { G.t = { no, bit: b + TREN_BEKLE, V: G.s?.no === no ? G.s.V : this.trenListe(no) }; G.s = null; this.emit('trenGeldi', {}); }
    if (G.s?.no !== no + 1) G.s = { no: no + 1, V: this.trenListe(no + 1) };
  },
  // haritadaki balon ve bildirim için kısa durum
  garBalon(now = Date.now()) { const T = this.tren(now); return T && T.V.some((v) => !v.ok) ? `Tren garda · ${Math.max(1, Math.ceil((T.bit - now) / 60e3))} dk` : ''; },
};
