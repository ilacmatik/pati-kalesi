// v161: soldaki kartlar ve düğmeler birbirinin üstüne binmez. Kart açılınca düğmeler altına iner; yer yetmezse önce yoldaki kervan, sonra Proje, sonra Çarşı gizlenir.
const $ = (id) => document.getElementById(id);
const acik = (el) => !!el && el.offsetWidth > 0;
const KART = () => [$('gk-kart'), $('kmt-kart'), $('btn-savas'), $('komut')?.classList.contains('kucuk') ? null : $('komut')];
let imza = '';
export function solDizi() {
  const cam = document.querySelector('.hud-cam'); if (!acik(cam)) { imza = ''; return; }
  const K = KART().filter(acik), im = innerWidth + 'x' + innerHeight + K.map((k) => k.id + k.offsetHeight).join() + [...cam.children].map((b) => +!b.classList.contains('hidden')).join('') + document.body.className + acik($('joy')) + acik($('kral-bul'));
  if (im === imza) return; imza = im;
  cam.classList.remove('dar', 'dar2', 'dar3'); cam.style.removeProperty('top');
  if (innerWidth > innerHeight && innerHeight <= 560) return; // yatay ekran: düğmeler üstte sıra hâlinde (css)
  const ust = cam.offsetTop, alt = Math.max(0, ...K.map((k) => k.getBoundingClientRect().bottom)), yer = Math.max(ust, alt ? alt + 10 : 0);
  const joy = $('joy'), gorev = $('gorev'), kb = $('kral-bul'), sinir = Math.min(acik(kb) && kb.getBoundingClientRect().left < 70 ? kb.getBoundingClientRect().top + 6 : 1e4, acik(joy) ? joy.getBoundingClientRect().top : 1e4, acik(gorev) ? gorev.getBoundingClientRect().top : 1e4) - 4;
  if (yer !== ust) cam.style.setProperty('top', yer + 'px', 'important');
  cam.classList.remove('dar0'); for (const c of ['dar', 'dar0', 'dar2', 'dar3']) { if (yer + cam.offsetHeight + 14 <= sinir) break; cam.classList.add(c); }
}
// bina baloncukları: kenardaki düğmelerin altına girmez, birbirinin üstüne binmez (dx, dy kaydırma)
let sol = null, sag = null, kt = 0;
const kutu = (s) => { const el = document.querySelector(s); if (!acik(el)) return null; const r = el.getBoundingClientRect(); return { x0: r.left, x1: r.right + 4, y0: r.top - 6, y1: r.bottom + 16 }; };
const yanlar = () => { const t = performance.now(); if (t - kt > 180) { kt = t; sol = kutu('.hud-cam'); if (sol) { if (sol.x1 - sol.x0 > 120) sol = null; else for (const e of document.querySelectorAll('.hud-cam em')) if (acik(e)) sol.x1 = Math.max(sol.x1, e.getBoundingClientRect().right + 4); } sag = kutu('.hud-zoom'); } };
export function yanKay(sx, sy, w, W) {
  yanlar(); const h = 34, x = sx - 22, y = sy - 40;
  if (sol && y < sol.y1 && y + h > sol.y0 && x < sol.x1 && x + w > sol.x0) return sol.x1 - x;
  if (sag && y < sag.y1 && y + h > sag.y0 && x + w > sag.x0 - 4 && x < W) return sag.x0 - 4 - x - w;
  return 0;
}
export function balonDizi(L, W) {
  const P = [], h = 34;
  for (const q of L) {
    const w = q.en, x = q.s.x - 22, y = q.s.y - 40; q.dx = yanKay(q.s.x, q.s.y, w, W); q.dy = 0;
    for (let i = 0; i < 3; i++) { const c = P.find((p) => x + q.dx < p.x + p.w && x + q.dx + w > p.x && y + q.dy < p.y + h && y + q.dy + h > p.y); if (!c) break; q.dy = c.y - h - 3 - y; }
    P.push({ x: x + q.dx, y: y + q.dy, w });
  }
}
