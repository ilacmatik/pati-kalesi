// v156: Aile pazarı baştan. Satış, takas ve istek ilanı; istenirse tek kişiye özel.
// Mal ya da para ilan verilirken ayrılır, alışveriş tek işlemde "bitti" diye işaretlenir, ilan sahibi oyuna girince payını ilandan alır (çevrimdışıyken kaybolmaz).
import { cloudPazar, cloudPazarYaz } from './cloud.js?v=161';
import { kimim } from './online.js?v=161';
import { sohbetKart, sohbetAcik, sohbetUyeler, yuz, esc } from './sohbet.js?v=161';
import { RES, GOODS } from './data.js?v=161';

export const APZ = { belge: 'carsi', sure: 3 * 86400e3, yer: 5, alt: .5, ust: 2 };
const TURLER = ['sat', 'takas', 'istek'], MALLAR = ['odun', 'tas', 'demir', 'kilcik', ...GOODS], tr = (n) => Math.round(n).toLocaleString('tr-TR');
export const deger = (k) => RES[k].fiyat || RES[k].deger || 2;
const mal = (k) => typeof k === 'string' && MALLAR.includes(k), say = (n) => Number.isInteger(n) && n > 0 && n < 1e9;
// başkasının yazdığı ilan bozuk olabilir: tanımadığını gösterme
export const gecerli = (x) => !!x && TURLER.includes(x.tur) && mal(x.k) && say(x.n) && (x.tur === 'takas' ? mal(x.k2) && say(x.n2) : say(x.fiyat));
// kim ne verir, ne alır
export const sahipVerir = (x) => (x.tur === 'istek' ? { konserve: x.fiyat } : { [x.k]: x.n });
export const alanVerir = (x) => (x.tur === 'sat' ? { konserve: x.fiyat } : x.tur === 'takas' ? { [x.k2]: x.n2 } : { [x.k]: x.n });
export const oranOf = (x) => (x.tur === 'takas' ? deger(x.k2) * x.n2 : x.fiyat) / (deger(x.k) * x.n);
const bitmis = (x, now) => now - x.at > APZ.sure;
const yazi = (o) => Object.entries(o).map(([k, n]) => `${tr(n)} ${RES[k].ad.toLocaleLowerCase('tr')}`).join(', ');
const NET = 'Bağlantı sorunu, tekrar dene';

function ayir(e, o) { if (!e.canAfford(o)) return false; e.pay(o, 'Aile pazarı'); return true; }
const iade = (e, o) => { for (const [k, n] of Object.entries(o)) e.res[k] = (e.res[k] || 0) + n; };
export async function pazarEkle(g, v) {
  const e = g.eco, ben = kimim(), x = { tur: v.tur, k: v.k, n: v.n, ...(v.tur === 'takas' ? { k2: v.k2, n2: v.n2 } : { fiyat: v.fiyat }) };
  if (!gecerli(x) || (x.tur === 'takas' && x.k === x.k2)) return { ok: false, why: 'İlanda bir eksik var' };
  const o = oranOf(x); if ((x.n > 9 || x.tur === 'takas') && (o < APZ.alt - .12 || o > APZ.ust + .12)) return { ok: false, why: 'Fiyat değerinin yarısı ile iki katı arasında olmalı' };
  const ver = sahipVerir(x); if (!ayir(e, ver)) return { ok: false, why: 'Depondaki yetmiyor' };
  const id = `${Date.now()}${Math.floor(Math.random() * 900 + 100)}`;
  const r = await cloudPazarYaz((L, me) => { if (Object.values(L).filter((y) => y.uid === me && !y.bitti).length >= APZ.yer) return 'dolu'; L[id] = { ...x, uid: me, ad: ben.ad, at: Date.now(), ...(v.hedef ? { hedef: v.hedef, hedefAd: v.hedefAd || '' } : {}) }; return 'oldu'; }, APZ.belge);
  if (!r.ok || r.sonuc !== 'oldu') { iade(e, ver); return { ok: false, why: r.sonuc === 'dolu' ? `En çok ${APZ.yer} ilanın olabilir` : NET }; }
  g.ui.save?.(); sohbetKart({ ...x, tur: x.tur === 'sat' ? 'ilan' : x.tur }, v.hedef); return { ok: true };
}
export async function pazarAl(g, id, x0) {
  const e = g.eco, ver = alanVerir(x0); if (!ayir(e, ver)) return { ok: false, why: 'Depondaki yetmiyor' };
  const ben = kimim(), ay = (x) => ['tur', 'k', 'n', 'fiyat', 'k2', 'n2', 'uid'].every((q) => x[q] === x0[q]);
  const r = await cloudPazarYaz((L, me) => { const x = L[id]; if (!gecerli(x) || x.bitti || x.uid === me || bitmis(x, Date.now()) || (x.hedef && x.hedef !== me) || !ay(x)) return null; L[id] = { ...x, bitti: { uid: me, ad: ben.ad, at: Date.now() } }; return x; }, APZ.belge);
  if (!r.ok || !r.sonuc) { iade(e, ver); return { ok: false, why: r.ok ? 'Bu ilanı başkası kapmış' : NET }; }
  const al = sahipVerir(r.sonuc); e.give(al); e.gunlukYaz?.('🏪', `Aile pazarı: ${r.sonuc.ad} ile alışveriş, ${yazi(al)} aldın`); g.ui.save?.(); return { ok: true, al };
}
export async function pazarIptal(g, id) {
  const r = await cloudPazarYaz((L, me) => { const x = L[id]; if (!gecerli(x) || x.uid !== me || x.bitti) return null; delete L[id]; return x; }, APZ.belge);
  if (!r.ok || !r.sonuc) return { ok: false, why: r.ok ? 'Bu ilan az önce satıldı' : NET };
  g.eco.give(sahipVerir(r.sonuc)); g.ui.save?.(); return { ok: true };
}
// ilan sahibinin payı: önce kayda işlenir, sonra ilandan silinir. Numara kayıtta durduğu için silme yarıda kalsa da iki kez verilmez
let sira = Promise.resolve(), eskiBakildi = false;
export function pazarTopla(g) { return (sira = sira.catch(() => {}).then(() => topla(g))); } // sırayla: iki okuma üst üste binmesin
async function topla(g) {
  const e = g.eco, w = e.w, now = Date.now(); if (!eskiBakildi) await eskiIade(g);
  const r = await cloudPazar(APZ.belge); if (r.error) return r; const al = (w.pzAl ??= []), sil = [], L = r.ilan;
  for (const [id, x] of Object.entries(L)) {
    if (x?.uid !== r.me || !gecerli(x)) continue;
    if (x.bitti) { sil.push(id); if (al.includes(id)) continue; al.push(id); const o = alanVerir(x), kim = String(x.bitti.ad || 'Ailen'); e.give(o); e.gunlukYaz?.('🏪', `${kim} aile pazarındaki ilanını aldı: +${yazi(o)}`);
      g.sfx?.play?.('coin'); g.ui.toast(x.tur === 'istek' ? `${kim} isteğini karşıladı!` : x.tur === 'takas' ? `${kim} takasını kabul etti!` : `${kim} ilanını aldı!`, `+${yazi(o)}`, RES[Object.keys(o)[0]].img, () => g.ui.panel('apazar')); }
    else if (bitmis(x, now)) { const i = await pazarIptal(g, id); if (i.ok) { delete L[id]; g.ui.toast('İlanının süresi doldu', `${yazi(sahipVerir(x))} deponda`, RES[x.k].img); } }
  }
  if (al.length > 80) w.pzAl = al.slice(-80);
  if (sil.length) { g.hud?.(true); if (g.ui.save?.() !== false) await cloudPazarYaz((M, me) => { for (const id of sil) if (M[id]?.uid === me && M[id].bitti) delete M[id]; return 1; }, APZ.belge); for (const id of sil) delete L[id]; }
  return r;
}
// v155 ve öncesinde verilen ilanlar: malı sahibine geri ver
async function eskiIade(g) {
  const r = await cloudPazar('pazar'); if (r.error) return; eskiBakildi = true; if (!Object.values(r.ilan).some((x) => x?.uid === r.me)) return;
  const s = await cloudPazarYaz((L, me) => { const o = []; for (const [id, x] of Object.entries(L)) if (x?.uid === me) { o.push(x); delete L[id]; } return o; }, 'pazar');
  if (s.ok) { for (const x of s.sonuc || []) if (mal(x.k) && x.n > 0) g.eco.give({ [x.k]: x.n }); g.ui.save?.(); }
}
export const gorunen = (r, now = Date.now()) => Object.entries(r?.ilan || {}).filter(([, x]) => gecerli(x) && !x.bitti && !bitmis(x, now) && (x.uid === r.me || !x.hedef || x.hedef === r.me)).sort((a, b) => (b[1].hedef === r.me) - (a[1].hedef === r.me) || b[1].at - a[1].at);
// 90 saniyede bir: payları topla, yeni ilan varsa haber ver (sohbet açıksa haberi sohbet kartı verir)
export async function pazarKontrol(g) {
  const r = await pazarTopla(g); if (r.error) return; const w = g.eco.w, Y = gorunen(r).filter(([, x]) => x.uid !== r.me && x.at > (w.pzGor || 0)); g._apzYeni = Y.length;
  const son = Y.length ? Math.max(...Y.map(([, x]) => x.at)) : 0; if (son > (g._apzHaber || 0)) { g._apzHaber = son; const x = Y.find(([, q]) => q.at === son)[1]; if (!sohbetAcik() && g.raid?.state !== 'raid') g.ui.toast(`🏪 ${x.ad} pazara ilan verdi`, x.tur === 'istek' ? `${yazi({ [x.k]: x.n })} arıyor` : yazi({ [x.k]: x.n }), RES[x.k].img, () => g.ui.panel('apazar')); }
}

// ---------------- ekran ----------------
const adimOf = (n) => (n < 20 ? 1 : n < 100 ? 5 : n < 500 ? 10 : n < 5000 ? 100 : 1000);
const ORAN = [[.5, 'Dost işi'], [.75, 'Ucuz'], [1, 'Değerinde'], [1.5, 'Kârlı'], [2, 'Pahalı']];
export const CARSI_PANEL = {
  apzTaslak(tur, k) {
    const e = this.eco, bol = MALLAR.filter((q) => (e.res[q] || 0) >= 1).sort((a, b) => e.res[b] / e.capOf(b) - e.res[a] / e.capOf(a)); k ??= tur === 'istek' ? GOODS.find((q) => (e.res[q] || 0) < e.capOf(q) * .3 && e.w.gordu?.[q]) || 'odun' : bol[0]; if (!k) return null;
    const Y = { tur, k, n: 1, oran: 1, k2: null, hedef: null, sec: null }; Y.n = Math.max(1, Math.min(this.apzUst(Y), Math.max(10, Math.floor((tur === 'istek' ? e.capOf(k) : e.res[k]) * .1)))); Y.k2 = MALLAR.find((q) => q !== k && (e.res[q] || 0) < e.capOf(q) * .5 && e.w.gordu?.[q]) || (k === 'odun' ? 'tas' : 'odun'); return Y;
  },
  apzUst(Y) { const e = this.eco; return Math.max(1, Math.floor(Y.tur === 'istek' ? Math.min(e.capOf(Y.k), (e.res.konserve || 0) / Math.max(.01, deger(Y.k) * Y.oran)) : e.res[Y.k] || 0)); },
  apzIlan(Y) { const d = deger(Y.k) * Y.n * Y.oran; return { tur: Y.tur, k: Y.k, n: Y.n, ...(Y.tur === 'takas' ? { k2: Y.k2, n2: Math.max(1, Math.round(d / deger(Y.k2))) } : { fiyat: Math.max(1, Math.round(d)) }), hedef: Y.hedef, hedefAd: sohbetUyeler().find((u) => u.uid === Y.hedef)?.ad }; },
  vApazar() {
    const P = (this.pz ??= { sek: 'vitrin' }), A = this._apz, e = this.eco, ad = '🏪 Aile pazarı';
    if (!A) { this._apz = { loading: true }; pazarTopla(this.g).then((r) => { this._apz = r; if (!r.error) { e.w.pzGor = Date.now(); this.g._apzYeni = 0; } if (this.cur?.kind === 'apazar') this.render(); }); }
    if (!A || A.loading) return [ad, '<div class="ap-hero"><div><b>Pazar kuruluyor…</b></div></div>'];
    if (A.error) return [ad, `<div class="ap-bos"><img src="img/portre-uzgun.jpg" alt=""><b>Pazara ulaşamadım</b><small>${esc(A.error)}. İnternetini kontrol et.</small><button class="btn" data-act="apz-yenile">Tekrar dene</button></div>`];
    if (P.yeni) return this.vApzYeni(P.yeni);
    const L = gorunen(A), benim = L.filter(([, x]) => x.uid === A.me), diger = L.filter(([, x]) => x.uid !== A.me), V = diger.filter(([, x]) => x.tur !== 'istek'), I = diger.filter(([, x]) => x.tur === 'istek');
    const sek = (k, t, n) => `<button data-act="apz-sek" data-arg="${k}" class="${P.sek === k ? 'secili' : ''}" aria-pressed="${P.sek === k}">${t}${n ? `<i>${n}</i>` : ''}</button>`;
    let h = `<div class="ap-hero"><div><b>${diger.length ? `Ailenden ${diger.length} ilan` : 'Tezgâhlar seni bekliyor'}</b><small>Sat, takas et ya da eksiğini iste</small></div><button class="btn" data-act="apz-yeni" data-arg="sat">＋ İlan ver</button></div>
      <div class="ap-sek">${sek('vitrin', 'Vitrin', V.length)}${sek('istek', 'İstekler', I.length)}${sek('benim', 'İlanlarım', benim.length)}</div>`;
    if (P.sek === 'vitrin') h += V.length ? `<div class="ap-vitrin"><div class="ap-tente"></div><div class="ap-izgara">${V.map(([id, x]) => this.apzKart(id, x)).join('')}</div></div>` : this.apzBos('Vitrin şimdilik boş', 'İlk ilanı sen ver, ailenin haberi olsun.', 'sat');
    else if (P.sek === 'istek') h += I.length ? I.map(([id, x]) => this.apzIstek(id, x)).join('') : this.apzBos('Kimse bir şey istemiyor', 'Eksiğin varsa sen iste, ailenden biri karşılasın.', 'istek');
    else h += (benim.length ? benim.map(([id, x]) => this.apzBenim(id, x)).join('') : this.apzBos('İlanın yok', `Aynı anda ${APZ.yer} ilan verebilirsin.`, 'sat')) + '<small class="ap-not">İlan 3 gün durur. Alınmazsa malın depona geri gelir.</small>';
    if (P.sek === 'vitrin') { const F = MALLAR.filter((k) => (e.res[k] || 0) >= Math.max(10, e.capOf(k) * .7)).sort((a, b) => e.res[b] * deger(b) - e.res[a] * deger(a)).slice(0, 4);
      if (F.length && benim.length < APZ.yer) h += `<div class="ap-bas">Deponda bol olanlar</div><div class="ap-bol">${F.map((k) => `<button data-act="apz-yeni" data-arg="sat:${k}"><img src="${RES[k].img}" alt=""><b>${RES[k].ad}</b><small>${tr(Math.floor(e.res[k]))} var</small><em>Sat</em></button>`).join('')}</div>`; }
    return [ad, h];
  },
  apzBos(b, s, tur) { return `<div class="ap-bos"><img src="img/b-pazar.jpg" alt=""><b>${b}</b><small>${s}</small><button class="btn" data-act="apz-yeni" data-arg="${tur}">${tur === 'istek' ? 'Ürün iste' : 'İlan ver'}</button></div>`; },
  apzKisi(x, me) { return `<span class="ap-kisi">${yuz(x.uid, 'kucuk', x.ad)}<span>${esc(x.ad)}</span></span>`; },
  apzKart(id, x) {
    const e = this.eco, v = alanVerir(x), [k, n] = Object.entries(v)[0], var_ = Math.floor(e.res[k] || 0), yet = var_ >= n, o = oranOf(x), F = o <= .9 ? `<i class="ucuz">%${Math.round((1 - o) * 100)} ucuz</i>` : '';
    return `<article class="ap-kart ${x.hedef ? 'ozel' : ''}">${x.hedef ? '<i class="ozel">Sana özel</i>' : F}<img src="${RES[x.k].img}" alt=""><b>${tr(x.n)} ${RES[x.k].ad}</b>${this.apzKisi(x)}
      <button class="ap-al" data-act="apz-al" data-arg="${id}" ${yet && !this._apzIs ? '' : 'disabled'} aria-label="${tr(x.n)} ${RES[x.k].ad} al, karşılığı ${yazi(v)}">${x.tur === 'takas' ? '<span>Ver</span>' : ''}<b>${tr(n)}</b><img src="${RES[k].img}" alt=""></button><small>${yet ? (x.tur === 'takas' ? `${RES[k].ad} ile takas` : '&nbsp;') : `Sende ${tr(var_)} var`}</small></article>`;
  },
  apzIstek(id, x) {
    const v = Math.floor(this.eco.res[x.k] || 0), yet = v >= x.n;
    return `<div class="ap-satir ${x.hedef ? 'ozel' : ''}"><img src="${RES[x.k].img}" alt=""><div><b>${tr(x.n)} ${RES[x.k].ad} arıyor</b>${this.apzKisi(x)}<small>${x.hedef ? 'Senden istedi · ' : ''}Sende ${tr(v)} var</small></div><button class="ap-al" data-act="apz-al" data-arg="${id}" ${yet && !this._apzIs ? '' : 'disabled'} aria-label="Ver, ${tr(x.fiyat)} konserve kazan"><span>Ver</span><b>+${tr(x.fiyat)}</b><img src="${RES.konserve.img}" alt=""></button></div>`;
  },
  apzBenim(id, x) {
    const k = Math.max(0, x.at + APZ.sure - Date.now()) / 3600e3, s = k > 24 ? `${Math.floor(k / 24)} gün kaldı` : `${Math.max(1, Math.round(k))} saat kaldı`;
    return `<div class="ap-satir"><img src="${RES[x.k].img}" alt=""><div><b>${tr(x.n)} ${RES[x.k].ad}${x.tur === 'istek' ? ' istiyorsun' : ''}</b><small>${x.tur === 'istek' ? `${tr(x.fiyat)} konserve veriyorsun` : `Karşılığı ${yazi(alanVerir(x))}`}</small><small>${x.hedef ? `Sadece ${esc(x.hedefAd || 'bir kişi')} görür · ` : ''}${s}</small></div><button class="btn kucuk2 ikincil" data-act="apz-iptal" data-arg="${id}" ${this._apzIs ? 'disabled' : ''}>Geri al</button></div>`;
  },
  vApzYeni(Y) {
    const e = this.eco, geri = (t) => `<button class="ap-geri" data-act="${Y.sec ? 'apz-sec' : 'apz-vazgec'}" data-arg="">‹ ${t}</button>`;
    if (Y.sec) { const iste = Y.sec === 'k2' || Y.tur === 'istek', L = MALLAR.filter((k) => (iste ? e.w.gordu?.[k] || (e.res[k] || 0) >= 1 || ['odun', 'tas'].includes(k) : (e.res[k] || 0) >= 1) && !(Y.sec === 'k2' && k === Y.k)); if (!iste) L.sort((a, b) => e.res[b] / e.capOf(b) - e.res[a] / e.capOf(a));
      return ['🏪 Ürün seç', `${geri('İlana dön')}<div class="ap-urunler">${L.map((k) => `<button data-act="apz-urun" data-arg="${k}" class="${Y[Y.sec] === k ? 'secili' : ''}"><img src="${RES[k].img}" alt=""><b>${RES[k].ad}</b><small>${tr(Math.floor(e.res[k] || 0))} var</small></button>`).join('')}</div>`]; }
    const ust = this.apzUst(Y); Y.n = Math.max(1, Math.min(Y.n, ust)); const x = this.apzIlan(Y), ist = Y.tur === 'istek', tk = Y.tur === 'takas', U = sohbetUyeler(), kim = U.find((u) => u.uid === Y.hedef)?.ad, yok = !e.canAfford(sahipVerir(x)), az = tk && (oranOf(x) > APZ.ust + .12 || oranOf(x) < APZ.alt - .12);
    const urun = (sec, k, et) => `<button class="ap-urun" data-act="apz-sec" data-arg="${sec}"><img src="${RES[k].img}" alt=""><span><small>${et}</small><b>${RES[k].ad}</b><small>Sende ${tr(Math.floor(e.res[k] || 0))} var</small></span><em>Değiştir</em></button>`;
    const say_ = (act, v, alt) => `<div class="ap-say"><button data-act="${act}" data-arg="-" aria-label="Azalt">−</button><div><b>${v}</b><small>${alt}</small></div><button data-act="${act}" data-arg="+" aria-label="Artır">+</button></div>`;
    const cip = (act, L) => `<div class="ap-cip">${L.map(([a, t, s]) => `<button data-act="${act}" data-arg="${a}" class="${s ? 'secili' : ''}" aria-pressed="${!!s}">${t}</button>`).join('')}</div>`;
    const n4 = [[.1, 'Onda biri'], [.25, 'Çeyrek'], [.5, 'Yarısı'], [1, 'Hepsi']].map(([o, t]) => { const v = Math.max(1, Math.floor(ust * o)); return ['=' + v, ist ? tr(v) : t, Y.n === v]; }).filter((q, i, a) => a.findIndex((z) => z[0] === q[0]) === i);
    return ['🏪 Yeni ilan', `${geri('Pazara dön')}
      <div class="ap-sek">${[['sat', 'Sat'], ['takas', 'Takas et'], ['istek', 'İste']].map(([k, t]) => `<button data-act="apz-tur" data-arg="${k}" class="${Y.tur === k ? 'secili' : ''}" aria-pressed="${Y.tur === k}">${t}</button>`).join('')}</div>
      <div class="ap-kutu">${urun('k', Y.k, ist ? 'İstediğin ürün' : 'Vereceğin ürün')}${say_('apz-n', tr(Y.n), ist ? `en çok ${tr(ust)}` : `depondan %${Math.max(1, Math.round(Y.n / Math.max(1, e.res[Y.k] || 1) * 100))}`)}${cip('apz-n', n4)}</div>
      <div class="ap-kutu">${tk ? urun('k2', Y.k2, 'Karşılığında') : `<div class="ap-ust"><b>${ist ? 'Ne kadar verirsin?' : 'Fiyatı'}</b><small>Değeri ${tr(deger(Y.k) * Y.n)} konserve</small></div>`}${say_('apz-oran', `${tr(tk ? x.n2 : x.fiyat)} <img src="${RES[tk ? x.k2 : 'konserve'].img}" alt="">`, (Math.abs(Y.oran - 1) < .01 ? 'tam değerinde' : `değerinden %${Math.round(Math.abs(Y.oran - 1) * 100)} ${Y.oran < 1 ? 'ucuz' : 'pahalı'}`))}${cip('apz-oran', ORAN.map(([o, t]) => ['=' + o, t, Math.abs(Y.oran - o) < .01]))}</div>
      ${U.length ? `<div class="ap-kutu"><div class="ap-ust"><b>Kim görsün?</b></div><div class="ap-kim"><button data-act="apz-hedef" data-arg="" class="${Y.hedef ? '' : 'secili'}" aria-pressed="${!Y.hedef}"><img src="img/i-aile.png" alt=""><small>Herkes</small></button>${U.map((u) => `<button data-act="apz-hedef" data-arg="${esc(u.uid)}" class="${Y.hedef === u.uid ? 'secili' : ''}" aria-pressed="${Y.hedef === u.uid}">${yuz(u.uid)}<small>${esc(u.ad)}</small></button>`).join('')}</div></div>` : ''}
      <div class="ap-son"><p>${ist ? `${tr(x.n)} ${RES[x.k].ad.toLocaleLowerCase('tr')} için ${tr(x.fiyat)} konserve ayrılır.` : `${tr(x.n)} ${RES[x.k].ad.toLocaleLowerCase('tr')} depondan ayrılır, alınınca ${yazi(alanVerir(x))} kazanırsın.`}${kim ? ` İlanı sadece ${esc(kim)} görür.` : ''}</p><button class="btn buyuk" data-act="apz-ekle" ${yok || az || this._apzIs ? 'disabled' : ''}>${az ? 'Takas için miktarı artır' : yok ? (ist ? 'Konserven yetmiyor' : 'Depondaki yetmiyor') : ist ? 'İsteği as' : 'Pazara koy'}</button></div>`];
  },
  apzAct(a, arg) {
    const g = this.g, P = (this.pz ??= { sek: 'vitrin' }), Y = P.yeni, ust = () => { this.body.scrollTop = 0; };
    if (a === 'apz-yenile') this._apz = null;
    else if (a === 'apz-sek') P.sek = arg;
    else if (a === 'apz-yeni') { const [t, k] = arg.split(':'); P.yeni = this.apzTaslak(t, k); if (!P.yeni) return g.ui.toast('Depon boş', 'Önce biraz ürün topla'); ust(); }
    else if (a === 'apz-vazgec') { P.yeni = null; ust(); }
    else if (a === 'apz-tur' && Y) P.yeni = { ...(this.apzTaslak(arg, arg === 'istek' || Y.tur === 'istek' ? undefined : Y.k) || Y), hedef: Y.hedef };
    else if (a === 'apz-sec' && Y) { Y.sec = arg || null; ust(); }
    else if (a === 'apz-urun' && Y) { const s = Y.sec; if (s === 'k') { P.yeni = { ...this.apzTaslak(Y.tur, arg), hedef: Y.hedef, oran: Y.oran }; if (Y.k2 && Y.k2 !== arg) P.yeni.k2 = Y.k2; } else Y.k2 = arg; P.yeni.sec = null; ust(); }
    else if (a === 'apz-n' && Y) { const d = adimOf(Y.n - (arg === '-' ? 1 : 0)); Y.n = arg[0] === '=' ? +arg.slice(1) : arg === '+' ? Math.floor(Y.n / d) * d + d : Math.ceil(Y.n / d) * d - d; Y.n = Math.max(1, Math.min(this.apzUst(Y), Y.n)); }
    else if (a === 'apz-oran' && Y) Y.oran = Math.min(APZ.ust, Math.max(APZ.alt, arg[0] === '=' ? +arg.slice(1) : Math.round((Y.oran + (arg === '+' ? .05 : -.05)) * 100) / 100));
    else if (a === 'apz-hedef' && Y) Y.hedef = arg || null;
    else if (!this._apzIs) {
      const son = (is, ok) => { this._apzIs = true; is.then((r) => { this._apzIs = false; if (r.ok) ok(r); else g.ui.toast(r.why, '', 'img/b-pazar.jpg'); g.hud?.(true); return pazarTopla(g); }).then((r) => { this._apz = r; if (this.cur?.kind === 'apazar') this.render(); }).catch(() => { this._apzIs = false; this._apz = null; }); };
      if (a === 'apz-ekle' && Y) { const v = this.apzIlan(Y); son(pazarEkle(g, v), () => { P.yeni = null; P.sek = 'benim'; this.sfx.play('pop'); g.ui.toast(v.tur === 'istek' ? 'İsteğin asıldı' : 'İlanın pazarda', 'Alınınca haberin olur', RES[v.k].img); }); }
      else if (a === 'apz-al') { const x = this._apz?.ilan?.[arg]; if (gecerli(x)) son(pazarAl(g, arg, x), (r) => { this.sfx.play('coin'); const [k, n] = Object.entries(r.al)[0]; g.ui.toast('Alışveriş tamam!', `+${yazi({ [k]: n })}`, RES[k].img); }); }
      else if (a === 'apz-iptal') son(pazarIptal(g, arg), () => g.ui.toast('İlan kaldırıldı', 'Ayırdığın depona döndü'));
    }
    this.render();
  },
};
