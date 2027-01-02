// v194: Güç Yolu: Savaş Ejderi, rün birleştirme, yıldız haritası ve haftalık Güç Ligi (kurallar). Sayfalar gucSayfa.js'te, ejder yuvası ejderOyun.js'te.
// Kayıt: w.ej = { d: { ates: { l, x } }, s: seçili, yum: { t, b } kuluçka, g, n: bugünkü öğün, is: istediği yem sırası }
//        w.run = { c: { 'kilic:3': adet }, t: { 'kisla:0': 'kilic:3' } } · w.yil = { aslan: n, kabuk: n, tac: n, yol, yg } · w.lig = { h, b, al: [], o: { h, y, al }, kupa, tac }
import { hafta } from './aileHedef.js?v=197';
import { RES, UNITS } from './data.js?v=197';
const kis = (v, a, b) => Math.max(a, Math.min(b, v)), gun = (t) => Math.floor((t + 3 * 3600e3) / 864e5), yuv = (n) => { const b = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, n))) - 1); return Math.ceil(n / b) * b; };
// ---------- denge (v195): bir kale seviyesi orduyu c. kalede yaklaşık %n(c) büyütür (ölçüm: 16'da %18, 30'da %13, 60'ta %6, 100'de %2).
// Ejder + rün + yıldızın birlikte verebileceği en yüksek çarpan kaleyle birlikte açılır: M(c) = 1 + 1,7·(1 - e^(-(c-8)/40)) → 12: x1,2 · 20: x1,4 · 30: x1,7 · 60: x2,2 · 100: x2,5.
// Üç sistem eşit pay alır (M'nin küp kökü); payı değil seviyeyi sınırlarız: ejder, rün ve yıldız kalenin izin verdiği seviyeye kadar çıkar.
export const gucTavan = (c) => 1 + 1.7 * (1 - Math.exp(-Math.max(0, c - 8) / 40)), ejTavan = (c) => kis(Math.round(10 + (c - 12) * .85), 10, EJ_SON), runTavan = (c) => kis(3 + Math.floor((c - 6) / 5.5), 3, RUN_SON), yilTavan = (c) => kis(4 + Math.floor((c - 12) / 2), 4, YIL_SON);
export const buyume = (c) => Math.max(.022, .40 * Math.exp(-c / 28)), ligKat = (c) => kis(buyume(30) / buyume(c), .6, 3); // lig puanı: güçlenme yüzdesi, o seviyede beklenen büyümeye bölünür
const kaleIcin = (f, n) => { for (let c = 1; c <= 200; c++) if (f(c) >= n) return c; return 200; }; // istenen sınırın açıldığı ilk kale
// ---------- ejder
export const EJ_KALE = 12, EJ_SON = 50, EJ_KUL = 10 * 6e4, EJ_ISIT = 30e3;
export const EJDER = {
  ates: { ad: 'Ateş Ejderi', renk: 0xd8321e, isik: 0xff7a1e, yem: ['et', 'kek', 'borek', 'ekmek', 'pasta'], ozel: 'Nefesi düşmanı yakar' },
  buz: { ad: 'Buz Ejderi', renk: 0x4aa8e0, isik: 0x9ae8ff, yem: ['balik', 'sut', 'yogurt', 'peynir', 'marul'], ozel: 'Nefesi düşmanı yavaşlatır', once: 'ates', lv: 20, kristal: 400 },
  simsek: { ad: 'Şimşek Ejderi', renk: 0x7a48b4, isik: 0xffe24a, yem: ['bal', 'uzum', 'pekmez', 'cilek', 'elma'], ozel: 'Nefesi düşmandan düşmana sıçrar', once: 'buz', lv: 20, kristal: 1200 },
};
const YENMEZ = new Set(['sofra', 'kalas', 'tugla', 'celik', 'cam', 'cini', 'mucevher', 'un', 'bugday', 'cay']);
export const EJ_EVRE = [[1, 'Yavru'], [10, 'Genç'], [25, 'Yetişkin'], [40, 'Efsane']], ejEvre = (l) => EJ_EVRE.reduce((a, [s], i) => (l >= s ? i : a), 0), ejPay = (l) => (l ? .0018 * l + [.012, .018, .024, .026][ejEvre(l)] : 0), ejXp = (l) => 20 + 10 * l;
// ---------- rün
export const RUN = { kilic: { ad: 'Kılıç Rünü', yazi: 'asker vuruşu', v: 1, c: 0, a: 3 }, kalkan: { ad: 'Kalkan Rünü', yazi: 'asker canı', v: 0, c: 1, a: 3 }, pati: { ad: 'Pati Rünü', yazi: 'vuruş ve can', v: .55, c: .55, a: 3 }, yildiz: { ad: 'Yıldız Rünü', yazi: 'vuruş ve can', v: .8, c: .8, a: 1 } };
export const RUN_B = [0, .008, .015, .022, .032, .046, .064, .085, .108, .130, .152, .176, .200], RUN_SON = 12, RUN_YER = { kisla: 'Kışla askerleri', okcu: 'Okçular', topcu: 'Topçular' }, RUN_YUVA = 2;
const RUN_DUS = { raid: 3, sefer: 2, kule: 2, av: 3, oda: 1, reis: 4 };
// ---------- yıldız haritası
export const YIL_KALE = 12, YIL_N = 12, TAKIM = { aslan: { ad: 'Aslan', yazi: 'Asker vuruşu' }, kabuk: { ad: 'Kaplumbağa', yazi: 'Asker canı' }, tac: { ad: 'Taç', yazi: 'Kahraman etkisi' } }, YIL_SON = 36, YIL_PAY = .004, YIL_TAM = .01, YOL_KAT = 1.5;
// ---------- lig
export const LIG_HEDEF = [[2, { kristal: 40, h60: 1 }], [5, { anahtar: 2, run: 4 }], [10, { kristal: 120, h60: 3 }], [20, { anahtar: 4, run: 8 }], [35, { kristal: 300, h60: 6, parca: 20 }], [60, { anahtar: 8, run: 16, kart: 2 }]], LIG_ODUL = [{ anahtar: 6, h60: 6, kristal: 300, run: 12 }, { anahtar: 3, h60: 3, kristal: 150, run: 6 }, { anahtar: 2, h60: 2, kristal: 80, run: 3 }];
export const ligYuzde = (L, h) => (L?.h === h ? +L.y || 0 : 0), ligGecen = (L, h) => (L?.h === h ? L.o?.h === h - 1 ? +L.o.y || 0 : null : L?.h === h - 1 ? +L.y || 0 : null);

export const GucYoluEko = {
  // geriden gelen hızlanır: liderin gücü bilinirse ejder deneyimi ve rün en çok %50 artar
  gyGeri() { const b = this._gyBen || 0, l = this._gyLider || 0; return b > 0 && l > b * 1.05 ? Math.min(.5, (l / b - 1) * .6) : 0; },
  // ---- ejder
  get ej() { const E = (this.w.ej ??= { d: {}, s: '', n: 0, g: 0, is: 0 }); E.d ??= {}; return E; },
  ejAcik() { return (this.w.castle || 1) >= EJ_KALE; },
  ejLv(id) { return this.w.ej?.d?.[id]?.l || 0; },
  ejPayi() { const d = this.w.ej?.d; if (!d) return 0; let t = 0; for (const k in EJDER) t += ejPay(d[k]?.l || 0); return t; },
  ejYumSart(id) { const D = EJDER[id]; if (!D) return 'Yok'; if (!this.ejAcik()) return `${EJ_KALE}. kalede açılır`; if (this.ejLv(id)) return 'Bu ejder zaten yuvada'; if (this.ej.yum) return 'Kuluçkada bir yumurta var'; if (D.once && this.ejLv(D.once) < D.lv) return `${EJDER[D.once].ad} ${D.lv}. seviye olmalı`; if (D.kristal && (this.res.kristal || 0) < D.kristal) return `${D.kristal} kristal gerekli`; return ''; },
  ejYumurta(id, now = Date.now()) { const why = this.ejYumSart(id); if (why) return { ok: false, why }; const D = EJDER[id]; if (D.kristal) this.pay({ kristal: D.kristal }, 'Ejder yumurtası'); this.ej.yum = { t: id, b: now + EJ_KUL, i: 0 }; return { ok: true }; },
  ejIsit(now = Date.now()) { const Y = this.ej.yum; if (!Y || Y.b <= now || Y.i >= 12) return false; Y.i++; Y.b -= EJ_ISIT; return true; },
  ejCikar(now = Date.now()) { const E = this.ej, Y = E.yum; if (!Y) return { ok: false }; if (Y.b > now + EJ_KUL) Y.b = now + EJ_KUL; if (Y.b > now) return { ok: false, why: 'Yumurta daha hazır değil' }; E.d[Y.t] = { l: 1, x: 0 }; E.s = Y.t; E.yum = null; this.gainXp(80); this.emit('ejder', { t: 'dogdu', id: Y.t }); return { ok: true, id: Y.t }; },
  ejSec(id) { if (!this.ejLv(id)) return false; this.ej.s = id; return true; },
  ejOgun(now = Date.now()) { const E = this.ej; return E.g === gun(now) ? E.n : 0; },
  // öğün: dört yem gösterilir, biri ejderin canının çektiği; bedel kaleye göre, her öğünde %6 pahalanır
  ejYemler(id = this.ej.s, now = Date.now()) {
    const D = EJDER[id]; if (!D) return []; const ac = (k) => RES[k]?.fiyat && !RES[k].nadir && (this.acikMi(k) || (this.res[k] || 0) >= 1), is = this.ej.is || 0, S = D.yem.filter(ac), B = Object.keys(RES).filter((k) => ac(k) && !S.includes(k) && !YENMEZ.has(k)).sort((a, b) => (this.res[b] || 0) * RES[b].fiyat - (this.res[a] || 0) * RES[a].fiyat), sev = S.length ? S[is % S.length] : null, L = [...(sev ? [sev] : []), ...B.slice(0, 3)];
    const deger = this.kaleBedel().konserve * .0022 * Math.pow(1.06, Math.min(60, this.ejOgun(now))); return L.map((k) => ({ k, sev: k === sev, n: Math.max(3, yuv(deger / RES[k].fiyat * (k === sev ? .8 : 1))) })).map((q) => ({ ...q, var: this.varTop(q.k) >= q.n }));
  },
  ejTavan() { return ejTavan(this.w.castle || 1); }, ejTavanKale(id = this.ej.s) { return kaleIcin(ejTavan, this.ejLv(id) + 1); },
  ejXpEkle(n, id = this.ej.s) { const d = this.ej.d[id], tv = this.ejTavan(); if (!d || d.l >= tv) return 0; const e0 = ejEvre(d.l); let art = 0; d.x += n * (1 + this.gyGeri()); while (d.l < tv && d.x >= ejXp(d.l)) { d.x -= ejXp(d.l); d.l++; art++; } if (d.l >= tv) d.x = 0; if (art) this.emit('ejder', { t: ejEvre(d.l) > e0 ? 'evre' : 'sv', id, l: d.l }); return art; },
  ejYedir(k, now = Date.now()) { const E = this.ej, id = E.s, d = E.d[id]; if (!d) return { ok: false }; if (d.l >= EJ_SON) return { ok: false, why: 'Ejder en yüksek seviyede' }; if (d.l >= this.ejTavan()) return { ok: false, why: `${this.ejTavanKale()}. kalede büyümeye devam eder` }; const y = this.ejYemler(id, now).find((q) => q.k === k); if (!y) return { ok: false }; if (!y.var) return { ok: false, why: `${RES[k].ad} yetmiyor`, y }; this.odeTop({ [k]: y.n }, 'Ejder yemi'); if (E.g !== gun(now)) { E.g = gun(now); E.n = 0; } E.n++; E.is = (E.is || 0) + 1; const e0 = ejEvre(d.l), x = y.sev ? 18 : 10, art = this.ejXpEkle(x); return { ok: true, x, art, sev: y.sev, evre: ejEvre(d.l) > e0, n: y.n }; },
  // ---- rün
  get run() { const R = (this.w.run ??= { c: {}, t: {} }); R.c ??= {}; R.t ??= {}; return R; },
  runSay(t, l) { return this.run.c[`${t}:${l}`] || 0; },
  runTop() { return Object.values(this.run.c).reduce((a, b) => a + b, 0); },
  runTavan() { return runTavan(this.w.castle || 1); }, runTavanKale(l) { return kaleIcin(runTavan, l); },
  runTaban() { return 1 + Math.min(4, Math.floor((this.w.castle || 1) / 14)); },
  runVer(n, rnd = Math.random) { const o = {}, W = Object.entries(RUN), T = W.reduce((a, [, r]) => a + r.a, 0), b = this.runTaban(); n = Math.round(n * (1 + this.gyGeri()) + rnd() * .98 - .49); for (let i = 0; i < n; i++) { let x = rnd() * T, t = 'pati'; for (const [k, r] of W) if ((x -= r.a) < 0) { t = k; break; } const l = Math.min(this.runTavan(), b + (rnd() < .18 ? 1 : 0) + (rnd() < .03 ? 1 : 0)), a = `${t}:${l}`; this.run.c[a] = (this.run.c[a] || 0) + 1; o[a] = (o[a] || 0) + 1; } return o; },
  runDus(nerden, rnd) { if ((this.w.castle || 1) < 6) return null; const o = this.runVer(RUN_DUS[nerden] || 1, rnd); if (Object.keys(o).length) this.emit('run', { o, nerden }); return o; },
  runBirles(t, l) { const C = this.run.c, a = `${t}:${l}`; if (!RUN[t] || l >= RUN_SON || (C[a] || 0) < 3) return { ok: false }; if (l >= this.runTavan()) return { ok: false, why: `${this.runTavanKale(l + 1)}. kalede açılır` }; C[a] -= 3; if (!C[a]) delete C[a]; const b = `${t}:${l + 1}`; C[b] = (C[b] || 0) + 1; this.w.stats.run = (this.w.stats.run || 0) + 1; return { ok: true, t, l: l + 1 }; },
  runHepsi() { let n = 0, en = null; for (let l = 1; l < this.runTavan(); l++) for (const t in RUN) while (this.runSay(t, l) >= 3) { en = this.runBirles(t, l); n++; } return { n, en }; },
  runTak(yer, i, a) { const C = this.run.c, T = this.run.t, y = `${yer}:${i}`; if (!RUN_YER[yer] || !(i >= 0 && i < RUN_YUVA)) return false; const e = T[y]; if (a) { if (!C[a]) return false; C[a]--; if (!C[a]) delete C[a]; T[y] = a; } else delete T[y]; if (e) C[e] = (C[e] || 0) + 1; return !!(a || e); },
  runDeger(a) { const [t, l] = a.split(':'); return [RUN[t]?.v * RUN_B[l] || 0, RUN[t]?.c * RUN_B[l] || 0]; },
  // bütün yuvalara eldeki en güçlü rünler: önce en iyiler, her birliğe vuruş ve can dengeli
  runOto() { const T = this.run.t; for (const y of Object.keys(T)) this.runTak(y.split(':')[0], +y.split(':')[1], null); const S = this.runSirasi(); for (const yer of S) for (let i = 0; i < RUN_YUVA; i++) { let en = null, ep = -1; const d = this.runToplam(yer); for (const a of Object.keys(this.run.c)) { const [v, c] = this.runDeger(a), p = (1 + d[0] + v) * .6 + (1 + d[1] + c) * .4; if (p > ep) { ep = p; en = a; } } if (en) this.runTak(yer, i, en); } return Object.keys(T).length; },
  runSirasi() { const P = {}; for (const k in UNITS) { const h = this.unitHome(k); P[h] = (P[h] || 0) + ((this.army[k] || 0) + (this.wounded[k] || 0)) * (UNITS[k].hp * .25 + UNITS[k].dmg * 3); } return Object.keys(RUN_YER).sort((a, b) => (P[b] || 0) - (P[a] || 0)); },
  runToplam(yer) { const T = this.w.run?.t; let v = 0, c = 0; if (T) for (let i = 0; i < RUN_YUVA; i++) { const a = T[`${yer}:${i}`]; if (a) { const q = this.runDeger(a); v += q[0]; c += q[1]; } } return [v, c]; },
  // ---- yıldız haritası
  get yil() { return (this.w.yil ??= { aslan: 0, kabuk: 0, tac: 0, yol: '' }); },
  yilAcik() { return (this.w.castle || 1) >= YIL_KALE; },
  yilPay(k) { const Y = this.w.yil, n = Y?.[k] || 0; return n ? (n * YIL_PAY + Math.floor(n / YIL_N) * YIL_TAM) * (Y.yol === k ? YOL_KAT : 1) : 0; },
  yilTavan() { return yilTavan(this.w.castle || 1); }, yilTavanKale(k) { return kaleIcin(yilTavan, (this.w.yil?.[k] || 0) + 1); }, yilDolu(k) { return (this.w.yil?.[k] || 0) >= this.yilTavan(); },
  yilTop() { const Y = this.w.yil; return Y ? (Y.aslan || 0) + (Y.kabuk || 0) + (Y.tac || 0) : 0; },
  yilBedel(k) { const K = this.kaleBedel(), n = this.yil[k] || 0, m = Math.pow(1.055, n) * (1 + this.yilTop() * .02); return { konserve: yuv(K.konserve * .012 * m), kristal: yuv(Math.max(6, (K.kristal || 0) * .004) * m), ...(K.yildiz ? { yildiz: Math.max(1, Math.round(K.yildiz * .02 * m)) } : {}) }; },
  yilAc(k) { if (!TAKIM[k]) return { ok: false }; if (!this.yilAcik()) return { ok: false, why: `${YIL_KALE}. kalede açılır` }; if (this.yilDolu(k)) return { ok: false, why: this.yil[k] >= YIL_SON ? 'Bu takımyıldız tam parlaklıkta' : `Yeni yıldız ${this.yilTavanKale(k)}. kalede açılır` }; const c = this.yilBedel(k); if (!this.yeterTop(c)) return { ok: false, why: 'Kaynak yetmiyor' }; this.odeTop(c, 'Yıldız haritası'); const n = ++this.yil[k]; if (!this.yil.yol) this.yil.yol = k; this.gainXp(15); return { ok: true, n, tam: n % YIL_N === 0 }; },
  yilYol(k, now = Date.now()) { const Y = this.yil; if (!TAKIM[k] || Y.yol === k) return { ok: false }; if (!Y[k]) return { ok: false, why: 'Önce bu takımyıldızdan bir yıldız yak' }; if (Y.yg === gun(now)) return { ok: false, why: 'Yolunu bugün değiştirdin, yarın yine değiştirebilirsin' }; Y.yg = gun(now); Y.yol = k; return { ok: true }; },
  // ---- lig: haftanın başındaki güce göre yüzde kaç büyüdü
  ligGuc() { return (this.w.gucRekor = Math.max(this.w.gucRekor || 0, this.towerMyPower(true) || 0)); },
  ligTick(now = Date.now()) { const g = this._gyBen = this.ligGuc(), h = hafta(now), L = this.w.lig; if (g < 1) return null; if (!L) return (this.w.lig = { h, b: Math.max(200, g), c: this.w.castle || 1, al: [], kupa: 0 }); if (L.h !== h) { const y = this.ligY(); Object.assign(L, { o: L.h === h - 1 ? { h: L.h, y } : null, h, b: Math.max(200, g), c: this.w.castle || 1, al: [] }); } L.c ??= this.w.castle || 1; return L; },
  ligHam() { const L = this.w.lig; return L ? Math.max(0, ((this.w.gucRekor || 0) / Math.max(1, L.b) - 1) * 100) : 0; },
  ligY() { const L = this.w.lig; return L ? Math.round(this.ligHam() * ligKat(L.c || this.w.castle || 1) * 10) / 10 : 0; }, // puan: seviyeye göre denkleştirilmiş güçlenme
  ligProfil() { const L = this.ligTick(); return L ? { h: L.h, y: this.ligY(), o: L.o ? { h: L.o.h, y: L.o.y } : null, k: L.kupa || 0, t: L.tac === L.h ? 1 : 0 } : null; },
  ligAl(i) { const L = this.ligTick(), H = LIG_HEDEF[i]; if (!L || !H || L.al.includes(i) || this.ligY() < H[0]) return { ok: false }; L.al.push(i); return { ok: true, got: this.gyVer(H[1]) }; },
  ligHazir() { const L = this.w.lig, y = this.ligY(); return L ? LIG_HEDEF.filter(([s], i) => y >= s && !L.al.includes(i)).length : 0; },
  gyVer(o) { const { run, ...d } = o, g = this.give(d); if (run) g.run = this.runVer(run); return g; },
  // geçen haftanın sonucu: liste bulut sıralaması; en az iki kişi varsa ödül verilir, birinci taç takar
  ligSonuc(liste, ben, now = Date.now()) { const L = this.ligTick(now); if (!L?.o || L.o.al) return null; const h = L.h, S = liste.map((p) => ({ uid: p.uid, ad: p.ad, y: p.uid === ben ? L.o.y : ligGecen(p.lig, h) })).filter((p) => p.y !== null).sort((a, b) => b.y - a.y), i = S.findIndex((p) => p.uid === ben); L.o.al = 1; if (S.length < 2 || i < 0 || S[i].y <= 0) return null; const O = LIG_ODUL[i]; if (i === 0) { L.kupa = (L.kupa || 0) + 1; L.tac = h; } return { sira: i + 1, S, got: O ? this.gyVer(O) : null, O }; },
};
