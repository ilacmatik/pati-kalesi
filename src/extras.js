// Pati Kalesi — Kingshot tarzı eklentiler (Economy'ye karışır):
// günlük giriş takvimi, kahraman sandığı (parça/yıldız), asker rütbeleri, canavar avı, etkinlikler.
import { DIYAR, HATIRA_KALE } from './diyar.js?v=201';
import { LOGIN, ITEMS, GACHA, STAR_NEED, STAR_PER, RANKS, RANK_PER, HUNT, EVENTS, EVENT_DAYS, EVENT_TIERS, HEROES, UNITS, B, SPEEDUP, KING_GEAR, HERO_GEAR, CUSTOMERS, ORDERS, RES, TOWER, PRESTIGE, ENEMY, B as BLD, POTIONS, BANK, ISLANDS, FEASTS, CONTRACT, GOODS, HAMAL } from './data.js?v=201';
import { CARK_GARANTI, CARK_HAK, carkFiyat, carkOdul } from './cark.js?v=201';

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
    return this.canStar(id).ok || this.canEfs(id).ok || (this.heroLv(id) > 0 && this.canHero(id).ok);
  },
  anyCharUp() { return ['kral', ...Object.keys(HEROES)].some((id) => this.charUp(id)); },
  anyRankUp() { return Object.keys(this.army || {}).some((k) => this.canRank(k).ok); },
  // ---------- Sipariş panosu ----------
  orderPool() {
    // v143: sadece bu kalede gerçekten üretilebilen ürünler istenir
    const p = ['odun', 'tas', 'demir', ...GOODS].filter((k) => this.acikMi(k) && !['celik'].includes(k)); for (const k of ['bal', 'pekmez', 'lokum', 'kek', 'ekmek']) if (p.includes(k)) p.push(k);
    return p;
  },
  ordersOpen() { return this.orderPool().length >= 2; },
  newOrder() {
    const pool = this.orderPool(), c = Math.max(1, this.w.castle), kinds = Math.min(pool.length, ri(1, c >= 2 ? 3 : 2));
    const pick = [...new Set([...pool].sort(() => Math.random() - .5))].slice(0, kinds), items = {};
    const base = Math.max(4, Math.min(70, this.cap * .1));
    for (const k of pick) items[k] = Math.max(1, Math.round(this.istekKat(k) * base * (.6 + Math.random() * .7)));
    let val = 0; for (const [k, n] of Object.entries(items)) val += n * (RES[k].fiyat || RES[k].deger || 1);
    const kon = Math.round((val * 2.2 + 10 * c) / 5) * 5;
    let bonus = null;
    if (Math.random() < ORDERS.bonus) { const r = Math.random(); bonus = r < .35 ? { anahtar: 1 } : r < .7 ? { h5: 1 } : { parca: ri(2, 3) }; }
    return { c: CUSTOMERS[ri(0, CUSTOMERS.length - 1)].id, items, r: { konserve: kon }, xp: Math.ceil(kon / 8), bonus };
  },
  ordersTick(now) {
    if (!this.ordersOpen()) return;
    const O = (this.w.orders ??= []), n = ORDERS.slots(this.w.castle);
    while (O.length < n) O.push({ wait: now + O.length * 1500 });
    for (let i = 0; i < O.length; i++) if (O[i].wait && O[i].wait <= now) O[i] = this.newOrder();
  },
  canDeliver(i) { const o = (this.w.orders || [])[i]; if (!o || o.wait) return false; return Object.entries(o.items).every(([k, n]) => (this.res[k] || 0) >= n); },
  deliverable() { return (this.w.orders || []).filter((_, i) => this.canDeliver(i)).length; },
  deliver(i, now) {
    if (!this.canDeliver(i)) return { ok: false, why: 'Ürün eksik' };
    const o = this.w.orders[i];
    for (const [k, n] of Object.entries(o.items)) { this.res[k] -= n; this.yaz(k, n, 'Sipariş'); }
    this.res.konserve += o.r.konserve; { const ek = Math.round(o.r.konserve * this.adaB('sera')); if (ek) this.give({ konserve: ek }); } this.gainXp(o.xp);
    const got = o.bonus ? this.give(o.bonus) : null;
    this.w.stats.orders = (this.w.stats.orders || 0) + 1; this.hedefSay('siparis', 1); this.evPts('toplama', 25);
    this.w.orders[i] = { wait: now + ri(...ORDERS.refill) * 1000 };
    return { ok: true, o, got };
  },
  trashOrder(i, now) { if (this.w.orders?.[i] && !this.w.orders[i].wait) this.w.orders[i] = { wait: now + ORDERS.trash * 1000 }; },
  // ---------- Şans çarkı ----------
  wheelState(now) { const W = (this.w.wheel ??= { day: -1, free: 0, paid: 0 }); if (W.day !== dayNo(now)) { W.day = dayNo(now); W.free = 0; W.paid = 0; } return W; },
  wheelFree(now) { return this.wheelState(now).free < 1; },
  wheelCost(now) { const W = this.wheelState(now); if (W.free < 1) return null; if (W.paid >= CARK_HAK) return false; return carkFiyat(Math.max(1, this.w.castle), W.paid); },
  carkL() { return carkOdul(Math.max(1, this.w.castle), this.kartAcik(), this.ocakAcik()); },
  carkKalan() { return Math.max(1, CARK_GARANTI - (this.w.wheel?.sy || 0)); }, // kaç çevirme sonra büyük ödül kesin
  spin(now) {
    const W = this.wheelState(now), cost = this.wheelCost(now), L = this.carkL();
    if (cost === false) return { ok: false, why: 'Bugünkü çevirme hakkın bitti' };
    if (cost && !this.canAfford(cost)) return { ok: false, why: 'Konserve yetmiyor', cost: true };
    const kesin = this.carkKalan() <= 1; if (cost) { this.pay(cost); W.paid++; } else W.free++;
    const P = L.map((s) => (kesin && !s.big ? 0 : s.w)); let r = Math.random() * P.reduce((a, v) => a + v, 0), i = 0;
    while (i < P.length - 1 && (r -= P[i]) >= 0) i++; while (!P[i]) i--;
    W.sy = L[i].big ? 0 : (W.sy || 0) + 1; this.w.stats.spins = (this.w.stats.spins || 0) + 1;
    return { ok: true, i, big: !!L[i].big, ad: L[i].ad, prize: L[i].r };
  },
  // ---------- Sıradaki hedef: bir sonraki kaleye ilerleme (0..1) ----------
  nextGoal() {
    const R = this.ageReq(); if (!R) return null;
    const req = R.rows.length ? R.rows.reduce((a, x) => a + Math.min(1, x.have / x.n), 0) / R.rows.length : 1;
    const cs = Object.entries(R.cost), res = cs.length ? cs.reduce((a, [k, v]) => a + Math.min(1, (this.res[k] || 0) / v), 0) / cs.length : 1;
    return { ad: R.next.ad, p: this.w.castleUp ? 1 : req * .7 + res * .3, up: !!this.w.castleUp };
  },
  // ---------- Sonsuz Kule ----------
  get tower() { return (this.w.tower ??= { best: 0, day: -1, used: 0, paid: 0 }); },
  towerDay(now) { const T = this.tower; if (T.day !== dayNo(now)) { T.day = dayNo(now); T.used = 0; T.paid = 0; } return T; },
  towerTries(now) { const T = this.towerDay(now); return Math.max(0, TOWER.tries + T.paid - T.used); },
  towerExtraCost(now) { const T = this.towerDay(now); return T.paid >= TOWER.extra.max ? null : TOWER.extra.cost(Math.max(1, this.w.castle), T.paid); },
  buyTowerTry(now) { const c = this.towerExtraCost(now); if (!c) return { ok: false, why: 'Bugünkü ek haklar bitti' }; if (!this.canAfford(c)) return { ok: false, why: 'Konserve yetmiyor' }; this.pay(c); this.tower.paid++; return { ok: true }; },
  towerFoe(f) { const boss = f % 10 === 0, L = boss ? TOWER.bosses : TOWER.foes, k = L[(boss ? f / 10 - 1 : f - 1) % L.length]; return { k, boss, ...ENEMY[k] }; },
  towerMyPower(all) {
    const u = { ...this.army }, ekle = (o) => { for (const [k, n] of Object.entries(o || {})) u[k] = (u[k] || 0) + (+n || 0); };
    // all: yaralılar, seferdekiler ve hamal muhafızları da sayılır (sıralama gücü inip çıkmasın)
    if (all) { ekle(this.wounded); ekle(this.w.march?.units); if (this.hamalAktif?.()) ekle(this.w.hamal.escort); }
    const t = Object.entries(u).reduce((a, [k, n]) => { if (!UNITS[k]) return a; const v = (+n || 0) * this.unitPower(k, 'fare'); return a + (Number.isFinite(v) ? v : 0); }, 0);
    return Math.round(t * (1 + (this.w.lvl || 1) * .01));
  },
  towerFight(now) {
    if (this.towerTries(now) < 1) return { ok: false, why: 'Bugünkü deneme hakkın bitti' };
    if (!this.armyCount(this.army)) return { ok: false, why: 'Orduda asker yok: önce kışlada eğit' };
    const T = this.tower, f = T.best + 1, ep = TOWER.power(f), mp = this.towerMyPower();
    T.used++;
    const roll = ep * (0.88 + Math.random() * .24), win = mp >= roll;
    let got = null;
    if (win) { T.best = f; this.runDus('kule'); this.ejXpEkle(3); got = this.give(TOWER.reward(f)); this.gainXp(15 + f * 2); this.evPts('av', 20 + f); }
    this.w.stats.tower = (this.w.stats.tower || 0) + 1;
    return { ok: true, f, win, ep, mp, got };
  },
  // ---------- Yeni Krallık (prestij) ----------
  get prestige() { return (this.w.prestige ??= { pts: 0, total: 0, n: 0, perks: {} }); },
  perkLv(id) { return this.prestige.perks[id] || 0; },
  perkTech(id) {
    let v = 0; for (const [pid, P] of Object.entries(PRESTIGE.perks)) if (P.tech?.includes(id)) v += this.perkLv(pid) * P.per;
    // Kraliyet Anıtı: her seviye üretim ve orduya +%3
    if (['orman', 'maden', 'tarim', 'saldiri', 'zirh'].includes(id)) v += this.lvOf('anit') * .03;
    // iksirler
    const now = Date.now();
    if (this.buff('bereket', now) && ['orman', 'maden', 'tarim'].includes(id)) v += 1;
    if (this.buff('ceviklik', now) && id === 'egitim') v += .5;
    if (this.buff('kalkan', now) && id === 'kapi') v += .5;
    if (this.buff('ozan', now) && ['orman', 'maden', 'tarim'].includes(id)) v += .25;
    if (['orman', 'maden', 'tarim'].includes(id)) v += this.feastProd(now) + this.moralBonus();
    if (['saldiri', 'zirh'].includes(id)) v += this.feastArmy(now);
    v += (this.uniTech?.(id) || 0) + (this.eserTech?.(id) || 0) + (this.gunTech?.(id) || 0) + (this.nisanTech?.(id) || 0) + (this.diyarTech?.(id) || 0); // terzinin diktiği üniforma
    return v;
  },
  get bspeed() { return Math.max(.4, 1 - this.perkLv('usta') * PRESTIGE.perks.usta.per); },
  prestigeGain() { return Math.round(PRESTIGE.points(this.w) * DIYAR[this.diyar].pati); },
  canPrestige() { if (this.w.castle < PRESTIGE.minCastle) return { ok: false, why: `${PRESTIGE.minCastle}. kale (Taş Kale) gerekli` }; if (this.prestigeGain() < 1) return { ok: false, why: 'Henüz Altın Pati kazanmadın' }; return { ok: true }; },
  buyPerk(id) {
    const P = PRESTIGE.perks[id], lv = this.perkLv(id); if (!P) return { ok: false };
    if (lv >= P.max) return { ok: false, why: 'En üst seviye' };
    const c = PRESTIGE.cost(lv); if (this.prestige.pts < c) return { ok: false, why: `${c} Altın Pati gerekli` };
    this.prestige.pts -= c; this.prestige.perks[id] = lv + 1; return { ok: true };
  },
  // krallığı devret: binalar, kaynaklar, ordu, kale sıfırlanır; kahramanlar, eşyalar, rekorlar ve bonuslar kalır
  doPrestige(now, fresh, diyar = 'ova') {
    const c = this.canPrestige(); if (!c.ok) return c;
    const old = this.w, gain = this.prestigeGain(), P = this.prestige;
    P.pts += gain; P.total += gain; P.n++; const hat = old.castle >= HATIRA_KALE && !P.hatira?.[this.diyar] ? this.diyar : null; if (hat) (P.hatira ??= {})[hat] = 1;
    const keep = ['prestige', 'heroes', 'shards', 'stars', 'efs', 'eser', 'nisan', 'gear', 'items', 'tower', 'login', 'wheel', 'gacha', 'event', 'rank', 'name', 'uid', 'stats', 'hunt', 'ocak', 'kalfaN', 'akv', 'ozelKostum', 'kostum', 'kutuAlinan', 'eyol', 'yil', 'kart', 'zin', 'kazi', 'minik', 'ada', 'tomb', 'pod', 'bilgi', 'yenilikGor', 'mnGor', 'mnSay', 'mnSik'];
    const w = fresh(now); for (const k of keep) if (old[k] !== undefined) w[k] = old[k];
    const m = this.perkLvOf(P, 'miras'); w.res.konserve += 800 * m; w.res.odun += 200 * m; w.res.tas += 150 * m;
    w.reign = (old.reign || 1) + 1;
    if (DIYAR[diyar] && diyar !== 'ova') w.diyar = diyar;
    this.w = w; return { ok: true, gain, hat };
  },
  perkLvOf(P, id) { return P.perks[id] || 0; },
  // ---------- İksirhane ----------
  buff(id, now) { return ((this.w.buffs || {})[id] || 0) > now; },
  buffLeft(id, now) { return Math.max(0, ((this.w.buffs || {})[id] || 0) - now) / 1000; },
  brewTime(b, id) { return Math.round(POTIONS[id].time * Math.max(.4, 1 - .12 * (b.lv - 1))); },
  brew(b, id, now) {
    if (b.brew) return { ok: false, why: 'Kazan dolu' };
    const P = POTIONS[id]; if (!this.canAfford(P.in)) return { ok: false, why: 'Malzeme yetmiyor', cost: true };
    this.pay(P.in, 'İksir'); b.brew = { id, until: now + this.brewTime(b, id) * 1000 }; return { ok: true };
  },
  potionItem: { bereket: 'ib', ceviklik: 'ic', kalkan: 'ik' },
  drink(id, now) {
    const it = this.potionItem[id]; if (!this.item(it)) return { ok: false, why: 'İksir yok' };
    this.addItem(it, -1); (this.w.buffs ??= {})[id] = Math.max(now, this.w.buffs[id] || 0) + POTIONS[id].dur * 1000;
    return { ok: true };
  },
  // ---------- Kraliyet mektubu (Postacı Kedi getirir) ----------
  newLetter(now) {
    const pool = this.orderPool().filter((k) => k !== 'odun' && k !== 'tas'), c = Math.max(1, this.w.castle);
    const pick = [...new Set([...pool].sort(() => Math.random() - .5))].slice(0, 3), items = {};
    for (const k of pick) items[k] = Math.max(2, Math.round(Math.max(6, Math.min(400, this.cap * .15)) * this.istekKat(k)));
    let val = 0; for (const [k, n] of Object.entries(items)) val += n * (RES[k].fiyat || RES[k].deger || 1);
    return { items, r: { konserve: Math.round((val * 4 + 60 * c) / 10) * 10 }, bonus: { anahtar: 2, h60: 1, parca: 4 }, until: now + 2 * 3600e3 };
  },
  letterOk() { const L = this.w.mektup; return !!L && Date.now() < L.until && Object.entries(L.items).every(([k, n]) => (this.res[k] || 0) >= n); },
  deliverLetter(now) {
    const L = this.w.mektup; if (!L || now > L.until) return { ok: false, why: 'Mektubun süresi doldu' };
    if (!this.letterOk()) return { ok: false, why: 'Ürün eksik' };
    for (const [k, n] of Object.entries(L.items)) { this.res[k] -= n; this.yaz(k, n, 'Kraliyet mektubu'); }
    this.res.konserve += L.r.konserve; this.gainXp(80); const got = this.give(L.bonus); this.w.mektup = null; this.evPts('toplama', 120);
    return { ok: true, L, got };
  },
  // ---------- Banka ----------
  get bank() { return (this.w.bank ??= { amt: 0, at: 0 }); },
  bankInterest(now) { const B = this.bank, lv = this.lvOf('banka'); if (!B.amt || !lv) return 0; const h = Math.min(BANK.maxH, (now - B.at) / 3600e3); return Math.floor(B.amt * BANK.rate(lv) * h); },
  bankCap() { return BANK.cap(Math.max(1, this.lvOf('banka'))); },
  deposit(n, now) {
    const B = this.bank; n = Math.floor(Math.min(n, this.res.konserve, this.bankCap() - B.amt));
    if (n < 1) return { ok: false, why: B.amt >= this.bankCap() ? 'Kasa dolu' : 'Konserve yok' };
    const it = this.bankInterest(now); B.amt += it; this.res.konserve -= n; this.yaz('konserve', n, 'Bankaya yatırdın'); B.amt += n; B.at = now;
    return { ok: true, n };
  },
  withdraw(now) {
    const B = this.bank; if (!B.amt) return { ok: false, why: 'Kasada para yok' };
    const it = this.bankInterest(now), tot = B.amt + it; this.res.konserve += tot; B.amt = 0; B.at = 0;
    this.w.stats.bank = (this.w.stats.bank || 0) + it; return { ok: true, tot, it };
  },
  // ---------- Liman ----------
  sendShip(id, now) {
    const L = this.done('liman')[0]; if (!L) return { ok: false, why: 'Liman yok' };
    if (this.w.ship) return { ok: false, why: 'Gemi zaten denizde' };
    const I = ISLANDS[id]; if (!this.canAfford(I.cost)) return { ok: false, why: 'Erzak yetmiyor', cost: true };
    this.pay(I.cost, 'Gemi erzakı'); const t = Math.round(I.time * Math.max(.35, 1 - .05 * (L.lv - 1) - this.hero('tekboynuz') * .5) * (this.hava?.(now) === 'firtina' ? 1.2 : 1));
    this.w.ship = { id, lv: L.lv, at: now, until: now + t * 1000 }; return { ok: true, t };
  },
  extraTick(now) {
    // iksir kazanları
    for (const b of this.w.bld) if (b.brew && b.brew.until <= now) { const it = this.potionItem[b.brew.id]; this.addItem(it, 1); this.emit('brewed', { b, id: b.brew.id }); b.brew = null; }
    // gemi
    const S = this.w.ship;
    if (S && S.until <= now) {
      const I = ISLANDS[S.id], r = { ...I.rew(S.lv) }, tb = 1 + this.hero('tekboynuz');
      for (const k of Object.keys(r)) if (k === 'konserve' || k === 'demir' || k === 'balik') r[k] = Math.round(r[k] * tb);
      for (const [k, p] of Object.entries(I.rare)) if (Math.random() < p) r[k] = (r[k] || 0) + (k === 'parca' ? ri(4, 8) : 1);
      const got = this.give(r); this.w.ship = null; this.gainXp(40); this.w.stats.ships = (this.w.stats.ships || 0) + 1;
      if (Math.random() < .35) this.haritaParca(1);
      this.emit('shipBack', { id: S.id, got });
    }
  },
  give(r) {
    const got = {};
    for (const [k, v] of Object.entries(r)) {
      this.ilk?.(k);
      if (k === 'parca') { const ids = this.kahHavuz(); for (let i = 0; i < v; i++) { const id = ids[ri(0, ids.length - 1)]; this.addShard(id, 1); got['p:' + id] = (got['p:' + id] || 0) + 1; } continue; }
      if (k === 'altin') { this.ocak.al += v; got.altin = v; continue; } if (k === 'kart') { this.kartVer(v); got.kart = v; continue; }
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
  // kalesi gelen kahraman 10 parçasıyla gelir (bir kez)
  gelenKahraman() { for (const id in HEROES) if (HEROES[id].castle && this.w.castle >= HEROES[id].castle && !this.w.kahGel?.[id]) { (this.w.kahGel ??= {})[id] = 1; this.addShard(id, 10); this.emit('kahGel', { id }); } },
  // kale seviyesi gelmemiş kahramanın parçası düşmez
  heroAcik(id) { const k = HEROES[id]?.castle; return !k || this.w.castle >= k || this.heroLv(id) > 0; },
  kahHavuz() { return Object.keys(HEROES).filter((id) => this.heroAcik(id)); },
  canStar(id) { if (!this.heroAcik(id)) return { ok: false, why: `${HEROES[id].castle}. kalede gelir` }; const n = this.starNeed(id); if (n == null) return { ok: false, why: '5 yıldız tamam' }; if (this.shards(id) < n) return { ok: false, why: `${n} parça gerekli` }; return { ok: true, n }; },
  upStar(id) {
    const c = this.canStar(id); if (!c.ok) return c;
    (this.w.shards ??= {})[id] -= c.n; (this.w.stars ??= {})[id] = this.star(id) + 1;
    if (!this.heroLv(id)) (this.w.heroes ??= {})[id] = 1;
    this.gainXp(20); return { ok: true, star: this.w.stars[id] };
  },
  starMul(id) { return (1 + STAR_PER * Math.max(0, this.star(id) - 1)) * this.efsMul(id); },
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
    const ids = this.kahHavuz(), id = ids[ri(0, ids.length - 1)], n = Math.ceil(ri(...row[1]) * (this.gunMu('kahraman', now) ? 1.5 : 1));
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
  promote(k) { const c = this.canRank(k); if (!c.ok) return c; this.pay(c.cost, 'Terfi'); (this.w.rank ??= {})[k] = this.rank(k) + 1; this.gainXp(25); this.evPts('insaat', 150); return { ok: true, r: this.rank(k) }; },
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
      const dealt = Math.min(S.hp, dmg), hp0 = S.hp, guc = Math.round(this.huntPower(M.units, M.id)); S.hp -= dealt; const hp1 = S.hp;
      // kayıplar: boss güçlüyse daha çok
      const frac = Math.min(.35, .06 + .25 * (max / Math.max(1, dmg * 8)));
      const lost = {}, hurt = {};
      for (const [k, n] of Object.entries(M.units)) { const l = Math.round(n * frac); M.units[k] = n - l; hurt[k] = 0; lost[k] = 0; for (let i = 0; i < l; i++) { this.army[k]++; if (this.hurtUnit(k) === 'yarali') hurt[k]++; else lost[k]++; } }
      const g = 1 + this.hero('golge'), sc = Math.pow(1.35, S.lv - 1);
      const rew = { konserve: Math.round(dealt / 6 * g), demir: Math.round(dealt / 120 * g) };
      if (Math.random() < Math.min(.8, dealt / max)) rew.anahtar = 1; rew.h5 = 2; rew.parca = 1 + Math.floor(Math.random() * 3); if (this.w.castle >= 10 && Math.random() < .35) rew.kristal = 6 + S.lv;
      let kill = false;
      if (S.hp <= 0) { kill = true; this.runDus('av'); rew.anahtar = (rew.anahtar || 0) + 3; rew.parca = 10 + 2 * S.lv; rew.konserve += Math.round(800 * sc * g) + 400 * this.w.castle; rew.h60 = Math.min(8, 3 + Math.floor(S.lv / 3)); if (this.ocakAcik()) rew.altin = Math.min(20, 5 + S.lv); if (this.kartAcik()) rew.kart = 1; if (this.w.castle >= 10) rew.kristal = 15 + 3 * S.lv; delete rew.h5; S.lv++; S.hp = this.huntMax(M.id, S.lv); }
      const got = this.give(rew);
      this.evPts('av', Math.round(dealt / 50));
      M.rep = { id: M.id, dealt, kill, got, hurt, lost, lv: kill ? S.lv - 1 : S.lv, hp0, hp1, max, guc, back: { ...M.units }, yeni: 1 }; this.w.avRep = M.rep;
      this.emit('hunt', { rep: M.rep });
    }
    if (now >= M.until) { for (const [k, n] of Object.entries(M.units)) this.army[k] += n; this.w.huntMarch = null; this.emit('huntBack'); }
  },
  // ---------- 5) Etkinlikler ----------
  get event() {
    const now = this.w.last || Date.now(), d = dayNo(now), idx = Math.floor(d / EVENT_DAYS) % EVENTS.length, key = Math.floor(d / EVENT_DAYS);
    const E = (this.w.event ??= {});
    if (E.key !== key) { if (E.key != null && E.pts > 0) this.w.etkPrev = { key: E.key, pts: E.pts }; E.key = key; E.id = EVENTS[idx].id; E.pts = 0; E.claimed = []; }
    const nd = new Date((key + 1) * EVENT_DAYS * DAY), ends = new Date(nd.getUTCFullYear(), nd.getUTCMonth(), nd.getUTCDate()).getTime();
    return { ...EVENTS[idx], pts: E.pts, claimed: E.claimed, ends };
  },
  // takvim için: t anındaki etkinlik
  eventAt(t) { const d = dayNo(t), key = Math.floor(d / EVENT_DAYS), idx = key % EVENTS.length; const st = new Date(key * EVENT_DAYS * DAY), nd = new Date((key + 1) * EVENT_DAYS * DAY); return { ...EVENTS[idx], key, start: new Date(st.getUTCFullYear(), st.getUTCMonth(), st.getUTCDate()).getTime(), ends: new Date(nd.getUTCFullYear(), nd.getUTCMonth(), nd.getUTCDate()).getTime() }; },
  rankReward(r) { const c = Math.max(1, this.w.castle); return [{ konserve: 1500 * c, anahtar: 3, h60: 2, parca: 10 }, { konserve: 1000 * c, anahtar: 2, h60: 1, parca: 6 }, { konserve: 600 * c, anahtar: 1, h5: 3, parca: 3 }][r - 1]; },
  eventTiers() { const c = Math.max(1, this.w.castle); return EVENT_TIERS.map((v) => Math.round(v * (1 + .35 * (c - 1)) / 10) * 10); },
  eventReward(i) { const c = Math.max(1, this.w.castle); return [{ konserve: 200 * c, h5: 1 }, { odun: 300 * c, tas: 250 * c, anahtar: 1 }, { demir: 30 * c, peynir: 12 * c, h5: 2 }, { konserve: 600 * c, anahtar: 2, parca: 5 }, { anahtar: 4, parca: 15, h60: 2, konserve: 1200 * c }, { kristal: 25 + 2 * c, parca: 20, konserve: 2200 * c }, { anahtar: 8, parca: 35, h60: 4, kristal: 50 + 3 * c }][i]; },
  evPts(id, n) { const E = this.event; if (E.id !== id || !n) return; this.w.event.pts += n; },
  eventClaimable() { const E = this.event, t = this.eventTiers(); return t.some((v, i) => E.pts >= v && !E.claimed.includes(i)); },
  claimEvent(i) {
    const E = this.event, t = this.eventTiers();
    if (E.pts < t[i] || E.claimed.includes(i)) return null;
    this.w.event.claimed.push(i); return this.give(this.eventReward(i));
  },
  // ---------- Kedi morali: tokluk + mutluluk (Whiteout'taki sağlık/mutluluk gibi) ----------
  get moral() { return (this.w.moral ??= { tok: 80, mut: 60, acc: 0, ok: true, yedi: {} }); },
  moraleTick(from, now) {
    const M = this.moral, h = Math.min(8, (now - from) / 3600e3), pop = this.pop; if (h <= 0 || !pop) return;
    // her kedi saatte 0,4 yemek yer: önce havuç ve marul, yoksa balık ve et (kek, peynir gibi işlenmiş ürünlere dokunmaz)
    M.acc += pop * .4 * h;
    if (M.acc >= 1) {
      let left = Math.floor(M.acc); M.acc -= left; const n = left;
      for (const k of ['havuc', 'marul', 'balik', 'et']) { const t = Math.min(left, Math.floor(this.res[k] || 0)); if (t > 0) { this.res[k] -= t; this.yaz(k, t, 'Kediler yedi'); left -= t; M.yedi[k] = (M.yedi[k] || 0) + t; } if (!left) break; }
      M.ok = left < n * .5;
    }
    const feast = Object.keys(FEASTS).some((id) => this.buff(id, now));
    M.tok = feast ? 100 : Math.max(0, Math.min(100, M.tok + (M.ok ? 25 : -30) * h));
    const target = this.mutHedef(now, feast);
    M.mut += Math.sign(target - M.mut) * Math.min(Math.abs(target - M.mut), 30 * h);
  },
  // mutluluğun nereden geldiği (sayfada tek tek gösterilir)
  mutParts(now, feast = Object.keys(FEASTS).some((id) => this.buff(id, now))) {
    const M = this.moral;
    return [['Temel', 50], ['Ziyafet', feast ? 25 : 0], ['Ozan', this.buff('ozan', now) ? 10 : 0], ['Tokluk', M.tok > 70 ? 10 : M.tok < 30 ? -20 : 0], ['Herkesin işi var', 5], ['Kale kapısı', M.kirik && now - M.kirik < 3600e3 ? -15 : 0], ['Vergi', this.vergi?.().moral || 0], ['Süsler', this.susBonus?.('moral') || 0], ['Hamam', this.hamamMoral?.() || 0]];
  },
  mutHedef(now, feast) { return Math.max(0, Math.min(100, this.mutParts(now, feast).reduce((a, p) => a + p[1], 0))); },
  // üretime etkisi: aç kediler yavaş, mutlu kediler hızlı çalışır (−%22 … +%10)
  moralBonus() { const M = this.moral; return (M.tok < 30 ? -.12 : M.tok < 60 ? -.05 : 0) + (M.mut - 50) / 50 * .1; },
  // kaynak başına dakikalık üretim (işçili üretim binaları)
  outputPerMin() {
    const o = {};
    for (const b of this.w.bld) { const d = BLD[b.t]; if (b.lv < 1) continue;
      if (d.prod && b.w > 0) o[d.prod.res] = (o[d.prod.res] || 0) + 60 * b.w / this.every(b);
      if (d.farm && b.crop && b.w > 0) { const c = d.crops[b.crop.k]; o[b.crop.k] = (o[b.crop.k] || 0) + 60 * this.cropYield(b) / this.cropTime(b); } }
    return o;
  },
  // ---------- Ziyafet (kedi morali) ----------
  feast(id, now) {
    const F = FEASTS[id]; if (this.w.castle < F.castle) return { ok: false, why: `Kale ${F.castle}. seviyede açılır` };
    if (!this.canAfford(F.cost)) return { ok: false, why: 'Malzeme yetmiyor', cost: true };
    this.pay(F.cost, `Ziyafet: ${F.ad}`); (this.w.buffs ??= {})[id] = Math.max(now, this.w.buffs[id] || 0) + F.dur * 1000;
    this.w.stats.feasts = (this.w.stats.feasts || 0) + 1; this.gainXp(30 + this.w.castle * 2); this.evPts('toplama', 60);
    return { ok: true };
  },
  feastProd(now) { let v = 0; for (const [id, F] of Object.entries(FEASTS)) if (this.buff(id, now)) v += F.prod; return v; },
  feastArmy(now) { let v = 0; for (const [id, F] of Object.entries(FEASTS)) if (F.army && this.buff(id, now)) v += F.army; return v; },
  // ---------- Pazar günü + toptancı sözleşmesi ----------
  // üretebildiğin ürünler (binası olanlar)
  goodsKnown() { return GOODS.filter((k) => (this.res[k] || 0) > 0 || this.acikMi(k) || (BLD.tarla.crops[k] && (BLD.tarla.crops[k].castle || 1) > this.w.castle ? false : RES[k].from ? this.done(RES[k].from).length : ['havuc', 'marul'].includes(k) ? this.done('tarla').length : k === 'balik' ? this.done('balikci').length : k === 'sut' ? this.done('ahir').length : (k === 'peynir' || k === 'yogurt') ? this.done('suthane').length : false)); },
  // v152: günün ürünü her satırda ve her partide soruluyor; bir saniye hatırlanır
  featured(now) { const a = `${Math.floor(now / 1000)}:${this.w.castle}:${this.w.bld.length}`; if (this._fkA !== a) { this._fkA = a; this._fk = this.featured0(now); } return this._fk; },
  featured0(now) { const L = this.goodsKnown().filter((k) => this.acikMi(k) && (!['havuc', 'marul'].includes(k) || this.goodsKnown().length < 4)); return L.length ? L[dayNo(now) % L.length] : null; },
  get contract() { return this.w.contract || null; },
  contractTick(now) {
    const C = this.w.contract;
    if (C && !C.wait && now > C.until) { this.w.contract = { wait: now + CONTRACT.wait * 1000 }; return; }
    if (C && !(C.wait && now >= C.wait)) return;
    if (!this.done('pazar').length) return;
    const L = this.goodsKnown().filter((k) => this.acikMi(k) && k !== 'sofra'); if (!L.length) return;
    const k = L[Math.floor(Math.random() * L.length)], n = Math.max(10, Math.round(this.capOf(k) * CONTRACT.share / 5) * 5);
    const pay = Math.round(n * (RES[k].fiyat || 3) * CONTRACT.mul * (1 + this.tech('ticaret')) / 10) * 10;
    this.w.contract = { k, n, pay, until: now + CONTRACT.hours * 3600e3, bonus: Math.random() < .5 ? { parca: 2 } : { anahtar: 1 } };
  },
  deliverContract(now) {
    const C = this.w.contract; if (!C || C.wait) return { ok: false, why: 'Sözleşme yok' };
    if (now > C.until) return { ok: false, why: 'Süresi doldu' };
    if ((this.res[C.k] || 0) < C.n) return { ok: false, why: `${C.n} ${RES[C.k].ad.toLowerCase()} lazım` };
    this.res[C.k] -= C.n; this.yaz(C.k, C.n, 'Toptancı'); this.res.konserve += C.pay; this.gainXp(40 + this.w.castle * 3); const got = this.give(C.bonus);
    this.w.stats.contracts = (this.w.stats.contracts || 0) + 1; this.w.contract = { wait: now + CONTRACT.wait * 1000 };
    return { ok: true, C, got };
  },

  // ---------- Hamal Kedi ----------
  hamalAktif(now = Date.now()) { const h = this.w.hamal; return !!(h && !h.bitti && h.until > now); },
  hamalKosul() {
    const c = HAMAL.cost(this.w.castle), rows = Object.entries(c).map(([k, n]) => ({ k, n, have: Math.floor(this.res[k] || 0), ok: (this.res[k] || 0) >= n }));
    const idle = this.armyCount(), esc = { k: 'asker', n: HAMAL.escort, have: idle, ok: idle >= HAMAL.escort };
    const kale = this.w.castle >= HAMAL.castle;
    return { rows, esc, kale, ok: kale && esc.ok && rows.every((r) => r.ok) && !this.hamalAktif() };
  },
  hamalKirala(now) {
    const K = this.hamalKosul();
    if (!K.kale) return { ok: false, why: `Kale ${HAMAL.castle}. seviye olmalı` };
    if (this.hamalAktif(now)) return { ok: false, why: 'Hamal zaten çalışıyor' };
    if (!K.ok) return { ok: false, why: 'Eksikler var' };
    for (const r of K.rows) { this.res[r.k] -= r.n; this.yaz(r.k, r.n, 'Hamal ücreti'); }
    const escort = {};
    for (let i = 0; i < HAMAL.escort; i++) { const k = Object.keys(this.army).sort((a, b) => this.army[b] - this.army[a])[0]; this.army[k]--; escort[k] = (escort[k] || 0) + 1; }
    this.w.hamal = { start: now, until: now + HAMAL.saat * 3600e3, escort, got: {}, n: 0, kez: (this.w.hamal?.kez || 0) + 1 };
    return { ok: true };
  },
  // dolmaya yakın binaları sessizce boşaltır
  hamalTopla() {
    const h = this.w.hamal; let tot = 0;
    for (const b of this.w.bld) {
      if (b.lv < 1) continue; const cap = this.bufCap(b); if (!cap || this.stock(b) < cap * HAMAL.dolu) continue;
      const put = (k, n) => { const got = this.add(k, n); if (got) { h.got[k] = (h.got[k] || 0) + got; tot += got; } return got; };
      if (b.bag) { for (const [k, v] of Object.entries(b.bag)) b.bag[k] -= put(k, Math.floor(v)); }
      else { const k = b.out || B[b.t].prod?.res; if (k) b.buf -= put(k, Math.floor(b.buf || 0)); }
    }
    h.n += tot; if (tot) this.gainXp(Math.ceil(tot / 4));
    return tot;
  },
  hamalBitir(now) {
    const h = this.w.hamal; if (!h || h.bitti || h.until > now) return;
    for (const [k, n] of Object.entries(h.escort || {})) this.army[k] = (this.army[k] || 0) + n;
    h.bitti = true; this.emit('hamalBitti', { n: h.n });
  },
};
