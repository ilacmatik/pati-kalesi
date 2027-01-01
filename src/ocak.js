// v169: ekonomi dengesi. Kraliyet Ocağı (ham maddeyi kraliyet altınına çevirir), kraliyet güçleri, sur kademeleri,
// kaleyle birlikte sertleşen düşman ve ihmal edilen kaleden artan hırsızlık. Economy'ye karışır.
import { castleStep } from './levels.js?v=193';
import { UNITS, MAX_CASTLE, RES } from './data.js?v=193';
export const OCAK_KALE = 8;
const gunu = (now) => Math.floor((now + 3 * 3600e3) / 864e5), yuv = (n) => { const b = 10 ** Math.max(1, Math.floor(Math.log10(Math.max(10, n))) - 1); return Math.ceil(n / b) * b; };
// eritilen malzeme: [kale bedelinin hangi kalemine bakılır, oranı]
export const ERIT = { odun: ['odun', .1], tas: ['tas', .1], demir: ['odun', .05], konserve: ['konserve', .2] };
export const OCAK_GUC = {
  pence: { ad: 'Keskin pençe', img: 'pence', son: 30, yazi: (l) => `Asker hasarı +%${l * 2}` },
  kurk: { ad: 'Kalın kürk', img: 'kurk', son: 30, yazi: (l) => `Asker canı +%${l * 2}` },
  usta: { ad: 'Usta eller', img: 'usta', son: 30, yazi: (l) => `İnşaat süresi %${l} kısa` },
  bekci: { ad: 'Sağlam kilit', img: 'kilit', son: 20, yazi: (l) => `Hırsız %${l * 2} az taşır` },
};
// kamp ödülü: 22. seviyeye kadar eskisi gibi %20, sonra %13 büyür. Kale maliyetleri de kamp başına bu hızla artar.
export const kampKat = (lvl) => Math.pow(1.2, Math.min(lvl, 22) - 1) * Math.pow(1.13, Math.max(0, lvl - 22));
// ölçü: 11. kalede dengeli çıkan savaşın ordusu ve kapısı
const ORDU0 = 1766, KAPI0 = 4300, SERT0 = 1.27, ASKER0 = 3.2, // askere vuruş: eskiden 9. kaleden sonra kimse yaralanmıyordu
  UST = .85;

export const OcakEko = {
  get ocak() { const O = (this.w.ocak ??= { g: 0, n: 0, al: 0, l: {} }); O.l ??= {}; return O; },
  ocakAcik() { return this.w.castle >= OCAK_KALE; },
  ocakLv(id) { return this.w.ocak?.l?.[id] || 0; },
  kaleBedel() { const c = Math.min(MAX_CASTLE, this.w.castle + 1); if (this._kbC !== c) { this._kbC = c; this._kb = castleStep(c)?.cost || { konserve: 1000, odun: 500, tas: 400 }; } return this._kb; },
  // depo ile kervan ambarının toplamı; harcarken önce depodan alınır
  varTop(k) { return Math.floor((this.res[k] || 0) + (this.w.emanet?.[k] || 0)); },
  yeterTop(c) { return Object.entries(c).every(([k, v]) => this.varTop(k) >= v); },
  odeTop(c, neden) { for (const [k, v] of Object.entries(c)) { const d = Math.min(v, this.res[k] || 0); this.res[k] = (this.res[k] || 0) - d; if (v > d && this.w.emanet) { this.w.emanet[k] -= v - d; if (!(this.w.emanet[k] > 0)) delete this.w.emanet[k]; } this.yaz(k, v, neden); } this.emanetTick(); },
  // ---- eritme (v180): her malzeme tek başına erir. Her birinin günlük sayacı ayrıdır: ucuz başlar, her eritmede %30 pahalanır ----
  ocakSay(k, now = Date.now()) { const O = this.ocak; return O.g === gunu(now) ? O.s?.[k] || 0 : 0; },
  ocakBedel(k, now = Date.now()) { const E = ERIT[k]; return E ? yuv(this.kaleBedel()[E[0]] * E[1] * Math.pow(1.3, this.ocakSay(k, now))) : Infinity; },
  ocakVerim(k, now = Date.now()) { return Math.min(6, 1 + Math.floor(this.ocakSay(k, now) / 3)); },
  ocakErit(k, now = Date.now()) {
    if (!ERIT[k]) return { ok: false }; if (!this.ocakAcik()) return { ok: false, why: `${OCAK_KALE}. kalede açılır` }; const c = { [k]: this.ocakBedel(k, now) }, n = this.ocakVerim(k, now), O = this.ocak; if (!this.yeterTop(c)) return { ok: false, why: `${RES[k].ad} yetmiyor` };
    this.odeTop(c, 'Kraliyet Ocağı'); if (O.g !== gunu(now) || !O.s) O.s = {}; O.g = gunu(now); O.s[k] = (O.s[k] || 0) + 1; O.al += n; this.gainXp(5); return { ok: true, n };
  },
  // ---- güçler ----
  gucBedel(id) { return 4 + 2 * this.ocakLv(id); },
  gucAl(id) { const G = OCAK_GUC[id], O = this.ocak; if (!G || !this.ocakAcik()) return { ok: false }; if (this.ocakLv(id) >= G.son) return { ok: false, why: 'En yüksek seviye' }; const b = this.gucBedel(id); if (O.al < b) return { ok: false, why: `${b} kraliyet altını gerekli` }; O.al -= b; O.l[id] = this.ocakLv(id) + 1; return { ok: true, lv: O.l[id] }; },
  ocakTech(id) { return id === 'saldiri' ? this.ocakLv('pence') * .02 + this.silahK * .005 : id === 'zirh' ? this.ocakLv('kurk') * .02 : 0; },
  // ---- sur kademeleri: usta istemez, hemen biter ----
  get surK() { return this.w.surK || 0; },
  surSon() { return 5 * this.w.castle; },
  surBedel(k = this.surK) { const K = this.kaleBedel(), m = .06 * Math.pow(1.03, k); return { odun: yuv(K.odun * m), tas: yuv(K.tas * m) }; },
  surOr(cok) { // cok: eldekiyle çıkılabilecek en çok kademe
    const T = { odun: 0, tas: 0 }; let n = 0, k = this.surK; while (k < this.surSon() && n < (cok ? 50 : 1)) { const b = this.surBedel(k); if (cok && (T.odun + b.odun > this.varTop('odun') || T.tas + b.tas > this.varTop('tas'))) break; T.odun += b.odun; T.tas += b.tas; n++; k++; } return { n, c: T };
  },
  surYap(cok) { if (!this.ocakAcik()) return { ok: false, why: `${OCAK_KALE}. kalede açılır` }; if (this.surK >= this.surSon()) return { ok: false, why: 'Kaleyi büyütünce yeni kademe açılır' }; const { n, c } = this.surOr(cok); if (!n || !this.yeterTop(c)) return { ok: false, why: 'Odun ya da taş yetmiyor' }; this.odeTop(c, 'Sur kademesi'); this.w.surK = this.surK + n; this.gainXp(4 * n); return { ok: true, n }; },
  // ---- silah kademeleri (v170): yalnız demir ister, her kademe asker hasarı +%0,5 ----
  get silahK() { return this.w.silahK || 0; },
  silahBedel(k = this.silahK) { return { demir: yuv(this.kaleBedel().odun * .08 * Math.pow(1.03, k)) }; },
  silahOr(cok) { let n = 0, k = this.silahK, t = 0; while (k < this.surSon() && n < (cok ? 50 : 1)) { const b = this.silahBedel(k).demir; if (cok && t + b > this.varTop('demir')) break; t += b; n++; k++; } return { n, c: { demir: t } }; },
  silahYap(cok) { if (!this.ocakAcik()) return { ok: false, why: `${OCAK_KALE}. kalede açılır` }; if (this.silahK >= this.surSon()) return { ok: false, why: 'Kaleyi büyütünce yeni kademe açılır' }; const { n, c } = this.silahOr(cok); if (!n || !this.yeterTop(c)) return { ok: false, why: 'Demir yetmiyor' }; this.odeTop(c, 'Silah kademesi'); this.w.silahK = this.silahK + n; this.gainXp(4 * n); return { ok: true, n }; },
  // ---- düşmanın vuruşu ----
  // sertlik 0..1: rahat kazandıkça yavaş artar, kapı kırılınca hızla düşer
  get sert() { return this.w.raid.sert || 0; },
  sertSonra(hpR, kirik) { const R = this.w.raid; if (this.w.castle < 6) return; R.yenik = kirik ? Math.min(4, (R.yenik || 0) + 1) : 0; R.sert = Math.round(100 * Math.max(0, Math.min(1, this.sert + (kirik ? -.2 : hpR > .85 ? .05 : hpR > .6 ? .03 : hpR < .3 ? -.05 : 0)))) / 100; },
  orduDayanim() { let c = 0, t = 0; for (const [k, n] of Object.entries(this.army)) if (n > 0 && UNITS[k]) { c += this.unitStats(k).hp * n; t += UNITS[k].hp * n; } return t ? c / t * Math.max(this.armyCount(), this.armyCap * .6) : 0; },
  sertVurus(temel, kat, ref = SERT0) { return temel + this.sert * (Math.max(temel, ref * Math.pow(Math.max(1, kat), UST)) - temel); },
  orduVurus(guclu) { return this.sertVurus(this.dalgaVurus(guclu), this.orduDayanim() / ORDU0, ASKER0); },
  kapiVurus(guclu, can) { return this.sertVurus(this.dalgaVurus(guclu), can / KAPI0); },
  tepeYaz(g) { const R = this.w.raid; if (this.w.castle >= 6) R.tepe = Math.round(Math.max(g, (R.tepe || 0) * .97)); },
  // ---- ihmal: ordu boş, kale onarılmamış, üst üste yenilgi. 0 iyi, 1 terk edilmiş ----
  ihmal(now = Date.now()) { if (this.w.castle < 6) return 0; const f = (this.armyCount() + this.armyCount(this.disarida())) / Math.max(1, this.armyCap); return Math.min(1, Math.max(0, .5 - f) + (this.kaleHasar?.(now) || 0) / 90 * .25 + (this.w.raid.yenik || 0) * .12); },
  hirsizYuk() { return Math.max(60 + 25 * this.w.castle, this.kaleBedel().konserve * .012) * (1 - .02 * this.ocakLv('bekci')); },
};
