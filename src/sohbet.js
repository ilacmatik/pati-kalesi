// v155: aile sohbeti. Panellerden ayrı, tam ekran pencere: paneller yarım saniyede bir yeniden çizilir, yazı kutusu orada kaybolurdu.
// Ortak "aile" odası + kişiye özel odalar (uid1_uid2). Oyun açıkken anlık gelir; kapalıyken telefona bildirim yok.
import { cloudUyeler, cloudBoard, cloudSohbetDinle, cloudSohbetYaz, cloudSohbetSil } from './cloud.js?v=162';
import { onlineOn, sendGift, giftSentToday, sendHelp, helpsLeft } from './online.js?v=162';
import { B, RES } from './data.js?v=162';
import { sim, simYaz } from './simge.js?v=162';

const $ = (id) => document.getElementById(id); export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const CIKARTMA = { mutlu: ['portre-mutlu.jpg', 'Mutluyum'], saskin: ['portre-saskin.jpg', 'Şaşırdım'], kararli: ['portre-kararli.jpg', 'Hazırım'], uzgun: ['portre-uzgun.jpg', 'Üzgünüm'], yavru: ['i-yavru.png', 'Çok tatlı'], isci: ['i-isci.png', 'Çalışıyorum'], tuccar: ['i-tuccar.png', 'Merhaba'], yardim: ['i-yardim.png', 'Anlaştık'], kahvalti: ['i-kahvalti.png', 'Kahvaltı vakti'], cay: ['r-cay.png', 'Çay içelim'], hediye: ['i-hediye.png', 'Sana hediye'], kupa: ['i-etkinlik.png', 'Tebrikler'] };
const HAZIR = { aile: ['Günaydın ☀', 'Aile canavarına vuralım ⚔', 'Kale atladım! 🎉', 'Teşekkürler ❤', 'İyi geceler 🌙'], ozel: ['Merhaba 🐾', 'Teşekkürler ❤', 'Tebrikler! 🎉', 'Müsait misin?', 'İyi geceler 🌙'] };
const S = { durum: 'yok', uyeler: [], me: null, M: {}, hata: '', acik: false, oda: 'aile', birak: [], son: {} };
let G = null, tepsi = '', secili = '', nabiz = {}, enAlt = true;

const ozelOda = (uid) => [S.me, uid].sort().join('_'), karsi = (oda) => (oda === 'aile' ? null : oda.split('_').find((u) => u !== S.me));
const adi = (uid) => S.uyeler.find((u) => u.uid === uid)?.ad || 'Kedi';
const renk = (uid) => ['#d9622b', '#3d8a4e', '#2f74c0', '#8a4bb5', '#c23f6a', '#a97a12', '#1f8f8a'][[...String(uid)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 7];
export const yuz = (uid, ek = '', ad = '') => `<span class="sb-yuz ${ek}" style="--r:${renk(uid)}">${esc((ad || adi(uid)).trim().slice(0, 1).toLocaleUpperCase('tr'))}</span>`;
const okunan = () => (G.eco.w.sohbetOku ??= {});
const yeniSay = (oda) => { const t = okunan()[oda] || 0; return (S.M[oda] || []).reduce((n, m) => n + (m.uid !== S.me && m.at > t ? 1 : 0), 0); };
const toplamYeni = () => Object.keys(S.M).reduce((n, o) => n + yeniSay(o), 0);
const sessiz = () => { try { return localStorage.getItem('pk_sohbet_sessiz') === '1'; } catch { return false; } };
const saat = (t) => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
const ozet = (m) => (m.c ? `${CIKARTMA[m.c]?.[1] || 'Çıkartma'}` : m.e ? ({ yardim: 'İnşaatına yardım istiyor 🤝', hediye: 'Hediye gönderdi 🎁', ilan: 'Aile pazarına ilan verdi 🏪', takas: 'Aile pazarında takas arıyor 🏪', istek: 'Aile pazarında ürün istiyor 🏪' }[m.e.tur] || 'Yeni mesaj') : String(m.m || ''));

export const yoneticiKim = () => S.uyeler?.find((u) => u.yon)?.uid || null;
export const sohbetAcik = () => S.durum === 'acik';
export function sohbetDur() { S.birak.forEach((f) => f()); S.birak = []; S.M = {}; S.son = {}; S.durum = 'yok'; sohbetKapat(); nokta(); }
export function sohbetBaslat(game) { sohbetDur(); G = game; if (onlineOn()) setTimeout(baglan, 5000); }
async function baglan() {
  if (!G || !onlineOn() || S.durum === 'acik' || S.durum === 'baglaniyor') return;
  S.durum = 'baglaniyor'; S.hata = ''; const g0 = G, r = await cloudUyeler(); if (G !== g0 || S.durum !== 'baglaniyor') return;
  if (r.error) { S.durum = r.error === 'izin' ? 'izin' : 'hata'; S.hata = r.error; nokta(); ciz(); return; }
  S.me = r.me; S.uyeler = r.list; S.durum = 'acik';
  dinle('aile', 60); for (const u of r.list) if (u.uid !== S.me) dinle(ozelOda(u.uid), 30);
  nokta(); ciz();
}
function dinle(oda, n) {
  S.birak.push(cloudSohbetDinle(oda, n, (L, onbellek) => {
    const ilk = !S.M[oda], esk = S.son[oda] || 0; if (ilk && onbellek && !L.length) return;
    S.M[oda] = L; const son = L[L.length - 1]; if (son) S.son[oda] = Math.max(esk, son.at);
    const gorunur = S.acik && S.oda === oda && !document.hidden;
    if (gorunur) oku(oda);
    else if (!ilk && son && son.uid !== S.me && son.at > esk && !son.gidiyor && !sessiz()) duyur(oda, son);
    nokta(); if (S.acik) { if (S.oda === oda) mesajCiz(); odaCiz(); }
  }, (h) => { if (oda !== 'aile') return; S.birak.forEach((f) => f()); S.birak = []; S.durum = h === 'izin' ? 'izin' : 'hata'; S.hata = h; nokta(); ciz(); }));
}
function duyur(oda, m) {
  if (G.raid?.state === 'raid') return; // savaşta araya girmesin, kırmızı nokta yeter
  G.sfx?.play?.('pop'); G.ui.toast(`💬 ${adi(m.uid)}${oda === 'aile' ? '' : ' (özel)'}`, ozet(m).slice(0, 90), m.c && CIKARTMA[m.c] ? 'img/' + CIKARTMA[m.c][0] : 'img/i-aile.png', () => sohbetAc(oda));
}
function oku(oda) { const t = S.son[oda]; if (t && (okunan()[oda] || 0) < t) { okunan()[oda] = t; S.kirli = true; } }
function nokta() {
  const b = $('btn-sohbet'); if (!b) return; const n = S.durum === 'acik' ? toplamYeni() : 0, i = $('sohbet-n');
  b.classList.toggle('hidden', S.durum !== 'acik'); i.classList.toggle('hidden', !n); i.textContent = n > 9 ? '9+' : n;
}
export const sohbetYeni = () => (S.durum === 'acik' ? toplamYeni() : 0);
// oyun olayından kart (ilan gibi): sohbet kapalıysa sessizce geçer
export function sohbetKart(e, uid) { if (S.durum === 'acik') cloudSohbetYaz(uid ? ozelOda(uid) : 'aile', { e }); }
export const sohbetUyeler = () => (S.durum === 'acik' ? S.uyeler.filter((u) => u.uid !== S.me) : []);

// ---------------- pencere ----------------
export function sohbetAc(hedef) {
  if (!G) return; kur(); if (hedef) S.oda = hedef === 'aile' || hedef.includes('_') ? hedef : S.me ? ozelOda(hedef) : 'aile';
  if (S.oda !== 'aile' && !S.uyeler.some((u) => u.uid === karsi(S.oda))) S.oda = 'aile';
  if (G.ui._tq) G.ui._tq = G.ui._tq.filter((q) => !String(q.t).startsWith('💬')); // sırada bekleyen mesaj haberleri
  S.acik = true; tepsi = ''; secili = ''; enAlt = true; $('sohbet').classList.remove('hidden'); document.body.classList.add('sohbet-acik'); boy(); ciz();
  if (S.durum !== 'acik') baglan(); else cloudBoard().then((r) => { if (r.list) { nabiz = Object.fromEntries(r.list.map((p) => [p.uid, { at: (p.at?.seconds || 0) * 1000, insa: p.insa || [] }])); if (S.acik) { baslikCiz(); odaCiz(); aletCiz(); } } });
}
export function sohbetKapat() {
  if (!S.acik) return false; S.acik = false; document.activeElement?.blur?.(); $('sohbet')?.classList.add('hidden'); document.body.classList.remove('sohbet-acik');
  if (S.kirli) { S.kirli = false; G?.ui.save?.(); } nokta(); return true;
}
// klavye açılınca yazı kutusu üstünde kalsın (iPhone pencereyi küçültmez, kaydırır)
function boy() { const v = window.visualViewport, el = $('sohbet'); if (!el || !S.acik) return; if (v) { el.style.height = v.height + 'px'; el.style.top = v.offsetTop + 'px'; } if (enAlt) alta(); }
const alta = () => { const l = $('sb-liste'); if (l) l.scrollTop = l.scrollHeight; };
function kur() {
  if ($('sohbet')) return; const el = document.createElement('section'); el.id = 'sohbet'; el.className = 'sohbet hidden'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Aile sohbeti');
  el.innerHTML = `<header><div id="sb-bas"></div><button data-sb="ses" id="sb-ses"></button><button data-sb="kapat" aria-label="Sohbeti kapat">✕</button></header><nav id="sb-oda" aria-label="Odalar"></nav><div id="sb-liste" role="log" aria-live="polite"></div>
    <div id="sb-tepsi"></div><div id="sb-alet"></div><form id="sb-form"><button type="button" data-sb="cik" aria-label="Çıkartmalar"><img src="img/portre-mutlu.jpg" alt=""></button><textarea id="sb-yazi" rows="1" maxlength="400" placeholder="Mesaj yaz" aria-label="Mesaj" enterkeyhint="send"></textarea><button type="submit" id="sb-git" aria-label="Gönder"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20.5 21.5 12 3 3.5v6.6L15 12 3 13.9z"/></svg></button></form>`;
  document.body.appendChild(el); const y = $('sb-yazi');
  for (const t of ['keydown', 'keyup', 'pointerdown', 'touchstart', 'wheel']) el.addEventListener(t, (e) => e.stopPropagation(), { passive: true });
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-sb]'); if (b && !b.disabled) is(b.dataset.sb, b.dataset.arg, b); });
  $('sb-form').addEventListener('submit', (e) => { e.preventDefault(); yolla(); });
  // Gönder'e basınca klavye kapanmasın
  $('sb-git').addEventListener('pointerdown', (e) => { if (document.activeElement === y) e.preventDefault(); });
  y.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); yolla(); } });
  y.addEventListener('input', () => { y.style.height = 'auto'; y.style.height = Math.min(110, y.scrollHeight) + 'px'; }); y.addEventListener('focus', () => { if (tepsi) { tepsi = ''; tepsiCiz(); } enAlt = true; });
  $('sb-liste').addEventListener('scroll', () => { const l = $('sb-liste'); enAlt = l.scrollHeight - l.scrollTop - l.clientHeight < 60; }, { passive: true });
  window.visualViewport?.addEventListener('resize', boy); window.visualViewport?.addEventListener('scroll', boy); addEventListener('resize', boy);
}
let sonYolla = 0;
async function gonder(v) {
  if (Date.now() - sonYolla < 500) return false; sonYolla = Date.now(); enAlt = true;
  cloudSohbetYaz(S.oda, v).then((r) => { if (!r.ok) G.ui.toast('Mesaj gitmedi', r.why === 'izin' ? 'Sohbet iznin yok' : 'İnternetini kontrol et', 'img/i-aile.png'); }); return true;
}
async function yolla() { const y = $('sb-yazi'), m = y.value.trim().slice(0, 400); if (!m || S.durum !== 'acik') return; if (await gonder({ m })) { y.value = ''; y.style.height = 'auto'; } }
async function is(a, arg, b) {
  const k = karsi(S.oda);
  if (a === 'kapat') sohbetKapat();
  else if (a === 'ses') { try { localStorage.setItem('pk_sohbet_sessiz', sessiz() ? '0' : '1'); } catch { /* yok */ } baslikCiz(); }
  else if (a === 'oda') { S.oda = arg; tepsi = ''; secili = ''; enAlt = true; ciz(); }
  else if (a === 'cik') { tepsi = tepsi ? '' : 'cik'; if (tepsi) $('sb-yazi').blur(); tepsiCiz(); }
  else if (a === 'cikart') { if (await gonder({ c: arg })) { tepsi = ''; tepsiCiz(); } }
  else if (a === 'hazir') gonder({ m: arg });
  else if (a === 'sec') { secili = secili === arg ? '' : arg; mesajCiz(); }
  else if (a === 'sil') { secili = ''; if (!await cloudSohbetSil(S.oda, arg)) G.ui.toast('Mesaj silinemedi', 'İnternetini kontrol et'); }
  else if (a === 'tekrar') { S.durum = 'yok'; baglan(); ciz(); }
  else if (a === 'pazar') { sohbetKapat(); G.ui.panel('apazar'); }
  else if (a === 'iste') { const now = Date.now(), I = G.eco.w.bld.filter((x) => x.until > now).sort((x, y) => y.until - x.until)[0]; if (!I) return G.ui.toast('Şu an inşaatın yok', 'Bir bina yükseltirken yardım isteyebilirsin', 'img/i-yardim.png'); gonder({ e: { tur: 'yardim', b: I.t, son: I.until } }); }
  else if (a === 'yardim') { b.disabled = true; const r = await sendHelp(arg); if (!r.ok) return G.ui.toast(r.why); G.sfx?.play?.('pop'); G.ui.toast('Yardım gönderildi! 🤝', `+${20 * Math.max(1, G.eco.w.castle)} konserve`, 'img/i-yardim.png'); G.hud?.(true); mesajCiz(); aletCiz(); }
  else if (a === 'hediye') { b.disabled = true; const r = await sendGift(k); if (!r.ok) { G.ui.toast(r.why); return aletCiz(); } G.sfx?.play?.('coin'); cloudSohbetYaz(S.oda, { e: { tur: 'hediye' } }); enAlt = true; aletCiz(); }
}

// ---------------- çizim ----------------
function yaz(id, h) { const el = $(id); if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }
function ciz() { if (!S.acik) return; const ok = S.durum === 'acik'; $('sohbet').classList.toggle('kapali', !ok); if (ok) oku(S.oda); baslikCiz(); odaCiz(); mesajCiz(); tepsiCiz(); aletCiz(); nokta(); }
function baslikCiz() {
  const k = karsi(S.oda), t = nabiz[k]?.at, f = t ? (Date.now() - t) / 60000 : 0, u = S.uyeler.length;
  yaz('sb-bas', k ? `${yuz(k)}<div><b>${esc(adi(k))}</b><small>${!t ? 'Özel sohbet' : f < 3 ? 'Şu an oyunda' : f < 60 ? `${Math.round(f)} dk önce oyundaydı` : f < 1440 ? `${Math.round(f / 60)} saat önce oyundaydı` : `${Math.round(f / 1440)} gün önce oyundaydı`}</small></div>` : `<img src="img/i-aile.png" alt=""><div><b>Aile sohbeti</b><small>${u ? `${u} kişi` : 'Pati Ailesi'}</small></div>`);
  const s = $('sb-ses'), z = sessiz(); s.setAttribute('aria-label', z ? 'Bildirimleri aç' : 'Bildirimleri kapat'); s.setAttribute('aria-pressed', z); s.classList.toggle('sus', z); simYaz(s, '🔔');
}
function odaCiz() {
  if (S.durum !== 'acik') return yaz('sb-oda', '');
  const now = Date.now(), d = (oda, ic, ad, on) => { const n = oda === S.oda ? 0 : yeniSay(oda); return `<button data-sb="oda" data-arg="${esc(oda)}" class="${oda === S.oda ? 'secili' : ''}" ${oda === S.oda ? 'aria-current="true"' : ''}>${ic}${on ? '<u></u>' : ''}${n ? `<i>${n > 9 ? '9+' : n}</i>` : ''}<small>${esc(ad)}</small></button>`; };
  yaz('sb-oda', d('aile', '<img src="img/i-aile.png" alt="">', 'Herkes') + S.uyeler.filter((u) => u.uid !== S.me).map((u) => d(ozelOda(u.uid), yuz(u.uid), u.ad, nabiz[u.uid] && now - nabiz[u.uid].at < 180e3)).join(''));
}
function kart(m) {
  const e = m.e, ben = m.uid === S.me;
  if (e.tur === 'yardim') { const ad = B[e.b]?.ad || 'Bina', bitti = !(e.son > Date.now()), n = ben ? 0 : helpsLeft(m.uid); return `<div class="sb-kart"><img src="img/i-yardim.png" alt=""><div><b>${ben ? 'Yardım istedin' : 'Yardım istiyor'}</b><small>${ad} ${bitti ? 'tamamlandı' : 'yükseliyor'}</small></div>${ben || bitti ? '' : `<button data-sb="yardim" data-arg="${esc(m.uid)}" ${n > 0 ? '' : 'disabled'}>${n > 0 ? 'Yardım et' : 'Yardım ettin'}</button>`}</div>`; }
  if (e.tur === 'hediye') return `<div class="sb-kart"><img src="img/i-hediye.png" alt=""><div><b>${ben ? 'Hediye gönderdin' : 'Sana hediye gönderdi'}</b><small>Postacı kedi kaleye getirir</small></div></div>`;
  if (e.tur === 'ilan' && Object.hasOwn(RES, e.k)) return `<div class="sb-kart"><img src="${RES[e.k].img}" alt=""><div><b>${(+e.n || 0).toLocaleString('tr-TR')} ${RES[e.k].ad}</b><small>${(+e.fiyat || 0).toLocaleString('tr-TR')} konserveye satılık</small></div><button data-sb="pazar">Pazara git</button></div>`;
  if ((e.tur === 'takas' && Object.hasOwn(RES, e.k) && Object.hasOwn(RES, e.k2)) || (e.tur === 'istek' && Object.hasOwn(RES, e.k))) { const s = (n) => (+n || 0).toLocaleString('tr-TR'), t = e.tur === 'takas'; return `<div class="sb-kart"><img src="${RES[e.k].img}" alt=""><div><b>${s(e.n)} ${RES[e.k].ad}${t ? '' : ' arıyor'}</b><small>${t ? `${s(e.n2)} ${RES[e.k2].ad.toLocaleLowerCase('tr')} ile takas` : `${s(e.fiyat)} konserve veriyor`}</small></div><button data-sb="pazar">Pazara git</button></div>`; }
  return '<div class="sb-bal">Bu mesaj için oyunu güncelle</div>';
}
function mesajCiz() {
  if (!S.acik) return;
  if (S.durum !== 'acik') return yaz('sb-liste', S.durum === 'izin' ? '<div class="sb-bos"><img src="img/portre-saskin.jpg" alt=""><b>Sohbet sana henüz açık değil</b><small>Bu sohbeti sadece aile üyeleri görür. Oyunu kuran kişi seni Yönetici panelinden aileye eklemeli.</small><button data-sb="tekrar">Tekrar dene</button></div>'
    : S.durum === 'hata' ? `<div class="sb-bos"><img src="img/portre-uzgun.jpg" alt=""><b>Sohbete bağlanamadım</b><small>${esc(S.hata)}. İnternetini kontrol et.</small><button data-sb="tekrar">Tekrar dene</button></div>` : !onlineOn() ? '<div class="sb-bos"><img src="img/portre-saskin.jpg" alt=""><b>Önce giriş yap</b><small>Sohbet için internete bağlı bir hesapla oynamalısın.</small></div>' : '<div class="sb-bos"><small>Bağlanıyor…</small></div>');
  const L = S.M[S.oda] || [], ozel = S.oda !== 'aile'; let h = '', gun = '', once = null;
  for (const m of L) {
    const d = new Date(m.at).toDateString(), ben = m.uid === S.me; if (d !== gun) { gun = d; once = null; const bug = new Date(), dun = new Date(bug - 864e5); h += `<p class="sb-gun">${d === bug.toDateString() ? 'Bugün' : d === dun.toDateString() ? 'Dün' : new Date(m.at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}</p>`; }
    const yeni = !once || once.uid !== m.uid || m.at - once.at > 5 * 60e3, ic = m.c ? (Object.hasOwn(CIKARTMA, m.c) ? `<img class="sb-cik" src="img/${CIKARTMA[m.c][0]}" alt="${CIKARTMA[m.c][1]}">` : '') : m.e ? kart(m) : `<div class="sb-bal">${sim(esc(m.m))}</div>`;
    h += `<div class="sb-m ${ben ? 'ben' : ''} ${yeni ? 'yeni' : ''}">${ben || ozel ? '' : yeni ? yuz(m.uid) : '<span class="sb-yuz bos"></span>'}<div>${yeni && !ben && !ozel ? `<b class="sb-ad" style="color:${renk(m.uid)}">${esc(adi(m.uid))}${m.uid === yoneticiKim() ? ' <em class="kur-n">👑 Kurucu</em>' : ''}</b>` : ''}${ben ? `<div data-sb="sec" data-arg="${m.id}">${ic}</div>` : ic}<small>${m.gidiyor ? 'Gönderiliyor' : saat(m.at)}${secili === m.id ? ` <button data-sb="sil" data-arg="${m.id}">Mesajı sil</button>` : ''}</small></div></div>`; once = m;
  }
  yaz('sb-liste', h || `<div class="sb-bos"><img src="img/portre-mutlu.jpg" alt=""><b>${ozel ? `${esc(adi(karsi(S.oda)))} ile ilk mesaj` : 'Sohbeti sen başlat'}</b><small>${ozel ? 'Burayı oyunda sadece ikiniz görürsünüz.' : 'Buraya yazdığını bütün aile görür.'}</small></div>`); if (enAlt) { alta(); for (const i of $('sb-liste').querySelectorAll('img:not([data-y])')) { i.dataset.y = 1; if (!i.complete) i.onload = () => enAlt && alta(); } }
}
function tepsiCiz() { yaz('sb-tepsi', tepsi ? `<div class="sb-cikler">${Object.entries(CIKARTMA).map(([k, [r, ad]]) => `<button data-sb="cikart" data-arg="${k}"><img src="img/${r}" alt=""><small>${ad}</small></button>`).join('')}</div>` : ''); $('sohbet')?.classList.toggle('tepsili', !!tepsi); if (enAlt) alta(); }
function aletCiz() {
  if (S.durum !== 'acik') return yaz('sb-alet', ''); const k = karsi(S.oda), insa = k && (nabiz[k]?.insa || []).some((x) => x.until > Date.now()), n = k ? helpsLeft(k) : 0;
  yaz('sb-alet', (k ? `<button class="is" data-sb="hediye" ${giftSentToday(k) ? 'disabled' : ''}><img src="img/i-hediye.png" alt="">${giftSentToday(k) ? 'Bugün gönderdin' : 'Hediye gönder'}</button>${insa ? `<button class="is" data-sb="yardim" data-arg="${esc(k)}" ${n > 0 ? '' : 'disabled'}><img src="img/i-yardim.png" alt="">İnşaatına yardım et</button>` : ''}` : '<button class="is" data-sb="iste"><img src="img/i-yardim.png" alt="">Yardım iste</button><button class="is" data-sb="pazar"><img src="img/i-siparis.png" alt="">Pazar</button>')
    + HAZIR[k ? 'ozel' : 'aile'].map((t) => `<button data-sb="hazir" data-arg="${esc(t)}">${sim(t)}</button>`).join(''));
}
