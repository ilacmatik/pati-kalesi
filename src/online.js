// Online: aile sıralaması ve günlük hediyeler (Firebase varsa)
import { cloudEnabled, cloudProfile, cloudBoard, cloudGift, cloudInbox } from './cloud.js?v=50';
import { castleName } from './levels.js?v=50';

let G = null, SAVE = null, timer = null;
const dayNo = (t) => Math.floor((t + 3 * 3600e3) / 86400e3); // Türkiye günü

export function onlineOn() { return cloudEnabled() && !!SAVE?.user?.uid; }

export function profileOf(game, user) {
  const e = game.eco, w = e.w;
  return { ad: user.name, kale: w.castle, kaleAd: castleName(w.castle), lvl: w.lvl || 1, guc: e.towerMyPower(true) || 0, kule: e.tower.best || 0, hukum: (e.prestige.n || 0) + 1, altin: e.prestige.total || 0 };
}
async function pushProfile() { if (!onlineOn()) return; await cloudProfile(SAVE.user.uid, profileOf(G, SAVE.user)); }
async function checkInbox() {
  if (!onlineOn()) return;
  const list = await cloudInbox(); if (!list.length) return;
  for (const g of list) {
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
  timer = setInterval(() => { if (!game.paused) { pushProfile(); checkInbox(); } }, 120000);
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
