// Pati Kalesi 2 — ekran üstü menüler (Flow menü parçalarıyla). Önizleme: hiçbir şey kaydetmez.
const V = './img/v/', UI = V + 'ui/', S = V + 's/';
const fmt = (n) => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'B' : String(Math.floor(n || 0));
const KAYNAK = ['konserve', 'odun', 'tas', 'kilcik'];
const DEPO = ['konserve', 'kilcik', 'odun', 'tas', 'demir', 'celik', 'kalas', 'tugla', 'kristal', 'havuc', 'marul', 'bugday', 'misir', 'cilek', 'elma', 'uzum', 'bal', 'yumurta', 'sut', 'peynir', 'yogurt', 'et', 'balik', 'un', 'ekmek', 'simit', 'cay', 'kek', 'borek', 'pasta', 'pekmez', 'recel', 'lokum', 'sofra', 'yildiz'];
const KAHRAMAN = [['K01-kral', 'Kral Tekir'], ['K02-karabas', 'Şövalye Karabaş'], ['K03-tarcin', 'Avcı Tarçın'], ['K04-demirpati', 'Usta Demirpati'], ['K05-pamuk', 'Bilge Pamuk'], ['K06-minnos', 'Şifacı Minnoş'], ['K07-golge', 'Casus Gölge'], ['K08-pirlanta', 'Büyücü Pırlanta'], ['K09-cark', 'Mühendis Çark'], ['K10-tekboynuz', 'Korsan Tekboynuz'], ['K11-pasa', 'Koca Paşa']];
const KOSTUM = [['K01-kral', 'Klasik Kral'], ['KK1-kizil', 'Kızıl Pelerin'], ['KK2-sovalye', 'Şövalye'], ['KK3-korsan', 'Korsan Kaptan'], ['KK4-bahcivan', 'Bahçıvan'], ['KK5-kis', 'Kış Kralı'], ['KK6-altin', 'Altın Kral'], ['KK7-sampiyon', 'Sezon Şampiyonu'], ['KK8-sultan', 'Sultan']];
const ORDU = [['A01-kilicli', 'Kılıçlı'], ['A02-kalkanli', 'Kalkanlı'], ['A03-okcu', 'Okçu'], ['A04-kazmaci', 'Kazmacı'], ['A05-mizrakli', 'Mızraklı'], ['A06-avci', 'Avcı'], ['A07-topcu', 'Topçu']];
const DUSMAN = [['D01-mizrakci', 'Mızrakçı Fare'], ['D02-kilicli-fare', 'Kılıçlı Fare'], ['D03-kaptan', 'Fare Kaptan'], ['D04-kopek', 'Sokak Köpeği'], ['D05-buldok', 'Buldok Asker'], ['D06-kralbuldok', 'Kral Buldok'], ['D07-kuzgun', 'Kuzgun Akıncı'], ['D08-kostebek', 'Kazıcı Köstebek'], ['D09-kurtkral', 'Kurt Kral'], ['D10-rakun', 'Rakun Hırsız'], ['D11-tilki', 'Kurnaz Tilki'], ['D12-kartal', 'Dağ Kartalı'], ['D13-sapanci', 'Sapancı Fare'], ['D14-koc', 'Koçbaşı'], ['D15-mancinik', 'Mancınık'], ['D16-davulcu', 'Davulcu Fare'], ['D17-kirpi', 'Kirpi Kalkancı'], ['D18-ayi-reis', 'Boz Ayı Reis'], ['D19-yarasa', 'Vampir Yarasa'], ['D20-kaplumbaga', 'Zırhlı Kaplumbağa'], ['D21-ejder', 'Kertenkele Ejder']];

const CSS = `
#ui{position:fixed;inset:0;pointer-events:none;font-family:Poppins,system-ui,sans-serif;color:#4a2c12;user-select:none;-webkit-user-select:none}
#ui *{box-sizing:border-box}#ui .t{pointer-events:auto}
.ust{position:absolute;left:8px;right:8px;top:calc(env(safe-area-inset-top) + 8px);display:flex;gap:6px;align-items:center}
.yildiz{width:54px;height:54px;flex:none;background:url(${UI}UI03-3.png) center/contain no-repeat;display:grid;place-items:center;font-weight:900;font-size:17px;color:#fff;text-shadow:0 2px 0 #8a5a00,0 0 4px #8a5a00;padding-top:4px}
.kaynaklar{flex:1;display:grid;grid-template-columns:repeat(2,1fr);gap:4px 6px}
.hap{position:relative;height:30px;background:url(${UI}UI03-0.png) center/100% 100% no-repeat;display:flex;align-items:center;padding-left:34px;padding-right:8px;color:#fff6de;font-weight:800;font-size:14px;text-shadow:0 1px 2px #000}
.hap img{position:absolute;left:2px;top:50%;width:28px;height:28px;transform:translateY(-50%)}
.geri{position:absolute;left:8px;top:calc(env(safe-area-inset-top) + 76px);background:rgba(58,36,16,.82);color:#ffe7b0;border:2px solid #e6b24a;border-radius:12px;padding:5px 10px;font-weight:800;font-size:12.5px;text-decoration:none}
.etiket{position:absolute;left:8px;top:calc(env(safe-area-inset-top) + 108px);background:rgba(58,36,16,.7);color:#ffe7b0;border-radius:10px;padding:3px 8px;font-size:11px;font-weight:700}
.yan{position:absolute;right:8px;top:calc(env(safe-area-inset-top) + 80px);display:flex;flex-direction:column;gap:8px}
.yan button,.alt button{border:0;background:none;padding:0;cursor:pointer}
.yan img{width:54px;height:54px;filter:drop-shadow(0 3px 3px rgba(0,0,0,.35))}
.alt{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 6px);transform:translateX(-50%);width:min(96vw,460px);aspect-ratio:${901 / 178};background:url(${UI}UI04-2.png) center/100% 100% no-repeat;display:grid;grid-template-columns:repeat(5,1fr);align-items:center;padding:0 3.5%}
.alt button{display:flex;flex-direction:column;align-items:center;transform:translateY(-14%)}
.alt img{width:72%;max-width:66px;filter:drop-shadow(0 3px 3px rgba(0,0,0,.4));transition:transform .12s}
.alt button:active img,.yan button:active img{transform:scale(.9)}
.alt span{font-size:10.5px;font-weight:900;color:#fff3d0;text-shadow:0 1px 2px #000;margin-top:-4px}
.pen{position:absolute;inset:0;background:rgba(20,12,4,.45);display:none;align-items:center;justify-content:center;padding:12px}
.pen.acik{display:flex}
.pc{position:relative;width:min(94vw,430px);max-height:84vh;background:url(${UI}UI01-0.png) center/100% 100% no-repeat;padding:12% 7% 8%;display:flex;flex-direction:column;animation:pa .22s cubic-bezier(.3,1.5,.6,1)}
@keyframes pa{from{transform:scale(.8);opacity:0}}
.pc h2{position:absolute;left:28%;right:28%;top:2.2%;margin:0;text-align:center;font-size:clamp(14px,4.3vw,19px);font-weight:900;color:#5a3412;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pc .kapat{position:absolute;right:1%;top:1%;width:13%;aspect-ratio:1;border:0;background:none}
.icer{overflow:auto;padding:2px 4px;font-size:13.5px;line-height:1.45;-webkit-overflow-scrolling:touch}
.bres{display:flex;gap:10px;align-items:center}.bres img{width:44%;max-width:170px;filter:drop-shadow(0 4px 4px rgba(0,0,0,.25))}
.bres b{font-size:16px}.lv{display:inline-block;background:#3f8f2a;color:#fff;border-radius:9px;padding:1px 8px;font-weight:900;font-size:12px;margin:4px 0}
.dug{display:block;width:100%;height:50px;margin-top:10px;border:0;background:url(${UI}UI02-0.png) center/100% 100% no-repeat;color:#fff;font-weight:900;font-size:16px;text-shadow:0 2px 0 #2b6a14;cursor:pointer}
.dug.tur{background-image:url(${UI}UI02-2.png);text-shadow:0 2px 0 #a24a00}
.dug:active{background-image:url(${UI}UI02-1.png)}
.izgara{display:grid;grid-template-columns:repeat(auto-fill,minmax(68px,1fr));gap:6px}
.izgara div{background:rgba(120,80,30,.12);border-radius:12px;padding:4px;text-align:center;font-size:11px;font-weight:700}
.izgara img{width:100%;aspect-ratio:1;object-fit:contain}
.izgara.b img{aspect-ratio:.9}.izgara i{display:block;font-style:normal;font-size:13px;font-weight:900}
.git{display:grid;grid-template-columns:1fr 1fr;gap:6px}.git button{height:44px;border:0;border-radius:12px;background:url(${UI}UI02-2.png) center/100% 100%;color:#fff;font-weight:900;text-shadow:0 1px 0 #a24a00}
.not{font-size:11.5px;color:#7a5a32;margin-top:8px}
.tost{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 110px);transform:translateX(-50%);background:rgba(58,36,16,.92);color:#ffe7b0;border:2px solid #e6b24a;border-radius:14px;padding:8px 14px;font-weight:800;font-size:13px;opacity:0;transition:opacity .25s;max-width:86vw;text-align:center}
.tost.g{opacity:1}`;

export function arayuzKur({ W, K, B, kaleAd, ART, ESKI, git, parla }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const ui = document.createElement('div'); ui.id = 'ui'; document.body.appendChild(ui);
  const res = W.res || {};
  ui.innerHTML = `
  <div class="ust"><div class="yildiz t" title="Kale seviyesi">${W.castle || 1}</div><div class="kaynaklar">${KAYNAK.map((k) => `<div class="hap"><img src="${S}${k}.webp" alt="">${fmt(res[k])}</div>`).join('')}</div></div>
  <a class="geri t" href="../">⬅ Oyuna dön</a><div class="etiket">Pati Kalesi 2 · önizleme · ${K.gercek ? K.ad + ' krallığı' : 'örnek krallık'}</div>
  <div class="yan">${[['m-gunluk', 'gunluk'], ['m-cark', 'cark'], ['m-etkinlik', 'etkinlik'], ['m-kostum', 'kostum']].map(([i, k]) => `<button class="t" data-p="${k}"><img src="${S}${i}.webp" alt=""></button>`).join('')}</div>
  <div class="alt t">${[['m-insa', 'insa', 'İnşa'], ['m-depo', 'depo', 'Depo'], ['m-krallik', 'kale', 'Kale'], ['m-ordu', 'ordu', 'Ordu'], ['m-harita', 'harita', 'Harita']].map(([i, k, a]) => `<button data-p="${k}"><img src="${S}${i}.webp" alt=""><span>${a}</span></button>`).join('')}</div>
  <div class="pen t"><div class="pc"><h2></h2><button class="kapat" aria-label="Kapat"></button><div class="icer"></div></div></div>
  <div class="tost"></div>`;
  const pen = ui.querySelector('.pen'), h2 = ui.querySelector('.pc h2'), icer = ui.querySelector('.icer'), tost = ui.querySelector('.tost');
  const ac = (baslik, html) => { h2.textContent = baslik; icer.innerHTML = html; pen.classList.add('acik'); icer.scrollTop = 0; };
  const kapat = () => pen.classList.remove('acik');
  pen.addEventListener('click', (e) => { if (e.target === pen || e.target.classList.contains('kapat')) kapat(); });
  let tt; const soyle = (m) => { tost.textContent = m; tost.classList.add('g'); clearTimeout(tt); tt = setTimeout(() => tost.classList.remove('g'), 2600); };
  const resim = (t) => ART[t] ? V + ART[t] + '.webp?v=7' : ESKI[t] ? './img/bina/' + ESKI[t] + '.png' : t === 'tarla' ? V + 'T03d-bugday.webp?v=7' : t === 'kale' ? V + kaleAd + '.webp?v=7' : '';
  const izgara = (l, cls = '') => `<div class="izgara ${cls}">${l.map(([img, ad, alt = '']) => `<div><img src="${img}" alt="" loading="lazy">${ad}${alt ? `<i>${alt}</i>` : ''}</div>`).join('')}</div>`;
  const not = '<p class="not">Bu bir önizleme: menüler yeni görsellerle nasıl görüneceğini gösteriyor. Asıl işlemler şimdilik eski oyunda yapılıyor.</p>';
  const P = {
    depo: () => ac('Depo', izgara(DEPO.filter((k) => res[k] > 0 || !K.gercek).map((k) => [S + (k === 'yildiz' ? 'yildiz' : k) + '.webp', '', fmt(res[k] || 0)])) + not),
    insa: () => { const turler = [...new Set(W.bld.map((b) => b.t))].filter((t) => B[t]); ac('İnşa', izgara(Object.keys(B).filter((t) => resim(t)).map((t) => [resim(t), B[t].ad, turler.includes(t) ? '✓' : '']), 'b') + not); },
    kale: () => binaAc({ t: 'kale', lv: W.castle || 1, x: 0, z: 33 }),
    ordu: () => ac('Ordu', '<b>Kedi askerler</b>' + izgara(ORDU.map(([i, a]) => [V + i + '.webp?v=7', a]), 'b') + '<br><b>Düşmanlar</b>' + izgara(DUSMAN.map(([i, a]) => [V + i + '.webp?v=7', a]), 'b') + not),
    harita: () => { ac('Harita', `<div class="git">${[['Kale', 0, 30, 34], ['Kuzey kapısı', 0, -12, 26], ['Batı kapısı', -40, 20, 26], ['Doğu kapısı', 40, 20, 26], ['Göl ve orman', -58, -8, 34], ['Dağ ve madenler', 50, -46, 40], ['Liman ve adalar', 0, 52, 44], ['Tüm harita', 0, 0, 70]].map(([a, x, z, zz]) => `<button data-x="${x}" data-z="${z}" data-zz="${zz}">${a}</button>`).join('')}</div>`);
      icer.querySelectorAll('[data-x]').forEach((b) => b.onclick = () => { git(+b.dataset.x, +b.dataset.z, +b.dataset.zz); kapat(); }); },
    kostum: () => ac('Kral dolabı', izgara(KOSTUM.map(([i, a]) => [V + i + '.webp?v=7', a]), 'b') + '<br><b>Kahramanlar</b>' + izgara(KAHRAMAN.map(([i, a]) => [V + i + '.webp?v=7', a]), 'b') + not),
    gunluk: () => ac('Günlük ödül', izgara([['sandik-bronz', '1. gün'], ['sandik-gumus', '2. gün'], ['hediye', '3. gün'], ['sandik-altin', '4. gün'], ['kupa', '5. gün'], ['madalya', '6. gün'], ['sandik-acik', '7. gün']].map(([i, a]) => [S + i + '.webp', a])) + not),
    cark: () => ac('Şans çarkı', izgara(['konserve', 'kilcik', 'kristal', 'anahtar', 'iksir', 'altin', 'tac', 'sandik-altin'].map((i) => [S + i + '.webp', ''])) + not),
    etkinlik: () => ac('Etkinlikler', izgara([['kum-saati', 'Sezon'], ['kupa', 'Turnuva'], ['parsomen', 'Hikâye'], ['madalya', 'Başarım']].map(([i, a]) => [S + i + '.webp', a])) + not),
  };
  ui.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => P[b.dataset.p]()));
  function binaAc(b) {
    const ad = b.t === 'kale' ? 'Kale' : B[b.t]?.ad || b.t, ac2 = b.t === 'kale' ? 'Krallığın kalbi. Kale büyüdükçe yeni binalar ve askerler açılır.' : B[b.t]?.desc || '';
    ac(ad, `<div class="bres"><img src="${resim(b.t)}" alt=""><div><b>${ad}</b><br><span class="lv">Seviye ${b.lv || 1}</span><br>${ac2}</div></div>
      <button class="dug" data-y>Yükselt</button><button class="dug tur" data-g>Yaklaş</button>${not}`);
    icer.querySelector('[data-y]').onclick = () => { parla(b); kapat(); soyle('Önizleme: yükseltme şimdilik eski oyunda yapılıyor ✨'); };
    icer.querySelector('[data-g]').onclick = () => { git(b.x, b.z, 18); kapat(); };
  }
  return { binaAc, soyle };
}
