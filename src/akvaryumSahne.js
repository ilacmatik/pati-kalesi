// v173: akvaryumun tam ekran sahnesi. Zemin resim (varsa video), balıklar tek resimden dilim dilim bükülerek yüzer.
import { sim } from './simge.js?v=184';
import { RES, ITEMS } from './data.js?v=184';
import { Akv3 } from './akvaryum3.js?v=184';
import { vidAcik, vidYol } from './vidKart.js?v=184';
import { BALIK_TUR, RENK, EKIPMAN, SUSLER, TUZ_BEDEL, haftaBalik, AKV_ODUL, YEM_BEDEL, YEM_AL, ILAC_BEDEL, BALIK_SV, USTA_SON, svSaat } from './akvaryum.js?v=184';

const kis = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), PI2 = Math.PI * 2, say = (n) => Math.round(n).toLocaleString('tr-TR');
const SIM = { dukkan: 'sepet', bakim: 'alet', hasta: 'sargi', uyari: 'unlem' }, yolu = (k) => k === 'i-balik' ? 'img/akv/japon.webp' : k === 'i-ac' ? 'img/akv/i-yem.webp' : k === 'i-yavru' ? 'img/akv/i-kalp.webp' : k === 'i-sus' ? 'img/akv/s-mercan.webp' : k.startsWith('i-') && SIM[k.slice(2)] ? `img/sim/${SIM[k.slice(2)]}.webp` : `img/akv/${k}.webp`;
const IMG = {}, resim = (k) => { if (!IMG[k]) { const i = (IMG[k] = new Image()); i.src = yolu(k); } return IMG[k].complete && IMG[k].naturalWidth ? IMG[k] : null; };
const RENKLI = {}; // renk çeşitleri bir kez boyanır (ctx.filter her telefonda yok)
export function boyali(t, c) {
  const i = resim(t); if (!i || !c) return i; const k = t + c; if (RENKLI[k]) return RENKLI[k];
  const cv = document.createElement('canvas'), w = (cv.width = i.naturalWidth), h = (cv.height = i.naturalHeight), x = cv.getContext('2d'); x.drawImage(i, 0, 0);
  x.globalCompositeOperation = 'color'; x.globalAlpha = .85; x.fillStyle = { altin: '#f7b21c', gece: '#5a45e0', gul: '#ff5a9e' }[c]; x.fillRect(0, 0, w, h); x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; x.drawImage(i, 0, 0); return (RENKLI[k] = cv);
}
const IC = (k) => `<img class="aq-ic" src="${yolu('i-' + k)}" alt="">`;

export function akvaryumAc({ game, sfx, ui }) {
  if (document.querySelector('.akv')) return; const e = game.eco; e.akvTick(); game.paused = true; game.mini = true;
  const ov = document.createElement('div'); ov.className = 'akv'; const hafif = !vidAcik();
  ov.innerHTML = `<img class="aq-zemin" src="img/akv/zemin.webp" alt=""><canvas></canvas><div class="aq-ust"><button data-k="cik" aria-label="Akvaryumdan çık"><img src="img/mo/i-carpi.webp" alt=""></button><div class="aq-gos"></div><span class="aq-inci">${IC('inci')}<b></b></span></div><button class="aq-oda" data-k="oda"></button><div class="aq-mesaj" role="status"></div><div class="aq-kart"></div><div class="aq-alt"></div><div class="aq-ogr"></div><div class="aq-sayfa"></div>`;
  document.body.appendChild(ov); const q = (s) => ov.querySelector(s), c = q('canvas'), x = c.getContext('2d'); let oda = 0, W = 0, H = 0, raf = 0, son = performance.now(), T = 0, arac = '', sayfa = '', sec = 0, eT = 0, kapali = false;
  let z = { x: 0, y: 0, w: 1, h: 1 }; const Z = 1080 / 1920;
  const cam = document.createElement('canvas'), cx = cam.getContext('2d'); const CW = 360, CH = 640; cam.width = CW; cam.height = CH; let camV = -1;
  const olcu = () => { const r = Math.min(hafif ? 1.5 : 2, devicePixelRatio || 1); W = ov.clientWidth; H = ov.clientHeight; c.width = W * r; c.height = H * r; x.setTransform(r, 0, 0, r, 0, 0); z = W / H > Z ? { w: W, h: W / Z } : { h: H, w: H * Z }; z.x = (W - z.w) / 2; z.y = H - z.h; }; olcu(); addEventListener('resize', olcu);
  if (!hafif) { const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.className = 'aq-zemin'; v.onplaying = () => v.classList.add('var'); v.onerror = () => v.remove(); v.src = vidYol('akvaryum'); q('.aq-zemin').after(v); v.play().catch(() => {}); }
  const mesaj = (s) => { const m = q('.aq-mesaj'); m.innerHTML = sim(s); m.classList.add('var'); clearTimeout(m._t); m._t = setTimeout(() => m.classList.remove('var'), 2600); };
  // ---- su alanı: üst çubuğun altından kuma kadar
  const ust = () => 112, dip = () => H - 118, kum = () => (U3 ? Math.min(dip(), H * .84) : Math.min(dip(), z.y + z.h * .86));
  let U3 = null, uc3 = false; if (game.kalite !== 'endusuk' && game.renderer) { try { U3 = new Akv3(game, { kabarcik: (o) => { const p = U3.ekranda(o); kab.push({ x: p[0] + rnd(-8, 8), y: p[1], r: rnd(2, 5), v: rnd(50, 90), f: rnd(0, 6) }); } }); U3.susler(e.akv.sus || {}); U3.kur(false).then(() => { if (kapali) return; uc3 = true; ov.classList.add('uc3'); q('video.aq-zemin')?.remove(); }).catch((h) => { window.pkHata?.(h, 'akvaryum3'); U3?.kapat(); U3 = null; }); } catch (h) { window.pkHata?.(h, 'akvaryum3'); U3?.kapat?.(); U3 = null; } }
  const F = new Map(), yem = [], kab = [], par = [], pis = [], inci = []; let parmak = null, girdap = 0, motorDon = 0;
  const yeniF = (f) => { const T0 = BALIK_TUR[f.t]; return { id: f.id, x: rnd(W * .2, W * .8), y: T0.dip ? kum() - rnd(4, 40) : rnd(ust() + 60, kum() - 60), vx: 0, vy: 0, yon: Math.random() < .5 ? -1 : 1, don: 0, faz: rnd(0, 6), hx: 0, hy: 0, ht: 0, z: rnd(.78, 1.08), don2: 0, agiz: 0 }; };
  const buOda = (f) => !!BALIK_TUR[f.t].tz === !!oda, esle = () => { for (const f of e.akv.b) if (!F.has(f.id) && buOda(f)) F.set(f.id, yeniF(f)); for (const id of [...F.keys()]) { const f = e.akvBalik(id); if (!f || !buOda(f)) F.delete(id); } };
  const odaya = (o) => { if (oda === o) return; oda = o; ov.classList.toggle('tuz', !!o); sec = 0; yem.length = 0; F.clear(); esle(); if (uc3) { uc3 = false; q('.aq-perde')?.remove(); const p = document.createElement('div'); p.className = 'aq-perde'; ov.appendChild(p); U3.kur(!!o).then(() => { uc3 = !!U3; p.classList.add('git'); setTimeout(() => p.remove(), 450); }, () => p.remove()); } kartCiz(); gosterge(); }, odaCiz = () => { const b = q('.aq-oda'), h = e.akv.tz ? `<img src="img/akv/${oda ? 'japon' : 'palyaco'}.webp" alt=""><b>${oda ? 'Tatlı su' : 'Tuzlu su'}</b>` : ''; if (b._h !== h) { b._h = h; b.innerHTML = h; b.style.display = h ? '' : 'none'; } };
  const boy = (f) => { const t = BALIK_TUR[f.t]; return Math.min(W, H * .62) * t.boy * 1.28 * e.akvBoy(f) * (e.akv.sepet === f.id ? Math.min(1, .16 / t.boy) : 1); };
  const sepetY = () => ({ x: W * .78, y: ust() + 82, w: 116, h: 129 });
  const motorY = () => ({ x: W - 40, y: kum() - H * .30, w: 74, h: 100 });
  const isitY = () => ({ x: 26, y: kum() - H * .27, h: 118 }), kabukY = () => ({ x: W * .3, y: kum() - 2, w: 62 });

  // ---- davranış
  function yuz(f, P, dt) {
    const tur = BALIK_TUR[f.t], L = boy(f), sepette = e.akv.sepet === f.id, urk = e.akvUrken(f); let hiz = (tur.boy > .22 ? 24 : tur.agir ? 11 : 32) * (f.h ? .35 : 1) * (urk ? 1.5 : 1) * (.6 + .4 * Math.min(1, f.tok / 50));
    let hedefVar = null, A = null; P.on3 = false; P.agiz = Math.max(0, P.agiz - dt * 3);
    if (sepette) { const S = sepetY(); if (P.ht <= 0) { P.hx = S.x + rnd(-18, 18); P.hy = S.y + rnd(-10, 14); P.ht = rnd(2, 4); } hiz = Math.hypot(P.x - S.x, P.y - S.y) > 34 ? 130 : 10; }
    else {
      if (!f.h && f.tok < 97) { let m = 1e9; for (const y of yem) { const d = Math.hypot(y.x - P.x, y.y - P.y); if (d < m && d < W * .9) { m = d; A = y; } } }
      if (A) { P.hx = A.x - Math.sign(A.x - P.x || 1) * Math.min(L * .38, Math.abs(A.x - P.x)); P.hy = A.y; P.ht = .3; hiz = f.tok < 40 ? 150 : 105; hedefVar = 1; P.on3 = true; }
      else if (parmak && !arac && !f.h && !urk && !tur.dip) { const a = P.faz * 2; P.hx = parmak.x + Math.cos(a) * 58; P.hy = parmak.y + Math.sin(a) * 40; P.ht = .4; hiz = 70; }
      else if (P.ht <= 0) {
        if (f.h) { P.hx = kis(P.x + rnd(-60, 60), 40, W - 40); P.hy = kum() - 30; } else if (urk) { P.hx = Math.random() < .5 ? rnd(24, 60) : rnd(W - 60, W - 24); P.hy = rnd(H * .5, kum() - 30); } else if (tur.dip) { P.hx = rnd(40, W - 40); P.hy = kum() - (Math.random() < .15 ? rnd(80, 200) : rnd(2, 22)); }
        else { const s = tur.suru && [...F.values()].find((o) => o.id !== P.id && e.akvBalik(o.id)?.t === f.t); if (s && Math.random() < .75) { P.hx = kis(s.hx + rnd(-46, 46), 30, W - 30); P.hy = kis(s.hy + rnd(-34, 34), ust() + 30, kum() - 30); } else { P.hx = rnd(30, W - 30); P.hy = rnd(ust() + 40, kum() - 40); } }
        P.ht = rnd(2.4, 6); if (Math.random() < .25 && !urk) P.ht += 1.5;
      }
    }
    P.ht -= dt; const dx = P.hx - P.x, dy = P.hy - P.y, d = Math.hypot(dx, dy) || 1, yav = Math.min(1, d / 60), k = 1 - Math.exp(-dt * (hedefVar ? 4 : 1.5));
    P.vx += (dx / d * hiz * yav - P.vx) * k; P.vy += (dy / d * hiz * yav * .75 - P.vy) * k;
    if (!sepette) for (const o of F.values()) if (o !== P) { const ax = P.x - o.x, ay = P.y - o.y, r = Math.hypot(ax, ay) || 1; if (r < L * .42) { P.vx += ax / r * 16 * dt * 3; P.vy += ay / r * 22 * dt * 3; } }
    P.x += P.vx * dt; P.y += P.vy * dt; if (!sepette) { P.x = kis(P.x, L * .36, W - L * .36); P.y = kis(P.y, ust() + 14, kum()); }
    if (Math.abs(P.vx) > 4) P.yon = P.vx > 0 ? 1 : -1; P.don += (P.yon - P.don) * (1 - Math.exp(-dt * (hedefVar ? 11 : 6))); const sur = Math.hypot(P.vx, P.vy); P.faz += dt * (3.2 + sur * .085); P.sur = sur; P.kr = ((P.kr ?? rnd(0, 24)) + dt * (f.h ? 6 : Math.min(38, 11 + sur * .19)) * (tur.boy > .22 ? .8 : 1.1)) % 24; P.eg = (P.eg || 0) + (kis(P.vy / (Math.abs(P.vx) + 26), -.6, .6) * (f.h ? .2 : 1) - (P.eg || 0)) * (1 - Math.exp(-dt * 5));
    if (A && Math.abs(A.y - P.y) < Math.max(13, L * .2) && Math.abs(A.x - P.x) < L * .5 + 6) { yem.splice(yem.indexOf(A), 1); if (e.akvYedi(f.id)) { P.agiz = 1; sfx.play('pickup'); for (let i = 0; i < 3; i++) kab.push({ x: A.x, y: A.y, r: rnd(1.5, 3), v: rnd(26, 46), f: rnd(0, 6) }); if (f.tok > 90) par.push({ x: P.x, y: P.y - L * .3, t: 0, s: '❤' }); } }
  }
  // resim sola bakar. Kuyruk ve yüzgeç hareketi Flow videosundan alınmış 24 karedir; hızlı yüzen balıkta kareler hızlanır
  function ciz(f, P) {
    if (uc3) { const im = resim(f.t); if (im) isaret(f, P, boy(f) * P.z, boy(f) * P.z * im.naturalHeight / im.naturalWidth); return; }
    const ks = BALIK_TUR[f.t].tz ? null : boyali('y-' + f.t, f.c), im = ks || boyali(f.t, f.c); if (!im) return; const iw = (im.naturalWidth || im.width) / (ks ? 6 : 1), ih = (im.naturalHeight || im.height) / (ks ? 4 : 1), L = boy(f) * P.z, h = L * ih / iw, s = P.don, k = Math.floor(P.kr || 0) % 24;
    x.save(); x.translate(P.x, P.y + Math.sin(P.faz * .35) * 2.5); x.rotate((P.eg || 0) * P.yon + (f.h ? .5 : 0)); x.scale(-(Math.abs(s) < .16 ? (s < 0 ? -.16 : .16) : s), 1); if (P.agiz) x.scale(1 + P.agiz * .05, 1 - P.agiz * .03); x.globalAlpha = f.h ? .85 : 1;
    if (ks) x.drawImage(im, k % 6 * iw, Math.floor(k / 6) * ih, iw, ih, -L / 2, -h / 2, L, h); else x.drawImage(im, -L / 2, -h / 2, L, h);
    x.restore(); x.globalAlpha = 1; isaret(f, P, L, h);
  }
  function isaret(f, P, L, h) {
    // küçük işaretler: aç, hasta, yavru bekliyor
    const im2 = f.h ? 'hasta' : f.g ? 'yavru' : f.tok < 25 ? 'ac' : ''; if (im2) { const by = P.y - h / 2 - 15 + Math.sin(T * 3) * 2, i = resim('i-' + im2); x.fillStyle = f.h ? '#d3402c' : f.g ? '#e0589a' : '#fff6df'; x.beginPath(); x.arc(P.x, by, 13, 0, PI2); x.fill(); x.lineWidth = 2; x.strokeStyle = '#fff'; x.stroke(); if (i) x.drawImage(i, P.x - 9, by - 9, 18, 18); }
    if (sec === f.id) { x.strokeStyle = 'rgba(255,240,160,.95)'; x.lineWidth = 2.5; x.setLineDash([7, 6]); x.lineDashOffset = -T * 16; x.beginPath(); x.ellipse(P.x, P.y, L * .62, Math.max(h * .62, 22), 0, 0, PI2); x.stroke(); x.setLineDash([]); }
  }
  // ---- cam yosunu: silinen yer hemen açılır, ekonomi yüzdesi silinen alana göre düşer
  function yosunKur() { const n = e.akv.cam, im = resim('yosun'); if (!im) { camV = -9; return; } camV = n; cx.globalCompositeOperation = 'source-over'; cx.clearRect(0, 0, CW, CH); let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647), ad = Math.round(n * 1.5);
    for (let i = 0; i < ad; i++) { const kn = i < 40 || r() < .5, a = r() ** 1.6, X = (kn ? (r() < .5 ? a * .16 : 1 - a * .16) : r()) * CW, Y = r() * CH, w = (.07 + r() * .11) * CW, h = w * im.naturalHeight / im.naturalWidth; cx.save(); cx.translate(X, Y); cx.rotate(r() * 6.28); cx.globalAlpha = .38 + r() * .4; cx.drawImage(im, -w / 2, -h / 2, w, h); cx.restore(); } }
  function pisKur() { const n = Math.round(e.akv.dip * .34); while (pis.length < n) pis.push({ x: rnd(16, W - 16), y: kum() + rnd(-6, Math.max(8, dip() - kum() + 6)), r: rnd(9, 17), a: rnd(-.25, .25) }); while (pis.length > n) pis.pop(); }
  function inciKur() { const n = Math.min(14, Math.floor(e.akv.bir)); while (inci.length < n) inci.push({ x: rnd(W * .14, W * .74), y: kum() + rnd(-4, 16), t: rnd(0, 6), y0: 0 }); while (inci.length > n) inci.pop(); }
  yosunKur(); pisKur(); inciKur(); esle();
  function motorCiz() {
    const M = motorY(), im = resim('i-motor'); if (im) { const h = M.h, w = h * im.naturalWidth / im.naturalHeight; x.save(); x.translate(M.x, M.y); x.scale(-1, 1); x.drawImage(im, -w / 2, -h / 2, w, h); x.restore(); }
    const I = isitY(), ii = resim('i-isitici'); if (ii) { const w = I.h * ii.naturalWidth / ii.naturalHeight; x.drawImage(ii, I.x - w / 2, I.y - I.h / 2, w, I.h); const a = .16 + .07 * Math.sin(T * 2), g = x.createRadialGradient(I.x, I.y - 10, 2, I.x, I.y - 10, 52); g.addColorStop(0, `rgba(255,150,50,${a})`); g.addColorStop(1, 'rgba(255,150,50,0)'); x.fillStyle = g; x.fillRect(I.x - 52, I.y - 62, 104, 104); }
    const guc = 1 - e.akv.tik / 130; if (Math.random() < guc * .2) kab.push({ x: M.x - 30, y: M.y + 4, r: rnd(1.4, 4), v: rnd(40, 80), f: rnd(0, 6), vx: -rnd(18, 60) * guc });
    if (e.akv.tik >= 60) { const i = resim('i-uyari'); x.fillStyle = '#d3402c'; x.beginPath(); x.arc(M.x - 14, M.y - M.h / 2 - 12, 13, 0, PI2); x.fill(); if (i) x.drawImage(i, M.x - 23, M.y - M.h / 2 - 21, 18, 18); }
  }
  function kare(n) {
    if (kapali) return; raf = requestAnimationFrame(kare); if (document.hidden) { son = n; return; } if (hafif && n - son < 30) return; adim(Math.min(.05, (n - son) / 1000)); son = n;
  }
  function adim(dt) {
    T += dt; ov._dersTick?.(dt); if ((eT -= dt) <= 0) { eT = 1; e.akvTick(); if (camV < -1 || e.akv.cam - camV > 4) yosunKur(); pisKur(); inciKur(); esle(); gosterge(); for (const v of e.events?.splice?.(0) || []) if (v.type === 'akv') olay(v); else (ov._ev ??= []).push(v); }
    x.clearRect(0, 0, W, H); const A = e.akv;
    const Kr = resim('kir'), Kb2 = resim('kabarcik'); if (Kr) for (const p of pis) { const w = p.r * 2, h = w * Kr.naturalHeight / Kr.naturalWidth; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.drawImage(Kr, -w / 2, -h / 2, w, h); x.restore(); }
    motorCiz(); const Im = resim('i-inci'), Kb = resim('i-kabuk'); if (Kb) { const K = kabukY(), h = K.w * Kb.naturalHeight / Kb.naturalWidth; x.drawImage(Kb, K.x - K.w / 2, K.y - h * .7, K.w, h); }
    for (const p of inci) { const y = p.y + Math.sin(T * 2 + p.t) * 2; if (Im) x.drawImage(Im, p.x - 13, y - 13, 26, 26); const a = .5 + .5 * Math.sin(T * 3 + p.t); x.fillStyle = `rgba(255,255,255,${a * .8})`; x.fillRect(p.x + 5, y - 9, 2, 7); x.fillRect(p.x + 2.5, y - 6.5, 7, 2); }
    const S0 = e.akvBalik(A.sepet), S = S0 && buOda(S0) ? S0 : null; if (S || arac === 'sepet') sepetCiz(0);
    const L = [...F.values()].sort((a, b) => a.z - b.z); for (const P of L) { const f = e.akvBalik(P.id); if (f) { yuz(f, P, dt); ciz(f, P); } } if (S || arac === 'sepet') sepetCiz(1);
    for (let i = yem.length - 1; i >= 0; i--) { const y = yem[i]; y.t += dt; const Y = kum() + 8; if (y.y < Y) { y.v = Math.min(y.t < 1.2 ? 9 : 26, y.v + dt * 20); y.y += y.v * dt; y.x += Math.sin(T * 2 + y.f) * 9 * dt; } else if ((y.d = (y.d || 0) + dt) > 9) { yem.splice(i, 1); e.akvCurudu(); continue; } x.save(); x.translate(y.x, y.y); x.rotate(y.f + T); const pi = resim('p-' + y.c); if (pi) x.drawImage(pi, -6.5, -5, 13, 13 * pi.naturalHeight / pi.naturalWidth); x.restore(); }
    if (Math.random() < dt * 1.6) kab.push({ x: rnd(0, W), y: kum(), r: rnd(1, 3), v: rnd(24, 44), f: rnd(0, 6) });
    for (let i = kab.length - 1; i >= 0; i--) { const b = kab[i]; b.y -= b.v * dt; b.x += Math.sin(T * 3 + b.f) * 12 * dt + (b.vx || 0) * dt; if (b.vx) b.vx *= 1 - dt * 1.5; if (b.y < ust() - 60) { kab.splice(i, 1); continue; } if (Kb2) x.drawImage(Kb2, b.x - b.r * 1.3, b.y - b.r * 1.3, b.r * 2.6, b.r * 2.6); } if (kab.length > 130) kab.splice(0, 30);
    if (uc3) { for (const P of L) { const f = e.akvBalik(P.id); if (f) U3.balik(f, P, boy(f) * P.z * 1.08, boyali, dt); } U3.ciz(dt, kum(), A.su / 100); }
    // bulanık su
    const su = A.su / 100; if (su > .05) { x.fillStyle = `rgba(92,112,44,${su * su * .1 + su * .3})`; x.fillRect(0, 0, W, H); }
    if (A.cam > 1) x.drawImage(cam, 0, 0, W, H);
    if (girdap > 0) { girdap -= dt; const u = 1 - girdap / 2.6; x.fillStyle = `rgba(200,240,250,${Math.sin(u * Math.PI) * .42})`; x.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) kab.push({ x: rnd(0, W), y: rnd(H * .3, kum()), r: rnd(1.5, 5), v: rnd(90, 190), f: rnd(0, 6) }); }
    for (let i = par.length - 1; i >= 0; i--) { const p = par[i]; p.t += dt; if (p.t > 1.1) { par.splice(i, 1); continue; } x.globalAlpha = 1 - p.t / 1.1; if (p.im) { const m = resim(p.im), k = Math.min(1, p.t * 1.4), X = p.x + (W - 46 - p.x) * k * k, Y = p.y + (30 - p.y) * k * k; if (m) x.drawImage(m, X - 13, Y - 13, 26, 26); } else { const m = resim('i-kalp'); if (m) x.drawImage(m, p.x - 9, p.y - p.t * 34 - 9, 18, 18); } x.globalAlpha = 1; }
    if (parmak && (arac === 'sunger' || arac === 'dip')) { const i = resim(arac === 'dip' ? 'i-dip' : 'i-sunger'); if (i) { const w = 74, h = w * i.naturalHeight / i.naturalWidth; x.save(); x.translate(parmak.x, parmak.y - (arac === 'dip' ? 26 : 0)); x.rotate(arac === 'sunger' ? Math.sin(T * 14) * .12 : 0); x.drawImage(i, -w / 2, -h / 2, w, h); x.restore(); } }
  }
  function sepetCiz(on) { const S = sepetY(), im = resim('i-sepet'); if (!im) return; x.globalAlpha = on ? .8 : .45; x.drawImage(im, S.x - S.w / 2, S.y - S.h / 2, S.w, S.h); x.globalAlpha = 1; }
  function olay(v) { const ad = BALIK_TUR[v.f.t].ad; if (v.k === 'dogum') { mesaj(`${v.n} yavru ${ad} doğdu!${v.nadir ? ' Nadir renk çıktı!' : ''}`); sfx.play('win'); } else mesaj(`${ad} hastalandı, dokun ve ilaç ver`); if (sayfa) sayfaCiz(); }

  // ---- üst göstergeler ve alt araçlar
  let gS = ''; function gosterge() {
    const A = e.akv, tok = A.b.reduce((a, f) => a + f.tok, 0) / Math.max(1, A.b.length), tem = e.akvTemiz(), mut = A.b.reduce((a, f) => a + e.akvMutlu(f), 0) / Math.max(1, A.b.length) * 100, g = [['yem', 'Tokluk', tok], ['su', 'Temizlik', tem], ['kalp', 'Mutluluk', mut]].map(([k, ad, v]) => `<div class="${v < 35 ? 'dus' : v < 65 ? 'ort' : ''}">${IC(k)}<span><small>${ad}</small><u><i style="width:${Math.round(v)}%"></i></u></span></div>`).join('');
    if (g !== gS) { gS = g; q('.aq-gos').innerHTML = g; } const n = String(A.inci); if (q('.aq-inci b').textContent !== n) q('.aq-inci b').textContent = n; odaCiz(); altCiz();
  }
  const ustaHazir = () => Object.keys(e.akv.us || {}).some((t) => { const c = e.akvUstaBedel(t); return c && e.akv.us[t].p >= c.puan && e.akv.inci >= c.inci; }), sure = (ms) => { const d = Math.max(1, Math.ceil(ms / 6e4)); return d >= 60 ? `${Math.floor(d / 60)} sa${d % 60 ? ` ${d % 60} dk` : ''}` : `${d} dk`; };
  let aS = ''; function altCiz() {
    const A = e.akv, L = [['yem', 'Yem', A.yem, A.b.some((f) => f.tok < 40)], ['sunger', 'Camı sil', 0, A.cam > 35], ['dip', 'Dibi çek', 0, A.dip > 35], ['su', 'Suyu değiş', 0, A.su > 40]].map(([k, ad, n, d]) => `<button data-k="arac" data-v="${k}" class="${arac === k ? 'secili' : ''}">${IC(k)}<b>${ad}</b>${n ? `<i class="say">${n}</i>` : ''}${d ? '<i class="nk"></i>' : ''}</button>`).join('') + [['balik', 'Balıklar', A.b.some((f) => f.h) || ustaHazir()], ['dukkan', 'Dükkân', false]].map(([k, ad, d]) => `<button data-k="sayfa" data-v="${k}" class="mor">${IC(k)}<b>${ad}</b>${d ? '<i class="nk"></i>' : ''}</button>`).join('');
    if (L !== aS) { aS = L; q('.aq-alt').innerHTML = L; }
  }
  // ---- sayfalar
  const bedel = (C) => `<span class="aq-bd">${Object.entries(C).map(([k, n]) => k === 'inci' ? `<em class="${e.akv.inci < n ? 'yok' : ''}">${IC('inci')}${n}</em>` : `<em class="${(e.res[k] || 0) < n ? 'yok' : ''}"><img src="${RES[k].img}" alt="${RES[k].ad}">${say(n)}</em>`).join('')}</span>`;
  const btn = (k, v, ad, ok = true, ek = '') => `<button class="aq-btn ${ek}" data-k="${k}" data-v="${v}" ${ok ? '' : 'disabled'}>${ad}</button>`;
  const SEK = { balik: ['Balıklarım', () => {
    const A = e.akv; return `<p class="aq-oz"><b>${e.akvDolu()}/${e.akvYer()}</b> yer dolu${A.tz ? `, tuzlu suda <b>${e.akvDolu(1)}/${e.akvYer(1)}</b>` : ''} · günde <b>${e.akvGunluk().toFixed(1).replace('.', ',')}</b> inci</p>${(() => { const t = haftaBalik(), n = A.b.filter((f) => f.t === t).length; return `<div class="aq-hb"><img src="img/akv/${t}.webp" alt=""><span><small>Haftanın balığı</small><b>${BALIK_TUR[t].ad}</b></span><em>${n ? 'İnci +%50' : 'Al, inci +%50'}</em></div>`; })()}${(() => { const H = e.akvHedef(); return H ? `<button class="aq-hed" data-k="sayfa" data-v="bakim">${IC('tank')}<span><small>Akvaryumu büyütmek için</small><b>${H.ad}</b></span><em class="${H.ok ? 'tm' : ''}">${H.ok ? 'Tamam' : `${H.v}/${H.n}`}</em></button>` : ''; })()}<div class="aq-lis">${A.b.map((f) => { const t = BALIK_TUR[f.t], u = e.akvUrken(f), y = e.yetiskin(f); return `<button data-k="sec" data-v="${f.id}"><img src="img/akv/${f.t}.webp" alt="" ${f.c ? `style="filter:${RENK[f.c].f}"` : ''}><s>Sv ${e.akvSv(f)}</s><b>${f.c ? RENK[f.c].ad + ' ' : ''}${t.ad}</b><u><i style="width:${f.tok}%" class="${f.tok < 25 ? 'az' : ''}"></i></u><small class="${f.h || u ? 'kotu' : f.g ? 'pembe' : ''}">${f.h ? 'Hasta' : u ? 'Ürküyor' : f.g ? (A.sepet === f.id ? 'Sepette' : 'Yavru bekliyor') : !y ? 'Yavru' : f.tok < 25 ? 'Aç' : 'Mutlu'}</small></button>`; }).join('')}</div>`; }],
  yavru: ['Yavru', () => {
    const A = e.akv, N = Date.now(), T = Object.keys(BALIK_TUR).filter((t) => A.b.some((f) => f.t === t) || A.us?.[t]);
    return `<p class="aq-oz">Çift yavrular, fazlasını göle salarsın. Göl puanı o türün ustalığını, ustalık da incisini artırır.</p><div class="aq-yav">${T.map((t) => { const B = BALIK_TUR[t], C = e.akvCift(t, N), g = A.b.find((f) => f.t === t && f.g), l = e.akvUsta(t), c = e.akvUstaBedel(t), p = A.us?.[t]?.p || 0, eks = C.L.filter((q) => !q[1]);
      return `<div><div class="ust"><img src="img/akv/${t}.webp" alt=""><div><b>${B.ad}</b><small class="yz">${'★'.repeat(l)}<i>${'★'.repeat(USTA_SON - l)}</i>${l ? ` inci +%${l * 6}` : ''}</small><small>${g ? `${g.es?.n || 1} yavru, ${sure(g.g - N)} sonra` : C.ok ? `${e.akvYavruSay(C.a, C.b)} yavru · ${sure(e.akvSure(t))} · nadir %${Math.round(e.akvRenkSans(t) * 100)}` : `<span class="kotu">${eks[0][2] ? `${sure(eks[0][2])} dinlenecekler` : eks[0][0]}</span>`}</small></div>${g ? btn('vazgec', g.id, 'Vazgeç', true, 'gri') : btn('esle', t, 'Eşleştir', C.ok)}</div><div class="alt">${c ? `<span><u><i style="width:${Math.min(100, p / c.puan * 100)}%"></i></u><small>Göl puanı ${p}/${c.puan}</small></span>${btn('usta', t, `Ustalaş ${IC('inci')}${c.inci}`, p >= c.puan && A.inci >= c.inci)}` : '<small>Ustalık tamam</small>'}</div></div>`; }).join('')}</div>`; }],
  dukkan: ['Balık al', () => `<div class="aq-duk">${Object.entries(BALIK_TUR).map(([k, t]) => { const kil = e.akvKilit(k), C = e.akvFiyat(k), u = e.akvUyari(k), yer = e.akvBos(k) >= t.yer, para = C.inci ? e.akv.inci >= C.inci : e.canAfford(C); return `<div class="${kil ? 'kil' : ''}"><img src="img/akv/${k}.webp" alt=""><div><b>${t.ad}</b><small>${t.huy}</small><small class="bil">${t.yer} yer · günde ${String(t.inci).replace('.', ',')} inci</small>${u.length && !kil ? `<small class="kotu">Anlaşamaz: ${u.join(', ')}</small>` : ''}</div><span>${kil ? `<em class="kl">${kil}</em>` : bedel(C) + btn('al', k, yer ? 'Al' : 'Yer yok', yer && para)}</span></div>`; }).join('')}</div>`],
  odul: ['İnci ödülleri', () => `<p class="aq-oz"><b>${e.akv.inci}</b> incin var. Haklar her gün yenilenir.</p><div class="aq-odl">${Object.entries(AKV_ODUL).map(([k, o]) => { const kl = e.akvOdulKalan(k), kil = o.kale > e.w.castle, im = { h5: ITEMS.h5.img, h60: ITEMS.h60.img, parca: ITEMS.parca.img, anahtar: ITEMS.anahtar.img, altin: 'img/ocak/altin.webp', kristal: RES.kristal.img }[k]; return `<div class="${kil ? 'kil' : ''}"><img src="${im}" alt=""><b>${o.ad}</b><small>${kil ? `${o.kale}. kalede` : kl ? `Bugün ${kl} hak` : 'Yarın yenilenir'}</small>${btn('odul', k, `${IC('inci')}${o.inci}`, !kil && kl > 0 && e.akv.inci >= o.inci)}</div>`; }).join('')}</div>`],
  sus: ['Süsler', () => { const S = e.akv.sus || {}, n = Object.keys(S).length; return `<p class="aq-oz">Her süs inciyi %1 artırır. ${n ? `Şimdi <b>+%${n}</b>. ` : ''}Aldığını istediğinde kaldırırsın.</p><div class="aq-odl">${Object.entries(SUSLER).map(([k, s]) => { const v = k in S; return `<div class="${v && !S[k] ? 'kil' : ''}"><img class="by" src="img/akv/s-${k}.webp" alt=""><b>${s.ad}</b>${btn('sus', k, v ? (S[k] ? 'Kaldır' : 'Koy') : `${IC('inci')}${s.b.inci}`, v || e.akv.inci >= s.b.inci, v ? 'gri' : '')}</div>`; }).join('')}</div>`; }],
  bakim: ['Bakım', () => { const A = e.akv, tk = e.akvTuzKilit(), { inci: ti, ...tc } = TUZ_BEDEL; return `<div class="aq-bak">${A.tz ? '' : `<div><img class="aq-ic" src="img/akv/palyaco.webp" alt=""><div><b>Tuzlu su tankı</b><small>Mercan resifi ve 6 yeni balık. İki palyaço balığı hediye</small></div><span>${tk ? `<em class="kl">${tk}</em>` : bedel(TUZ_BEDEL) + btn('tuz', 1, 'Kur', A.inci >= ti && e.canAfford(tc))}</span></div>`}<div>${IC('yem')}<div><b>Balık yemi <u>${A.yem} tutam</u></b><small>${YEM_AL} tutam yem</small></div><span>${bedel(YEM_BEDEL)}${btn('yemal', 1, 'Yap', e.canAfford(YEM_BEDEL))}</span></div><div>${IC('ilac')}<div><b>İlaç <u>${A.ilac} şişe</u></b><small>Hasta balığı iyileştirir</small></div><span>${bedel(ILAC_BEDEL)}${btn('ilacyap', 1, 'Yap', e.canAfford(ILAC_BEDEL))}</span></div><div>${IC('motor')}<div><b>Motor süngeri</b><small>%${Math.round(A.tik)} tıkalı, tıkandıkça su bulanır</small></div><span>${btn('motor', 1, 'Yıka', A.tik >= 15)}</span></div>${Object.entries(EKIPMAN).map(([k, E]) => { const l = A.ek[k] || 0, C = e.akvEkBedel(k), kil = e.akvEkKilit(k); return `<div>${IC(k)}<div><b>${E.ad} ${l ? `<u>Sv ${l}</u>` : ''}</b><small>${E.yazi(l)}${C ? ` › ${E.yazi(l + 1)}` : ''}</small></div><span>${C ? (kil ? `<em class="kl">${kil}</em>` : bedel(C) + btn('ek', k, l ? 'Yükselt' : 'Kur', e.canAfford(C))) : '<em class="kl">En üst</em>'}</span></div>`; }).join('')}</div><button class="aq-btn gri tam" data-k="ogren">Nasıl oynanır?</button>`; }] };
  let sS = ''; function sayfaCiz() { const el = q('.aq-sayfa'); if (!sayfa) { el.classList.remove('var'); sS = ''; return; } const h = `<div class="aq-sek">${Object.entries({ balik: 'balik', yavru: 'kalp', dukkan: 'dukkan', sus: 'sus', odul: 'kabuk', bakim: 'motor' }).map(([k, i]) => `<button data-k="sayfa" data-v="${k}" class="${sayfa === k ? 'secili' : ''}">${IC(i)}<b>${{ balik: 'Balıklar', yavru: 'Yavru', dukkan: 'Balık al', sus: 'Süsler', odul: 'Ödüller', bakim: 'Bakım' }[k]}</b></button>`).join('')}<button data-k="kapat" class="kpt" aria-label="Kapat">✕</button></div><div class="aq-ic2">${SEK[sayfa][1]()}</div>`; if (h === sS) return; const y = el.querySelector('.aq-ic2')?.scrollTop || 0, ayni = el.dataset.s === sayfa; el.innerHTML = sS = h; el.dataset.s = sayfa; if (ayni) el.querySelector('.aq-ic2').scrollTop = y; el.classList.add('var'); }
  function kartCiz() {
    const el = q('.aq-kart'), f = e.akvBalik(sec); if (!f) { sec = 0; el.classList.remove('var'); return; } const t = BALIK_TUR[f.t], u = e.akvUrken(f), A = e.akv, kl = f.g ? Math.max(0, (f.g - Date.now()) / 6e4) : 0;
    const d = f.h ? 'Hasta, ilaç bekliyor' : u ? `${BALIK_TUR[u.t].ad} yüzünden saklanıyor` : f.g ? `${kl >= 60 ? Math.floor(kl / 60) + ' sa ' : ''}${Math.floor(kl % 60)} dk sonra yavrular` : !e.yetiskin(f) ? 'Büyüyor' : f.tok < 25 ? 'Karnı aç' : t.nazli && A.ek.isitici < 2 ? 'Üşüyor, ısıtıcıyı yükselt' : `Günde ${e.akvGelir(f).toFixed(1).replace('.', ',')} inci verir`;
    const sv = e.akvSv(f), pu = e.akvSalPuan(f); el.innerHTML = `<img src="img/akv/${f.t}.webp" alt="" ${f.c ? `style="filter:${RENK[f.c].f}"` : ''}><div><b>${f.c ? RENK[f.c].ad + ' ' : ''}${t.ad}</b><small>${d}</small><small class="sv"><b>Sv ${sv}</b><u><i style="width:${sv >= BALIK_SV ? 100 : ((f.x || 0) - svSaat(sv)) / (svSaat(sv + 1) - svSaat(sv)) * 100}%"></i></u></small></div><span>${f.h ? btn('ilac', f.id, `İlaç ver (${A.ilac})`, A.ilac > 0) : f.g ? btn('vazgec', f.id, 'Vazgeç', true, 'gri') : btn('sal', f.id, _sat === 's' + f.id ? 'Emin misin?' : `Göle sal +${pu}`, pu > 0 && A.b.length > 2) + btn('sat', f.id, _sat === f.id ? `Sat +${say(e.akvSatFiyat(f))}?` : 'Sat', A.b.length > 1, 'gri')}</span><button data-k="kartk" aria-label="Kapat">✕</button>`; el.classList.add('var');
  }
  let _sat = 0; const kaydet = () => { gosterge(); if (sayfa) sayfaCiz(); if (sec) kartCiz(); ui.save?.(); }, sonuc = (r, m, s = 'collect') => { if (r.ok) { sfx.play(s); if (m) mesaj(m); } else { sfx.play('full'); if (r.why) mesaj(r.why); } kaydet(); return r.ok; };
  const temizle = () => { kapali = true; cancelAnimationFrame(raf); removeEventListener('resize', olcu); removeEventListener('popstate', temizle); if (ov._ev?.length) e.events?.push?.(...ov._ev); U3?.kapat(); U3 = null; ov.remove(); game.paused = false; game.mini = false; game.last = performance.now(); game.hud(true); ui.save?.(); };
  ov.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-k]'); if (!b || b.disabled) return; const k = b.dataset.k, v = b.dataset.v; if (k !== 'sat' && k !== 'sal') _sat = 0;
    if (k === 'cik') return temizle(); if (k === 'oda') { sfx.play('su'); return odaya(oda ? 0 : 1); } if (k === 'dersile') { sfx.play('pop'); return dersIle(); } if (k === 'dersgec') { ders = -1; e.akv.tanit = 1; ui.save?.(); return dersCiz(); } if (k === 'ogren') return ov._ders(); if (k === 'kapat') { sayfa = ''; sfx.play('pop'); return sayfaCiz(); } if (k === 'kartk') { sec = 0; return kartCiz(); }
    if (k === 'sayfa') { sayfa = v; arac = ''; sec = 0; kartCiz(); sfx.play('pop'); altCiz(); return sayfaCiz(); }
    if (k === 'arac') { sayfa = ''; sayfaCiz(); if (v === 'su') { const r = e.akvSuDegis(); if (r.ok) girdap = 2.6; arac = ''; return sonuc(r, 'Su tazelendi', 'cart'); } arac = arac === v ? '' : v; sfx.play('pop'); altCiz(); if (arac) mesaj({ yem: 'Suya dokun, yem dökülsün', sunger: 'Parmağınla camı ovala', dip: 'Kumdaki kirlerin üstünde gezdir' }[v]); return; }
    if (k === 'sus') { const r = e.akvSusAl(v); if (r.ok) U3?.susler(e.akv.sus); return sonuc(r, r.ok ? (r.deg ? '' : `${SUSLER[v].ad} akvaryuma kondu`) : '', r.deg ? 'pop' : 'win'); } if (k === 'tuz') { const r = e.akvTuzAc(); if (r.ok) { sayfa = ''; sayfaCiz(); odaya(1); } return sonuc(r, r.ok ? 'Tuzlu su tankı hazır!' : '', 'levelup'); }
    if (k === 'sec') { const fs = e.akvBalik(+v); if (fs && !buOda(fs)) odaya(oda ? 0 : 1); sec = +v; sayfa = ''; sayfaCiz(); arac = ''; altCiz(); return kartCiz(); }
    if (k === 'al') { const r = e.akvAl(v); if (sonuc(r, r.ok ? `${BALIK_TUR[v].ad} akvaryuma girdi` : '', 'happy')) { odaya(BALIK_TUR[v].tz ? 1 : 0); esle(); const P = F.get(r.f.id); P.x = W * .5; P.y = ust(); P.hy = H * .45; P.ht = 2; } return; }
    if (k === 'odul') { const r = e.akvOdulAl(v); return sonuc(r, r.ok ? `${AKV_ODUL[v].ad} senin` : '', 'win'); } if (k === 'yemal') return sonuc(e.akvYemAl(), `${YEM_AL} tutam yem hazır`); if (k === 'ilacyap') return sonuc(e.akvIlacYap(), 'İlaç hazır'); if (k === 'motor') return sonuc(e.akvMotorYika(), 'Motor tertemiz', 'build'); if (k === 'ek') { const r = e.akvEkYap(v); return sonuc(r, r.ok ? `${EKIPMAN[v].ad} ${r.lv}. seviye` : '', 'levelup'); }
    if (k === 'ilac') return sonuc(e.akvIyi(+v), 'Balık iyileşti', 'happy'); if (k === 'vazgec') return sonuc(e.akvVazgec(+v), 'Eşleşme bozuldu', 'drop');
    if (k === 'esle') { const r = e.akvEsle(v); if (r.ok) esle(); return sonuc(r, r.ok ? `${BALIK_TUR[v].ad} sepete yerleşti` : '', 'happy'); } if (k === 'usta') { const r = e.akvUstaYap(v); return sonuc(r, r.ok ? `${BALIK_TUR[v].ad} ustalığı ${r.l}. seviye` : '', 'levelup'); }
    if (k === 'sal') { if (_sat !== 's' + v) { _sat = 's' + v; return kartCiz(); } _sat = 0; const f = e.akvBalik(+v), r = e.akvSal(+v); if (r.ok) sec = 0; sonuc(r, r.ok ? `${BALIK_TUR[f.t].ad} göle salındı, +${r.p} puan` : '', 'happy'); if (!sec) kartCiz(); return; }
    if (k === 'sat') { if (_sat !== +v) { _sat = +v; return kartCiz(); } _sat = 0; const r = e.akvSat(+v); if (r.ok) sec = 0; sonuc(r, r.ok ? `+${say(r.n)} konserve` : '', 'coin'); if (!sec) kartCiz(); }
  });
  // ---- parmak
  let yemT = 0, sonP = null, kirS = 0; const yemDok = (X, Y) => { if (!e.akvYemAt()) { mesaj('Yem bitti, Dükkân › Bakım’dan yap'); sfx.play('full'); arac = ''; altCiz(); return; } sfx.play('pickup'); for (let i = 0; i < 5; i++) yem.push({ x: kis(X + rnd(-26, 26), 14, W - 14), y: Math.min(Y, H * .4) + rnd(-10, 10), v: 4, f: rnd(0, 6), t: 0, c: i % 3 }); altCiz(); };
  const sil = (X, Y) => {
    if (arac === 'sunger') { const a = X / W * CW, b = Y / H * CH, once = e.akv.cam; cx.globalCompositeOperation = 'destination-out'; const g = cx.createRadialGradient(a, b, 6, a, b, 42); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = g; cx.fillRect(a - 42, b - 42, 84, 84); const d = sonP ? Math.hypot(X - sonP.x, Y - sonP.y) : 0; e.akvSil('cam', Math.min(4, d * 60 / (W * H) * 100 * .62)); camV = e.akv.cam; if (Math.random() < .5) kab.push({ x: X + rnd(-20, 20), y: Y + rnd(-14, 14), r: rnd(2, 5), v: rnd(20, 50), f: rnd(0, 6) }); if (once > 1.5 && e.akv.cam <= 1.5) { e.akvSil('cam', 100); yosunKur(); mesaj('Cam pırıl pırıl!'); sfx.play('win'); arac = ''; kaydet(); } }
    else if (arac === 'dip') { let n = 0; for (let i = pis.length - 1; i >= 0; i--) { const p = pis[i], d = Math.hypot(p.x - X, p.y - Y); if (d < 46) { p.x += (X - p.x) * .3; p.y += (Y - p.y) * .3; if (d < 17) { pis.splice(i, 1); n++; } } } if (n) { e.akvSil('dip', n / .34); kirS += n; if (kirS > 3) { kirS = 0; sfx.play('pop'); } if (!pis.length) { e.akvSil('dip', 100); mesaj('Kum tertemiz!'); sfx.play('win'); arac = ''; kaydet(); } } }
  };
  c.addEventListener('pointerdown', (ev) => {
    c.setPointerCapture?.(ev.pointerId); const X = ev.clientX, Y = ev.clientY; if (sayfa) { sayfa = ''; return sayfaCiz(); } parmak = { x: X, y: Y }; sonP = null;
    if (arac === 'yem') { yemT = performance.now(); return yemDok(X, Y); } if (arac) return sil(X, Y);
    if ((inci.some((p) => Math.hypot(p.x - X, p.y - Y) < 30) || (inci.length && Math.hypot(kabukY().x - X, kabukY().y - 16 - Y) < 38))) { const n = e.akvTopla(); if (n) { for (const p of inci) par.push({ x: p.x, y: p.y, t: 0, im: 'i-inci' }); inci.length = 0; parmak = null; return sonuc({ ok: true }, `+${n} inci`, 'coin'); } }
    const M = motorY(); if (Math.abs(X - M.x) < 34 && Math.abs(Y - M.y) < 60) { parmak = null; sonuc(e.akvMotorYika(), 'Motor tertemiz', 'build'); return; }
    let en = null, m = 1e9; for (const P of F.values()) { const f = e.akvBalik(P.id); if (!f) continue; const L = boy(f), d = Math.hypot(P.x - X, P.y - Y); if (d < Math.max(30, L * .5) && d < m) { m = d; en = P; } } if (en) { sec = en.id; _sat = 0; parmak = null; sfx.play('pop'); kartCiz(); } else if (sec) { sec = 0; kartCiz(); }
  });
  c.addEventListener('pointermove', (ev) => { if (!parmak) return; const X = ev.clientX, Y = ev.clientY; if (arac === 'yem') { if (performance.now() - yemT > 260) { yemT = performance.now(); yemDok(X, Y); } } else if (arac) { const o = sonP || parmak, d = Math.hypot(X - o.x, Y - o.y), n = Math.max(1, Math.min(8, Math.ceil(d / 18))); for (let i = 1; i <= n; i++) { const p = { x: o.x + (X - o.x) * i / n, y: o.y + (Y - o.y) * i / n }; sil(p.x, p.y); sonP = p; if (!arac) break; } } parmak = parmak && { x: X, y: Y }; });
  c.onpointerup = c.onpointercancel = () => { if (arac && arac !== 'yem') kaydet(); parmak = null; sonP = null; };
  ov.addEventListener('contextmenu', (ev) => ev.preventDefault());
  gosterge(); ov._adim = (s, n = 1) => { for (let i = 0; i < n; i++) adim(s); }; ov._dur = () => { kapali = true; }; raf = requestAnimationFrame(kare);
  // ---- adım adım tanıtım: her adım gerçek hareketi bekler
  const DERS = [
    { y: 'Balıklarının karnı aç. Yem düğmesine bas.', h: '[data-v=yem]', ok: () => arac === 'yem' },
    { y: 'Şimdi suya dokun, yem dökülsün. Hepsi doyana kadar birkaç kez dök.', ok: () => e.akv.b.every((f) => f.tok > 45), son: () => { arac = ''; altCiz(); } },
    { y: 'Cam yosunlanmış. Camı sil düğmesine bas.', h: '[data-v=sunger]', gec: () => e.akv.cam < 6, ok: () => arac === 'sunger' },
    { y: 'Parmağınla yeşil yerleri ovala.', gec: () => e.akv.cam < 6, ok: () => e.akv.cam < 1.6 },
    { y: 'Mutlu balık inci yapar. Kumdaki incilere dokun, topla.', gec: () => e.akv.bir < 1, ok: () => e.akv.bir < 1 },
    { y: 'Kum kirlenince Dibi çek, su bulanınca Suyu değiş. Motora dokununca yıkanır.', h: '[data-v=dip]', btn: 'Tamam' },
    { y: 'Balıklar sayfasında çift eşleştirir, yavru büyütürsün. Fazlasını göle salınca o tür ustalaşır.', h: '[data-v=balik]', btn: 'Tamam' },
    { y: 'Dükkândan yeni balık alırsın, inciyi ödüle çevirirsin. Kim kiminle anlaşamaz, orada yazar.', h: '[data-v=dukkan]', btn: 'Tamam' },
    { y: 'Günde iki kez besle. Acıkınca binanın üstünde “Balıkları besle” çıkar.', btn: 'Anladım' }];
  let ders = e.akv.tanit ? -1 : 0, dersT = 0; const og = q('.aq-ogr');
  const dersCiz = () => { ov.querySelectorAll('.aq-vur').forEach((n) => n.classList.remove('aq-vur')); const D = DERS[ders]; if (!D) { og.classList.remove('var'); return; } og.innerHTML = `<img src="img/portre-mutlu.jpg" alt=""><div><small>${ders + 1}/${DERS.length}</small><p>${D.y}</p></div>${D.btn ? `<button class="aq-btn" data-k="dersile">${D.btn}</button>` : '<button class="gec" data-k="dersgec">Geç</button>'}`; og.classList.add('var'); };
  const dersIle = () => { DERS[ders]?.son?.(); do ders++; while (DERS[ders]?.gec?.()); if (!DERS[ders]) { ders = -1; e.akv.tanit = 1; ui.save?.(); } dersCiz(); };
  ov._ders = () => { sayfa = ''; sayfaCiz(); ders = -1; dersIle(); };
  ov._dersTick = (dt) => { if (ders < 0 || (dersT -= dt) > 0) return; dersT = .2; const D = DERS[ders]; og.classList.toggle('sakla', !!sayfa || !!sec); if (D.h) { const n = q('.aq-alt ' + D.h); if (n && !n.classList.contains('aq-vur')) n.classList.add('aq-vur'); } if (D.ok?.()) { sfx.play('collect'); dersIle(); } };
  if (ders === 0) dersCiz();
}
