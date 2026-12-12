// Pati Kalesi — Kingshot tarzı eklentiler (Economy'ye karışır):
// günlük giriş takvimi, kahraman sandığı (parça/yıldız), asker rütbeleri, canavar avı, etkinlikler.
import { LOGIN, ITEMS, GACHA, STAR_NEED, STAR_PER, RANKS, RANK_PER, HUNT, EVENTS, EVENT_DAYS, EVENT_TIERS, HEROES, UNITS, B, SPEEDUP, KING_GEAR, HERO_GEAR } from './data.js';

const DAY = 86400e3;
const dayNo = (now) => { const d = new Date(now); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / DAY); };
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

export const Extras = {
  // ---------- ödül verme (eşya, parça, kaynak) ----------
  // 7) şu an yükseltilebilen karakter var mı? (kart ve butonlar yeşil yanar)
  charUp(id) {
    const slots = Object.keys(id === 'kral' ? KING_GEAR : HERO_GEAR);
    if (slots.some((sl) => this.canGear(id, sl).ok)) return true;
    if (id === 'kral') return false;
    return this.canStar(id).ok || (this.heroLv(id) > 0 && this.canHero(id).ok);
  },
  anyCharUp() { return ['kral', ...Object.keys(HEROES)].some((id) => this.charUp(id)); },
  anyRankUp() { return Object.keys(this.army || {}).some((k) => this.canRank(k).ok); },
  give(r) {
    const got = {};
    for (const [k, v] of Object.entries(r)) {
      if (k === 'parca') { const ids = Object.keys(HEROES); for (let i = 0; i < v; i++) { const id = ids[ri(0, ids.length - 1)]; this.addShard(id, 1); got['p:' + id] = (got['p:' + id] || 0) + 1; } continue; }
      if (ITEMS[k]) { this.addItem(k, v); got[k] = v; continue; }
      got[k] = this.add(k, v, true);
    }
    return got;
  },
  // ---------- 1) Günlük giriş takvimi ----------
  get login() { return (this.w.login ??= { day: 0, last: -1 }); },
  loginReady(now) { return this.login.last !== dayNo(now); },
  loginReward(i) { return LOGIN[i % 7](Math.max(1, this.w.castle)); },
  claimLogin(now) {
    if (!this.loginReady(now)) return null;
    const L = this.login, i = L.day % 7, got = this.give(this.loginReward(i));
    L.day++; L.last = dayNo(now); this.gainXp(10); this.evPts('insaat', 0);
    return { i, got };
  },
  // ---------- 2) Kahraman sandığı, parçalar, yıldızlar ----------
  shards(id) { return (this.w.shards || {})[id] || 0; },
  addShard(id, n) { (this.w.shards ??= {})[id] = this.shards(id) + n; },
  star(id) { const s = (this.w.stars || {})[id]; return s ?? (this.heroLv(id) ? 1 : 0); },
  starNeed(id) { const s = this.star(id); return s >= 5 ? null : STAR_NEED[s]; },
  canStar(id) { const n = this.starNeed(id); if (n == null) return { ok: false, why: 'En çok 5 yıldız' }; if (this.shards(id) < n) return { ok: false, why: `${n} parça gerekli` }; return { ok: true, n }; },
  upStar(id) {
    const c = this.canStar(id); if (!c.ok) return c;
    (this.w.shards ??= {})[id] -= c.n; (this.w.stars ??= {})[id] = this.star(id) + 1;
    if (!this.heroLv(id)) (this.w.heroes ??= {})[id] = 1;
    this.gainXp(20); return { ok: true, star: this.w.stars[id] };
  },
  starMul(id) { return 1 + STAR_PER * Math.max(0, this.star(id) - 1); },
  gachaFree(now) { const g = (this.w.gacha ??= { day: -1, n: 0 }); if (g.day !== dayNo(now)) { g.day = dayNo(now); g.n = 0; } return GACHA.perDay - g.n; },
  canGacha(now, useKey) {
    if (useKey) return this.item('anahtar') > 0 ? { ok: true } : { ok: false, why: 'Anahtar yok' };
    if (this.gachaFree(now) <= 0) return { ok: false, why: 'Bugünkü hak bitti' };
    const c = GACHA.cost(Math.max(1, this.w.castle)); return this.canAfford(c) ? { ok: true, cost: c } : { ok: false, why: 'Konserve yetmiyor' };
  },
  openGacha(now, useKey) {
    const c = this.canGacha(now, useKey); if (!c.ok) return c;
    if (useKey) this.w.items.anahtar--; else { this.pay(c.cost); this.w.gacha.n++; }
    let r = Math.random(), row = GACHA.table[0]; for (const t of GACHA.table) { if (r < t[0]) { row = t; break; } r -= t[0]; }
    const ids = Object.keys(HEROES), id = ids[ri(0, ids.length - 1)], n = ri(...row[1]);
    this.addShard(id, n); this.w.stats.gacha = (this.w.stats.gacha || 0) + 1;
    return { ok: true, id, n, tag: row[2], rare: row[1][0] >= 10 };
  },
  // ---------- 3) Asker rütbeleri ----------
  rank(k) { return (this.w.rank || {})[k] || 1; },
  rankMul(k) { return 1 + RANK_PER * (this.rank(k) - 1); },
  rankCost(k) { const r = this.rank(k), n = Math.max(5, this.army[k] + this.wounded[k]); return { konserve: Math.round((300 + 8 * n) * Math.pow(1.8, r - 1) / 5) * 5, demir: Math.round((20 + n) * Math.pow(1.7, r - 1)) }; },
  canRank(k) {
    const r = this.rank(k); if (r >= RANKS.length) return { ok: false, why: 'En yüksek rütbe' };
    const need = RANKS[r].lv, have = this.lvOf(this.unitHome(k));
    if (have < need) return { ok: false, why: `${B[this.unitHome(k)].ad} seviye ${need} gerekli` };
    const c = this.rankCost(k); return this.canAfford(c) ? { ok: true, cost: c } : { ok: false, why: 'Kaynak yetmiyor', cost: true };
  },
  promote(k) { const c = this.canRank(k); if (!c.ok) return c; this.pay(c.cost); (this.w.rank ??= {})[k] = this.rank(k) + 1; this.gainXp(25); this.evPts('insaat', 150); return { ok: true, r: this.rank(k) }; },
  // ---------- 4) Canavar avı ----------
  huntState(id) { const H = (this.w.hunt ??= {}); return (H[id] ??= { lv: 1, hp: HUNT[id].hp }); },
  huntMax(id, lv = this.huntState(id).lv) { return Math.round(HUNT[id].hp * Math.pow(1.6, lv - 1)); },
  huntPower(units, id) { return Object.entries(units).reduce((a, [k, n]) => a + n * this.unitPower(k, 'fare') * (HUNT[id].w[k] || 1), 0); },
  huntTime(id) { return 60 + { sican: 30, domuz: 60, ayi: 90 }[id]; },
  canHunt(id, units) {
    if (this.w.huntMarch) return { ok: false, why: 'Av ordusu zaten yolda' };
    if (HUNT[id].castle > this.w.castle) return { ok: false, why: `Kale ${HUNT[id].castle} gerekli` };
    const n = this.armyCount(units); if (!n) return { ok: false, why: 'Asker seç' };
    for (const [k, v] of Object.entries(units)) if (v > this.army[k]) return { ok: false, why: 'Yeterli asker yok' };
    return { ok: true };
  },
  sendHunt(id, units, now) {
    const c = this.canHunt(id, units); if (!c.ok) return c;
    for (const [k, v] of Object.entries(units)) this.army[k] -= v;
    const t = this.huntTime(id); this.w.huntMarch = { id, units, at: now, until: now + t * 1000 * 2, hit: now + t * 1000 };
    return { ok: true, time: t };
  },
  huntTick(now) {
    const M = this.w.huntMarch; if (!M) return;
    if (!M.done && now >= M.hit) {
      M.done = true;
      const S = this.huntState(M.id), max = this.huntMax(M.id);
      const dmg = Math.round(this.huntPower(M.units, M.id) * 3.2 * (0.9 + Math.random() * .2));
      const dealt = Math.min(S.hp, dmg); S.hp -= dealt;
      // kayıplar: boss güçlüyse daha çok
      const frac = Math.min(.35, .06 + .25 * (max / Math.max(1, dmg * 8)));
      const lost = {}, hurt = {};
      for (const [k, n] of Object.entries(M.units)) { const l = Math.round(n * frac); M.units[k] = n - l; hurt[k] = 0; lost[k] = 0; for (let i = 0; i < l; i++) { this.army[k]++; if (this.hurtUnit(k) === 'yarali') hurt[k]++; else lost[k]++; } }
      const g = 1 + this.hero('golge'), sc = Math.pow(1.35, S.lv - 1);
      const rew = { konserve: Math.round(dealt / 6 * g), demir: Math.round(dealt / 120 * g) };
      if (Math.random() < Math.min(.8, dealt / max)) rew.anahtar = 1;
      let kill = false;
      if (S.hp <= 0) { kill = true; rew.anahtar = (rew.anahtar || 0) + 2; rew.parca = 5 + S.lv; rew.konserve += Math.round(800 * sc * g); rew.h60 = 1; S.lv++; S.hp = this.huntMax(M.id, S.lv); }
      const got = this.give(rew);
      this.evPts('av', Math.round(dealt / 50));
      M.rep = { id: M.id, dealt, kill, got, hurt, lost, lv: kill ? S.lv - 1 : S.lv };
      this.emit('hunt', { rep: M.rep });
    }
    if (now >= M.until) { for (const [k, n] of Object.entries(M.units)) this.army[k] += n; this.w.huntMarch = null; this.emit('huntBack'); }
  },
  // ---------- 5) Etkinlikler ----------
  get event() {
    const now = this.w.last || Date.now(), d = dayNo(now), idx = Math.floor(d / EVENT_DAYS) % EVENTS.length, key = Math.floor(d / EVENT_DAYS);
    const E = (this.w.event ??= {});
    if (E.key !== key) { E.key = key; E.id = EVENTS[idx].id; E.pts = 0; E.claimed = []; }
    const nd = new Date((key + 1) * EVENT_DAYS * DAY), ends = new Date(nd.getUTCFullYear(), nd.getUTCMonth(), nd.getUTCDate()).getTime();
    return { ...EVENTS[idx], pts: E.pts, claimed: E.claimed, ends };
  },
  eventTiers() { const c = Math.max(1, this.w.castle); return EVENT_TIERS.map((v) => Math.round(v * (1 + .35 * (c - 1)) / 10) * 10); },
  eventReward(i) { const c = Math.max(1, this.w.castle); return [{ konserve: 200 * c, h5: 1 }, { odun: 300 * c, tas: 250 * c, anahtar: 1 }, { demir: 30 * c, peynir: 12 * c, h5: 2 }, { konserve: 600 * c, anahtar: 2, parca: 5 }, { anahtar: 4, parca: 15, h60: 2, konserve: 1200 * c }][i]; },
  evPts(id, n) { const E = this.event; if (E.id !== id || !n) return; this.w.event.pts += n; },
  claimEvent(i) {
    const E = this.event, t = this.eventTiers();
    if (E.pts < t[i] || E.claimed.includes(i)) return null;
    this.w.event.claimed.push(i); return this.give(this.eventReward(i));
  },
};
