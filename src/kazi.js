// v181: Kazı alanı ve müze. Toprağı kürekle kaz, altındaki eserleri çıkar; müzede sergile, ziyaretçiler konserve bıraksın. Sayfa kaziSayfa.js'te.
// Kayıt: w.kazi = { k: kürek, t: son dolum, s: kazı alanı, n: toplam kazma, al: biten alan, m: { eser: adet }, zt: ziyaretçi parasının son alınışı }
export const KZ_KALE = 12, KZ_EN = 6, KZ_BOY = 7, KZ_DK = 15, KZ_MAX = 25, ESER_ESIK = [1, 3, 7, 14, 26];
// [ad, enderlik, en, boy]
export const MUZE = {
  sikke: ['Eski Sikke', 1, 1, 1], fosil: ['Deniz Fosili', 1, 1, 1], balik: ['Taş Balık', 1, 2, 1], tablet: ['Pati Tableti', 1, 1, 2], vazo: ['Kedili Vazo', 1, 1, 2], kandil: ['Bakır Kandil', 1, 2, 1], idol: ['Taş Kedi', 2, 1, 2], pusula: ['Kaptan Pusulası', 2, 1, 1],
  satranc: ['Satranç Kedisi', 2, 1, 2], bilezik: ['Gümüş Bilezik', 2, 2, 1], kadeh: ['Kral Kadehi', 2, 1, 2], kilic: ['Tören Kılıcı', 3, 2, 2], bust: ['Mermer Büst', 3, 2, 2], yuzuk: ['Kedi Gözü Yüzük', 3, 1, 1], maske: ['Altın Maske', 4, 2, 2], tac: ['İlk Kralın Tacı', 4, 2, 2],
};
const PAY = [0, 10, 5, 2.4, 1], N = KZ_EN * KZ_BOY, DK = KZ_DK * 6e4;
export function kaziAlani(rnd = Math.random) {
  const dolu = new Set(), e = [], ids = Object.keys(MUZE), sec = () => { let x = rnd() * ids.reduce((a, k) => a + PAY[MUZE[k][1]], 0); for (const k of ids) { x -= PAY[MUZE[k][1]]; if (x < 0) return k; } return ids[0]; };
  for (let d = 0; d < 300 && e.length < 3; d++) { const id = sec(), [, , w, h] = MUZE[id]; if (e.some((q) => q.id === id)) continue; const x = Math.floor(rnd() * (KZ_EN - w + 1)), y = Math.floor(rnd() * (KZ_BOY - h + 1)), H = []; for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) H.push((y + b) * KZ_EN + x + a); if (H.some((i) => dolu.has(i))) continue; H.forEach((i) => dolu.add(i)); e.push({ id, x, y }); }
  const bos = []; for (let i = 0; i < N; i++) if (!dolu.has(i)) bos.push(i); const al = () => bos.splice(Math.floor(rnd() * bos.length), 1)[0], b = [al(), al()], p = [al(), al(), al(), al()], tas = []; while (tas.length < 7) { const i = Math.floor(rnd() * N); if (!tas.includes(i) && !b.includes(i)) tas.push(i); }
  return { e, b, p, c: Array.from({ length: N }, (_, i) => (tas.includes(i) ? 2 : 1)) }; // b: bomba, p: para kesesi, c: toprağın kalınlığı (0 açık)
}
export const eserHucre = (q) => { const [, , w, h] = MUZE[q.id], H = []; for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) H.push((q.y + b) * KZ_EN + q.x + a); return H; };
export const KaziEko = {
  get kazi() { const K = (this.w.kazi ??= {}); K.k ??= KZ_MAX; K.m ??= {}; K.n ??= 0; K.al ??= 0; K.t ??= Date.now(); K.s ??= kaziAlani(); return K; },
  kaziAcik() { return (this.w.castle || 1) >= KZ_KALE; },
  kaziMax() { return KZ_MAX + 2 * (this.adaLv?.('tersane') || 0); },
  kaziKurek(now = Date.now()) { const K = this.kazi, mx = this.kaziMax(), hiz = this.kuralMi?.('macera', now) ? DK / 2 : DK; if (K.t > now + 6e4) K.t = now; if (K.k >= mx) { K.t = now; return K.k; } const n = Math.floor((now - K.t) / hiz); if (n > 0) { K.k = Math.min(mx, K.k + n); K.t = K.k >= mx ? now : K.t + n * hiz; } return K.k; },
  kaz(i, now = Date.now(), rnd = Math.random) {
    const K = this.kazi, s = K.s; if (!this.kaziAcik()) return { ok: false, why: `${KZ_KALE}. kalede açılır` }; if (!(i >= 0 && i < N) || !s.c[i]) return { ok: false }; if (this.kaziKurek(now) < 1) return { ok: false, why: 'Küreğin kalmadı, birazdan yenisi gelir', kurek: 1 };
    K.k--; K.n++; const ac = [], o = { ok: true, ac, para: 0, bomba: [], eser: [] }, c = Math.max(1, this.w.castle), kuyruk = [[i, 1]];
    while (kuyruk.length) { const [j, g] = kuyruk.shift(); if (!s.c[j]) continue; s.c[j] = Math.max(0, s.c[j] - g); if (s.c[j]) { o.catla = j; continue; } ac.push(j); if (s.p.includes(j)) o.para += 60 * c; if (s.b.includes(j)) { o.bomba.push(j); const x = j % KZ_EN, y = Math.floor(j / KZ_EN); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (x + a >= 0 && x + a < KZ_EN && y + b >= 0 && y + b < KZ_BOY) kuyruk.push([(y + b) * KZ_EN + x + a, 2]); } }
    if (o.para) this.give({ konserve: o.para });
    for (const q of s.e) if (!q.al && eserHucre(q).every((j) => !s.c[j])) { q.al = 1; const once = this.eserSv(q.id); K.m[q.id] = (K.m[q.id] || 0) + 1; o.eser.push({ id: q.id, yeni: K.m[q.id] === 1, sv: this.eserSv(q.id), atladi: this.eserSv(q.id) > once }); this.gainXp(this.xpPay(.005 * MUZE[q.id][1], 15 * MUZE[q.id][1])); K.zt ??= now; }
    if (s.e.every((q) => q.al)) { K.al++; const R = { konserve: 400 * c, parca: 2, ...(K.al % 3 === 0 ? { anahtar: 1 } : {}), ...(K.al % 2 ? { h5: 3 } : { h60: 1 }) }; this.give(R); o.bitti = R; if (K.al % 2 === 0) { this.kartVer?.(1); o.kart = 1; } K.s = kaziAlani(rnd); } return o;
  },
  eserSv(id) { const n = this.w.kazi?.m?.[id] || 0; let s = 0; while (s < ESER_ESIK.length && n >= ESER_ESIK[s]) s++; return s; },
  muzeSay() { return Object.keys(MUZE).filter((k) => this.eserSv(k)).length; },
  muzeSaat() { let v = 0; for (const [k, M] of Object.entries(MUZE)) v += this.eserSv(k) * [0, 6, 9, 14, 24][M[1]]; return v * Math.max(1, this.w.castle); }, // saatte konserve
  muzeBirik(now = Date.now()) { const z = this.w.kazi?.zt; return z ? Math.floor(this.muzeSaat() * Math.max(0, Math.min(10, (now - z) / 3600e3))) : 0; },
  muzeAl(now = Date.now()) { const n = this.muzeBirik(now); if (n < 1) return { ok: false, why: 'Ziyaretçi bekleniyor' }; this.kazi.zt = now; this.give({ konserve: n }); return { ok: true, n }; },
};
