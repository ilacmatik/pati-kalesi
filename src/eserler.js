// v153: Büyük Eserler: biriken ürün ve konserveyle aşama aşama yapılan dev yapılar. Her biri krallığın bir kuralını değiştirir.
// Durum w.eser[id] = { lv, need: {ürün: adet}, ver: {ürün: adet} }. Yeni Krallık'ta kalır.
import { RES, GOODS } from './data.js?v=194';

export const ESER_MAX = 10;
const yuzde = (v) => `%${Math.round(v * 100)}`;
export const ESER = {
  ambar: { ad: 'Kraliyet Ambarı', kis: 'Ambar', ikon: '🏛', kale: 10, kisa: 'Yedek depon. Taşan ürünü de satar', etki: (l) => `Taşan ürün ${yuzde(.4 + .04 * l)} fiyatına satılır` },
  fener: { ad: 'Büyük Fener', kis: 'Fener', ikon: '🗼', kale: 12, kisa: 'Gelecek saldırıları önceden gösterir', etki: (l) => `Sıradaki ${1 + Math.ceil(l / 2)} saldırıyı gösterir, günde ${l >= 5 ? 2 : 1} saldırıyı ${10 + 2 * l} dk erteler` },
  saat: { ad: 'Saat Kulesi', kis: 'Saat', ikon: '⏱', kale: 14, kisa: 'Kısa inşaatları anında bitirir', etki: (l) => `Her inşaattan ${3 * l} dk düşer; daha kısası anında biter` },
  pinar: { ad: 'Şifa Pınarı', kis: 'Pınar', ikon: '💚', kale: 16, kisa: 'Düşen askerleri geri getirir', etki: (l) => `Savaşta düşen askerlerin ${yuzde(.08 * l)} kadarı yaralı olarak geri döner` },
  tiyatro: { ad: 'Kraliyet Tiyatrosu', kis: 'Tiyatro', ikon: '🎭', kale: 18, kisa: 'Her gün bir gösteri seç', etki: (l) => `Seçtiğin günlük gösteri ${yuzde(.1 + .02 * l)} etki eder` },
};
export const GOSTERI = {
  bolluk: { ad: 'Bolluk oyunu', ikon: '🌾', yazi: 'üretim', tech: ['orman', 'maden', 'tarim'] },
  zafer: { ad: 'Zafer destanı', ikon: '⚔', yazi: 'asker gücü', tech: ['saldiri', 'zirh'] },
  bayram: { ad: 'Bayram şenliği', ikon: '🪙', yazi: 'satış', tech: ['ticaret'] },
};
// aşamanın büyüklüğü: kalenin kaç saatlik üretimi kadar
const SAAT = [3, 6, 10, 15, 22, 30, 38, 46, 55, 65];
const gunu = (now) => Math.floor((now + 3 * 3600e3) / 864e5);
const AGIR = ['sofra', 'kalas', 'tugla', 'celik', 'cam', 'mucevher', 'cini'];

export const EserEko = {
  get eserler() { return (this.w.eser ??= {}); },
  eserLv(id) { return this.w.eser?.[id]?.lv || 0; },
  eserAcik(id) { return this.w.castle >= ESER[id].kale || this.eserLv(id) > 0; },
  get eserBina() { const L = Object.keys(ESER).map((k) => this.eserLv(k)); return Math.min(ESER_MAX, Math.max(L[0], Math.ceil(L.reduce((a, b) => a + b, 0) / L.length))); }, // haritadaki tek binanın görünen aşaması
  eserVar() { return Object.keys(ESER).some((id) => this.eserAcik(id)); },
  // istenecek ürünler: en çok birikenlerden üçü ham, biri işlenmiş
  eserUrun(haric = []) {
    const oran = (k) => (this.res[k] || 0) / Math.max(1, this.capOf(k)), L = GOODS.filter((k) => !AGIR.includes(k) && !haric.includes(k) && this.acikMi(k)).sort((a, b) => oran(b) - oran(a) || RES[a].fiyat - RES[b].fiyat);
    return { ham: L.filter((k) => RES[k].fiyat <= 8), islenmis: L.filter((k) => RES[k].fiyat > 8) };
  },
  eserMiktar(k, deger) { return Math.max(10, Math.ceil(Math.min(deger / RES[k].fiyat, this.capOf(k) * 8) / 10) * 10); },
  eserIhtiyac(id) {
    const E = (this.eserler[id] ??= { lv: 0 }); if (E.lv >= ESER_MAX) return null;
    if (!E.need) { const V = 4500 * Math.max(8, this.w.castle) * SAAT[E.lv], U = this.eserUrun(), n = { konserve: Math.round(V * .5 / 100) * 100 };
      for (const k of U.ham.slice(0, 3)) n[k] = this.eserMiktar(k, V * .16); for (const k of U.islenmis.slice(0, 1)) n[k] = this.eserMiktar(k, V * .1);
      for (const k of ['odun', 'tas', 'demir']) n[k] = Math.max(10, Math.ceil(Math.min(V * (k === 'demir' ? .2 : .1) / RES[k].deger, this.capOf(k) * 8) / 10) * 10); // v169: eserler odun ve taş da ister
      E.need = n; E.ver = {}; E.degis = 0; }
    return E;
  },
  eserOran(id) { const E = this.eserler[id]; if (!E?.need) return 0; const L = Object.entries(E.need); return L.reduce((a, [k, v]) => a + Math.min(1, (E.ver[k] || 0) / v), 0) / L.length; },
  // verilebilecek miktar: hepsi=false iken siparişlerin istediği ve deponun beşte biri kalır, konservenin yarısı kalır
  eserVerilir(id, k, hepsi) {
    const E = this.eserIhtiyac(id); if (!E || !(k in E.need)) return 0;
    const kal = hepsi ? 0 : k === 'konserve' ? (this.res.konserve || 0) * .5 : Math.max(this.ihtiyac(k), this.capOf(k) * .2);
    return Math.max(0, Math.floor(Math.min(E.need[k] - (E.ver[k] || 0), (this.res[k] || 0) - kal)));
  },
  eserVer(id, tek) {
    if (!this.eserAcik(id)) return { ok: false, why: `${ESER[id].kale}. kalede açılır` };
    const E = this.eserIhtiyac(id); if (!E) return { ok: false, why: 'Eser tamamlandı' };
    const giden = {}; for (const k of tek ? [tek] : Object.keys(E.need)) { const n = this.eserVerilir(id, k, !!tek); if (n > 0) { this.res[k] -= n; this.yaz(k, n, ESER[id].ad); E.ver[k] = (E.ver[k] || 0) + n; giden[k] = n; } }
    if (!Object.keys(giden).length) return { ok: false, why: tek ? 'Depoda yok' : 'Şu an fazlan yok' };
    return { ok: true, giden, bitti: this.eserBitir(id) };
  },
  eserBitir(id) {
    const E = this.eserler[id]; if (!E?.need || !Object.entries(E.need).every(([k, v]) => (E.ver[k] || 0) >= v)) return false;
    E.lv++; delete E.need; delete E.ver; this.gainXp(120 * E.lv); this.emit('eser', { id, lv: E.lv }); return true;
  },
  // her aşamada bir kez: istenen ürünü başkasıyla değiştir (verilen kısım yeni ürüne değeriyle sayılır)
  eserDegis(id, k) {
    const E = this.eserIhtiyac(id); if (!E || ['konserve', 'odun', 'tas', 'demir'].includes(k) || !(k in E.need)) return { ok: false }; if (E.degis) return { ok: false, why: 'Bu aşamada bir kez değiştirilebilir' };
    const U = this.eserUrun(Object.keys(E.need)), y = (RES[k].fiyat > 8 ? U.islenmis : U.ham)[0] || U.ham[0]; if (!y) return { ok: false, why: 'Değiştirecek ürün yok' };
    const or = (E.ver[k] || 0) / E.need[k], n = this.eserMiktar(y, E.need[k] * RES[k].fiyat), yeni = {}; for (const [q, v] of Object.entries(E.need)) yeni[q === k ? y : q] = q === k ? n : v;
    E.need = yeni; delete E.ver[k]; E.ver[y] = Math.floor(n * or); E.degis = 1; return { ok: true, y };
  },
  // dakikada bir: ambar taşan ürünü satar, açıksa fazlası yapılan esere akar
  eserTick(now) {
    if ((this._esT || 0) > now) return; this._esT = now + 60e3; if (!this.w.eser) return;
    if (this.w.eserOto && this.w.eser[this.w.eserOto]?.need) { const id = this.w.eserOto, E = this.w.eser[id]; for (const k of Object.keys(E.need)) { if (k === 'konserve') continue; const n = Math.floor(Math.min(E.need[k] - (E.ver[k] || 0), (this.res[k] || 0) - this.capOf(k) * .8)); if (n > 0) { this.res[k] -= n; this.yaz(k, n, ESER[id].ad); E.ver[k] = (E.ver[k] || 0) + n; } } this.eserBitir(id); }
    const l = this.eserLv('ambar'); if (!l || this.w.ambarKapali) return;
    let para = 0; for (const k of GOODS) { if (AGIR.includes(k)) continue; const c = this.capOf(k), v = this.res[k] || 0; if (v < c * .97) continue; const n = Math.floor(v - Math.max(c * .85, this.ihtiyac(k))); if (n > 0) { this.res[k] -= n; this.yaz(k, n, 'Kraliyet Ambarı sattı'); para += n * RES[k].fiyat * (.4 + .04 * l); } }
    para = Math.round(para); if (para) { this.res.konserve += para; const A = (this.w.ambarSat ??= { g: 0, n: 0 }), g = gunu(now); if (A.g !== g) { A.g = g; A.n = 0; } A.n += para; }
  },
  // Saat Kulesi: inşaat süresi (sn)
  saatDus(sn) { return Math.max(0, sn * (1 - .01 * (this.ocakLv?.('usta') || 0)) * (1 - (this.adaB?.('fener') || 0)) * (this.gunMu?.('insaat') ? .85 : 1) * (this.kuralMi?.('insaat') ? .85 : 1) - this.eserLv('saat') * 180); },
  // Büyük Fener: günlük erteleme hakkı
  ertelemeHak(now = Date.now()) { const l = this.eserLv('fener'), D = this.w.fenerEr; return !l ? 0 : (l >= 5 ? 2 : 1) - (D?.g === gunu(now) ? D.n : 0); },
  saldiriErtele(now = Date.now()) { if (this.ertelemeHak(now) < 1) return { ok: false, why: 'Bugünkü erteleme hakkın bitti' }; const g = gunu(now), D = this.w.fenerEr; this.w.fenerEr = { g, n: (D?.g === g ? D.n : 0) + 1 }; const dk = 10 + 2 * this.eserLv('fener'); this.w.raid.next = Math.max(this.w.raid.next, now) + dk * 60e3; if (this.w.karakol?.don != null) this.w.karakol.don += dk * 60e3; return { ok: true, dk }; },
  // Kraliyet Tiyatrosu
  gosteri(now = Date.now()) { const G = this.w.gosteri; return this.eserLv('tiyatro') && G?.g === gunu(now) ? G.id : null; },
  gosteriSec(id, now = Date.now()) { if (!this.eserLv('tiyatro') || !GOSTERI[id]) return { ok: false }; if (this.gosteri(now)) return { ok: false, why: 'Bugünün gösterisi seçildi' }; this.w.gosteri = { g: gunu(now), id }; return { ok: true }; },
  eserTech(id) { const g = this.gosteri(); return g && GOSTERI[g].tech.includes(id) ? .1 + .02 * this.eserLv('tiyatro') : 0; },
  // Şifa Pınarı: düşen asker geri döner mi
  pinarKurtar(rast = Math.random) { return rast() < .08 * this.eserLv('pinar'); },
};

