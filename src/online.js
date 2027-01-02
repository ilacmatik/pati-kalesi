// Online: aile sıralaması ve günlük hediyeler (Firebase varsa)
import { koyOzet } from './koyOzet.js?v=199';
import { seriSonra, canavarCan, canavarImg, zayifVar, ZAYIF_KAT, ESIK, esikAcik, seriKat } from './canavar.js?v=199';
import { cloudEnabled, cloudProfile, cloudBoard, cloudGift, cloudInbox, cloudInboxSil, cloudBoss, cloudBossHit, cloudPazar, cloudPazarYaz } from './cloud.js?v=199';
import { B, UNITS, HEROES, RES, ITEMS } from './data.js?v=199';
import { pazarKontrol } from './aileCarsi.js?v=199';
import { hedefYaz } from './aileHedef.js?v=199';
import { yoneticiKim } from './sohbet.js?v=199';
import { castleName } from './levels.js?v=199';

let G = null, SAVE = null, timer = null;
const dayNo = (t) => Math.floor((t + 3 * 3600e3) / 86400e3); // Türkiye günü

export function onlineOn() { return cloudEnabled() && !!SAVE?.user?.uid; }

// düello için ordu: boştaki + yaralı (yaralılar savaşta iyileşmiş sayılır), iki taraf da aynı ölçüyle
const tumOrdu = (e) => { const o = {}; for (const [k, n] of Object.entries(e.army)) if (n > 0) o[k] = n; for (const [k, n] of Object.entries(e.wounded || {})) if (n > 0) o[k] = (o[k] || 0) + n; return o; };
export function profileOf(game, user) {
  const e = game.eco, w = e.w, guc = e.towerMyPower(true) || 0; w.gucRekor = Math.max(w.gucRekor || 0, guc);
  return { ad: user.name, surum: window.PK_SURUM, kur: w.kurucu && w.kurGor ? true : null, gucR: w.gucRekor, kahG: e.kahToplam, kahV: 2, lig: e.ligProfil(), kale: w.castle, kaleAd: castleName(w.castle), lvl: w.lvl || 1, guc, kule: e.tower.best || 0, hukum: (e.prestige.n || 0) + 1, altin: e.prestige.total || 0,
    etk: { key: w.event?.key, pts: w.event?.pts || 0 }, etkPrev: w.etkPrev || null,
    // ziyaret ve dostluk düellosu için: ordu, birim güçleri, takım, binalar
    ordu: tumOrdu(e), bp: Object.fromEntries(Object.keys(UNITS).map((k) => [k, Math.round(e.unitPower(k, 'fare') * 10) / 10])),
    takim: e.team.sav.map((id) => ({ id, lv: e.heroLv(id), st: e.star(id) })), vali: e.team.vali ? { id: e.team.vali, lv: e.heroLv(e.team.vali) } : null,
    binalar: Object.entries(w.bld.reduce((o, b) => { if (b.lv >= 1) { const x = (o[b.t] ??= [0, 0]); x[0] = Math.max(x[0], b.lv); x[1]++; } return o; }, {})).map(([t, [lv, n]]) => `${t}:${lv}:${n}`), // Firestore iç içe dizi kabul etmez
    duel: duelHafta(w).pts, duelW: duelHafta(w).week, unvan: e.unvan().ad, arma: e.eyArma(), kart: e.kartAcik() ? { is: e.kart.is.slice(0, 3), n: e.kartSay() } : null, tmb: e.tombAcik() ? { w: e.tomb.wk, s: e.tombSatir() } : null, rozet: e.rozetler(), sus: Object.values(w.sus || {}), hikaye: (w.hikaye?.yildiz || []).reduce((a, b) => a + b, 0), hikayeB: (w.hikaye?.yildiz || []).length, kostum: w.kostum || 'klasik', kl: e.kilicNo(), koy: koyOzet(e), akv: w.akv ? { b: w.akv.b.slice(0, 30).map((f) => `${f.t}:${f.c || ''}:${Math.round(e.akvBoy(f) * 100)}`), s: Object.keys(w.akv.sus || {}).filter((k) => w.akv.sus[k]), z: w.akv.tz ? 1 : 0 } : null, oyun: e.oyunOzet(), cihazTur: /iPhone|iPad/.test(navigator.userAgent) ? 'iPhone' : /Android/.test(navigator.userAgent) ? 'Android' : 'Bilgisayar',
    insa: w.bld.filter((b) => b.until && b.until > Date.now()).sort((a, b) => b.until - a.until).slice(0, 2).map((b) => ({ ad: B[b.t].ad, lv: b.lv + 1, until: b.until })) };
}
async function pushProfile() { if (!onlineOn()) return; await cloudProfile(SAVE.user.uid, profileOf(G, SAVE.user)); }
async function checkInbox() {
  if (!onlineOn()) return;
  if (kutuda) return; kutuda = true; try { await kutuIsle(await cloudInbox()); } finally { kutuda = false; }
}
// sıra: kayda işle → telefona yaz → kutudan sil. İşlenen numaralar kayıtta durur; silme yarıda kalırsa ikinci kez verilmez
let kutuda = false;
export async function kutuIsle(gelen) {
  if (!gelen.length) return; const w = G.eco.w, alinan = (w.kutuAlinan ??= []), list = gelen.filter((g) => !g._id || !alinan.includes(g._id));
  for (const g of list) { if (g._id) alinan.push(g._id);
    if (g.yonetim) { yonetimAl(g); continue; }
    if (g.ozel) { const x = G.eco.ozelAl(g.ozel); if (x) ozelGoster(g.ozel, x.r); continue; }
    if (g.duello) { // biri bizimle dostluk düellosu yaptı
      const sav = g.duello.kazanan === 'sen', c = Math.max(1, G.eco.w.castle);
      if (sav) { G.eco.give({ konserve: 60 * c }); duelHafta(G.eco.w).pts += 5; }
      G.ui.toast(`${g.ad || 'Bir kedi'} seninle dostluk düellosu yaptı! 🤝`, sav ? `Kalen dayandı: +${60 * c} konserve. Dostluk kazandı!` : 'Bu sefer o kazandı. Dostluk kazandı! Rövanş için dokun', 'img/i-siralama.png', () => G.ui.panel('siralama', 'duello'));
      continue;
    }
    if (g.pazarSatis) { const P0 = g.pazarSatis; G.eco.res.konserve += P0.fiyat; G.ui.toast(`🏪 ${g.ad || 'Bir kedi'} pazardan aldı!`, `${P0.n} ${RES[P0.k]?.ad || P0.k} sattın: +${P0.fiyat} konserve`, RES[P0.k]?.img || 'img/konserve.png'); G.eco.gunlukYaz?.('🏪', `${g.ad} aile pazarından ${P0.n} ${RES[P0.k]?.ad} aldı`); continue; }
    if (g.yardim) { // aileden inşaat yardımı: en uzun inşaat kısalır
      const e = G.eco, now = Date.now(), b = e.w.bld.filter((x) => x.until && x.until > now).sort((a, c) => c.until - a.until)[0];
      if (b) { const cut = Math.max(300e3, (b.until - now) * .08); b.until = Math.max(now + 1000, b.until - cut); G.ui.toast(`${g.ad || 'Bir kedi'} inşaata yardım etti! 🤝`, `${B[b.t].ad}: ${Math.round(cut / 60000)} dk kısaldı`, 'img/i-yardim.png'); }
      else { e.give({ konserve: 50 * Math.max(1, e.w.castle) }); G.ui.toast(`${g.ad || 'Bir kedi'} yardım gönderdi! 🤝`, 'İnşaatın yoktu, konserve oldu', 'img/i-yardim.png'); }
      continue;
    }
    if (g.kart) { const r = G.eco.kartGeldi(g.kart); if (r) G.ui.toast(`${g.ad || 'Bir kedi'} sana kart gönderdi!`, `${r.k.ad}${r.yeni ? ', albümüne eklendi' : ''}`, r.k.img, () => G.ui.panel('album')); continue; }
    const got = G.eco.give(g.hediye || {});
    const txt = Object.entries(got).filter(([, v]) => v).map(([k, v]) => `${v} ${k === 'konserve' ? 'konserve' : k === 'anahtar' ? 'anahtar' : k.startsWith('p:') ? 'parça' : k === 'h5' ? '5 dk hızlandırma' : k}`).join(', ');
    G.ui.toast(`${g.ad || 'Bir kedi'} hediye gönderdi! 🎁`, txt, 'img/i-hediye.png');
    G.sfx?.play?.('win');
  }
  if (alinan.length > 150) w.kutuAlinan = alinan.slice(-150);
  G.hud(true); if (G.ui.save?.() !== false) await cloudInboxSil(gelen.map((g) => g._id).filter(Boolean));
}
export function startOnline(game, save) {
  G = game; SAVE = save; document.body.classList.toggle('kurucu', !!game.eco?.w.kurucu); if (game.eco) game.eco.cevrimici = onlineOn();
  if (!cloudEnabled()) return;
  clearInterval(timer);
  setTimeout(() => { pushProfile(); checkInbox(); }, 4000);
  setTimeout(claimEventRank, 9000); setTimeout(yonetimGoster, 12000);
  timer = setInterval(() => { if (!game.paused) { pushProfile(); checkInbox(); aileKontrol(); } }, 90000);
  setTimeout(aileKontrol, 7000);
}
export async function loadBoard() { await pushProfile(); return cloudBoard(); }
// hediye: kişi başı günde 1
export function giftSentToday(uid) { const g = G.eco.w.gifts; return !!g && g.day === dayNo(Date.now()) && g.to.includes(uid); }
// Yönetim Merkezi: mesaj ve isteğe bağlı hediye. Gidenlerin kimlikleri döner
export async function yonetimGonder(uids, { bas, msj, r }) {
  const id = 'yn-' + Date.now().toString(36), S = []; for (const u of uids) if (await cloudGift(u, { ad: SAVE.user.name, yonetim: { id, bas: String(bas).slice(0, 40), msj: String(msj || '').slice(0, 240), r } })) S.push(u); return S;
}
const yaziEsc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
// kayda yazılır, uygun anda gösterilir: savaşta ya da pencere açıkken bekler, oyun kapansa da kaybolmaz
export function yonetimGoster() {
  const L = G?.eco?.w.yonMesaj; if (!L?.length) return; clearTimeout(yonT);
  if (document.querySelector('#modal:not(.hidden)') || G.raid?.state === 'raid' || G.paused) { yonT = setTimeout(yonetimGoster, 3000); return; }
  const m = L[0], r = Object.entries(m.r || {}); G.sfx?.play?.('win');
  G.ui.modal({ title: `👑 ${m.bas}`, img: r.length ? 'img/i-hediye.png' : 'img/portre-mutlu.jpg', html: `<div class="yn-gelen">${m.msj ? `<p>${yaziEsc(m.msj)}</p>` : ''}${r.length ? `<div>${r.map(([k, v]) => { const I = RES[k] || ITEMS[k]; return I ? `<span><img src="${I.img}" alt=""><b>${v.toLocaleString('tr-TR')}</b><small>${I.ad}</small></span>` : ''; }).join('')}</div>` : ''}<small>${yaziEsc(m.kim)}</small></div>`, btn: r.length ? 'Teşekkürler!' : 'Tamam' });
  L.shift(); G.ui.save?.(); if (L.length) yonT = setTimeout(yonetimGoster, 3000);
}
let yonT = 0;
function yonetimAl(g) {
  const w = G.eco.w, Y = g.yonetim, yk = yoneticiKim(), r = {}; if (yk && g.from !== yk) return; // yalnız gerçek yönetici
  for (const [k, v] of Object.entries(Y.r || {})) if ((RES[k] || ITEMS[k]) && v > 0) r[k] = Math.min(1e6, Math.floor(v));
  G.eco.give(r); G.hud?.(true); (w.yonMesaj ??= []).push({ bas: String(Y.bas || 'Mesajın var').slice(0, 40), msj: String(Y.msj || '').slice(0, 240), r, kim: String(g.ad || 'Yönetici').slice(0, 20) }); yonT = setTimeout(yonetimGoster, 600);
}
function ozelGoster(o, r) {
  if (document.querySelector('#modal:not(.hidden)') || G.raid?.state === 'raid') { setTimeout(() => ozelGoster(o, r), 3000); return; }
  G.sfx?.play?.('win'); G.ui.modal({ title: `🎁 ${o.baslik || 'Sana özel hediye'}`, img: 'img/r-sofra.png', text: `${Object.entries(r).map(([k, v]) => `${v} ${RES[k].ad}`).join(', ')} deposuna kondu. Kahramanlara ikram edersen 1 saat %20 güçlenirler. Afiyet olsun!`, btn: 'Teşekkürler!' });
}
export async function sendGift(uid) {
  if (giftSentToday(uid)) return { ok: false, why: 'Bugün zaten hediye gönderdin' };
  const c = Math.max(1, G.eco.w.castle), r = Math.random();
  const hediye = { konserve: 120 * c, ...(r < .3 ? { anahtar: 1 } : r < .7 ? { h5: 2 } : { parca: 3 }) };
  const ok = await cloudGift(uid, { ad: SAVE.user.name, hediye });
  if (!ok) return { ok: false, why: 'Gönderilemedi, internet bağlantını kontrol et' };
  const w = G.eco.w, d = dayNo(Date.now()); if (!w.gifts || w.gifts.day !== d) w.gifts = { day: d, to: [] }; w.gifts.to.push(uid);
  G.ui.save?.(); return { ok: true };
}

// ---------------- inşaat yardımı: her aile üyesine günde 3 ----------------
export function helpsLeft(uid) { const h = G.eco.w.helps, d = dayNo(Date.now()); return !h || h.day !== d ? 3 : 3 - (h.to[uid] || 0); }
export async function sendHelp(uid) {
  if (helpsLeft(uid) < 1) return { ok: false, why: 'Bugün ona 3 kez yardım ettin' };
  const ok = await cloudGift(uid, { ad: SAVE.user.name, yardim: 1 });
  if (!ok) return { ok: false, why: 'Gönderilemedi, internet bağlantını kontrol et' };
  const w = G.eco.w, d = dayNo(Date.now()); if (!w.helps || w.helps.day !== d) w.helps = { day: d, to: {} }; w.helps.to[uid] = (w.helps.to[uid] || 0) + 1;
  G.eco.give({ konserve: 20 * Math.max(1, w.castle) }); G.eco.gainXp(5); G.ui.save?.(); return { ok: true };
}
// ---------------- Aile canavarı: haftalık ortak düşman ----------------
export const weekNo = (t = Date.now()) => Math.floor((t + 3 * 3600e3 - 4 * 86400e3) / (7 * 86400e3)); // pazartesi başlar
export const BOSS_CD = 4 * 3600e3; // her oyuncu 4 saatte bir vurur
export async function bossMax() { const r = await cloudBoard(); if (r.error || !r.list?.length) return 0; return canavarCan(r.list.map((p) => (p.uid === r.me ? { ...p, guc: G.eco.towerMyPower(true), kale: G.eco.w.castle, at: Date.now() } : p))); }
export function bossHitPower() { const e = G.eco; return Math.round((e.towerMyPower(true) * 3 + 500 * e.w.castle) * (1 + e.hero('pirlanta') + e.heroFor('topcu') * .5) * (.9 + Math.random() * .2)); }
export async function loadBoss() { return cloudBoss(); }
export async function hitBoss(kat = 1) { // kat: bizzat dövüşün getirdiği pay (1 ile 1,5 arası)
  const w = G.eco.w, now = Date.now(), wk = weekNo(now);
  if (w.aileVur && now - w.aileVur < BOSS_CD) return { ok: false, why: 'Ordun dinleniyor' };
  if (!G.eco.armyCount(G.eco.army)) return { ok: false, why: 'Orduda asker yok: önce kışlada eğit' };
  const zayif = zayifVar(G.eco.army, now), dmg = Math.round(bossHitPower() * (zayif ? ZAYIF_KAT : 1) * Math.max(1, Math.min(1.5, +kat || 1))), max = await bossMax(), ok = max > 0 && await cloudBossHit(wk, max, dmg, SAVE.user.name); // liste gelmediyse vurma: canavar 60.000 canla doğup tek vuruşta ölüyordu
  if (!ok) return { ok: false, why: 'Vurulamadı, internet bağlantını kontrol et' };
  w.aileVur = now; w.aileWeek = wk; G.eco.gainXp(20); G.eco.evPts?.('av', 40); G.ui.save?.();
  return { ok: true, dmg, zayif };
}
// canavar ölünce: katkısı olan herkes bir kez ödül alır (katkıya göre)
export function bossReward(share, seri = 0) { const c = Math.max(1, G.eco.w.castle), k = seriKat(seri); return { konserve: Math.round(1500 * c * (.5 + share) * k), parca: Math.round((6 + share * 20) * k), anahtar: 2, h60: 3 }; }
// canı dörtte bir azaldıkça açılan sandıklar: bu hafta vuran herkes her birini bir kez alır
export function esikHazir(boss, me) { const w = G.eco.w; if (!boss?.hits?.[me]) return 0; return Math.max(0, esikAcik(boss) - (w.aileEsik?.wk === boss.week ? w.aileEsik.n : 0)); }
export function esikAl(boss, me) {
  const n = esikHazir(boss, me); if (!n) return { ok: false, why: 'Hazır sandık yok' }; const w = G.eco.w, c = Math.max(1, w.castle), b0 = w.aileEsik?.wk === boss.week ? w.aileEsik.n : 0, T = {};
  for (let i = b0; i < b0 + n; i++) for (const [k, v] of Object.entries(ESIK[i][1](c))) T[k] = (T[k] || 0) + v; w.aileEsik = { wk: boss.week, n: b0 + n }; G.eco.give(T); G.ui.save?.(); return { ok: true, n, r: T };
}
export function claimBoss(boss, me) {
  const w = G.eco.w, wk = boss.week; if (w.aileOdul === wk) return { ok: false, why: 'Bu haftanın ödülünü aldın' };
  const my = boss.hits?.[me] || 0, tot = Object.values(boss.hits || {}).reduce((a, b) => a + b, 0) || 1;
  if (!my) return { ok: false, why: 'Bu canavara hiç vurmadın' };
  const r = bossReward(my / tot, boss.seri); G.eco.give(r); w.aileOdul = wk; G.ui.save?.(); return { ok: true, r };
}

// biten etkinliğin aile sıralaması ödülü (ilk 3)
async function claimEventRank() {
  if (!onlineOn()) return; const w = G.eco.w, P = w.etkPrev; if (!P || w.etkOdul === P.key) return;
  const r = await cloudBoard(); if (r.error) return;
  const L = r.list.map((p) => (p.uid === r.me ? P.pts : p.etkPrev?.key === P.key ? p.etkPrev.pts : p.etk?.key === P.key ? p.etk.pts : 0)).sort((a, b) => b - a);
  const rank = L.indexOf(P.pts) + 1; w.etkOdul = P.key;
  if (rank >= 1 && rank <= 3 && L.length > 1) { const got = G.eco.give(G.eco.rankReward(rank)); G.ui.toast(`Etkinlikte ailede ${rank}. oldun! ${['🥇', '🥈', '🥉'][rank - 1]}`, 'Sıralama ödülü depoya eklendi', 'img/i-siralama.png'); G.sfx?.play?.('win'); }
  G.ui.save?.();
}

// ana ekranda aile bildirimi: canavara saldıran olursa haber ver, vuruş hakkın ya da yardım bekleyen varsa ikon parlasın
// haftalık aile hedefi: payım en az 3 puan arttıysa (ya da zorla) yazar, güncel belgeyi döner
let hdSira = null;
export function hedefEsitle(zorla) { return (hdSira ??= hedefEs(zorla).catch((e) => { console.warn('Hedef', e); return null; }).finally(() => { hdSira = null; })); }
async function hedefEs(zorla) {
  if (!onlineOn()) return null; const e = G.eco, r = await cloudPazar('hedef'); if (r.error) return null; let D = r.ilan?.week ? r.ilan : null;
  const H = e.hedefHafta(), pay = e.hedefPay(), var1 = D?.week === H.wk ? (D.kat?.[r.me] ?? -1) : -1;
  if (var1 < 0 || pay >= var1 + 3 || (zorla && pay > var1)) {
    let uye = D?.uye || 1; if (D?.week !== H.wk) { const L = await cloudBoard(); if (!L.error) uye = L.list.filter((p) => p.uid === L.me || (p.at?.toMillis?.() ?? +p.at ?? 0) > Date.now() - 7 * 864e5).length; }
    const y = await cloudPazarYaz((x, uid) => hedefYaz(x, uid, SAVE.user.name, H.wk, pay, uye), 'hedef'); if (y.ok) D = y.sonuc;
  }
  G._hedef = { D, me: r.me }; const n = e.hedefHazir(D, r.me).length;
  if (n && G._hdN !== n && G.raid?.state !== 'raid') G.ui.toast('🎁 Aile hedefi sandığı açıldı!', 'Ailece başardınız, ödülünü al', 'img/i-sandik-altin.png', () => G.ui.panel('aile', '')); G._hdN = n; return G._hedef;
}
async function aileKontrol() {
  if (!onlineOn()) return; await pazarKontrol(G).catch((e) => console.warn('Pazar', e));
  await hedefEsitle();
  const [b, r] = await Promise.all([cloudBoss(), cloudBoard()]); if (b.error || r.error) return;
  const w = G.eco.w, now = Date.now(), wk = weekNo(now), boss = b.boss?.week === wk ? b.boss : null;
  const hazir = !w.aileVur || now - w.aileVur >= BOSS_CD, canli = !boss || boss.hp > 0, odul = boss && boss.hp <= 0 && boss.hits?.[b.me] && w.aileOdul !== wk;
  const esik = esikHazir(boss, b.me) > 0, yardim = r.list.some((p) => p.uid !== r.me && (p.insa || []).some((x) => x.until > now) && helpsLeft(p.uid) > 0);
  G._aileDikkat = (canli && hazir && G.eco.armyCount(G.eco.army) > 0) || odul || esik || yardim || G._hdN > 0 || G._apzYeni > 0;
  // yeni saldıranlar
  const eski = G._aileHits || (G._aileHits = { ...(boss?.hits || {}) }), yeni = Object.keys(boss?.hits || {}).filter((u) => u !== b.me && (boss.hits[u] || 0) > (eski[u] || 0));
  if (G._aileIlk && yeni.length) G.ui.toast(`${boss.names?.[yeni[0]] || 'Ailen'} aile canavarına saldırdı! ⚔`, odul ? 'Canavar yenildi, ödülünü al!' : 'Sen de saldır, birlikte yenelim', canavarImg(wk), () => G.ui.panel('aile'));
  else if (!G._aileIlk && odul) G.ui.toast('Aile canavarı yenildi! 🎉', 'Ödülünü almak için dokun', canavarImg(wk), () => G.ui.panel('aile'));
  G._aileIlk = true; G._aileHits = { ...(boss?.hits || {}) };
}

// ---------------- Dostluk düellosu: yağma yok, kimse kaybetmez, sonuç hep "Dostluk kazandı!" ----------------
// kedi askerleri arasında taş-kâğıt-makas: satır saldıran, sütun savunan
const DUEL_VS = {
  kilicli: { okcu: 1.3, avci: 1.3, topcu: 1.2 }, kalkanli: { kilicli: 1.25, kazmaci: 1.2 }, okcu: { kalkanli: 1.2, mizrakli: 1.25 },
  topcu: { kalkanli: 1.3, mizrakli: 1.2 }, kazmaci: { topcu: 1.25, okcu: 1.1 }, mizrakli: { kilicli: 1.25, kalkanli: 1.15 }, avci: { topcu: 1.3, okcu: 1.15 },
};
function duelHafta(w) { const wk = weekNo(); if (!w.duello || w.duello.week !== wk) w.duello = { week: wk, pts: 0, gun: -1, n: 0, rakip: [] }; return w.duello; }
// bir ordunun karşı orduya göre etkin gücü
function etkin(ordu, bp, karsi) {
  const tk = Object.values(karsi).reduce((a, b) => a + b, 0) || 1;
  return Object.entries(ordu).reduce((s, [k, n]) => { let f = 0; for (const [d, m] of Object.entries(karsi)) f += (DUEL_VS[k]?.[d] || 1) * m / tk; return s + n * (bp[k] || 0) * (f || 1); }, 0);
}
export function duelHakki(uid) {
  const D = duelHafta(G.eco.w), gun = dayNo(Date.now());
  if (D.gun !== gun) { D.gun = gun; D.n = 0; D.rakip = []; }
  if (D.n >= 3) return { ok: false, why: 'Bugünkü 3 düello hakkın bitti' };
  if (D.rakip.includes(uid)) return { ok: false, why: 'Bugün onunla zaten düello yaptın' };
  if (!G.eco.armyCount(G.eco.army)) return { ok: false, why: 'Orduda asker yok: önce kışlada eğit' };
  return { ok: true, kalan: 3 - D.n };
}
export function duelOnizle(p) {
  const e = G.eco, my = tumOrdu(e), bp = Object.fromEntries(Object.keys(UNITS).map((k) => [k, Math.round(e.unitPower(k, 'fare') * 10) / 10]));
  const eski = !p.ordu || !p.bp; // eski sürümdeki rakibin ordu ayrıntısı yok: toplam gücünü kullan
  // iki taraf aynı formülle: birim gücü × karşı birim çarpanı × krallık seviyesi; savunana +%10 kale avantajı
  const A = Math.round(etkin(my, bp, p.ordu || {}) * (1 + .01 * (e.w.lvl || 1)));
  const D = Math.round((eski ? (p.guc || 0) : etkin(p.ordu, p.bp, my) * (1 + .01 * (p.lvl || 1))) * 1.1);
  return { A, D, my, eski };
}
export async function duello(p) {
  const h = duelHakki(p.uid); if (!h.ok) return h;
  const { A, D } = duelOnizle(p), ra = A * (.9 + Math.random() * .2), rd = D * (.9 + Math.random() * .2), win = ra >= rd;
  const e = G.eco, c = Math.max(1, e.w.castle), Dw = duelHafta(e.w);
  const odul = win ? { konserve: 120 * c, parca: 1 } : { konserve: 40 * c };
  const got = e.give(odul), puan = win ? 10 : 3, xp = win ? 25 : 10; Dw.pts += puan; Dw.n++; e.w.stats.duel = (e.w.stats.duel || 0) + 1; Dw.rakip.push(p.uid); e.gainXp(xp);
  await cloudGift(p.uid, { ad: SAVE.user.name, duello: { kazanan: win ? 'o' : 'sen', A: Math.round(ra), D: Math.round(rd) } });
  G.ui.save?.(); pushProfile();
  return { ok: true, win, A: Math.round(ra), D: Math.round(rd), odul, got, puan, xp, pts: Dw.pts, kalan: 3 - Dw.n, toplamN: (Dw.top = (Dw.top || 0) + 1) };
}

// ---------------- İttifak savaşı: hafta sonu ailece ortak düşman ordusu (aile/ittifak) ----------------
export const ITT_CD = 2 * 3600e3, ittifakCan = (c) => Math.max(250000, Math.round(c * .8)); // iki gün, 2 saatte bir vuruş
export function ittifakAktif(t = Date.now()) { const g = new Date(t + 3 * 3600e3).getUTCDay(); return g === 6 || g === 0; }
export async function loadIttifak() { const [r, can] = await Promise.all([cloudBoss('ittifak'), bossMax()]); return r.error ? r : !can ? { error: 'Aile listesi yüklenemedi, biraz sonra tekrar dene' } : { ...r, can: Math.round(ittifakCan(can) * seriKat(seriSonra(r.boss))) }; }
export async function hitIttifak() {
  const w = G.eco.w, now = Date.now(), wk = weekNo(now);
  if (!ittifakAktif(now)) return { ok: false, why: 'İttifak savaşı hafta sonu açılır' };
  if (w.ittVur && now - w.ittVur < ITT_CD) return { ok: false, why: 'Ordun dinleniyor' };
  if (!G.eco.armyCount(G.eco.army)) return { ok: false, why: 'Orduda asker yok' };
  const dmg = Math.round(bossHitPower() * 1.2), max = await bossMax(), ok = max > 0 && await cloudBossHit(wk, ittifakCan(max), dmg, SAVE.user.name, 'ittifak');
  if (!ok) return { ok: false, why: 'Vurulamadı, bağlantını kontrol et' };
  w.ittVur = now; G.eco.gainXp(25); G.eco.gunlukYaz?.('⚔', `İttifak savaşında düşmana ${dmg.toLocaleString('tr-TR')} hasar verdin`); G.ui.save?.();
  return { ok: true, dmg };
}
export function claimIttifak(b, me) {
  const w = G.eco.w; if (!b) return { ok: false, why: 'Savaş yok' };
  if (w.ittOdul === b.week) return { ok: false, why: 'Bu haftanın ödülünü aldın' };
  if (ittifakAktif() && b.week === weekNo() && b.hp > 0) return { ok: false, why: 'Savaş sürüyor: düşman yenilince ya da hafta sonu bitince' };
  const L = Object.entries(b.hits || {}).sort((a, c) => c[1] - a[1]), i = L.findIndex(([u]) => u === me); if (i < 0) return { ok: false, why: 'Bu savaşa katılmadın' };
  const tot = L.reduce((a, [, v]) => a + v, 0) || 1, pay = L[i][1] / tot, c = Math.max(1, w.castle), kazandi = b.hp <= 0;
  const r = { konserve: Math.round(2000 * c * (.4 + pay) * (kazandi ? 1.5 : 1)), parca: 8 + Math.round(pay * 20), anahtar: (kazandi ? 2 : 1) + (i === 0 ? 2 : i === 1 ? 1 : 0) };
  G.eco.give(r); w.ittOdul = b.week; G.ui.save?.(); return { ok: true, r, sira: i + 1, kazandi };
}
// ---------------- Aile pazarı: aileCarsi.js ----------------
export const kimim = () => ({ uid: SAVE?.user?.uid, ad: SAVE?.user?.name || 'Kedi' });
