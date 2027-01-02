// v181: Haftanın kuralı, aile tombalası ve kostüm podyumu. Sayfa haftalikSayfa.js'te.
// Kayıt: w.tomb = { wk, t: [15 sayı], ac: açtığı gün sayısı, jk: [jokerle işaretlenen], od: [ödülü alınan] }, w.pod = { wk, od: ödülü alınan hafta }
import { hafta } from './aileHedef.js?v=196';
export const KURAL = {
  bereket: ['Bereket Haftası', 'Bütün üretim %15 hızlı', 'img/bol-hasat.jpg'], savasci: ['Savaşçı Haftası', 'Bütün askerler %12 güçlü', 'img/savas-carpisma.jpg'], insaat: ['Usta Haftası', 'İnşaatlar %15 kısa sürer', 'img/ev-insaat.jpg'],
  koleksiyon: ['Koleksiyon Haftası', 'Her paketten bir fazla kart çıkar', 'img/kr-eski-4.jpg'], pazar: ['Pazar Haftası', 'Sattığın her ürün %15 pahalı', 'img/sahne-siparis.jpg'], macera: ['Macera Haftası', 'Zindanda 1 hak fazla, kürek iki kat hızlı gelir', 'img/bg-zindan.jpg'], bilge: ['Bilgelik Haftası', 'Tecrübe puanı %30 fazla', 'img/kr-efsane-3.jpg'],
};
export const kuralOf = (now = Date.now()) => { const L = Object.keys(KURAL), id = L[((hafta(now) - 2) % L.length + L.length) % L.length]; return { id, ad: KURAL[id][0], yazi: KURAL[id][1], img: KURAL[id][2] }; };
// ---------- tombala: bütün aile için aynı sayılar, herkese ayrı kart
export const TOMB_GUN = 12, TOMB_JOKER = 3;
const uret = (t) => { let x = (Math.abs(Math.floor(t)) % 2147483646) + 1; return () => ((x = (x * 48271) % 2147483647) / 2147483647); };
const kar = (L, r) => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
export const tombSayi = (wk) => { const r = uret(wk * 7331 + 17); for (let i = 0; i < 5; i++) r(); return kar(Array.from({ length: 90 }, (_, i) => i + 1), r); };
// 3 satır × 9 sütun: her satırda 5 sayı, sütunlar onluklara göre; boş kareler 0
export function tombKart(rnd = Math.random) {
  for (;;) { const sat = [0, 1, 2].map(() => kar([0, 1, 2, 3, 4, 5, 6, 7, 8], rnd).slice(0, 5)), K = Array(27).fill(0); let ok = true;
    for (let c = 0; c < 9; c++) { const S = [0, 1, 2].filter((s) => sat[s].includes(c)), a = c * 10 + (c ? 0 : 1), b = c === 8 ? 90 : c * 10 + 9; if (!S.length) { ok = false; break; } const L = kar(Array.from({ length: b - a + 1 }, (_, i) => a + i), rnd).slice(0, S.length).sort((x, y) => x - y); S.forEach((s, i) => { K[s * 9 + c] = L[i]; }); }
    if (ok) return K; }
}
export const TOMB_AD = ['Birinci çinko', 'İkinci çinko', 'Tombala'];
export const tombOdul = (i, c) => [{ konserve: 800 * c, h60: 1 }, { konserve: 1600 * c, h60: 2, parca: 6, anahtar: 1 }, { konserve: 4000 * c, h60: 5, parca: 12, anahtar: 3 }][i];
// ---------- podyum: haftanın temasına uyan fotoğraf, aile yıldız verir (aile/podyum: { wk, g: { uid: foto }, oy: { uid: { hedef: 1-5 } }, once })
export const TEMA = [['Kış Masalı', ['kis', 'yilbasi', 'yildiz'], ['yb-fener', 'yb-eldiven', 'yb-kure']], ['Denizler Hâkimi', ['korsan', 'sampiyon'], ['is-dumen', 'mu-pusula', 'is-inci']], ['Saray Balosu', ['altin', 'sultan', 'klasik'], ['mu-kadeh', 'gu-tuy', 'mu-yuzuk']], ['Bahar Bahçesi', ['bahce', 'kizil'], ['gu-sans', 'ye-tuy', 'is-nal']], ['Cesur Yürek', ['sovalye', 'ejder', 'sampiyon'], ['gu-kalkan', 'gu-alev', 'is-davul']], ['Efsaneler Gecesi', ['ejder', 'anka', 'yildiz', 'altin'], ['gu-kure', 'gu-yumurta', 'is-kristal']]];
export const tema = (wk = hafta()) => { const [ad, k, s] = TEMA[((wk - 3) % TEMA.length + TEMA.length) % TEMA.length]; return { ad, k, s }; };
export const PROP = ['yb-fener', 'yb-eldiven', 'yb-kure', 'is-dumen', 'mu-pusula', 'is-inci', 'mu-kadeh', 'gu-tuy', 'mu-yuzuk', 'gu-sans', 'ye-tuy', 'is-nal', 'gu-kalkan', 'gu-alev', 'is-davul', 'gu-kure', 'gu-yumurta', 'is-kristal'];
export const podPuan = (P, uid) => { const g = P?.g?.[uid]; if (!g) return 0; const T = tema(P.wk); return Object.values(P.oy || {}).reduce((a, o) => a + Math.max(0, Math.min(5, +o?.[uid] || 0)), 0) + (T.k.includes(g.k) ? 2 : 0) + (T.s.includes(g.s) ? 1 : 0); };
export const podSira = (P) => Object.keys(P?.g || {}).map((uid) => ({ uid, ...P.g[uid], p: podPuan(P, uid) })).sort((a, b) => b.p - a.p || (a.at || 0) - (b.at || 0));
export function podYaz(D, uid, { wk, foto, oy }) {
  if (!D.wk || D.wk < wk) { const once = D.wk ? { wk: D.wk, g: D.g || {}, oy: D.oy || {} } : null; for (const k of Object.keys(D)) delete D[k]; Object.assign(D, { wk, g: {}, oy: {} }); if (once) D.once = once; }
  if (D.wk === wk) { if (foto) D.g[uid] = { ...foto, at: D.g[uid]?.at || Date.now() }; if (oy && oy[0] !== uid && D.g[oy[0]]) (D.oy[uid] ??= {})[oy[0]] = Math.max(1, Math.min(5, Math.round(oy[1]))); } return JSON.parse(JSON.stringify(D));
}
export const HaftalikEko = {
  kuralMi(id, now = Date.now()) { return (this.w.castle || 1) >= 4 && kuralOf(now).id === id; },
  get tomb() { const wk = hafta(); if (this.w.tomb?.wk !== wk) this.w.tomb = { wk, t: tombKart(), ac: 0, jk: [], od: [] }; return this.w.tomb; },
  tombAcik() { return (this.w.castle || 1) >= 5; },
  tombGun(now = Date.now()) { return Math.floor((now + 3 * 3600e3 - 4 * 864e5) / 864e5) - hafta(now) * 7 + 1; }, // pazartesi 1, pazar 7
  tombCekilen() { return new Set(tombSayi(this.tomb.wk).slice(0, this.tomb.ac * TOMB_GUN)); },
  tombBekler(now) { return Math.max(0, this.tombGun(now) - this.tomb.ac); },
  tombCek(now = Date.now()) { const T = this.tomb; if (this.tombBekler(now) < 1) return { ok: false, why: 'Bugünün sayıları çekildi, yarın yine gel' }; const L = tombSayi(T.wk).slice(T.ac * TOMB_GUN, ++T.ac * TOMB_GUN); return { ok: true, L, tut: L.filter((n) => T.t.includes(n)) }; },
  tombIsaret(n) { return this.tomb.jk.includes(n) || this.tombCekilen().has(n); },
  tombJoker(now = Date.now()) { return Math.min(TOMB_JOKER, Math.floor((this.tombGun(now) + 1) / 2)) - this.tomb.jk.length; },
  tombJokerKoy(n, now) { if (!this.tomb.t.includes(n) || !n || this.tombIsaret(n)) return { ok: false, why: 'Bu sayı zaten kapalı' }; if (this.tombJoker(now) < 1) return { ok: false, why: 'Jokerin yok. İki günde bir yeni joker gelir' }; this.tomb.jk.push(n); return { ok: true }; },
  // çekilirken karttaki sayıyı kendisi yakalayana küçük ödül: sayı başına bir kez
  tombYakala(n) { const T = this.tomb; T.yk ??= []; if (!n || !T.t.includes(n) || T.yk.includes(n) || !this.tombCekilen().has(n)) return null; T.yk.push(n); const R = { konserve: 60 * Math.max(1, this.w.castle), ...(T.yk.length % 5 === 0 ? { h5: 3 } : {}) }; this.give(R); return R; },
  tombSatir() { const T = this.tomb; return [0, 1, 2].filter((s) => T.t.slice(s * 9, s * 9 + 9).every((n) => !n || this.tombIsaret(n))).length; },
  tombHazir() { return this.tombAcik() ? Math.max(0, this.tombSatir() - this.tomb.od.length) : 0; },
  tombAl() { const T = this.tomb, i = T.od.length; if (this.tombSatir() <= i) return { ok: false, why: 'Önce bir satırı kapat' }; T.od.push(i); const R = tombOdul(i, Math.max(1, this.w.castle)); this.give(R); if (i === 2) this.kartVer?.(3); return { ok: true, i, R }; },
  podHazir(D, me) { const P = D?.wk < hafta() ? D : D?.once; if (!P || P.wk >= hafta() || P.wk < hafta() - 2 || (this.w.pod?.od || 0) >= P.wk) return null; const i = podSira(P).findIndex((x) => x.uid === me); return i < 0 ? null : { sira: i + 1, wk: P.wk }; },
  podAl(D, me) { const h = this.podHazir(D, me); if (!h) return { ok: false, why: 'Bekleyen ödül yok' }; (this.w.pod ??= {}).od = h.wk; const c = Math.max(1, this.w.castle), k = [3, 2, 1.5, 1][Math.min(3, h.sira - 1)]; const R = { konserve: Math.round(1500 * c * k), parca: Math.round(5 * k), h60: Math.ceil(k), anahtar: Math.ceil(k) }; this.give(R); this.kartVer?.(h.sira === 1 ? 2 : 1); return { ok: true, sira: h.sira, R }; },
};
