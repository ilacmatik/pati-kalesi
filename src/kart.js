// v181: Kart albümü: paketten kart çıkar, seri tamamlanınca ödül ve kalıcı güç. Fazla kart aileye gönderilir ya da yıldıza çevrilir. Sayfa kartSayfa.js'te.
// Kayıt: w.kart = { v: { kartId: adet }, pk: paket, bT: bedava paketin saati, yz: yıldız, al: [ödülü alınan seri], ac: açılan paket, is: [istediğim], g: { gun, n } }
const S = (id, ad, im, L) => ({ id, ad, im, L: L.map(([k, a, r]) => ({ id: `${id}.${k}`, k, ad: a, r, img: `img/${im}${k}.jpg` })) });
export const SERI = [
  S('koy', 'Köy Hayatı', 'b-', [['tarla', 'Tarla', 1], ['kedievi', 'Kedi Evi', 1], ['oduncu', 'Oduncu', 1], ['kumes', 'Kümes', 1], ['ahir', 'Ahır', 1], ['degirmen', 'Değirmen', 1], ['firin', 'Fırın', 1], ['pazar', 'Pazar', 2], ['liman', 'Liman', 2]]),
  S('usta', 'Usta Eller', 'b-', [['kereste', 'Kerestehane', 1], ['tugla', 'Tuğla Ocağı', 1], ['kasap', 'Kasap', 1], ['suthane', 'Süthane', 1], ['arici', 'Arıcı', 1], ['bag', 'Bağ', 1], ['terzi', 'Terzi', 2], ['demirci', 'Demirci', 2], ['iksir', 'İksirhane', 2]]),
  S('asker', 'Kral Ordusu', 'u-', [['kilicli', 'Kılıçlı', 1], ['okcu', 'Okçu', 1], ['kalkanli', 'Kalkanlı', 1], ['mizrakli', 'Mızraklı', 1], ['kazmaci', 'Kazmacı', 1], ['avci', 'Avcı', 2], ['topcu', 'Topçu', 2], ['akinci', 'Akıncı', 2], ['sovalye', 'Şövalye', 3]]),
  S('cete', 'Fare Çetesi', 'd-', [['mizrakci', 'Mızrakçı Fare', 1], ['kilicli', 'Kılıçlı Fare', 1], ['sapanci', 'Sapancı Fare', 1], ['davulcu', 'Davulcu Fare', 1], ['kopek', 'Sokak Köpeği', 1], ['rakun', 'Rakun', 2], ['tilki', 'Tilki', 2], ['kostebek', 'Köstebek', 2], ['kaptan', 'Fare Kaptan', 3]]),
  S('dev', 'Büyük Düşmanlar', 'd-', [['buldok', 'Buldok', 1], ['kuzgun', 'Kuzgun', 1], ['kirpi', 'Kirpi', 1], ['yarasa', 'Yarasa', 2], ['kartal', 'Kartal', 2], ['ayi', 'Ayı Reis', 2], ['kaplumbaga', 'Kaplumbağa', 2], ['kralbuldok', 'Kral Buldok', 3], ['kurtkral', 'Kurt Kral', 3]]),
  S('kale', 'Kalenin Yolu', 'kale-', [['karton', 'Karton Kale', 1], ['tahta', 'Tahta Kale', 1], ['tas', 'Taş Kale', 1], ['yukseliyor', 'İnşaat Günü', 2], ['hasarli', 'Zor Gece', 2], ['buyuk', 'Büyük Kale', 2], ['saray', 'Saray', 3], ['kristal', 'Kristal Saray', 3], ['imparator', 'İmparator Sarayı', 4]]),
  S('kah', 'Kahramanlar', 'h-', [['karabas', 'Karabaş', 2], ['tarcin', 'Tarçın', 2], ['demirpati', 'Demirpati', 2], ['pamuk', 'Pamuk', 2], ['minnos', 'Minnoş', 3], ['golge', 'Gölge', 3], ['cark', 'Çark', 3], ['pirlanta', 'Pırlanta', 3], ['tekboynuz', 'Tekboynuz', 4]]),
  S('dolap', 'Kral Dolabı', 'ks-', [['klasik', 'Klasik Kral', 1], ['bahce', 'Bahçıvan', 2], ['korsan', 'Korsan', 2], ['sovalye', 'Şövalye', 2], ['kis', 'Kış Kralı', 3], ['altin', 'Altın Kral', 3], ['sultan', 'Sultan', 3], ['ejder', 'Ejder Kral', 4], ['anka', 'Anka Kral', 4]]),
  S('eski', 'Eski Hikâyeler', 'kr-eski-', [['1', 'Kayıp Taç', 2], ['2', 'İlk Çit', 2], ['3', 'Fırtınalı Deniz', 3], ['4', 'Kristal Mağara', 3], ['5', 'Ejderle Dostluk', 3], ['6', 'Büyük Ziyafet', 4]]),
  S('efs', 'Efsane Kediler', 'kr-efsane-', [['1', 'Buz Kraliçesi', 3], ['2', 'Gece Pençesi', 3], ['3', 'Yıldız Bilgesi', 3], ['4', 'Kaptan Papağan', 4], ['5', 'Ateş Ustası', 4], ['6', 'Neşeli Ozan', 4]]),
];
export const KART = Object.fromEntries(SERI.flatMap((s) => s.L.map((k) => [k.id, { ...k, seri: s.id }])));
export const KART_N = Object.keys(KART).length, NADIR = ['', 'Sıradan', 'Nadir', 'Destan', 'Efsane'], KART_KALE = 5, PAKET_SAAT = 6, PAKET_BIRIK = 3, GONDER_GUN = 5;
export const YILDIZ = [0, 1, 3, 9, 25], YILDIZ_AL = [0, 15, 40, 120, 320]; const SANS = [0, .6, .28, .1, .02];
const gun = (t) => Math.floor((t + 3 * 3600e3) / 864e5), H = PAKET_SAAT * 3600e3;
export const seriOdul = (i, c) => ({ konserve: 2500 * c * (1 + .2 * i), anahtar: 2 + Math.floor(i / 3), h60: 2 + Math.floor(i / 2), parca: 8 + 2 * i, ...(i >= 3 ? { kristal: 10 + 5 * i } : {}) });
export const KartEko = {
  get kart() { const K = (this.w.kart ??= {}); K.v ??= {}; K.al ??= []; K.is ??= []; K.pk ??= 2; K.yz ??= 0; K.ac ??= 0; return K; },
  kartAcik() { return (this.w.castle || 1) >= KART_KALE; },
  // bedava paket: 6 saatte bir, en çok 3 birikir
  kartBedava(now = Date.now()) { const K = this.kart; if (!K.bT || K.bT > now + 6e4) K.bT = now - (K.bT ? 0 : H); return Math.min(PAKET_BIRIK, Math.floor((now - K.bT) / H)); },
  kartSonra(now = Date.now()) { const n = this.kartBedava(now); return n >= PAKET_BIRIK ? 0 : H - (now - this.kart.bT) % H; },
  kartPaketSay(now) { return this.kart.pk + this.kartBedava(now); },
  kartVer(n = 1) { this.kart.pk += n; },
  kartVar(id) { return this.w.kart?.v?.[id] || 0; },
  kartSay() { return Object.keys(this.w.kart?.v || {}).filter((k) => KART[k]).length; },
  seriSay(s) { return s.L.filter((k) => this.kartVar(k.id)).length; },
  kartCek(rnd = Math.random, enAz = 1) {
    let r = enAz; { let x = rnd() * SANS.slice(enAz).reduce((a, b) => a + b, 0); for (r = enAz; r < 4; r++) { x -= SANS[r]; if (x < 0) break; } }
    const L = Object.values(KART).filter((k) => k.r === r), sec = () => L[Math.min(L.length - 1, Math.floor(rnd() * L.length))]; let k = sec(); if (this.kartVar(k.id) && rnd() < .45) k = sec(); return k; // elinde varsa yarı ihtimalle bir kez daha çeker
  },
  kartPaketAc(now = Date.now(), rnd = Math.random) {
    const K = this.kart; if (!this.kartAcik()) return { ok: false, why: `${KART_KALE}. kalede açılır` }; if (this.kartBedava(now) > 0) K.bT = Math.max(K.bT, now - PAKET_BIRIK * H) + H; else if (K.pk > 0) K.pk--; else return { ok: false, why: 'Paketin yok, biraz bekle' };
    const n = this.kuralMi?.('koleksiyon', now) ? 5 : 4, L = []; for (let i = 0; i < n; i++) { const k = this.kartCek(rnd, i === n - 1 ? 2 : 1); L.push({ ...k, yeni: !this.kartVar(k.id) }); K.v[k.id] = (K.v[k.id] || 0) + 1; }
    K.ac++; K.is = K.is.filter((id) => !this.kartVar(id)); return { ok: true, L };
  },
  kartFazla() { return Object.entries(this.w.kart?.v || {}).filter(([k, n]) => KART[k] && n > 1).map(([k, n]) => ({ ...KART[k], n: n - 1 })).sort((a, b) => b.r - a.r); },
  kartFazlaYildiz() { return this.kartFazla().reduce((a, k) => a + k.n * YILDIZ[k.r], 0); },
  kartCevir() { const y = this.kartFazlaYildiz(); if (!y) return { ok: false, why: 'Fazla kartın yok' }; for (const k of this.kartFazla()) this.kart.v[k.id] = 1; this.kart.yz += y; return { ok: true, y }; },
  kartAlYildiz(id) { const k = KART[id]; if (!k || this.kartVar(id)) return { ok: false, why: 'Bu kart sende var' }; const f = YILDIZ_AL[k.r]; if (this.kart.yz < f) return { ok: false, why: `${f} yıldız gerekli, sende ${this.kart.yz} var` }; this.kart.yz -= f; this.kart.v[id] = 1; this.kart.is = this.kart.is.filter((x) => x !== id); return { ok: true, k }; },
  seriHazir(i) { const s = SERI[i]; return !!s && !this.w.kart?.al?.includes(s.id) && this.seriSay(s) === s.L.length; },
  kartHazir() { return SERI.filter((_, i) => this.seriHazir(i)).length; },
  seriAl(i) { if (!this.seriHazir(i)) return { ok: false, why: 'Önce seriyi tamamla' }; this.kart.al.push(SERI[i].id); return { ok: true, s: SERI[i], got: this.give(seriOdul(i, Math.max(1, this.w.castle))) }; },
  kartBonus() { return .01 * (this.w.kart?.al?.length || 0); }, // tamamlanan her seri üretim +%1
  kartIste(id) { const L = this.kart.is; if (!KART[id] || this.kartVar(id)) return { ok: false, why: 'Bu kart sende var' }; if (L.includes(id)) { L.splice(L.indexOf(id), 1); return { ok: true, sil: 1 }; } if (L.length >= 3) return { ok: false, why: 'Aynı anda en çok 3 kart isteyebilirsin' }; L.push(id); return { ok: true }; },
  kartGonderHak(now = Date.now()) { const g = this.w.kart?.g; return g?.gun === gun(now) ? Math.max(0, GONDER_GUN - g.n) : GONDER_GUN; },
  // gönderme buluta ulaştıktan sonra çağrılır: kart eksilir, karşılığında yıldız gelir
  kartGonderildi(id, now = Date.now()) { const K = this.kart, k = KART[id]; if (!k || (K.v[id] || 0) < 2) return 0; K.v[id]--; if (K.g?.gun !== gun(now)) K.g = { gun: gun(now), n: 0 }; K.g.n++; const y = YILDIZ[k.r] * 2; K.yz += y; return y; },
  kartGeldi(id) { const k = KART[id]; if (!k) return null; const yeni = !this.kartVar(id); this.kart.v[id] = (this.kart.v[id] || 0) + 1; this.kart.is = this.kart.is.filter((x) => x !== id); return { k, yeni }; },
};
