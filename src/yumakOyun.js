// v145: yumak eşleştirme. Yan yana aynı renk yumaklara dokun, patlasın; her aşamanın hedefi var. Tek parmak.
// Her rengin ayrı bir işareti de var: renkleri ayırt etmekte zorlananlar da oynayabilsin.
import { res, kapla, dokuz } from './moResim.js?v=157';
const RENK = [['#e0483a', '●'], ['#2f7fe0', '◆'], ['#3f9f45', '▲'], ['#f2b01e', '★'], ['#9a52d6', '✚']], S = 6, R = 8, YUMAK = 0, DUGUM = 1, BOMBA = 2;
export const YUMAK_ESIK = [60, 130];
const sec = (n) => Math.floor(Math.random() * n);
export function yumakAsama(n) { // hedef: renk başına kaç yumak
  const renk = n < 2 ? 3 : n < 5 ? 4 : 5, k = Math.min(3, 1 + Math.floor(n / 2)), L = [...Array(renk).keys()].sort(() => Math.random() - .5).slice(0, k);
  return { renk, hedef: Object.fromEntries(L.map((c) => [c, 9 + n * 2 - (k - 1) * 2])), dugum: n < 2 ? 0 : Math.min(8, n * 2 - 1) };
}
export function yumakBaslat({ ov, kur, dongu, ust, sfx, sure, bitir }) {
  const E = kur('<div class="ym-hedef"></div><div class="mo-seri"></div>'), { x } = E, hEl = ov.querySelector('.ym-hedef'), sEl = ov.querySelector('.mo-seri');
  let kalan = sure, puan = 0, asama = 0, A = null, G = [], dur = 0, yazi = null, ip = 0, ipucu = null, yuz = 0, yuzT = 0, toplam = 0, enBuyuk = 0, bitti = false; const efk = [], par = [];
  const yeni = (c, r) => ({ t: YUMAK, k: sec(A.renk), y: r - R - 1 - Math.random() * .4, a: (Math.random() - .5) * .9, v: 0, c });
  const al = (c, r) => (c >= 0 && c < S && r >= 0 && r < R ? G[c][r] : null);
  const grup = (c, r) => { const b = al(c, r); if (!b || b.t !== YUMAK) return []; const g = new Set(), q = [[c, r]]; while (q.length) { const [a, d] = q.pop(), k = a * 10 + d, z = al(a, d); if (!z || z.t !== YUMAK || z.k !== b.k || g.has(k)) continue; g.add(k); q.push([a + 1, d], [a - 1, d], [a, d + 1], [a, d - 1]); } return [...g].map((k) => [Math.floor(k / 10), k % 10]); };
  const enIyi = () => { let b = []; for (let c = 0; c < S; c++) for (let r = 0; r < R; r++) { const g = grup(c, r); if (g.length > b.length) b = g; } return b; };
  const hamleVar = () => enIyi().length >= 3 || G.some((K) => K.some((z) => z.t === BOMBA));
  const karistir = () => { let n = 0; do { for (const K of G) for (const z of K) if (z.t === YUMAK) z.k = sec(n > 20 ? 2 : A.renk); } while (!hamleVar() && ++n < 40); };
  const hedefYaz = () => { hEl.innerHTML = `<b>${asama + 1}. aşama</b>` + Object.entries(A.hedef).map(([k, n]) => `<span class="${n ? '' : 'tamam'}"><i style="background-image:url(img/mo/y${k}.webp)">${RENK[k][1]}</i>${n || '✓'}</span>`).join(''); };
  const kurAsama = () => { A = yumakAsama(asama); G = Array.from({ length: S }, (_, c) => Array.from({ length: R }, (_, r) => yeni(c, r))); for (let i = 0; i < A.dugum; i++) G[sec(S)][2 + sec(R - 2)].t = DUGUM; if (!hamleVar()) karistir(); hedefYaz(); yazi = { s: `${asama + 1}. aşama`, t: 1.3 }; ip = 0; ipucu = null; };
  const olc = () => { const b = Math.min((E.W - 40) / S, (E.H - 262) / R, 78); return { b, x0: (E.W - b * S) / 2, y0: Math.max(140, (E.H - b * R) / 2 + 4) }; };
  const sil = (L, bomba) => { // hücreleri kaldır, komşu düğümleri çöz, üsttekileri indir
    const Q = olc(), sl = new Set(L.map(([c, r]) => c * 10 + r)); if (!bomba) for (const [c, r] of L) for (const [a, d] of [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]]) if (al(a, d)?.t === DUGUM) sl.add(a * 10 + d);
    for (const k of sl) { const c = Math.floor(k / 10), r = k % 10, z = G[c][r]; if (z.t === YUMAK) { toplam++; if (A.hedef[z.k]) A.hedef[z.k]--; } for (let i = 0; i < 5; i++) par.push({ x: Q.x0 + (c + .5) * Q.b, y: Q.y0 + (r + .5) * Q.b, vx: (Math.random() - .5) * 260, vy: -Math.random() * 220, t: .55, c: z.t === YUMAK ? RENK[z.k][0] : '#8a6a4a' }); }
    for (let c = 0; c < S; c++) { const kal = G[c].filter((_, r) => !sl.has(c * 10 + r)), ek = R - kal.length; G[c] = [...Array.from({ length: ek }, (_, r) => { const z = yeni(c, r); z.y = r - ek - .3; return z; }), ...kal]; }
    return sl.size;
  };
  const dokun = (e) => {
    if (dur > 0 || bitti) return; const Q = olc(), c = Math.floor((e.clientX - Q.x0) / Q.b), r = Math.floor((e.clientY - Q.y0) / Q.b), z = al(c, r); if (!z || G.some((K) => K.some((q, i) => q.y < i - .4))) return; ip = 0; ipucu = null;
    const X = Q.x0 + (c + .5) * Q.b, Y = Q.y0 + (r + .5) * Q.b;
    if (z.t === BOMBA) { const L = []; for (let a = c - 1; a <= c + 1; a++) for (let d = r - 1; d <= r + 1; d++) if (al(a, d)) L.push([a, d]); const n = sil(L, true); puan += n; yuz = 1; yuzT = 1.4; efk.push({ x: X, y: Y, t: 0, s: `+${n}`, h: 1 }); sfx.play('hit'); navigator.vibrate?.(50); }
    else { const L = grup(c, r); if (L.length < 3) { z.sal = .3; yuz = 2; yuzT = 1; sfx.play('click'); sEl.textContent = z.t === DUGUM ? 'Düğümü çözmek için yanındaki yumakları patlat' : 'En az 3 aynı renk yan yana olmalı'; return; }
      const n = L.length, p = n - 2 + (n >= 5 ? 2 : 0) + (n >= 7 ? 4 : 0); enBuyuk = Math.max(enBuyuk, n); puan += p; sil(L); if (n >= 5) { yuz = 1; yuzT = 1.4; } efk.push({ x: X, y: Y, t: 0, s: `+${p}`, p: n >= 5 }); sfx.play(n >= 5 ? 'coin' : 'pop'); sEl.textContent = n >= 7 ? `🔥 ${n}'li grup!` : n >= 5 ? `✨ ${n}'li grup!` : '';
      if (n >= 6) { const b = G[c][r]; b.t = BOMBA; } }
    hedefYaz();
    if (Object.values(A.hedef).every((n) => n <= 0)) { dur = 1.5; puan += 8 + asama * 2; kalan = Math.min(sure, kalan + 14); yazi = { s: `Aşama tamam! +14 sn`, t: 1.5 }; sfx.play('levelup'); } else if (!hamleVar()) { karistir(); yazi = { s: 'Karıştırıldı!', t: .9 }; }
  };
  E.c.onpointerdown = dokun; ov._son = () => { if (bitti) return; bitti = true; bitir(puan, {}, `${asama + 1}. aşama · ${toplam} yumak · en büyük grup ${enBuyuk}`); };
  ov._ym = { grup, enIyi, olc, durum: () => ({ puan, asama, kalan, dur, G }) }; kurAsama();
  dongu((dt) => {
    kalan -= dur > 0 ? 0 : dt; ust(kalan, puan); if (kalan <= 0) return ov._son(); if (dur > 0 && (dur -= dt) <= 0) { asama++; kurAsama(); }
    ip += dt; if (ip > 6 && !ipucu) { const g = enIyi(); ipucu = g.length >= 3 ? new Set(g.map(([c, r]) => c * 10 + r)) : null; }
    const { W, H } = E, Q = olc(), T = performance.now() / 1000; const od = res('oda'), cr = res('cerceve'); if (od) kapla(x, od, W, H); else { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f6d9a8'); g.addColorStop(1, '#c98a52'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    yuzT -= dt; const yb = Q.y0 + Q.b * R + 24, yh = Math.min(150, H - yb - 6), yi = res('yavru' + (yuzT > 0 ? yuz : kalan < 10 ? 2 : 0)); if (yi && yh > 62) { const zp = yuzT > 0 && yuz === 1 ? Math.abs(Math.sin(yuzT * 7)) * 12 : 0, w = yh * yi.naturalWidth / yi.naturalHeight; x.fillStyle = 'rgba(50,24,8,.3)'; x.beginPath(); x.ellipse(W / 2, yb + yh - 3, w * .4, 7, 0, 0, 7); x.fill(); x.drawImage(yi, W / 2 - w / 2, yb - zp, w, yh); }
    if (cr) { x.fillStyle = 'rgba(40,18,4,.3)'; yv(Q.x0 - 16, Q.y0 - 10, Q.b * S + 32, Q.b * R + 34, 18); x.fill(); dokuz(x, cr, Q.x0 - 19, Q.y0 - 19, Q.b * S + 38, Q.b * R + 38, 84, 23); } else { x.fillStyle = '#7a4a24'; yv(Q.x0 - 9, Q.y0 - 9, Q.b * S + 18, Q.b * R + 18, 20); x.fill(); x.fillStyle = '#fbeccb'; yv(Q.x0 - 3, Q.y0 - 3, Q.b * S + 6, Q.b * R + 6, 15); x.fill(); } x.fillStyle = 'rgba(160,110,60,.15)'; for (let c = 0; c < S; c++) for (let r = 0; r < R; r++) { yv(Q.x0 + c * Q.b + 2, Q.y0 + r * Q.b + 2, Q.b - 4, Q.b - 4, 10); x.fill(); }
    x.save(); yv(Q.x0 - 3, Q.y0 - 3, Q.b * S + 6, Q.b * R + 6, 15); x.clip();
    for (let c = 0; c < S; c++) for (let r = 0; r < R; r++) { const z = G[c][r]; if (z.y < r) { z.v += 46 * dt; z.y = Math.min(r, z.y + z.v * dt); if (z.y === r) z.v = 0; } z.sal = Math.max(0, (z.sal || 0) - dt); const px = Q.x0 + (c + .5) * Q.b + Math.sin(z.sal * 50) * 4 * (z.sal > 0), py = Q.y0 + (z.y + .5) * Q.b, b = ipucu?.has(c * 10 + r) ? 1 + .07 * Math.sin(T * 8) : 1; top(z, px, py, Q.b * .42 * b, T); }
    x.restore();
    for (let i = par.length - 1; i >= 0; i--) { const p = par[i]; p.t -= dt; if (p.t <= 0) { par.splice(i, 1); continue; } p.vy += 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt; x.fillStyle = p.c; x.globalAlpha = p.t / .55; x.beginPath(); x.arc(p.x, p.y, 5, 0, 7); x.fill(); x.globalAlpha = 1; }
    x.textAlign = 'center'; for (let i = efk.length - 1; i >= 0; i--) { const f = efk[i]; f.t += dt; const k = f.t / .8; if (k >= 1) { efk.splice(i, 1); continue; } x.globalAlpha = 1 - k; if ((f.h || f.p) && res('patlama')) { const z = Q.b * (1.6 + k * (f.h ? 3.4 : 2)); x.drawImage(res('patlama'), f.x - z / 2, f.y - z / 2, z, z * .96); } else if (f.h) { x.strokeStyle = '#ff7a2a'; x.lineWidth = 8; x.beginPath(); x.arc(f.x, f.y, Q.b * (.5 + k * 1.4), 0, 7); x.stroke(); } yaz(f.s, f.x, f.y - k * 46, 30); x.globalAlpha = 1; }
    if (yazi) { yazi.t -= dt; x.globalAlpha = Math.min(1, yazi.t * 2.5); yaz(yazi.s, W / 2, Q.y0 + Q.b * R * .45, 34); x.globalAlpha = 1; if (yazi.t <= 0) yazi = null; }
  });
  function yaz(s, a, b, n) { x.font = `900 ${n}px sans-serif`; x.lineWidth = n / 4.5; x.lineJoin = 'round'; x.strokeStyle = '#5a2c10'; x.strokeText(s, a, b); x.fillStyle = '#fff6d8'; x.fillText(s, a, b); }
  function yv(a, b, w, h, r) { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); }
  function top(z, a, b, r, T) {
    x.save(); x.translate(a, b); x.fillStyle = 'rgba(80,40,10,.22)'; x.beginPath(); x.ellipse(0, r * .86, r * .8, r * .25, 0, 0, 7); x.fill();
    const im = res(z.t === BOMBA ? 'bomba' : z.t === DUGUM ? 'dugum' : 'y' + z.k); if (im) {
      if (z.t === BOMBA) { x.fillStyle = `rgba(255,150,40,${.3 + .22 * Math.sin(T * 7)})`; x.beginPath(); x.arc(0, 0, r * 1.18, 0, 7); x.fill(); const h = r * 2.35, w = h * im.naturalWidth / im.naturalHeight; x.drawImage(im, -w * .44, -h * .58, w, h); }
      else { x.save(); if (z.t === YUMAK) x.rotate(z.a); x.drawImage(im, -r, -r, r * 2, r * 2); x.restore(); if (z.t === YUMAK) { x.font = `900 ${r * .84}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = r * .2; x.strokeStyle = 'rgba(30,10,10,.6)'; x.strokeText(RENK[z.k][1], 0, r * .05); x.fillStyle = '#fff'; x.fillText(RENK[z.k][1], 0, r * .05); x.textBaseline = 'alphabetic'; } }
      x.restore(); return; }
    if (z.t === BOMBA) { x.fillStyle = `rgba(255,150,40,${.35 + .2 * Math.sin(T * 7)})`; x.beginPath(); x.arc(0, 0, r * 1.15, 0, 7); x.fill(); x.fillStyle = '#2b2b38'; x.beginPath(); x.arc(0, 0, r * .92, 0, 7); x.fill(); x.fillStyle = '#ffd23c'; x.font = `900 ${r}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('✹', 0, r * .06); x.textBaseline = 'alphabetic'; }
    else { const c = z.t === DUGUM ? '#8f7a63' : RENK[z.k][0], g = x.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, c); g.addColorStop(1, c); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill();
      x.save(); x.clip(); x.rotate(z.a); x.strokeStyle = 'rgba(255,255,255,.34)'; x.lineWidth = r * .09; for (let i = -2; i <= 2; i++) { x.beginPath(); x.ellipse(i * r * .34, 0, r * .3, r * 1.05, .5, 0, 7); x.stroke(); } x.restore();
      if (z.t === DUGUM) { x.strokeStyle = '#4a3522'; x.lineWidth = r * .2; x.lineCap = 'round'; x.beginPath(); x.moveTo(-r * .5, -r * .5); x.lineTo(r * .5, r * .5); x.moveTo(r * .5, -r * .5); x.lineTo(-r * .5, r * .5); x.stroke(); }
      else { x.font = `900 ${r * .86}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = r * .16; x.strokeStyle = 'rgba(60,20,10,.55)'; x.strokeText(RENK[z.k][1], 0, r * .05); x.fillStyle = '#fff'; x.fillText(RENK[z.k][1], 0, r * .05); x.textBaseline = 'alphabetic'; } }
    x.restore();
  }
}
