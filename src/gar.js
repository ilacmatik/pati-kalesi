// v175: Tren Garı (kurallar; çizimi garSahne.js). Tren 4 saatte bir saatinde gelir, 1 saat bekler, vagonlar boş gelir: ne yükleneceğini ve miktarı oyuncu seçer (v177).
// w.gar: { lv, at, t: garda duran tren { no, bit, git, V: [{ k: seçilen ürün ya da null, n: bu üründen aldığı en çok, y: yüklenen, p: ödenen, ok: doldu }] }, son: önceki trenin yükü [{ k, n }] }
import { RES } from './data.js?v=186';
import { castleStep } from './levels.js?v=186';
const SAAT = 3600e3, deger = (k) => RES[k]?.fiyat || RES[k]?.deger || 1;
export const GAR_KALE = 8, TREN_ARA = 4 * SAAT, TREN_BEKLE = SAAT;
export const TREN_KAT = 2.35; // pazar fiyatının katı; kervanın en uzak şehri 1.85, o gün aradığı malda 2.59 verir ama haydut riski vardır
const TREN_V = [260, 286];
export const GAR_LV = [
  { kale: 8, vagon: 2, cost: { konserve: 9000, odun: 2500, tas: 2500, demir: 300 } },
  { kale: 10, vagon: 3, cost: { konserve: 18000, odun: 5000, tas: 5000, demir: 600, kalas: 60 } },
  { kale: 13, vagon: 4, cost: { konserve: 50000, odun: 12000, tas: 12000, demir: 1500, tugla: 120 } },
  { kale: 17, vagon: 5, cost: { konserve: 200000, odun: 40000, tas: 40000, demir: 5000, celik: 80 } },
  { kale: 22, vagon: 6, cost: { konserve: 650000, odun: 110000, tas: 110000, demir: 14000, cam: 120 } },
];
const ODUL = [{ anahtar: 1 }, { parca: 3 }, { h60: 1 }]; // tam yüklenen tren: sırayla
const YOK = ['kristal', 'yildiz', 'sofra', 'mucevher', 'cini', 'celik'], bos = (n) => Array.from({ length: n }, () => ({ k: null, n: 0, y: 0, p: 0 }));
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
      const no = blok(now), b = basi(no); if (now < b + TREN_BEKLE) this.garTick(now); else { G.t = { no: 'ilk', bit: Math.min(now + TREN_BEKLE, basi(no + 1) - 5 * 60e3), V: bos(GAR_LV[S.n - 1].vagon) }; this.emit('trenGeldi', {}); }
    } else { const T = this.tren(now); if (T && !T.tam && T.V.length < S.L.vagon) T.V.push(...bos(S.L.vagon - T.V.length)); }
    return { ok: true, n: S.n, ilk };
  },
  // vagonun değer sınırı her üründe aynı: ucuz maldan çok, el emeği maldan az sığar; bir vagon deponun yarısından çoğunu almaz
  trenAdet(k) {
    const c = this.w.castle, n = (TREN_V[0] + TREN_V[1] * c) / deger(k), yuvar = n >= 1000 ? 50 : n >= 200 ? 10 : n >= 40 ? 5 : 1; return Math.max(3, Math.min(Math.round(n / yuvar) * yuvar, Math.max(3, Math.floor(this.capOf(k) * .5))));
  },
  trenMal() { return [...new Set(this.orderPool())].filter((k) => !YOK.includes(k)); }, // trene konabilen ürünler
  trenFiyat(k, n) { return Math.round(deger(k) * this.yolSat(k) * n * TREN_KAT * this.vergi().gelir * (1 + (this.kervanBonus?.() || 0)) / 5) * 5; },
  tren(now = Date.now()) { const T = this.w.gar?.t; return T && !T.git && now < T.bit ? T : null; },
  trenSonra(now = Date.now()) { return basi(blok(now) + 1); },
  // bütün vagonlar dolunca: sıradaki kalenin konservesinden küçük pay + sırayla eşya
  trenTamOdul(no) { const m = castleStep(this.w.castle + 1)?.cost?.konserve || 4e6, v = GAR_LV[Math.max(0, this.garLv() - 1)].vagon; return { konserve: Math.round(m * .05 * v / 6 / 10) * 10, ...ODUL[(typeof no === 'number' ? no : 0) % 3] }; },
  // i. vagona k ürününden adet kadar koyar; parası hemen gelir. Boş vagonda ürün seçilir, yüklenmiş vagona aynı üründen eklenir
  vagonYukle(i, k, adet, now = Date.now()) {
    const T = this.tren(now), v = T?.V[i]; if (!v) return { ok: false, why: 'Tren garda değil' }; if (v.ok) return { ok: false, why: 'Bu vagon dolu' }; k = v.y > 0 ? v.k : k; if (!k || !this.trenMal().includes(k)) return { ok: false, why: 'Önce ürün seç' };
    const en = v.y > 0 ? v.n : this.trenAdet(k), n = Math.floor(Math.min(adet, this.elde(k), en - v.y)); if (!(n >= 1)) return { ok: false, why: `${RES[k].ad} yok` };
    this.pay({ [k]: n }, 'Tren'); v.k = k; v.n = en; v.y += n; const p = Math.max(0, this.trenFiyat(k, v.y) - (v.p || 0)); v.p = (v.p || 0) + p; this.ambarKoy('konserve', p); this.emanetTick(); this.gainXp?.(Math.min(400, Math.ceil(p / 40))); let tam = null; if (v.y >= v.n) v.ok = 1;
    if (T.V.every((q) => q.ok)) { tam = this.trenTamOdul(T.no); const { konserve, ...es } = tam; this.ambarKoy('konserve', konserve); this.emanetTick(); this.give(es); T.tam = tam; T.bit = Math.min(T.bit, now + 25e3); this.w.stats.tren = (this.w.stats.tren || 0) + 1; }
    return { ok: true, n, k, p, dolu: !!v.ok, tam };
  },
  garTick(now) {
    const G = this.w.gar; if (!G) return; const no = blok(now), b = basi(no);
    if (!G.v2) { // v177 öncesi trenin istek listesi kalktı: yüklenmiş malın parası ödenir, boş vagonlar serbest kalır
      G.v2 = 1; delete G.s; if (G.t && !G.t.git) for (const v of G.t.V) { if (!(v.y > 0)) Object.assign(v, { k: null, n: 0, y: 0, p: 0 }); else if (!v.p) { v.p = this.trenFiyat(v.k, v.y); this.ambarKoy('konserve', v.p); this.emanetTick(); } }
    }
    if (G.t && !G.t.git && now >= G.t.bit) { const Y = G.t.V.filter((v) => v.y > 0); if (Y.length) G.son = Y.map((v) => ({ k: v.k, n: v.y })); G.t.git = now; this.emit('trenGitti', { dolu: Y.length, tam: G.t.tam, eski: now - G.t.bit > 60e3 }); }
    if (now < b + TREN_BEKLE && G.t?.no !== no && (!G.t || G.t.git)) { G.t = { no, bit: b + TREN_BEKLE, V: bos(GAR_LV[Math.max(0, G.lv - 1)].vagon) }; this.emit('trenGeldi', {}); }
  },
  // önceki trenin yükünü boş vagonlara aynen koyar (elde ne kadar varsa)
  trenAyni(now = Date.now()) { const T = this.tren(now), O = [...(this.w.gar?.son || [])], R = []; if (!T) return R; for (let i = 0; i < T.V.length && O.length; i++) { if (T.V[i].y > 0) continue; while (O.length) { const o = O.shift(), r = this.vagonYukle(i, o.k, o.n, now); if (r.ok) { R.push({ i, ...r }); break; } } } return R; },
  // haritadaki balon ve bildirim için kısa durum
  garBalon(now = Date.now()) { const T = this.tren(now); return T && T.V.some((v) => !v.ok) ? `Tren garda · ${Math.max(1, Math.ceil((T.bit - now) / 60e3))} dk` : ''; },
};
