// Online: aile sıralaması ve günlük hediyeler (Firebase varsa)
import { cloudEnabled, cloudProfile, cloudBoard, cloudGift, cloudInbox, cloudBoss, cloudBossHit } from './cloud.js?v=63';
import { B } from './data.js?v=63';
import { castleName } from './levels.js?v=63';

let G = null, SAVE = null, timer = null;
const dayNo = (t) => Math.floor((t + 3 * 3600e3) / 86400e3); // Türkiye günü

export function onlineOn() { return cloudEnabled() && !!SAVE?.user?.uid; }

export function profileOf(game, user) {
  const e = game.eco, w = e.w;
  return { ad: user.name, kale: w.castle, kaleAd: castleName(w.castle), lvl: w.lvl || 1, guc: e.towerMyPower(true) || 0, kule: e.tower.best || 0, hukum: (e.prestige.n || 0) + 1, altin: e.prestige.total || 0,
    etk: { key: w.event?.key, pts: w.event?.pts || 0 }, etkPrev: w.etkPrev || null,
    insa: w.bld.filter((b) => b.until && b.until > Date.now()).sort((a, b) => b.until - a.until).slice(0, 2).map((b) => ({ ad: B[b.t].ad, lv: b.lv + 1, until: b.until })) };
}
async function pushProfile() { if (!onlineOn()) return; await cloudProfile(SAVE.user.uid, profileOf(G, SAVE.user)); }
async function checkInbox() {
  if (!onlineOn()) return;
  const list = await cloudInbox(); if (!list.length) return;
  for (const g of list) {
    if (g.yardim) { // aileden inşaat yardımı: en uzun inşaat kısalır
      const e = G.eco, now = Date.now(), b = e.w.bld.filter((x) => x.until && x.until > now).sort((a, c) => c.until - a.until)[0];
      if (b) { const cut = Math.max(300e3, (b.until - now) * .08); b.until = Math.max(now + 1000, b.until - cut); G.ui.toast(`${g.ad || 'Bir kedi'} inşaata yardım etti! 🤝`, `${B[b.t].ad}: ${Math.round(cut / 60000)} dk kısaldı`, 'img/i-yardim.png'); }
      else { e.give({ konserve: 50 * Math.max(1, e.w.castle) }); G.ui.toast(`${g.ad || 'Bir kedi'} yardım gönderdi! 🤝`, 'İnşaatın yoktu, konserve oldu', 'img/i-yardim.png'); }
      continue;
    }
    const got = G.eco.give(g.hediye || {});
    const txt = Object.entries(got).filter(([, v]) => v).map(([k, v]) => `${v} ${k === 'konserve' ? 'konserve' : k === 'anahtar' ? 'anahtar' : k.startsWith('p:') ? 'parça' : k === 'h5' ? '5 dk hızlandırma' : k}`).join(', ');
    G.ui.toast(`${g.ad || 'Bir kedi'} hediye gönderdi! 🎁`, txt, 'img/i-hediye.png');
    G.sfx?.play?.('win');
  }
  G.hud(true); G.ui.save?.();
}
export function startOnline(game, save) {
  G = game; SAVE = save;
  if (!cloudEnabled()) return;
  clearInterval(timer);
  setTimeout(() => { pushProfile(); checkInbox(); }, 4000);
  setTimeout(claimEventRank, 9000);
  timer = setInterval(() => { if (!game.paused) { pushProfile(); checkInbox(); aileKontrol(); } }, 90000);
  setTimeout(aileKontrol, 7000);
}
export async function loadBoard() { await pushProfile(); return cloudBoard(); }
// hediye: kişi başı günde 1
export function giftSentToday(uid) { const g = G.eco.w.gifts; return !!g && g.day === dayNo(Date.now()) && g.to.includes(uid); }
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
export function bossMax() { return 60000; }
export function bossHitPower() { const e = G.eco; return Math.round((e.towerMyPower(true) * 3 + 500 * e.w.castle) * (1 + e.hero('pirlanta') + e.heroFor('topcu') * .5) * (.9 + Math.random() * .2)); }
export async function loadBoss() { return cloudBoss(); }
export async function hitBoss() {
  const w = G.eco.w, now = Date.now(), wk = weekNo(now);
  if (w.aileVur && now - w.aileVur < BOSS_CD) return { ok: false, why: 'Ordun dinleniyor' };
  if (!G.eco.armyCount(G.eco.army)) return { ok: false, why: 'Orduda asker yok: önce kışlada eğit' };
  const dmg = bossHitPower(), ok = await cloudBossHit(wk, bossMax(wk), dmg, SAVE.user.name);
  if (!ok) return { ok: false, why: 'Vurulamadı, internet bağlantını kontrol et' };
  w.aileVur = now; w.aileWeek = wk; G.eco.gainXp(20); G.eco.evPts?.('av', 40); G.ui.save?.();
  return { ok: true, dmg };
}
// canavar ölünce: katkısı olan herkes bir kez ödül alır (katkıya göre)
export function bossReward(share) { const c = Math.max(1, G.eco.w.castle); return { konserve: Math.round(1500 * c * (.5 + share)), parca: 6 + Math.round(share * 20), anahtar: 2, h60: 1 }; }
export function claimBoss(boss, me) {
  const w = G.eco.w, wk = boss.week; if (w.aileOdul === wk) return { ok: false, why: 'Bu haftanın ödülünü aldın' };
  const my = boss.hits?.[me] || 0, tot = Object.values(boss.hits || {}).reduce((a, b) => a + b, 0) || 1;
  if (!my) return { ok: false, why: 'Bu canavara hiç vurmadın' };
  const r = bossReward(my / tot); G.eco.give(r); w.aileOdul = wk; G.ui.save?.(); return { ok: true, r };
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
async function aileKontrol() {
  if (!onlineOn()) return;
  const [b, r] = await Promise.all([cloudBoss(), cloudBoard()]); if (b.error || r.error) return;
  const w = G.eco.w, now = Date.now(), wk = weekNo(now), boss = b.boss?.week === wk ? b.boss : null;
  const hazir = !w.aileVur || now - w.aileVur >= BOSS_CD, canli = !boss || boss.hp > 0, odul = boss && boss.hp <= 0 && boss.hits?.[b.me] && w.aileOdul !== wk;
  const yardim = r.list.some((p) => p.uid !== r.me && (p.insa || []).some((x) => x.until > now) && helpsLeft(p.uid) > 0);
  G._aileDikkat = (canli && hazir && G.eco.armyCount(G.eco.army) > 0) || odul || yardim;
  // yeni saldıranlar
  const eski = G._aileHits || (G._aileHits = { ...(boss?.hits || {}) }), yeni = Object.keys(boss?.hits || {}).filter((u) => u !== b.me && (boss.hits[u] || 0) > (eski[u] || 0));
  if (G._aileIlk && yeni.length) G.ui.toast(`${boss.names?.[yeni[0]] || 'Ailen'} aile canavarına saldırdı! ⚔`, odul ? 'Canavar yenildi, ödülünü al!' : 'Sen de saldır, birlikte yenelim', 'img/z-aile-canavar.jpg', () => G.ui.panel('aile'));
  else if (!G._aileIlk && odul) G.ui.toast('Aile canavarı yenildi! 🎉', 'Ödülünü almak için dokun', 'img/z-aile-canavar.jpg', () => G.ui.panel('aile'));
  G._aileIlk = true; G._aileHits = { ...(boss?.hits || {}) };
}
