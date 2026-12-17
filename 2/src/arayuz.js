// Pati Kalesi 2 — ekran üstü menüler: ilk Pati Kalesi'nin menüleriyle birebir aynı görünüm (aynı CSS, aynı simgeler).
// Önizleme: hiçbir şey kaydetmez; asıl işlemler eski oyunda.
const IMG = '../img/', V = './img/v/';
const fmt = (n) => { n = Math.floor(n || 0); return n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1).replace('.0', '') + 'B' : String(n); };
const KATLAR = [
  { ad: 'Çiftlik', ikon: '🌾', liste: ['tarla', 'ahir', 'kumes', 'arici', 'bag', 'meyve', 'yardimci'] },
  { ad: 'Mutfak ve zanaat', ikon: '🧀', liste: ['suthane', 'firin', 'degirmen', 'kasap', 'kereste', 'tugla', 'demirci', 'terzi', 'cay', 'iksir'] },
  { ad: 'Hammadde', ikon: '🪵', liste: ['oduncu', 'tasocagi', 'demir', 'kmaden', 'balikci', 'liman'] },
  { ad: 'Köy ve çarşı', ikon: '🏘', liste: ['kedievi', 'depo', 'pazar', 'banka', 'hamam', 'postane', 'kervansaray', 'vergid', 'salon', 'anit'] },
  { ad: 'Savaş', ikon: '⚔', liste: ['kule', 'surlar', 'kisla', 'okcu', 'topcu', 'akademi', 'revir', 'zindan', 'talimhane', 'gozcu', 'kusatma', 'gozlem'] },
];
const DEPO = [['Ana', ['konserve', 'kilcik', 'odun', 'tas', 'demir', 'kristal']], ['İnşaat', ['kalas', 'tugla', 'celik']], ['Tarla ve hayvan', ['havuc', 'marul', 'bugday', 'misir', 'cilek', 'elma', 'uzum', 'bal', 'yumurta', 'sut', 'et', 'balik']], ['Mutfak', ['peynir', 'yogurt', 'un', 'ekmek', 'simit', 'cay', 'kek', 'borek', 'pasta', 'pekmez', 'recel', 'lokum', 'sofra', 'yildiz']]];
const KAHRAMAN = [['K01-kral', 'Kral Tekir'], ['K02-karabas', 'Şövalye Karabaş'], ['K03-tarcin', 'Avcı Tarçın'], ['K04-demirpati', 'Usta Demirpati'], ['K05-pamuk', 'Bilge Pamuk'], ['K06-minnos', 'Şifacı Minnoş'], ['K07-golge', 'Casus Gölge'], ['K08-pirlanta', 'Büyücü Pırlanta'], ['K09-cark', 'Mühendis Çark'], ['K10-tekboynuz', 'Korsan Tekboynuz'], ['K11-pasa', 'Koca Paşa']];
const KOSTUM = [['K01-kral', 'Klasik Kral'], ['KK1-kizil', 'Kızıl Pelerin'], ['KK2-sovalye', 'Şövalye'], ['KK3-korsan', 'Korsan Kaptan'], ['KK4-bahcivan', 'Bahçıvan'], ['KK5-kis', 'Kış Kralı'], ['KK6-altin', 'Altın Kral'], ['KK7-sampiyon', 'Sezon Şampiyonu'], ['KK8-sultan', 'Sultan']];
const ORDU = [['A01-kilicli', 'Kılıçlı Kedi'], ['A02-kalkanli', 'Kalkanlı Kedi'], ['A03-okcu', 'Okçu Kedi'], ['A04-kazmaci', 'Kazmacı Kedi'], ['A05-mizrakli', 'Mızraklı Kedi'], ['A06-avci', 'Avcı Kedi'], ['A07-topcu', 'Topçu Kedi']];
const DUSMAN = [['D01-mizrakci', 'Mızrakçı Fare'], ['D02-kilicli-fare', 'Kılıçlı Fare'], ['D03-kaptan', 'Fare Kaptan'], ['D04-kopek', 'Sokak Köpeği'], ['D05-buldok', 'Buldok Asker'], ['D06-kralbuldok', 'Kral Buldok'], ['D07-kuzgun', 'Kuzgun Akıncı'], ['D08-kostebek', 'Kazıcı Köstebek'], ['D09-kurtkral', 'Kurt Kral'], ['D10-rakun', 'Rakun Hırsız'], ['D11-tilki', 'Kurnaz Tilki'], ['D12-kartal', 'Dağ Kartalı'], ['D13-sapanci', 'Sapancı Fare'], ['D14-koc', 'Koçbaşı'], ['D15-mancinik', 'Mancınık'], ['D16-davulcu', 'Davulcu Fare'], ['D17-kirpi', 'Kirpi Kalkancı'], ['D18-ayi-reis', 'Boz Ayı Reis'], ['D19-yarasa', 'Vampir Yarasa'], ['D20-kaplumbaga', 'Zırhlı Kaplumbağa'], ['D21-ejder', 'Kertenkele Ejder']];

const CSS = `
.on2-not{font-size:12.5px;color:#7a5a32;margin:10px 2px 4px;line-height:1.35}
.on2-git{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.on2-kart .card-img{object-fit:contain;background:linear-gradient(#e9f4dc,#d7ebc3);padding:4px}
.on2-depo{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px;margin:4px 0 10px}
.on2-depo div{display:flex;align-items:center;gap:4px;background:#fff;border-radius:12px;padding:4px 8px;box-shadow:0 1px 3px rgba(0,0,0,.12);font-weight:900;font-size:15px}
.on2-depo img{width:30px;height:30px;object-fit:contain}
.on2-baslik{font-weight:900;font-size:15px;margin:8px 2px 2px;color:#6b3d1c}
.on2-etiket{position:fixed;left:10px;bottom:calc(env(safe-area-inset-bottom) + 92px);z-index:6;background:rgba(30,25,20,.6);color:#ffe7b0;border-radius:12px;padding:4px 10px;font-size:12px;font-weight:800;text-decoration:none}
.on2-tost{position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);z-index:60;background:rgba(30,25,20,.88);color:#fff;border-radius:16px;padding:10px 16px;font-weight:800;font-size:15px;opacity:0;transition:opacity .25s;pointer-events:none;max-width:86vw;text-align:center}
.on2-tost.g{opacity:1}`;

export function arayuzKur({ W, K, B, kaleAd, ART, ESKI, git, parla, yakin, uzak, kralaGit }) {
  const lnk = document.createElement('link'); lnk.rel = 'stylesheet'; lnk.href = '../css/style.css?v=105'; document.head.appendChild(lnk);
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const res = W.res || {}, lvl = W.lvl || 1;
  const sayi = (t) => (W.bld || []).filter((b) => b.t === t).length;
  const kutu = document.createElement('div');
  kutu.innerHTML = `
<div id="hud" class="wos">
  <div class="hud-band"></div>
  <div class="hud-left">
    <div class="seviye avatar" title="Krallık seviyesi"><img src="${IMG}portre-mutlu.jpg" alt=""><b>${lvl}</b><div class="xp"><i style="width:${Math.round(((W.xp || 0) % 100))}%"></i></div></div>
    <div class="guc-chip" title="Kale seviyesi"><span>🏰</span><b>${W.castle || 1}</b></div>
  </div>
  <div class="hud-right">
    <div class="counter"><img src="${IMG}konserve.png" alt=""><b>${fmt(res.konserve)}</b></div>
    <div class="counter sm"><img src="${IMG}r-odun.png" alt=""><b>${fmt(res.odun)}</b></div>
    <div class="counter sm"><img src="${IMG}r-tas.png" alt=""><b>${fmt(res.tas)}</b></div>
    <div class="counter sm"><img src="${IMG}kilcik.png" alt=""><b>${fmt(res.kilcik)}</b></div>
    ${res.demir ? `<div class="counter sm"><img src="${IMG}r-demir.png" alt=""><b>${fmt(res.demir)}</b></div>` : ''}
    ${res.kristal ? `<div class="counter sm"><img src="${IMG}r-kristal.png" alt=""><b>${fmt(res.kristal)}</b></div>` : ''}
  </div>
  <div class="hud-zoom">
    <button class="round-btn gunluk kisayol" data-p="cark" data-l="Çark"><img src="${IMG}i-cark.png" alt=""></button>
    <button class="round-btn gunluk kisayol" data-p="etkinlik" data-l="Etkinlik"><img src="${IMG}i-etkinlik.png" alt=""></button>
    <button class="round-btn gunluk kisayol" data-p="gunluk" data-l="Görevler"><img src="${IMG}i-gunluk.png" alt=""></button>
    <button class="round-btn gunluk kisayol" data-p="kostum" data-l="Dolap"><img src="${IMG}i-kostum.png" alt=""></button>
    <button class="round-btn gunluk kisayol" data-p="harita" data-l="Harita"><img src="${IMG}i-harita.png" alt=""></button>
  </div>
  <div class="hud-cam">
    <button class="round-btn" data-k="yakin" aria-label="Yakınlaştır"><svg viewBox="0 0 24 24"><rect x="10" y="4" width="4" height="16" rx="2"/><rect x="4" y="10" width="16" height="4" rx="2"/></svg></button>
    <button class="round-btn" data-k="uzak" aria-label="Uzaklaştır"><svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="4" rx="2"/></svg></button>
    <button class="round-btn" data-k="kral" aria-label="Krala dön"><svg viewBox="0 0 24 24"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" fill="#f2c14e" stroke="#c9922a" stroke-width="1.2" stroke-linejoin="round"/></svg></button>
  </div>
  <nav class="tabbar" aria-label="Ana menü">
    <button class="tab" data-p="ordu"><img src="${IMG}i-ordu.png" alt=""><span>Ordu</span></button>
    <button class="tab" data-p="kahraman"><img src="${IMG}i-kahraman.png" alt=""><span>Kahraman</span></button>
    <button class="tab tab-ana" data-p="insa"><img src="${IMG}i-insa.png" alt=""><span>İnşa</span></button>
    <button class="tab" data-p="kale"><img src="${IMG}i-kale.png" alt=""><span>Kale</span></button>
    <button class="tab" data-p="depo"><img src="${IMG}i-depo.png" alt=""><span>Depo</span></button>
  </nav>
</div>
<a class="on2-etiket" href="../">⬅ Oyuna dön · Pati Kalesi 2 önizleme</a>
<div id="sheet" class="sheet hidden"><div class="sheet-head"><button id="sh-back" class="hidden" aria-label="Geri">‹</button><h3 id="sh-title"></h3><button id="sh-x" aria-label="Kapat">✕</button></div><div id="sh-body"></div></div>
<div class="on2-tost"></div>`;
  document.body.append(...kutu.children);
  const sheet = document.getElementById('sheet'), baslik = document.getElementById('sh-title'), govde = document.getElementById('sh-body'), geri = document.getElementById('sh-back'), tost = document.querySelector('.on2-tost');
  let onceki = null;
  const ac = (t, h, geriye = null) => { baslik.textContent = t; govde.innerHTML = h; govde.scrollTop = 0; geri.classList.toggle('hidden', !geriye); onceki = geriye; sheet.classList.remove('hidden'); sheet.classList.remove('in'); void sheet.offsetWidth; sheet.classList.add('in'); };
  const kapat = () => sheet.classList.add('hidden');
  document.getElementById('sh-x').onclick = kapat; geri.onclick = () => onceki && onceki();
  let tt; const soyle = (m) => { tost.textContent = m; tost.classList.add('g'); clearTimeout(tt); tt = setTimeout(() => tost.classList.remove('g'), 2400); };
  const resim = (t) => ART[t] ? V + ART[t] + '.webp?v=10' : ESKI[t] ? './img/bina/' + ESKI[t] + '.png' : t === 'tarla' ? V + 'T03d-bugday.webp?v=10' : t === 'kale' ? V + kaleAd + '.webp?v=10' : B[t] ? '../' + B[t].img : '';
  const ikon = (k) => `${IMG}${k === 'konserve' ? 'konserve.png' : k === 'kilcik' ? 'kilcik.png' : 'r-' + k + '.png'}`;
  const not = '<p class="on2-not">Pati Kalesi 2 önizlemesi: yeni görseller burada. Yükseltme, üretim ve savaş şimdilik eski oyunda yapılıyor.</p>';
  const kartlar = (l) => `<div class="cards">${l.map(([img, ad, alt = '']) => `<div class="card on2-kart"><img class="card-img" src="${img}" alt="" loading="lazy"><div class="card-in"><b>${ad}</b>${alt ? `<small>${alt}</small>` : ''}</div></div>`).join('')}</div>`;
  const P = {
    depo: () => ac('Depo', DEPO.map(([kat, l]) => { const v = l.filter((k) => res[k] > 0); return v.length ? `<div class="on2-baslik">${kat}</div><div class="on2-depo">${v.map((k) => `<div><img src="${ikon(k)}" alt="" onerror="this.src='${V}s/${k}.webp'">${fmt(res[k])}</div>`).join('')}</div>` : ''; }).join('') || '<p class="desc">Depo boş.</p>'),
    insa: () => { ac('İnşa', `<div class="kat-grid">${KATLAR.map((k, i) => `<button class="kat-kart" data-k="${i}"><img src="${resim(k.liste[0])}" alt="" style="object-fit:contain;background:#e9f4dc"><span class="kat-yazi"><b>${k.ikon} ${k.ad}</b><em>${k.liste.reduce((n, t) => n + sayi(t), 0)} bina</em></span></button>`).join('')}</div>${not}`);
      govde.querySelectorAll('[data-k]').forEach((b) => b.onclick = () => { const k = KATLAR[+b.dataset.k]; ac(k.ikon + ' ' + k.ad, kartlar(k.liste.filter((t) => B[t]).map((t) => [resim(t), B[t].ad, sayi(t) ? `${sayi(t)} tane kurulu` : 'Henüz yok'])) + not, () => P.insa()); }); },
    kale: () => binaAc({ t: 'kale', lv: W.castle || 1, x: 0, z: 33 }),
    ordu: () => ac('Ordu', '<div class="on2-baslik">Kedi askerler</div>' + kartlar(ORDU.map(([i, a]) => [V + i + '.webp?v=10', a])) + '<div class="on2-baslik">Düşmanlar</div>' + kartlar(DUSMAN.map(([i, a]) => [V + i + '.webp?v=10', a])) + not),
    kahraman: () => ac('Kahramanlar', kartlar(KAHRAMAN.map(([i, a]) => [V + i + '.webp?v=10', a])) + not),
    kostum: () => ac('Kral dolabı', kartlar(KOSTUM.map(([i, a]) => [V + i + '.webp?v=10', a])) + not),
    harita: () => { ac('Harita', `<div class="on2-git">${[['🏰 Kale', 0, 30, 34], ['⬆ Kuzey kapısı', 0, -12, 26], ['⬅ Batı kapısı', -40, 20, 26], ['➡ Doğu kapısı', 40, 20, 26], ['🌲 Göl ve orman', -58, -8, 34], ['⛰ Dağ ve madenler', 50, -46, 40], ['⚓ Liman ve adalar', 0, 52, 44], ['🗺 Tüm harita', 0, 0, 70]].map(([a, x, z, zz]) => `<button class="btn" data-x="${x}" data-z="${z}" data-zz="${zz}">${a}</button>`).join('')}</div>`);
      govde.querySelectorAll('[data-x]').forEach((b) => b.onclick = () => { git(+b.dataset.x, +b.dataset.z, +b.dataset.zz); kapat(); }); },
    gunluk: () => ac('Günlük görevler', '<p class="desc">Görevler eski oyundaki gibi burada listelenecek.</p>' + not),
    cark: () => ac('Şans çarkı', '<img src="' + IMG + 'i-cark.png" alt="" style="display:block;margin:0 auto;max-height:150px">' + not),
    etkinlik: () => ac('Etkinlik', '<img src="' + IMG + 'i-etkinlik.png" alt="" style="display:block;margin:0 auto;max-height:150px">' + not),
  };
  document.querySelectorAll('#hud [data-p]').forEach((b) => b.addEventListener('click', () => P[b.dataset.p]()));
  document.querySelector('[data-k="yakin"]').onclick = yakin; document.querySelector('[data-k="uzak"]').onclick = uzak; document.querySelector('[data-k="kral"]').onclick = kralaGit;
  function binaAc(b) {
    const ad = b.t === 'kale' ? 'Kale' : B[b.t]?.ad || b.t, ac2 = b.t === 'kale' ? 'Krallığın kalbi. Kale büyüdükçe yeni binalar ve askerler açılır.' : B[b.t]?.desc || '';
    ac(ad, `<div class="bhead"><img src="${resim(b.t)}" style="object-fit:contain;background:linear-gradient(#e9f4dc,#d7ebc3)"><div><b>${ad}</b><small>Seviye ${b.lv || 1}</small></div></div><p class="desc">${ac2}</p>
      <button class="btn buyuk" data-y>⬆ Yükselt</button> <button class="btn kucuk2 ikincil" data-g>📍 Yaklaş</button>${not}`);
    govde.querySelector('[data-y]').onclick = () => { parla(b); kapat(); soyle('Yükseltme şimdilik eski oyunda yapılıyor ✨'); };
    govde.querySelector('[data-g]').onclick = () => { git(b.x, b.z, 18); kapat(); };
  }
  return { binaAc, soyle };
}
