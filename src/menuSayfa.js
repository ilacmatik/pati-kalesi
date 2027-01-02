// v146: Menü beş sekme; ayrıca menüden açılan sezon, ustalık, kervan, savunma planı ve hikâye sayfaları
import { HEROES, RES, GOODS, ITEMS, B } from './data.js?v=198';
import { SEZON, sezonOdul, HIKAYE, hikayeGuc, hikayeOdul } from './sezon.js?v=198';
import { KERVAN, USTALIK, UST_AD } from './ekonomi2.js?v=198';
import { fmtTime } from './economy.js?v=198';

const say = (n) => Math.floor(n).toLocaleString('tr-TR'), kisa = (v) => v >= 1e6 ? (v / 1e6).toFixed(1).replace('.0', '') + 'M' : v >= 1e4 ? Math.round(v / 1000) + 'B' : say(v);
// sekme: [ad, simge, öne çıkan kartlar [iş, resim, açıklama], karolar]
const SEKME = {
  bugun: ['Bugün', 'gunluk', [['gunluk', 'img/z-ozan-sahne.jpg', 'Beş görevi bitir, büyük ödülü al'], ['siparis', 'img/sahne-siparis.jpg', 'Müşterilere ürün teslim et']], ['giris', 'cark', 'tombala', 'etkinlik', 'sezon', 'festival', 'tgemi', 'tuccar']],
  savas: ['Savaş', 'ordu', [['gucyolu', 'img/y/gy-kapak.webp', 'Ejder, rün, yıldızlar ve haftalık güç yarışı'], ['fetih', 'img/av-harita.jpg', 'Bölge al, sana ürün göndersin'], ['sefer', 'img/savas-carpisma.jpg', 'Birlik kur, kamplara saldır'], ['kule', 'img/sahne-kule.jpg', 'Kat kat yüksel, her gün 5 hak']], ['run', 'ejder', 'karakter:', 'av:', 'plan', 'terhis']],
  krallik: ['Krallık', 'kale', [['tamharita', 'img/tam-harita.webp', 'Bütün mahalleleri yukarıdan gör'], ['eser', 'img/sahne-eserler.jpg', 'Yedek depon ve içindeki beş eser'], ['krallik', 'img/diyar-kar.jpg', 'Kar, Çöl ya da Ada diyarında yeniden başla'], ['koy', 'img/z-posta-sahne.jpg', 'İşçiler, üretim ve moral burada']], ['ocak', 'proje', 'yollar', 'nisan', 'hazine', 'canta', 'hamal', 'kalfa', 'turist', 'tatil', 'gar', 'kervan', 'ustalik', 'ziyafet', 'sus', 'kostum', 'efsaneyolu']],
  eglence: ['Eğlence', 'hikaye', [['album', 'img/kr-efsane-4.jpg', 'Paket aç, 84 kartı topla, ailenle takas et'], ['kayipzindan', 'img/bg-zindan.jpg', 'Güç seç, on odayı geç, reisi yen']], ['minik', 'kazi', 'akvaryum', 'oyunlar', 'hikaye', 'harita', 'basarim', 'kgunluk']],
  aile: ['Aile', 'siralama', [['aile', 'img/sahne-krallik.jpg', 'Haftanın hedefi, yardım ve aile canavarı'], ['ada', 'img/sahne-ada.jpg', 'Ailece ada kurun, balonla yarışın'], ['sohbet', 'img/z-ozan-sahne.jpg', 'Ailene yaz, çıkartma ve hediye gönder'], ['apazar', 'img/sahne-siparis.jpg', 'Ailenle sat, takas et, eksiğini iste']], ['podyum', 'siralama:genel', 'siralama:kale', 'siralama:ordu', 'siralama:kahraman', 'siralama:duello']],
};
const IKON = { gunluk: 'gunluk', sefer: 'ordu', 'karakter:': 'kahraman', plan: 'savunma', 'av:': 'av', terhis: 'terhis', koy: 'isci', ustalik: 'ustalik', sus: 'sus', kostum: 'dolap', hikaye: 'hikaye', kgunluk: 'defter', kilavuz: 'kilavuz', yenilik: 'yenilik', ayarlar: 'ayarlar', 'siralama:genel': 'siralama', 'siralama:kale': 'kale', 'siralama:ordu': 'ordu', 'siralama:kahraman': 'kahraman', 'siralama:duello': 'duello' };

// son eklenenler: açılana kadar menüde "Yeni" yazar
export const YENI_MENU = ['album', 'kayipzindan', 'kazi', 'minik', 'ada', 'tombala', 'podyum', 'turist', 'tatil', 'gucyolu', 'ejder', 'run'];

export const MenuSayfa = {
  vMenu() {
    const e = this.eco, T = this.menuIsler(), M = Object.fromEntries(T.map((t) => [t[0], t])), bek = T.filter((t) => t[4] && !t[6]), tk = e.team;
    const img = (t) => IKON[t[0]] ? `img/mn/${IKON[t[0]]}.webp` : t[1], yeniMi = (k) => YENI_MENU.includes(k) && !e.w.mnGor?.[k] && M[k] && !M[k][6], dot = (t) => t[4] && !t[6] ? `<i class="nokta">${t[5] || '!'}</i>` : yeniMi(t[0]) ? '<i class="nokta yeni">Yeni</i>' : '';
    if (!SEKME[this.menuTab]) this.menuTab = 'bugun'; const [, , ONE, L] = SEKME[this.menuTab], icinde = (k) => [...SEKME[k][2].map((x) => x[0]), ...SEKME[k][3]];
    let h = bek.length ? `<div class="mn-bek"><b>🔔 Seni bekleyenler</b><div>${bek.map((t) => `<button data-act="ac-menu" data-arg="${t[0]}"><span><img src="${img(t)}" alt="">${dot(t)}</span><small>${t[2].replace(/^Hikâye: /, '')}</small></button>`).join('')}</div></div>` : '';
    h += `<div class="sekme alt-sekme mn-sek">${Object.entries(SEKME).map(([k, [ad, ik]]) => { const n = bek.filter((t) => icinde(k).includes(t[0])).length; return `<button class="${this.menuTab === k ? 'secili' : ''}" data-act="menu-tab" data-arg="${k}"><img src="img/mn/${ik}.webp" alt="">${ad}${n ? `<i class="nokta">${n}</i>` : icinde(k).some(yeniMi) ? '<i class="nokta yeni"></i>' : ''}</button>`; }).join('')}</div>`;
    if (this.menuTab === 'bugun') h += this.kuralKart();
    h += ONE.filter(([k]) => M[k]).map(([k, r, yazi]) => { const t = M[k], res = r || `img/hk/${Math.min(HIKAYE.length, e.hikaye.yildiz.length + 1)}.webp`;
      return `<button class="mn-one ${t[6] ? 'kilitli' : ''}" data-act="ac-menu" data-arg="${k}"><img src="${res}" alt=""><span><b>${t[2]}</b><small>${yazi}</small><em>${t[3]}</em></span>${dot(t)}</button>`; }).join('');
    h += `<div class="menu-grid mn-grid">${L.map((k) => M[k]).filter(Boolean).map((t) => t[0] === 'karakter:' ? `<button class="menu-tile mn-kh ${t[4] ? 'dikkat' : ''}" data-act="ac-menu" data-arg="karakter:"><span>${[tk.vali, ...tk.sav].filter(Boolean).slice(0, 4).map((id) => `<img src="${HEROES[id].img}" alt="">`).join('') || `<img src="${img(t)}" alt="">`}</span>${dot(t)}<b>Kahramanlar ve takım</b><small>${tk.sav.length < 3 ? 'Takımda boş yer var' : t[3]}</small></button>`
      : `<button class="menu-tile ${t[4] && !t[6] ? 'dikkat' : ''} ${t[6] ? 'kilitli' : ''}" data-act="ac-menu" data-arg="${t[0]}"><img src="${img(t)}" alt="">${dot(t)}<b>${t[2]}</b><small>${t[3]}</small></button>`).join('')}</div>`;
    h += `<div class="mn-alt">${['kilavuz', 'egitim', 'yenilik', 'ayarlar', 'admin'].map((k) => M[k]).filter(Boolean).map((t) => `<button data-act="ac-menu" data-arg="${t[0]}"><img src="${img(t)}" alt="">${t[2].replace('Oyun kılavuzu', 'Kılavuz').replace(' paneli', '')}</button>`).join('')}</div>`;
    return ['Menü', h];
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
    if (a === 'menu-tab') { this.menuTab = arg; this.body.scrollTop = 0; }
    else if (a === 'kv-hepsi') { if (arg === 'f') this.kvYuk = e.kervanFazla(); else { const Y = (this.kvYuk = {}); if (+arg) for (const k of GOODS) if ((e.res[k] || 0) >= 1) Y[k] = Math.floor(e.res[k] * +arg); } }
    else if (a === 'kv-tik') { const Y = (this.kvYuk ??= {}); if (!Y[arg]) Y[arg] = e.kervanFazla()[arg] || Math.floor(e.res[arg] || 0); else if (this.kvUr === arg) Y[arg] = 0; this.kvUr = arg; }
    else if (a === 'kv-oto') { e.w.kvOto = !e.w.kvOto; g.ui.save?.(); }
    else if (a === 'kv-hiz') { const r = e.kervanHizlandir(); if (r.ok) { this.sfx.play('pop'); g.ui.save?.(); } else g.ui.toast(r.why || 'Olmadı'); }
    else if (a === 'sezon-hepsi') { const T = {}; let n = 0, oz = []; for (let i = e.sezon.al + 1, t = 0; t < SEZON.basamak; t++, i++) { const r = e.sezonAl(i); if (!r.ok) break; n++; for (const [k, v] of Object.entries(r.got)) if (k === 'kostum') oz.push('Şampiyon kostümü'); else if (k === 'sus') oz.push('Şampiyon anıtı'); else T[k] = (T[k] || 0) + v; }
      if (n) { this.sfx.play('win'); g.ui.toast(`🎟 ${n} sezon ödülü`, [...oz, this.odulYazi(T)].filter(Boolean).join(' · '), 'img/mn/yenilik.webp'); g.ui.save?.(); g.hud?.(true); } }
  },
};
