import { haritaAc } from './mahalle.js?v=198';
import { hesapSilAc } from './hesapSil.js?v=198';
import { sim, simYaz, simSabit } from './simge.js?v=198';
simSabit(document.body);
import { SEF } from './sef.js?v=198';
import { kuralOf } from './haftalik.js?v=198';
import { hafta } from './aileHedef.js?v=198';
import { adaEsitle } from './aileOyun.js?v=198';
import { vidKart, vidKapat, vidHazirla, vidAcik, vidYol, vidResim } from './vidKart.js?v=198';
import { gelisKart } from './uyari.js?v=198';
import { HEROES } from './data.js?v=198';
import { AKV_KALE } from './akvaryum.js?v=198';
import { miniOyunAc, OYUNLAR } from './oyunlar.js?v=198';
// Açılış: yükleme → giriş/hesap → menü → oyun
import { Game } from './game.js?v=198';
import { Panels, YENILIK } from './panels.js?v=198';
import { RAID, ENEMY, UNITS, RES } from './data.js?v=198';
import { castleName } from './levels.js?v=198';
import { fmtTime } from './economy.js?v=198';
import { Sfx } from './audio.js?v=198';
import { Save } from './save.js?v=198';
import { startOnline } from './online.js?v=198';
import { sohbetBaslat, sohbetAc, sohbetKapat, sohbetDur } from './sohbet.js?v=198';

export const SURUM = 'v198'; window.PK_SURUM = SURUM;
const $ = (id) => document.getElementById(id);
const sfx = new Sfx();
const IMGS = { konserve: 'img/konserve.png', kilcik: 'img/kilcik.png', yumak: 'img/yumak.png', logo: 'img/logo.png', menu: 'img/menu.jpg', panel: 'img/panel.png', pati: 'img/pati.png', cim: 'img/cim.jpg', toprak: 'img/toprak.jpg', p1: 'img/portre-mutlu.jpg' };

let game, panels, moved = false, panned = false, hintTxt = null, tutor = null, saveTimer = null;
// v117: ordu gücü kaynak ızgarasındaki boş yere taşınır (üst şerit dengeli dursun)
{ const g = document.querySelector('.guc-chip'), r = document.querySelector('.hud-right'); if (g && r) { g.classList.add('counter', 'sm', 'guc-ic'); r.appendChild(g); } }
// v145: hata defteri: son 15 hata telefonda durur, Ayarlar'da görünür
window.pkHata = (e, nerede = '') => { try { const m = String(e?.message || e).slice(0, 160), L = JSON.parse(localStorage.getItem('pk_hata') || '[]'); if (L[0]?.m === m && L[0].v === SURUM) { L[0].n = (L[0].n || 1) + 1; L[0].t = Date.now(); if (L[0].n > 20 && L[0].n % 50) return; } else L.unshift({ t: Date.now(), v: SURUM, m, y: nerede + ' ' + String(e?.stack || '').split('\n').slice(0, 3).join(' ').replace(/https?:\/\/[^ ]*\/src\//g, '').slice(0, 220), n: 1 }); localStorage.setItem('pk_hata', JSON.stringify(L.slice(0, 15))); } catch { /* yok */ } };
addEventListener('error', (e) => { if (e.error || e.message) window.pkHata(e.error || e.message, 'sayfa'); });
addEventListener('unhandledrejection', (e) => window.pkHata(e.reason, 'söz'));
const buyukKart = () => document.body.classList.contains('gelis-acik') || document.body.classList.contains('vk-acik');
const ui = {
  img: {},
  movedOnce() { if (!moved) { moved = true; $('egitim').classList.add('hidden'); } },
  hint(t) {
    if (tutor) t = null;
    if (t === hintTxt) return; hintTxt = t; const e = $('ipucu');
    if (!t || !moved) { e.classList.add('hidden'); if (!moved) hintTxt = null; return; }
    e.textContent = t; e.classList.remove('hidden');
  },
  banner(t, sub, img, small) { const b = $('banner'); b.innerHTML = (img ? `<img class="banner-img${small ? ' yuvarlak' : ''}" src="${img}" alt="">` : '') + sim(t + (sub ? `<small>${sub}</small>` : '')); b.classList.remove('hidden'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; clearTimeout(ui._bt); ui._bt = setTimeout(() => b.classList.add('hidden'), 2200); },
  // küçük bildirim: üstten kayar, kendiliğinden gider; dokununca detay
  toast(t, sub, img, onTap) {
    const q = (ui._tq ??= []);
    if (q.length && q[q.length - 1].t === t && q[q.length - 1].sub === sub) return; // aynısı arka arkaya gelmesin
    if (typeof onTap !== 'function') onTap = null;
    q.push({ t, sub, img, onTap }); if (q.length > 4) q.splice(1, q.length - 4);
    if (!ui._tOn) ui._tNext();
  },
  _tNext() {
    const q = ui._tq, el = $('toast');
    if (!q.length) { ui._tOn = false; el.classList.remove('in'); return; }
    ui._tOn = true; if (buyukKart()) { clearTimeout(ui._tt); ui._tt = setTimeout(ui._tNext, 300); return; } const o = q.shift();
    el.innerHTML = (o.img ? `<img src="${o.img}" alt="">` : '<i>✔</i>') + `<span><b></b><small></small></span>` + (o.onTap ? '<em>›</em>' : '');
    simYaz(el.querySelector('b'), o.t); simYaz(el.querySelector('small'), o.sub);
    el.classList.toggle('tikla', !!o.onTap); el._o = o;
    el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
    clearTimeout(ui._tt); ui._tt = setTimeout(ui._tHide, q.length ? 1800 : 3000);
  },
  _tHide() { const el = $('toast'); el.classList.remove('in'); clearTimeout(ui._tt); ui._tt = setTimeout(ui._tNext, 260); },
  vidKart,
  modal(o) {
    if (o.vid) o = { ...o, img: vidResim(o.vid), video: vidAcik() ? vidYol(o.vid) : null }; $('modal').classList.toggle('videolu', !!o.vid); $('modal-video').loop = !o.tek;
    // v113: yeni kart; resim sığar, uzun yazı kayar. o.video verilirse resim yerine 4-5 sn'lik sessiz döngü oynar (resim yedek)
    simYaz($('modal-baslik'), o.title); const mi = $('modal-img'), mv = $('modal-video'); mi.src = o.img || ''; mi.classList.toggle('hidden', !o.img && !o.video);
    mv.classList.add('hidden'); mv.pause?.(); if (o.video) { mv.poster = o.img || ''; mv.src = o.video; const goster = () => { mv.style.opacity = 1; }; mv.style.opacity = 0; mv.classList.remove('hidden'); mv.onloadeddata = () => mv.play?.().catch(() => {}); if (mv.requestVideoFrameCallback) mv.requestVideoFrameCallback(goster); else mv.onplaying = goster; mv.onerror = () => mv.classList.add('hidden'); }
    if (o.html) { $('modal-metin')._y = null; $('modal-metin').innerHTML = sim(o.html); } else simYaz($('modal-metin'), o.text); $('modal').classList.toggle('kapla', !!o.kapla); simYaz($('modal-btn'), o.btn || 'Tamam'); $('modal').querySelector('.k2-govde').scrollTop = 0;
    $('modal').classList.toggle('kisa', !o.img && !o.video);
    const b2 = $('modal-btn2'); b2.classList.toggle('hidden', !o.btn2); simYaz(b2, o.btn2);
    $('modal').classList.remove('hidden'); if (o.pause && game) game.paused = true;
    const close = () => { $('modal').classList.add('hidden'); mv.pause?.(); mv.removeAttribute('src'); if (o.pause && game) { game.paused = false; game.last = performance.now(); } };
    $('modal-btn').onclick = () => { close(); (o.onBtn || (o.restart ? () => go(o.lost ? 'devam' : 'menu') : null))?.(); };
    b2.onclick = () => { close(); o.onBtn2?.(); };
  },
  panned() { panned = true; ui.movedOnce(); },
  // saldırı başında gelen düşmanlar: Flow'daki gerçek karakter resimleri ekrana çıkar, sonra gider
  // v154: tek kart; o sırada diğer yazılar bekler, dokununca kapanır
  showcase(title, list, tip, o) {
    const el = $('gelis'); clearTimeout(ui._gt); gelisKart(el, title, list, tip, o); el.classList.remove('hidden'); document.body.classList.add('gelis-acik'); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    const kapat = () => { clearTimeout(ui._gt); el.classList.add('hidden'); document.body.classList.remove('gelis-acik'); const v = el.querySelector('video'); v?.pause(); v?.removeAttribute('src'); }; el.onclick = kapat; ui._gt = setTimeout(kapat, el.querySelector('video') ? 3600 : 3000);
  },
  // yeni düşman ilk kez görününce tanıtım
  newEnemy(kind) {
    const w = game?.eco?.w; if (!w) return; w.seen ??= ['mizrakci']; if (w.seen.includes(kind)) return; w.seen.push(kind);
    const E = ENEMY[kind]; if (!E?.desc || tutor) return;
    enemyQ.push(E); if (enemyQ.length === 1) setTimeout(nextEnemy, 400);
  },
  panel(kind, arg) { panels?.open(kind, arg); },
  miniOyun(id) { miniOyun(id); },
  // patron gelince ordu komutu: topçular ya da herkes patrona
  komut(on, ad) { const el = $('komut'); el.classList.toggle('hidden', !on); if (!on) el.dataset.ad = ''; if (on && ad && el.dataset.ad !== ad) { el.dataset.ad = ad; el.classList.toggle('kucuk', !!game.kmt); if (game.kmt) ui.toast(`🎯 ${ad} geldi!`, 'Düşmana dokun ya da 🎯 ile emir ver', 'img/i-ordu.png'); } if (on) { $('komut-ad').textContent = `🎯 ${ad} geldi! Emir ver:`; el.querySelectorAll('button').forEach((b) => b.classList.toggle('secili', (b.dataset.emir || '') === (game.emir || ''))); } },
  // krallık kaydı (telefona + buluta). Oyun hiç baştan başlamaz.
  save() { return saveWorld(); },
};
// v161: ekranda aynı anda tek büyük bildirim. Öteki sırasını bekler: saldırı kartı → video kartı → yazı → pencere; küçük bildirim büyük kart kapanınca gelir.
const sira = []; let siraT = 0, sonTik = -1e9;
addEventListener('click', () => { sonTik = performance.now(); }, true);
const modalAcik = () => !$('modal').classList.contains('hidden');
const MESGUL = { gelis: () => modalAcik(), vk: () => modalAcik() || document.body.classList.contains('gelis-acik'), banner: () => modalAcik() || buyukKart() || !$('banner').classList.contains('hidden'), modal: () => modalAcik() || buyukKart() };
const OMUR = { gelis: 6000, vk: 9000, banner: 9000, modal: Infinity };
const siraBak = () => { clearTimeout(siraT); for (let i = 0; i < sira.length; i++) { const q = sira[i]; if (Date.now() - q.t > OMUR[q.tur]) { sira.splice(i--, 1); q.at?.(); continue; } if (!MESGUL[q.tur]()) { sira.splice(i, 1); q.f(); break; } } if (sira.length) siraT = setTimeout(siraBak, 250); };
const sirala = (tur, f, at) => { if (!MESGUL[tur]() && !sira.some((q) => q.tur === tur)) return f(); sira.push({ tur, f, at, t: Date.now() }); if (sira.filter((q) => q.tur === 'banner').length > 3) sira.splice(sira.findIndex((q) => q.tur === 'banner'), 1); clearTimeout(siraT); siraT = setTimeout(siraBak, 250); };
{
  const { banner, showcase, modal } = ui, vk = ui.vidKart;
  ui.banner = (...a) => sirala('banner', () => banner(...a));
  ui.showcase = (...a) => sirala('gelis', () => { vidKapat(); showcase(...a); });
  ui.vidKart = (ad, b, alt, o = {}) => sirala('vk', () => vk(ad, b, alt, o), o.son);
  // oyuncunun dokunuşuyla açılan pencere beklemez; kendiliğinden gelen, açık olanın üstüne yazmaz
  ui.modal = (o) => (performance.now() - sonTik < 500 || (modalAcik() && $('modal-baslik')._bas === o.title) || !MESGUL.modal() ? (modal(o), $('modal-baslik')._bas = o.title) : sirala('modal', () => { modal(o); $('modal-baslik')._bas = o.title; }));
}
const enemyQ = [];
function nextEnemy() {
  const E = enemyQ[0]; if (!E) return;
  ui.modal({ title: `Yeni düşman: ${E.ad}!`, img: E.img, text: E.desc, btn: 'Hazırım!', pause: true, onBtn: () => { enemyQ.shift(); if (enemyQ.length) setTimeout(nextEnemy, 250); } });
}
function saveWorld() {
  if (!game?.eco || Save.kilitli) return false; // kilitli: başka kayıt seçildi, yenilenirken üstüne yazılmasın
  const w = game.saveData();
  return Save.update((u) => { u.world = w; u.checkpoint = null; u.best = Math.max(u.best || 0, w.lvl); });
}
function go(where) { location.hash = where; location.reload(); }

function load() {
  const keys = Object.keys(IMGS); let n = 0;
  return Promise.all(keys.map((k) => new Promise((res) => {
    const im = new Image(); im.onload = im.onerror = () => { n++; window.__yuk?.(n / keys.length * 80); res(); }; im.src = IMGS[k]; ui.img[k] = im;
  })));
}

// ---------------------------------------------------------------- menü
function showMenu() {
  $('menu').classList.remove('hidden');
  const u = Save.user;
  $('giris').classList.toggle('hidden', !!u); $('oyuncu').classList.toggle('hidden', !u);
  if (!u) {
    let s = ''; try { s = sessionStorage.getItem('pk_silindi') || ''; sessionStorage.removeItem('pk_silindi'); } catch { /* yok */ }
    setMode(s || Save.hasUsers() ? 'login' : 'register'); $('g-ad').value = $('g-sifre').value = ''; if (s) $('giris-baslik').textContent = s === 'silindi' ? 'Hesap silindi. Diğer hesabınla gir' : 'Hesap kaldırıldı. Diğer hesabınla gir'; return;
  }
  $('o-ad').innerHTML = u.name.replace(/[<>&]/g, '') + (u.uid ? ' <i class="kim-bulut" title="Bulutta kayıtlı">' + sim('☁') + '</i>' : '');
  const w = u.world;
  $('btn-devam').classList.add('hidden');
  $('btn-oyna').textContent = w ? 'KRALLIĞA GİR' : 'OYNA'; $('btn-oyna').classList.remove('ikincil');
  $('rekor').innerHTML = w ? sim(`<span>👑 Sv ${w.lvl}</span><span>🏰 ${castleName(w.castle)}</span>`) : '<span>Yeni krallık seni bekliyor</span>';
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
// v164: hesap silme; bitince sayfa yenilenir, giriş ekranı boş açılır
ui.hesapSil = () => { const p = game?.paused; hesapSilAc({ onAc: () => { if (game?.eco) game.paused = true; }, onKapat: () => { if (game?.eco) { game.paused = p; game.last = performance.now(); } }, onBitti: (t) => { sohbetDur(); try { sessionStorage.setItem('pk_silindi', t); } catch { /* yok */ } go('menu'); } }); };
ui.hesapCik = async () => { saveWorld(); Save.kilitli = true; sohbetDur(); await Save.logout(); go('menu'); };
$('btn-hsil').onclick = () => ui.hesapSil();
$('btn-cikis').onclick = async () => { sohbetDur(); await Save.logout(); showMenu(); };

// ---------------------------------------------------------------- oyun başlatma
// oynama süresi: ekran açıkken ve oyun ekranındayken 5 sn'de bir sayılır
setInterval(() => { if (document.visibilityState === 'visible' && game?.eco && !$('hud').classList.contains('hidden')) game.eco.oyunSay(5); }, 5000);
let playing = false, soruluyor = false;
// iki cihazda farklı kayıt: oyuncu seçer, seçilmeyen kayıt Ayarlar › Yedekler'de durur
function kayitSor(d, sonra) {
  if (soruluyor) return; soruluyor = true; const u = Save.user, t = new Date(d.updated).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }), bit = (f) => () => { soruluyor = false; f(); sonra(); };
  ui.modal({ title: '☁️ İki farklı kayıt var', img: 'img/cevrimdisi.jpg', text: `Başka cihazda: Seviye ${d.world.lvl} · ${castleName(d.world.castle || 1)} (${t}). Bu telefonda: Seviye ${u.world?.lvl || 1} · ${castleName(u.world?.castle || 1)}. Hangisiyle devam edelim? Seçmediğin silinmez, Ayarlar › Yedekler'de durur.`, btn: 'Buluttakini al', btn2: 'Bu telefondakini kullan', onBtn: bit(() => { Save.bulutuAl(d); Save._alindi = true; }), onBtn2: bit(() => Save.buradakiKalsin(d)) });
}
// v153: menüdeyken fark edilirse unutulmaz, oyuna girince sorulur (eskiden soru kayboluyor, o oturumda buluta yazılmıyordu)
let menudeCakisma = null;
Save.onCakisma = (d) => { if (!game?.eco || $('hud').classList.contains('hidden')) { menudeCakisma = d; return; } menudeCakisma = null; saveWorld(); game.paused = true; const sor = () => { if (!$('modal').classList.contains('hidden')) { setTimeout(sor, 1500); return; } kayitSor(d, () => { if (Save._alindi) { Save.kilitli = true; location.reload(); return; } game.paused = false; game.last = performance.now(); }); }; sor(); };
Save.onYazilamadi = () => ui.toast('⚠ Telefonun hafızası dolu', 'Oyun bu telefona kaydedilemiyor, biraz yer aç', 'img/i-ayarlar.png');
async function play(kontrolEdildi) {
  if (playing && !kontrolEdildi) return; playing = true;
  const pb = $('btn-oyna'), pbT = pb.textContent; pb.disabled = true; pb.textContent = 'Yükleniyor…';
  try { await play2(kontrolEdildi); } catch (err) { playing = false; throw err; } finally { pb.disabled = false; pb.textContent = pbT; }
}
async function play2(kontrolEdildi) {
  // başka telefonda daha yeni kayıt varsa sor (yanlışlıkla eski kaydın üstüne yazılmasın)
  if (kontrolEdildi) menudeCakisma = null;
  if (!kontrolEdildi && Save.user?.uid) {
    const d = await Save.bulutKontrol();
    if (d) {
      kayitSor(d, () => { Save._alindi = false; play(true); }); playing = false;
      return;
    }
  }
  acilis.t = Date.now(); acilis.n = 0; setTimeout(() => { if (game?.eco) { const O = (game.eco.w.oyun ??= { top: 0, gun: {}, giris: 0 }); O.giris++; } }, 3000);
  sfx.unlock();
  const u = Save.user, fresh = !u?.world;
  let data = u?.world || null;
  if (!data && u?.checkpoint) data = { migrate: u.checkpoint.konserve | 0 }; // eski dalga kaydından geçiş
  const away = game.loadWorld(data?.v ? data : null);
  if (data?.migrate) { game.konserve += data.migrate; }
  if (u?.bonus) { game.konserve += u.bonus; Save.update((x) => { x.bonus = 0; }); }
  game.hud(true);
  Save.update((x) => { x.games++; });
  saveWorld();
  $('menu').classList.add('hidden'); $('hud').classList.remove('hidden'); $('joy').classList.remove('hidden'); $('vinyet').classList.remove('hidden');
  game.start(); if (menudeCakisma) setTimeout(() => { if (menudeCakisma) Save.onCakisma(menudeCakisma); }, 1200);
  startOnline(game, Save); sohbetBaslat(game);
  setTimeout(() => { const D = panels.devirEski(); if (D && D.until - Date.now() < 2 * 864e5) ui.toast('Denemenin son günleri', 'Eski krallığına dönmek istersen Menü, Krallık sayfasına bak', 'img/i-altinpati.png', () => panels.open('krallik')); }, 9000);
  history.pushState({ oyun: 1 }, '');
  clearInterval(saveTimer); saveTimer = setInterval(() => { if (!game.paused) saveWorld(); }, 15000);
  const yeniOyuncu = u && (!u.tutorialDone || fresh);
  if (yeniOyuncu) { if (game.eco.w.mhTur) startTutor(u.name); else haritaAc(game, { tur: true, bitince: () => startTutor(u.name) }); }
  else if (u && !u.tutorFull && !u.tutorSoruldu && (game.eco.w.lvl || 1) < 12) { Save.update((x) => { x.tutorSoruldu = true; }); setTimeout(() => ui.modal({ title: '🎓 Eğitim', img: 'img/portre-mutlu.jpg', text: 'Krallığı adım adım öğreten eğitimi başlatayım mı? Bildiğin adımları kendiliğinden atlar. İstediğin an "Geç" ile çıkabilir, Menü › Eğitim\'den devam edebilirsin.', btn: 'Başlat', btn2: 'Şimdi değil', onBtn: () => startTutor(u.name, true) }), 3000); }
  else if (away) showAway(away);
  else loginPopup();
  setTimeout(() => vidHazirla(['fareler', 'dusman', 'ucan', 'kaptan', 'kopekler', 'zafer', 'kapi', 'vergi', 'polis']), 12000); setTimeout(bilgiGoster, 9000); setTimeout(oyunEviTanit, 1500); setTimeout(akvTanit, 12000); setTimeout(hamalTanit, 4000); setTimeout(yenilikGoster, 2500); setTimeout(haftaHaber, 26000); setTimeout(adaTazele, 15000); setTimeout(eyFarkVer, 7000); if (!yeniOyuncu) setTimeout(haritaTanit, 900); setTimeout(projeTanit, 6000);
}
// v146: Oyun Evi kurulana kadar her girişte bir kez arsasına götürüp kurdurur
// v173: akvaryum açılınca bir kez tanıtılır
// v181: haftanın kuralı haftada bir haber verilir; ada bilgisi arada tazelenir (binaların gücü bütün aileye işlesin)
function haftaHaber() {
  const e = game.eco; if (!e || e.w.castle < 4) return; const wk = hafta(); if (e.w.kuralGor === wk) return; if (tutor || game.raid?.state === 'raid' || document.body.classList.contains('panel-acik')) { setTimeout(haftaHaber, 20000); return; }
  e.w.kuralGor = wk; const K = kuralOf(); ui.toast(`Haftanın kuralı: ${K.ad}`, K.yazi, K.img, () => { panels.menuTab = 'bugun'; panels.open('menu'); });
}
let adaZ = 0; async function adaTazele() {
  const e = game?.eco; if (!e || game.paused || !e.adaAcik() || document.hidden) return; const r = await adaEsitle(e).catch(() => null); if (r?.D && !adaZ && e.adaYarisHazir(r.D, r.me)) { adaZ = 1; ui.toast('Balon yarışı bitti!', 'Ödülün Aile Adası’nda seni bekliyor', 'img/y/is-kursu.webp', () => { panels.adTab = 'yaris'; panels.open('ada', 'duz'); }); }
}
setInterval(adaTazele, 600000);
// v182: Efsane Yolu ödülleri büyüdü; eskiden alana aradaki fark bir kez verilir
function eyFarkVer(n = 0) {
  const e = game.eco; if (!e?.w.eyol?.al?.length || e.w.eyol.v === 2) return; if (tutor || game.alan || game.mini || game.raid?.state === 'raid' || !$('modal').classList.contains('hidden') || document.body.classList.contains('panel-acik')) { if (n < 200) setTimeout(() => eyFarkVer(n + 1), 3000); return; }
  const T = e.eyFark(); if (!T) return; saveWorld(); ui.modal({ title: '👑 Efsane Yolu ödülleri büyüdü!', html: `<p>Daha önce aldığın ${e.w.eyol.al.length} ödülün farkını da gönderdik:</p><div class="ok-satir">${panels.odulKare(T)}</div>`, btn: 'Teşekkürler!' });
}
function akvTanit(n = 0) {
  const e = game.eco; if (!e || e.akv || e.w.akvT) return;
  if (e.w.castle < AKV_KALE || tutor || game.raid?.state === 'raid' || !$('modal').classList.contains('hidden') || document.body.classList.contains('panel-acik') || document.querySelector('.akv, .mo') || !otoIzin()) { if (n < 400) setTimeout(() => akvTanit(n + 1), 30000); return; }
  e.w.akvT = 1; game.akvEvGit(); ui.modal({ title: '🐠 Akvaryum', img: 'img/akv/kapak.webp', text: 'Akademi’nin yanındaki boş arsaya kendi akvaryumunu kur. Balıklarını besle, yavru büyüt, incileriyle anahtar ve kahraman parçası al. İlk girişte nasıl oynanacağını adım adım gösteririm.', btn: 'Bakayım', btn2: 'Sonra', onBtn: () => panels.open('akvaryum') });
}
// v175: büyüyen harita eski oyunculara da bir kez mahalle mahalle gezdirilir
function haritaTanit(n = 0) {
  const e = game.eco; if (!e || e.w.mhTur) return;
  if (tutor || game.alan || game.mini || game.raid?.state === 'raid' || !$('modal').classList.contains('hidden') || document.body.classList.contains('panel-acik') || document.querySelector('.akv, .mo')) { if (n < 200) setTimeout(() => haritaTanit(n + 1), 1500); return; }
  acilis.n++; haritaAc(game, { tur: true });
}
function oyunEviTanit(n = 0) {
  const e = game.eco; if (!e || e.w.oyunEvi) return;
  if (tutor || game.raid?.state === 'raid' || !$('modal').classList.contains('hidden') || document.body.classList.contains('panel-acik')) { if (n < 60) setTimeout(() => oyunEviTanit(n + 1), 4000); return; }
  if (!otoIzin()) { setTimeout(() => oyunEviTanit(n + 1), 30000); return; }
  game.oyunEviSor();
}
// v151: kurala dair önemli değişiklikler herkese bir kez, yalnız ilgisi olana gösterilir
const madde = (...L) => `<div class="kmt-ders">${L.map((t, i) => `<p><b>${i + 1}</b><span>${t}</span></p>`).join('')}</div>`;
const BILGI = [
  { id: 'gucyolu', kosul: (e) => e.w.castle >= 12, ac: () => panels.open('ejder'), m: { title: 'Savaş Ejderi uyanıyor', img: 'img/y/gy-kapak.webp', kapla: true, html: madde('Yuvadaki yumurtayı ısıt, çatlat. Yavruyu <b>besledikçe</b> büyür, bütün ordunu güçlendirir ve saldırıda senin için uçar.', 'Savaşlardan <b>rün taşı</b> düşer: üçünü birleştir, askerine tak. Gökyüzünde de <b>yıldızlarını</b> yak.', 'Her hafta <b>Güç Ligi</b> var: en çok toplam güç değil, en çok <b>güçlenen</b> kazanır.'), btn: 'Sonra', btn2: 'Yuvaya git' } },
  { id: 'tatil', kosul: (e) => e.turistAcik() && e.w.castle >= 8 && !e.ttVar('luna'), ac: () => { game.tatilGit(); panels.open('tatil'); }, m: { title: 'Tatil Adası açıldı', img: 'img/y/ta-kapak.webp', kapla: true, html: madde('Turist iskelesinin yanındaki köprü yeni bir adaya çıkıyor. Buraya <b>Lunapark</b> ve 10. kalede <b>Hilal Otel</b> kurabilirsin.', 'Lunapark her saat konserve kazandırır. Turist gemisi kalkınca bazı turistler <b>otelde kalır</b>, oda parası bırakır.', 'Para birikince üstlerinde baloncuk çıkar, <b>dokun ve topla</b>.'), btn: 'Tamam', btn2: 'Adaya bak' } },
  { id: 'efsaneYolu', kosul: (e) => e.eyHazir() > 0, ac: () => panels.open('efsaneyolu'), m: { title: '👑 Efsane Yolu açıldı', img: 'img/ks-ejder.jpg', kapla: true, html: madde('250. seviyeden sonra <b>her 25 seviyede</b> bir ödül var: arma, dost, kostüm ve hazine.', 'Geçtiğin seviyelerin ödülleri <b>şimdiden hazır</b>, hepsini tek dokunuşla al.', 'Kazandığın <b>dost</b> kralla birlikte köyde gezer.'), btn: 'Tamam', btn2: 'Ödülleri gör' } },
  { id: 'raf', kosul: (e) => e.carsiSv >= 2 && e.carsi.raf.some((r) => r?.k), ac: () => { panels.pzTab = 'dukkan'; panels.open('bina', game.eco.done('pazar')[0]?.id); }, m: { title: '🧺 Raflar artık tam doluyor', img: 'img/b-carsi.jpg', kapla: true, html: madde('Rafa koyduğun ürün satıldıkça depodan <b>kendiliğinden tam</b> dolar. Tek tek basmana gerek yok.', '<b>Çelik, tuğla ve kalas</b> rafta durdukça satılır. Kale için biriktiriyorsan raftan boşalt.', 'Sipariş ürünlerin de satılabilir. Saklamak istersen rafların altındaki <b>Siparişlere ayır</b> ayarını aç.'), btn: 'Anladım', btn2: 'Raflara bak' } },
  { id: 'eser', kosul: (e) => e.w.castle >= 10, ac: () => panels.open('eser', ''), m: { title: '🏛 Kraliyet Ambarı açıldı', img: 'img/sahne-eserler.jpg', kapla: true, html: madde('Çarşının güneyinde büyük bir arsan var. Biriken ürününü ve konserveni oraya ver, bina aşama aşama yükselsin.', 'İçinde <b>beş eser</b> var, her biri krallığının bir kuralını değiştirir: taşan ürünü satar, saldırıyı önceden gösterir, inşaatı kısaltır.', 'Kasa sınırı küçüldü. Fazlan varsa harcamak için <b>3 günün</b> var, sonra Hazine\'ye akıp kalıcı güç olur.'), btn: 'Anladım', btn2: 'Ambara git' } },
  { id: 'efsane', kosul: (e) => Object.keys(HEROES).some((id) => e.star(id) >= 5), ac: () => panels.open('karakter', ''), m: { title: '💜 Efsane rütbesi açıldı', img: 'img/sahne-cagirma.jpg', kapla: true, html: madde('5 yıldızlı kahramanın fazla parçaları artık boşa durmaz: sayfasında <b>Efsane rütbesi</b> yap, her rütbe kalıcı <b>%5</b> güç.', '<b>2 anahtarla</b> istediğin kahramandan 10 parça al.', 'Kalan parçayı hızlandırma ya da Kral Sofrası ile değiştir.'), btn: 'Anladım', btn2: 'Kahramanlara git' } },
];
function bilgiGoster(n = 0) {
  const e = game.eco; if (!e) return; const G = (e.w.bilgi ??= {}), B0 = BILGI.find((x) => !G[x.id] && x.kosul(e)); if (!B0) return;
  if (tutor || game.alan || game.mini || game.raid?.state === 'raid' || !$('modal').classList.contains('hidden') || document.querySelector('.ss') || document.body.classList.contains('panel-acik')) { if (n < 80) setTimeout(() => bilgiGoster(n + 1), 4000); return; }
  G[B0.id] = Date.now(); saveWorld(); ui.modal({ ...B0.m, onBtn2: B0.ac }); setTimeout(() => bilgiGoster(), 6000);
}
// yenilikler: her sürüm paketinde en çok 2 kez kendiliğinden açılır
function yenilikGoster(tekrar = 0) {
  const e = game.eco; if (!e) return; const G = (e.w.yenilikGor ??= {}), id = YENILIK.id;
  if ((G[id] || 0) >= 2) return;
  if (tutor || game.raid?.state === 'raid' || !$('modal').classList.contains('hidden') || document.body.classList.contains('panel-acik')) { if (tekrar < 12) setTimeout(() => yenilikGoster(tekrar + 1), 5000); return; }
  if (!otoIzin()) { setTimeout(() => yenilikGoster(tekrar + 1), 30000); return; }
  G[id] = (G[id] || 0) + 1; panels.open('yenilik');
}
// v129: toplu yükseltme tanıtımı: yeni ve önemli olduğu için bir kez ana ekranda, örnekle anlatılır
function projeTanit(n = 0) {
  const e = game.eco; if (!e || e.w.projeTanit || (e.w.castle || 1) < 2) return;
  if (tutor || game.raid?.state === 'raid' || !$('modal').classList.contains('hidden') || document.body.classList.contains('panel-acik')) { if (n < 40) setTimeout(() => projeTanit(n + 1), 6000); return; }
  e.w.projeTanit = true;
  const ev = e.done('kedievi').length || 10;
  ui.modal({ title: '✋ Dur, bu önemli: Toplu yükseltme', img: 'img/m3/kedievi.webp',
    text: `Artık binaları tek tek yükseltmek zorunda değilsin! Örnek: ${ev} kedi evin var. Eskiden ${ev} kere ayrı ayrı yükseltiyordun. Şimdi ekranın solundaki 🏗 düğmesine basıp "Kedi Evleri" projesini başlatıyorsun, kaynağı zamanla kumbaraya yatırıyorsun (odun 2.000/5.000 gibi dolar). Kumbara dolunca ${ev} evin hepsi aynı anda bir seviye atlar, hem de %10 ucuza. Aynısı Üretim Yerleri, Savaş Yerleri ve Krallık Binaları için de var. Kaynak depodan kumbaraya aktığı için depo dolmaz, üretim durmaz. Kaleyi yine sen yükseltirsin.`,
    btn: 'Projelere bak', btn2: 'Sonra bakarım', onBtn: () => panels.open('proje') });
  saveWorld();
}
// Hamal Kedi tanıtımı: kale 3'e gelince bir kez
function hamalTanit() {
  const e = game.eco; if (!e || e.w.castle < 3 || e.w.hamalTanit || e.hamalAktif()) return;
  if (!$('modal').classList.contains('hidden') || document.body.classList.contains('panel-acik')) { setTimeout(hamalTanit, 5000); return; }
  if (!otoIzin()) { setTimeout(hamalTanit, 30000); return; }
  e.w.hamalTanit = true;
  ui.modal({ title: '🎒 Hamal Kedi kapıda!', vid: 'hamal', tek: true, text: 'Pazar yolundan bir hamal geldi. Sen oyunda yokken binalar dolunca ürünleri toplayıp depoya taşır, üretim durmaz. Ama ucuz değil: 6 havuçlu kek, 4 balıklı börek, 4 peynir, biraz konserve ve yanına 2 muhafız asker ister. 6 saat çalışır.', btn: 'Göster', onBtn: () => panels.open('hamal') });
}
// günün ilk girişinde takvim açılır
// oyuna girişte kendiliğinden açılan pencereler: ilk 1 dakikada en çok 2 tane, gerisi sonra
const acilis = { t: Date.now(), n: 0 };
document.body.classList.toggle('buyuk-yazi', localStorage.getItem('pk_yazi') === 'buyuk');
function otoIzin() { if (Date.now() - acilis.t > 60000) return true; if (acilis.n >= 2) return false; acilis.n++; return true; }
function loginPopup() { if (game.eco?.loginReady(Date.now())) { if (!otoIzin()) { setTimeout(loginPopup, 30000); return; } setTimeout(() => panels.open('giris'), 600); } }
window.pkDers = () => !!tutor; window.__showAway = (a) => showAway(a); window.__bilgi = () => bilgiGoster();
function showAway(a) {
  // v130: düz yazı yerine düzenli kart: süre, kazanılanlar ikonlu ızgarada, bekleyenler ve hamal ayrı satırlarda
  const kaz = Object.entries(a.gained).filter(([k, n]) => n > 0 && RES[k]).sort((x, y) => (y[0] === 'konserve') - (x[0] === 'konserve') || y[1] - x[1]);
  const sayi = (n) => Math.floor(n).toLocaleString('tr-TR');
  let h = `<div class="yok-ust">⏱ <b>${fmtTime(a.ms / 1000)}</b> yoktun, kediler çalışmaya devam etti!</div>`;
  if (a.hamal) h += `<div class="yok-satir">🎒 Hamal Kedi <b>${sayi(a.hamal)}</b> ürünü depoya taşıdı</div>`;
  if (a.stocked) h += `<div class="yok-satir">📦 Binalarda <b>${sayi(a.stocked)}</b> ürün toplanmayı bekliyor</div>`;
  if (kaz.length) h += `<div class="yok-baslik">Depoya gelenler</div><div class="yok-izgara">${kaz.map(([k, n]) => `<span><img src="${RES[k].img}" alt=""><b>+${sayi(n)}</b><em>${RES[k].ad}</em></span>`).join('')}</div>`;
  if (a.hamalBitti) h += `<div class="yok-satir uyari">Hamal Kedi'nin işi bitti, muhafızlar döndü. Menü › Hamal Kedi'den yeniden çağırabilirsin.</div>`;
  acilis.t = Date.now(); acilis.n = 1;
  ui.modal({ title: '😴 Sen yokken…', img: 'img/cevrimdisi.jpg', kapla: true, html: h, btn: 'Topla!', pause: true, onBtn: loginPopup });
}
$('btn-oyna').onclick = () => play();
$('btn-devam').onclick = () => play();

// ---------------------------------------------------------------- anlatıcı (ilk oyun)
window.pkEgitim = () => startTutor(Save.user?.name || '', !Save.user?.tutorFull);
function startTutor(name, devam) {
  if (tutor) return;
  const g = game;
  const e = () => g.eco, st = () => e().w.stats || {}, tecrubeli = () => (st().raids || 0) >= 2;
  const steps = [
    { img: 'mutlu', t: `Merhaba ${name}! Ben Kral Tekir. Burası bizim krallığımız, birlikte büyüteceğiz!`, tap: true },
    { img: 'kararli', t: 'Bana dokun, sonra gideceğim yere dokun: oraya yürürüm. Ekranı sürükleyip haritayı gezebilir, iki parmakla ya da +/− ile yakınlaştırabilirsin.', until: () => moved || panned, paw: true },
    { img: 'mutlu', t: 'Önce odun lazım! Alttaki çubuğun ortasındaki İnşa düğmesine bas, Oduncu Kampı\'nı seç, sonra yeşil dairelerden birine dokunup yerini seç.', until: () => e().list('oduncu').length > 0, glow: 'a-insa' },
    { img: 'saskin', t: 'İnşaat sürüyor. Bu arada ağaçlara yürü: ben de keserim! Kayalardan taş, gölden balık da toplarım. Biriken odunu kampın baloncuğundan da alabilirsin.', until: () => e().res.odun > 15 },
    { img: 'mutlu', t: 'Şimdi bir Kedi Evi kur. Her ev 3 işçi kedi getirir; işçisi olmayan bina çalışmaz. Alttaki görev şeridi sıradaki hedefi ve ödülünü gösterir.', until: () => e().list('kedievi').length > 0, glow: 'a-insa' },
    { img: 'kararli', t: 'Fareler ara ara saldırır. Üstteki sayaç ne zaman geleceğini, kırmızı ok yönünü gösterir. İşte ilk saldırı! Yanlarına git, kılıcımı kendim sallarım.', until: () => g.kills >= 1 || tecrubeli(), go: true },
    { img: 'mutlu', t: 'Düşen kılçıkları topla, tezgahın önündeki yeşil kareye bas. Kılçıklar peş peşe ambara girer! Kılçık savaştan ve Balıkçı İskelesi\'nden gelir; bina yükseltmeleri ve kahramanlar ister.', until: () => g.delivered >= 1 || tecrubeli() },
    { img: 'saskin', t: 'Üstteki kılçık sayacı ambardakini, yanındaki küçük sayı sırtındakini gösterir. Konserveyi pazarda ürün satarak kazanırsın.', tap: true },
    { img: 'mutlu', t: 'Şimdi yiyecek zamanı! İnşa › Gıda & Mutfak\'tan bir Tarla kur. Tarlaya dokunup havuç ya da marul ekebilirsin; çiftçi kedi kendisi hasat eder.', until: () => e().list('tarla').length > 0, glow: 'a-insa' },
    { img: 'kararli', t: 'Ürünler depoya gider. Depo dolunca üretim durur! Alttaki Depo düğmesinden depoya bak, Depo binasına dokunup yükselt.', until: () => (e().depoLv || 1) >= 2, glow: 'a-depo' },
    { img: 'mutlu', t: 'Fazla ürünü paraya çevirmek için Pazar kur (İnşa › Köy & Ticaret). At arabası ürünleri pazara götürüp konserveyle döner.', until: () => e().list('pazar').length > 0, glow: 'a-insa' },
    { img: 'saskin', t: 'Pazar binasına dokun, bir ürün seçip sat. İpucu: herhangi bir malzeme simgesine dokunursan ne işe yaradığını ve nerede üretildiğini söylerim.', until: () => (st().carts || 0) + (st().trades || 0) > 0 },
    { img: 'kararli', t: 'Kuleler fareleri kendiliğinden vurur. İnşa › Savaş\'tan en az 2 Yumakçı Kulesi kur.', until: () => e().list('kule').length >= 2, glow: 'a-insa' },
    { img: 'mutlu', t: 'Krallığı büyütme zamanı! 🏰 Kale düğmesine bas: kaleyi büyütmek için hangi binaların ve kaynakların gerektiğini yazar. Hepsi ✅ olunca Kaleyi Yükselt!', until: () => (e().w.castle || 1) >= 2, glow: 'a-kale' },
    { img: 'kararli', t: 'Artık ordu kurabilirsin. İnşa › Savaş\'tan Kışla kur.', until: () => e().list('kisla').length > 0, glow: 'a-insa' },
    { img: 'kararli', t: 'Sol alttaki Ordu düğmesinden asker eğit. Askerler saldırıda kapılara koşar. Her düşmana iyi gelen asker farklıdır; saldırı uyarısındaki ipucuna bak.', until: () => e().armyCount() >= 3, glow: 'btn-ordu' },
    { img: 'mutlu', t: 'Menü\'de görevler, siparişler, şans çarkı, aile ve daha fazlası var. Siparişleri teslim et, günlük görevleri bitir: güzel ödüller verir.', tap: true, glow: 'btn-anamenu' },
    { img: 'mutlu', t: 'Eğitim bitti, artık gerçek bir kralsın! 👑 Takıldığın her sayfada sağ üstteki ? düğmesine bas; Menü › Oyun kılavuzu her şeyi anlatır. İyi oyunlar!', tap: true, last: true },
  ];
  let i = -1, waitTap = false;
  const box = $('anlatici');
  const show = () => {
    i++;
    while (i < steps.length && steps[i].until && steps[i].until()) i++; // bilinen adımları atla
    if (i >= steps.length) return end(true);
    const s = steps[i]; Save.update((u) => { u.tutorStep = i; });
    $('anl-img').src = `img/portre-${s.img}.jpg`; $('anl-txt').textContent = s.t; $('anl-devam').classList.toggle('hidden', !s.tap);
    box.classList.remove('hidden'); box.style.animation = 'none'; void box.offsetWidth; box.style.animation = '';
    g.paused = !!s.tap && !s.last; waitTap = !!s.tap; box.classList.toggle('bekle', !s.tap);
    document.querySelectorAll('.act-btn, .tab').forEach((b) => b.classList.toggle('parla', b.id === s.glow));
    if (s.go) { g.holdRaids = false; g.eco.w.raid.next = Date.now() + (RAID.warn + 2) * 1000; }
    if (s.paw) $('egitim').classList.remove('hidden');
    sfx.play('happy');
  };
  const end = (bitti) => { if (bitti === true || steps[i]?.last) Save.update((u) => { u.tutorFull = true; }); else setTimeout(() => ui.toast('🎓 Eğitimden çıktın', 'İstediğin zaman Menü › Eğitim\'den devam edebilirsin', 'img/portre-mutlu.jpg'), 400); tutor = null; clearInterval(timer); box.classList.add('hidden'); $('egitim').classList.add('hidden'); g.holdRaids = false; document.querySelectorAll('.act-btn, .tab').forEach((b) => b.classList.remove('parla')); g.paused = false; g.last = performance.now(); Save.update((u) => { u.tutorialDone = true; }); };
  box.onclick = (e) => { if (e.target.id === 'anl-gec') return end(false); if (waitTap) { g.paused = false; g.last = performance.now(); show(); } };
  const timer = setInterval(() => { const s = steps[i]; if (s && s.until && s.until()) show(); }, 250);
  tutor = { end };
  g.holdRaids = true;
  if (devam) { const k = Save.user?.tutorStep; if (k > 0 && k < steps.length) i = k - 1; }
  show();
}

// ---------------------------------------------------------------- ana ekrana ekle
let installEvt = null;
const standalone = matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; $('btn-yukle').classList.remove('hidden'); });
if (ios && standalone) document.documentElement.classList.add('ios-pwa'); // iOS ana ekran: üst/alt kenar düzeltmesi
if (ios && !standalone) $('btn-yukle').classList.remove('hidden');
$('btn-yukle').onclick = async () => {
  if (installEvt) { installEvt.prompt(); await installEvt.userChoice; installEvt = null; $('btn-yukle').classList.add('hidden'); return; }
  ui.modal({ title: 'Ana ekrana ekle', img: 'img/icon-512.png', text: 'Safari\'de alttaki Paylaş düğmesine (kare ve yukarı ok) bas, sonra "Ana Ekrana Ekle"yi seç. Oyun uygulama gibi tam ekran açılır.', btn: 'Tamam' });
};

// ---------------------------------------------------------------- açılış
async function boot() {
  await load();
  game = new Game($('c'), sfx, ui);
  panels = new Panels(game, sfx); ui.panelKapat = () => panels.close(); ui.panelAcik = () => !panels.el.classList.contains('hidden'); window.__panels = panels; game.panels = panels;
  $('a-insa').onclick = () => panels.open('insa');
  $('a-kale').onclick = () => panels.open('kale');
  $('a-depo').onclick = () => panels.open('depo');
  // v131: toplu yükseltme kısayolu: halka = süren projenin doluluğu, kırmızı nokta = yatırılabilir kaynak var ya da başlatılabilir proje
  $('btn-carsi').onclick = () => { sfx.play('pop'); const b = game?.eco.done('pazar')[0]; if (b) panels.open('bina', b.id); else panels.open('insa'); };
  setInterval(() => { const e = game?.eco, b = $('btn-carsi'); if (!e || !b) return; const p = e.done('pazar')[0]; b.classList.toggle('hidden', !e.list('pazar').length && (e.w.castle || 1) < 2);
    if (!p) { $('carsi-y').textContent = 'Çarşı'; b.classList.remove('dikkat'); return; }
    const c = e.carsi, bos = Math.max(0, e.rafSayi - c.raf.filter((r) => r && r.k && r.n > 0).length); b.classList.toggle('dikkat', bos > 0 && c.oto === false || !c.raf.some((r) => r && r.n > 0));
    $('carsi-y').textContent = c.gunKazanc ? '+' + (c.gunKazanc >= 1000 ? (c.gunKazanc / 1000).toFixed(1).replace('.0', '') + 'B' : Math.round(c.gunKazanc)) : 'Çarşı'; }, 1500);
  $('btn-proje').onclick = () => { sfx.play('pop'); panels.open('proje'); };
  setInterval(() => { const e = game?.eco, b = $('btn-proje'); if (!e || !b) return; const P = Object.entries(e.projeler);
    let yuzde = 0, dikkat = false, insa = false;
    for (const [, p] of P) { if (p.until) { insa = true; continue; } const y = Object.entries(p.need).reduce((a, [k, v]) => a + Math.min(1, (p.kasa[k] || 0) / v), 0) / Object.keys(p.need).length; yuzde = Math.max(yuzde, y); if (Object.entries(p.need).some(([k, v]) => (p.kasa[k] || 0) < v && (e.res[k] || 0) >= Math.min(v - (p.kasa[k] || 0), v * .1))) dikkat = true; }
    if (!P.length && (e.w.castle || 1) >= 2) dikkat = ['ev', 'uretim', 'savas', 'krallik'].some((c) => e.projeTeklif(c));
    b.style.setProperty('--pj', (yuzde * 360).toFixed(0) + 'deg'); b.classList.toggle('insa', insa); b.classList.toggle('dikkat', dikkat);
    const biten = e.bitenler().length, now = Date.now(), sur = [e.w.castleUp?.until, ...Object.values(e.projeler).map((p) => p.until), ...e.w.bld.map((x) => x.until)].filter((t) => t > now), son = sur.length ? Math.min(...sur) - now : 0;
    if (biten) dikkat = true; b.classList.toggle('biten', biten > 0); b.classList.toggle('dikkat', dikkat); $('proje-n').classList.toggle('hidden', !biten && !sur.length); { const n = String(biten || sur.length); if ($('proje-n').textContent !== n) $('proje-n').textContent = n; }
    simYaz($('proje-y'), biten ? '✅ Bitti' : son ? (son >= 36e5 ? `${Math.floor(son / 36e5)}s ${Math.floor(son % 36e5 / 6e4)}dk` : son >= 6e4 ? `${Math.ceil(son / 6e4)} dk` : `${Math.ceil(son / 1e3)} sn`) : P.length ? `%${Math.round(yuzde * 100)}` : 'Proje');
    b.classList.toggle('hidden', (e.w.castle || 1) < 2 && !sur.length && !biten); }, 1000);
  $('z-in').onclick = () => game.setZoom(game.zoom / 1.25);
  $('z-out').onclick = () => game.setZoom(game.zoom * 1.25);
  $('btn-akv').onclick = () => { sfx.play('pop'); panels.open('akvaryum'); };
  setInterval(() => { const e = game?.eco, b = $('btn-akv'); if (!e || !b) return; b.classList.toggle('hidden', (e.w.castle || 1) < AKV_KALE); const s = e.akv ? e.akvBalon() : ''; $('akv-n').classList.toggle('hidden', !!e.akv && !s); }, 1000);
  $('btn-sohbet').onclick = () => { sfx.play('pop'); sohbetAc(); };
  $('btn-aile').onclick = () => panels.open('aile');
  // v124: emir verince küçülüp yetenek düğmelerinin yanına iner; küçük düğmeye basınca solda yeniden açılır
  $('komut').onclick = (ev) => { const el = $('komut'); if (el.classList.contains('kucuk')) { el.classList.remove('kucuk'); sfx.play('pop'); return; }
    const b = ev.target.closest('button'); if (!b) { el.classList.add('kucuk'); return; } game.emir = b.dataset.emir || null; el.querySelectorAll('button').forEach((x) => x.classList.toggle('secili', x === b)); el.classList.add('kucuk'); sfx.play('pop'); };
  $('seviye').onclick = () => { sfx.play('pop'); panels.open('seviye'); };
  $('gorev').onclick = () => game.questTap();
  $('btn-gunluk').onclick = () => panels.open('gunluk');
  $('btn-ordu').onclick = () => panels.open('sefer');
  $('btn-tuccar').onclick = () => panels.open('tuccar');
  document.querySelector('.guc-chip').onclick = () => panels.open('gucyolu');
  $('btn-turist').onclick = () => { game.turistGit(); panels.open('turist'); };
  $('btn-tgemi').onclick = () => { const b = game.eco.done('liman')[0]; if (b) { const q = game.slotPos(b); game.focus?.(q.x, q.z); } panels.open('tgemi'); };
  $('btn-festival').onclick = () => panels.open('festival');
  $('yetenek').onclick = (ev) => { const b = ev.target.closest('.yet'); if (b) game.yetenekKullan(+b.dataset.i); };
  $('btn-daha').onclick = () => { game._sagAcik = !game._sagAcik; game.sagSutun(); };
  $('btn-ordu-fazla').onclick = () => { const e = game.eco, f = e.armyCount() - e.armyCap; ui.modal({ title: `⚔ Ordu sınırı aşıldı (+${f})`, img: 'img/i-ordu.png', text: `Ordun ${e.armyCount()} asker, sınırın ${e.armyCap}. Fazladan ${f} asker (büyüyen yavrular, dönen muhafızlar) saatte ${e.maasSaatlik()} konserve maaş istiyor. Maaş ödenemezse bir asker krallıktan ayrılır. Sınırı büyütmek için Kışla, Okçu Evi ya da Topçu'yu yükselt.`, btn: '🎖 Terhis et', btn2: 'Kışlaya git', onBtn: () => panels.open('terhis'), onBtn2: () => { const b = e.done('kisla')[0]; if (b) panels.open('bina', b.id); } }); };
  $('btn-depo-uyari').onclick = () => { const b = game.eco.done('depo')[0]; if (b) panels.open('bina', b.id); };
  $('btn-esir').onclick = () => { sfx.play('pop'); if (game.eco.done('zindan').length) panels.open('esir'); };
  $('btn-kahraman').onclick = () => { panels.open('karakter', ''); const e = game.eco; if (e.w.takimAnlat || !Object.values(e.w.heroes || {}).some((v) => v)) return; e.w.takimAnlat = 1;
    ui.modal({ title: '🦸 Takımını kur', img: 'img/i-kahraman.png', html: '<div class="kmt-ders"><p><b>1</b><span><b>Vali</b> kutusuna dokun: üretimi artıran bir şehir kahramanı seç.</span></p><p><b>2</b><span>Üç <b>savaşçı</b> kutusunu en güçlü kahramanlarınla doldur.</span></p><p><b>3</b><span>Bir savaşçının sayfasında <b>⚔ Komutan yap</b> de: saldırıda sahaya o çıkar, düşmana dokunarak yönetirsin.</span></p></div>', btn: 'Anladım' }); };
  $('btn-etkinlik').onclick = () => panels.open('etkinlik');
  $('btn-av').onclick = () => panels.open('av', '');
  $('btn-siparis').onclick = () => panels.open('siparis');
  $('btn-cark').onclick = () => panels.open('cark');
  $('btn-anamenu').onclick = () => panels.open('menu');
  $('nufus').onclick = () => panels.open('koy'); $('kasa-say').onclick = () => panels.open('hazine'); const _eski = () => { const e = game.eco, n = e.autoAssign(); game.hud(true); ui.toast(n ? `${n} boştaki işçi işe gönderildi` : `${e.used} işçi çalışıyor, ${e.free} boşta`, n ? 'Oduncu, taş ocağı, balıkçı gibi binalarda her işçi üretimi hızlandırır' : (e.free ? 'Bütün binalar dolu: binaları yükselt ya da yeni bina kur, yeni iş yeri açılsın' : 'Daha çok işçi için Kedi Evi kur ya da yükselt'), 'img/i-isci.png'); };
  $('hedef').onclick = () => panels.open('kale');
  $('yer-x').onclick = () => game.endPlace(); $('yer-ok').onclick = () => game.tasiOnayla(); $('yer-ilk').onclick = () => game.tasiIlk(); $('yer-pad').onclick = (e) => { const y = e.target.closest('[data-yon]'); if (y) game.tasiOk(y.dataset.yon); };
  window.__yuk?.(100);
  game.renderOnce();
  await new Promise((r) => setTimeout(r, 650));
  $('yukleme').classList.add('hidden'); $('yuk-vid')?.remove(); clearInterval(window.__dosya); clearInterval(window.__loadTxt);
  const h = location.hash; history.replaceState(null, '', location.pathname);
  if ((h === '#devam' || h === '#oyna') && Save.user) play();
  else showMenu();
}

// ---------------------------------------------------------------- oyun içi menü
const sesTxt = () => { simYaz($('btn-ses'), sfx.muted ? '🔇 Ses kapalı' : '🔊 Ses açık'); };
sesTxt();
$('btn-ses').addEventListener('click', () => { sfx.unlock(); sfx.toggle(); sesTxt(); });
let menuOpen = false;
function openPause() {
  if (!game || menuOpen || game.over || $('hud').classList.contains('hidden') || !$('modal').classList.contains('hidden')) return;
  menuOpen = true; game.paused = true;
  panels.close();
  $('d-bilgi').textContent = game.raid.state === 'raid'
    ? 'Krallığın kaydedilir. Süren saldırı iptal olur, sonraki saldırı yeniden sayılır. Sen yokken kediler üretmeye devam eder (en çok 8 saat).'
    : 'Krallığın kaydedilir. Sen yokken kediler üretmeye devam eder (en çok 8 saat birikir).';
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
  saveWorld();
  const ok = await Promise.race([Save.flush(), new Promise((r) => setTimeout(() => r('zaman'), 4000))]);
  $('d-durum').textContent = Save.user?.uid ? (ok === true ? 'Buluta kaydedildi ✓' : 'Telefona kaydedildi (bulut sonra eşitlenir)') : 'Kaydedildi ✓';
  setTimeout(() => go('menu'), 700);
};
// telefonun geri tuşu: oyundan çıkmak yerine menüyü açar
addEventListener('popstate', () => {
  if (game && !$('hud').classList.contains('hidden')) { history.pushState({ oyun: 1 }, ''); if (sohbetKapat()) return; menuOpen ? closePause() : openPause(); }
});
addEventListener('pointerdown', () => sfx.unlock(), { once: true });
document.addEventListener('visibilitychange', () => {
  if (!game) return;
  const waitingTap = tutor && !$('anl-devam').classList.contains('hidden');
  if (document.hidden) { game.paused = true; if (!$('hud').classList.contains('hidden')) { saveWorld(); Save.flush(); } }
  else if ($('modal').classList.contains('hidden') && !waitingTap && !menuOpen) { game.paused = false; game.last = performance.now(); }
});
addEventListener('pagehide', () => { if (game?.eco && !$('hud').classList.contains('hidden')) { saveWorld(); Save.flush(); } });
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const hadCtrl = !!navigator.serviceWorker.controller; let reloaded = false;
  // v121: oyuna girildikten sonra sayfa kendiliğinden yenilenmez (iki kez "Krallığa gir" sorunu); menüdeyken yenilenir
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!hadCtrl || reloaded) return; if (oyunda()) { yeniSurum = yeniSurum || 'yeni'; surumDugme(); return; } reloaded = true; location.reload(); });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => r.update());
}
$('surum').textContent = SURUM;
// yeni sürüm yayınlanınca: oyundaysa düğme çıkar, uygulamaya geri dönünce ya da menüdeyse kendiliğinden yenile
let yeniSurum = null, gizliAt = 0;
async function surumBak() {
  try { const v = (await (await fetch('surum.txt?t=' + Date.now(), { cache: 'no-store' })).text()).trim(); if (/^v\d+$/.test(v) && +v.slice(1) > +SURUM.slice(1)) yeniSurum = v; } catch { return; }
  if (!yeniSurum) return;
  if (!oyunda()) { location.reload(); return; }
  surumDugme();
}
function oyunda() { return playing || !$('hud').classList.contains('hidden'); }
function surumDugme() {
  if (!$('yeni-surum')) { const b = document.createElement('button'); b.id = 'yeni-surum'; b.className = 'yeni-surum'; simYaz(b, `🔄 Yeni sürüm (${yeniSurum}) hazır · dokun, yenile`); b.onclick = () => { try { saveWorld(); } catch {} location.reload(); }; document.body.appendChild(b); }
}
setInterval(surumBak, 600000); setTimeout(surumBak, 20000);
// açılışta sürümü hemen kontrol et; bitene kadar (en çok 2,5 sn) giriş düğmesi bekler, böylece giriş sonrası yenileme olmaz
{ const b = $('btn-oyna'); b.disabled = true; const ac = () => { b.disabled = false; }; Promise.race([surumBak(), new Promise((r) => setTimeout(r, 2500))]).finally(ac); }
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { gizliAt = Date.now(); return; }
  if (yeniSurum && Date.now() - gizliAt > 30000 && game?.eco) { try { saveWorld(); } catch {} location.reload(); } else if (Date.now() - gizliAt > 120000) surumBak();
  // uzun süre sonra dönünce: başka cihazda oynandıysa sor
  if (Date.now() - gizliAt > 120000 && !$('hud').classList.contains('hidden')) Save.bulutKontrol().then((d) => { if (d) Save.onCakisma(d); });
});

boot();

// bildirim kartı: dokun = detay, yukarı kaydır = kapat
(() => {
  const el = $('toast'); let y0 = null;
  el.addEventListener('click', () => { const o = el._o; ui._tHide(); if (o?.onTap) o.onTap(); });
  el.addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchmove', (e) => { if (y0 != null && e.touches[0].clientY - y0 < -18) { y0 = null; ui._tHide(); } }, { passive: true });
})();

// ---------------- mini oyunlar ----------------
function miniOyun(id) {
  const e = game.eco, odullu = e.miniHazir(id); if (!odullu) ui.toast('Antrenman oyunu', 'Bu tur ödülsüz, keyfine bak', 'img/i-oyun.png');
  miniOyunAc(id, { game, sfx, ui, bitti: (id, puan, ek) => {
    if (!odullu) return '<small>Antrenman turu: ödül yarım saatte bir verilir.</small>';
    if (id === 'yemek') { const r = e.sefOdul(ek); ui.save?.(); if (!r) return ''; e.gunlukYaz?.('👩‍🍳', `Aşçı kedide ${puan} puan, ${ek.sunulan} servis`);
      return panels.odul(r.got) + (r.tarif ? `<span class="cost bonus">📜 1 tarif parçası (${r.acildi ? SEF.ozel : r.parca}/${SEF.ozel})</span>` : '') + (r.acildi ? `<small class="sf-acildi">🎉 Yeni özel tarif: ${r.acildi.ad}</small>` : '') + (r.sofra ? '<small class="sf-acildi">🍽 Nadir ödül: Kral Sofrası!</small>' : ''); }
    const got = e.miniOdul(id, puan, Date.now(), ek); e.gunlukYaz?.(OYUNLAR[id].ikon, `${OYUNLAR[id].ad}: ${puan} puan aldın`); ui.save?.(); return panels.odul(got);
  } });
}
