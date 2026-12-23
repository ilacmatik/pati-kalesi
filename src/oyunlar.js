// Pati Kalesi — v143 mini oyunlar: gölde sandalla balık tutma, yumak eşleştirme, aşçı kedi. Hepsi tek ekran, tek parmak.
import { sim } from './simge.js?v=147';
import { SEF, sefBaslat, sefYildiz } from './sef.js?v=147';
import { res, onYukle, yildizlar, kapla } from './moResim.js?v=147';
import { YUMAK_ESIK, yumakBaslat } from './yumakOyun.js?v=147';

const rnd = (a, b) => a + Math.random() * (b - a), sec = (L) => L[Math.floor(Math.random() * L.length)], kis = (v, a, b) => Math.max(a, Math.min(b, v));
export const OYUNLAR = {
  balik: { ad: 'Balık tutma', ikon: '🎣', sure: 135, yazi: 'Oltayı at, balık vurunca dokun, çektiği yönün tersine asıl.', esik: [12, 26] },
  yumak: { ad: 'Yumak eşleştirme', ikon: '🧶', sure: 90, yazi: 'Yan yana aynı renk yumakları patlat, aşama aşama hedefleri tamamla.', esik: YUMAK_ESIK },
  yemek: { ad: 'Aşçı kedi', ikon: '👩‍🍳', sure: SEF.sure, yazi: 'Tezgâhta birleştir, ocakta pişir, yanmadan sun. Seri yaptıkça puan katlanır.', esik: SEF.esik },
};
export const BALIK = [ // kac: çekiş gücü, uzak: en az atış uzaklığı, kg: en küçük ve en büyük
  { ad: 'Hamsi', r: 'hamsi', p: 1, renk: '#8fb7d6', kac: .75, boy: .7, pay: 30, uzak: 0, kg: [.02, .09] }, { ad: 'Sazan', r: 'sazan', p: 2, renk: '#c99a4a', kac: .95, boy: 1, pay: 26, uzak: 0, kg: [.6, 6] },
  { ad: 'Alabalık', r: 'alabalik', p: 2, renk: '#d58a86', kac: 1, boy: .95, pay: 18, uzak: .2, kg: [.3, 3] }, { ad: 'Levrek', r: 'levrek', p: 3, renk: '#7f9a8a', kac: 1.1, boy: 1.1, pay: 18, uzak: .3, kg: [.5, 5] },
  { ad: 'Yılan balığı', r: 'yilan', p: 3, renk: '#4f6a5e', kac: 1.2, boy: 1.15, pay: 10, uzak: .4, kg: [.4, 3.5] }, { ad: 'Turna', r: 'turna', p: 4, renk: '#5f8f5a', kac: 1.3, boy: 1.4, pay: 11, uzak: .5, kg: [1, 11] },
  { ad: 'Yayın', r: 'yayin', p: 5, renk: '#6b6472', kac: 1.45, boy: 1.7, pay: 6, uzak: .65, kg: [5, 60], olta: 2 }, { ad: 'Altın balık', r: 'altin', p: 6, renk: '#ffb52a', kac: 1.25, boy: .9, pay: 5, uzak: .6, kg: [.1, 1.2], ek: { kristal: 2 } },
  { ad: 'Ay balığı', r: 'ay', p: 8, renk: '#b9d4ff', kac: 1.5, boy: 1.5, pay: 3, uzak: .8, kg: [8, 90], olta: 4, ek: { kristal: 3 } }, { ad: 'Batık sandık', r: 'sandik', p: 5, renk: '#8a5a2a', kac: 1.0, boy: 1.2, pay: 4, uzak: .75, ek: { parca: 1 }, sandik: 1 },
  { ad: 'Eski çizme', r: 'cizme', p: 0, renk: '#6a5a4a', kac: .5, boy: .9, pay: 6, uzak: 0, cizme: 1 },
];
export const OLTA = ['Söğüt dalı', 'Kamış olta', 'Usta oltası', 'Demir makara', 'Gümüş olta', 'Kral oltası'];
export const oltaUcret = (l) => ({ konserve: Math.round(300 * Math.pow(2.6, l)), odun: Math.round(80 * Math.pow(2, l)), ...(l >= 2 ? { demir: 20 * (l - 1) } : {}), ...(l >= 4 ? { kristal: 8 } : {}) });
const kgYaz = (k) => (k < 1 ? Math.round(k * 1000) + ' g' : k.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' kg');
export function miniOyunAc(id, { game, sfx, ui, bitti }) {
  const D = OYUNLAR[id]; if (!D) return; game.paused = true; game.mini = true;
  const ov = document.createElement('div'); ov.className = 'mo mo-zemin-' + id; document.body.appendChild(ov); let calis = false, raf = 0, bitirildi = false;
  const temizle = () => { cancelAnimationFrame(raf); removeEventListener('resize', olcu); ov.remove(); game.paused = false; game.mini = false; game.last = performance.now(); };
  let olcu = () => {};
  onYukle({ balik: ['gol', 'kral0', 'kral1', 'kral2', 'samandira', 'patlama', ...BALIK.map((b) => b.r)], yumak: ['oda', 'cerceve', 'y0', 'y1', 'y2', 'y3', 'y4', 'dugum', 'bomba', 'patlama', 'yavru0', 'yavru1', 'yavru2'], yemek: ['mutfak', 'tava', 'tavaates', 'tahta', 'cop', 'yanik'] }[id]);
  ov.innerHTML = `<div class="mo-gir kapakli"><img class="mo-kapak" src="img/mo/kapak-${id}.webp" alt=""><b>${D.ad}</b><p>${D.yazi}</p><div class="mo-ders">${{ balik: '<i>1</i><small>Düğmeyi basılı tut, bırak: uzağa atarsan nadir balık gelir.</small><i>2</i><small>Şamandıra batınca hemen dokun.</small><i>3</i><small>Balık sağa çekerse ekranın soluna, sola çekerse sağına bas. İp kızarırsa bırak.</small>', yumak: '<i>1</i><small>Yan yana en az 3 aynı yumağa dokun, patlasın. Grup büyüdükçe puan artar.</small><i>2</i><small>Üstteki hedefi bitir: sıradaki aşama gelir, +14 saniye kazanırsın.</small><i>3</i><small>6 ve üstü grup bomba bırakır: dokun, çevresini temizler.</small><i>4</i><small>Düğümlü yumak, yanındaki grup patlayınca çözülür.</small>', yemek: '<i>1</i><small>Balondaki yemeğin malzemelerini tepsiden seç, tezgâhta birleşsin.</small><i>2</i><small>Tezgâha dokun: ocağa gider. Halka dolunca hazırdır, bekletirsen <b>yanar</b>.</small><i>3</i><small>Hazır yemeğe dokun ya da müşteriye sürükle. Üst üste servis puanı katlar.</small><i>4</i><small>Malzemeler mutfaktan gelir, deponu eksiltmez.</small>' }[id]}</div><small>Süre: ${Math.floor(D.sure / 60) ? `${Math.floor(D.sure / 60)} dk ` : ''}${D.sure % 60 ? `${D.sure % 60} sn` : ''}</small><button class="btn buyuk" data-m="basla">Başla</button><button class="btn ikincil" data-m="cik">Vazgeç</button></div>`;
  ov.querySelector('[data-m=cik]').onclick = temizle;
  // balık oyunu: olta ve defter giriş ekranında
  if (id === 'balik' && game.panels?.balikOlta) {
    const PN = game.panels, kut = document.createElement('div'); kut.className = 'bo'; ov.querySelector('.mo-ders').after(kut);
    const ciz = () => { kut.innerHTML = `<div class="bo-olta">${PN.balikOlta()}</div><button class="bo-def" data-m="defter"><img src="img/mn/kilavuz.webp" alt=""><b>Balık defteri</b><small>${PN.balikSay()} tür</small><em>›</em></button>`;
      const o = kut.querySelector('[data-m=olta]'); if (o) o.onclick = () => { if (PN.oltaYap()) ciz(); };
      kut.querySelector('[data-m=defter]').onclick = () => { sfx.play('pop'); const d = document.createElement('div'); d.className = 'mo-gir bd'; d.innerHTML = `<b>Balık defteri <small>${PN.balikSay()}</small></b><p>Her yeni tür 2 kristal kazandırır.</p>${PN.balikDefter()}<button class="btn">Geri dön</button>`; ov.appendChild(d); d.querySelector('.btn').onclick = () => d.remove(); }; };
    ciz();
  }
  const bitir = (puan, ek = {}, liste = '') => { if (bitirildi) return; bitirildi = true; calis = false; cancelAnimationFrame(raf); sfx.play('win'); const got = bitti(id, puan, ek), yz = D.esik.filter((e) => puan >= e).length + 1;
    ov.innerHTML = `<div class="mo-gir"><span class="mo-yz">${yildizlar(yz)}</span><b>${['Güzel deneme!', 'Harika!', 'Usta işi!'][yz - 1]}</b><p>Puan: <b>${puan}</b></p>${liste ? `<small>${liste}</small>` : ''}<div class="mo-odul">${sim(got)}</div>${yz < 3 ? `<small>${D.esik[yz - 1]} puanda ödül büyür.</small>` : ''}<button class="btn buyuk" data-m="tamam">Topla</button></div>`;
    ov.querySelector('[data-m=tamam]').onclick = () => { temizle(); game.hud(true); ui.save?.(); }; };
  ov.querySelector('[data-m=basla]').onclick = () => { sfx.play('pop'); calis = true; ({ balik, yumak, yemek })[id](); };
  // ortak: tuval ve üst bilgi
  const kur = (alt = '') => { ov.innerHTML = `<canvas></canvas><div class="mo-ust"><button data-m="son" aria-label="Oyunu bitir"><img src="img/mo/i-carpi.webp" alt=""></button><div class="mo-sure"><i></i><b></b></div><span class="mo-puan"><img src="img/mo/i-yildiz.webp" alt=""><u>0</u></span></div>${alt}`; ov.querySelector('[data-m=son]').onclick = () => { ov._son?.(); };
    const c = ov.querySelector('canvas'), x = c.getContext('2d'), E = { c, x, W: 0, H: 0 }; olcu = () => { const r = Math.min(2, devicePixelRatio || 1); E.W = innerWidth; E.H = innerHeight; c.width = E.W * r; c.height = E.H * r; x.setTransform(r, 0, 0, r, 0, 0); }; olcu(); addEventListener('resize', olcu); return E; };
  const ust = (kalan, puan) => { const b = ov.querySelector('.mo-sure b'); if (!b) return; const t = Math.ceil(kalan), y = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; if (b.textContent !== y) b.textContent = y; ov.querySelector('.mo-sure i').style.width = kis(kalan / D.sure * 100, 0, 100) + '%'; ov.querySelector('.mo-sure').classList.toggle('az', kalan < 15); const p = ov.querySelector('.mo-puan u'), s = String(puan); if (p.textContent !== s) p.textContent = s; };
  const dongu = (f) => { let son = performance.now(); const t = (n) => { if (!calis) return; const dt = Math.min(.05, (n - son) / 1000); son = n; if (!document.hidden) f(dt); if (calis) raf = requestAnimationFrame(t); }; raf = requestAnimationFrame(t); };

  // ==================================================== aşçı kedi (sef.js)
  function yemek() {
    sefBaslat({ ov, game, sfx, dongu, bitti: (S) => { if (bitirildi) return; bitirildi = true; calis = false; cancelAnimationFrame(raf); const r = bitti(id, S.puan, S), y = sefYildiz(S.puan); sfx.play(y >= 2 ? 'win' : 'coin');
      ov.innerHTML = `<div class="mo-gir sf-son"><span class="mo-yz">${yildizlar(y)}</span><b>${['Mutfak seni bekliyor', 'Eline sağlık!', 'Harika şef!', 'Saray şefi!'][y]}</b><div class="sf-ozet"><div><b>${S.puan}</b><small>puan</small></div><div><b>${S.sunulan}</b><small>servis</small></div><div><b>${S.combo}</b><small>en uzun seri</small></div><div><b>${S.yanan}</b><small>yanan</small></div></div><div class="mo-odul">${r}</div>${y < 3 ? `<small>${SEF.esik[y < 2 ? 0 : 1]} puanda ${y < 2 ? 2 : 3} yıldız.</small>` : ''}<button class="btn buyuk" data-m="tamam">Topla</button></div>`;
      ov.querySelector('[data-m=tamam]').onclick = () => { temizle(); game.hud(true); ui.save?.(); }; } });
  }
  // ==================================================== balık
  function balik() {
    const E = kur('<div class="mo-mesaj"></div><button class="mo-at">' + sim('🎣 Basılı tut, at') + '</button>'), { x } = E, at = ov.querySelector('.mo-at'), ms = ov.querySelector('.mo-mesaj');
    let kalan = D.sure, puan = 0, t = 0, hal = 'bos', guc = 0, uz = 0, bekle = 0, F = null, yon = 1, yonT = 0, ip = .3, yol = 0, bas = 0, sonra = 0, ek = {}; const tut = {}, dal = [], parca = [];
    const BD = (game.eco.w.balik ??= { d: {}, olta: 0 }), lv = BD.olta || 0, ipK = 1 - .07 * lv, hizK = 1 + .08 * lv; let kg = 0, yeniTur = 0;
    const mesaj = (s, k = '') => { ms.textContent = s; ms.className = 'mo-mesaj ' + k; };
    const golge = Array.from({ length: 7 }, () => ({ x: Math.random(), y: rnd(.42, .74), v: rnd(.02, .05) * sec([1, -1]), b: rnd(.6, 1.4) }));
    ov._son = () => bitir(puan, ek, Object.entries(tut).map(([a, n]) => `${n} ${a}`).join(' · '));
    const basla = (e) => { e.preventDefault(); if (hal === 'bos') { hal = 'guc'; guc = 0; t = 0; at.setPointerCapture?.(e.pointerId); } }, birak = () => { if (hal !== 'guc') return; uz = Math.max(.12, guc); hal = 'ucus'; t = 0; sfx.play('throw'); at.classList.add('gizli'); mesaj(''); };
    at.addEventListener('pointerdown', basla); at.addEventListener('pointerup', birak); at.addEventListener('pointercancel', birak); ov.addEventListener('contextmenu', (e) => e.preventDefault());
    E.c.onpointerdown = (e) => { if (hal === 'vur') { hal = 'cek'; ip = .35; yol = .15; yonT = 0; sfx.play('hit'); mesaj(''); } else if (hal === 'bekle') { mesaj('Erken çektin, balık ürktü', 'kotu'); sifirla(); } else if (hal === 'cek') bas = e.clientX < E.W / 2 ? -1 : 1; };
    E.c.onpointermove = (e) => { if (bas) bas = e.clientX < E.W / 2 ? -1 : 1; }; E.c.onpointerup = E.c.onpointercancel = () => { bas = 0; };
    const sifirla = () => { hal = 'ara'; sonra = 1.1; F = null; bas = 0; };
    const baligiSec = () => { const L = BALIK.filter((b) => uz + lv * .03 >= b.uzak && lv >= (b.olta || 0)), pay = (b) => b.pay * (1 + uz * b.p * .12) * (b.p >= 4 ? 1 + lv * .1 : 1), top = L.reduce((a, b) => a + pay(b), 0); let r = Math.random() * top; for (const b of L) { r -= pay(b); if (r <= 0) return b; } return L[0]; };
    // tekne solda; olta ucu resimdeki yerinden gelir
    const TK = { kral0: { b: .960, u: [.988, .012] }, kral1: { b: .862, u: [.992, .040] }, kral2: { b: .995, u: [.985, .02] } }, UFUK = .38;
    const poz = () => (hal === 'cek' ? 'kral1' : hal === 'ara' && F ? 'kral2' : 'kral0');
    const yer = () => { const W = E.W, H = E.H, by = H * .845, bw = Math.min(W * .6, H * .34, 290), P = poz(), i = res(P), dw = bw / TK[P].b, dh = i ? dw * i.naturalHeight / i.naturalWidth : bw, x0 = W * .02, y0 = by - dh, ucX = x0 + dw * TK[P].u[0], ucY = y0 + dh * TK[P].u[1];
      let sx = W * (.70 + (uz - .5) * .24), sy = H * (.65 - uz * .21); if (hal === 'cek') { sx = Math.min(W * .88, sx + yon * Math.sin(Math.min(1, (yonT0 - yonT) * 2) * 1.57) * W * .17); sy = sy + (H * .72 - sy) * yol; } return { W, H, by, ucX, ucY, sx, sy, x0, y0, dw, dh, i }; };
    let yonT0 = 1;
    dongu((dt) => {
      t += dt; kalan -= dt; ust(kalan, puan); if (kalan <= 0 && hal !== 'cek') return ov._son(); if (kalan < -12) return ov._son();
      if (hal === 'guc') guc = .5 - .5 * Math.cos(Math.min(t * 2.2, 999)) ; else if (hal === 'ucus' && t > .6) { hal = 'bekle'; bekle = rnd(1.2, 3.4); t = 0; dal.push({ t: 0 }); sfx.play('drop'); mesaj('Bekle…'); }
      else if (hal === 'bekle' && t > bekle) { hal = 'vur'; t = 0; F = baligiSec(); mesaj('VURDU! Dokun!', 'iyi'); sfx.play('pop'); navigator.vibrate?.(60); } else if (hal === 'vur' && t > 1.3) { mesaj('Kaçtı!', 'kotu'); sifirla(); }
      else if (hal === 'cek') {
        yonT -= dt; if (yonT <= 0) { yon = Math.random() < .75 ? -yon : yon; yonT = yonT0 = rnd(1, 2.1) / (.7 + F.kac * .3); }
        const dogru = bas === -yon, yanlis = bas === yon; yol += dt * (dogru ? .24 / F.kac * hizK : -.05); ip += dt * (dogru ? .1 * F.kac * ipK : yanlis ? .95 * ipK : -.38);
        mesaj(yon > 0 ? '➡ Sağa çekiyor: SOLA asıl' : '⬅ Sola çekiyor: SAĞA asıl', dogru ? 'iyi' : yanlis ? 'kotu' : '');
        if (Math.random() < dt * 9) { const p = yer(); parca.push({ x: p.sx + rnd(-8, 8), y: p.sy, vx: rnd(-40, 40), vy: rnd(-90, -30), t: .5 }); }
        if (ip >= 1) { mesaj('İp koptu!', 'kotu'); sfx.play('lose', .2); sifirla(); } else if (ip < 0) ip = 0;
        if (yol >= 1) { puan += F.p; tut[F.ad] = (tut[F.ad] || 0) + 1; for (const [k, v] of Object.entries(F.ek || {})) ek[k] = (ek[k] || 0) + v; { const E0 = BD.d[F.ad], ilk = !E0, rek = F.kg && E0 && (kg = F.kg[0] + (F.kg[1] - F.kg[0]) * Math.pow(Math.random(), 2.2 - lv * .15)) > (E0.kg || 0); if (F.kg && ilk) kg = F.kg[0] + (F.kg[1] - F.kg[0]) * Math.pow(Math.random(), 2.2 - lv * .15); if (!F.kg) kg = 0;
          BD.d[F.ad] = { n: (E0?.n || 0) + 1, kg: Math.max(E0?.kg || 0, +kg.toFixed(3)) }; if (ilk) { yeniTur++; ek.kristal = (ek.kristal || 0) + 2; } else if (rek) puan += 1;
          mesaj(F.cizme ? 'Eski çizme çıktı 😹' : `${F.ad}${kg ? ' · ' + kgYaz(kg) : ''} +${F.p}${ilk ? ' · 📖 YENİ TÜR!' : rek ? ' · 🏅 REKOR!' : F.ek ? ' ve sürpriz ödül' : ''}`, 'iyi'); } sfx.play(F.p >= 4 ? 'levelup' : 'coin'); const b = F; sifirla(); sonra = 1.5; F = b; }
      } else if (hal === 'ara') { sonra -= dt; if (sonra <= 0) { hal = 'bos'; F = null; at.classList.remove('gizli'); mesaj(''); t = 0; } }
      // ---- çizim
      const { W, H, by, ucX, ucY, sx, sy, x0, y0, dw, dh, i: kr } = yer(), uf = H * UFUK, gol = res('gol'); let g; if (gol) { kapla(x, gol, W, H, .432, uf); x.fillStyle = 'rgba(255,240,190,.28)'; for (let i = 0; i < 6; i++) { const w = 26 + i * 8 + Math.sin(t * 1.5 + i * 1.7) * 12; x.beginPath(); x.ellipse(W * .8, uf + 26 + i * 15, w / 2, 1.8, 0, 0, 7); x.fill(); } } else { g = x.createLinearGradient(0, 0, 0, uf); g.addColorStop(0, '#ffb36b'); g.addColorStop(1, '#ffe7b0'); x.fillStyle = g; x.fillRect(0, 0, W, uf);
      x.fillStyle = 'rgba(255,248,214,.95)'; x.beginPath(); x.arc(W * .72, uf - 34, 30, 0, 7); x.fill();
      x.fillStyle = '#8fae86'; x.beginPath(); x.moveTo(0, uf); for (let i = 0; i <= 8; i++) x.lineTo(i * W / 8, uf - 26 - Math.abs(Math.sin(i * 1.9)) * 46); x.lineTo(W, uf); x.fill(); x.fillStyle = '#5f8f5a'; for (let i = 0; i < 15; i++) { const a = i / 14 * W, h = 20 + (i * 37 % 19); x.beginPath(); x.moveTo(a - 12, uf); x.lineTo(a, uf - h); x.lineTo(a + 12, uf); x.fill(); }
      g = x.createLinearGradient(0, uf, 0, H); g.addColorStop(0, '#7cc6d8'); g.addColorStop(.4, '#3b9cc0'); g.addColorStop(1, '#17567f'); x.fillStyle = g; x.fillRect(0, uf, W, H - uf);
      x.fillStyle = 'rgba(255,236,190,.35)'; for (let i = 0; i < 9; i++) { const w = 34 + i * 7 + Math.sin(t * 1.4 + i) * 8; x.fillRect(W * .72 - w / 2, uf + 8 + i * 13, w, 3); } }
      x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 2; for (let i = 0; i < 16; i++) { const yy = uf + 24 + i * (H - uf) / 16, a = (i * 91 + performance.now() / (60 - i)) % (W + 80) - 40; x.beginPath(); x.moveTo(a, yy); x.quadraticCurveTo(a + 16, yy - 5, a + 34, yy); x.stroke(); }
      for (const q of golge) { q.x += q.v * dt; if (q.x < -.1 || q.x > 1.1) q.v *= -1; x.fillStyle = 'rgba(8,46,72,.26)'; x.beginPath(); x.ellipse(q.x * W, q.y * H, 20 * q.b, 7 * q.b, 0, 0, 7); x.fill(); x.beginPath(); const s = q.v > 0 ? -1 : 1; x.moveTo(q.x * W + s * 17 * q.b, q.y * H); x.lineTo(q.x * W + s * 30 * q.b, q.y * H - 7 * q.b); x.lineTo(q.x * W + s * 30 * q.b, q.y * H + 7 * q.b); x.fill(); }
      const sal = Math.sin(performance.now() / 700) * 3;
      // misina ve şamandıra
      const eg = Math.sin(performance.now() / 900) * .018 + (hal === 'cek' ? ip * .05 - (bas || 0) * .035 : 0), mx0 = x0 + dw * .5, my0 = by - dh * .1, dX = ucX - mx0, dY = ucY - my0, ux = mx0 + dX * Math.cos(eg) - dY * Math.sin(eg), uy = my0 + dX * Math.sin(eg) + dY * Math.cos(eg) + sal;
      if (['ucus', 'bekle', 'vur', 'cek'].includes(hal)) { let mx = sx, my = sy; if (hal === 'ucus') { const k = Math.min(1, t / .6); mx = ux + (sx - ux) * k; my = uy + (sy - uy) * k - Math.sin(k * 3.14) * 90; } else if (hal === 'vur') my += 8 + Math.sin(t * 30) * 4; else if (hal === 'bekle') my += Math.sin(t * 4) * 2;
        x.strokeStyle = hal === 'cek' ? `rgb(${255},${Math.round(255 - ip * 200)},${Math.round(255 - ip * 220)})` : 'rgba(255,255,255,.85)'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(ux, uy); x.quadraticCurveTo((ux + mx) / 2, (uy + my) / 2 + (hal === 'cek' ? 0 : 34), mx, my); x.stroke();
        if (hal !== 'ucus') { x.strokeStyle = 'rgba(255,255,255,.5)'; const r = (performance.now() / 14) % 34; x.lineWidth = 2; x.globalAlpha = 1 - r / 34; x.beginPath(); x.ellipse(mx, my + 5, 8 + r, 3 + r * .35, 0, 0, 7); x.stroke(); x.globalAlpha = 1; }
        if (hal === 'cek') baligiCiz(F, mx, my + 6, yon, 1, .55); else if (res('samandira')) { const i = res('samandira'); x.save(); if (hal !== 'ucus') { x.beginPath(); x.rect(mx - 40, my - 60, 80, 66); x.clip(); } x.drawImage(i, mx - 15, my - 30, 30, 42); x.restore(); } else { x.fillStyle = '#fff'; x.beginPath(); x.arc(mx, my, 8, 0, 7); x.fill(); x.fillStyle = '#e0301e'; x.beginPath(); x.arc(mx, my, 8, Math.PI, 0); x.fill(); } }
      if (hal === 'vur') { x.font = '900 46px sans-serif'; x.textAlign = 'center'; x.fillStyle = '#ffe23a'; x.strokeStyle = '#7a2a00'; x.lineWidth = 7; x.strokeText('!', sx, sy - 30); x.fillText('!', sx, sy - 30); }
      for (let i = parca.length - 1; i >= 0; i--) { const p = parca[i]; p.t -= dt; p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.arc(p.x, p.y, 3, 0, 7); x.fill(); if (p.t <= 0) parca.splice(i, 1); }
      if (kr) { x.fillStyle = 'rgba(8,40,62,.32)'; x.beginPath(); x.ellipse(x0 + dw * .5, by - 3 + sal, dw * .47, 13, 0, 0, 7); x.fill(); x.save(); x.translate(mx0, my0 + sal); x.rotate(eg); x.drawImage(kr, -dw * .5, -dh * .9, dw, dh); x.restore();
        x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 2.5; for (const d of [0, 7]) { x.beginPath(); x.ellipse(x0 + dw * .5, by - 6 + d + sal * .4, dw * (.46 + d * .008), 10, 0, .15, 2.95); x.stroke(); } } else sandal(W * .5, by + sal, W * .5 + 62, by - 118 + sal);
      if (hal === 'ara' && F && yol >= 1 && res('patlama')) { const q = Math.min(1, (1.5 - sonra) * 3), z = 130 + q * 190; x.globalAlpha = Math.max(0, 1 - (1.5 - sonra) * 1.4); x.drawImage(res('patlama'), W * .5 - z / 2, H * .5 - 40 - z / 2, z, z * .96); x.globalAlpha = 1; }
      if (hal === 'ara' && F && yol >= 1) baligiCiz(F, W * .5, H * .5 - Math.sin(Math.min(1, (1.5 - sonra) * 2) * 1.57) * 40, 1, 2.3, 1);
      if (hal === 'guc') { const bw = W * .66, bx = (W - bw) / 2, yy = H * .6; cub(bx, yy, bw, 24, guc, '#ffc93a', '#e0601e'); x.font = '800 14px sans-serif'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText(guc > .75 ? 'Derin su: nadir balıklar!' : 'Bırak ve at', W / 2, yy - 10); }
      if (hal === 'cek') { cub(24, 104, W - 48, 18, yol, '#8fe06a', '#3f9a2c'); cub(24, 130, W - 48, 14, ip, '#ffc93a', '#e0301e'); x.font = '800 12px sans-serif'; x.textAlign = 'left'; x.fillStyle = '#fff'; x.fillText('Balık yaklaşıyor', 32, 117.5); x.fillText('İp gerginliği', 32, 141);
        const s = -yon, ax = s < 0 ? W * .16 : W * .84; x.fillStyle = `rgba(255,255,255,${.2 + .12 * Math.sin(performance.now() / 110)})`; x.beginPath(); x.arc(ax, H * .62, 50, 0, 7); x.fill(); x.font = '900 44px sans-serif'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText(s < 0 ? '👈' : '👉', ax, H * .62 + 15); }
    });
    function cub(a, b, w, h, k, c1, c2) { x.fillStyle = 'rgba(20,20,40,.55)'; yv(a, b, w, h, h / 2); x.fill(); const g = x.createLinearGradient(a, 0, a + w, 0); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; yv(a + 2, b + 2, Math.max(h - 4, (w - 4) * kis(k, 0, 1)), h - 4, (h - 4) / 2); x.fill(); }
    function yv(a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
    function baligiCiz(B, a, b, s, k, al) { x.save(); x.translate(a, b); x.scale(s * k * B.boy, k * B.boy); x.globalAlpha = al; const i = res(B.r); if (i) { const w = B.sandik || B.cizme ? 56 : 72; x.globalAlpha = Math.min(1, al + .2); x.drawImage(i, -w / 2, -w / 2 * i.naturalHeight / i.naturalWidth, w, w * i.naturalHeight / i.naturalWidth); x.restore(); return; }
      if (B.cizme) { x.fillStyle = B.renk; yv(-12, -20, 16, 30, 4); x.fill(); yv(-12, 4, 32, 14, 6); x.fill(); } else if (B.sandik) { x.fillStyle = B.renk; yv(-22, -14, 44, 30, 5); x.fill(); x.fillStyle = '#f2c14e'; x.fillRect(-22, -2, 44, 4); x.fillRect(-4, -6, 8, 12); }
      else { x.fillStyle = B.renk; x.beginPath(); x.ellipse(0, 0, 25, 12, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(-21, 0); x.lineTo(-38, -13); x.lineTo(-38, 13); x.fill(); x.beginPath(); x.moveTo(-6, -10); x.lineTo(4, -20); x.lineTo(10, -9); x.fill(); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(2, 5, 17, 5, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(15, -3, 4, 0, 7); x.fill(); x.fillStyle = '#111'; x.beginPath(); x.arc(16, -3, 2, 0, 7); x.fill(); }
      x.restore(); }
    function sandal(a, b, ux, uy) { x.fillStyle = 'rgba(8,40,62,.3)'; x.beginPath(); x.ellipse(a, b + 34, 118, 16, 0, 0, 7); x.fill();
      // kedi (sırtı dönük): gövde, pelerin, baş, kulak, taç
      x.fillStyle = '#ef8a2c'; x.beginPath(); x.ellipse(a, b - 20, 27, 36, 0, 0, 7); x.fill(); x.fillStyle = '#2f55b0'; x.beginPath(); x.moveTo(a - 20, b - 46); x.quadraticCurveTo(a - 40, b, a - 34, b + 14); x.lineTo(a + 34, b + 14); x.quadraticCurveTo(a + 40, b, a + 20, b - 46); x.fill(); x.strokeStyle = '#f2c14e'; x.lineWidth = 4; x.beginPath(); x.moveTo(a - 34, b + 10); x.lineTo(a + 34, b + 10); x.stroke();
      x.fillStyle = '#ef8a2c'; x.beginPath(); x.moveTo(a - 27, b - 74); x.lineTo(a - 24, b - 104); x.lineTo(a - 4, b - 88); x.fill(); x.beginPath(); x.moveTo(a + 27, b - 74); x.lineTo(a + 24, b - 104); x.lineTo(a + 4, b - 88); x.fill(); x.beginPath(); x.ellipse(a, b - 66, 31, 27, 0, 0, 7); x.fill(); x.strokeStyle = '#c4641a'; x.lineWidth = 4; for (const d of [-9, 0, 9]) { x.beginPath(); x.moveTo(a + d, b - 90); x.lineTo(a + d * .9, b - 76); x.stroke(); }
      x.fillStyle = '#f7cf4a'; x.beginPath(); x.moveTo(a - 15, b - 90); x.lineTo(a - 18, b - 110); x.lineTo(a - 7, b - 100); x.lineTo(a, b - 114); x.lineTo(a + 7, b - 100); x.lineTo(a + 18, b - 110); x.lineTo(a + 15, b - 90); x.fill();
      x.strokeStyle = '#7a4a20'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(a + 24, b - 26); x.quadraticCurveTo(a + 46, b - 76, ux, uy); x.stroke(); x.fillStyle = '#ef8a2c'; x.beginPath(); x.arc(a + 27, b - 30, 9, 0, 7); x.fill();
      x.fillStyle = '#9a5c2a'; x.beginPath(); x.moveTo(a - 122, b - 6); x.quadraticCurveTo(a, b + 18, a + 122, b - 6); x.quadraticCurveTo(a + 96, b + 44, a, b + 46); x.quadraticCurveTo(a - 96, b + 44, a - 122, b - 6); x.fill(); x.strokeStyle = '#d9a25e'; x.lineWidth = 6; x.beginPath(); x.moveTo(a - 122, b - 6); x.quadraticCurveTo(a, b + 18, a + 122, b - 6); x.stroke(); x.strokeStyle = '#74421c'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(a - 106, b + 14); x.quadraticCurveTo(a, b + 34, a + 106, b + 14); x.stroke(); }
  }

  // ==================================================== yumak (yumakOyun.js)
  function yumak() { yumakBaslat({ ov, kur, dongu, ust, sfx, sure: D.sure, bitir }); }
}
