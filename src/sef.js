// Pati Kalesi — Aşçı Kedi. v203: acele değil sıra oyunu. Tarif müşterinin balonunda yazar, tezgâh seçili siparişin boş yerlerini gösterir,
// yanlış malzeme tezgâha girmez, tarif tamamlanınca yemek kendiliğinden ocağa geçer. Bir turda en çok 8 malzeme çıkar, yerleri değişmez.
//           yuva    bos → pisiyor → hazir → (sunuldu) bos | yanik → (çöpe) bos
//           müşteri geliyor → bekliyor → mutlu | kizgin → bos
// Malzemeler mutfaktan gelir (∞): ana depodan hiçbir şey düşmez, bu yüzden ürün kaybı olamaz. Ödül tur sonunda tek seferde yazılır.
import { sim, simYaz } from './simge.js?v=202';
import { RES, CUSTOMERS } from './data.js?v=202';

const rnd = (a, b) => a + Math.random() * (b - a), kis = (v, a, b) => Math.max(a, Math.min(b, v)), sec = (L) => L[Math.floor(Math.random() * L.length)];
export const SEF = { sure: 120, esik: [220, 560], yuva: 3, hazir: 16, uyar: 5, ozel: 5, malzeme: 8 };
const SIRA = ['ekmek', 'un', 'yumurta', 'sut', 'peynir', 'bal', 'balik', 'et', 'havuc', 'marul', 'misir', 'elma', 'cilek', 'cay'];
// p: puan, pisir: saniye, ozel: tarif parçalarıyla açılır
export const TARIFLER = [
  { id: 'salata', ad: 'Bahçe salatası', k: ['havuc', 'marul'], pisir: 2, p: 9, soguk: 1 }, { id: 'izgara', ad: 'Izgara balık', k: ['balik'], pisir: 4.2, p: 8 },
  { id: 'baliksalata', ad: 'Balıklı salata', k: ['balik', 'marul'], pisir: 4, p: 11 }, { id: 'havucbalik', ad: 'Havuçlu balık', k: ['balik', 'havuc'], pisir: 4.6, p: 11 },
  { id: 'corba', ad: 'Havuç çorbası', k: ['havuc', 'sut'], pisir: 4.4, p: 11 }, { id: 'peynirsalata', ad: 'Peynirli salata', k: ['marul', 'peynir'], pisir: 2, p: 10, soguk: 1 },
  { id: 'omlet', ad: 'Omlet', k: ['yumurta', 'peynir'], pisir: 3.6, p: 12 }, { id: 'peynirekmek', ad: 'Peynirli ekmek', k: ['ekmek', 'peynir'], pisir: 3.8, p: 12 },
  { id: 'balikekmek', ad: 'Balık ekmek', k: ['ekmek', 'balik', 'marul'], pisir: 4.6, p: 17 }, { id: 'durum', ad: 'Etli dürüm', k: ['ekmek', 'et', 'marul'], pisir: 5, p: 18 },
  { id: 'krep', ad: 'Ballı krep', k: ['un', 'yumurta', 'bal'], pisir: 4.4, p: 18 }, { id: 'kahvalti', ad: 'Köy kahvaltısı', k: ['ekmek', 'yumurta', 'cay'], pisir: 3.6, p: 18 },
  { id: 'misir', ad: 'Etli mısır', k: ['et', 'misir'], pisir: 5.2, p: 14 }, { id: 'turta', ad: 'Elmalı turta', k: ['un', 'elma', 'yumurta'], pisir: 5.4, p: 20 },
  { id: 'cilekkek', ad: 'Çilekli kek', k: ['un', 'yumurta', 'sut', 'cilek'], pisir: 5.6, p: 25 },
  { id: 'guvec', ad: 'Saray güveci', k: ['et', 'havuc', 'marul'], pisir: 5.4, p: 26, ozel: 1 }, { id: 'altincorba', ad: 'Altın balık çorbası', k: ['balik', 'sut', 'havuc'], pisir: 5, p: 25, ozel: 1 }, { id: 'padisah', ad: 'Padişah tatlısı', k: ['un', 'bal', 'elma'], pisir: 5, p: 28, ozel: 1 },
];
export const sefKilit = (e, k) => { const x = e.kilit(k); return x?.kale ? x.kale : 0; };
export const sefTarifler = (e) => { const ac = e.w.sef?.ozel || []; return TARIFLER.filter((t) => t.k.every((k) => !sefKilit(e, k)) && (!t.ozel || ac.includes(t.id))); };
// turun menüsü: en çok 8 malzemeyle yapılabilen 7 yemek; en az ikisi iki malzemeli olur
export const sefMenu = (TR, R = Math.random) => {
  const L = TR.map((t) => [R() - (t.ozel ? .3 : 0), t]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), kolay = L.filter((t) => t.k.length <= 2).slice(0, 2), K = new Set(), M = [];
  for (const t of [...kolay, ...L]) { if (M.includes(t) || M.length >= 7) continue; const ek = t.k.filter((k) => !K.has(k)); if (K.size + ek.length > SEF.malzeme) continue; ek.forEach((k) => K.add(k)); M.push(t); }
  return { M, K: SIRA.filter((k) => K.has(k)) };
};
// müşterinin sabrı ve geliş aralığı: tur ilerledikçe biraz kısalır ama acele ettirmez
export const sefSabir = (T, t) => 54 - 12 * kis(T / SEF.sure, 0, 1) + t.k.length * 3 + (T < 12 ? 12 : 0);
export const sefAra = (T) => 5 - 1.6 * kis(T / SEF.sure, 0, 1);
export const sefYildiz = (p) => (p >= SEF.esik[1] ? 3 : p >= SEF.esik[0] ? 2 : p > 0 ? 1 : 0);

// ödül: Economy'ye karışır. tur kimliği sayesinde aynı tur iki kez ödül yazamaz
export const SefEko = {
  sefOdul({ tur, puan, sunulan = 0, combo = 0 }, now = Date.now()) {
    const S = (this.w.sef ??= { son: 0, rekor: 0, parca: 0, ozel: [], tur: 0 }); if (!tur || tur <= S.son) return null; S.son = tur; S.tur++;
    const c = Math.max(1, this.w.castle), y = sefYildiz(puan), od = { konserve: Math.round(Math.min(900, puan) * .55 * c) }; if (y >= 1) od.h5 = y; if (y >= 2) od.parca = 2; if (y >= 3) { od.anahtar = 1; od.kristal = 3; }
    let tarif = 0, acildi = null, sofra = false; if (y >= 3 || (y === 2 && Math.random() < .4)) { tarif = 1; }
    const kalan = TARIFLER.filter((t) => t.ozel && !S.ozel.includes(t.id)); if (tarif && kalan.length) { S.parca++; if (S.parca >= SEF.ozel) { S.parca = 0; acildi = (kalan.find((t) => t.k.every((k) => !sefKilit(this, k))) || kalan[0]); S.ozel.push(acildi.id); } } else tarif = 0;
    if (y >= 3 && Math.random() < .15 && !this.kilit('sofra')?.kale) { od.sofra = 1; sofra = true; }
    S.rekor = Math.max(S.rekor, puan); (this.w.mini ??= {}).yemek = now; const st = this.w.stats; st.mini = (st.mini || 0) + 1; st.sef = (st.sef || 0) + sunulan; this.gainXp(10 + y * 15);
    return { got: this.give(od), y, tarif, acildi, parca: S.parca, sofra, combo };
  },
};

// tabaktaki yemek (img/mo/f-<id>)
const tabak = (t, k = '') => `<img class="sf-yemek ${k}" src="img/mo/f-${t.id}.webp" alt="${t.ad}" draggable="false">`;

export function sefBaslat({ ov, game, sfx, dongu, bitti }) {
  const e = game.eco, tur = Date.now(), { M: TR, K: MALZ } = sefMenu(sefTarifler(e));
  let T = 0, kalan = SEF.sure, puan = 0, combo = 0, enCombo = 0, sunulan = 0, yanan = 0, kizan = 0, gelis = .2, bit = false, n = 0; const M = [null, null, null], Y = Array.from({ length: SEF.yuva }, () => ({ hal: 'bos', t: 0 })), tz = [];
  ov.innerHTML = `<div class="sf"><div class="sf-hud"><button data-s="cik" aria-label="Oyunu bitir"><img src="img/mo/i-carpi.webp" alt=""></button><div class="sf-sure"><i></i><b></b></div><div class="sf-yildiz"><i></i><u style="left:${SEF.esik[0] / SEF.esik[1] * 86}%"></u><u style="left:86%"></u><b>0</b></div><span class="sf-combo">×1</span></div>
    <div class="sf-sahne"><div class="sf-duvar"></div><div class="sf-mus">${M.map((_, i) => `<div class="sf-m" data-m="${i}"></div>`).join('')}</div><div class="sf-banko"></div>
      <div class="sf-ocaklar">${Y.map((_, i) => `<button class="sf-o" data-o="${i}"><span class="sf-tava"></span><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35"/><circle class="d" cx="40" cy="40" r="35" pathLength="100"/></svg><b></b></button>`).join('')}</div>
      <div class="sf-tezgah"><div class="sf-tahta" aria-live="polite"></div></div></div>
    <div class="sf-alt"><div class="sf-tepsi">${MALZ.map((k) => `<button data-k="${k}"><img src="${RES[k].img}" alt=""><b>${k === 'ekmek' ? 'Ekmek' : RES[k].ad}</b></button>`).join('')}</div></div><div class="sf-fx"></div><div class="sf-msj"></div></div>`;
  const q = (s) => ov.querySelector(s), kok = q('.sf'), fx = q('.sf-fx'), ms = q('.sf-msj'); let mT = 0;
  const mesaj = (s, k = '') => { simYaz(ms, s); ms.className = 'sf-msj var ' + k; mT = 1.4; };
  const yaz = (el, h) => { if (el && el._h !== h) { el._h = h; el.innerHTML = sim(h); } };
  const uc = (el, s, k = '') => { const r = el.getBoundingClientRect(), d = document.createElement('span'); d.className = 'sf-uc ' + k; d.textContent = s; d.style.left = r.left + r.width / 2 + 'px'; d.style.top = r.top + r.height * .3 + 'px'; fx.appendChild(d); setTimeout(() => d.remove(), 1000); };
  const carpan = () => 1 + Math.min(8, Math.max(0, combo - 1)) * .25;
  // ---------- tezgâh: hep bir siparişin tarifi durur; müşteriye dokununca o sipariş gelir
  let sec1 = null; const yapilan = (m) => Y.filter((y) => y.t0 === m.t && (y.hal === 'pisiyor' || y.hal === 'hazir')).length, bekler = () => M.filter((m) => m?.hal === 'bekliyor' || m?.hal === 'geliyor');
  // ocakta yemeği olmayan siparişler, sabrı en az kalan önce
  const acikSip = () => { const L = bekler().sort((a, b) => a.s - b.s), say = new Map(); return L.filter((m) => { const k = (say.get(m.t) || 0) + 1; say.set(m.t, k); return k > yapilan(m); }); };
  const hedefSec = (m) => { sec1 = m || null; for (let i = tz.length - 1; i >= 0; i--) if (!sec1 || !sec1.t.k.includes(tz[i])) tz.splice(i, 1); tahtaCiz(); };
  const isaret = () => { const L = acikSip(); if (!sec1 || !L.includes(sec1)) hedefSec(L[0]); ov.querySelectorAll('.sf-tepsi [data-k]').forEach((b) => { const k = b.dataset.k, al = tz.includes(k); b.classList.toggle('oner', !!sec1 && sec1.t.k.includes(k) && !al); b.classList.toggle('var', al); }); tahtaCiz(); };
  const tahtaCiz = () => { const t = sec1?.t, tam = t && tz.length === t.k.length, el = q('.sf-tahta'); el.className = `sf-tahta ${!t ? 'bos' : tam ? 'uygun' : ''}`;
    yaz(el, !t ? `<small>${bekler().length ? 'Yemekler ocakta, hazır olunca dokun' : 'Müşteri geliyor…'}</small>` : `${tabak(t, 'tahtada')}<div><b>${t.ad}</b>${tam ? '<small>Ocak boşalınca kendiliğinden geçer</small>' : ''}</div><span class="sf-tz">${t.k.map((k) => `<i class="${tz.includes(k) ? 'var' : ''}"><img src="${RES[k].img}" alt="${RES[k].ad}"></i>`).join('')}</span>`); };
  const pisir = () => { const t = sec1?.t; if (!t || tz.length < t.k.length) return false; const i = Y.findIndex((y) => y.hal === 'bos'); if (i < 0) { tahtaCiz(); return false; } Object.assign(Y[i], { hal: 'pisiyor', t: 0, t0: t }); tz.length = 0; sec1 = null; sfx.play('hit', .1); isaret(); return true; };
  const ekle = (k) => { const i = tz.indexOf(k); if (i >= 0) { tz.splice(i, 1); sfx.play('pop', .1); return isaret(); }
    if (!sec1?.t.k.includes(k)) { const m = !tz.length && acikSip().find((x) => x.t.k.includes(k)); if (!m) { mesaj(sec1 ? `${sec1.t.ad} için gerekmiyor` : 'Şimdi bekleyen sipariş yok'); sfx.play('drop'); return; } hedefSec(m); }
    tz.push(k); sfx.play('pop', .1); navigator.vibrate?.(8); isaret(); if (tz.length === sec1.t.k.length) { if (!pisir()) mesaj('Ocaklar dolu, biri boşalınca geçer'); } };
  // ---------- servis
  const uygunMus = (t) => M.filter((m) => m?.hal === 'bekliyor' && m.t === t).sort((a, b) => a.s / a.max - b.s / b.max)[0];
  const servis = (y, hedef) => { const m = hedef || uygunMus(y.t0); if (!m || m.t !== y.t0) { mesaj(hedef ? `${hedef.c.ad} bunu istemedi` : 'Bunu isteyen birazdan gelir', 'kotu'); sfx.play('drop'); return false; }
    combo++; enCombo = Math.max(enCombo, combo); sunulan++; const p = Math.round(m.t.p * (.7 + .5 * m.s / m.max) * carpan()); puan += p; m.hal = 'mutlu'; m.z = .75; m.kp = p; y.hal = 'bos'; y.t0 = null; const el = q(`.sf-m[data-m="${M.indexOf(m)}"]`); uc(el, `+${p}`, combo >= 3 ? 'buyuk' : ''); sfx.play(combo >= 3 ? 'levelup' : 'coin', .1); if (combo === 3 || combo === 6 || combo === 9) mesaj(`🔥 ${combo} seri! Puan ×${carpan().toFixed(2).replace(/0$/, '').replace('.', ',')}`, 'iyi'); gelis = Math.min(gelis, 1.6); if (!pisir()) isaret(); return true; };
  const yuvaDokun = (i) => { const y = Y[i], el = q(`[data-o="${i}"]`); if (y.hal === 'hazir') servis(y); else if (y.hal === 'yanik') { y.hal = 'bos'; y.t0 = null; sfx.play('drop'); if (!pisir()) isaret(); } else if (y.hal === 'bos') mesaj('Malzemeleri seç, yemek buraya kendisi gelir'); else mesaj('Daha pişiyor'); };
  // ---------- dokunma ve sürükleme (hazır yemeği müşteriye sürükle ya da tek dokun)
  let sur = null; const birak = () => { sur?.g?.remove(); sur = null; ov.querySelectorAll('.sf-m.hedef').forEach((x) => x.classList.remove('hedef')); };
  kok.addEventListener('pointerdown', (ev) => { if (bit) return; const o = ev.target.closest('[data-o]'); if (o) { ev.preventDefault(); sur = { i: +o.dataset.o, x: ev.clientX, y: ev.clientY, id: ev.pointerId }; } });
  kok.addEventListener('pointermove', (ev) => { if (!sur || ev.pointerId !== sur.id) return; const y = Y[sur.i]; if (!sur.g && y.hal === 'hazir' && Math.hypot(ev.clientX - sur.x, ev.clientY - sur.y) > 14) { sur.g = document.createElement('div'); sur.g.className = 'sf-surukle'; sur.g.innerHTML = tabak(y.t0); fx.appendChild(sur.g); } if (sur.g) { sur.g.style.left = ev.clientX + 'px'; sur.g.style.top = ev.clientY - 30 + 'px'; const h = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.sf-m'); ov.querySelectorAll('.sf-m').forEach((x) => x.classList.toggle('hedef', x === h)); } });
  kok.addEventListener('pointerup', (ev) => { if (!sur || ev.pointerId !== sur.id) return; const S = sur, h = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.sf-m'), g = !!S.g; birak(); if (!g) yuvaDokun(S.i); else if (h && Y[S.i].hal === 'hazir') { const m = M[+h.dataset.m]; if (m?.hal === 'bekliyor') servis(Y[S.i], m); } });
  kok.addEventListener('pointercancel', birak);
  kok.addEventListener('click', (ev) => { if (bit) return; const mu = ev.target.closest('.sf-m'), mm = mu && M[+mu.dataset.m]; if (mm?.hal === 'bekliyor') { const hz = Y.find((y) => y.hal === 'hazir' && y.t0 === mm.t); if (hz) { servis(hz, mm); return; } if (!acikSip().includes(mm)) { mesaj('Onun yemeği ocakta'); return; } sfx.play('pop'); hedefSec(mm); isaret(); return; }
    const b = ev.target.closest('button'); if (!b) return; if (b.dataset.s === 'cik') return son(); if (b.dataset.k) ekle(b.dataset.k); });
  // ---------- müşteri
  const yeni = (i) => { const zor = kis(T / SEF.sure, 0, 1), L = TR.filter((t) => t.k.length <= (T < 25 ? 2 : zor < .6 ? 3 : 4)), var2 = bekler().map((m) => m.t), sahipsiz = Y.find((y) => y.t0 && y.hal !== 'yanik' && !var2.includes(y.t0))?.t0, hz = L.filter((t) => !var2.includes(t)), t = sahipsiz || sec(hz.length ? hz : L.length ? L : TR), bos = CUSTOMERS.filter((c) => !M.some((m) => m?.c === c)), mx = sefSabir(T, t); M[i] = { hal: 'geliyor', z: .35, c: sec(bos.length ? bos : CUSTOMERS), t, s: mx, max: mx, n: ++n }; };
  const musCiz = (i) => { const m = M[i], el = q(`.sf-m[data-m="${i}"]`); el.classList.toggle('dolu', !!m); el.classList.toggle('secili', !!m && m === sec1); el.dataset.hal = m?.hal || 'bos'; if (!m) { yaz(el, ''); return; }
    yaz(el, `<div class="sf-balon">${tabak(m.t, 'mini')}<b>${m.t.ad}</b><span class="sf-tarif">${m.t.k.map((k) => `<img src="${RES[k].img}" alt="${RES[k].ad}">`).join('')}</span></div><img class="sf-yuz" src="${m.c.img}" alt="${m.c.ad}"><div class="sf-sabir"><i></i></div><span class="sf-duygu"></span>`);
    const k = kis(m.s / m.max, 0, 1), s = el.querySelector('.sf-sabir i'); s.style.width = k * 100 + '%'; s.style.background = k > .55 ? '#4fb53a' : k > .27 ? '#f2b52e' : '#e0301e'; el.classList.toggle('az', m.hal === 'bekliyor' && k < .27); yaz(el.querySelector('.sf-duygu'), m.hal === 'mutlu' ? '😻' : m.hal === 'kizgin' ? '😾' : ''); };
  const yuvaCiz = (i) => { const y = Y[i], el = q(`[data-o="${i}"]`); if (el.dataset.hal !== y.hal) { el.dataset.hal = y.hal; el.classList.toggle('soguk', !!y.t0?.soguk); el.setAttribute('aria-label', { bos: 'Boş ocak', pisiyor: 'Pişiyor', hazir: 'Hazır, sun', yanik: 'Yandı, at' }[y.hal]); }
    yaz(el.querySelector('.sf-tava'), y.hal === 'bos' ? '' : (y.hal === 'yanik' ? '<img class="sf-yemek tavada" src="img/mo/yanik.webp" alt="Yanmış">' : tabak(y.t0, 'tavada')) + (y.hal === 'yanik' ? '<span class="sf-duman"><i></i><i></i><i></i></span>' : y.hal === 'hazir' ? '<span class="sf-parilti">✨</span>' : y.t0.soguk ? '' : '<span class="sf-buhar"><i></i><i></i></span>')); yaz(el.querySelector('b'), { bos: 'Boş', pisiyor: y.t0?.soguk ? 'Hazırlanıyor' : 'Pişiyor', hazir: 'HAZIR! Dokun', yanik: 'YANDI · At' }[y.hal]);
    const az = y.hal === 'hazir' && !y.t0.soguk && y.t > SEF.hazir - SEF.uyar; el.classList.toggle('uyar', az); const k = y.hal === 'pisiyor' ? y.t / y.t0.pisir : y.hal === 'hazir' ? 1 - y.t / SEF.hazir : y.hal === 'yanik' ? 1 : 0; el.querySelector('.d').style.strokeDashoffset = 100 - kis(k, 0, 1) * 100; };
  // ---------- tur sonu (tek kez)
  const son = () => { if (bit) return; bit = true; birak(); bitti({ tur, puan, sunulan, combo: enCombo, yanan, kizan }); };
  const D = window.__sef = { M, Y, tz, MALZ, get hedef() { return sec1; }, get puan() { return puan; }, get kalan() { return kalan; }, TR }; void D;
  isaret();
  dongu((dt) => { if (bit) return; T += dt; kalan -= dt; if (mT > 0 && (mT -= dt) <= 0) ms.className = 'sf-msj';
    gelis -= dt; const aktif = M.filter(Boolean).length; if (gelis <= 0 && kalan > 6) { const b = M.findIndex((m) => !m); if (b >= 0 && aktif < (T < 30 ? 2 : 3)) { yeni(b); isaret(); } gelis = sefAra(T) * rnd(.85, 1.15); }
    M.forEach((m, i) => { if (!m) return; if (m.hal === 'geliyor') { if ((m.z -= dt) <= 0) m.hal = 'bekliyor'; } else if (m.hal === 'bekliyor') { m.s -= dt; if (m.s <= 0) { m.hal = 'kizgin'; m.z = .8; kizan++; if (combo >= 2) mesaj('Bir müşteri gitti, seri yarıya indi', 'kotu'); combo = Math.floor(combo / 2); sfx.play('lose', .15); isaret(); } } else if ((m.z -= dt) <= 0) M[i] = null; });
    Y.forEach((y, i) => { if (y.hal === 'bos' || y.hal === 'yanik') return; y.t += dt; if (y.hal === 'pisiyor' && y.t >= y.t0.pisir) { y.hal = 'hazir'; y.t = 0; sfx.play('coin', .15); } else if (y.hal === 'hazir' && y.t >= SEF.hazir) { if (y.t0.soguk) y.t = SEF.hazir - .01; else { y.hal = 'yanik'; y.t = 0; yanan++; sfx.play('lose', .2); isaret(); uc(q(`[data-o="${i}"]`), 'Yandı!', 'kotu'); } } });
    M.forEach((_, i) => musCiz(i)); Y.forEach((_, i) => yuvaCiz(i));
    q('.sf-sure i').style.width = kis(kalan / SEF.sure * 100, 0, 100) + '%'; yaz(q('.sf-sure b'), `${Math.max(0, Math.ceil(kalan))} sn`); q('.sf-sure').classList.toggle('az', kalan < 12); q('.sf-yildiz i').style.width = Math.min(100, puan / SEF.esik[1] * 86) + '%'; yaz(q('.sf-yildiz b'), String(puan)); ov.querySelectorAll('.sf-yildiz u').forEach((u, i) => u.classList.toggle('al', puan >= SEF.esik[i])); const cc = '×' + String(carpan()).replace('.', ','); yaz(q('.sf-combo'), cc); q('.sf-combo').classList.toggle('ates', combo >= 3);
    if (kalan <= 0) son(); });
}
