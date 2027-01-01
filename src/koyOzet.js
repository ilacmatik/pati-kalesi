// v184: köyün profile yazılan kısa özeti ve özetten yeniden kurulan dünya (çizim yok; testler/koy.mjs dener)
import { newWorld } from './economy.js?v=192';
import { B, RES, SLOTS } from './data.js?v=192';
import { DIYAR } from './diyar.js?v=192';
const sayi = (v, a, b, y = 0) => (Number.isFinite(+v) ? Math.max(a, Math.min(b, +v)) : y);
// kendi köyümüzün özeti: "bina:yer:seviye:ekin". Yaklaşık 1 KB
export function koyOzet(e) {
  const w = e.w, L = w.bld.filter((b) => b.lv > 0); return { b: L.map((b) => `${b.t}:${b.slot}:${b.lv}${b.crop?.k ? ':' + b.crop.k : ''}`), k: Object.entries(w.konum || {}).map(([k, v]) => `${k}=${v.join(',')}`), r: [...(w.regions || [])], s: Object.entries(w.sus || {}).map(([k, v]) => `${k}:${v}`), e: e.eserBina || 0, g: w.gar?.lv || 0, o: w.oyunEvi ? 1 : 0, d: e.diyar || 'ova' };
}
// özetten dünya: tanınmayan her şey atlanır, bozuk veri oyunu düşürmez
export function koyDunya(p) {
  const K = p.koy || {}, w = newWorld(Date.now()), now = Date.now(); w.castle = Math.round(sayi(p.kale, 1, 200, 1)); w.lvl = Math.round(sayi(p.lvl, 1, 5000, 1)); w.bld = []; w.yerS = 2; const gor = new Set();
  for (const q of [].concat(K.b || []).slice(0, 160)) { const [t, s, l, ek] = String(q).split(':'), slot = +s, lv = Math.round(sayi(l, 0, 200)); if (!Object.hasOwn(B, t) || !SLOTS[t]?.[slot] || lv < 1 || gor.has(t + slot)) continue; gor.add(t + slot); const b = { id: w.nextId++, t, slot, lv, until: 0, to: lv, w: 0, buf: 0 }; if (t === 'tarla' && Object.hasOwn(RES, ek || '')) b.crop = { k: ek, at: now - 1e9, until: now - 1 }; w.bld.push(b); }
  w.konum = {}; for (const q of [].concat(K.k || []).slice(0, 160)) { const [k, v] = String(q).split('='), n = String(v || '').split(',').map(Number); if (n.length >= 2 && n.every(Number.isFinite) && Math.abs(n[0]) < 70 && Math.abs(n[1]) < 110) w.konum[k] = n; }
  w.regions = [].concat(K.r || []).map(String).slice(0, 20); w.sus = Object.fromEntries([].concat(K.s || []).slice(0, 60).map((q) => String(q).split(':'))); const ev = Math.round(sayi(K.e, 0, 10)); if (ev) w.eser = { ambar: { lv: ev } }; if (+K.g > 0) w.gar = { lv: Math.round(sayi(K.g, 1, 10)) }; if (K.o) w.oyunEvi = now; if (p.akv?.b?.length) w.akv = { yr: 0, b: [], ek: { tank: 1 }, alb: {}, at: now }; if (Object.hasOwn(DIYAR, K.d || '')) w.diyar = K.d; return w;
}
