// v190: Tatil Adası (kurallar; çizimi ve sayfası tatilSahne.js). Hilal Otel ve Lunapark bir kez kurulur, seviyeleri yoktur.
// Otel: gemi kalkarken turistlerin bir kısmı kalır, 3 saat boyunca oda parası bırakır. Lunapark: köylüden saatlik gelir, gemi varken turistlerden bilet parası.
// w.ttl: { luna: { t, k: kasa, s: son hesap }, otel: { t, k, s, m: misafir, b: kalışın bitişi } }
const SAAT = 3600e3, kat = (c) => (c <= 10 ? 1 : 1 + (c - 10) * .2), yer = (e) => { const c = Math.max(1, e.w.castle); return c * kat(c); };
export const TATIL = {
  luna: { ad: 'Lunapark', img: 'img/y/ta-luna.webp', kale: 8, cost: { konserve: 15000, odun: 2500, tas: 2000, demir: 250 } },
  otel: { ad: 'Hilal Otel', img: 'img/y/ta-otel.webp', kale: 10, cost: { konserve: 30000, odun: 5000, tas: 6000, demir: 700 } },
};
export const TT_KAP = 8, ODA = 12, KALIS = 3, L_SAAT = 140, BILET = 50, GECE = 50; // v201: kazanç iki katına çıktı; kasa kaç saatte dolar, oda, kalış (saat), kale × kat başına ücretler
export const TatilEko = {
  get ttl() { return (this.w.ttl ??= {}); },
  ttVar(id) { return !!this.ttl[id]; },
  ttKur(id, now = Date.now()) {
    const M = TATIL[id]; if (!M || this.ttl[id]) return { ok: false }; if (!this.turistAcik()) return { ok: false, why: 'Önce turist gemisi gelmeli' }; if (this.w.castle < M.kale) return { ok: false, why: `Kale ${M.kale} gerekli` }; if (!this.canAfford(M.cost)) return { ok: false, why: 'Malzeme yetmiyor' };
    this.pay(M.cost, M.ad); this.ttl[id] = { t: now, k: 0, s: now }; if (id === 'otel') Object.assign(this.ttl.otel, { m: 0, b: 0 }); this.gainXp(60); return { ok: true };
  },
  lunaSaat() { return Math.round(L_SAAT * yer(this)); },
  otelSaat(n = this.otelMisafir()) { return Math.round(GECE * yer(this) * n); },
  otelMisafir(now = Date.now()) { const O = this.ttl.otel; return O && O.b > now ? O.m : 0; },
  ttTavan(id) { return id === 'luna' ? this.lunaSaat() * TT_KAP * 2 : this.otelSaat(ODA) * KALIS * 3; },
  ttHesap(now = Date.now()) {
    const { luna: L, otel: O } = this.ttl; for (const q of [L, O]) if (q && q.s > now) q.s = now;
    if (L) { const t = this.lunaSaat() * TT_KAP, h = Math.min(TT_KAP, (now - L.s) / SAAT); if (L.k < t) L.k = Math.min(t, L.k + h * this.lunaSaat()); L.s = now; }
    if (O) { const h = Math.max(0, Math.min(now, O.b || 0) - O.s) / SAAT; if (h > 0) O.k = Math.min(this.ttTavan('otel'), O.k + h * this.otelSaat(O.m)); O.s = now; }
  },
  ttKasa(id, now = Date.now()) { this.ttHesap(now); return Math.floor(this.ttl[id]?.k || 0); },
  ttTopla(id, now = Date.now()) { const n = this.ttKasa(id, now); if (n < 1) return 0; const Q = this.ttl[id]; Q.k -= n; Q.top = (Q.top || 0) + n; this.res.konserve += n; if (this.butce) this.butce.gelir = (this.butce.gelir || 0) + n; return n; },
  // turist gemisinden: bilet (her üç alışverişte bir) ve otelde kalanlar
  ttBilet() { const L = this.ttl.luna; if (!L) return 0; const n = Math.round(BILET * yer(this)); L.k = Math.min(this.ttTavan('luna'), L.k + n); return n; },
  ttKal(n, y, now = Date.now()) { const O = this.ttl.otel; if (!O) return 0; this.ttHesap(now); O.m = Math.min(ODA, Math.max(1, Math.round(n * [.3, .5, .75][y - 1]))); O.b = now + KALIS * SAAT; O.s = now; return O.m; },
};
