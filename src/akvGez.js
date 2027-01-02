// v184: aileden birinin akvaryumunu gezmek. Yalnız bakılır: balıkları profildeki özetten kurulur, suya dokununca yanına gelirler.
import { Akv3 } from './akvaryum3.js?v=203';
import { boyali } from './akvaryumSahne.js?v=203';
import { BALIK_TUR, RENK } from './akvaryum.js?v=203';
const rnd = (a, b) => a + Math.random() * (b - a), kis = (v, a, b) => Math.max(a, Math.min(b, v));
export function akvGez(g, p, bitti) {
  if (document.querySelector('.akv')) return; const L = (p.akv?.b || []).map((q, i) => { const [t, c, b] = String(q).split(':'); return BALIK_TUR[t] ? { id: i + 1, t, c: RENK[c] ? c : '', b: kis((+b || 100) / 100, .3, 1.2), tok: 80 } : null; }).filter(Boolean), sus = Object.fromEntries((p.akv?.s || []).map((k) => [k, 1]));
  const ov = document.createElement('div'); ov.className = 'akv gez'; ov.innerHTML = '<img class="aq-zemin" src="img/akv/zemin.webp" alt=""><div class="gz-alan"></div><div class="aq-ust"><button aria-label="Çık"><img src="img/mo/i-carpi.webp" alt=""></button><div class="gz-ad"><b></b><small></small></div></div><button class="aq-oda"></button><div class="gz-kim hidden"></div>'; document.body.appendChild(ov); g.paused = true; g.mini = true;
  const q = (s) => ov.querySelector(s); q('.gz-ad b').textContent = p.ad || 'Kedi'; let U, raf = 0, son = performance.now(), oda = 0, kapali = false, hazir = false, el = null; const F = new Map(), gor = () => L.filter((f) => !!BALIK_TUR[f.t].tz === !!oda), W = () => innerWidth, H = () => innerHeight, kum = () => Math.min(H() - 60, H() * .88);
  const cik = () => { if (kapali) return; kapali = true; cancelAnimationFrame(raf); removeEventListener('popstate', cik); U?.kapat(); ov.remove(); g.paused = false; g.mini = false; g.last = performance.now(); g.hud?.(true); bitti?.(); };
  const yaz = () => { const n = gor(); q('.gz-ad small').textContent = `${n.length} balık${oda ? ', tuzlu su' : ''}`; const b = q('.aq-oda'); b.style.display = p.akv?.z ? '' : 'none'; b.innerHTML = `<img src="img/akv/${oda ? 'japon' : 'palyaco'}.webp" alt=""><b>${oda ? 'Tatlı su' : 'Tuzlu su'}</b>`; };
  const kur = async () => { hazir = false; F.clear(); q('.gz-kim').classList.add('hidden'); yaz(); await U.kur(!!oda); if (kapali) return; hazir = true; ov.classList.add('uc3'); };
  try { U = new Akv3(g, {}); U.susler(sus); } catch (e) { window.pkHata?.(e, 'akvGez'); U = null; return cik(); }
  q('.aq-ust button').onclick = cik; addEventListener('popstate', cik); q('.aq-oda').onclick = () => { oda = oda ? 0 : 1; g.sfx.play('su'); kur().catch(cik); };
  const a = q('.gz-alan'); a.onpointerdown = (v) => { el = [v.clientX, v.clientY]; let en = null, m = 60; for (const P of F.values()) { const d = Math.hypot(P.x - v.clientX, P.y - v.clientY); if (d < m) { m = d; en = P; } } const k = q('.gz-kim'); k.classList.toggle('hidden', !en); if (en) { const f = en.f; k.innerHTML = `<img src="img/akv/${f.t}.webp" alt=""><b>${f.c ? RENK[f.c].ad + ' ' : ''}${BALIK_TUR[f.t].ad}</b>`; g.sfx.play('pop'); } }; a.onpointermove = (v) => { if (el) el = [v.clientX, v.clientY]; }; a.onpointerup = a.onpointercancel = () => { el = null; };
  const adim = (dt) => {
    if (!hazir) return; const w = W(), h = H(), K = kum(); for (const f of gor()) {
      const T = BALIK_TUR[f.t]; let P = F.get(f.id); if (!P) F.set(f.id, P = { f, x: rnd(w * .15, w * .85), y: T.dip ? K - 10 : rnd(130, K - 60), vx: 0, vy: 0, don: Math.random() < .5 ? -1 : 1, faz: rnd(0, 6), ht: 0, z: rnd(.8, 1.08), agiz: 0, eg: 0 }); P.yon ??= P.don;
      if (el && !T.dip) { P.hx = el[0] + Math.cos(P.faz * 2) * 62; P.hy = el[1] + Math.sin(P.faz * 2) * 44; P.ht = .3; } else if ((P.ht -= dt) <= 0) { P.hx = rnd(30, w - 30); P.hy = T.dip ? K - rnd(4, 24) : rnd(120, K - 40); P.ht = rnd(2.5, 6); }
      const hz = el ? 75 : T.agir ? 11 : T.boy > .22 ? 24 : 32, dx = P.hx - P.x, dy = P.hy - P.y, d = Math.hypot(dx, dy) || 1, y = Math.min(1, d / 60), k = 1 - Math.exp(-dt * 1.6); P.vx += (dx / d * hz * y - P.vx) * k; P.vy += (dy / d * hz * y * .75 - P.vy) * k; P.x += P.vx * dt; P.y += P.vy * dt; if (Math.abs(P.vx) > 4) P.yon = P.vx > 0 ? 1 : -1; P.don += (P.yon - P.don) * (1 - Math.exp(-dt * 6)); P.sur = Math.hypot(P.vx, P.vy); P.faz += dt * (3.2 + P.sur * .085); P.eg += (kis(P.vy / (Math.abs(P.vx) + 26), -.6, .6) - P.eg) * (1 - Math.exp(-dt * 5));
      U.balik(f, P, Math.min(w, h * .62) * T.boy * 1.38 * f.b * P.z, boyali, dt);
    } U.ciz(dt, K, .05);
  };
  const kare = (n) => { if (kapali) return; raf = requestAnimationFrame(kare); if (!document.hidden) adim(Math.min(.05, (n - son) / 1000)); son = n; }; ov._adim = (s, n = 1) => { for (let i = 0; i < n; i++) adim(s); }; ov._dur = () => cancelAnimationFrame(raf); if (!L.some((f) => !BALIK_TUR[f.t].tz) && p.akv?.z) oda = 1; kur().then(() => { raf = requestAnimationFrame(kare); }, (e) => { window.pkHata?.(e, 'akvGez'); cik(); });
}
