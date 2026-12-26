// Pati Kalesi — Büyük Çarşı (Economy'ye karışır). v134
// Oyuncu ürünü rafa koyar; müşteriler çarşıya girip sevdikleri ürünü raftan alır. Fiyat = ürün fiyatı × günün talebi
// × doygunluk (aynı ürün çok satılınca o gün ucuzlar) × müşterinin cüzdanı. Satış ve çeşit "ün" getirir, ün çarşı seviyesini
// yükseltir: daha çok raf, daha çok ve daha zengin müşteri. Oyun kapalıyken de yarı hızla satış sürer.
import { RES, GOODS, HEROES } from './data.js?v=170';

export const KAT = {
  ham: { ad: 'Ham', ikon: '🌾', L: ['havuc', 'marul', 'balik', 'sut', 'bugday', 'misir', 'cilek', 'yumurta', 'uzum', 'elma', 'bal', 'cay', 'et'] },
  firin: { ad: 'Fırın', ikon: '🥖', L: ['ekmek', 'simit', 'kek', 'borek', 'pasta', 'recel', 'pekmez', 'balikekmek', 'firinbalik', 'un'] },
  sut: { ad: 'Süthane', ikon: '🧀', L: ['peynir', 'yogurt', 'lokum'] },
  solen: { ad: 'Şölen', ikon: '🍗', L: ['sofra'] },
  malzeme: { ad: 'Malzeme', ikon: '🧱', L: ['kalas', 'tugla', 'celik', 'cam', 'mucevher', 'cini'] },
};
export const katOfRes = (k) => Object.keys(KAT).find((c) => KAT[c].L.includes(k)) || 'ham';

// müşteriler: sev = sevdiği ürünler (önce bunlara bakar), cuz = fiyat çarpanı, agirlik = gelme sıklığı, sv = hangi çarşı seviyesinde gelir
export const MUSTERI = {
  tekir: { ad: 'Tekir Teyze', etiket: 'Mahalle', renk: '#8a6a3a', img: 'img/m-tekir.jpg', sev: ['havuc', 'marul', 'sut', 'yumurta', 'ekmek', 'elma', 'balik'], cuz: 1, adet: [2, 5], agirlik: 5, sv: 1, soz: 'Taze ne varsa alırım evladım.' },
  usta: { ad: 'Usta Pati', etiket: 'İşçi', renk: '#6a8a3a', img: 'img/m-usta.jpg', sev: ['simit', 'ekmek', 'cay', 'peynir', 'balikekmek'], cuz: 1.05, adet: [1, 3], agirlik: 4, sv: 1, soz: 'Öğle arası, bir simit bir çay!' },
  minnos: { ad: 'Minnoşlar', etiket: 'Yavrular', renk: '#d96a9a', img: 'img/m-minnos.jpg', sev: ['kek', 'pasta', 'lokum', 'recel', 'pekmez', 'bal', 'cilek'], cuz: 1.1, adet: [1, 3], agirlik: 3, sv: 2, soz: 'Tatlı var mı tatlıııı?' },
  sef: { ad: 'Şef Bıyık', etiket: 'Aşçıbaşı', renk: '#3a7f8a', img: 'img/m-sef.jpg', sev: ['un', 'peynir', 'et', 'yumurta', 'sut', 'bugday', 'balik'], cuz: .95, adet: [8, 20], agirlik: 2, sv: 2, soz: 'Mutfağa toptan malzeme lazım!' },
  seyyah: { ad: 'Seyyah Miyav', etiket: 'Gezgin', renk: '#3a7fd9', img: 'img/m-seyyah.jpg', sev: ['balikekmek', 'recel', 'pekmez', 'lokum', 'firinbalik', 'simit'], cuz: 1.15, adet: [1, 4], agirlik: 2, sv: 3, un: 3, soz: 'Bu kasabanın meşhur lezzeti ne?' },
  mirmir: { ad: 'Mırmır Bey', etiket: 'Zengin', renk: '#c99a1a', img: 'img/m-mirmir.jpg', sev: ['sofra', 'pasta', 'lokum', 'borek', 'peynir'], cuz: 1.6, adet: [1, 3], agirlik: 1.4, sv: 3, bahsis: .12, soz: 'Paranın lafı olmaz, en iyisini isterim.' },
  fistik: { ad: 'Kurnaz Fıstık', etiket: 'Tüccar', renk: '#d9662a', img: 'img/m-fistik.jpg', sev: [], kurnaz: true, cuz: .85, adet: [8, 18], agirlik: 1.6, sv: 2, soz: 'Rafta yığılanı alırım, ama pazarlıkla!' },
  kontes: { ad: 'Kontes Pamukpati', etiket: 'Soylu', renk: '#9a4ad9', img: 'img/m-kontes.jpg', sev: ['sofra', 'lokum', 'pasta'], cuz: 2, adet: [1, 2], agirlik: .7, sv: 4, parca: .18, soz: 'Sadece en zarif lezzetler, şekerim.' },
};

// ün eşikleri: ilk 10 seviye elle, sonrası 60'a kadar formülle sürer (pazar binasıyla aynı tavan)
const UN_SV = [0, 150, 500, 1100, 2000, 3300, 5000, 7500, 11000, 16000];
for (let i = 10, ad = 6000; i < 60; i++, ad *= 1.06) UN_SV.push(Math.round((UN_SV[i - 1] + ad) / 100) * 100);
export const CARSI_MAX = UN_SV.length;
export const CARSI_SV_ACIK = { 2: 'Raflar depodan kendiliğinden dolar · Yavrular, Şef Bıyık ve Kurnaz Fıstık gelir', 3: 'Gezgin ve Mırmır Bey (zengin) gelir', 4: 'Kontes Pamukpati gelir (kahraman parçası öder)', 5: 'Vitrin: 1 raf ×1,5 fiyat', 6: 'Müşteri +%20', 8: 'Gece pazarı: akşam 20-23 arası çifte müşteri', 10: 'Efsanevi çarşı: tüm satışlar +%15' };
export const carsiAcik = (n) => CARSI_SV_ACIK[n] || (n % 5 === 0 ? 'Yeni raf, fiyatlar +%2,5' : 'Fiyatlar +%0,5, biraz daha çok müşteri');
const RAF_ADET = 20; // bir rafa sığan ürün
const SAAT = 3600e3;

export const Carsi = {
  get carsi() {
    const c = (this.w.carsi ??= { un: 0, raf: [], satis: 0, kazanc: 0, gun: 0, satilan: {}, log: [], mus: 0 });
    c.raf ??= []; c.satilan ??= {}; c.log ??= [];
    return c;
  },
  get esnafMax() { return this.rafSayi; },
  esnafAyarla(d) { const c = this.carsi, n = Math.max(0, Math.min(this.esnafMax, (c.esnaf || 0) + d)); if (n > (c.esnaf || 0) && this.free < 1) return { ok: false, why: 'Boşta kedi yok: kedi evlerini büyüt' }; c.esnaf = n; return { ok: true }; },
  carsiAcik() { return this.done('pazar').length > 0; },
  // 10. seviyeden sonra çarşı, pazar binasının seviyesini geçemez; ün yine birikir
  get carsiTavan() { return Math.max(10, Math.min(CARSI_MAX, this.lvOf('pazar') || 1)); },
  get carsiSv() { const u = this.carsi.un; let s = 1; for (let i = 0; i < UN_SV.length; i++) if (u >= UN_SV[i]) s = i + 1; return Math.min(s, this.carsiTavan); },
  carsiSonrakiUn() { const s = this.carsiSv; return s >= UN_SV.length ? null : UN_SV[s]; },
  carsiOncekiUn() { return UN_SV[this.carsiSv - 1]; },
  get rafSayi() { const s = this.carsiSv; return Math.min(12, 3 + Math.min(10, s) + Math.floor((this.lvOf('pazar') || 1) / 5)) + Math.min(6, Math.floor(Math.max(0, s - 10) / 5)); },
  rafKap(i) { return RAF_ADET + (this.lvOf('pazar') || 1) * 2; },
  // dakikada gelen müşteri: çarşı seviyesi, pazar binası seviyesi, dolu raf sayısı ve gece pazarı
  musteriHizi(now = Date.now()) {
    const c = this.carsi, dolu = c.raf.filter((r) => r && r.n > 0).length; if (!dolu) return 0;
    const sv = this.carsiSv, saat = new Date(now).getHours(), gece = sv >= 8 && saat >= 20 && saat < 23;
    return (1 + .1 * (this.carsi.esnaf || 0)) * (1 + .4 * (Math.min(10, sv) - 1) + .05 * Math.max(0, sv - 10) + .05 * (this.lvOf('pazar') || 1)) * Math.min(1, .45 + dolu * .12) * (sv >= 6 ? 1.2 : 1) * (gece ? 2 : 1) * (this.festival?.(now) ? 1.3 : 1);
  },
  // bugün bu üründen çok satıldıysa fiyat düşer (her 60 adet %10, en çok %50), gün dönünce sıfırlanır
  doygunluk(k) { this.carsiGunKontrol(); return Math.max(.5, 1 - (this.carsi.satilan[k] || 0) / 600); },
  carsiGunKontrol(now = Date.now()) { const c = this.carsi, g = Math.floor((now + 3 * SAAT) / (24 * SAAT)); if (c.gun !== g) { c.gun = g; c.satilan = {}; c.mus = 0; c.gunKazanc = 0; c.mutlu = 0; c.mutsuz = 0; } },
  talep(k, now = Date.now()) { return (this.gunFiyat?.(k, now) || 1) * (k === this.featured?.(now) ? 1.6 : 1); },
  talepEtiket(k, now = Date.now()) { const t = this.talep(k, now) * this.doygunluk(k); return t >= 1.3 ? ['🔥 Çok aranıyor', '#e8301e'] : t >= 1.1 ? ['↑ Artıyor', '#f0a020'] : t >= .85 ? ['Normal', '#5aae35'] : ['😴 Durgun', '#9a8a70']; },
  carsiFiyat(k, now = Date.now(), cuz = 1, vitrin = false) {
    const base = RES[k]?.fiyat || 1;
    return Math.max(1, Math.round(base * (this.satisCarpan?.(k, now) || 1) * (k === this.featured?.(now) ? 1.6 : 1) * this.doygunluk(k) * cuz * (1 + this.tech('ticaret')) * (vitrin ? 1.5 : 1) * (this.carsiSv >= 10 ? 1.15 + .005 * (this.carsiSv - 10) : 1)));
  },
  // ---- raflar
  rafKoy(i, k, n) {
    const c = this.carsi; if (i >= this.rafSayi) return { ok: false, why: 'Bu raf henüz açılmadı' };
    const r = c.raf[i]; if (r && r.n > 0 && r.k !== k) return { ok: false, why: 'Raf dolu, önce boşalt' };
    const yer = this.rafKap(i) - (r?.k === k ? r.n : 0), ver = Math.min(n, yer, Math.floor(this.res[k] || 0));
    if (ver <= 0) return { ok: false, why: (this.res[k] || 0) < 1 ? 'Depoda yok' : 'Raf dolu' };
    this.res[k] -= ver; this.yaz(k, ver, 'Çarşı rafı'); c.raf[i] = { k, n: (r?.k === k ? r.n : 0) + ver, vit: r?.vit, ...(r?.k === k && r.oto ? { oto: 1 } : {}) };
    return { ok: true, n: ver };
  },
  rafBosalt(i) { const c = this.carsi, r = c.raf[i]; if (!r) return; if (r.n > 0) this.res[r.k] = (this.res[r.k] || 0) + r.n; c.raf[i] = r.vit ? { vit: true, n: 0 } : null; },
  rafDoldurHepsi(oto = false) { // her rafı kendi ürünüyle doldurur; otomatikte boş ya da ürünü biten rafa depodaki en kârlı ürün konur
    const c = this.carsi, bol = (k) => Math.floor((this.res[k] || 0) - this.ayrilan(k)); let top = 0;
    // v151: oyuncunun kendi koyduğu ürün, "Depodan doldur" gibi tam dolar (istersen siparişin istediği kadarı ayrılır). Oyunun seçtiği üründe depo payı korunur
    const pay = (r) => (r.oto || r.k === 'sofra' ? bol(r.k) : Math.floor((this.res[r.k] || 0) - (c.sipAyir ? this.ihtiyac(r.k) : 0)));
    if (oto && c.bosOto !== false) for (let i = 0; i < this.rafSayi; i++) {
      const r = c.raf[i]; if (c.elBos?.[i] || (r?.k && (r.n > 0 || pay(r) >= 1))) continue;
      const rafta = new Set(c.raf.filter((x, j) => j !== i && x?.k).map((x) => x.k)), k = Object.keys(RES).filter((q) => RES[q].fiyat && !rafta.has(q) && bol(q) >= 5).sort((a, b) => this.carsiFiyat(b) - this.carsiFiyat(a))[0];
      if (k) c.raf[i] = { k, n: 0, vit: r?.vit, oto: 1 };
    }
    c.raf.forEach((r, i) => { if (r?.k) { const x = this.rafKoy(i, r.k, oto ? pay(r) : 999); if (x.ok) top += x.n; } }); return top;
  },
  vitrinYap(i) { if (this.carsiSv < 5) return { ok: false, why: 'Vitrin çarşı 5. seviyede açılır' }; this.carsi.raf.forEach((r) => r && (r.vit = false)); const r = (this.carsi.raf[i] ??= { n: 0 }); r.vit = true; return { ok: true }; },
  // ---- müşteri gelişi: dt kadar sürede gelen müşterileri işler (oyun kapalıyken yarı hız)
  carsiTick(from, now, offline = false) {
    if (!this.carsiAcik()) return; this.carsiGunKontrol(now);
    const c = this.carsi; c.son ??= now; if (now - c.son < 2000 && !offline) return;
    const dk = Math.min(12 * 60, (now - c.son) / 60000); c.son = now;
    if (c.oto !== false && this.carsiSv >= 2) this.rafDoldurHepsi(true); // otomatik raf doldurma (çarşı 2. seviyeden)
    let gelen = this.musteriHizi(now) * dk * (offline ? .5 : 1);
    c.birik = (c.birik || 0) + gelen; let n = Math.floor(c.birik); c.birik -= n;
    n = Math.min(n, 400); let kazanc = 0, satis = 0;
    let bos = 0;
    for (let i = 0; i < n; i++) { if (i % 15 === 14 && c.oto !== false && this.carsiSv >= 2) this.rafDoldurHepsi(true); const r = this.musteriGelsin(now, offline); if (!r) break; if (r.uzgun) { if (++bos > 30) break; continue; } kazanc += r.para || 0; satis += r.adet || 0; }
    if (offline && kazanc) { c.offKazanc = (c.offKazanc || 0) + kazanc; }
  },
  musteriSec() {
    const sv = this.carsiSv, L = Object.entries(MUSTERI).filter(([, m]) => m.sv <= sv && (m.kurnaz || m.sev.some((k) => this.acikMi(k))));
    let top = L.reduce((a, [, m]) => a + m.agirlik, 0), x = Math.random() * top;
    for (const [id, m] of L) { x -= m.agirlik; if (x <= 0) return id; } return L[0][0];
  },
  musteriGelsin(now = Date.now(), sessiz = false) {
    const c = this.carsi, id = this.musteriSec(), M = MUSTERI[id];
    // önce sevdiği, rafta olan ürünler; yoksa rafta olan herhangi bir ürün (daha az alır)
    const raflar = c.raf.map((r, i) => ({ r, i })).filter((x) => x.r && x.r.k && x.r.n > 0);
    if (!raflar.length) return null;
    // Kurnaz Fıstık: en çok yığılmış rafı toptan alır, pazarlıkla (×0,85)
    if (M.kurnaz) raflar.sort((a, b) => b.r.n - a.r.n);
    let sec = M.kurnaz ? raflar.slice(0, 1) : raflar.filter((x) => M.sev.includes(x.r.k)), sevdi = true;
    if (!sec.length) {
      if (Math.random() < .5) { c.un = Math.max(0, c.un - 1); const kayit = { id, k: M.sev.find((k) => this.acikMi(k)) || M.sev[0], adet: 0, para: 0, uzgun: true, t: now }; c.log.unshift(kayit); c.log.length = Math.min(c.log.length, 12); c.mutsuz = (c.mutsuz || 0) + 1; if (!sessiz) this.emit('musteri', { ...kayit, b: this.done('pazar')[0] }); return kayit; }
      sec = raflar; sevdi = false; }
    // pahalı ve talepli ürünü tercih eder
    if (!M.kurnaz) sec.sort((a, b) => this.carsiFiyat(b.r.k, now) * this.talep(b.r.k, now) - this.carsiFiyat(a.r.k, now) * this.talep(a.r.k, now));
    const x = M.kurnaz ? sec[0] : sec[Math.random() < .7 ? 0 : Math.floor(Math.random() * sec.length)];
    const [a0, a1] = M.adet, ist = Math.max(1, Math.round((a0 + Math.random() * (a1 - a0)) * (sevdi ? 1 : .5)));
    const adet = Math.min(ist, x.r.n), fiyat = this.carsiFiyat(x.r.k, now, sevdi ? M.cuz : 1, x.r.vit);
    // takastan satın alınıp rafa konan mal çarşıda kâr getirmez (al-sat döngüsü olmasın): ilk o mal satılır, takas satış fiyatından
    const tAl = this.w.tAl, stok = (this.res[x.r.k] || 0) + c.raf.reduce((s, r) => s + (r && r.k === x.r.k ? r.n : 0), 0);
    let al = 0; if (tAl?.[x.r.k]) { tAl[x.r.k] = Math.min(tAl[x.r.k], stok); al = Math.min(adet, tAl[x.r.k]); tAl[x.r.k] -= al; if (!tAl[x.r.k]) delete tAl[x.r.k]; }
    const ucuz = al ? Math.max(1, Math.round((RES[x.r.k]?.fiyat || 1) * (this.gunFiyat?.(x.r.k, now) || 1))) : 0;
    const para = fiyat * (adet - al) + Math.min(fiyat, ucuz) * al;
    x.r.n -= adet; c.satilan[x.r.k] = (c.satilan[x.r.k] || 0) + adet;
    this.res.konserve += para; c.kazanc += para; c.gunKazanc = (c.gunKazanc || 0) + para; c.satis += adet; c.mus++;
    this.butce && (this.butce.gelir = (this.butce.gelir || 0) + para);
    // ün: satış değeri + çeşit + sevdiğini bulma
    const cesit = new Set(raflar.map((y) => y.r.k)).size;
    const un = Math.max(1, Math.round(para / 90)) + (sevdi ? 1 : 0) + Math.floor(cesit / 4) + (M.un || 0);
    c.un += un;
    let bahsis = null;
    if (M.bahsis && Math.random() < M.bahsis) { this.res.kristal = (this.res.kristal || 0) + 1; bahsis = '💎 +1 kristal'; }
    if (M.parca && Math.random() < M.parca) { const H = this.kahHavuz(); const h = H[Math.floor(Math.random() * H.length)]; this.addShard?.(h, 1); bahsis = `🧩 ${HEROES[h].ad} parçası`; }
    if (sevdi) c.mutlu = (c.mutlu || 0) + 1;
    const kayit = { id, k: x.r.k, adet, para, sevdi, bahsis, t: now };
    c.log.unshift(kayit); c.log.length = Math.min(c.log.length, 12);
    if (!sessiz) this.emit('musteri', { ...kayit, b: this.done('pazar')[0] });
    return kayit;
  },
  // istediğini bulamayan müşteri (gösterim için): rafta sevdiği hiçbir şey yoksa
  eksikIstek() {
    const sv = this.carsiSv, rafta = new Set(this.carsi.raf.filter((r) => r?.n > 0).map((r) => r.k)), L = [];
    for (const [id, M] of Object.entries(MUSTERI)) if (M.sv <= sv && M.sev.length && !M.sev.some((k) => rafta.has(k))) { const k = M.sev.find((q) => this.acikMi(q)); if (k) L.push({ id, k }); }
    return L;
  },
  // "ne üretmeli": rafta satılabilecek ürünleri kârına göre sıralar
  nePuretmeli(now = Date.now()) {
    const L = [];
    for (const k of GOODS) { if (!RES[k]?.fiyat || !this.acikMi(k)) continue; const f = this.carsiFiyat(k, now), t = this.talep(k, now) * this.doygunluk(k); L.push({ k, f, t, puan: f * t }); }
    return L.sort((a, b) => b.puan - a.puan);
  },
};
