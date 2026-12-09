// Açılış: yükleme → menü → oyun
import { Game, WAVES } from './game.js';
import { Sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const sfx = new Sfx();
const IMGS = { konserve: 'img/konserve.png', kilcik: 'img/kilcik.png', yumak: 'img/yumak.png', logo: 'img/logo.png', menu: 'img/menu.jpg', panel: 'img/panel.png', pati: 'img/pati.png', cim: 'img/cim.jpg', toprak: 'img/toprak.jpg' };

let game, moved = false, hintTxt = null, modalCb = null;
const ui = {
  img: {},
  movedOnce() { if (!moved) { moved = true; $('egitim').classList.add('hidden'); } },
  hint(t) { if (t === hintTxt) return; hintTxt = t; const e = $('ipucu'); if (!t || !moved) { e.classList.add('hidden'); if (!moved) hintTxt = null; return; } e.textContent = t; e.classList.remove('hidden'); },
  banner(t, sub) { const b = $('banner'); b.innerHTML = t + (sub ? `<small>${sub}</small>` : ''); b.classList.remove('hidden'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; clearTimeout(ui._bt); ui._bt = setTimeout(() => b.classList.add('hidden'), 1900); },
  modal(o) {
    $('modal-baslik').textContent = o.title; $('modal-img').src = o.img; $('modal-metin').textContent = o.text; $('modal-btn').textContent = o.btn;
    $('modal').classList.remove('hidden'); if (o.pause) game.paused = true;
    modalCb = () => { $('modal').classList.add('hidden'); if (o.restart) { location.hash = 'oyna'; location.reload(); } else { game.paused = false; game.last = performance.now(); } };
  },
  saveBest(w, won) { const b = +(localStorage.getItem('pk_rekor') || 0); if (w > b) localStorage.setItem('pk_rekor', w); if (won) localStorage.setItem('pk_kazandi', '1'); },
};

function load() {
  const keys = Object.keys(IMGS); let n = 0;
  return Promise.all(keys.map((k) => new Promise((res) => {
    const im = new Image(); im.onload = im.onerror = () => { n++; $('load-bar').style.width = (n / keys.length * 80) + '%'; res(); }; im.src = IMGS[k]; ui.img[k] = im;
  })));
}

async function boot() {
  await load();
  game = new Game($('c'), sfx, ui);
  $('load-bar').style.width = '100%';
  game.renderOnce();
  await new Promise((r) => setTimeout(r, 350));
  $('yukleme').classList.add('hidden');
  const best = +(localStorage.getItem('pk_rekor') || 0);
  $('rekor').textContent = localStorage.getItem('pk_kazandi') ? '👑 Arka Bahçe kurtarıldı!' : (best ? `En iyi: Dalga ${best}/${WAVES}` : '');
  if (location.hash === '#oyna') { history.replaceState(null, '', location.pathname); play(); }
  else $('menu').classList.remove('hidden');
}

function play() {
  sfx.unlock();
  $('menu').classList.add('hidden'); $('hud').classList.remove('hidden');
  if (!moved) $('egitim').classList.remove('hidden');
  game.start();
}

$('btn-oyna').addEventListener('click', play);
$('modal-btn').addEventListener('click', () => modalCb?.());
$('btn-ses').textContent = sfx.muted ? '🔇' : '🔊';
$('btn-ses').addEventListener('click', () => { sfx.unlock(); $('btn-ses').textContent = sfx.toggle() ? '🔇' : '🔊'; });
addEventListener('pointerdown', () => sfx.unlock(), { once: true });
document.addEventListener('visibilitychange', () => { if (!game) return; if (document.hidden) { game._wasPaused = game.paused; game.paused = true; } else if ($('modal').classList.contains('hidden')) { game.paused = false; game.last = performance.now(); } });
export const SURUM = 'v3';
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const hadCtrl = !!navigator.serviceWorker.controller; let reloaded = false;
  // yeni sürüm devreye girince sayfayı bir kez yenile (eski kod hafızada kalmasın)
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadCtrl && !reloaded) { reloaded = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => r.update());
}
$('surum').textContent = SURUM;

boot();
