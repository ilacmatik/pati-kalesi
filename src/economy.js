// Pati Kalesi — krallık ekonomisi (saf mantık, 3D'den bağımsız).
// Tüm zamanlar mutlak (ms). Oyun kapalıyken geçen süre de işlenir (en çok 8 saat).
import { RES, GOODS, STORE_CAP, CASTLE, B, SLOTS, RAID, xpNeed, towerCost, carryCap, QUESTS, REGIONS, DAILY, WEEKLY } from './data.js';

const OFFLINE_MAX = 8 * 3600e3;
const BUILDERS = 2; // aynı anda kaç inşaat
const sec = (ms) => ms / 1000;

export function newWorld(now) {
  const res = {}; for (const k in RES) res[k] = 0;
  res.konserve = 30; res.odun = 25;
  return {
    v: 1, res, xp: 0, lvl: 1, castle: 1, castleUp: null,
    bld: [{ id: 1, t: 'depo', slot: 0, lv: 1, until: 0, to: 1, w: 0, buf: 0 }],
    nextId: 2, raid: { n: 0, next: now + RAID.first * 1000 }, last: now, stats: { kills: 0, raids: 0 },
  };
}

export class Economy {
  constructor(world, now = Date.now()) {
    this.w = world || newWorld(now);
    this.events = []; // { type, ... } — oyun 3D tarafında okur
    this.away = null;
  }
  emit(type, o = {}) { this.events.push({ type, ...o }); }

  // ---------- sorgular ----------
  get res() { return this.w.res; }
  list(t) { return this.w.bld.filter((b) => b.t === t); }
  done(t) { return this.list(t).filter((b) => b.lv >= 1); }
  get depoLv() { return Math.max(1, ...this.list('depo').map((b) => b.lv)); }
  get cap() { return STORE_CAP[Math.min(this.depoLv, STORE_CAP.length - 1)]; }
  get carry() { return carryCap(this.depoLv); }
  get pop() { return this.done('kedievi').reduce((s, b) => s + B.kedievi.pop[b.lv - 1], 0); }
  get used() { return this.w.bld.reduce((s, b) => s + (b.w || 0), 0); }
  get free() { return this.pop - this.used; }
  get building() { return this.w.bld.filter((b) => b.until).length; }
  slotsOf(b) { const d = B[b.t]; return d.slots ? d.slots[Math.max(0, b.lv - 1)] : 0; }
  bufCap(b) { const d = B[b.t]; return d.buf ? d.buf[Math.max(0, b.lv - 1)] : 0; }
  maxLv(t) { return B[t].lv.length; }
  byId(id) { return this.w.bld.find((b) => b.id === id); }
  get maxKule() { return CASTLE[this.w.castle].maxKule; }

  canAfford(cost) { return Object.entries(cost).every(([k, v]) => (this.res[k] || 0) >= v); }
  pay(cost) { for (const [k, v] of Object.entries(cost)) this.res[k] -= v; }
  add(k, n, gift) {
    if (n <= 0) return 0;
    const room = k === 'konserve' ? Infinity : Math.max(0, this.cap - (this.res[k] || 0));
    const a = Math.min(n, room);
    this.res[k] = (this.res[k] || 0) + a;
    if (k !== 'konserve' && a > 0 && !gift) { const g = (this.w.stats.got ??= {}); g[k] = (g[k] || 0) + a; }
    return a;
  }
  // ---------- görevler ----------
  get quest() { const i = this.w.quest || 0; return i < QUESTS.length ? { i, ...QUESTS[i], done: QUESTS[i].ok(this) } : null; }
  claimQuest() {
    const q = this.quest; if (!q || !q.done) return null;
    for (const [k, v] of Object.entries(q.r)) this.add(k, v, true);
    this.gainXp(15 + q.i * 3);
    this.w.quest = q.i + 1;
    return q;
  }
  missing(cost) { return Object.entries(cost).filter(([k, v]) => (this.res[k] || 0) < v).map(([k, v]) => ({ k, need: v - (this.res[k] || 0) })); }

  // yeni bina için uygun boş yerler
  freeSlots(t) {
    const used = new Set(this.list(t).map((b) => b.slot));
    const open = this.w.regions || [];
    return (SLOTS[t] || []).map((s, i) => ({ i, x: s[0], z: s[1], castle: s[2], region: s[3] })).filter((s) => !used.has(s.i) && s.castle <= this.w.castle && (!s.region || open.includes(s.region)));
  }
  // bir binadan en çok kaç tane kurulabilir (bölgeler +1 verir)
  maxOf(t) {
    if (B[t].multi) return Infinity;
    let n = 1; for (const id of this.w.regions || []) n += REGIONS[id].bonus[t] || 0;
    return n;
  }
  // ---------- bölgeler ----------
  regionOpen(id) { return (this.w.regions || []).includes(id); }
  canOpenRegion(id) {
    const R = REGIONS[id];
    if (this.regionOpen(id)) return { ok: false, why: 'Açık' };
    if (R.castle > this.w.castle) return { ok: false, why: `${CASTLE[R.castle].ad} gerekli` };
    if (!this.canAfford(R.cost)) return { ok: false, why: 'Kaynak yetmiyor', cost: true };
    return { ok: true };
  }
  openRegion(id) {
    const c = this.canOpenRegion(id); if (!c.ok) return c;
    this.pay(REGIONS[id].cost); (this.w.regions ??= []).push(id); this.gainXp(40);
    this.emit('region', { id });
    return { ok: true };
  }
  // ---------- günlük görevler + haftalık sandık ----------
  dayKey(now) { const d = new Date(now); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
  weekKey(now) { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return this.dayKey(d.getTime()); }
  ensureDaily(now) {
    const w = this.w, day = this.dayKey(now), week = this.weekKey(now);
    if (!w.weekly || w.weekly.week !== week) w.weekly = { week, pts: 0, opened: false };
    if (w.daily && w.daily.day === day) return w.daily;
    let seed = [...day].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7) >>> 0;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
    const pool = DAILY.filter((d) => !d.ok || d.ok(this));
    const pick = [];
    while (pick.length < 3 && pool.length) pick.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
    w.daily = { day, list: pick.map((d) => ({ id: d.id, need: d.need(w.castle), base: d.stat(w), claimed: false })) };
    return w.daily;
  }
  dailyTasks(now) {
    const D = this.ensureDaily(now), c = this.w.castle;
    const reward = { konserve: 10, odun: 20 + c * 15, ...(c >= 2 ? { tas: 10 + c * 8 } : {}) };
    return D.list.map((q, i) => { const d = DAILY.find((x) => x.id === q.id), got = Math.max(0, d.stat(this.w) - q.base); return { i, t: d.t(q.need), need: q.need, got: Math.min(got, q.need), done: got >= q.need, claimed: q.claimed, reward }; });
  }
  claimDaily(i, now) {
    const t = this.dailyTasks(now)[i]; if (!t || !t.done || t.claimed) return null;
    this.w.daily.list[i].claimed = true;
    for (const [k, v] of Object.entries(t.reward)) this.add(k, v, true); this.gainXp(10);
    this.w.weekly.pts = Math.min(WEEKLY.need, this.w.weekly.pts + WEEKLY.perTask);
    return t;
  }
  chestReward() { const c = this.w.castle; return { konserve: 60 * c, odun: 150 + 100 * c, tas: 60 + 80 * c, balik: 20, havuc: 30 }; }
  openChest(now) {
    this.ensureDaily(now); const W = this.w.weekly;
    if (W.opened || W.pts < WEEKLY.need) return null;
    W.opened = true; const r = this.chestReward(), got = {};
    for (const [k, v] of Object.entries(r)) got[k] = this.add(k, v, true);
    this.gainXp(50); return got;
  }
  dailyClaimable(now) { return this.dailyTasks(now).filter((t) => t.done && !t.claimed).length + (this.w.weekly.pts >= WEEKLY.need && !this.w.weekly.opened ? 1 : 0); }
  buildCost(t) {
    if (t === 'kule') return towerCost(this.list('kule').length);
    return B[t].lv[0].cost;
  }
  // inşa edilebilir mi? { ok, why }
  canBuild(t) {
    const d = B[t];
    if (d.castle > this.w.castle) return { ok: false, why: `${CASTLE[d.castle].ad} gerekli` };
    if (d.needs && !this.done(d.needs).length) return { ok: false, why: `Önce ${B[d.needs].ad}` };
    if (t === 'kule' && this.list('kule').length >= this.maxKule) return { ok: false, why: 'Kale seviyesi kuleleri sınırlıyor' };
    if (this.list(t).length >= this.maxOf(t)) return { ok: false, why: this.maxOf(t) > 1 ? `En çok ${this.maxOf(t)} tane` : 'Zaten var' };
    if (!this.freeSlots(t).length) return { ok: false, why: 'Boş yer yok, kaleyi büyüt' };
    if (this.building >= BUILDERS) return { ok: false, why: `Aynı anda ${BUILDERS} inşaat` };
    if (!this.canAfford(this.buildCost(t))) return { ok: false, why: 'Kaynak yetmiyor', cost: true };
    return { ok: true };
  }
  build(t, now, slotIndex) {
    const c = this.canBuild(t); if (!c.ok) return c;
    const slots = this.freeSlots(t);
    const s = slots.find((x) => x.i === slotIndex) || slots[0];
    this.pay(this.buildCost(t));
    const time = t === 'kule' ? B.kule.lv[0].time : B[t].lv[0].time;
    const b = { id: this.w.nextId++, t, slot: s.i, lv: 0, to: 1, until: now + time * 1000, start: now, w: 0, buf: 0 };
    if (B[t].farm) b.crop = null;
    this.w.bld.push(b);
    this.emit('build', { b });
    if (!time) this.finish(b, now);
    return { ok: true, b };
  }
  canUpgrade(b) {
    const d = B[b.t];
    if (b.until) return { ok: false, why: 'İnşaat sürüyor' };
    if (b.lv >= this.maxLv(b.t)) return { ok: false, why: 'En yüksek seviye' };
    const L = d.lv[b.lv];
    if ((L.castle || 1) > this.w.castle) return { ok: false, why: `${CASTLE[L.castle].ad} gerekli` };
    if (this.building >= BUILDERS) return { ok: false, why: `Aynı anda ${BUILDERS} inşaat` };
    if (!this.canAfford(L.cost)) return { ok: false, why: 'Kaynak yetmiyor', cost: true };
    return { ok: true, cost: L.cost, time: L.time };
  }
  upgrade(b, now) {
    const c = this.canUpgrade(b); if (!c.ok) return c;
    this.pay(c.cost);
    b.to = b.lv + 1; b.start = now; b.until = now + c.time * 1000;
    this.emit('build', { b });
    return { ok: true };
  }
  finish(b, now) {
    b.lv = b.to; b.until = 0; this.w.stats.builds = (this.w.stats.builds || 0) + 1;
    this.gainXp(10 + b.lv * 8);
    if (B[b.t].worker && this.free > 0 && (b.w || 0) < this.slotsOf(b)) b.w = (b.w || 0) + 1;
    if (B[b.t].farm && !b.crop) this.plant(b, 'havuc', now);
    if (b.t === 'kedievi') this.autoAssign();
    this.emit('done', { b });
  }
  autoAssign() {
    for (const b of this.w.bld) {
      if (!B[b.t].worker || b.lv < 1) continue;
      while (this.free > 0 && (b.w || 0) < this.slotsOf(b) && !(b.w > 0)) b.w = (b.w || 0) + 1;
    }
  }
  setWorkers(b, n) {
    n = Math.max(0, Math.min(n, this.slotsOf(b)));
    const delta = n - (b.w || 0);
    if (delta > this.free) n = (b.w || 0) + this.free;
    b.w = n;
    this.emit('workers', { b });
    return n;
  }

  // ---------- kale çağı ----------
  ageReq() {
    const next = CASTLE[this.w.castle + 1];
    if (!next || next.yakinda) return null;
    const rows = Object.entries(next.req).map(([t, n]) => {
      const have = t === 'depo' ? this.depoLv : this.done(t).length;
      return { t, n, have, ok: have >= n, ad: B[t].ad, depo: t === 'depo' };
    });
    return { next, rows, cost: next.cost, time: next.time };
  }
  canAgeUp() {
    if (this.w.castleUp) return { ok: false, why: 'Kale yükseliyor' };
    const r = this.ageReq(); if (!r) return { ok: false, why: 'Yakında' };
    if (!r.rows.every((x) => x.ok)) return { ok: false, why: 'Şartlar tamam değil' };
    if (!this.canAfford(r.cost)) return { ok: false, why: 'Kaynak yetmiyor', cost: true };
    return { ok: true, r };
  }
  ageUp(now) {
    const c = this.canAgeUp(); if (!c.ok) return c;
    this.pay(c.r.cost);
    this.w.castleUp = { start: now, until: now + c.r.time * 1000, to: this.w.castle + 1 };
    this.emit('ageStart');
    return { ok: true };
  }

  // ---------- tarla ----------
  plant(b, crop, now) {
    if (b.lv < 1 || b.until) return false;
    b.crop = { k: crop, at: now };
    this.emit('plant', { b });
    return true;
  }
  cropReady(b, now) { return b.crop && now >= b.crop.at + B.tarla.crops[b.crop.k].time * 1000; }
  cropProgress(b, now) { return b.crop ? Math.min(1, (now - b.crop.at) / (B.tarla.crops[b.crop.k].time * 1000)) : 0; }

  // ---------- süthane ----------
  craft(b, item, now) {
    const d = B[b.t]; const r = d.craft[item];
    b.q = b.q || [];
    if (b.q.length >= d.queue[b.lv - 1]) return { ok: false, why: 'Sıra dolu' };
    if (!this.canAfford(r.in)) return { ok: false, why: 'Süt yetmiyor', cost: true };
    this.pay(r.in);
    const startAt = b.q.length ? b.q.at(-1).until : now;
    b.q.push({ k: item, until: Math.max(startAt, now) + r.time * 1000 });
    return { ok: true };
  }

  // ---------- pazar ----------
  cartLoad() {
    const p = this.done('pazar')[0]; if (!p) return null;
    let room = B.pazar.cap[p.lv - 1]; const load = {}; let value = 0;
    const order = [...GOODS].sort((a, b) => RES[b].fiyat - RES[a].fiyat);
    for (const k of order) {
      const n = Math.min(room, Math.floor(this.res[k] || 0)); if (n <= 0) continue;
      load[k] = n; room -= n; value += n * RES[k].fiyat;
    }
    return { load, value, p };
  }
  sendCart(now) {
    const c = this.cartLoad(); if (!c) return { ok: false, why: 'Pazar yok' };
    const p = c.p;
    if (p.cart) return { ok: false, why: 'Araba yolda' };
    if (!c.value) return { ok: false, why: 'Satacak ürün yok' };
    for (const [k, n] of Object.entries(c.load)) this.res[k] -= n;
    p.cart = { at: now, until: now + B.pazar.trip[p.lv - 1] * 1000, value: c.value, load: c.load };
    this.w.stats.carts = (this.w.stats.carts || 0) + 1;
    this.emit('cartGo', { b: p });
    return { ok: true, value: c.value };
  }

  // ---------- toplama ----------
  collect(b) {
    const n = Math.floor(b.buf || 0); if (!n) return 0;
    const k = b.out || B[b.t].prod?.res; if (!k) return 0;
    const got = this.add(k, n);
    b.buf -= got;
    if (got) { this.gainXp(Math.ceil(got / 3)); this.emit('collect', { b, k, n: got }); }
    else this.emit('full', { k });
    return got;
  }
  // tarla/süthane çıktısı çeşitli olabilir: buf bir sözlük
  collectMulti(b) {
    if (!b.bag) return 0; let tot = 0;
    for (const [k, v] of Object.entries(b.bag)) {
      const n = Math.floor(v); if (!n) continue;
      const got = this.add(k, n); b.bag[k] -= got; tot += got;
      if (got) this.emit('collect', { b, k, n: got }); else this.emit('full', { k });
    }
    if (tot) this.gainXp(Math.ceil(tot / 3));
    return tot;
  }
  stock(b) {
    if (b.bag) return Object.values(b.bag).reduce((s, v) => s + Math.floor(v), 0);
    return Math.floor(b.buf || 0);
  }
  collectAny(b) { return b.bag ? this.collectMulti(b) : this.collect(b); }

  // ---------- XP ----------
  gainXp(n) {
    this.w.xp += n;
    while (this.w.xp >= xpNeed(this.w.lvl)) {
      this.w.xp -= xpNeed(this.w.lvl); this.w.lvl++;
      const bonus = 10 + this.w.lvl * 2;
      this.res.konserve += bonus; this.add('odun', 5 + this.w.lvl * 2, true);
      this.emit('level', { lvl: this.w.lvl, bonus });
    }
  }

  // ---------- zaman ----------
  // Ana saat: oyun açıkken her karede, açılışta bir kez (çevrimdışı) çağrılır
  tick(now, offline = false) {
    let from = this.w.last || now;
    if (now - from > OFFLINE_MAX) from = now - OFFLINE_MAX;
    if (now <= from) { this.w.last = Math.max(this.w.last, now); return; }
    const before = offline ? JSON.stringify(this.res) : null;
    const bagBefore = offline ? this.w.bld.map((b) => this.stock(b)) : null;
    this.advance(from, now);
    this.w.last = now;
    if (offline && now - from > 60e3) {
      const prev = JSON.parse(before); const gained = {};
      for (const k in this.res) if (this.res[k] > prev[k]) gained[k] = Math.floor(this.res[k] - prev[k]);
      const stocked = this.w.bld.reduce((s, b, i) => s + Math.max(0, this.stock(b) - bagBefore[i]), 0);
      this.away = { ms: now - from, gained, stocked };
    }
  }
  advance(from, now) {
    const dt = sec(now - from);
    // bitmiş inşaatlar (zamana göre sırayla)
    for (const b of [...this.w.bld].filter((b) => b.until && b.until <= now).sort((a, c) => a.until - c.until)) this.finish(b, now);
    if (this.w.castleUp && this.w.castleUp.until <= now) {
      this.w.castle = this.w.castleUp.to; this.w.castleUp = null;
      this.gainXp(60 * this.w.castle);
      this.emit('age', { castle: this.w.castle });
    }
    for (const b of this.w.bld) {
      if (b.lv < 1) continue;
      const d = B[b.t];
      // üretim: işçi başına "every" saniyede 1 adet, bina deposuna (buf) birikir
      if (d.prod && b.w > 0) {
        const every = d.prod.every[b.lv - 1];
        b.buf = Math.min(this.bufCap(b), (b.buf || 0) + (dt * b.w) / every);
      }
      // tarla: çiftçi varsa hasat + yeniden ekim kendiliğinden
      if (d.farm && b.crop) {
        const c = d.crops[b.crop.k];
        if (b.w > 0) {
          b.bag = b.bag || {};
          let guard = 0;
          while (this.cropReady(b, now) && guard++ < 500) {
            const y = c.yield[b.lv - 1];
            const room = this.bufCap(b) - this.stock(b);
            if (room <= 0) break; // depo dolu: ürün tarlada bekler
            b.bag[b.crop.k] = (b.bag[b.crop.k] || 0) + Math.min(y, room);
            b.crop.at += c.time * 1000;
          }
        }
      }
      // süthane
      if (d.craft && b.q && b.q.length) {
        b.bag = b.bag || {};
        while (b.q.length && b.q[0].until <= now && (b.w > 0)) {
          if (this.stock(b) >= this.bufCap(b)) break;
          const it = b.q.shift(); b.bag[it.k] = (b.bag[it.k] || 0) + 1;
          this.emit('crafted', { b, k: it.k });
        }
        // işçi yoksa sıra bekler (bitiş zamanları kayar)
        if (!(b.w > 0)) { const sh = now - from; for (const it of b.q) it.until += sh; }
      }
      // at arabası
      if (b.cart && b.cart.until <= now) {
        this.res.konserve += b.cart.value;
        this.gainXp(Math.ceil(b.cart.value / 4));
        this.emit('cartBack', { b, value: b.cart.value });
        b.cart = null;
      }
    }
  }
  // elle hasat (çiftçi yokken)
  harvest(b, now) {
    if (!this.cropReady(b, now)) return 0;
    const y = B.tarla.crops[b.crop.k].yield[b.lv - 1];
    const got = this.add(b.crop.k, y);
    if (got) { this.gainXp(Math.ceil(got / 2)); this.emit('collect', { b, k: b.crop.k, n: got }); this.plant(b, b.crop.k, now); }
    else this.emit('full', { k: b.crop.k });
    return got;
  }

  // ---------- saldırılar ----------
  raidPlan() {
    const n = this.w.raid.n, c = this.w.castle;
    return { n, size: RAID.size(n, c), sides: RAID.sides(n, c), boss: RAID.boss(n) };
  }
  raidDone(now, won) {
    const n = this.w.raid.n;
    if (won) { const r = RAID.reward(n); this.res.konserve += r; this.gainXp(20 + n * 4); this.w.stats.raids++; }
    this.w.raid.n++;
    this.w.raid.next = now + RAID.interval[this.w.castle] * 1000;
    return won ? RAID.reward(n) : 0;
  }
  steal() {
    // depodan en bol olan kaynağın %5'ini çalar (en az 3)
    const keys = ['odun', 'tas', ...GOODS].filter((k) => this.res[k] > 0).sort((a, b) => this.res[b] - this.res[a]);
    const k = keys[0]; if (!k) return null;
    const got = Math.min(Math.max(3, Math.ceil(this.res[k] * .05)), Math.floor(this.res[k])); this.res[k] -= got;
    return { k, n: got };
  }
}

export function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  if (s < 60) return `${s} sn`;
  const m = Math.floor(s / 60), r = s % 60;
  if (m < 60) return r ? `${m} dk ${r} sn` : `${m} dk`;
  const h = Math.floor(m / 60);
  return `${h} sa ${m % 60} dk`;
}
