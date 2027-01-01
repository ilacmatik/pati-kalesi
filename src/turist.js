// v190: Turist gemisi (kurallar; çizimi ve sayfası turistSahne.js). Gemi 3 saatte bir gelir, turistler çarşıya yürür, 8 dakika alışveriş yapar.
// Aradıkları üç ürün raftaysa iki kat fiyata alırlar. Memnun giderlerse sonraki gemi daha kalabalık gelir.
// w.trs: { next: sıradaki geliş, k: aradıkları ürünler, bas: geliş anı (0: gemi yok), n: turist, a: yapılan alışveriş, m: aradığını bulan, p: kazanç, un: toplam yıldız, son: { p, y, n } }
import { RES } from './data.js?v=195';
const DK = 6e4, kat = (c) => (c <= 10 ? 1 : 1 + (c - 10) * .2);
export const TR_KALE = 6, TR_ARA = 180 * DK, TR_GEL = 24, TR_ILK = 72, TR_SON = 504, TR_DONUS = 78, TR_ALIS = 3; // saniye: yanaşma, ilk alışveriş, kalkış, kalkıştan önce dönüş; kişi başı alışveriş
export const TuristEko = {
  turistAcik() { return (this.w.castle || 1) >= TR_KALE && this.done('pazar').length > 0; },
  get trs() { return this.w.trs; },
  trSn(now = Date.now()) { const T = this.w.trs; return T?.bas ? Math.max(0, (now - T.bas) / 1000) : -1; },
  trKisi() { return 8 + Math.min(8, Math.floor((this.w.trs?.un || 0) / 3)); },
  // satabildiği ürünlerden üçü; elinde bulunanlar öne geçer
  trIstek(rnd = Math.random) { const L = Object.keys(RES).filter((k) => RES[k].fiyat && !RES[k].nadir && k !== 'sofra' && this.acikMi(k)); return L.map((k) => [k, rnd() + ((this.res[k] || 0) >= 20 ? .55 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, 3).map((q) => q[0]); },
  trKur(now) { const T = this.w.trs; T.next = now + TR_ARA; T.k = this.trIstek(); T.bas = 0; T.u = {}; },
  // v193: rafta olmayan aranan ürünler: [[ürün, 'depo' | 'yok']]
  trEksik() { const T = this.w.trs; return T?.k ? T.k.map((k) => [k, this.trDurum(k)]).filter(([, d]) => d !== 'raf') : []; },
  // eksik haberi: gelmeden 10 dk önce, gemi yanaşınca, 3 dk sonra hâlâ eksikse ve bir ürün alışveriş sürerken bitince; her biri gemi başına bir kez
  trUyar(now) {
    const T = this.w.trs, s = this.trSn(now), U = (T.u ??= {}); let z = null; if (s < 0) { if (T.next - now < 10 * DK && T.next > now && !U.on) z = 'on'; } else if (s < TR_SON - TR_DONUS) { if (s >= TR_GEL && !U.ge) z = 'ge'; else if (s > 180 && !U.ha) z = 'ha'; }
    const E = this.trEksik(), V = (U.v ??= []), bit = s >= TR_GEL && s < TR_SON - TR_DONUS ? E.filter(([k]) => V.includes(k)).map((q) => q[0]) : []; U.v = T.k.filter((k) => !E.some((q) => q[0] === k)); if (!z && bit.length && !(U.b || []).includes(bit[0])) { (U.b ??= []).push(...bit); z = 'bit'; } else if (z) U[z] = 1;
    if (z && E.length) this.emit('trsEksik', { z, E });
  },
  turistTick(now = Date.now(), savas = false) {
    if (!this.turistAcik()) return; let T = this.w.trs; if (!T) { T = this.w.trs = { next: now + 4 * DK, bas: 0, un: 0 }; T.k = this.trIstek(); } if (!T.k?.length) T.k = this.trIstek(); if (T.next > now + TR_ARA + DK) T.next = now + TR_ARA; if (T.bas > now + DK) T.bas = now;
    this.trUyar(now); if (!T.bas) { if (now < T.next || savas || !T.k.length) return; T.bas = now; T.n = this.trKisi(); T.a = T.m = T.p = 0; this.w.stats.turist = (this.w.stats.turist || 0) + T.n; this.emit('trsGeldi', { n: T.n }); return; }
    const s = this.trSn(now), N = T.n * TR_ALIS, son = TR_SON - TR_DONUS - 14, hedef = Math.min(N, Math.floor((s - TR_ILK) / (son - TR_ILK) * N)); let g = 0; while (T.a < hedef && g++ < 60) this.trAlis(now, s < TR_SON);
    if (s >= TR_SON && T.a >= N) this.trBitir(now);
  },
  // bir turistin tek alışverişi
  trAlis(now = Date.now(), goster = true) {
    const T = this.w.trs, C = this.carsi, c = Math.max(1, this.w.castle), dolu = C.raf.filter((r) => r?.k && r.n > 0), is = dolu.filter((r) => T.k.includes(r.k)), mut = is.length > 0, r = mut ? is[T.a % is.length] : T.a % 2 ? dolu.sort((a, b) => b.n - a.n)[0] : null; T.a++;
    let para = Math.round((mut ? 40 : 12) * c * kat(c)), adet = 0, k = null; // hediyelik
    if (r) { k = r.k; const f = this.carsiFiyat(k, now, mut ? 2 : 1.2); adet = Math.min(r.n, mut ? Math.max(1, Math.min(3 + Math.floor(c / 8), Math.floor(60 * c * kat(c) / f))) : 1); const tA = this.w.tAl; let al = 0; if (tA?.[k]) { al = Math.min(adet, tA[k]); tA[k] -= al; if (!tA[k]) delete tA[k]; } /* takasla alınan mal burada da kâr getirmez */ para += f * (adet - al) + Math.min(f, RES[k].fiyat || 1) * al; r.n -= adet; C.satilan[k] = (C.satilan[k] || 0) + adet; C.satis += adet; }
    if (mut) T.m++; if (T.a % 3 === 0) this.ttBilet(); T.p += para; this.res.konserve += para; C.kazanc += para; C.gunKazanc = (C.gunKazanc || 0) + para; C.mus++; if (this.butce) this.butce.gelir = (this.butce.gelir || 0) + para; if (goster) this.emit('trsAl', { para, k, adet, mut });
  },
  trYildiz(T = this.w.trs) { const o = T?.a ? T.m / T.a : 0; return o >= .7 ? 3 : o >= .35 ? 2 : 1; },
  trBitir(now) { const T = this.w.trs, y = this.trYildiz(), G = y === 3 ? { h60: 1, anahtar: 1 } : y === 2 ? { h5: 3 } : null; const bah = y === 3 ? Math.round(T.p * .2) : 0; /* çok memnun kalan gemi giderken %20 bahşiş bırakır */ if (bah) { T.p += bah; this.res.konserve += bah; if (this.butce) this.butce.gelir = (this.butce.gelir || 0) + bah; } if (G) this.give(G); C_un(this, y); T.un = (T.un || 0) + y; T.son = { p: T.p, y, n: T.n }; const e = { p: T.p, y, n: T.n, G, bah, kal: this.ttKal(T.n, y, now) }; this.trKur(now); this.emit('trsBitti', e); return e; },
  // aranan ürünü depodan rafa koyar: boş raf yoksa oyunun seçtiği ya da en ucuz raf boşalır
  trRafla() {
    const T = this.w.trs, C = this.carsi; let n = 0; if (!T) return 0; for (const k of T.k) { if (C.raf.some((r) => r?.k === k && r.n > 0) || (this.res[k] || 0) < 1) continue; let i = C.raf.findIndex((r) => r?.k === k); if (i < 0 || i >= this.rafSayi) { i = -1; for (let j = 0; j < this.rafSayi && i < 0; j++) if (!C.raf[j]?.k || !(C.raf[j].n > 0)) i = j; } if (i < 0) { const L = C.raf.slice(0, this.rafSayi).map((r, j) => [j, r]).filter(([, r]) => !T.k.includes(r.k)).sort(([, a], [, b]) => (b.oto ? 1 : 0) - (a.oto ? 1 : 0) || this.carsiFiyat(a.k) - this.carsiFiyat(b.k)); if (!L.length) continue; i = L[0][0]; this.rafBosalt(i); }
      if (C.raf[i]) { C.raf[i].k = k; C.raf[i].n = 0; } if (C.elBos) delete C.elBos[i]; if (this.rafKoy(i, k, 999).ok) n++; } return n;
  },
  trDurum(k) { return this.carsi.raf.some((r) => r?.k === k && r.n > 0) ? 'raf' : (this.res[k] || 0) >= 1 ? 'depo' : 'yok'; },
};
const C_un = (e, y) => { e.carsi.un += y * 10; }; // memnun turist çarşının ününü de artırır
