// Açılış: yükleme → giriş/hesap → menü → oyun
import { Game, WAVES } from './game.js';
import { Sfx } from './audio.js';
import { Save } from './save.js';

export const SURUM = 'v9';
const $ = (id) => document.getElementById(id);
const sfx = new Sfx();
const IMGS = { konserve: 'img/konserve.png', kilcik: 'img/kilcik.png', yumak: 'img/yumak.png', logo: 'img/logo.png', menu: 'img/menu.jpg', panel: 'img/panel.png', pati: 'img/pati.png', cim: 'img/cim.jpg', toprak: 'img/toprak.jpg', p1: 'img/portre-mutlu.jpg' };

let game, moved = false, hintTxt = null, tutor = null;
const ui = {
  img: {},
  movedOnce() { if (!moved) { moved = true; $('egitim').classList.add('hidden'); } },
  hint(t) {
    if (tutor) t = null;
    if (t === hintTxt) return; hintTxt = t; const e = $('ipucu');
    if (!t || !moved) { e.classList.add('hidden'); if (!moved) hintTxt = null; return; }
    e.textContent = t; e.classList.remove('hidden');
  },
  banner(t, sub) { const b = $('banner'); b.innerHTML = t + (sub ? `<small>${sub}</small>` : ''); b.classList.remove('hidden'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; clearTimeout(ui._bt); ui._bt = setTimeout(() => b.classList.add('hidden'), 2200); },
  modal(o) {
    $('modal-baslik').textContent = o.title; $('modal-img').src = o.img; $('modal-metin').textContent = o.text; $('modal-btn').textContent = o.btn;
    const b2 = $('modal-btn2'); b2.classList.toggle('hidden', !o.btn2); b2.textContent = o.btn2 || '';
    $('modal').classList.remove('hidden'); if (o.pause && game) game.paused = true;
    const close = () => { $('modal').classList.add('hidden'); if (o.pause && game) { game.paused = false; game.last = performance.now(); } };
    $('modal-btn').onclick = () => { close(); (o.onBtn || (o.restart ? () => go(o.lost ? 'devam' : 'menu') : null))?.(); };
    b2.onclick = () => { close(); o.onBtn2?.(); };
  },
  // her temizlenen dalgada ilerleme kaydedilir → oyun baştan başlamaz
  checkpoint(cp) { Save.update((u) => { u.checkpoint = { gv: 1, ...cp, at: Date.now() }; u.best = Math.max(u.best, cp.wave); }); },
  finished(wave, won, kills) { Save.update((u) => { u.best = Math.max(u.best, wave); u.kills += kills; if (won) { u.won = true; u.checkpoint = null; } }); },
};
function go(where) { location.hash = where; location.reload(); }

function load() {
  const keys = Object.keys(IMGS); let n = 0;
  return Promise.all(keys.map((k) => new Promise((res) => {
    const im = new Image(); im.onload = im.onerror = () => { n++; $('load-bar').style.width = (n / keys.length * 80) + '%'; res(); }; im.src = IMGS[k]; ui.img[k] = im;
  })));
}

// ---------------------------------------------------------------- menü
function showMenu() {
  $('menu').classList.remove('hidden');
  const u = Save.user;
  $('giris').classList.toggle('hidden', !!u); $('oyuncu').classList.toggle('hidden', !u);
  if (!u) { setMode(Save.hasUsers() ? 'login' : 'register'); return; }
  $('o-ad').textContent = u.name + (u.uid ? ' ☁️' : '');
  const cp = u.checkpoint;
  $('btn-devam').classList.toggle('hidden', !cp);
  if (cp) $('btn-devam').textContent = `DEVAM · Saldırı ${cp.wave + 1}`;
  $('btn-oyna').textContent = cp ? 'Yeni oyun' : 'OYNA'; $('btn-oyna').classList.toggle('ikincil', !!cp);
  $('rekor').textContent = u.won ? '👑 Arka Bahçe kurtarıldı!' : (u.best ? `En iyi: Saldırı ${u.best}/${WAVES}` : '');
  const gift = Save.daily();
  if (gift) setTimeout(() => ui.modal({ title: 'Günlük ödül!', img: 'img/gunluk.jpg', text: `${Save.user.streak}. gün: +${gift} konserve! Oyuna başlayınca cebinde olacak. Yarın yine gel, ödül büyüsün.`, btn: 'Al!' }), 300);
}
let mode = 'login';
function setMode(m) {
  mode = m; $('g-hata').textContent = '';
  $('giris-baslik').textContent = m === 'login' ? 'Giriş yap' : 'Yeni hesap';
  $('g-giris').textContent = m === 'login' ? 'Giriş' : 'Hesap aç';
  $('g-mod').textContent = m === 'login' ? 'Hesabın yok mu? Yeni hesap aç' : 'Hesabın var mı? Giriş yap';
  $('g-sifre').autocomplete = m === 'login' ? 'current-password' : 'new-password';
}
$('g-mod').onclick = () => setMode(mode === 'login' ? 'register' : 'login');
$('giris').onsubmit = async (e) => {
  e.preventDefault(); sfx.unlock();
  const btn = $('g-giris'), txt = btn.textContent; btn.disabled = true; btn.textContent = 'Bağlanıyor…';
  const err = mode === 'login' ? await Save.login($('g-ad').value, $('g-sifre').value) : await Save.register($('g-ad').value, $('g-sifre').value);
  btn.disabled = false; btn.textContent = txt;
  if (err) { $('g-hata').textContent = err; return; }
  $('g-sifre').value = ''; showMenu();
};
$('btn-cikis').onclick = () => { Save.logout(); showMenu(); };

// ---------------------------------------------------------------- oyun başlatma
function play(cont) {
  sfx.unlock();
  const u = Save.user;
  if (cont && u?.checkpoint) game.restore(u.checkpoint);
  else Save.update((x) => { x.checkpoint = null; });
  if (u?.bonus) { game.konserve += u.bonus; Save.update((x) => { x.bonus = 0; }); game.hud(true); }
  Save.update((x) => { x.games++; });
  $('menu').classList.add('hidden'); $('hud').classList.remove('hidden');
  game.start();
  history.pushState({ oyun: 1 }, '');
  if (!cont && u && !u.tutorialDone) startTutor(u.name); else if (!moved) $('egitim').classList.remove('hidden');
}
$('btn-oyna').onclick = () => play(false);
$('btn-devam').onclick = () => play(true);

// ---------------------------------------------------------------- anlatıcı (ilk oyun)
function startTutor(name) {
  const g = game;
  const steps = [
    { img: 'mutlu', t: `Merhaba ${name}! Ben Kral Tekir. Fareler bahçemize saldırmaya geliyor!`, tap: true },
    { img: 'kararli', t: 'Kalemizi birlikte koruyacağız. Sana her şeyi adım adım göstereyim.', tap: true },
    { img: 'mutlu', t: 'Parmağını ekranda sürükle, ben o yöne yürürüm.', until: () => moved, hold: true, paw: true },
    { img: 'kararli', t: 'Fareler kapıya geliyor! Yanlarına git, kılıcımı kendim sallarım.', until: () => g.kills >= 1, go: true },
    { img: 'mutlu', t: 'Düşen kılçıkları topla, sırtımda taşırım. Sarı ok yolu gösterir.', until: () => g.collected >= 3 },
    { img: 'saskin', t: 'Kılçıkları tezgahın önündeki yeşil kareye bırak. Yavru kediler alır.', until: () => g.delivered >= 1 },
    { img: 'mutlu', t: 'Yavrular konserve ödedi! Hemen yandaki sarı karedeki konserveleri al.', until: () => g.coinsTaken >= 1 },
    { img: 'kararli', t: 'Konserveyle yumaklı fiyat karesinin üstünde dur: yumakçı kulesi kurulur!', until: () => g.built >= 1 },
    { img: 'mutlu', t: 'Harika! Kaleni büyüt, tüm saldırıları püskürt. Fareler başka yönlerden de gelecek, kırmızı ok nereden geldiklerini gösterir!', tap: true, last: true },
  ];
  let i = -1, waitTap = false;
  const box = $('anlatici');
  const show = () => {
    i++;
    if (i >= steps.length) return end();
    const s = steps[i];
    $('anl-img').src = `img/portre-${s.img}.jpg`; $('anl-txt').textContent = s.t; $('anl-devam').classList.toggle('hidden', !s.tap);
    box.classList.remove('hidden'); box.style.animation = 'none'; void box.offsetWidth; box.style.animation = '';
    g.paused = !!s.tap && !s.last; waitTap = !!s.tap;
    if (s.hold) g.holdWaves = true;
    if (s.go) { g.holdWaves = false; g.waveTimer = Math.min(g.waveTimer, 1); }
    if (s.paw) $('egitim').classList.remove('hidden');
    sfx.play('happy');
  };
  const end = () => { tutor = null; clearInterval(timer); box.classList.add('hidden'); g.holdWaves = false; g.paused = false; g.last = performance.now(); Save.update((u) => { u.tutorialDone = true; }); };
  box.onclick = (e) => { if (e.target.id === 'anl-gec') return end(); if (waitTap) { g.paused = false; g.last = performance.now(); show(); } };
  const timer = setInterval(() => { const s = steps[i]; if (s && s.until && s.until()) show(); }, 250);
  tutor = { end };
  g.holdWaves = true;
  show();
}

// ---------------------------------------------------------------- ana ekrana ekle
let installEvt = null;
const standalone = matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; $('btn-yukle').classList.remove('hidden'); });
if (ios && !standalone) $('btn-yukle').classList.remove('hidden');
$('btn-yukle').onclick = async () => {
  if (installEvt) { installEvt.prompt(); await installEvt.userChoice; installEvt = null; $('btn-yukle').classList.add('hidden'); return; }
  ui.modal({ title: 'Ana ekrana ekle', img: 'img/icon-512.png', text: 'Safari\'de alttaki Paylaş düğmesine (kare ve yukarı ok) bas, sonra "Ana Ekrana Ekle"yi seç. Oyun uygulama gibi tam ekran açılır.', btn: 'Tamam' });
};

// ---------------------------------------------------------------- açılış
async function boot() {
  await load();
  game = new Game($('c'), sfx, ui);
  $('load-bar').style.width = '100%';
  game.renderOnce();
  await new Promise((r) => setTimeout(r, 300));
  $('yukleme').classList.add('hidden');
  const h = location.hash; history.replaceState(null, '', location.pathname);
  if (h === '#devam' && Save.user?.checkpoint) play(true);
  else if (h === '#oyna' && Save.user) play(false);
  else showMenu();
}

// ---------------------------------------------------------------- oyun içi menü
const sesTxt = () => { $('btn-ses').textContent = sfx.muted ? '🔇 Ses kapalı' : '🔊 Ses açık'; };
sesTxt();
$('btn-ses').addEventListener('click', () => { sfx.unlock(); sfx.toggle(); sesTxt(); });
let menuOpen = false;
function openPause() {
  if (!game || menuOpen || game.over || $('hud').classList.contains('hidden') || !$('modal').classList.contains('hidden')) return;
  menuOpen = true; game.paused = true;
  const cp = game.snapshot();
  $('d-bilgi').textContent = game.waveState === 'wave'
    ? `Kalen, kulelerin ve ${cp.konserve} konserven kaydedilir. Bu saldırı (Saldırı ${cp.wave + 1}) baştan başlar.`
    : `Kalen, kulelerin ve ${cp.konserve} konserven kaydedilir. Saldırı ${cp.wave + 1} ile devam edersin.`;
  $('d-durum').textContent = ''; $('d-kaydet').disabled = false;
  $('duraklat').classList.remove('hidden');
}
function closePause() {
  if (!menuOpen) return; menuOpen = false; $('duraklat').classList.add('hidden');
  const waitingTap = tutor && !$('anl-devam').classList.contains('hidden');
  if (!waitingTap) { game.paused = false; game.last = performance.now(); }
}
$('btn-menu').onclick = openPause;
$('d-devam').onclick = closePause;
$('d-kaydet').onclick = async () => {
  $('d-kaydet').disabled = true; $('d-durum').textContent = 'Kaydediliyor…';
  ui.checkpoint(game.snapshot());
  const ok = await Promise.race([Save.flush(), new Promise((r) => setTimeout(() => r('zaman'), 4000))]);
  $('d-durum').textContent = Save.user?.uid ? (ok === true ? 'Kaydedildi ☁️' : 'Telefona kaydedildi (bulut sonra eşitlenir)') : 'Kaydedildi ✓';
  setTimeout(() => go('menu'), 700);
};
// telefonun geri tuşu: oyundan çıkmak yerine menüyü açar
addEventListener('popstate', () => {
  if (game && !$('hud').classList.contains('hidden')) { history.pushState({ oyun: 1 }, ''); menuOpen ? closePause() : openPause(); }
});
addEventListener('pointerdown', () => sfx.unlock(), { once: true });
document.addEventListener('visibilitychange', () => {
  if (!game) return;
  const waitingTap = tutor && !$('anl-devam').classList.contains('hidden');
  if (document.hidden) game.paused = true;
  else if ($('modal').classList.contains('hidden') && !waitingTap && !menuOpen) { game.paused = false; game.last = performance.now(); }
});
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const hadCtrl = !!navigator.serviceWorker.controller; let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadCtrl && !reloaded) { reloaded = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => r.update());
}
$('surum').textContent = SURUM;

boot();
