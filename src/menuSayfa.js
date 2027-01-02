// v146: Menü beş sekme; ayrıca menüden açılan sezon, ustalık, kervan, savunma planı ve hikâye sayfaları
import { HEROES, RES, GOODS, ITEMS, B } from './data.js?v=201';
import { SEZON, sezonOdul, HIKAYE, hikayeGuc, hikayeOdul } from './sezon.js?v=201';
import { KERVAN, USTALIK, UST_AD } from './ekonomi2.js?v=201';
import { BASARIM } from './yenilik.js?v=201';
import { LIG_HEDEF } from './gucYolu.js?v=201';
import { KART_N } from './kart.js?v=201';
import { fmtTime } from './economy.js?v=201';

const say = (n) => Math.floor(n).toLocaleString('tr-TR'), kisa = (v) => v >= 1e6 ? (v / 1e6).toFixed(1).replace('.0', '') + 'M' : v >= 1e4 ? Math.round(v / 1000) + 'B' : say(v);
// v200: solda sekmeler, sağda liste. Sekme: [ad, simge, gruplar [başlık, satırlar], ilk açılışta "sık açtıkların"]
const SEKME = {
  bugun: ['Bugün', 'gunluk', [['Kısa süreli', ['yilbasi', 'tgemi', 'tuccar']], ['Her gün', ['gunluk', 'siparis', 'giris', 'cark']], ['Bu hafta, bu ay', ['sezon', 'etkinlik', 'tombala', 'festival']]], ['gunluk', 'siparis', 'cark', 'sezon']],
  savas: ['Savaş', 'ordu', [['Güçlen', ['gucyolu', 'run', 'ejder', 'karakter:']], ['Saldır', ['sefer', 'fetih', 'kule', 'av:']], ['Savun', ['plan', 'terhis']]], ['sefer', 'ejder', 'kule', 'run']],
  krallik: ['Krallık', 'kale', [['Yönet', ['koy', 'proje', 'yollar', 'kalfa', 'hamal', 'hazine', 'canta']], ['Ticaret', ['turist', 'tatil', 'gar', 'kervan', 'ocak']], ['Geliş', ['eser', 'nisan', 'ustalik', 'efsaneyolu', 'krallik']], ['Gez ve süsle', ['tamharita', 'sus', 'kostum', 'ziyafet']]], ['proje', 'kervan', 'hazine', 'canta']],
  eglence: ['Eğlence', 'hikaye', [['Oyna', ['kayipzindan', 'oyunlar', 'hikaye', 'harita']], ['Topla', ['album', 'kazi', 'akvaryum', 'basarim']], ['Sarayda', ['minik', 'kgunluk']]], ['oyunlar', 'kayipzindan', 'album', 'akvaryum']],
  aile: ['Aile', 'siralama', [['Birlikte', ['aile', 'ada', 'sohbet', 'apazar']], ['Yarış', ['podyum', 'siralama:duello', 'siralama:genel', 'siralama:kale', 'siralama:ordu', 'siralama:kahraman']]], ['aile', 'sohbet', 'apazar', 'ada']],
};
const mn = (x) => `img/mn/${x}.webp`, sm = (x) => `img/sim/${x}.webp`;
const IKON = { gunluk: mn('gunluk'), sefer: mn('ordu'), 'karakter:': mn('kahraman'), plan: mn('savunma'), 'av:': mn('av'), terhis: mn('terhis'), koy: mn('isci'), ustalik: mn('ustalik'), sus: mn('sus'), kostum: mn('dolap'), hikaye: mn('hikaye'), kgunluk: mn('defter'), kilavuz: mn('kilavuz'), yenilik: mn('yenilik'), ayarlar: mn('ayarlar'), gar: mn('tren'), tombala: mn('torba'), tamharita: mn('krallikharita'), 'siralama:genel': mn('siralama'), 'siralama:duello': mn('duello'),
  'siralama:kale': sm('kale'), 'siralama:ordu': sm('kilic'), 'siralama:kahraman': 'img/gn-kahraman.png', sezon: sm('bilet'), sohbet: sm('balon'), kervan: sm('deve'), tatil: mn('tatil'), egitim: sm('kep'), kayipzindan: sm('kapi'), basarim: sm('altin'), admin: 'img/y/is-dumen.webp', kalfa: 'img/gn-mutfak.png', apazar: 'img/gn-pazar.png', tuccar: 'img/i-tuccar.png' };
// satırda ve sık açılanlarda kısa adlar
const KISA = { gunluk: 'Görevler', proje: 'Toplu yükselt', fetih: 'Fetih', sefer: 'Sefer', hazine: 'Hazine', nisan: 'Nişanlar', 'karakter:': 'Kahramanlar', krallik: 'Yeni Krallık', tamharita: 'Harita', eser: 'Ambar', ocak: 'Ocak', kervan: 'Kervan', ustalik: 'Ustalık', turist: 'Turistler', harita: 'Define', tombala: 'Tombala', podyum: 'Podyum', ejder: 'Ejder', run: 'Rünler', kule: 'Kule', album: 'Kartlar', kayipzindan: 'Zindan', kazi: 'Müze', sohbet: 'Sohbet', apazar: 'Pazar', aile: 'İttifak', ada: 'Ada', giris: 'Takvim', cark: 'Çark', sezon: 'Sezon', oyunlar: 'Oyunlar', hikaye: 'Yumak', kgunluk: 'Günlük', plan: 'Plan', 'av:': 'Av', 'siralama:genel': 'Genel', 'siralama:kale': 'Kale', 'siralama:ordu': 'Ordu', 'siralama:kahraman': 'Kahraman', 'siralama:duello': 'Düello' };
// bekleyen işin düğmesi; ALIR olanlar sayfaya girmeden satırda biter
const ALIR = ['run', 'gucyolu', 'sezon', 'efsaneyolu', 'basarim'];
const YAP = { siparis: 'Teslim et', gunluk: 'Ödülü al', fetih: 'Savun', 'karakter:': 'Yükselt', sefer: 'Terfi et', giris: 'Ödülü al', cark: 'Çevir', kule: 'Tırman', oyunlar: 'Oyna', harita: 'Kaz', ada: 'Topla', album: 'Aç', hamal: 'Çağır', koy: 'Doyur', sohbet: 'Oku', terhis: 'Çıkar', festival: 'Aç', yilbasi: 'Aç', egitim: 'Başla', run: 'Birleştir' };
const ACIL = ['fetih', 'koy'], SIRA = ['tgemi', 'tuccar', 'ejder', 'minik', 'yilbasi', 'giris', 'gunluk', 'siparis', 'sezon', 'gucyolu', 'run', 'efsaneyolu', 'karakter:', 'ada', 'tombala', 'album', 'basarim', 'sefer'];
const satirlar = (k) => SEKME[k][2].flatMap((x) => x[1]);

// son eklenenler: açılana kadar menüde "Yeni" yazar
export const YENI_MENU = ['album', 'kayipzindan', 'kazi', 'minik', 'ada', 'tombala', 'podyum', 'turist', 'tatil', 'gucyolu', 'ejder', 'run'];

export const MenuSayfa = {
  // her sekmede en çok açılan dört sayfa; yerleri sabit kalır, yalnızca en az açılanın yerine yenisi geçer
  mnSikL(tab, M) { const L = [...(this.eco.w.mnSik?.[tab] || []), ...SEKME[tab][3], ...satirlar(tab)]; return [...new Set(L)].filter((k) => M[k] && !M[k][6] && satirlar(tab).includes(k)).slice(0, 4); },
  mnSayac(k) {
    const w = this.eco.w, tab = this.menuTab, M = Object.fromEntries(this.menuIsler().map((t) => [t[0], t])); if (!SEKME[tab] || !satirlar(tab).includes(k)) return;
    const S = (w.mnSay ??= {}), L = this.mnSikL(tab, M), n = (x) => S[x] || 0; S[k] = n(k) + 1;
    if (!L.includes(k) && S[k] > 1) { let j = 0; L.forEach((x, i) => { if (n(x) <= n(L[j])) j = i; }); if (S[k] > n(L[j])) { L[j] = k; (w.mnSik ??= {})[tab] = L; } } else (w.mnSik ??= {})[tab] = L;
    if (S[k] > 40) for (const x in S) S[x] = Math.floor(S[x] / 2);
  },
  // satırdaki ince çubuk: 0-1 arası, yoksa null
  mnOran(k) {
    const e = this.eco;
    if (k === 'sezon') { const b = e.sezonBasamak(); return b.i >= SEZON.basamak ? 1 : b.i / SEZON.basamak; }
    if (k === 'gucyolu') { const y = e.ligY(), i = LIG_HEDEF.findIndex(([s]) => y < s); if (i < 0) return 1; const o = i ? LIG_HEDEF[i - 1][0] : 0; return (y - o) / (LIG_HEDEF[i][0] - o); }
    if (k === 'ejder') return e.ej?.s ? Math.min(1, e.ejLv(e.ej.s) / e.ejTavan()) : null;
    if (k === 'fetih') return e.bolgeSay / 20;
    if (k === 'hikaye') return Math.min(1, e.hikaye.yildiz.length / HIKAYE.length);
    if (k === 'album') return e.kartSay() / KART_N;
    if (k === 'harita') return e.harita.x != null ? 1 : e.harita.n / 4;
    if (k === 'tombala') return Math.min(1, e.tombSatir() / 3);
    if (k === 'ada') return e.adaGun().filter((q) => q.al).length / 3;
    return null;
  },
  vMenu() {
    const e = this.eco, T = this.menuIsler(), M = Object.fromEntries(T.map((t) => [t[0], t])), bekler = (t) => t && t[4] && !t[6];
    if (!SEKME[this.menuTab]) this.menuTab = 'bugun'; const tab = this.menuTab, [, , G] = SEKME[tab];
    const img = (t) => IKON[t[0]] || t[1], yeniMi = (k) => YENI_MENU.includes(k) && !e.w.mnGor?.[k] && M[k] && !M[k][6];
    const ad = (t) => t[0] === 'karakter:' ? 'Kahramanlar' : t[0] === 'siralama:ordu' ? 'Ordu sıralaması' : t[0] === 'siralama:kahraman' ? 'Kahraman sıralaması' : t[2];
    const yap = (t) => { const k = t[0], n = k === 'gucyolu' ? e.ligHazir() : k === 'sezon' ? e.sezonHazir() : k === 'efsaneyolu' ? e.eyHazir() : k === 'basarim' ? e.basarimHazir() : 0; return n ? `${n} ödül al` : k === 'karakter:' && e.item('anahtar') ? 'Sandık aç' : YAP[k] || 'Bak'; };
    const dug = (t) => `<button class="btn kucuk2 mn-yap" data-act="${ALIR.includes(t[0]) ? 'menu-al' : 'ac-menu'}" data-arg="${t[0]}">${yap(t)}</button>`;
    let h = `<nav class="mn-yan" aria-label="Menü bölümleri">${Object.entries(SEKME).map(([k, [a, ik]]) => { const n = satirlar(k).filter((x) => bekler(M[x])).length; return `<button class="${tab === k ? 'secili' : ''}" data-act="menu-tab" data-arg="${k}"><img src="${mn(ik)}" alt=""><span>${a}</span><i class="${n ? 'nokta' : satirlar(k).some(yeniMi) ? 'nokta yeni' : 'yok'}">${n || ''}</i></button>`; }).join('')}<hr>${['egitim', 'kilavuz', 'yenilik', 'ayarlar', 'admin'].map((k) => M[k]).filter(Boolean).map((t) => `<button class="mn-k" data-act="ac-menu" data-arg="${t[0]}"><img src="${img(t)}" alt=""><span>${t[2].replace('Oyun kılavuzu', 'Kılavuz').replace(' Merkezi', '')}</span></button>`).join('')}</nav><div class="mn-l" data-sek="${tab}">`;
    // en acil iş: önce saldırı ve açlık, sonra bu sekmede bekleyen
    const ilk = [...ACIL, ...SIRA.filter((k) => satirlar(tab).includes(k)), ...satirlar(tab)].map((k) => M[k]).find(bekler);
    if (ilk) h += `<div class="mn-simdi"><img src="${img(ilk)}" alt=""><div><small>Şimdi sırada</small><b>${ad(ilk)}</b><span>${ilk[3]}</span></div>${dug(ilk)}</div>`;
    const acik = satirlar(tab).filter((k) => M[k] && !M[k][6]), kilit = satirlar(tab).map((k) => M[k]).filter((t) => t && t[6]);
    if (acik.length > 5) h += `<h4>Sık açtıkların</h4><div class="mn-sik">${this.mnSikL(tab, M).map((k) => `<button data-act="ac-menu" data-arg="${k}"><img src="${img(M[k])}" alt=""><b>${KISA[k] || M[k][2]}</b></button>`).join('')}</div>`;
    const satir = (t) => { const o = t[6] ? null : this.mnOran(t[0]), b = bekler(t); return `<div class="mn-s ${t[6] ? 'kilitli' : b ? 'bek' : ''}"><button data-act="ac-menu" data-arg="${t[0]}"><img src="${img(t)}" alt=""><span><b>${ad(t)}${!b && yeniMi(t[0]) ? '<i class="mn-yeni">Yeni</i>' : ''}</b><small>${t[3]}</small>${o == null ? '' : `<u class="mn-bar"><i style="width:${Math.round(o * 100)}%"></i></u>`}</span>${b || t[6] ? '' : '<em>›</em>'}</button>${b ? dug(t) : ''}</div>`; };
    h += G.map(([baslik, L], i) => { const R = L.map((k) => M[k]).filter((t) => t && !t[6]); return (R.length ? `<h4>${baslik}</h4><section>${R.map(satir).join('')}</section>` : '') + (tab === 'bugun' && i === 1 ? this.kuralKart() : ''); }).join('');
    if (kilit.length) h += `<button class="mn-kilit" data-act="menu-kilit" aria-expanded="${!!this.mnKilit}"><span>Yakında açılacak</span><b>${kilit.length}</b><em>${this.mnKilit ? '⌃' : '⌄'}</em></button>${this.mnKilit ? `<section>${kilit.map(satir).join('')}</section>` : ''}`;
    return ['Menü', h + '</div>'];
  },
  // sayfadan dönünce aynı satırda açılır
  mnYerles(yeni) { const l = this.body.querySelector('.mn-l'); if (!l) return; if (!l._kay) { l._kay = 1; l.addEventListener('scroll', () => { if (this.cur?.kind === 'menu') this.mnKay = l.scrollTop; }, { passive: true }); } if (yeni) l.scrollTop = this.mnKay || 0; },
  mnAl(k) {
    const e = this.eco, g = this.g;
    if (k === 'sezon') return this.menuEylem('sezon-hepsi');
    if (k === 'efsaneyolu') return this.eyEylem('ey-hepsi');
    if (k === 'run') { const r = e.runHepsi(); if (!r.n) return; this.sfx.play('levelup'); navigator.vibrate?.(25); g.ui.toast('Rünler birleşti', `En yükseği ${r.en.l}. seviye`, `img/y/run-${r.en.t}.webp`); }
    else { const T = {}; let n = 0; const ekle = (r) => { if (!r.ok) return false; n++; for (const [q, v] of Object.entries(r.got || {})) if (v) T[q] = (T[q] || 0) + v; return true; };
      if (k === 'gucyolu') LIG_HEDEF.forEach((_, i) => ekle(e.ligAl(i))); else if (k === 'basarim') for (const b of BASARIM) { let s = 0; while (s++ < 12 && ekle(e.basarimAl(b.id))); }
      if (!n) return; this.sfx.play('win'); g.ui.toast(k === 'basarim' ? `${n} rozet` : `${n} güç ödülü`, this.odulYazi(T), k === 'basarim' ? sm('altin') : 'img/y/lig-kupa.webp'); }
    g.ui.save?.(); g.hud?.(true);
  },
  // ---------- sezon kartı: ödüller resimli kutularda, usta yolu ayrı ----------
  sezonKutu(i, c, S, B0) {
    const r = sezonOdul(i, c), al = i <= S.al, hz = !al && i < B0.i, oz = r.kostum ? ['img/ks-sampiyon.jpg', 'Kostüm'] : r.sus ? ['img/mn/sus.webp', 'Anıt'] : null, L = Object.entries(r).filter(([k]) => k !== 'kostum' && k !== 'sus').slice(0, oz ? 1 : 3);
    return `<div class="szk ${al ? 'alindi' : hz ? 'hazir' : ''} ${oz || i === 59 ? 'buyuk' : ''} ${i === B0.i ? 'simdi' : ''}"><i>${i + 1}</i><div>${oz ? `<span><img src="${oz[0]}" alt="">${oz[1]}</span>` : ''}${L.map(([k, v]) => `<span><img src="${(ITEMS[k] || RES[k]).img}" alt="${(ITEMS[k] || RES[k]).ad}">${kisa(v)}</span>`).join('')}</div>${al ? '<em>✓</em>' : ''}</div>`;
  },
  vSezon() {
    const e = this.eco, S = e.sezon, B0 = e.sezonBasamak(), c = Math.max(1, e.w.castle), son = new Date(); son.setMonth(son.getMonth() + 1, 1); son.setHours(0, 0, 0, 0);
    const gun = Math.max(1, Math.ceil((son - Date.now()) / 864e5)), bitti = B0.i >= SEZON.basamak, n = Math.max(0, B0.i - 1 - S.al), kutu = (a, b) => { let h = ''; for (let i = a; i < b; i++) h += this.sezonKutu(i, c, S, B0); return h; };
    const h = `<div class="sz-ust"><div><small>Basamak</small><b>${B0.i}<i>/${SEZON.basamak}</i></b></div><div><div class="sz-bar"><div style="width:${bitti ? 100 : Math.round(100 * B0.kalan / B0.gerek)}%"></div><span>${bitti ? 'Kart tamamlandı!' : `${say(B0.kalan)} / ${say(B0.gerek)} puan`}</span></div><small>${gun} gün kaldı. İnşa et, üret, savaş, sipariş ver: hepsi puan kazandırır.</small></div></div>
      <button class="btn buyuk" data-act="sezon-hepsi" ${n ? '' : 'disabled'}>🎁 ${n ? `${n} ödülü al` : 'Yeni ödül için basamak atla'}</button>
      <div class="szk-izgara">${kutu(0, 30)}</div>
      <details class="nasil sz-ustad" ${B0.i >= 30 ? 'open' : ''}><summary>⭐ Usta yolu: 31 - 60 (daha büyük ödüller)</summary><div class="szk-izgara">${kutu(30, SEZON.basamak)}</div></details>`;
    return ['🎟 Sezon kartı', h];
  },
  vUstalik() {
    const e = this.eco, U = e.w.uu || {}, oran = (k) => { const s = e.uuSeviye(k); return s >= USTALIK.seviye ? -1 : (U[k] || 0) / e.uuHedef(k, s); };
    const ks = Object.keys(RES).filter((k) => (RES[k].fiyat || RES[k].deger) && ((U[k] || 0) > 0 || GOODS.includes(k) || ['odun', 'tas', 'demir'].includes(k))).sort((a, b) => oran(b) - oran(a));
    return ['⭐ Ürün ustalığı', `<p class="desc">Ürettikçe ustalaşırsın. Her seviye o ürünü <b>%5 hızlı</b> ve <b>%2 kaliteli</b> yapar.</p><div class="us-izgara">${ks.map((k) => { const s = e.uuSeviye(k), n = Math.floor(U[k] || 0), son = s >= USTALIK.seviye, hd = son ? n : e.uuHedef(k, s);
      return `<div><img src="${RES[k].img}" alt=""><b>${RES[k].ad}</b><i class="${s ? '' : 'acemi'}" style="background:${['#7d6c4c', '#96591f', '#626c78', '#8f6100', '#1f7393', '#8534ae'][s]}">${UST_AD[s]}</i><div class="pbar"><i style="width:${son ? 100 : Math.min(100, n / hd * 100)}%"></i></div><small>${son ? 'Tamamlandı' : `${kisa(n)} / ${kisa(hd)}`}</small></div>`; }).join('')}</div>`];
  },
  // ---------- kervan (v156: tek ekrana sığar; ürünler küçük kutuda, ince ayar altta tek yerde) ----------
  kvHesap() {
    const e = this.eco, T = KERVAN.find((x) => x.id === (this.kvSec || 'koy')); if (!this.kvYuk) this.kvYuk = e.kervanFazla(); const Y = this.kvYuk, esk = Math.min(8, this.kvEsk ?? 2); for (const k in Y) Y[k] = Math.min(Y[k], Math.floor(e.res[k] || 0));
    return { T, Y, esk, n: Object.values(Y).reduce((a, b) => a + b, 0), ...e.kervanHesap(T.id, Y, esk) };
  },
  kvAlt() { const { n, deg, risk } = this.kvHesap(); return `<div class="kv-ozet"><span><b>+${kisa(deg)}</b> konserve</span><span class="${risk > .25 ? 'kotu' : ''}">Haydut riski %${Math.round(risk * 100)}</span></div><button class="btn buyuk" data-act="kv-gonder" ${n ? '' : 'disabled'}>${n ? `${say(n)} ürünle yola çıkar` : 'Önce ürün seç'}</button>`; },
  vKervan() {
    const e = this.eco, now = Date.now(), K = e.w.kervan, oto = `<button class="kv-oto ${e.w.kvOto ? 'acik' : ''}" data-act="kv-oto" role="switch" aria-checked="${!!e.w.kvOto}"><span><b>Dönünce yine gönder</b><small>Aynı şehre, deponun fazlasıyla</small></span><i></i></button>`;
    if (K) { const T = KERVAN.find((x) => x.id === K.id), o = Math.min(1, (now - K.at) / (K.until - K.at)), h = e.item('h60'), L = Object.entries(K.yuk).sort((a, b) => (RES[b[0]].fiyat || 1) * b[1] - (RES[a[0]].fiyat || 1) * a[1]);
      return ['🐫 Kervan seferi', `<div class="kv-yol"><div class="kv-yolbas"><b>${T.ad} yolunda</b><span>${fmtTime((K.until - now) / 1000)}</span></div><div class="kv-cizgi"><i style="width:${Math.round(o * 100)}%"></i><img src="img/sim/deve.webp" alt="" style="left:${Math.round(o * 100)}%"></div><div class="kv-ozet"><span><b>+${kisa(K.deg)}</b> konserve</span><span class="${K.risk > .25 ? 'kotu' : ''}">Haydut riski %${Math.round(K.risk * 100)}</span></div>
        <button class="btn ikincil" data-act="kv-hiz" ${h ? '' : 'disabled'}><img class="mini" src="img/i-hizlan.png" alt=""> 1 saat hızlandır (${h} kart)</button></div>${oto}${this.ambarKart()}<div class="costs">${L.slice(0, 8).map(([k, n]) => `<span class="cost"><img src="${RES[k].img}">${say(n)}</span>`).join('')}${L.length > 8 ? `<span class="cost">+${L.length - 8} çeşit</span>` : ''}</div>`]; }
    const { T, Y, esk } = this.kvHesap(), tal = e.kervanTalep(T.id, now), mal = GOODS.filter((k) => (e.res[k] || 0) >= 1).sort((a, b) => tal.includes(b) - tal.includes(a) || (RES[b].fiyat || 1) * e.res[b] - (RES[a].fiyat || 1) * e.res[a]), u = mal.includes(this.kvUr) ? this.kvUr : mal[0], max = Math.floor(e.res[u] || 0);
    return ['🐫 Kervan seferi', `<div class="kv-sehir">${KERVAN.map((x) => `<button class="${T.id === x.id ? 'secili' : ''}" data-act="kv-sec" data-arg="${x.id}" aria-pressed="${T.id === x.id}"><b>${x.ad}</b><small>${x.saat} saat · <em>×${String(x.carpan).replace('.', ',')}</em></small></button>`).join('')}</div>
      ${tal.length ? `<div class="kv-talep"><span>Bugün arıyor, <b>%40 pahalıya alır</b></span>${tal.map((k) => `<img src="${RES[k].img}" alt="${RES[k].ad}" title="${RES[k].ad}">`).join('')}</div>` : ''}
      <div class="kv-hizli">${[['f', 'Fazlalar'], ['1', 'Hepsi'], ['.5', 'Yarısı'], ['0', 'Boşalt']].map(([a, t]) => `<button data-act="kv-hepsi" data-arg="${a}">${t}</button>`).join('')}</div>
      ${mal.length ? `<div class="kv-izgara">${mal.map((k) => { const m = Math.floor(e.res[k]), n = Y[k] || 0; return `<button class="${n ? 'dolu' : ''} ${k === u ? 'secili' : ''}" data-act="kv-tik" data-arg="${k}" style="--d:${n / m * 100}%" aria-pressed="${n > 0}" aria-label="${RES[k].ad}, ${n} / ${m}">${tal.includes(k) ? '<i>%40</i>' : ''}<img src="${RES[k].img}" alt=""><b id="kv-k-${k}">${kisa(n)}</b></button>`; }).join('')}</div>` : '<div class="sec"><small>Depoda ürün yok.</small></div>'}
      <div class="or-alt kv-alt2">${u ? `<div class="kv-ince"><img src="${RES[u].img}" alt=""><div><span><b>${RES[u].ad}</b><em id="kv-n-${u}">${say(Y[u] || 0)} / ${say(max)}</em></span><input class="kay" type="range" min="0" max="${max}" value="${Y[u] || 0}" data-kv="${u}" style="--d:${(Y[u] || 0) / Math.max(1, max) * 100}%" aria-label="${RES[u].ad} miktarı"></div></div>` : ''}
        <div class="kv-muh"><span><b>Muhafız asker</b><small>Haydut gelirse kazancın %60'ı gider</small></span><button data-act="kv-esk" data-arg="-1" aria-label="Muhafız azalt">−</button><b>${esk}</b><button data-act="kv-esk" data-arg="1" aria-label="Muhafız artır">+</button></div><div id="kv-alt">${this.kvAlt()}</div></div>${oto}${this.ambarKart()}`];
  },
  // ---------- savunma planı: kapılar pusula gibi dizili ----------
  vPlan() {
    const e = this.eco, p = e.w.plan || 'oto', R = this.g.raid, L = [['n', 'Kuzey kapı'], ['w', 'Batı kapı'], ['oto', 'Otomatik'], ['e', 'Doğu kapı']];
    return ['🛡 Savunma planı', `${R?.warned && R.sides ? `<div class="sec uyari-kutu"><b>🔭 Düşman ${R.sides.map((s) => ({ n: 'kuzeyden', e: 'doğudan', w: 'batıdan' })[s]).join(', ')} geliyor</b></div>` : ''}
      <div class="pl-harita">${L.map(([k, a]) => `<button class="pl-${k} ${p === k ? 'secili' : ''} ${R?.warned && R.sides?.includes(k) ? 'dusman' : ''}" data-act="plan" data-arg="${k}"><img src="img/mn/${k === 'oto' ? 'kale' : 'savunma'}.webp" alt=""><b>${a}</b></button>`).join('')}</div>
      <div class="sec"><b>${p === 'oto' ? 'Otomatik' : L.find((x) => x[0] === p)[1]}</b><small>${p === 'oto' ? 'Askerler düşmanın geldiği kapılara dağılır. En güvenli seçim.' : 'Bütün ordu bu kapıda bekler. Düşman buradan gelirse %20 güçlü vurur, başka kapıdan gelirse o kapı boş kalır.'}</small></div>`];
  },
  vHikaye() {
    const e = this.eco, H = e.hikaye, acik = H.yildiz.length, guc = e.towerMyPower(false), c = Math.max(1, e.w.castle), now = Date.now();
    let h = `<div class="hk-ozet"><div><b>${Math.min(HIKAYE.length, acik)}/${HIKAYE.length}</b><small>Bölüm</small></div><div><b>${H.yildiz.reduce((a, b) => a + b, 0)}</b><small>Yıldız</small></div><div><b>${say(guc)}</b><small>Ordu gücün</small></div></div>
      ${H.bekle && now < H.bekle ? `<div class="sec"><small>😿 Ordu yenilgiden sonra dinleniyor: ${fmtTime(Math.ceil((H.bekle - now) / 1000))}</small></div>` : ''}<div class="hk-liste">`;
    const kart = ([ad, yazi], i) => { const y = H.yildiz[i] || 0, g = hikayeGuc(i), o = guc / g;
      return `<div class="hk hk-sahne ${y ? 'gecti' : 'sira'}"><img class="hk-res" src="img/hk/${i + 1}.webp" alt="" loading="lazy"><div class="hk-govde"><b>${i + 1}. ${ad}</b><span class="hk-y">${'⭐'.repeat(y)}${'☆'.repeat(3 - y)}</span><small>${yazi}</small>
        <div class="hk-guc"><span>Düşman gücü <strong class="${o >= 1.2 ? 'iyi' : o >= .95 ? 'orta' : 'kotu'}">${say(g)}</strong></span>${y ? '' : `<div class="ok-satir">${this.odulKare(hikayeOdul(i, c))}</div>`}</div>
        ${y < 3 ? `<button class="btn ${y ? 'ikincil' : ''}" data-act="hikaye" data-arg="${i}">${y ? 'Daha çok yıldız için tekrar' : '⚔ Savaş'} · ${40 * c} konserve</button>` : ''}</div></div>`; };
    if (acik < HIKAYE.length) h += kart(HIKAYE[acik], acik) + (HIKAYE[acik + 1] ? `<div class="hk kilitli"><span class="hk-ikon">🔒</span><div><b>${acik + 2}. ${HIKAYE[acik + 1][0]}</b><small>Önceki bölümü geç</small></div></div>` : '');
    if (acik) h += `<div class="or-bas"><b>Geçtiğin bölümler</b></div>` + HIKAYE.slice(0, acik).map(kart).reverse().join('');
    return ['📖 Kayıp Yumak', h + '</div><details class="nasil"><summary>Nasıl oynanır?</summary><small>Ordun bölümün gücünü geçerse kazanırsın. 1,4 kat güçlüysen 2, 1,9 kat güçlüysen 3 yıldız alırsın. 3 yıldız ekstra kristal verir. Her savaş birkaç askeri yaralar.</small></details>'];
  },
  menuEylem(a, arg) {
    const e = this.eco, g = this.g;
    if (a === 'menu-tab') { this.menuTab = arg; this.mnKay = 0; this.mnKilit = false; const l = this.body.querySelector('.mn-l'); if (l) l.scrollTop = 0; }
    else if (a === 'menu-kilit') this.mnKilit = !this.mnKilit;
    else if (a === 'menu-al') this.mnAl(arg);
    else if (a === 'kv-hepsi') { if (arg === 'f') this.kvYuk = e.kervanFazla(); else { const Y = (this.kvYuk = {}); if (+arg) for (const k of GOODS) if ((e.res[k] || 0) >= 1) Y[k] = Math.floor(e.res[k] * +arg); } }
    else if (a === 'kv-tik') { const Y = (this.kvYuk ??= {}); if (!Y[arg]) Y[arg] = e.kervanFazla()[arg] || Math.floor(e.res[arg] || 0); else if (this.kvUr === arg) Y[arg] = 0; this.kvUr = arg; }
    else if (a === 'kv-oto') { e.w.kvOto = !e.w.kvOto; g.ui.save?.(); }
    else if (a === 'kv-hiz') { const r = e.kervanHizlandir(); if (r.ok) { this.sfx.play('pop'); g.ui.save?.(); } else g.ui.toast(r.why || 'Olmadı'); }
    else if (a === 'sezon-hepsi') { const T = {}; let n = 0, oz = []; for (let i = e.sezon.al + 1, t = 0; t < SEZON.basamak; t++, i++) { const r = e.sezonAl(i); if (!r.ok) break; n++; for (const [k, v] of Object.entries(r.got)) if (k === 'kostum') oz.push('Şampiyon kostümü'); else if (k === 'sus') oz.push('Şampiyon anıtı'); else T[k] = (T[k] || 0) + v; }
      if (n) { this.sfx.play('win'); g.ui.toast(`🎟 ${n} sezon ödülü`, [...oz, this.odulYazi(T)].filter(Boolean).join(' · '), 'img/mn/yenilik.webp'); g.ui.save?.(); g.hud?.(true); } }
  },
};
