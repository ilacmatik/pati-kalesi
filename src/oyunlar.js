// Pati Kalesi — v143 mini oyunlar: gölde sandalla balık tutma, yumak yakalama, aşçı kedi. Hepsi tek ekran, tek parmak.
import { RES, CUSTOMERS } from './data.js?v=143';

const rnd = (a, b) => a + Math.random() * (b - a), sec = (L) => L[Math.floor(Math.random() * L.length)], kis = (v, a, b) => Math.max(a, Math.min(b, v));
export const OYUNLAR = {
  balik: { ad: 'Balık tutma', ikon: '🎣', sure: 135, yazi: 'Oltayı at, balık vurunca dokun, çektiği yönün tersine asıl.', esik: [12, 26] },
  yumak: { ad: 'Yumak yakalama', ikon: '🧶', sure: 90, yazi: 'Düşen yumaklara dokun, seri yap. Bombaya dokunma!', esik: [30, 60] },
  yemek: { ad: 'Aşçı kedi', ikon: '👩‍🍳', sure: 160, yazi: 'Müşterinin istediğini hazırla, tam kıvamında pişir, sabrı bitmeden sun.', esik: [45, 95] },
};
const BALIK = [ // kac: çekiş gücü, uzak: en az atış uzaklığı
  { ad: 'Hamsi', p: 1, renk: '#8fb7d6', kac: .75, boy: .7, pay: 30, uzak: 0 }, { ad: 'Sazan', p: 2, renk: '#c99a4a', kac: .95, boy: 1, pay: 26, uzak: 0 },
  { ad: 'Levrek', p: 3, renk: '#7f9a8a', kac: 1.1, boy: 1.1, pay: 18, uzak: .3 }, { ad: 'Turna', p: 4, renk: '#5f8f5a', kac: 1.3, boy: 1.4, pay: 11, uzak: .5 },
  { ad: 'Altın balık', p: 6, renk: '#ffb52a', kac: 1.25, boy: .9, pay: 5, uzak: .6, ek: { kristal: 2 } }, { ad: 'Batık sandık', p: 5, renk: '#8a5a2a', kac: 1.0, boy: 1.2, pay: 4, uzak: .75, ek: { parca: 1 }, sandik: 1 },
  { ad: 'Eski çizme', p: 0, renk: '#6a5a4a', kac: .5, boy: .9, pay: 6, uzak: 0, cizme: 1 },
];
// tarifler: malzemeler oyundaki ürün görselleri; pisir: ocakta geçen süre (sn)
const TARIF = [
  { ad: 'Peynirli ekmek', k: ['ekmek', 'peynir'], pisir: 3.2, p: 4, ikon: 'ekmek' }, { ad: 'Havuç çorbası', k: ['havuc', 'sut'], pisir: 3.6, p: 4, ikon: 'havuc' },
  { ad: 'Balık ekmek', k: ['balik', 'ekmek', 'marul'], pisir: 3.4, p: 6, ikon: 'balikekmek' }, { ad: 'Omlet', k: ['yumurta', 'peynir', 'sut'], pisir: 2.8, p: 6, ikon: 'yumurta' },
  { ad: 'Etli mısır', k: ['et', 'misir', 'havuc'], pisir: 4, p: 7, ikon: 'et' }, { ad: 'Meyveli kek', k: ['yumurta', 'sut', 'elma', 'cilek'], pisir: 4.2, p: 9, ikon: 'kek' }, { ad: 'Saray salatası', k: ['marul', 'havuc', 'peynir', 'misir'], pisir: 0, p: 7, ikon: 'marul' },
].filter((t) => t.k.every((k) => RES[k]));

export function miniOyunAc(id, { game, sfx, ui, bitti }) {
  const D = OYUNLAR[id]; if (!D) return; game.paused = true;
  const ov = document.createElement('div'); ov.className = 'mo'; document.body.appendChild(ov); let calis = false, raf = 0, bitirildi = false;
  const temizle = () => { cancelAnimationFrame(raf); removeEventListener('resize', olcu); ov.remove(); game.paused = false; };
  let olcu = () => {};
  ov.innerHTML = `<div class="mo-gir"><span>${D.ikon}</span><b>${D.ad}</b><p>${D.yazi}</p><div class="mo-ders">${{ balik: '<i>1</i><small>Düğmeyi basılı tut, bırak: uzağa atarsan nadir balık gelir.</small><i>2</i><small>Şamandıra batınca hemen dokun.</small><i>3</i><small>Balık sağa çekerse ekranın soluna, sola çekerse sağına bas. İp kızarırsa bırak.</small>', yumak: '<i>1</i><small>Yumağa dokun: +1. Altın yumak +3, saat +4 sn.</small><i>2</i><small>Üst üste 5 yakalarsan puanlar ikiye katlanır.</small><i>3</i><small>Bomba seriyi bozar ve 3 puan götürür.</small>', yemek: '<i>1</i><small>Müşteriye dokun, tarifteki malzemeleri tabağa koy.</small><i>2</i><small>Ocakta ibre yeşildeyken dokun: tam kıvamında olur.</small><i>3</i><small>Hızlı sunarsan bahşiş artar.</small>' }[id]}</div><small>Süre: ${Math.floor(D.sure / 60) ? `${Math.floor(D.sure / 60)} dk ` : ''}${D.sure % 60 ? `${D.sure % 60} sn` : ''}</small><button class="btn buyuk" data-m="basla">Başla</button><button class="btn ikincil" data-m="cik">Vazgeç</button></div>`;
  ov.querySelector('[data-m=cik]').onclick = temizle;
  const bitir = (puan, ek = {}, liste = '') => { if (bitirildi) return; bitirildi = true; calis = false; cancelAnimationFrame(raf); sfx.play('win'); const got = bitti(id, puan, ek), yz = D.esik.filter((e) => puan >= e).length + 1;
    ov.innerHTML = `<div class="mo-gir"><span class="mo-yz">${'★'.repeat(yz)}<s>${'★'.repeat(3 - yz)}</s></span><b>${['Güzel deneme!', 'Harika!', 'Usta işi!'][yz - 1]}</b><p>Puan: <b>${puan}</b></p>${liste ? `<small>${liste}</small>` : ''}<div class="mo-odul">${got}</div>${yz < 3 ? `<small>${D.esik[yz - 1]} puanda ödül büyür.</small>` : ''}<button class="btn buyuk" data-m="tamam">Topla</button></div>`;
    ov.querySelector('[data-m=tamam]').onclick = () => { temizle(); game.hud(true); ui.save?.(); }; };
  ov.querySelector('[data-m=basla]').onclick = () => { sfx.play('pop'); calis = true; ({ balik, yumak, yemek })[id](); };
  // ortak: tuval ve üst bilgi
  const kur = (alt = '') => { ov.innerHTML = `<canvas></canvas><div class="mo-ust"><button data-m="son" aria-label="Oyunu bitir">✕</button><div class="mo-sure"><i></i><b></b></div><span class="mo-puan">0</span></div>${alt}`; ov.querySelector('[data-m=son]').onclick = () => { ov._son?.(); };
    const c = ov.querySelector('canvas'), x = c.getContext('2d'), E = { c, x, W: 0, H: 0 }; olcu = () => { const r = Math.min(2, devicePixelRatio || 1); E.W = innerWidth; E.H = innerHeight; c.width = E.W * r; c.height = E.H * r; x.setTransform(r, 0, 0, r, 0, 0); }; olcu(); addEventListener('resize', olcu); return E; };
  const ust = (kalan, puan) => { const b = ov.querySelector('.mo-sure b'); if (!b) return; const t = Math.ceil(kalan), y = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; if (b.textContent !== y) b.textContent = y; ov.querySelector('.mo-sure i').style.width = kis(kalan / D.sure * 100, 0, 100) + '%'; ov.querySelector('.mo-sure').classList.toggle('az', kalan < 15); const p = ov.querySelector('.mo-puan'), s = '⭐ ' + puan; if (p.textContent !== s) p.textContent = s; };
  const dongu = (f) => { let son = performance.now(); const t = (n) => { if (!calis) return; const dt = Math.min(.05, (n - son) / 1000); son = n; if (!document.hidden) f(dt); if (calis) raf = requestAnimationFrame(t); }; raf = requestAnimationFrame(t); };

  // ==================================================== balık
  function balik() {
    const E = kur('<div class="mo-mesaj"></div><button class="mo-at">🎣 Basılı tut, at</button>'), { x } = E, at = ov.querySelector('.mo-at'), ms = ov.querySelector('.mo-mesaj');
    let kalan = D.sure, puan = 0, t = 0, hal = 'bos', guc = 0, uz = 0, bekle = 0, F = null, yon = 1, yonT = 0, ip = .3, yol = 0, bas = 0, sonra = 0, ek = {}; const tut = {}, dal = [], parca = [];
    const mesaj = (s, k = '') => { ms.textContent = s; ms.className = 'mo-mesaj ' + k; };
    const golge = Array.from({ length: 7 }, () => ({ x: Math.random(), y: rnd(.42, .74), v: rnd(.02, .05) * sec([1, -1]), b: rnd(.6, 1.4) }));
    ov._son = () => bitir(puan, ek, Object.entries(tut).map(([a, n]) => `${n} ${a}`).join(' · '));
    const basla = (e) => { e.preventDefault(); if (hal === 'bos') { hal = 'guc'; guc = 0; t = 0; at.setPointerCapture?.(e.pointerId); } }, birak = () => { if (hal !== 'guc') return; uz = Math.max(.12, guc); hal = 'ucus'; t = 0; sfx.play('throw'); at.classList.add('gizli'); mesaj(''); };
    at.addEventListener('pointerdown', basla); at.addEventListener('pointerup', birak); at.addEventListener('pointercancel', birak); ov.addEventListener('contextmenu', (e) => e.preventDefault());
    E.c.onpointerdown = (e) => { if (hal === 'vur') { hal = 'cek'; ip = .35; yol = .15; yonT = 0; sfx.play('hit'); mesaj(''); } else if (hal === 'bekle') { mesaj('Erken çektin, balık ürktü', 'kotu'); sifirla(); } else if (hal === 'cek') bas = e.clientX < E.W / 2 ? -1 : 1; };
    E.c.onpointermove = (e) => { if (bas) bas = e.clientX < E.W / 2 ? -1 : 1; }; E.c.onpointerup = E.c.onpointercancel = () => { bas = 0; };
    const sifirla = () => { hal = 'ara'; sonra = 1.1; F = null; bas = 0; };
    const baligiSec = () => { const L = BALIK.filter((b) => uz >= b.uzak), top = L.reduce((a, b) => a + b.pay * (1 + uz * b.p * .12), 0); let r = Math.random() * top; for (const b of L) { r -= b.pay * (1 + uz * b.p * .12); if (r <= 0) return b; } return L[0]; };
    const yer = () => { const W = E.W, H = E.H, by = H * .8, ucX = W * .5 + 62, ucY = by - 118; let sx = W * (.5 + (uz - .5) * .3), sy = H * (.72 - uz * .34); if (hal === 'cek') { sx += yon * Math.sin(Math.min(1, (yonT0 - yonT) * 2) * 1.57) * W * .2; sy = sy + (by - 40 - sy) * yol; } return { W, H, by, ucX, ucY, sx, sy }; };
    let yonT0 = 1;
    dongu((dt) => {
      t += dt; kalan -= dt; ust(kalan, puan); if (kalan <= 0 && hal !== 'cek') return ov._son(); if (kalan < -12) return ov._son();
      if (hal === 'guc') guc = .5 - .5 * Math.cos(Math.min(t * 2.2, 999)) ; else if (hal === 'ucus' && t > .6) { hal = 'bekle'; bekle = rnd(1.2, 3.4); t = 0; dal.push({ t: 0 }); sfx.play('drop'); mesaj('Bekle…'); }
      else if (hal === 'bekle' && t > bekle) { hal = 'vur'; t = 0; F = baligiSec(); mesaj('VURDU! Dokun!', 'iyi'); sfx.play('pop'); navigator.vibrate?.(60); } else if (hal === 'vur' && t > 1.3) { mesaj('Kaçtı!', 'kotu'); sifirla(); }
      else if (hal === 'cek') {
        yonT -= dt; if (yonT <= 0) { yon = Math.random() < .75 ? -yon : yon; yonT = yonT0 = rnd(1, 2.1) / (.7 + F.kac * .3); }
        const dogru = bas === -yon, yanlis = bas === yon; yol += dt * (dogru ? .24 / F.kac : -.05); ip += dt * (dogru ? .1 * F.kac : yanlis ? .95 : -.38);
        mesaj(yon > 0 ? '➡ Sağa çekiyor: SOLA asıl' : '⬅ Sola çekiyor: SAĞA asıl', dogru ? 'iyi' : yanlis ? 'kotu' : '');
        if (Math.random() < dt * 9) { const p = yer(); parca.push({ x: p.sx + rnd(-8, 8), y: p.sy, vx: rnd(-40, 40), vy: rnd(-90, -30), t: .5 }); }
        if (ip >= 1) { mesaj('İp koptu!', 'kotu'); sfx.play('lose', .2); sifirla(); } else if (ip < 0) ip = 0;
        if (yol >= 1) { puan += F.p; tut[F.ad] = (tut[F.ad] || 0) + 1; for (const [k, v] of Object.entries(F.ek || {})) ek[k] = (ek[k] || 0) + v; mesaj(F.cizme ? 'Eski çizme çıktı 😹' : `${F.ad}! +${F.p}${F.ek ? ' ve sürpriz ödül' : ''}`, 'iyi'); sfx.play(F.p >= 4 ? 'levelup' : 'coin'); const b = F; sifirla(); sonra = 1.5; F = b; }
      } else if (hal === 'ara') { sonra -= dt; if (sonra <= 0) { hal = 'bos'; F = null; at.classList.remove('gizli'); mesaj(''); t = 0; } }
      // ---- çizim
      const { W, H, by, ucX, ucY, sx, sy } = yer(), uf = H * .3; let g = x.createLinearGradient(0, 0, 0, uf); g.addColorStop(0, '#ffb36b'); g.addColorStop(1, '#ffe7b0'); x.fillStyle = g; x.fillRect(0, 0, W, uf);
      x.fillStyle = 'rgba(255,248,214,.95)'; x.beginPath(); x.arc(W * .72, uf - 34, 30, 0, 7); x.fill();
      x.fillStyle = '#8fae86'; x.beginPath(); x.moveTo(0, uf); for (let i = 0; i <= 8; i++) x.lineTo(i * W / 8, uf - 26 - Math.abs(Math.sin(i * 1.9)) * 46); x.lineTo(W, uf); x.fill(); x.fillStyle = '#5f8f5a'; for (let i = 0; i < 15; i++) { const a = i / 14 * W, h = 20 + (i * 37 % 19); x.beginPath(); x.moveTo(a - 12, uf); x.lineTo(a, uf - h); x.lineTo(a + 12, uf); x.fill(); }
      g = x.createLinearGradient(0, uf, 0, H); g.addColorStop(0, '#7cc6d8'); g.addColorStop(.4, '#3b9cc0'); g.addColorStop(1, '#17567f'); x.fillStyle = g; x.fillRect(0, uf, W, H - uf);
      x.fillStyle = 'rgba(255,236,190,.35)'; for (let i = 0; i < 9; i++) { const w = 34 + i * 7 + Math.sin(t * 1.4 + i) * 8; x.fillRect(W * .72 - w / 2, uf + 8 + i * 13, w, 3); }
      x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 2; for (let i = 0; i < 16; i++) { const yy = uf + 24 + i * (H - uf) / 16, a = (i * 91 + performance.now() / (60 - i)) % (W + 80) - 40; x.beginPath(); x.moveTo(a, yy); x.quadraticCurveTo(a + 16, yy - 5, a + 34, yy); x.stroke(); }
      for (const q of golge) { q.x += q.v * dt; if (q.x < -.1 || q.x > 1.1) q.v *= -1; x.fillStyle = 'rgba(8,46,72,.26)'; x.beginPath(); x.ellipse(q.x * W, q.y * H, 20 * q.b, 7 * q.b, 0, 0, 7); x.fill(); x.beginPath(); const s = q.v > 0 ? -1 : 1; x.moveTo(q.x * W + s * 17 * q.b, q.y * H); x.lineTo(q.x * W + s * 30 * q.b, q.y * H - 7 * q.b); x.lineTo(q.x * W + s * 30 * q.b, q.y * H + 7 * q.b); x.fill(); }
      const sal = Math.sin(performance.now() / 700) * 3;
      // misina ve şamandıra
      const olta = hal === 'cek' ? yon * 10 + (bas ? bas * 14 : 0) : 0, ux = ucX + olta, uy = ucY + sal + (hal === 'cek' ? ip * 22 : 0);
      if (['ucus', 'bekle', 'vur', 'cek'].includes(hal)) { let mx = sx, my = sy; if (hal === 'ucus') { const k = Math.min(1, t / .6); mx = ux + (sx - ux) * k; my = uy + (sy - uy) * k - Math.sin(k * 3.14) * 90; } else if (hal === 'vur') my += 8 + Math.sin(t * 30) * 4; else if (hal === 'bekle') my += Math.sin(t * 4) * 2;
        x.strokeStyle = hal === 'cek' ? `rgb(${255},${Math.round(255 - ip * 200)},${Math.round(255 - ip * 220)})` : 'rgba(255,255,255,.85)'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(ux, uy); x.quadraticCurveTo((ux + mx) / 2, (uy + my) / 2 + (hal === 'cek' ? 0 : 34), mx, my); x.stroke();
        if (hal !== 'ucus') { x.strokeStyle = 'rgba(255,255,255,.5)'; const r = (performance.now() / 14) % 34; x.lineWidth = 2; x.globalAlpha = 1 - r / 34; x.beginPath(); x.ellipse(mx, my + 5, 8 + r, 3 + r * .35, 0, 0, 7); x.stroke(); x.globalAlpha = 1; }
        if (hal === 'cek') baligiCiz(F, mx, my + 6, yon, 1, .55); else { x.fillStyle = '#fff'; x.beginPath(); x.arc(mx, my, 8, 0, 7); x.fill(); x.fillStyle = '#e0301e'; x.beginPath(); x.arc(mx, my, 8, Math.PI, 0); x.fill(); } }
      if (hal === 'vur') { x.font = '900 46px sans-serif'; x.textAlign = 'center'; x.fillStyle = '#ffe23a'; x.strokeStyle = '#7a2a00'; x.lineWidth = 7; x.strokeText('!', sx, sy - 30); x.fillText('!', sx, sy - 30); }
      for (let i = parca.length - 1; i >= 0; i--) { const p = parca[i]; p.t -= dt; p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.arc(p.x, p.y, 3, 0, 7); x.fill(); if (p.t <= 0) parca.splice(i, 1); }
      sandal(W * .5, by + sal, ux, uy);
      if (hal === 'ara' && F && yol >= 1) baligiCiz(F, W * .5, H * .5 - Math.sin(Math.min(1, (1.5 - sonra) * 2) * 1.57) * 40, 1, 2.3, 1);
      if (hal === 'guc') { const bw = W * .66, bx = (W - bw) / 2, yy = H * .6; cub(bx, yy, bw, 24, guc, '#ffc93a', '#e0601e'); x.font = '800 14px sans-serif'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText(guc > .75 ? 'Derin su: nadir balıklar!' : 'Bırak ve at', W / 2, yy - 10); }
      if (hal === 'cek') { cub(24, 104, W - 48, 18, yol, '#8fe06a', '#3f9a2c'); cub(24, 130, W - 48, 14, ip, '#ffc93a', '#e0301e'); x.font = '800 12px sans-serif'; x.textAlign = 'left'; x.fillStyle = '#fff'; x.fillText('Balık yaklaşıyor', 32, 117.5); x.fillText('İp gerginliği', 32, 141);
        const s = -yon, ax = s < 0 ? W * .16 : W * .84; x.fillStyle = `rgba(255,255,255,${.2 + .12 * Math.sin(performance.now() / 110)})`; x.beginPath(); x.arc(ax, H * .62, 50, 0, 7); x.fill(); x.font = '900 44px sans-serif'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText(s < 0 ? '👈' : '👉', ax, H * .62 + 15); }
    });
    function cub(a, b, w, h, k, c1, c2) { x.fillStyle = 'rgba(20,20,40,.55)'; yv(a, b, w, h, h / 2); x.fill(); const g = x.createLinearGradient(a, 0, a + w, 0); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; yv(a + 2, b + 2, Math.max(h - 4, (w - 4) * kis(k, 0, 1)), h - 4, (h - 4) / 2); x.fill(); }
    function yv(a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
    function baligiCiz(B, a, b, s, k, al) { x.save(); x.translate(a, b); x.scale(s * k * B.boy, k * B.boy); x.globalAlpha = al;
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

  // ==================================================== yumak
  function yumak() {
    const E = kur('<div class="mo-seri"></div>'), { x } = E, seriEl = ov.querySelector('.mo-seri'); let kalan = D.sure, puan = 0, seri = 0, enSeri = 0, T = 0, dog = .6; const L = [], efk = [], yild = Array.from({ length: 26 }, () => [Math.random(), Math.random() * .6, rnd(1, 2.6)]);
    ov._son = () => bitir(puan, {}, `En uzun seri: ${enSeri}`); const RENK = ['#e0483a', '#3f86e0', '#8a4fd0', '#4aa84a', '#ef8ab0', '#f08a2c'];
    E.c.onpointerdown = (e) => { let b = null, bd = 1e9; for (const q of L) { const d = Math.hypot(q.x - e.clientX, q.y - e.clientY); if (d < q.r + 20 && d < bd) { bd = d; b = q; } } if (!b) return; L.splice(L.indexOf(b), 1);
      if (b.t === 'bomba') { seri = 0; puan = Math.max(0, puan - 3); sfx.play('lose', .2); efk.push({ x: b.x, y: b.y, t: 0, s: '−3', c: '#ff5a3a' }); navigator.vibrate?.(90); } else { seri++; enSeri = Math.max(enSeri, seri); const k = seri >= 5 ? 2 : 1, p = (b.t === 'altin' ? 3 : b.t === 'saat' ? 0 : 1) * k; puan += p; if (b.t === 'saat') kalan = Math.min(D.sure, kalan + 4); sfx.play(b.t === 'yumak' ? 'pop' : 'coin', .08); efk.push({ x: b.x, y: b.y, t: 0, s: b.t === 'saat' ? '+4 sn' : `+${p}`, c: b.t === 'altin' ? '#ffe23a' : '#fff', r: b.c }); }
      seriEl.textContent = seri >= 5 ? `🔥 Seri ${seri} · puan ×2` : seri >= 2 ? `Seri ${seri}` : ''; };
    dongu((dt) => {
      T += dt; kalan -= dt; ust(kalan, puan); if (kalan <= 0) return ov._son(); const { W, H } = E, zor = Math.min(1, T / D.sure);
      dog -= dt; if (dog <= 0) { dog = rnd(.62, .95) - zor * .22; const r = Math.random(), t = r < .1 + zor * .06 ? 'bomba' : r < .22 ? 'altin' : r < .27 ? 'saat' : 'yumak'; L.push({ t, x: rnd(44, W - 44), y: -40, v: rnd(95, 135) + zor * 70 + (t === 'altin' ? 35 : 0), r: t === 'altin' ? 27 : 31, a: rnd(0, 6), d: rnd(-1.6, 1.6), sal: rnd(0, 6), c: sec(RENK) }); }
      let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b2560'); g.addColorStop(.6, '#6a4a9a'); g.addColorStop(1, '#e89a7a'); x.fillStyle = g; x.fillRect(0, 0, W, H); for (const [a, b, r] of yild) { x.fillStyle = `rgba(255,255,255,${.5 + .4 * Math.sin(T * 2 + a * 30)})`; x.beginPath(); x.arc(a * W, b * H, r, 0, 7); x.fill(); }
      x.fillStyle = '#fff3c4'; x.beginPath(); x.arc(W * .8, 150, 32, 0, 7); x.fill(); x.fillStyle = '#3a2a5a'; for (let i = 0; i < 7; i++) { const w = W / 6, a = i * w - w / 2, h = 60 + (i * 53 % 50); x.fillRect(a, H - h, w * .82, h); x.beginPath(); x.moveTo(a - 8, H - h); x.lineTo(a + w * .41, H - h - 38); x.lineTo(a + w * .82 + 8, H - h); x.fill(); x.fillStyle = '#ffd76a'; x.fillRect(a + w * .3, H - h + 18, 13, 16); x.fillStyle = '#3a2a5a'; }
      for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; q.y += q.v * dt; q.a += q.d * dt; const xx = q.x + Math.sin(T * 1.6 + q.sal) * 14; if (q.y > H + 50) { L.splice(i, 1); if (q.t === 'yumak' || q.t === 'altin') { if (seri >= 5) efk.push({ x: q.x, y: H - 60, t: 0, s: 'seri bitti', c: '#ffc9a0' }); seri = 0; seriEl.textContent = ''; } continue; } topCiz(q, xx); }
      for (let i = efk.length - 1; i >= 0; i--) { const f = efk[i]; f.t += dt; if (f.t > .7) { efk.splice(i, 1); continue; } const k = f.t / .7; x.globalAlpha = 1 - k; if (f.r) { x.strokeStyle = f.r; x.lineWidth = 5; x.beginPath(); x.arc(f.x, f.y, 26 + k * 40, 0, 7); x.stroke(); } x.font = '900 28px sans-serif'; x.textAlign = 'center'; x.lineWidth = 6; x.strokeStyle = 'rgba(40,10,40,.8)'; x.strokeText(f.s, f.x, f.y - k * 46); x.fillStyle = f.c; x.fillText(f.s, f.x, f.y - k * 46); x.globalAlpha = 1; }
    });
    function topCiz(q, a) { x.save(); x.translate(a, q.y); x.fillStyle = 'rgba(0,0,0,.2)'; x.beginPath(); x.arc(3, 5, q.r, 0, 7); x.fill();
      if (q.t === 'bomba') { x.fillStyle = '#23232c'; x.beginPath(); x.arc(0, 0, q.r, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(-9, -10, 8, 0, 7); x.fill(); x.strokeStyle = '#c99a5e'; x.lineWidth = 5; x.beginPath(); x.moveTo(8, -q.r + 2); x.quadraticCurveTo(18, -q.r - 14, 28, -q.r - 6); x.stroke(); x.fillStyle = Math.sin(T * 30) > 0 ? '#ffe23a' : '#ff6a1e'; x.beginPath(); x.arc(29, -q.r - 6, 7, 0, 7); x.fill(); x.strokeStyle = '#ff5a3a'; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, q.r + 5, 0, 7); x.stroke(); }
      else if (q.t === 'saat') { x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, q.r, 0, 7); x.fill(); x.strokeStyle = '#3f9ae8'; x.lineWidth = 6; x.stroke(); x.strokeStyle = '#223'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, -15); x.lineTo(0, 0); x.lineTo(11, 6); x.stroke(); }
      else { const al = q.t === 'altin', c = al ? '#ffc21a' : q.c; if (al) { x.fillStyle = 'rgba(255,226,58,.35)'; x.beginPath(); x.arc(0, 0, q.r + 11 + Math.sin(T * 6) * 3, 0, 7); x.fill(); } x.rotate(q.a); const g = x.createRadialGradient(-9, -10, 3, 0, 0, q.r); g.addColorStop(0, '#fff'); g.addColorStop(.28, c); g.addColorStop(1, c); x.fillStyle = g; x.beginPath(); x.arc(0, 0, q.r, 0, 7); x.fill(); x.save(); x.clip(); x.strokeStyle = 'rgba(0,0,0,.24)'; x.lineWidth = 2.6; for (let i = -3; i <= 3; i++) { x.beginPath(); x.ellipse(i * 9, 0, q.r * .9, q.r * 1.25, .5, 0, 7); x.stroke(); } x.strokeStyle = 'rgba(255,255,255,.35)'; for (let i = -2; i <= 2; i++) { x.beginPath(); x.ellipse(0, i * 11, q.r * 1.25, q.r * .7, -.3, 0, 7); x.stroke(); } x.restore(); x.strokeStyle = c; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(q.r * .7, q.r * .6); x.quadraticCurveTo(q.r + 14, q.r + 2, q.r + 6, q.r + 16); x.stroke(); }
      x.restore(); }
  }

  // ==================================================== aşçı
  function yemek() {
    let kalan = D.sure, puan = 0, T = 0, sonraki = .4, secili = 0, tabak = [], ocak = null, sunulan = 0, mukemmel = 0; const M = [null, null, null];
    ov.innerHTML = `<div class="as"><div class="mo-ust"><button data-m="son" aria-label="Oyunu bitir">✕</button><div class="mo-sure"><i></i><b></b></div><span class="mo-puan">0</span></div><div class="as-mus"></div><div class="as-tez"><div class="as-tarif"></div><div class="as-tabak"></div><button class="as-ocak"></button></div><div class="as-mal"></div><div class="mo-mesaj"></div></div>`;
    const q = (s) => ov.querySelector(s), ms = q('.mo-mesaj'); let mT = 0; const mesaj = (s, k) => { ms.textContent = s; ms.className = 'mo-mesaj alt ' + (k || ''); mT = 1.6; };
    ov._son = () => bitir(puan, {}, `${sunulan} tabak sundun, ${mukemmel} tanesi tam kıvamındaydı`); q('[data-m=son]').onclick = ov._son;
    const malz = [...new Set(TARIF.flatMap((t) => t.k))]; q('.as-mal').innerHTML = malz.map((k) => `<button data-k="${k}"><img src="${RES[k].img}" alt=""><b>${k === 'ekmek' ? 'Ekmek' : RES[k].ad.split(' ').pop()}</b></button>`).join('');
    const yeni = (i) => { const z = Math.min(TARIF.length, 2 + Math.floor(T / 18)); M[i] = { c: sec((CUSTOMERS || []).filter((c) => !M.some((m) => m?.c === c))) || CUSTOMERS[0], t: TARIF[Math.floor(Math.random() * z)], s: 34 - Math.min(10, T / 16), max: 34 - Math.min(10, T / 16) }; };
    const ciz = () => { // sadece değişince
      const mus = M.map((m, i) => m ? `<button class="as-m ${i === secili ? 'secili' : ''}" data-i="${i}"><img src="${m.c.img}" alt="${m.c.ad}"><span class="as-is"><img src="${RES[m.t.ikon].img}" alt=""><b>${m.t.ad}</b></span><i class="as-sab"><u></u></i></button>` : '<div class="as-m bos"><small>🐾 yolda</small></div>').join(''); if (q('.as-mus')._h !== mus) { q('.as-mus')._h = mus; q('.as-mus').innerHTML = mus; }
      const m = M[secili], tr = m ? `<b>${m.t.ad}</b><div>${m.t.k.map((k) => `<span class="${tabak.includes(k) ? 'var' : ''}"><img src="${RES[k].img}" alt="${RES[k].ad}"></span>`).join('')}</div>` : '<b>Bir müşteriye dokun</b>'; if (q('.as-tarif')._h !== tr) { q('.as-tarif')._h = tr; q('.as-tarif').innerHTML = tr; }
      const tb = `<div class="as-tb">${tabak.map((k, i) => `<img src="${RES[k].img}" alt="" style="--i:${i}">`).join('')}</div>${tabak.length && !ocak ? '<button data-m="bosalt">Boşalt</button>' : ''}`; if (q('.as-tabak')._h !== tb) { q('.as-tabak')._h = tb; q('.as-tabak').innerHTML = tb; }
      const oc = ocak ? '<span class="as-tava">🍳</span><div class="as-kiv"><i></i><u></u></div><b>Yeşilde dokun!</b>' : '<span class="as-tava sonuk">🍳</span><b>Ocak</b>'; const o = q('.as-ocak'); if (o._h !== oc) { o._h = oc; o.innerHTML = oc; } o.classList.toggle('yan', !!ocak); };
    const sun = (kalite) => { const i = ocak ? ocak.i : secili, m = M[i]; ocak = null; tabak = []; if (!m) return; const bah = Math.round(m.t.p * (kalite === 2 ? 1.5 : kalite === 1 ? 1 : .4) * (.6 + .4 * m.s / m.max)); puan += Math.max(1, bah); sunulan++; if (kalite === 2) mukemmel++; sfx.play(kalite === 2 ? 'levelup' : 'coin'); mesaj(kalite === 2 ? `Tam kıvamında! +${bah}` : kalite ? `Afiyet olsun! +${bah}` : `Biraz yandı… +${bah}`, kalite ? 'iyi' : 'kotu'); M[i] = null; sonraki = Math.min(sonraki, 1.2); const s = M.findIndex((x) => x); if (s >= 0) secili = s; };
    ov.addEventListener('pointerdown', (e) => { const mu = e.target.closest('.as-m[data-i]'), ml = e.target.closest('.as-mal [data-k]'), oc = e.target.closest('.as-ocak');
      if (e.target.closest('[data-m=bosalt]')) { tabak = []; sfx.play('pop'); ciz(); return; }
      if (mu && !ocak) { if (secili !== +mu.dataset.i) { secili = +mu.dataset.i; tabak = []; sfx.play('pop'); } ciz(); return; }
      if (oc && ocak) { const k = ocak.t / ocak.sure, f = Math.abs(k - ocak.y); sun(f < .07 ? 2 : f < .15 ? 1 : 0); ciz(); return; }
      if (ml) { const m = M[secili]; if (!m) { mesaj('Önce müşteri seç'); return; } if (ocak) return; const k = ml.dataset.k; if (!m.t.k.includes(k)) { mesaj(`${RES[k].ad} bu tarifte yok`, 'kotu'); m.s -= 1.5; sfx.play('drop'); ml.classList.add('yanlis'); setTimeout(() => ml.classList.remove('yanlis'), 300); return; } if (tabak.includes(k)) return; tabak.push(k); sfx.play('pop', .1);
        if (tabak.length === m.t.k.length) { if (m.t.pisir) { ocak = { i: secili, t: 0, sure: m.t.pisir, y: rnd(.6, .8) }; mesaj('Ocağa! Yeşilde dokun', 'iyi'); } else sun(2); } ciz(); } });
    yeni(0); ciz();
    dongu((dt) => { T += dt; kalan -= dt; ust(kalan, puan); if (kalan <= 0) return ov._son(); if (mT > 0 && (mT -= dt) <= 0) ms.textContent = '';
      sonraki -= dt; if (sonraki <= 0) { const b = M.findIndex((m) => !m); if (b >= 0) { yeni(b); if (!M[secili]) secili = b; } sonraki = rnd(5, 8) - Math.min(2.5, T / 60); }
      M.forEach((m, i) => { if (!m) return; if (!(ocak && ocak.i === i)) m.s -= dt; if (m.s <= 0) { M[i] = null; mesaj(`${m.c.ad} beklemekten sıkıldı`, 'kotu'); sfx.play('drop'); if (secili === i) { tabak = []; const s = M.findIndex((x) => x); if (s >= 0) secili = s; } } });
      if (ocak) { ocak.t += dt; if (ocak.t >= ocak.sure) sun(0); }
      ciz(); M.forEach((m, i) => { const u = q(`.as-m[data-i="${i}"] .as-sab u`); if (m && u) { const k = m.s / m.max; u.style.width = k * 100 + '%'; u.style.background = k > .5 ? '#5fbf3f' : k > .25 ? '#f2b52e' : '#e0301e'; } });
      if (ocak) { const i = q('.as-kiv i'), u = q('.as-kiv u'); if (i) { i.style.left = (ocak.y - .1) * 100 + '%'; u.style.left = ocak.t / ocak.sure * 100 + '%'; } } });
  }
}
