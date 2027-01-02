// Pati Kalesi — krallık ekonomisi (saf mantık, 3D'den bağımsız).
// Tüm zamanlar mutlak (ms). Oyun kapalıyken geçen süre de işlenir (en çok 8 saat).
import { MKT, TRADE, YALNIZ_SAT, RES, GOODS, B, SLOTS, RAID, xpNeed, towerCost, QUESTS, REGIONS, DAILY, WEEKLY, UNITS, RESEARCH, CAMPS, HEROES, TRAPS, SPEEDUP, CARAVAN, KING_GEAR, HERO_GEAR, GEAR_PER, STAR_PER, TIERS, MAX_LV } from './data.js?v=198';
import { KaleHasarEko } from './kaleHasar.js?v=198';
import { yerXZ, bosYerler, tasiKontrol, yerDuzelt, haritaGoc } from './yerlesim.js?v=198';
import { LV, CRAFT_K, castleName, castleStep, maxKule } from './levels.js?v=198';
import { Extras } from './extras.js?v=198';
import { YilEko } from './yilEko.js?v=198';
import { EfsaneYoluEko } from './efsaneYolu.js?v=198';
import { Yenilik } from './yenilik.js?v=198';
import { Ekonomi2 } from './ekonomi2.js?v=198';
import { Carsi, katOfRes } from './carsi.js?v=198';
import { Sezon } from './sezon.js?v=198';
import { Binalar2 } from './binalar2.js?v=198';
import { SefEko } from './sef.js?v=198';
import { AkvEko } from './akvaryum.js?v=198';
import { KilicEko, KILIC_PAY } from './kilic.js?v=198';
import { Gar } from './gar.js?v=198';
import { KalfaEko } from './kalfa.js?v=198';
import { KarakolEko } from './karakol.js?v=198';
import { TuristEko } from './turist.js?v=198';
import { EksikEko } from './eksik.js?v=198';
import { GucYoluEko } from './gucYolu.js?v=198';
import { TatilEko } from './tatil.js?v=198';
import { OcakEko, kampKat } from './ocak.js?v=198';
import { GucEco, calinacak, degerli } from './savasGucu.js?v=198';
import { Birlik } from './birlik.js?v=198';
import { DiyarEko } from './diyar.js?v=198';
import { NisanEko, CIFTE, UCLU } from './nisan.js?v=198';
import { TurEko } from './saldiriTur.js?v=198';
import { HaftaEko } from './haftaGun.js?v=198';
import { EserEko } from './eserler.js?v=198';
import { EfsaneEko } from './efsane.js?v=198';
import { Islev } from './islev.js?v=198';
import { Arastirma, ON_LV } from './arastirma.js?v=198';
import { Denge, kaleIhtiyac } from './denge.js?v=198';
import { EkipEko } from './ekip.js?v=198';
import { KesifEko } from './kesif.js?v=198';
import { YolEko } from './yol.js?v=198';
import { FetihEko } from './fetih.js?v=198';
import { KartEko } from './kart.js?v=198';
import { ZindanEko } from './zindan.js?v=198';
import { KaziEko } from './kazi.js?v=198';
import { MinikEko } from './minik.js?v=198';
import { AdaEko } from './ada.js?v=198';
import { HaftalikEko } from './haftalik.js?v=198';
import { HedefEko } from './aileHedef.js?v=198';

const STAR_NEED_1 = 10;
// v143: kahraman ve aksesuarlar hep peynir istemesin: her seviyede sıradaki ürün
const KAH_MALZ = { karabas: ['peynir', 'et', 'ekmek', 'demir'], tarcin: ['balik', 'peynir', 'yumurta', 'et'], demirpati: ['demir', 'et', 'tugla', 'kalas'], pamuk: ['yogurt', 'peynir', 'cay', 'bal'], minnos: ['sut', 'bal', 'yogurt', 'cay'], golge: ['demir', 'balik', 'et'], pirlanta: ['bal', 'peynir', 'uzum', 'cay'], cark: ['demir', 'kalas', 'tugla'], tekboynuz: ['balik', 'demir', 'ekmek'], pasa: ['et', 'ekmek', 'peynir'], ayaz: ['et', 'celik', 'balik'], sema: ['bal', 'kristal', 'cay'] };
const ESYA_MALZ = { kilic: ['demir', 'kalas', 'celik'], pelerin: ['odun', 'yumurta', 'sut'], tac: ['bal', 'demir', 'yogurt', 'peynir'], muhur: ['tas', 'bal', 'tugla'], silah: ['demir', 'odun', 'celik'], zirh: ['tas', 'demir', 'tugla'], kask: ['demir', 'tas', 'kalas'], tilsim: ['bal', 'yogurt', 'cay', 'peynir'] };
const OFFLINE_MAX = 8 * 3600e3;
export const PROJE_INDIRIM = .9; // toplu yükseltme %10 ucuz
const SAVAS_B = ['kisla', 'okcu', 'topcu', 'revir', 'talimhane', 'kusatma', 'gozcu', 'karakol', 'surlar', 'kule', 'zindan', 'salon'];
export const PROJELER = {
  ev: { ad: 'Kedi Evleri', ikon: '🏠', img: 'img/m3/kedievi.webp', t: (t) => t === 'kedievi', acik: 'Bütün kedi evleri birlikte bir seviye atlar: daha çok işçi.' },
  uretim: { ad: 'Üretim Yerleri', ikon: '🌾', img: 'img/m3/firin.webp', t: (t) => !!(B[t].prod || B[t].craft || B[t].farm) && t !== 'kedievi', acik: 'Tarla, oduncu, ocak, fırın, süthane, değirmen… hepsi birlikte yükselir.' },
  savas: { ad: 'Savaş Yerleri', ikon: '⚔', img: 'img/m3/kisla.webp', t: (t) => SAVAS_B.includes(t), acik: 'Kışla, okçu, topçu, revir, kuleler, surlar… hepsi birlikte yükselir.' },
  // geri kalan her şey (depo, pazar, akademi, banka, liman…). Yeni eklenen binalar da kendiliğinden buraya ya da üstteki gruplara düşer
  krallik: { ad: 'Krallık Binaları', ikon: '🏛', img: 'img/m3/akademi.webp', t: (t) => t !== 'kedievi' && !(B[t].prod || B[t].craft || B[t].farm) && !SAVAS_B.includes(t), acik: 'Depo, pazar, akademi, banka, liman, anıt ve diğer bütün binalar birlikte yükselir.' },
};
export const projeGrubu = (t) => Object.keys(PROJELER).find((k) => PROJELER[k].t(t));
const sec = (ms) => ms / 1000;

export function newWorld(now) {
  const res = {}; for (const k in RES) res[k] = 0;
  res.konserve = 30; res.odun = 25;
  return {
    v: 1, yerS: 2, res, xp: 0, lvl: 1, castle: 1, castleUp: null,
    bld: [{ id: 1, t: 'depo', slot: 0, lv: 1, until: 0, to: 1, w: 0, buf: 0 }],
    nextId: 2, raid: { n: 0, next: now + RAID.first * 1000 }, last: now, stats: { kills: 0, raids: 0 },
  };
}

// v156: kılçık dengesi. Saldırı geliri 12. kaleden sonra artmadığı için kahraman bedeli katlanarak değil, yavaş büyür
export const KILCIK = { iskele: 1 / 40, yemek: .25, kahraman: (l) => 1.1 * Math.pow(l, 1.75) };
export const CITY_HEROES = ['pamuk', 'golge', 'tekboynuz'];
// v143: işlenmiş ürünlerin rafı küçüldü (eldeki fazla mal silinmez, sadece yenisi girmez)
export const CAPM = { cam: .1, mucevher: .03, cini: .03, bal: .5, uzum: .6, pekmez: .1, lokum: .08, sofra: .04, odun: 1.5, tas: 1.5, demir: .6, havuc: 1, marul: 1, balik: 1, sut: .8, peynir: .3, yogurt: .3, kek: .12, borek: .1, kristal: .3, et: .5, bugday: 1, misir: .8, cilek: .6, ekmek: .2, pasta: .08, yildiz: .2, kilcik: 1, un: .3, yumurta: .6, cay: .5, elma: .6, recel: .1, simit: .1, balikekmek: .1, firinbalik: .12, kalas: .5, tugla: .5, celik: .25 };
// v182: 10. kaleden sonra küçük ödüller üretimin gerisinde kalmasın
export const odulKat = (c) => (c <= 10 ? 1 : 1 + (c - 10) * .2);
export const seviyeEk = (l) => (l % 10 === 0 ? { h60: 1, anahtar: 1 } : l % 5 === 0 ? { h60: 1 } : {});

export class Economy {
  constructor(world, now = Date.now()) {
    this.w = world || newWorld(now);
    this.events = []; // { type, ... } — oyun 3D tarafında okur
    for (const k in RES) this.w.res[k] ??= 0; // yeni eklenen kaynaklar eski kayıtlarda da olsun
    // v126: bir bölgede binası olan ama bölgesi kapalı görünen kayıtlar (ör. Kristal Madeni var, mağara sisli) düzeltilir:
    // bina oradaysa bölge açılmış sayılır, sis kalkar ve kale şartı doğru görünür
    { const R = (this.w.regions ??= []); for (const b of this.w.bld || []) { const rg = B[b.t]?.region; if (rg && !R.includes(rg)) R.push(rg); } }
    haritaGoc(this.w); yerDuzelt(this.w);
    this.away = null;
    this.gocV143();
  }
  emit(type, o = {}) { this.events.push({ type, ...o }); }

  // ---------- sorgular ----------
  get res() { return this.w.res; }
  list(t) { return this.w.bld.filter((b) => b.t === t); }
  done(t) { return this.list(t).filter((b) => b.lv >= 1); }
  get depoLv() { return Math.max(1, ...this.list('depo').map((b) => b.lv)); }
  get cap() { return Math.round(LV.cap(this.depoLv) * (1 + this.tech('depo'))); }
  // her ürünün kendi raf yeri: hammadde bol yer kaplar, işlenmiş ürün az
  // v146: üretilmiş ve değerli ürünün korunan payı ham ürünün üçte biri; hırsız asıl onlara gelir
  safe(k) { return Math.floor(this.capOf(k) * Math.min(.6, .3 + this.depoLv * .01) * (degerli(k) ? .35 : 1)); }
  capOf(k) { const c = this.w.castle || 1; if (this._kiC !== c) { this._kiC = c; this._ki = {}; } const ist = (this._ki[k] ??= kaleIhtiyac(c, k)); return Math.max(30, Math.round(this.cap * (CAPM[k] ?? .3) / 10) * 10, ['kalas', 'tugla', 'celik'].includes(k) ? Math.ceil(ist * 1.2 / 10) * 10 : 0); }
  get carry() { return LV.carry(this.depoLv) + this.kingGear('tac'); }
  get pop() { return Math.round(this.done('kedievi').reduce((s, b) => s + LV.pop(b.lv), 0) * (this.w.evK || 1)) + (this.w.popBonus || 0); }
  evPop(lv) { return Math.round(LV.pop(lv) * (this.w.evK || 1)); }
  // 10 dakikada bir: işçi azaldıysa evlere yeni kediler taşınır
  evArtis(now) { const w = this.w, T = LV.evKat(w.castle); if (now < (w.evT || 0) || (w.evK || 1) >= T) return; w.evT = now + 6e5; if (this.list('kedievi').length > 5 && this.free < Math.max(2, this.pop * .12)) w.evK = Math.min(T, (w.evK || 1) + .06); }
  tech(id) { return ((this.w.tech || {})[id] || 0) * RESEARCH[id].per + (this.perkTech ? this.perkTech(id) : 0) + this.uzmanTech(id) + this.ocakTech(id); }
  lvOf(t) { return Math.max(0, ...this.done(t).map((b) => b.lv)); }
  get used() { return this.w.bld.reduce((s, b) => s + (b.w || 0), 0) + (this.w.carsi?.esnaf || 0); }
  get free() { return this.pop - this.used; }
  get ayakIsi() { return .5 + .06 * (this.w.castle || 1); } // boştaki kedi başı dakikada konserve
  get building() { return this.w.bld.filter((b) => b.until && !b.proje && !b.bitti).length; }
  slotsOf(b) { return B[b.t].slots ? LV.slots(b.t, Math.max(1, b.lv)) + this.yolE(b.t, 'yer') : 0; }
  kilcikGir(n) { this.res.kilcik = Math.max(this.res.kilcik || 0, Math.min(this.capOf('kilcik'), (this.res.kilcik || 0) + n)); }
  kilcikHizi(b) { return b.w > 0 ? 60 * LV.verim(b.w) / this.every(b) * KILCIK.iskele * (1 + .04 * b.lv) : 0; } // dakikada
  bufCap(b) { return B[b.t].buf ? Math.round(LV.buf(b.t, Math.max(1, b.lv)) * (1 + this.yolE(b.t, 'ambar'))) : 0; }
  maxLv(t) { return LV.max(t); }
  every(b) { const t = b.t, f = t === 'oduncu' ? this.tech('orman') : (t === 'tasocagi' || t === 'demir' ? this.tech('maden') : 0); let e = LV.every(t, b.lv) * (1 - Math.min(.6, f)); if (t === 'balikci' || t === 'ahir') e /= 1 + this.tech('tarim'); return e / (1 + this.hero('pamuk')) / (this.boosted ? 1.1 : 1) / this.uretimCarpan(b) / this.uuHiz(B[b.t].prod?.res); }
  byId(id) { return this.w.bld.find((b) => b.id === id); }
  get maxKule() { return maxKule(this.w.castle); }

  canAfford(cost) { return Object.entries(cost).every(([k, v]) => this.elde(k) >= v); }
  pay(cost, neden = 'Harcama') { if (Object.entries(cost).some(([k, v]) => (this.res[k] || 0) < v && this.elde(k) >= v)) return this.odeTop(cost, neden); for (const [k, v] of Object.entries(cost)) { this.res[k] -= v; this.yaz(k, v, neden); } }
  add(k, n, gift) {
    if (n <= 0) return 0;
    if (!this.w.gordu?.[k]) this.ilk(k);
    const room = k === 'konserve' ? Infinity : Math.max(0, this.capOf(k) - (this.res[k] || 0));
    const a = Math.min(n, room);
    this.res[k] = (this.res[k] || 0) + a;
    // hediye ve ödül depoya sığmazsa emanette bekler, yer açılınca girer
    if (gift && n > a) { const E = (this.w.emanet ??= {}); E[k] = (E[k] || 0) + n - a; return n; }
    if (k !== 'konserve' && a > 0 && !gift) { const g = (this.w.stats.got ??= {}); g[k] = (g[k] || 0) + a; this._evAcc = (this._evAcc || 0) + a; if (this._evAcc >= 10) { this.evPts('toplama', Math.floor(this._evAcc / 10)); this._evAcc %= 10; } }
    return a;
  }
  // ---------- görevler ----------
  get quest() { const i = this.w.quest || 0; return i < QUESTS.length ? { i, ...QUESTS[i], done: QUESTS[i].ok(this) } : this.kesifSira(); }
  claimQuest() {
    const q = this.quest; if (!q || !q.done) return null;
    if (q.kesif) { this.w.kesif[q.id].al = 1; this.give(q.r); this.gainXp(40); return q; }
    for (const [k, v] of Object.entries(q.r)) this.add(k, v, true);
    this.gainXp(15 + q.i * 3);
    this.w.quest = q.i + 1;
    return q;
  }
  missing(cost) { return Object.entries(cost).filter(([k, v]) => (this.res[k] || 0) < v).map(([k, v]) => ({ k, need: v - (this.res[k] || 0) })); }

  // yeni bina için uygun boş yerler
  freeSlots(t) { return bosYerler(this.w, t); }
  // bir binadan en çok kaç tane kurulabilir (bölgeler +1 verir)
  maxOf(t) {
    if (B[t].multi) return Infinity;
    let n = 1; for (const id of this.w.regions || []) n += REGIONS[id].bonus[t] || 0;
    for (const [c, k] of Object.entries(B[t].extra || {})) if (this.w.castle >= +c) n += k; // kale büyüdükçe ek bina hakkı
    return n;
  }
  // ---------- bölgeler ----------
  regionOpen(id) { return (this.w.regions || []).includes(id); }
  canOpenRegion(id) {
    const R = REGIONS[id];
    if (this.regionOpen(id)) return { ok: false, why: 'Açık' };
    if (R.castle > this.w.castle) return { ok: false, why: `${castleName(R.castle)} gerekli` };
    if (!this.canAfford(R.cost)) return { ok: false, why: 'Kaynak yetmiyor', cost: true };
    return { ok: true };
  }
  openRegion(id) {
    const c = this.canOpenRegion(id); if (!c.ok) return c;
    this.pay(REGIONS[id].cost, 'Bölge açma'); (this.w.regions ??= []).push(id); this.gainXp(40);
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
    const pick = [], tema = this.gunTema(now)?.gorev || []; // günün konusundan iki ya da üç görev
    for (const id of tema) { const i = pool.findIndex((d) => d.id === id); if (i >= 0 && pick.length < 3) pick.push(pool.splice(i, 1)[0]); }
    while (pick.length < 5 && pool.length) pick.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
    w.daily = { day, list: pick.map((d) => ({ id: d.id, need: d.need(w.castle), base: d.stat(w), claimed: false })) };
    return w.daily;
  }
  dailyTasks(now) {
    const D = this.ensureDaily(now), c = this.w.castle;
    // v143: ödül görevin zorluğuna göre: konserve + her görevin kendi eşyası
    const odul = (d) => ({ konserve: Math.round((90 + 70 * c) * (d.zor || 1) * odulKat(c)), ...(d.ek ? d.ek(c) : { odun: 40 + c * 40 }) });
    return D.list.map((q, i) => { const d = DAILY.find((x) => x.id === q.id), got = Math.max(0, d.stat(this.w) - q.base); return { i, t: d.t(q.need), need: q.need, got: Math.min(got, q.need), done: got >= q.need, claimed: q.claimed, reward: odul(d), git: d.git }; });
  }
  claimDaily(i, now) {
    const t = this.dailyTasks(now)[i]; if (!t || !t.done || t.claimed) return null;
    this.w.daily.list[i].claimed = true;
    this.give(t.reward); this.gainXp(this.xpPay(.01, 25));
    t.hepsi = this.w.daily.list.length >= 5 && this.w.daily.list.every((q) => q.claimed) ? this.give({ anahtar: 1, parca: 3, h60: this.w.castle >= 16 ? 2 : 1 }) : null; if (t.hepsi) t.damga = this.damgaVur(now); // beşi de bitince günün büyük ödülü
    this.w.weekly.pts = Math.min(WEEKLY.need, this.w.weekly.pts + WEEKLY.perTask);
    return t;
  }
  chestReward() { const c = this.w.castle; return { konserve: 700 * c, odun: 150 + 200 * c, tas: 60 + 160 * c, kristal: 10 + c, anahtar: 2, parca: 8 }; }
  openChest(now) {
    this.ensureDaily(now); const W = this.w.weekly;
    if (W.opened || W.pts < WEEKLY.need) return null;
    W.opened = true; const r = this.chestReward(), got = {};
    Object.assign(got, this.give(r));
    this.addItem('h5', 3); this.addItem('h60', 1);
    this.gainXp(50); return got;
  }
  dailyClaimable(now) { return this.dailyTasks(now).filter((t) => t.done && !t.claimed).length + (this.w.weekly.pts >= WEEKLY.need && !this.w.weekly.opened ? 1 : 0) + (this.damgaHazir() ? 1 : 0); }
  buildCost(t) {
    if (t === 'kule') return towerCost(this.list('kule').length);
    return B[t].lv[0].cost;
  }
  // inşa edilebilir mi? { ok, why }
  canBuild(t) {
    const d = B[t];
    if (d.castle > this.w.castle) return { ok: false, why: `${castleName(d.castle)} gerekli` };
    if (d.region && !this.regionOpen(d.region)) return { ok: false, why: `Önce ${REGIONS[d.region].ad} bölgesini aç` };
    if (d.needs && !this.done(d.needs).length) return { ok: false, why: `Önce ${B[d.needs].ad}` };
    if (t === 'kule' && this.list('kule').length >= this.maxKule) return { ok: false, why: 'Kale seviyesi kuleleri sınırlıyor' };
    if (t === 'kedievi' && this.list(t).length >= 4 && this.evFazla()) return { ok: false, why: `Boşta ${this.free} kedi var: yeni ev gerekmiyor` };
    if (this.list(t).length >= this.maxOf(t)) return { ok: false, why: this.maxOf(t) > 1 ? `En çok ${this.maxOf(t)} tane` : 'Zaten var' };
    if (!this.freeSlots(t).length) return { ok: false, why: this.w.konum && SLOTS[t].some((s) => s[2] <= this.w.castle) ? 'Yer kalmadı: bir binayı taşıyıp yer aç' : 'Boş yer yok, kaleyi büyüt' };
    if (this.building >= this.ustaSayi) return { ok: false, why: `Aynı anda ${this.ustaSayi} inşaat` };
    if (!this.canAfford(this.buildCost(t))) return { ok: false, why: 'Kaynak yetmiyor', cost: true };
    return { ok: true };
  }
  build(t, now, slotIndex) {
    const c = this.canBuild(t); if (!c.ok) return c;
    const slots = this.freeSlots(t);
    const s = slots.find((x) => x.i === slotIndex) || slots[0];
    this.pay(this.buildCost(t), 'İnşaat');
    const time = Math.round(this.saatDus(B[t].lv[0].time * this.bspeed * (1 - this.imece())));
    const b = { id: this.w.nextId++, t, slot: s.i, lv: 0, to: 1, until: now + time * 1000, start: now, w: 0, buf: 0 };
    { const [x0, z0] = yerXZ(this.w, t, s.i); if (x0 !== s.x || z0 !== s.z) (this.w.konum ??= {})[`${t}:${s.i}`] = ['kule', 'kedievi', 'yardimci'].includes(t) ? [s.x, s.z, this.w.castle >= 4 ? 1 : 0] : [s.x, s.z]; } // kendi yeri doluysa en yakın boş kareye kurulur
    if (B[t].farm) b.crop = null;
    this.w.bld.push(b);
    this.emit('build', { b });
    if (!time) this.finish(b, now);
    return { ok: true, b };
  }
  // binayı (x, z) karesine taşır; orada bina varsa yer değiştirirler. Seviye, işçi ve ürün aynı kalır
  tasi(b, x, z) { const r = tasiKontrol(this.w, b, x, z); if (!r.ok) return r; if (Object.keys(r.K).length) this.w.konum = r.K; else delete this.w.konum; return r; }
  canUpgrade(b) {
    const d = B[b.t];
    if (b.until) return { ok: false, why: 'İnşaat sürüyor' };
    if (b.lv >= this.maxLv(b.t)) return { ok: false, why: 'En yüksek seviye' };
    const L = LV.info(b.t, b.lv + 1);
    if ((L.castle || 1) > this.w.castle) return { ok: false, why: `${castleName(L.castle)} gerekli` };
    if (this.building >= this.ustaSayi) return { ok: false, why: `Aynı anda ${this.ustaSayi} inşaat` };
    if (!this.canAfford(L.cost)) return { ok: false, why: 'Kaynak yetmiyor', cost: true };
    return { ok: true, cost: L.cost, time: L.time };
  }
  upgrade(b, now) {
    const c = this.canUpgrade(b); if (!c.ok) return c;
    this.pay(c.cost, 'Yükseltme');
    b.to = b.lv + 1; b.start = now; b.until = now + Math.round(this.saatDus(c.time * this.bspeed * (1 - this.imece()))) * 1000;
    this.emit('build', { b });
    return { ok: true };
  }
  // ---------- v128: toplu yükseltme projeleri (kumbara usulü) ----------
  // Bir kategorideki bütün binalar tek seferde 1 seviye atlar. Önce proje kumbarasına zamanla kaynak yatırılır
  // (depo sınırı engel olmaz), kumbara dolunca hepsi birlikte inşaata girer. Kale (ana bina) hep elle yükseltilir.
  projeBinalar(cat) {
    const P = PROJELER[cat]; if (!P) return [];
    return this.w.bld.filter((b) => P.t(b.t) && b.lv >= 1 && !b.until && b.lv < this.maxLv(b.t) && (LV.info(b.t, b.lv + 1).castle || 1) <= this.w.castle);
  }
  projeTeklif(cat) {
    const L = this.projeBinalar(cat); if (!L.length) return null;
    const need = {}; let time = 0;
    for (const b of L) { const I = LV.info(b.t, b.lv + 1); for (const [k, v] of Object.entries(I.cost)) need[k] = (need[k] || 0) + v; time = Math.max(time, I.time); }
    for (const k in need) need[k] = Math.ceil(need[k] * PROJE_INDIRIM / 10) * 10;
    return { ids: L.map((b) => b.id), need, time: Math.round(time * 1.2) };
  }
  get projeler() { return (this.w.proje ??= {}); }
  projeBaslat(cat, now) {
    if (this.projeler[cat]) return { ok: false, why: 'Bu proje zaten sürüyor' };
    const T = this.projeTeklif(cat); if (!T) return { ok: false, why: 'Yükseltilecek bina yok' };
    this.projeler[cat] = { ids: T.ids, need: T.need, kasa: {}, time: T.time, start: now };
    return { ok: true };
  }
  projeYatir(cat, now) {
    const P = this.projeler[cat]; if (!P || P.until) return { ok: false, why: 'Proje yok' };
    let n = 0; const giden = {};
    for (const [k, v] of Object.entries(P.need)) { const eksik = v - (P.kasa[k] || 0), ver = Math.min(eksik, Math.floor(this.res[k] || 0)); if (ver > 0) { this.res[k] -= ver; this.yaz(k, ver, 'Proje kumbarası'); P.kasa[k] = (P.kasa[k] || 0) + ver; giden[k] = ver; n += ver; } }
    if (!n) return { ok: false, why: 'Depoda yatıracak kaynak yok' };
    if (Object.entries(P.need).every(([k, v]) => (P.kasa[k] || 0) >= v)) this.projeInsa(cat, now);
    return { ok: true, giden, doldu: !!P.until };
  }
  projeInsa(cat, now) {
    const P = this.projeler[cat]; P.until = now + Math.round(this.saatDus(P.time * this.bspeed * (1 - this.imece()))) * 1000;
    for (const id of P.ids) { const b = this.byId(id); if (!b || b.until || b.lv >= this.maxLv(b.t)) continue; b.to = b.lv + 1; b.start = now; b.until = P.until; b.proje = cat; this.emit('build', { b }); }
    this.emit('proje', { cat, basladi: true });
  }
  projeIptal(cat) {
    const P = this.projeler[cat]; if (!P || P.until) return { ok: false, why: 'İnşaat başladı, iptal edilemez' };
    for (const [k, v] of Object.entries(P.kasa)) this.add(k, v, true);
    delete this.projeler[cat]; return { ok: true };
  }
  projeTick(now) {
    for (const [cat, P] of Object.entries(this.projeler)) if (P.until && P.until <= now && !P.bitti) { P.bitti = 1; this.emit('insaatBitti', { proje: cat, n: P.ids.length }); }
  }
  finish(b, now) {
    b.lv = b.to; b.until = 0; delete b.bitti;
    // v129: yeni kurulan bina geride kalmasın: aynı gruptaki binaların orta seviyesinden başlar (kale izin verdiği kadar)
    if (b.to === 1 && !b.proje) { const g = projeGrubu(b.t), L = this.w.bld.filter((x) => x !== b && x.lv >= 1 && (x.t !== 'kule' || b.t === 'kule') && projeGrubu(x.t) === g).map((x) => x.lv).sort((p, q) => p - q);
      if (L.length >= 2 || (b.t === 'karakol' && L.length)) { let hedef = Math.min(this.maxLv(b.t), L[Math.floor((L.length - 1) / 2)]); while (hedef > 1 && (LV.info(b.t, hedef).castle || 1) > this.w.castle) hedef--; if (hedef > 1) { b.lv = hedef; this.emit('yakala', { b, lv: hedef }); } } }
    this.yeniBinaBitti?.(b); this.evPts('insaat', 25 * b.lv); this.w.stats.builds = (this.w.stats.builds || 0) + 1;
    this.gainXp(10 + b.lv * 8);
    if (B[b.t].worker && this.free > 0 && (b.w || 0) < this.slotsOf(b)) b.w = (b.w || 0) + 1;
    if (B[b.t].farm && !b.crop) this.plant(b, 'havuc', now);
    this.autoAssign();
    this.emit('done', { b, proje: b.proje });
  }
  // boştaki işçiler: önce her binaya 1, sonra üretim binalarına sırayla dağıtılır (her işçi üretimi hızlandırır)
  autoAssign() {
    const L = this.w.bld.filter((b) => B[b.t].worker && b.lv >= 1);
    for (const b of L) if (this.free > 0 && !(b.w > 0) && this.slotsOf(b) > 0) b.w = 1;
    const P = L.filter((b) => B[b.t].prod || B[b.t].farm || B[b.t].craft); let moved = 0, go = true;
    while (this.free > 0 && go) { go = false; for (const b of P) if (this.free > 0 && (b.w || 0) < this.slotsOf(b)) { b.w++; moved++; go = true; } }
    if (moved) for (const b of P) this.emit('workers', { b });
    return moved;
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
    const L = this.w.castle + 1, st = castleStep(L); if (!st) return null;
    const rows = Object.entries(st.req).map(([t, n]) => { const have = t === 'depo' ? this.depoLv : this.done(t).length; return { t, n, have, ok: have >= n, ad: B[t].ad, depo: t === 'depo' }; });
    for (const [t, n] of Object.entries(st.lvReq)) { const have = t === 'depo' ? this.depoLv : this.lvOf(t); rows.push({ t, n, have, ok: have >= n, ad: B[t].ad, lv: true }); }
    // Kale 5'ten sonra: kurulu bütün binalar en az (hedef kale - 3) seviyesinde olmalı (kendi sınırına kadar)
    if (L >= 5) {
      const hedef = Math.min(MAX_LV, L - 3), B1 = this.w.bld.filter((b) => b.lv >= 1 && this.maxLv(b.t) > 1);
      const bol = this.evFazla(), eksik = B1.filter((b) => b.lv < Math.min(hedef, this.maxLv(b.t)) && !(bol && b.t === 'kedievi')); // boşta çok kedi varsa ev yükseltmek şart değil
      rows.push({ t: 'hepsi', n: B1.length, have: B1.length - eksik.length, ok: !eksik.length, ad: `Bütün binalar en az sv. ${hedef}`, hepsi: true, hedef, eksik: eksik.sort((a, b) => a.lv - b.lv).map((b) => b.id) });
    }
    return { next: { ad: castleName(L), L, maxKule: maxKule(L) }, rows, cost: st.cost, time: st.time };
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
    this.pay(c.r.cost, 'Kale yükseltme');
    this.w.castleUp = { start: now, until: now + c.r.time * 1000, to: this.w.castle + 1 };
    this.emit('ageStart');
    return { ok: true };
  }

  // ---------- tarla ----------
  plant(b, crop, now) {
    if (b.lv < 1) return false;
    if ((B.tarla.crops[crop].castle || 1) > this.w.castle) return false;
    b.crop = { k: crop, at: now };
    this.emit('plant', { b });
    return true;
  }
  cropYield(b) { return Math.round(LV.yield(b.crop.k, b.lv) * (1 + this.tech('tarim'))); }
  // fazladan her işçi işi %30 hızlandırır (tarla, süthane, fırın)
  workMul(b) { return (1 + .3 * Math.max(0, LV.verim(b.w || 0) - 1)) * this.uretimCarpan(b); }
  cropTime(b) { return 1.3 * B.tarla.crops[b.crop.k].time / this.workMul(b) / this.tarlaHiz() / this.uuHiz(b.crop.k); }
  cropReady(b, now) { return b.crop && now >= b.crop.at + this.cropTime(b) * 1000; }
  cropProgress(b, now) { return b.crop ? Math.min(1, (now - b.crop.at) / (this.cropTime(b) * 1000)) : 0; }

  // ---------- süthane ----------
  craft(b, item, now) {
    const d = B[b.t]; const r = d.craft[item];
    b.q = b.q || [];
    if (b.q.length >= LV.queue(b.lv)) return { ok: false, why: 'Sıra dolu' };
    if (this.kilit(item)?.kale) return { ok: false, why: this.kilitYazi(item) };
    if (!this.canAfford(r.in)) return { ok: false, why: 'Malzeme yetmiyor', cost: true };
    if (Math.random() < this.yolE(b.t, 'bedava')) this.emit('bedava', { b, k: item }); else this.pay(r.in, `Üretim: ${RES[item].ad}`); if (r.in.balik) this.kilcikGir(r.in.balik * KILCIK.yemek); // ayıklanan balığın kılçığı
    const startAt = b.q.length ? b.q.at(-1).until : now;
    b.q.push({ k: item, until: Math.max(startAt, now) + CRAFT_K * r.time / (this.gunMu('mutfak', now) ? 1.25 : 1) / this.workMul(b) / this.uuHiz(item) * 1000 });
    return { ok: true };
  }

  // ---------- pazar ----------
  cartLoad() {
    const p = this.done('pazar')[0]; if (!p) return null;
    // v150: fazlası olan her üründen pay alınır; çok biriken ve değerli olanın payı büyük. Artan yer değerliden doldurulur
    const kap = this.arabaKap(p.lv), load = {}, L = GOODS.map((k) => ({ k, f: Math.floor((this.res[k] || 0) - this.keep(k)) })).filter((x) => x.f > 0).sort((a, b) => RES[b.k].fiyat - RES[a.k].fiyat);
    const top = L.reduce((a, x) => a + (x.w = Math.sqrt(x.f) * Math.sqrt(RES[x.k].fiyat)), 0); let room = kap, value = 0;
    for (const x of L) { const n = Math.min(x.f, room, Math.floor(kap * x.w / top)); if (n > 0) { load[x.k] = n; room -= n; } }
    for (const x of L) { const n = Math.min(room, x.f - (load[x.k] || 0)); if (n > 0) { load[x.k] = (load[x.k] || 0) + n; room -= n; } }
    for (const [k, n] of Object.entries(load)) value += n * RES[k].fiyat * this.yolSat(k) * (k === this.featured?.(Date.now()) ? 1.6 : 1);
    value = Math.round(value * (1 + this.tech('ticaret')));
    return { load, value, p };
  }
  // v150: otomatik yük ayarı: hangi tür ürünler kendiliğinden binsin, deponun ne kadarı dokunulmadan kalsın
  get araba() { const a = (this.w.araba ??= {}); a.kat ??= { ham: true, sut: true, firin: true, malzeme: false }; a.kal ??= .25; return a; }
  // ihtiyaç kadar ürün depoda kalsın: arabaya sadece fazlası biner
  keep(k) {
    const kat = katOfRes(k); if (kat === 'solen' || !this.araba.kat[kat]) return Infinity; // Kral Sofrası hep elle satılır
    const var1 = (...L) => L.some((t) => this.done(t).length), ordu = var1('kisla', 'okcu', 'topcu');
    const taban = { havuc: ordu ? 30 : 0, marul: ordu ? 30 : 0, balik: ordu || var1('revir') ? 30 : 0, sut: var1('suthane', 'firin') ? 20 : 0, peynir: var1('akademi') ? 30 : 0, yogurt: ordu ? 20 : 0 }[k] || 0;
    return Math.max(this.ihtiyac(k), taban, Math.ceil(this.capOf(k) * this.araba.kal));
  }
  // ---------- takas (AoE pazarı) ----------
  mkt(k, now) {
    const w = this.w; w.mkt ??= {}; w.mktAt ??= now;
    const min = (now - w.mktAt) / 60000;
    if (min >= .25) { for (const q in w.mkt) { w.mkt[q] = 1 + (w.mkt[q] - 1) * Math.pow(MKT.back, min); if (Math.abs(w.mkt[q] - 1) < .01) delete w.mkt[q]; } w.mktAt = now; }
    const m = w.mkt[k] || 1, base = (RES[k].fiyat || RES[k].deger) * this.gunFiyat(k, now);
    const fx = this.featured && k === this.featured(now) ? 1.6 : 1, sc = this.satisCarpan(k, now) / this.gunFiyat(k, now);
    const buy = Math.max(2, Math.round(base * MKT.lot * m * MKT.buyMul));
    // satış asla alışın %85'ini geçmez: al-sat döngüsüyle bedava konserve olmasın
    return { fx, sell: Math.max(1, Math.min(Math.round(buy * .85), Math.round(base * MKT.lot * m * fx * sc * (1 + this.tech('ticaret'))))), buy, m, gf: this.gunFiyat(k, now) };
  }
  trade(k, buy, now) {
    if (!this.done('pazar').length) return { ok: false, why: 'Önce Pazar kur' };
    if (!TRADE.includes(k)) return { ok: false, why: 'Satılmaz' }; if (buy && YALNIZ_SAT.includes(k)) return { ok: false, why: `${RES[k].ad} pazarda alınmaz` };
    const p = this.mkt(k, now), n = MKT.lot;
    if (buy) {
      if (this.res.konserve < p.buy) return { ok: false, why: 'Konserve yetmiyor', cost: true };
      if (this.res[k] + n > this.capOf(k)) return { ok: false, why: 'Depo dolu' };
      this.res.konserve -= p.buy; this.yaz('konserve', p.buy, 'Takasta aldın'); this.res[k] += n; (this.w.tAl ??= {})[k] = (this.w.tAl[k] || 0) + n; // takastan alınan: çarşıda kârla satılmaz
    } else {
      if (this.res[k] < n) return { ok: false, why: `${n} ${RES[k].ad.toLowerCase()} yok` };
      this.res[k] -= n; this.yaz(k, n, 'Takasta sattın'); this.res.konserve += p.sell;
    }
    this.w.mkt[k] = Math.max(MKT.min, Math.min(MKT.max, (this.w.mkt[k] || 1) * (buy ? 1 + MKT.step : 1 - MKT.step)));
    this.w.stats.trades = (this.w.stats.trades || 0) + 1;
    return { ok: true, n, price: buy ? p.buy : p.sell };
  }
  // çok parti al-sat: n adet (10'un katı). Her partide fiyat biraz kayar.
  // v152: parti parti fiyat; satış trade() gibi alışın %85'ini geçmez (yazan tutar = ele geçen tutar)
  partiFiyat(k, buy, now) {
    this.mkt(k, now); let m = this.w.mkt[k] || 1; const g = this.gunFiyat(k, now), base = (RES[k].fiyat || RES[k].deger) * g;
    const tc = buy ? 1 : (1 + this.tech('ticaret')) * (k === this.featured?.(now) ? 1.6 : 1) * this.satisCarpan(k, now) / g;
    return () => { const al = Math.max(2, Math.round(base * MKT.lot * m * MKT.buyMul)), f = buy ? al : Math.max(1, Math.min(Math.round(al * .85), Math.round(base * MKT.lot * m * tc))); m = Math.max(MKT.min, Math.min(MKT.max, m * (buy ? 1 + MKT.step : 1 - MKT.step))); return f; };
  }
  quote(k, buy, n, now) {
    const lots = Math.floor(n / MKT.lot); let tot = 0; if (lots > 0) { const f = this.partiFiyat(k, buy, now); for (let i = 0; i < lots; i++) tot += f(); }
    return { n: Math.max(0, lots) * MKT.lot, total: tot };
  }
  // alınabilecek / satılabilecek en çok adet. v152: tek geçiş (eskiden her adet için baştan toplanıyordu, büyük depoda ekranı kilitliyordu)
  tradeMax(k, buy, now, sinir = Infinity) {
    if (!buy) return Math.floor((this.res[k] || 0) / MKT.lot) * MKT.lot;
    if (YALNIZ_SAT.includes(k)) return 0;
    const lots = Math.floor(Math.min(sinir, Math.max(0, this.capOf(k) - (this.res[k] || 0))) / MKT.lot), f = this.partiFiyat(k, true, now);
    let n = 0, para = this.res.konserve; while (n < lots && (para -= f()) >= 0) n++;
    return n * MKT.lot;
  }
  tradeN(k, buy, n, now) {
    const lots = Math.floor(n / MKT.lot); if (lots < 1) return { ok: false, why: `En az ${MKT.lot} adet` };
    let done = 0, money = 0, last = null;
    for (let i = 0; i < lots; i++) { const r = this.trade(k, buy, now); if (!r.ok) { last = r; break; } done += r.n; money += r.price; }
    if (!done) return last || { ok: false, why: 'Olmadı' };
    return { ok: true, n: done, money, short: !!last };
  }
  arabaKap(lv) { return LV.mcap(lv) * (this.w.castle >= UCLU ? 3 : this.w.castle >= CIFTE ? 2 : 1); }
  // araba yükü: elle seçilen miktarlar (yoksa otomatik)
  cartLoadOf(sel) {
    const p = this.done('pazar')[0]; if (!p) return null;
    if (!sel) return this.cartLoad();
    let room = this.arabaKap(p.lv); const load = {}; let value = 0;
    for (const k of GOODS) {
      const n = Math.max(0, Math.min(room, Math.floor(sel[k] || 0), Math.floor(this.res[k] || 0))); if (!n) continue;
      load[k] = n; room -= n; value += n * RES[k].fiyat * this.yolSat(k) * (k === this.featured?.(Date.now()) ? 1.6 : 1);
    }
    return { load, value: Math.round(value * (1 + this.tech('ticaret'))), p };
  }
  sendCart(now, sel) {
    const c = sel ? this.cartLoadOf(sel) : this.cartLoad(); if (!c) return { ok: false, why: 'Pazar yok' };
    const p = c.p;
    if (p.cart) return { ok: false, why: 'Araba yolda' };
    if (!c.value) return { ok: false, why: 'Satacak ürün yok' };
    for (const [k, n] of Object.entries(c.load)) { this.res[k] -= n; this.yaz(k, n, 'At arabası'); }
    p.cart = { at: now, until: now + LV.trip(p.lv) * 1000, value: c.value, load: c.load };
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
    if (this.kuralMi('bilge')) n = Math.round(n * 1.3);
    this.sezonPuan?.(n * 400 / xpNeed(this.w.lvl)); this.w.xp += n;
    while (this.w.xp >= xpNeed(this.w.lvl)) {
      this.w.xp -= xpNeed(this.w.lvl); this.w.lvl++;
      const c = Math.max(1, this.w.castle), bonus = 10 + this.w.lvl * 2 + Math.round(20 * c * odulKat(c)), ek = seviyeEk(this.w.lvl); // v182: seviye ödülü kaleyle büyür, her 5 seviyede hızlandırma
      this.res.konserve += bonus; this.add('odun', 5 + this.w.lvl * 2, true); for (const [k, v] of Object.entries(ek)) this.addItem(k, v);
      this.emit('level', { lvl: this.w.lvl, bonus, ek });
    }
  }

  // ---------- zaman ----------
  // Ana saat: oyun açıkken her karede, açılışta bir kez (çevrimdışı) çağrılır
  tick(now, offline = false) {
    let from = this.w.last || now;
    if (now - from > OFFLINE_MAX) from = now - OFFLINE_MAX;
    if (now <= from) { this.w.last = Math.max(this.w.last, now); return; }
    this.onarTick(now); this.akvTick(now); this.garTick(now); const before = offline ? JSON.stringify(this.res) : null;
    const bagBefore = offline ? this.w.bld.map((b) => this.stock(b)) : null;
    const h = this.w.hamal, n0 = h?.n || 0;
    const kf = this.w.kalfa && Object.keys(this.w.kalfa).length; if (kf) this.kalfaTick(from, now - from < 60e3);
    if (kf && now - from >= 60e3) { // kalfa sen yokken de çalışır: beş dakikalık dilimler
      let t = from, hs = from; while (t < now) { const t2 = Math.min(now, t + 300e3); this.advance(t, t2); if (h && !h.bitti && t < h.until && t2 - hs >= 6e5) { hs = t2; this.hamalTopla(); } this.kalfaTick(t2, false); t = t2; }
    } else if (h && !h.bitti && h.until > from && now - from > 60e3) {
      // hamal çalışırken zamanı 10 dakikalık dilimlerle ilerlet: dolan binayı boşaltır
      let t = from; const end = Math.min(now, h.until);
      while (t < end) { const t2 = Math.min(end, t + 600e3); this.advance(t, t2); this.hamalTopla(); t = t2; }
      if (end < now) this.advance(end, now);
    } else this.advance(from, now);
    const hamalGot = (h?.n || 0) - n0;
    this.hamalBitir?.(now);
    this.dengeTick(now); this.yenilikTick(now); this.ekonomi2Tick(from, now);
    this.carsiTick(from, now, offline); this.eserTick(now);
    this.moraleTick?.(from, now);
    if (!this.w.manuelIsci && this.free > 0) this.autoAssign(); // boşta kedi kalmasın
    // binalarda yer bulamayan kediler ekiplerde çalışır (ekip.js)
    this.ekipTick(now - from); this.fetihTick(from, now, offline); this.gelenKahraman();
    this.w.last = now;
    if (offline && now - from > 60e3) {
      const prev = JSON.parse(before); const gained = {};
      for (const k in this.res) if (this.res[k] > prev[k]) gained[k] = Math.floor(this.res[k] - prev[k]);
      const stocked = this.w.bld.reduce((s, b, i) => s + Math.max(0, this.stock(b) - bagBefore[i]), 0);
      this.away = { ms: now - from, gained, stocked, hamal: hamalGot, hamalBitti: !!(h && h.bitti && h.until > from) };
    }
  }
  advance(from, now) {
    const dt = sec(now - from);
    // bitmiş inşaatlar (zamana göre sırayla)
    for (const b of [...this.w.bld].filter((b) => b.until && b.until <= now && !b.bitti)) { b.bitti = 1; if (!b.proje) this.emit('insaatBitti', { b }); }
    this.projeTick(now);
    this.advanceExtra(from, now);
    if (this.w.castleUp && this.w.castleUp.until <= now && !this.w.castleUp.bitti) { this.w.castleUp.bitti = 1; this.emit('insaatBitti', { kale: this.w.castleUp.to }); }
    for (const b of this.w.bld) {
      if (b.lv < 1) continue;
      const d = B[b.t];
      if (d.prod || d.farm || d.craft) this.ustaIlerle(b, dt);
      // üretim: işçi başına "every" saniyede 1 adet, bina deposuna (buf) birikir
      if (d.prod && b.w > 0) {
        const every = this.every(b);
        const once = b.buf || 0; b.buf = Math.min(this.bufCap(b), once + (dt * LV.verim(b.w)) / every); this.uuSay(d.prod.res, b.buf - once);
        if (b.t === 'balikci') this.kilcikGir(dt / 60 * this.kilcikHizi(b)); // v156: iskelenin deposu dolsa da kılçık gelir
      }
      // tarla: çiftçi varsa hasat + yeniden ekim kendiliğinden
      if (d.farm && b.crop) {
        const c = d.crops[b.crop.k];
        if (b.w > 0) {
          b.bag = b.bag || {};
          let guard = 0;
          while (this.cropReady(b, now) && guard++ < 500) {
            const y = Math.round(LV.yield(b.crop.k, b.lv) * (1 + this.tech('tarim'))); this.uuSay(b.crop.k, y);
            const room = this.bufCap(b) - this.stock(b);
            // ambar dolu: ekin olgun halde bekler ama arkada hasat BİRİKMEZ (yoksa her toplamada anında yeniden dolar)
            if (room <= 0) { b.crop.at = Math.max(b.crop.at, now - this.cropTime(b) * 1000); break; }
            b.bag[b.crop.k] = (b.bag[b.crop.k] || 0) + Math.min(y, room);
            b.crop.at += this.cropTime(b) * 1000;
          }
        }
      }
      // süthane
      if (d.craft && b.q && b.q.length) {
        b.bag = b.bag || {};
        while (b.q.length && b.q[0].until <= now && (b.w > 0)) {
          if (this.stock(b) >= this.bufCap(b)) break;
          const it = b.q.shift(); b.bag[it.k] = (b.bag[it.k] || 0) + (Math.random() < this.yolE(b.t, 'cift') ? 2 : 1); this.hedefSay('mutfak', 1);
          this.emit('crafted', { b, k: it.k }); this.uuSay(it.k, 1);
          if (Math.random() < this.kaliteSans(b, it.k)) { b.bag[it.k]++; this.w.stats.kalite = (this.w.stats.kalite || 0) + 1; this.emit('kalite', { b, k: it.k }); }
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
    const y = Math.round(LV.yield(b.crop.k, b.lv) * (1 + this.tech('tarim')));
    const k0 = b.crop.k, got = this.add(k0, y);
    if (got) { this.gainXp(Math.ceil(got / 2)); this.emit('collect', { b, k: b.crop.k, n: got }); this.plant(b, b.crop.k, now); }
    else this.emit('full', { k: b.crop.k });
    if (got && got < y) { b.bag ??= {}; b.bag[k0] = (b.bag[k0] || 0) + y - got; } // depoya sığmayan hasat tarlada bekler
    return got;
  }

  // ---------- Akademi araştırmaları ----------
  techLv(id) { return (this.w.tech || {})[id] || 0; }
  researchCost(id) {
    const l = this.techLv(id), r = (v) => Math.round(v / 5) * 5 || 5, y = l <= 24 ? l : 24 + (l - 24) * .6; // v182: 24. seviyeden sonra bedel üretimle birlikte büyür
    const c = { konserve: r(100 * Math.pow(1.35, y)), odun: r(60 * Math.pow(1.3, y)), tas: r(40 * Math.pow(1.3, y)) };
    if (l >= 1) { const i0 = Object.keys(RESEARCH).indexOf(id), [k, n] = this.malzeme(['peynir', 'yogurt', 'cay', 'ekmek', 'un', 'simit'], l - 1 + i0, 72 * this.buyume(l - 1, 1.3, 1.16)); c[k] = n; }
    if (l >= 3) c.demir = r(10 * Math.pow(1.3, y - 3));
    return { cost: c, time: Math.min(24 * 3600, Math.round(60 * Math.pow(1.35, l) * (id === 'kral' ? 1.2 : 1) * (1 - Math.min(.5, this.hero('pamuk') * 1.3)))) };
  }
  canResearch(id) {
    const a = this.lvOf('akademi'); if (!a) return { ok: false, why: 'Önce Akademi kur' };
    if (this.w.research) return { ok: false, why: 'Bir araştırma sürüyor' };
    const on = this.onKosul(id); if (on) return { ok: false, kilit: on, why: `Önce ${RESEARCH[on].ad} ${ON_LV}. seviye olmalı` };
    if (this.techLv(id) >= a * 2) return { ok: false, why: `Akademi seviye ${Math.ceil((this.techLv(id) + 1) / 2)} gerekli` };
    const c = this.researchCost(id); if (!this.canAfford(c.cost)) return { ok: false, why: 'Kaynak yetmiyor', cost: true };
    return { ok: true, ...c };
  }
  research(id, now) {
    const c = this.canResearch(id); if (!c.ok) return c;
    this.pay(c.cost, 'Araştırma'); this.w.research = { id, start: now, until: now + c.time * 1000 };
    return { ok: true };
  }
  // ---------- Ordu ----------
  get army() { const a = (this.w.army ??= {}); for (const k in UNITS) if (!Number.isFinite(a[k]) || a[k] < 0) a[k] = Math.max(0, +a[k] || 0); return a; }
  get wounded() { const a = (this.w.wounded ??= {}); for (const k in UNITS) if (!Number.isFinite(a[k]) || a[k] < 0) a[k] = Math.max(0, +a[k] || 0); return a; }
  armyCount(o = this.army) { return Object.values(o).reduce((a, b) => a + b, 0); }
  get armyCap() { return 10 + this.w.castle * 6 + ['kisla', 'okcu', 'topcu'].reduce((a, t) => a + this.lvOf(t) * 4, 0) + this.nufusAsker() + 5 * this.bolgeSay; }
  trainingCount() { let n = 0; for (const b of this.w.bld) for (const q of b.tq || []) n += q.n; return n; }
  unitHome(k) { return Object.keys(B).find((t) => B[t].army?.includes(k)); }
  unitLv(k) { return this.lvOf(this.unitHome(k)) || 1; }
  unitStats(k) {
    const U = UNITS[k], m = (1 + .12 * (this.unitLv(k) - 1)) * this.rankMul(k) * this.orduCarpan() * (1 + this.ejPayi()), h = 1 + this.heroFor(k) * (1 + this.yilPay('tac')), ev = this.unitHome(k), [rv, rc] = this.runToplam(ev);
    return { ...U, hp: Math.round(U.hp * m * h * (1 + this.yolE(ev, 'can')) * (1 + this.hero('minnos')) * (1 + this.tech('zirh')) * (1 + rc) * (1 + this.yilPay('kabuk'))), dmg: +(U.dmg * m * h * (1 + this.yolE(ev, 'vur')) * (1 + this.tech('saldiri')) * (1 + rv) * (1 + this.yilPay('aslan'))).toFixed(1) };
  }
  canTrain(b, k, n) {
    if (b.lv < 1) return { ok: false, why: 'Bina hazır değil' };
    if ((UNITS[k].castle || 1) > this.w.castle) return { ok: false, why: `Kale ${UNITS[k].castle}. seviyede açılır` };
    if (this.armyCount() + this.trainingCount() + this.fetihAsker() + n > this.armyCap) return { ok: false, why: `Ordu dolu (${this.armyCap})` };
    const U = UNITS[k], c = {}; for (const [r, v] of Object.entries(U.cost)) c[r] = Math.max(1, Math.round(v * n * (1 - this.yolE(b.t, 'ucuz'))));
    if (!this.canAfford(c)) return { ok: false, why: 'Kaynak yetmiyor', cost: true };
    return { ok: true, cost: c, time: U.time * n * (1 - Math.min(.7, this.tech('egitim') + (this.talimBonus?.() || 0) + this.yolE(b.t, 'egit'))) };
  }
  train(b, k, n, now) {
    const c = this.canTrain(b, k, n); if (!c.ok) return c;
    this.pay(c.cost, 'Asker eğitimi'); b.tq ??= [];
    const start = b.tq.length ? b.tq[b.tq.length - 1].until : now;
    b.tq.push({ k, n, until: Math.max(start, now) + c.time * 1000 });
    return { ok: true };
  }
  // v112: otomatik takviye. Hedef = ulaşılan en yüksek asker sayısı. Savaşta düşen asker
  // kendi binasında kaynak harcanarak kendiliğinden yeniden eğitilir; ordu hiç bitmez.
  disarida() { const o = {}, ek = (u) => { for (const [k, v] of Object.entries(u || {})) o[k] = (o[k] || 0) + v; }; const w = this.w; ek(w.march?.units); ek(w.huntMarch?.units); ek(w.kervan?.esc); ek(w.hamal?.escort); if (w.fetih) { ek(w.fetih.yol?.units); for (const x of Object.values(w.fetih.b)) ek(x.gar); } return o; }
  get hedef() { const h = (this.w.hedefOrdu ??= {}); return h; }
  hedefGuncelle() { const d = this.disarida(), h = this.hedef; for (const k in UNITS) { const v = (this.army[k] || 0) + (this.wounded[k] || 0) + (d[k] || 0); if (v > (h[k] || 0)) h[k] = v; } }
  eksikAsker(k) { const d = this.disarida(), b = this.w.bld.filter((x) => x.tq).reduce((s, x) => s + x.tq.filter((q) => q.k === k).reduce((a, q) => a + q.n, 0), 0); return Math.max(0, (this.hedef[k] || 0) - (this.army[k] || 0) - (this.wounded[k] || 0) - (d[k] || 0) - b); }
  takviye(now) {
    if (this.w.otoTakviye === false) return; this.hedefGuncelle();
    if ((this._tkT || 0) > now) return; this._tkT = now + 4000;
    for (const b of this.w.bld) {
      const L = B[b.t]?.army; if (!L || b.lv < 1 || (b.tq && b.tq.length >= 2)) continue;
      for (const k of L) { let n = Math.min(5, this.eksikAsker(k)); while (n > 0 && !this.canTrain(b, k, n).ok) n--; if (n > 0) { this.train(b, k, n, now); this.emit('takviye', { b, k, n }); break; } }
    }
  }
  get revirCap() { const l = this.lvOf('revir'); return l ? 20 + 15 * (l - 1) : 0; }
  // savaşta yaralanan asker: revir varsa yaralı olur, yoksa kaybolur
  hurtUnit(k) {
    if (this.army[k] > 0) this.army[k]--;
    if (this.armyCount(this.wounded) < this.revirCap) { this.wounded[k]++; return 'yarali'; }
    if (Math.random() < .5) { this.army[k]++; return 'kacti'; } // revir dolu: yarısı kaçıp kurtulur
    return 'kayip';
  }
  // ---------- Sefer (sonsuz kamplar) ----------
  get camps() { const C = (this.w.camps ??= {}); for (const k in CAMPS) C[k] ??= 1; return C; }
  campPower(id, lvl = this.camps[id]) { return Math.round(CAMPS[id].base * Math.pow(1.2, lvl - 1)); }
  unitPower(k, camp) { const s = this.unitStats(k); return (s.hp * .25 + s.dmg * 3 * (k === 'topcu' ? 1.6 : 1)) / 10 * (CAMPS[camp].w[k] || 1); }
  armyPower(units, camp) { return Math.round(Object.entries(units).reduce((a, [k, n]) => a + n * this.unitPower(k, camp), 0)); }
  campReward(id, lvl = this.camps[id]) {
    const g = kampKat(lvl), r = { konserve: Math.round(40 * g), odun: Math.round(30 * g), tas: Math.round(20 * g) };
    if (id === 'kurt') return { konserve: Math.round(200 * g), kristal: Math.round(3 * Math.sqrt(g)), kilcik: Math.round(12 * g), mucevher: 1 + Math.floor(lvl / 4) }; // Kurt İni: değerli ganimet
    if (lvl >= 3) r.demir = Math.round(4 * g); if (lvl >= 20) r.parca = 1 + Math.floor((lvl - 20) / 8); if (lvl >= 26 && lvl % 2 === 0) r.h5 = 1; // yüksek kampta mal yerine nadir ödül
    return r;
  }
  sendMarch(id, units, now) {
    if (this.w.march) return { ok: false, why: 'Ordu zaten seferde' };
    if (CAMPS[id].castle > this.w.castle) return { ok: false, why: `${castleName(CAMPS[id].castle)} gerekli` };
    const n = this.armyCount(units); if (!n) return { ok: false, why: 'Asker seç' };
    for (const [k, v] of Object.entries(units)) if (v > this.army[k]) return { ok: false, why: 'Yeterli asker yok' };
    for (const [k, v] of Object.entries(units)) this.army[k] -= v;
    const lvl = this.camps[id], t = 60 + 12 * lvl, ez = this.erzak(n), erzak = this.res.yogurt >= ez;
    if (erzak) { this.res.yogurt -= ez; this.yaz('yogurt', ez, 'Sefer erzakı'); }
    this.w.march = { id, lvl, units, at: now, until: now + t * 1000, erzak };
    return { ok: true, time: t };
  }
  erzak(n) { return Math.max(1, Math.ceil(n / 5)); }
  resolveMarch(m) {
    const ap = this.armyPower(m.units, m.id) * (m.erzak ? 1.2 : 1), cp = this.campPower(m.id, m.lvl);
    const roll = cp * (0.9 + Math.random() * .2), win = ap >= roll;
    const lossFrac = Math.max(.05, Math.min(.9, (cp / Math.max(1, ap)) * (win ? .35 : .7)));
    const back = {}, lost = {}, hurt = {};
    for (const [k, n] of Object.entries(m.units)) {
      const l = Math.round(n * lossFrac); back[k] = n - l; lost[k] = 0; hurt[k] = 0;
      this.army[k] += back[k];
      for (let i = 0; i < l; i++) { this.army[k]++; const r = this.hurtUnit(k); if (r === 'yarali') hurt[k]++; else lost[k]++; }
    }
    let got = null;
    if (win) {
      got = {}; const gg = 1 + this.hero('golge'); for (const [k, v] of Object.entries(this.campReward(m.id, m.lvl))) Object.assign(got, this.give({ [k]: k === 'parca' || k === 'h5' ? v : Math.round(v * gg) }));
      this.camps[m.id] = Math.max(this.camps[m.id], m.lvl + 1); this.gainXp(20 + m.lvl * 5);
      if (Math.random() < .2) this.haritaParca(1);
      this.w.stats.camps = (this.w.stats.camps || 0) + 1; this.runDus('sefer'); this.ejXpEkle(2); this.hedefSay('sefer', 1);
      if (Math.random() < .35) { this.addItem('h5', 1); m.card = 1; }
    }
    const rep = { id: m.id, lvl: m.lvl, win, ap, cp, back, hurt, lost, got, card: m.card || 0, at: m.until };
    (this.w.reports ??= []).unshift(rep); this.w.reports.length = Math.min(this.w.reports.length, 6);
    this.emit('march', { rep });
  }
  advanceExtra(from, now) {
    const w = this.w;
    if (w.research && w.research.until <= now) {
      (w.tech ??= {})[w.research.id] = (w.tech[w.research.id] || 0) + 1;
      this.emit('tech', { id: w.research.id, lv: w.tech[w.research.id] }); this.gainXp(15); w.research = null;
    }
    for (const b of w.bld) if (b.tq && b.tq.length) {
      while (b.tq.length && b.tq[0].until <= now) { const q = b.tq.shift(); this.army[q.k] += q.n; this.emit('trained', { b, k: q.k, n: q.n }); }
    }
    this.takviye(now);
    const rl = this.lvOf('revir');
    if (rl && this.armyCount(this.wounded)) {
      w.healAcc = (w.healAcc || 0) + (now - from) / 1000 / Math.max(1.5, 8 / rl) * (this.res.balik >= 1 ? 1 : .35) * (1 + 2 * this.hero('minnos') + (this.hamamSifa?.() || 0));
      while (w.healAcc >= 1 && this.armyCount(this.wounded)) { const k = Object.keys(this.wounded).find((q) => this.wounded[q] > 0); this.wounded[k]--; this.army[k]++; w.healAcc--; if (this.res.balik >= 1) { this.res.balik--; this.yaz('balik', 1, 'Revir'); } }
      if (!this.armyCount(this.wounded)) w.healAcc = 0;
    }
    if (w.march && w.march.until <= now) { const m = w.march; w.march = null; this.resolveMarch(m); }
    this.seriTick(now);
    this.caravanTick(now);
    this.huntTick(now); this.extraTick(now);
  }

  // ---------- Kahramanlar ----------
  heroLv(id) { return (this.w.heroes || {})[id] || 0; }
  hero(id) { return this.heroLv(id) * HEROES[id].per * (1 + GEAR_PER * this.gearSum(id)) * this.starMul(id) * this.teamMul(id) * (this.sofraAktif() ? 1.2 : 1); }
  // Kahraman takımı: 1 Vali (şehir) + 3 savaş kahramanı. Takımdakiler %150, yedekler %50 etkiyle çalışır.
  get team() {
    const T = (this.w.team ??= { vali: null, sav: [] }), own = (id) => this.heroLv(id) > 0, best = (L) => L.filter(own).sort((a, b) => this.heroLv(b) - this.heroLv(a));
    if (T.vali && !own(T.vali)) T.vali = null;
    T.sav = T.sav.filter((id) => own(id) && !CITY_HEROES.includes(id));
    if (!T.vali) T.vali = best(CITY_HEROES)[0] || null;
    if (T.sav.length < 3) for (const id of best(Object.keys(HEROES).filter((h) => !CITY_HEROES.includes(h)))) if (T.sav.length < 3 && !T.sav.includes(id)) T.sav.push(id);
    return T;
  }
  inTeam(id) { const T = this.team; return T.vali === id || T.sav.includes(id); }
  teamMul(id) { return this.inTeam(id) ? 1.5 : .5; }
  setTeam(id) {
    if (!this.heroLv(id)) return { ok: false, why: 'Önce kahramanı aç' };
    const T = this.team; if (this.inTeam(id)) return { ok: false, why: 'Zaten takımda' };
    if (CITY_HEROES.includes(id)) { T.vali = id; return { ok: true, vali: true }; }
    if (T.sav.length >= 3) T.sav.splice(T.sav.reduce((m, h, i, a) => (this.heroLv(h) < this.heroLv(a[m]) ? i : m), 0), 1);
    T.sav.push(id); return { ok: true };
  }
  // v156: kahraman gücünün TEK hesabı (kart, kahraman sayfası, sıralama). Oyundaki gerçek etkiyle aynı çarpanlar: seviye × yıldız × ekipman × efsane
  kahParca(id) { const lv = this.heroLv(id), yil = 1 + STAR_PER * Math.max(0, this.star(id) - 1), ek = 1 + GEAR_PER * this.gearSum(id), efs = this.efsMul(id); return { lv: lv * 25, yil, ek, efs, top: Math.round(lv * 25 * yil * ek * efs) }; }
  kahGuc(id) { return this.heroLv(id) ? this.kahParca(id).top : 0; }
  get kahToplam() { return Object.keys(HEROES).reduce((a, id) => a + this.kahGuc(id), 0); }
  heroFor(k) { let b = 0; for (const [id, H] of Object.entries(HEROES)) if (H.units?.includes(k)) b += this.hero(id); return b; }
  get heroCap() { return this.lvOf('salon') * 5; }
  heroCost(id) {
    const l = this.heroLv(id), H = HEROES[id];
    if (!l) return H.cost || {};
    const r = (v) => Math.round(v / 5) * 5 || 5, [mk, mn] = this.malzeme(KAH_MALZ[id] || [H.up, 'et', 'ekmek'], l, 120 * this.buyume(l, 1.28, 1.14));
    return { konserve: r(300 * this.buyume(l, 1.35, 1.2)), [mk]: mn, ...(l >= 2 ? { kilcik: r(KILCIK.kahraman(l)) } : {}) };
  }
  canHero(id) {
    if (!this.lvOf('salon')) return { ok: false, why: 'Önce Kahramanlar Salonu kur' };
    if (!this.heroLv(id) && HEROES[id].shardOnly) return { ok: false, why: `Kahraman Sandığı'ndan ${STAR_NEED_1} parça topla` };
    if (this.heroLv(id) >= this.heroCap) return { ok: false, why: `Salon seviye ${Math.floor(this.heroLv(id) / 5) + 1} gerekli` };
    const c = this.heroCost(id); if (!this.canAfford(c)) return { ok: false, why: 'Kaynak yetmiyor', cost: true };
    return { ok: true, cost: c };
  }
  upHero(id) {
    const c = this.canHero(id); if (!c.ok) return c;
    this.pay(c.cost, 'Kahraman'); (this.w.heroes ??= {})[id] = this.heroLv(id) + 1; this.gainXp(10 + this.heroLv(id) * 2);
    return { ok: true, lv: this.heroLv(id) };
  }
  // ---------- Ziyaretçiler: gelir uzmanı (vergi) ve polisler (işçi yorgunluğu) ----------
  get boosted() { return (this.w.boost || 0) > (this.w.last || 0); }
  taxAmount() { return Math.round(Math.min(400 * this.w.castle, Math.max(10, Math.round(this.res.konserve * .06))) * (this.cayIkram?.() ? .9 : 1)); }
  payTax(now) { const n = Math.min(this.res.konserve, this.taxAmount()); if (this.cayIkram?.()) { this.res.cay -= 3; this.yaz('cay', 3, 'Vergi memuruna ikram'); } this.res.konserve -= n; this.yaz('konserve', n, 'Vergi'); this.w.boost = now + 10 * 60 * 1000; this.w.stats.tax = (this.w.stats.tax || 0) + n; this.gainXp(10); return n; }
  fineAmount() { return Math.min(300 * this.w.castle, Math.max(10, Math.round(this.res.konserve * .04))); }
  payFine() { const n = Math.min(this.res.konserve, this.fineAmount()); this.res.konserve -= n; this.yaz('konserve', n, 'Ceza'); this.w.stats.fines = (this.w.stats.fines || 0) + n; return n; }
  // ---------- Karakter aksesuarları ----------
  // cid: 'kral' ya da kahraman id; slot: kilic/pelerin/tac/muhur ya da silah/zirh/kask/tilsim
  gearLv(cid, slot) { return ((this.w.gear || {})[cid] || {})[slot] || 0; }
  gearSum(cid) { const g = (this.w.gear || {})[cid] || {}; return Object.values(g).reduce((a, b) => a + b, 0); }
  // kralın aksesuar etkisi: oran (ya da taç için adet)
  kingGear(slot) { return this.gearLv('kral', slot) * KING_GEAR[slot].per + (slot === 'kilic' ? this.kilicEn() * KILIC_PAY : 0); }
  gearCap(cid) { return cid === 'kral' ? Math.max(3, this.w.castle * 3) : this.heroLv(cid) * 2; }
  gearCost(cid, slot) {
    const n = this.gearLv(cid, slot), base = (cid === 'kral' ? KING_GEAR : HERO_GEAR)[slot].cost, g = this.buyume(n, 1.27, 1.13);
    const [k, v] = this.malzeme(ESYA_MALZ[slot], n, 55 * g);
    return { konserve: Math.round(base.konserve * this.buyume(n, 1.3, 1.16) / 5) * 5, [k]: v };
  }
  canGear(cid, slot) {
    if (cid !== 'kral' && !this.heroLv(cid)) return { ok: false, why: 'Önce kahramanı Salon\'a kat' };
    if (this.gearLv(cid, slot) >= this.gearCap(cid)) return { ok: false, why: cid === 'kral' ? 'Kaleyi büyüt' : 'Kahramanın seviyesini yükselt' };
    const c = this.gearCost(cid, slot); if (!this.canAfford(c)) return { ok: false, why: 'Kaynak yetmiyor', cost: true };
    return { ok: true, cost: c };
  }
  upGear(cid, slot) {
    const c = this.canGear(cid, slot); if (!c.ok) return c;
    this.pay(c.cost, 'Aksesuar'); const g = ((this.w.gear ??= {})[cid] ??= {}); g[slot] = (g[slot] || 0) + 1; this.gainXp(4 + g[slot]);
    return { ok: true, lv: g[slot] };
  }
  tier(n) { let t = TIERS[0]; for (const x of TIERS) if (n >= x.from) t = x; return t; }
  // ---------- Kapı tuzakları ----------
  trapLv(id) { return (this.w.traps || {})[id] || 0; }
  trapCost(id) { const c = {}, l = this.trapLv(id); for (const [k, v] of Object.entries(TRAPS[id].base)) if (k !== 'demir' || this.w.castle >= B.demir.castle) c[k] = Math.round(v * Math.pow(1.45, l) / 5) * 5; return c; }
  canTrap(id) {
    if (this.w.castle < 2) return { ok: false, why: 'Tahta Kale gerekli' };
    if (this.trapLv(id) >= this.w.castle + 1) return { ok: false, why: 'Kale seviyesini yükselt' };
    const c = this.trapCost(id); if (!this.canAfford(c)) return { ok: false, why: 'Kaynak yetmiyor', cost: true };
    return { ok: true, cost: c };
  }
  upTrap(id) { const c = this.canTrap(id); if (!c.ok) return c; this.pay(c.cost, 'Tuzak'); (this.w.traps ??= {})[id] = this.trapLv(id) + 1; this.gainXp(8); return { ok: true }; }
  trapPower() {
    const k = this.trapLv('kazik'), y = this.trapLv('yag'), h = 1 + this.hero('demirpati') + this.hero('cark');
    return { slow: k ? Math.min(.55, .15 + .04 * k) : 0, dps: k ? (2 + 1.5 * k) * h : 0, oil: y ? Math.round((14 + 9 * y) * h) : 0, oilCd: Math.max(4, 9 - .35 * y) };
  }
  // ---------- Hızlandırma kartları ----------
  item(k) { return (this.w.items || {})[k] || 0; }
  addItem(k, n) { (this.w.items ??= {})[k] = this.item(k) + n; }
  // v182: işi bitirmeye yetecek en az kart: önce 1 saatlikler, kalanı 5 dakikalıklar
  hizKalan(what, id, now) { if (what === 'research') return Math.max(0, (this.w.research?.until || 0) - now); const b = this.byId(+id); return Math.max(0, (what === 'train' ? Math.max(0, ...(b?.tq || []).map((q) => q.until)) : b?.until || 0) - now); }
  hizPlan(what, id, now) {
    const ms = this.hizKalan(what, id, now); if (ms <= 0) return null; let a = Math.min(this.item('h60'), Math.floor(ms / 36e5)), kal = ms - a * 36e5, c = Math.ceil(kal / 3e5); if ((c > this.item('h5') || c > 6) && a < this.item('h60')) { a++; c = 0; } return c > this.item('h5') ? null : { h60: a, h5: c };
  }
  hizBitir(what, id, now) { const P = this.hizPlan(what, id, now); if (!P) return { ok: false, why: 'Kartların yetmiyor' }; for (const k of ['h60', 'h5']) for (let i = 0; i < P[k]; i++) this.speedUp(k, what, id, now); return { ok: true, P }; }
  xpPay(oran, enAz) { return Math.max(enAz, Math.round(xpNeed(this.w.lvl || 1) * oran)); } // tecrübe ödülü seviyeyle büyür
  // what: 'bld' (inşaat/yükseltme), 'research', 'train'
  speedUp(k, what, id, now) {
    if (this.item(k) < 1) return { ok: false, why: 'Kart yok' };
    const ms = SPEEDUP[k].sec * 1000;
    if (what === 'bld') { const b = this.byId(+id); if (!b?.until) return { ok: false, why: 'Bekleyen iş yok' }; b.until = Math.max(now, b.until - ms); }
    else if (what === 'research') { if (!this.w.research) return { ok: false, why: 'Araştırma yok' }; this.w.research.until = Math.max(now, this.w.research.until - ms); }
    else if (what === 'train') { const b = this.byId(+id); if (!b?.tq?.length) return { ok: false, why: 'Eğitim yok' }; for (const q of b.tq) q.until = Math.max(now, q.until - ms); }
    this.w.items[k]--; return { ok: true };
  }
  // ---------- Gezgin tüccar ----------
  caravanTick(now) {
    const w = this.w;
    if (!this.done('pazar').length) return;
    if (w.caravan && w.caravan.until <= now) { w.caravan = null; w.caravanNext = now + (CARAVAN.every[0] + Math.random() * (CARAVAN.every[1] - CARAVAN.every[0])) * 1000; }
    if (!w.caravan) {
      w.caravanNext ??= now + 300 * 1000;
      if (now >= w.caravanNext && now - w.caravanNext < CARAVAN.stay * 1000) { w.caravan = { until: w.caravanNext + CARAVAN.stay * 1000, offers: this.caravanOffers() }; this.emit('caravan'); }
      else if (now >= w.caravanNext) w.caravanNext = now + (CARAVAN.every[0] + Math.random() * (CARAVAN.every[1] - CARAVAN.every[0])) * 1000;
    }
  }
  caravanOffers() {
    const c = Math.max(1, this.w.castle), R = (v) => Math.max(1, Math.round(v));
    const pool = [
      { give: { peynir: R(8 * c) }, get: { demir: R(6 * c) } },
      { give: { odun: R(120 * c) }, get: { h5: 2 } },
      { give: { konserve: R(250 * c) }, get: { h60: 1 } },
      { give: { balik: R(30 * c) }, get: { tas: R(90 * c) } },
      { give: { tas: R(150 * c) }, get: { peynir: R(10 * c) } },
      { give: { yogurt: R(15 * c) }, get: { demir: R(7 * c) } },
      { give: { konserve: R(150 * c) }, get: { demir: R(12 * c) } },
      { give: { havuc: R(40 * c) }, get: { konserve: R(160 * c) } },
      { give: { demir: R(5 * c) }, get: { odun: R(200 * c), tas: R(120 * c) } },
    ];
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    return pool.slice(0, 3).map((o) => ({ ...o, done: false }));
  }
  caravanTrade(i) {
    const C = this.w.caravan, o = C?.offers[i]; if (!o || o.done) return { ok: false, why: 'Teklif yok' };
    if (!this.canAfford(o.give)) return { ok: false, why: 'Kaynak yetmiyor' };
    this.pay(o.give, 'Gezgin tüccar');
    for (const [k, v] of Object.entries(o.get)) { if (SPEEDUP[k]) this.addItem(k, v); else this.add(k, v, true); }
    o.done = true; this.w.stats.trades = (this.w.stats.trades || 0) + 1; return { ok: true };
  }
  // ---------- Zindan ----------
  get prisonCap() { return this.lvOf('zindan'); }
  capture(kind) {
    if (!this.done('zindan').length || !['kaptan', 'kralbuldok', 'kurtkral'].includes(kind)) return false;
    const P = (this.w.prison ??= []); if (P.length >= this.prisonCap) return false;
    P.push({ kind }); this.w.stats.esir = (this.w.stats.esir || 0) + 1; this.emit('capture', { kind }); return true;
  }
  // v188: fidye krallıkla büyür, yanında hızlandırma ve parça da verir
  ransom(kind) {
    const c = this.w.castle, k = odulKat(c), kon = (a, b) => Math.round((a + b * c) * k * 2 / 10) * 10;
    return { kaptan: { konserve: kon(150, 60), demir: 10 + 3 * c, h60: 1, parca: 4 }, kralbuldok: { konserve: kon(600, 200), demir: 40 + 8 * c, h60: 2, parca: 8 }, kurtkral: { konserve: kon(1500, 400), h60: 4, parca: 15, anahtar: 2 } }[kind];
  }
  recruits(kind) { const m = 1 + Math.floor(this.w.castle / 15), r = { kaptan: { kilicli: 6 }, kralbuldok: { kalkanli: 12, kilicli: 6 }, kurtkral: { kalkanli: 25, topcu: 6 } }[kind]; return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v * m])); }
  prisoner(i, how) {
    const P = this.w.prison || [], p = P[i]; if (!p) return { ok: false }; const fidye = how === 'fidye', al = fidye ? this.ransom(p.kind) : this.recruits(p.kind);
    if (fidye) { const es = {}; for (const [k, v] of Object.entries(al)) if (RES[k]) this.add(k, v, true); else es[k] = v; this.give(es); }
    else for (const [k, v] of Object.entries(al)) this.army[k] = (this.army[k] || 0) + v;
    P.splice(i, 1); this.gainXp(15); return { ok: true, kind: p.kind, how, al };
  }

  // ---------- saldırılar ----------
  raidPlan() {
    const n = this.w.raid.n, c = this.w.castle;
    return { n, size: RAID.size(n, c), sides: RAID.sides(n, c), boss: RAID.boss(n) };
  }
  // akıllı zorluk: 1 = normal. Kolay kazandıkça artar (düşman canı ve sayısı), kapı kırılınca düşer
  get zor() { return this.w.raid.zor ?? 1; }
  zorAfter(hpR, breached, bonus) {
    const Z = RAID.zor; let z = this.zor;
    this.w.raid.kirildi = !!breached;
    if (breached) z *= Z.down; else if (hpR > .9) z *= this.w.castle >= 6 ? Z.upBig : Z.up; else if (hpR > .6) z *= 1.05; else if (hpR < .35) z *= .96;
    if (bonus && !breached) z *= 1.02;
    this.w.raid.zor = Math.round(Math.max(Z.min, Math.min(Z.max, z)) * 1000) / 1000;
    return this.w.raid.zor;
  }
  // ek dalgayı da yenince: parça, anahtar, hızlandırma
  bonusLoot() {
    const c = this.w.castle, z = this.zor, r = { konserve: Math.round(80 * c * z), parca: 2 + Math.floor(z * 2) };
    if (Math.random() < .5) r.anahtar = 1; if (Math.random() < .35) r.h60 = 1;
    this.give(r); return r;
  }
  raidDone(now, won) {
    const n = this.w.raid.n;
    let huzur = false;
    if (won) { this.w.raid.seri = (this.w.raid.seri || 0) + 1; if (this.w.raid.seri >= 3) { this.w.raid.seri = 0; huzur = true; } }
    this.w.raid.huzur = huzur ? now : 0;
    const gece = !!this.w.raid.gece; this.w.raid.gece = false;
    if (won && gece) { this.w.stats.gece = (this.w.stats.gece || 0) + 1; this.res.konserve += Math.round(RAID.reward(n, this.w.castle) * .5); }
    if (won && Math.random() < (gece ? .25 : .08)) this.haritaParca(1);
    if (won) { const r = Math.round(RAID.reward(n, this.w.castle) * (.6 + .4 * this.zor)); this.res.konserve += r; this.gainXp(20 + Math.min(n, 40) * 3); this.w.stats.raids++; this.runDus('raid'); this.ejXpEkle(6); this.hedefSay('savas', 1); }
    this.w.raid.n++;
    // ordu yaralıysa ya da azaldıysa düşman toparlanmana fırsat verir (en çok 2 katı süre)
    const cap = Math.max(1, this.armyCap), yara = this.armyCount(this.wounded) / cap, az = this.armyCount() < cap * .3 && (this.done('kisla').length) ? .5 : 0;
    this.w.raid.rest = Math.min(1, yara + az);
    this.w.raid.next = now + (localStorage.getItem('pk_sik') === 'az' ? 1.6 : 1) * RAID.interval[Math.min(this.w.castle, 4)] * 1000 * (1 + this.w.raid.rest) * (huzur ? 2 : 1);
    return won ? Math.round(RAID.reward(n, this.w.castle) * (.6 + .4 * this.zor)) : 0;
  }
  // v156: kapı kırılınca hırsızlar daha çok taşır; çalınan 'ganimet'e yazılır, sıradaki saldırı püskürtülünce yarısı geri gelir
  ganimetYaz(o) { const G = (this.w.raid.ganimet ??= {}); for (const [k, n] of Object.entries(o)) if (n > 0) G[k] = (G[k] || 0) + n; }
  ganimetAl() { const G = this.w.raid.ganimet; if (!G) return null; delete this.w.raid.ganimet; const o = {}; for (const [k, n] of Object.entries(G)) { const a = Math.ceil(n / 2); if (RES[k] && a > 0) { this.add(k, a, true); o[k] = a; } } return Object.keys(o).length ? o : null; }
  steal(frac = .05, kat = 1) {
    // v143: hırsız en değerli yığına gider ama bir seferde az taşır; kasadaki pay ve Kral Sofrası çalınmaz
    const ihm = this.ihmal(), free = (k) => Math.max(0, (this.res[k] || 0) - this.safe(k)), dg = (k) => RES[k].fiyat || RES[k].deger || 1;
    const k = calinacak(['odun', 'tas', 'demir', ...GOODS].filter((q) => q !== 'sofra' && q !== 'mucevher' && q !== 'cini' && free(q) >= 1), this._sonCal); if (!k) return null; this._sonCal = k;
    const ust = Math.max(1, Math.round((1 - this.bekciCal()) * kat * (1 + 2 * ihm) * this.hirsizYuk() / dg(k)));
    const got = Math.floor(Math.min(Math.max(dg(k) >= 20 ? 1 : 3, Math.ceil(free(k) * frac * (1 + ihm) * (1 - this.bekciCal()) * (1 - .02 * this.ocakLv('bekci')))), free(k), ust)); if (got < 1) return null; this.res[k] -= got; this.yaz(k, got, 'Hırsız çaldı');
    return { k, n: got, deger: got * dg(k) };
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
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(Extras));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(Yenilik));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(Ekonomi2));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(Carsi));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(Sezon));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(Binalar2));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(Denge));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(Islev));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(Arastirma));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(SefEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(GucEco));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(Birlik));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(EfsaneEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(EserEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(TurEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(HaftaEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(NisanEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(DiyarEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(EkipEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(KesifEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(YolEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(FetihEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(HedefEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(KaleHasarEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(OcakEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(KarakolEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(TuristEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(TatilEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(GucYoluEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(EksikEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(KalfaEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(AkvEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(KilicEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(Gar));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(YilEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(EfsaneYoluEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(KartEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(ZindanEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(KaziEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(MinikEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(AdaEko));
Object.defineProperties(Economy.prototype, Object.getOwnPropertyDescriptors(HaftalikEko));
