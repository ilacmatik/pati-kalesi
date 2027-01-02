// v175: mahalleler (adları, binaları, tanıtım cümleleri) ve tam harita. Harita oyunun kendi sahnesinden tek kare çizilir: herkes kendi krallığını görür.
import * as THREE from 'three';
import { B, SLOTS, GAR_YER } from './data.js?v=199';
import { GAR_KALE } from './gar.js?v=199';
import { AKV_KALE } from './akvaryum.js?v=199';
import { vidAcik, vidYol } from './vidKart.js?v=199';
import { HARITA_TAM } from './haritaTam.js?v=199';
import { sim } from './simge.js?v=199';
export const MAHALLE = [
  { id: 'saray', ad: 'Saray Mahallesi', k: 'Saray', r: '#c4322c', im: 'img/mn/kale.webp', yer: [1.8, -6.5], list: ['kale', 'depo'], t: 'Krallığın kalbi. Kalen, büyük depon ve askerlerin tören meydanı surların içinde güvende.' },
  { id: 'ev', ad: 'Yumak Mahallesi', k: 'Yumak', r: '#2f8f4e', list: ['kedievi', 'yardimci'], t: 'İşçi kedilerin evleri. Sabah kapıdan çıkıp işe giderler, evleri yükselttikçe işçin artar.' },
  { id: 'orman', ad: 'Tomruk Mahallesi', k: 'Tomruk', r: '#3d6d28', list: ['kereste', 'oduncu'], t: 'Oduncular çam ormanının kıyısında. Odun buradan gelir, atölye onu kalasa çevirir.' },
  { id: 'tarla', ad: 'Başak Mahallesi', k: 'Başak', r: '#a8741a', list: ['degirmen', 'tarla', 'ahir', 'kumes'], t: 'Değirmenin çevresinde tarlalar, yanında ahırlar ve ineklerin otlağı. Yiyeceğin buradan çıkar.' },
  { id: 'carsi', ad: 'Çarşı Mahallesi', k: 'Çarşı', r: '#c2571a', list: ['pazar', 'suthane', 'firin', 'kasap'], t: 'Ürünler burada peynire, ekmeğe, böreğe döner ve tezgâhta konserveye satılır.' },
  { id: 'balik', ad: 'Balıkçı Mahallesi', k: 'Balıkçı', r: '#1f7f9c', yer: [.5, 51], list: ['balikci', 'liman', 'gozlem', 'akvaryum', 'oyunevi'], t: 'Göl kıyısı ve liman. Balık tut, akvaryumuna bak, Oyun Evi’nde eğlen.' },
  { id: 'ordu', ad: 'Pençe Mahallesi', k: 'Pençe', r: '#8f1f2a', list: ['salon', 'kisla', 'okcu', 'revir', 'topcu', 'surlar', 'talimhane', 'kusatma', 'zindan', 'gozcu', 'karakol'], t: 'Ordunun yeri. Askerler burada yetişir, yaralılar iyileşir, kahramanlar salonda toplanır.' },
  { id: 'bilge', ad: 'Bilge Mahallesi', k: 'Bilge', r: '#4a4fa8', list: ['akademi'], t: 'Akademi’de yeni buluşlar yapılır. Her araştırma krallığı kalıcı olarak güçlendirir.' },
  { id: 'kuzey', ad: 'Kervan Mahallesi', k: 'Kervan', r: '#a0661c', list: ['kervansaray', 'postane', 'banka', 'vergid', 'hamam', 'terzi', 'iksir'], t: 'Yolcular Kervansaray’da konaklar. Banka, hamam, terzi ve İksirhane onun çevresindedir.' },
  { id: 'gar', ad: 'İstasyon Mahallesi', k: 'İstasyon', r: '#27519c', yer: [GAR_YER[0], GAR_YER[1]], list: ['gar'], t: 'Tren 4 saatte bir gelir. Vagonları doldurursan malına pazardan iki kattan fazla öder.' },
  { id: 'maden', ad: 'Cevher Mahallesi', k: 'Cevher', r: '#5d5148', list: ['tasocagi', 'demir', 'kmaden'], t: 'Karlı dağlardan taş ve demir, mor dağlardan kristal çıkarılır.' },
  { id: 'usta', ad: 'Ocak Mahallesi', k: 'Ocak', r: '#b0431c', list: ['anit', 'demirci', 'tugla', 'cam', 'kuyumcu', 'cini'], t: 'Ocakların hiç sönmediği yer. Ustalar tuğla, çelik, cam ve mücevher yapar.' },
  { id: 'bahce', ad: 'Petek Mahallesi', k: 'Petek', r: '#b57a00', list: ['arici', 'meyve', 'cay', 'bag'], t: 'Dev kovanın çevresinde meyve ağaçları, çay ve üzüm. Tatlı işler buradan sorulur.' },
];
const OZEL = { kale: ['Kale', 'img/mn/kale.webp', 1], akvaryum: ['Akvaryum', 'img/akv/kapak.webp', AKV_KALE], oyunevi: ['Oyun Evi', 'img/m3/oyunevi.webp', 1], gar: ['Tren Garı', 'img/m3/gar.webp', GAR_KALE] };
const bAd = (t) => OZEL[t]?.[0] || B[t]?.ad || t, bKale = (t) => OZEL[t]?.[2] || B[t]?.castle || 1, bImg = (t) => OZEL[t]?.[1] || B[t]?.img || `img/m3/${t}.webp`;
export const mahalleBul = (t) => MAHALLE.find((m) => m.list.includes(t));

export const MahalleOyun = {
  mahalleYer(M) {
    if (M.yer) return M.yer; const L = this.eco.w.bld.filter((b) => M.list.includes(b.t)).map((b) => this.slotPos(b)); if (!L.length) for (const t of M.list) for (const q of SLOTS[t] || []) L.push({ x: q[0], z: q[1] });
    if (M.id === 'maden' && L.length > 1) L.splice(0, L.length, ...L.filter((q) => q.x > 26)); if (!L.length) return [44, 39]; return [L.reduce((a, q) => a + q.x, 0) / L.length, L.reduce((a, q) => a + q.z, 0) / L.length];
  },
  // yeni bir mahalleye girince adı üstte kısa süre görünür
  mahalleTick(dt) {
    this._mhT = (this._mhT ?? 3) - dt; if (this._mhT > 0) return; this._mhT = .5; if (this.raid?.state === 'raid' || this.raid?.warned || document.body.classList.contains('panel-acik') || document.querySelector('.th') || !document.getElementById('modal').classList.contains('hidden')) return;
    const c = this.camTarget; let en = null, d = 11; for (const M of MAHALLE) { const [x, z] = this.mahalleYer(M), u = Math.hypot(c.x - x, c.z - z); if (u < d) { d = u; en = M; } } if (!en) { if (this._mhBos = (this._mhBos || 0) + 1, this._mhBos > 6) this._mh = null; return; } this._mhBos = 0;
    if (this._mhA !== en.id) { this._mhA = en.id; return; } if (this._mh === en.id) return; const ilk = this._mh === undefined; this._mh = en.id; if (ilk) return;
    let el = document.getElementById('mh-ad'); if (!el) { el = document.createElement('div'); el.id = 'mh-ad'; el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); } el.textContent = en.ad; el.style.setProperty('--r', en.r); el.classList.remove('var'); void el.offsetWidth; el.classList.add('var');
  },
  // sahneyi yukarıdan tek karede çizer: { tuval, nokta(x, z) → [0..1, 0..1] }
  haritaCek(gen) {
    const s = this.scene, R = this.renderer, y = 74, asp = 31 / 29, W0 = gen, H0 = Math.round(gen / asp), a = 52 * Math.PI / 180, m = [0, -13], c = new THREE.OrthographicCamera(-y * asp, y * asp, y, -y, 1, 400);
    c.position.set(m[0], 190 * Math.sin(a), m[1] + 190 * Math.cos(a)); c.lookAt(m[0], 0, m[1]); c.updateMatrixWorld(); c.updateProjectionMatrix();
    const L = this.sun, sc = L.shadow.camera, sk = { p: L.position.clone(), t: L.target.position.clone(), b: [sc.left, sc.right, sc.top, sc.bottom, sc.near, sc.far] }, pr = R.getPixelRatio(), sz = R.getSize(new THREE.Vector2()), f = s.fog, giz = [];
    s.traverse((o) => { if (o.isSprite && o.visible) giz.push(o); }); for (const o of [this.lvTags, this.yagis]) if (o?.visible) giz.push(o); for (const d of this.drops || []) if (d.mesh?.visible) giz.push(d.mesh); const K = { x0: 110 / 3100, x1: 2990 / 3100, y0: 250 / 2900, y1: 2845 / 2900 }, T = document.createElement('canvas'); T.width = Math.round(W0 * (K.x1 - K.x0)); T.height = Math.round(H0 * (K.y1 - K.y0));
    try {
      giz.forEach((o) => { o.visible = false; }); s.fog = null; L.position.set(m[0] - 68, 105, m[1] + 38); L.target.position.set(m[0], 0, m[1]); L.target.updateMatrixWorld(); [sc.left, sc.right, sc.top, sc.bottom, sc.near, sc.far] = [-100, 100, 100, -100, 1, 330]; sc.updateProjectionMatrix(); R.shadowMap.needsUpdate = true;
      R.setPixelRatio(1); R.setSize(W0, H0, false); R.setRenderTarget(null); R.render(s, c); const W = R.domElement.width, H = R.domElement.height; T.getContext('2d').drawImage(R.domElement, W * K.x0, H * K.y0, W * (K.x1 - K.x0), H * (K.y1 - K.y0), 0, 0, T.width, T.height);
    } finally {
      giz.forEach((o) => { o.visible = true; }); s.fog = f; L.position.copy(sk.p); L.target.position.copy(sk.t); L.target.updateMatrixWorld(); [sc.left, sc.right, sc.top, sc.bottom, sc.near, sc.far] = sk.b; sc.updateProjectionMatrix(); R.setPixelRatio(pr); R.setSize(sz.x, sz.y, false); this.renderOnce();
    }
    const v = new THREE.Vector3(); return { tuval: T, nokta: (x, z) => { v.set(x, 0, z).project(c); return [((v.x + 1) / 2 - K.x0) / (K.x1 - K.x0), ((1 - v.y) / 2 - K.y0) / (K.y1 - K.y0)]; } };
  },
};

// ---------- tam harita ekranı ----------
export function haritaAc(g, { tur = false, bitince } = {}) {
  if (document.querySelector('.th')) return; const e = g.eco, W = e.w, kucuk = Math.min(innerWidth, innerHeight) < 700; if (g.raid?.state === 'raid') { g.ui.toast('Saldırı var', 'Harita saldırı bitince açılır', 'img/sim/harita.webp'); bitince?.(); return; }
  let H = null;
  const once = g.paused; g.paused = true; const o = document.createElement('div'); o.className = 'th'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Krallığın haritası');
  const kur = (t) => t === 'kale' || (t === 'gar' ? e.garLv() > 0 : t === 'akvaryum' ? !!e.akv : t === 'oyunevi' ? !!W.oyunEvi : e.list(t).length > 0), sv = (t) => t === 'kale' ? W.castle : t === 'gar' ? e.garLv() : Math.max(0, ...e.list(t).map((b) => b.lv || 0)), dolu = (M) => M.list.filter(kur).length;
  o.innerHTML = `<div class="th-ust"><b>Krallığın haritası</b><button class="th-kapat" aria-label="Kapat">✕</button></div><div class="th-orta"><div class="th-pen"><div class="th-ic"></div><button class="th-kat"></button><div class="th-zum"><button data-z="1.5" aria-label="Yakınlaştır">+</button><button data-z=".667" aria-label="Uzaklaştır">−</button></div></div><div class="th-alt"></div></div>`;
  const pen = o.querySelector('.th-pen'), ic = o.querySelector('.th-ic'), alt = o.querySelector('.th-alt'), en = 2880 / 2595; document.body.appendChild(o); document.body.classList.add('panel-acik');
  // etiketler: mahalle adları her zaman, bina adları yakınlaşınca
  const et = (sinif, ad, x, z, ek = '', oran) => { const [u, v] = oran ? [x, z] : H.nokta(x, z), q = document.createElement(sinif === 'm' ? 'button' : 'span'); q.className = `th-${sinif}`; q.textContent = ad; q.style.cssText = `left:${u * 100}%;top:${v * 100}%;${ek}`; ic.appendChild(q); return { q, u, v }; };
  // iki görünüm: oyuncunun kendi krallığı ve bitmiş hâli
  let ME = [], BE = [], bitmis = false;
  const kat = (b) => {
    bitmis = b; ic.textContent = ''; ic.className = 'th-ic'; if (b) { const r = new Image(); r.src = 'img/harita-tam.webp'; r.alt = 'Krallığın bitmiş hâli'; ic.appendChild(r); } else { H ??= g.haritaCek(kucuk ? 1700 : 2200); ic.appendChild(H.tuval); }
    const orta = (M) => { if (!b || M.id === 'saray') return g.mahalleYer(M); const L = HARITA_TAM.filter((q) => M.list.includes(q[0]) && !(M.id === 'maden' && q[1] < .66) && !(M.id === 'balik' && q[2] < .7)); return [L.reduce((a, q) => a + q[1], 0) / L.length, L.reduce((a, q) => a + q[2], 0) / L.length, 1]; };
    ME = MAHALLE.map((M) => { const [x, z, o] = M.id === 'saray' && b ? [...HARITA_TAM.find((q) => q[0] === 'kale').slice(1), 1] : orta(M), n = et('m', M.k, x, z, `--r:${M.r}`, o); n.M = M; n.q.classList.toggle('bos', !b && !dolu(M)); n.q.onclick = () => { if (!T && !kay) sec(M); }; return n; });
    BE = []; const ekle = (t, x, z, o) => { if (t === 'kule' || t === 'kedievi' || t === 'kale') return; const n = et('b', bAd(t), x, o ? z + .014 : z + 1.6, '', o); n.t = t; BE.push(n); };
    if (b) for (const [t, u, v] of HARITA_TAM) ekle(t, u, v, 1); else { for (const q of W.bld) { const p = g.slotPos(q); ekle(q.t, p.x, p.z); } if (g._ae) ekle('akvaryum', g._ae.x, g._ae.z); if (e.garLv()) ekle('gar', GAR_YER[0], GAR_YER[1] + 4); }
    const d = o.querySelector('.th-kat'); d.textContent = b ? 'Benim krallığım' : 'Bitmiş hâli';
  };
  let w0 = 0, h0 = 0, s = 1, tx = 0, ty = 0, kay = 0, secili = null, T = null; const EN = 4.5;
  const ayir = (L, k) => { const K = []; for (const n of [...L].sort((a, b) => a.v - b.v)) { const w = n.q.offsetWidth + 3, h = n.q.offsetHeight + 2, x = n.u * w0 * k, y = n.v * h0 * k; let e0 = 1e9, dx = 0, dy = 0; for (let r = 0; r <= 60 && e0 > 1e8; r += 4) for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0], [.8, .8], [-.8, .8], [.8, -.8], [-.8, -.8]]) { const X = x + a * r, Y = y + b * r; if (k === 1 && (X - w / 2 < 2 || X + w / 2 > w0 - 2)) continue; if (K.every((q) => Math.abs(q[0] - X) >= (q[2] + w) / 2 || Math.abs(q[1] - Y) >= (q[3] + h) / 2)) { e0 = r; dx = a * r; dy = b * r; break; } } K.push([x + dx, y + dy, w, h]); n.q.style.setProperty('--dx', `${dx}px`); n.q.style.setProperty('--dy', `${dy}px`); } };
  const uygula = (yum) => { s = Math.min(EN, Math.max(1, s)); const pw = pen.clientWidth, ph = pen.clientHeight, sn = (v, p, i) => i <= p ? (p - i) / 2 : Math.min(0, Math.max(p - i, v)); tx = sn(tx, pw, w0 * s); ty = sn(ty, ph, h0 * s); ic.classList.toggle('yum', !!yum); ic.style.transform = `translate(${tx}px,${ty}px) scale(${s})`; ic.style.setProperty('--k', 1 / s); ic.classList.toggle('yakin', s > 2); };
  const olcu = () => { const pw = pen.clientWidth, ph = pen.clientHeight; w0 = Math.min(pw, ph * en); h0 = w0 / en; ic.style.width = `${w0}px`; ic.style.height = `${h0}px`; ic.style.setProperty('--k', 1); ayir(ME, 1); ic.classList.add('yakin'); ayir(BE, 2.6); ic.classList.remove('yakin'); if (secili) git(secili, false); else { s = 1; uygula(); } };
  const odak = (M) => { ic.classList.toggle('odak', !!M); for (const n of BE) n.q.classList.toggle('bu', !!M?.list.includes(n.t)); ME.forEach((n) => n.q.classList.toggle('secili', n.M === M)); };
  const git = (M, yum = true) => { odak(M); const n = ME.find((q) => q.M === M); s = M.id === 'saray' || M.id === 'balik' || M.id === 'maden' ? 2.3 : 2.7; tx = pen.clientWidth / 2 - n.u * w0 * s; ty = pen.clientHeight / 2 - n.v * h0 * s; uygula(yum); };
  const buyut = (k, cx = pen.clientWidth / 2, cy = pen.clientHeight / 2, yum) => { const y = Math.min(EN, Math.max(1, s * k)), r = y / s; tx = cx - (cx - tx) * r; ty = cy - (cy - ty) * r; s = y; uygula(yum); };
  const bin = (t) => { const v = kur(t), c = bKale(t); return `<span class="${v ? '' : 'yok'}"><img src="${bImg(t)}" alt=""><b>${bAd(t)}</b><small>${v ? (t === 'oyunevi' || t === 'akvaryum' ? 'Açık' : `Sv ${sv(t)}`) : c > W.castle ? `${c}. kalede` : 'Kurulmadı'}</small></span>`; };
  const yaz = (h) => { alt.innerHTML = sim(h); alt.scrollTop = 0; };
  const liste = () => { secili = null; odak(null); yaz(`<div class="th-liste">${MAHALLE.map((M) => `<button data-m="${M.id}" class="${dolu(M) ? '' : 'bos'}" style="--r:${M.r}"><img src="${M.im || bImg(M.list.find(kur) || M.list[0])}" alt=""><span><b>${M.ad}</b><small>${dolu(M) ? `${dolu(M)}/${M.list.length} yapı kurulu` : `${Math.min(...M.list.map(bKale))}. kalede başlar`}</small></span></button>`).join('')}</div><button class="btn th-tur" data-tur="1">Haritayı bana tanıt</button>`); };
  const sec = (M) => { secili = M; git(M); yaz(`<div class="th-bilgi" style="--r:${M.r}"><h3>${M.ad}</h3><p>${M.t}</p><div class="th-bin">${M.list.map(bin).join('')}</div></div><div class="th-dug"><button class="btn ikincil" data-geri="1">Bütün harita</button><button class="btn" data-git="1">Oraya git</button></div>`); };
  // tanıtım: Kral Tekir mahalle mahalle gezdirir; yeni oyuncuya yalnız yakında açılacaklar
  const turBas = (ilk) => { const c = Math.max(3, W.castle), L = bitmis ? MAHALLE : MAHALLE.filter((M) => dolu(M) || M.list.some((t) => bKale(t) <= c)); T = { i: -1, L, ilk }; turAdim(1); };
  const turAdim = (d) => { T.i += d; const M = T.L[T.i], son = T.i >= T.L.length, r = `<img src="img/portre-${T.i < 0 || son ? 'mutlu' : T.i % 2 ? 'mutlu' : 'kararli'}.jpg" alt="">`; if (T.i === 0 && d === 1 && T.ilk && !T.sel) { T.sel = 1; T.i = -1; secili = null; s = 1; uygula(1); odak(null); yaz(`<div class="th-kral dik"><img src="img/portre-mutlu.jpg" alt=""><div><h3>Krallığımıza hoş geldin</h3><p>${bitmis ? 'Krallığımız büyüyünce böyle olacak.' : 'Burası bütün krallığımız.'} Mahallelerini sana tek tek göstereyim.</p></div></div><div class="th-dug"><button class="btn ikincil" data-bitir="1">Geç</button><button class="btn" data-ileri="1">Gezelim</button></div>`); return; }
    if (son) { secili = null; s = 1; uygula(1); odak(null); yaz(`<div class="th-kral dik">${r}<div><h3>Hepsi bu kadar</h3><p>${dolu(MAHALLE[6]) ? '' : 'Mahalleler kalen büyüdükçe kurulacak. '}Haritaya istediğin zaman Menü’deki Krallık sayfasından bakabilirsin.</p></div></div><div class="th-dug"><button class="btn" data-bitir="1">${T.ilk ? 'Oyuna başla' : 'Tamam'}</button></div>`); return; }
    secili = M; git(M); yaz(`<div class="th-kral" style="--r:${M.r}">${r}<div><h3>${M.ad}</h3><p>${M.t}</p></div></div><div class="th-bin">${M.list.map(bin).join('')}</div><div class="th-nokta">${T.L.map((_, i) => `<i class="${i === T.i ? 'su' : i < T.i ? 'gec' : ''}"></i>`).join('')}</div><div class="th-dug"><button class="btn ikincil" ${T.i ? 'data-onceki' : 'data-bitir'}="1">${T.i ? 'Önceki' : 'Geç'}</button><button class="btn" data-ileri="1">Sonraki</button></div>`); };
  const kapat = (sonra) => { removeEventListener('resize', olcu); removeEventListener('popstate', kapatG); o.remove(); if (H) H.tuval.width = H.tuval.height = 0; document.body.classList.remove('panel-acik'); g.paused = once; g.last = performance.now(); W.mhTur = 1; g.ui.save?.(); const git = typeof sonra === 'function'; if (git) sonra(); bitince?.(git); }, kapatG = () => kapat();
  o.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return; const D = b.dataset; if (!b.classList.contains('th-m')) g.sfx.play('pop');
    if (b.classList.contains('th-kapat')) return kapat(); if (b.classList.contains('th-kat')) { kat(!bitmis); olcu(); return; } if (D.z) return buyut(+D.z, undefined, undefined, true); if (D.m) return sec(MAHALLE.find((M) => M.id === D.m)); if (D.geri) { liste(); s = 1; uygula(1); return; } if (D.tur) return turBas(true); if (D.ileri) return turAdim(1); if (D.onceki) return turAdim(-1);
    if (D.bitir) { const y = T?.ilk && tur; T = null; if (y) return kapat(); liste(); s = 1; uygula(1); return; } if (D.git) { const [x, z] = g.mahalleYer(secili); return kapat(() => g.focus(x, z)); }
  });
  // ilk açılış: krallığın üstünden uçuş videosu, bitince tur başlar
  if (tur && vidAcik()) {
    const v = document.createElement('div'); v.className = 'th-vid'; v.innerHTML = `<video muted playsinline autoplay preload="auto"></video><b>Pati Kalesi</b><button class="btn ikincil">Geç</button>`; o.appendChild(v); const f = v.querySelector('video'); let bit = false; const son = () => { if (bit) return; bit = true; clearTimeout(z); v.classList.add('git'); setTimeout(() => { f.removeAttribute('src'); v.remove(); }, 450); }; let z = setTimeout(son, 5000);
    f.muted = true; f.onplaying = () => { clearTimeout(z); z = setTimeout(son, 7500); v.classList.add('var'); }; f.ontimeupdate = () => f.currentTime > 3.1 && v.classList.add('ad'); f.onended = () => setTimeout(son, 500); f.onerror = son; f.src = vidYol('krallik'); f.play().catch(son); v.querySelector('button').onclick = (ev) => { ev.stopPropagation(); son(); };
  }
  // sürükle, iki parmakla yakınlaştır, çift dokun
  const P = new Map(); let son = 0; pen.addEventListener('pointerdown', (ev) => { if (ev.target.closest('.th-zum, .th-kat')) return; P.set(ev.pointerId, [ev.clientX, ev.clientY]); if (P.size === 1) kay = 0; });
  pen.addEventListener('pointermove', (ev) => { const p = P.get(ev.pointerId); if (!p) return; const R = pen.getBoundingClientRect(), L = [...P.entries()], y = [ev.clientX, ev.clientY]; if (P.size === 1) { const dx = y[0] - p[0], dy = y[1] - p[1]; if (!kay && Math.hypot(dx, dy) < 6) return; if (!kay) { kay = 1; pen.setPointerCapture?.(ev.pointerId); } tx += dx; ty += dy; if (ic.classList.contains('odak') && Math.hypot(dx, dy) > 0 && (kay += Math.hypot(dx, dy)) > 60) odak(null); uygula(); } else { kay = 1; const q = L.find(([k]) => k !== ev.pointerId)[1], d0 = Math.hypot(p[0] - q[0], p[1] - q[1]), d1 = Math.hypot(y[0] - q[0], y[1] - q[1]); tx += (y[0] - p[0]) / 2; ty += (y[1] - p[1]) / 2; buyut(d1 / Math.max(20, d0), (y[0] + q[0]) / 2 - R.left, (y[1] + q[1]) / 2 - R.top); } P.set(ev.pointerId, y); });
  const birak = (ev) => { if (!P.delete(ev.pointerId)) return; if (!P.size) { if (!kay && !ev.target.closest('button')) { const n = performance.now(), R = pen.getBoundingClientRect(); if (n - son < 320) buyut(s > 2 ? .01 : 2.2, ev.clientX - R.left, ev.clientY - R.top, true); son = n; } setTimeout(() => { kay = 0; }, 30); } }; pen.addEventListener('pointerup', birak); pen.addEventListener('pointercancel', birak);
  pen.addEventListener('wheel', (ev) => { ev.preventDefault(); const R = pen.getBoundingClientRect(); buyut(ev.deltaY < 0 ? 1.2 : .83, ev.clientX - R.left, ev.clientY - R.top); }, { passive: false });
  addEventListener('resize', olcu); addEventListener('popstate', kapatG); try { kat(tur && W.castle < 28); } catch (x) { window.pkHata?.(x, 'harita'); kat(true); } if (tur) turBas(true); else liste(); olcu(); g.sfx.play('pop'); return { kapat };
}
