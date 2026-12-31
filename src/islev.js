// Pati Kalesi — v143 binaların gerçek işi (Economy'ye karışır): Terzi üniforması, Vergi Dairesi tahsilatı,
// Kervansaray misafirleri, Postane kutusu, bina tavsiyeleri, etkinlik ipuçları ve günlük görev bonusu.
import { B, RES, RESEARCH } from './data.js?v=187';

const SAAT = 3600e3;
export const UNIFORMA = {
  isci: { ad: 'İşçi önlüğü', renk: 0xe0a02a, yazi: 'Tarla, orman ve maden üretimi +%10', cost: (c) => ({ konserve: 120 * c, odun: 45 * c }) },
  asker: { ad: 'Asker üniforması', renk: 0xb8322a, yazi: 'Askerlerin canı ve hasarı +%10', cost: (c) => ({ konserve: 150 * c, demir: 3 * c }) },
  esnaf: { ad: 'Esnaf cübbesi', renk: 0x2f8a5a, yazi: 'Satış geliri +%10', cost: (c) => ({ konserve: 100 * c, tas: 35 * c }) },
};
const TAHSIL = 6 * SAAT, KONAK = 6 * SAAT;

export const Islev = {
  lvo(t) { return this.lvOf(t) || 0; },
  // ---------- Terzi: üniforma, 4 saat + seviye başına 6 dk ----------
  uniforma(now = Date.now()) { const u = this.w.uni; return u && u.until > now ? u : null; },
  uniformaSure() { return (4 * 60 + this.lvo('terzi') * 6) * 60; },
  uniformaDik(id, now = Date.now()) {
    const U = UNIFORMA[id]; if (!U || !this.lvo('terzi')) return { ok: false, why: 'Önce Terzi kur' };
    const u = this.uniforma(now); if (u) return { ok: false, why: `${UNIFORMA[u.id].ad} hâlâ giyili` };
    const c = U.cost(Math.max(1, this.w.castle)); if (!this.canAfford(c)) return { ok: false, why: 'Kaynak yetmiyor' };
    this.pay(c, 'Terzi'); this.w.uni = { id, until: now + this.uniformaSure() * 1000 }; return { ok: true, U };
  },
  uniTech(id) { const u = this.uniforma(); if (!u) return 0; if (u.id === 'isci' && ['orman', 'maden', 'tarim'].includes(id)) return .1; if (u.id === 'asker' && ['saldiri', 'zirh'].includes(id)) return .1; return 0; },
  // ---------- Vergi Dairesi: 6 saatte bir tahsilat ----------
  tahsilat(now = Date.now()) {
    const l = this.lvo('vergid'); if (!l) return null; const s = (this.w.tahsil ??= now - TAHSIL), doluluk = Math.min(1, Math.max(0, (now - s) / TAHSIL));
    const tam = Math.round(this.pop * Math.max(1, this.w.castle) * .9 * (1 + .04 * l)); return { tam, n: Math.floor(tam * doluluk), doluluk, hazir: doluluk >= 1, kalan: Math.max(0, s + TAHSIL - now) / 1000 };
  },
  tahsilEt(now = Date.now()) { const T = this.tahsilat(now); if (!T || T.doluluk < .1) return { ok: false, why: 'Kasada henüz vergi birikmedi' }; this.w.tahsil = now; const g = this.give({ konserve: T.n }); return { ok: true, n: T.n, g }; },
  // ---------- Kervansaray: her 6 saatte bir konuk; isteğini verirsen karşılığını bırakır ----------
  konuk(now = Date.now()) {
    const l = this.lvo('kervansaray'); if (!l) return null; const blk = Math.floor(now / KONAK), M = this.w.konuk;
    if (!M || M.blk !== blk) {
      let s = (blk * 2654435761) >>> 0; const r = () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296), c = Math.max(1, this.w.castle), g = Math.sqrt(l), sec = (L) => L[Math.floor(r() * L.length)];
      r(); r(); const yemek = Object.keys(RES).filter((k) => B.firin?.craft?.[k] || B.suthane?.craft?.[k]).filter((k) => k !== 'sofra' && this.acikMi(k) && this.w.bld.some((b) => b.lv >= 1 && B[b.t].craft?.[k])), ham = ['odun', 'tas', 'havuc'].filter((k) => this.acikMi(k)); if (!ham.length) ham.push('odun');
      const tur = yemek.length ? Math.floor(r() * 4) : 0, y = yemek.length ? sec(yemek) : null, h = sec(ham), n = 2 + Math.floor(c / 3);
      const T = [
        { ad: 'Gezgin tüccar', img: 'img/i-tuccar.png', soz: 'Yükümü hafifletmem lazım. Bana biraz malzeme ver, sana şehirden getirdiklerimi bırakayım.', ver: { [h]: 60 * c }, al: c >= 3 ? { demir: Math.round(8 * c * g / 2) } : { konserve: Math.round(120 * c * g) } },
        { ad: 'Yorgun yolcu', img: 'img/m-nine.png', soz: 'Uzun yoldan geldim, sıcak bir yemek iyi olurdu.', ver: { [y]: n }, al: { konserve: Math.round(140 * c * g), h5: 1 } },
        { ad: 'Gezgin bilge', img: 'img/z-ozan.jpg', soz: 'Bir sofra karşılığında kahramanlarına eski bir savaş sırrı öğreteyim.', ver: { [y]: n + 1 }, al: { parca: 2 + Math.floor(l / 10), kristal: 2 + Math.floor(c / 3) } },
        { ad: 'Paralı asker', img: 'img/u-kilicli.jpg', soz: 'Kılıcım keskin, karnım aç. Doyur, sana hizmet edeyim.', ver: { [y]: n, konserve: 60 * c }, al: { h60: 1, konserve: 40 * c }, asker: 2 + Math.floor(l / 8) },
      ][tur]; this.w.konuk = { blk, ...T, ok: false };
    }
    return { ...this.w.konuk, kalan: ((blk + 1) * KONAK - now) / 1000 };
  },
  konukAgirla(now = Date.now()) {
    const K = this.konuk(now); if (!K || K.ok) return { ok: false }; if (!this.canAfford(K.ver)) return { ok: false, why: 'İstediği şey depoda eksik' };
    this.pay(K.ver, 'Kervansaray'); this.w.konuk.ok = true; const got = this.give(K.al); let asker = 0;
    if (K.asker) { asker = Math.min(K.asker, Math.max(0, this.armyCap - this.armyCount())); this.army.kilicli = (this.army.kilicli || 0) + asker; } this.gainXp(20); return { ok: true, got, asker, ad: K.ad };
  },
  // ---------- hangi binada bekleyen iş var: haritadaki balon ----------
  binaIsi(b, now) {
    if (b.t === 'postane' && this.postaHazir(now)) return '<b>✉️ Mektup var</b>';
    if (b.t === 'vergid' && this.tahsilat(now)?.hazir) return '<b>💰 Vergi hazır</b>';
    if (b.t === 'kervansaray') { const K = this.konuk(now); if (K && !K.ok) return '<b>🐫 Konuk var</b>'; }
    return '';
  },
  // ---------- bağlamsal tavsiye: bina sayfasında "şimdi ne yapmalı" ----------
  tavsiye(b) {
    const L = [], ak = this.done('akademi')[0], ars = (id) => { if (ak) L.push({ i: '🎓', t: `Akademi: ${RESEARCH[id].ad}`, a: `${RESEARCH[id].desc} (Sv ${this.w.research?.[id] || 0})`, g: ['bina', ak.id] }); else L.push({ i: '🎓', t: 'Akademi kur', a: `${RESEARCH[id].ad}: ${RESEARCH[id].desc}`, g: ['insa', 'akademi'] }); };
    const git = (t, i, ad, a) => { const x = this.done(t)[0]; if (x) L.push({ i, t: `${B[t].ad}: ${ad}`, a, g: ['bina', x.id] }); else if (this.canBuild(t).ok) L.push({ i, t: `${B[t].ad} kur`, a, g: ['insa', t] }); };
    const t = b.t;
    if (t === 'depo') { const dolu = Object.keys(RES).filter((k) => k !== 'konserve' && this.res[k] >= this.capOf(k) && this.capOf(k) > 0); if (dolu.length) git('pazar', '⚖️', 'fazlayı sat', `${dolu.slice(0, 3).map((k) => RES[k].ad).join(', ')} doldu`); ars('depo'); }
    else if (t === 'oduncu' || t === 'kereste') ars('orman'); else if (['tasocagi', 'demir', 'tugla', 'demirci', 'kmaden'].includes(t)) ars('maden');
    else if (['tarla', 'ahir', 'balikci', 'kumes', 'arici', 'bag', 'cay', 'meyve', 'kasap'].includes(t)) ars('tarim'); else if (t === 'pazar') { ars('ticaret'); git('vergid', '⚖️', 'satış geliri', 'Her seviyesi satış gelirini artırır'); }
    else if (t === 'kule') { ars('kule'); git('kusatma', '💣', 'kuleleri güçlendir', 'Kuleler koçbaşı ve mancınığa da vurur'); } else if (['kisla', 'okcu', 'topcu'].includes(t)) { ars('saldiri'); git('talimhane', '🎯', 'eğitim hızı', 'Askerler daha çabuk yetişir'); if (this.armyCount(this.wounded) > 0) git('revir', '🩹', 'yaralılar', `${this.armyCount(this.wounded)} asker iyileşmeyi bekliyor`); }
    else if (t === 'surlar') ars('kapi'); else if (t === 'revir') { git('hamam', '♨️', 'şifalı su', 'Yaralılar daha hızlı iyileşir'); ars('zirh'); } else if (t === 'talimhane') ars('egitim');
    else if (t === 'salon') L.push({ i: '🦸', t: 'Kahramanlarını güçlendir', a: 'Seviye, aksesuar ve komutan seçimi', g: ['karakter', ''] }); else if (t === 'iksir') L.push({ i: '🛡', t: 'Saldırıdan önce Kalkan iç', a: 'Kapı canı yarım saat +%50 olur', g: null }); else if (t === 'kedievi' && this.free > 0) L.push({ i: '🔨', t: `${this.free} kedi boşta`, a: 'Boştakiler inşaata imece yapar; istersen üretime dağıt', g: ['koy', ''] });
    else if (['firin', 'suthane', 'degirmen'].includes(t)) L.push({ i: '⭐', t: 'Ürün ustalığı', a: 'Aynı ürünü çok yaptıkça daha hızlı ve kaliteli çıkar', g: ['ustalik', ''] }); else if (t === 'liman') L.push({ i: '🗺', t: 'Seferler ganimet getirir', a: 'Korsan Tekboynuz vali olursa yol kısalır', g: ['karakter', ''] });
    return L.slice(0, 2);
  },
  // ---------- etkinlik ipucu: açık etkinlikte bu bina işe yarıyor mu? ----------
  etkinlikIpucu(b) {
    const E = this.event, d = B[b.t]; if (!E) return null;
    const uyar = { toplama: () => !!(d.prod || d.farm || d.craft), istila: () => ['kule', 'kisla', 'okcu', 'topcu', 'surlar', 'gozcu', 'karakol', 'kusatma'].includes(b.t), av: () => ['salon', 'kisla', 'okcu', 'topcu', 'talimhane'].includes(b.t), insaat: () => b.lv < this.maxLv(b.t) }[E.id]?.();
    return uyar ? { ad: E.ad, img: E.img, yazi: { toplama: 'Buradan topladığın her 10 ürün 1 puan', istila: 'Bu bina saldırıda daha çok düşman yenmeni sağlar: düşman 4, patron 60 puan', av: 'Güçlü ordu canavara daha çok vurur: her 50 hasar 1 puan', insaat: `Bu binayı yükseltince ${25 * (b.lv + 1)} puan` }[E.id] } : null;
  },
};
