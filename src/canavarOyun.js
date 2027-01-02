// v184: Haftanın aile canavarıyla bizzat dövüş. Elli saniye: ne kadar yaralarsan ordunun vuruşu o kadar büyür (1 kattan 1,5 kata). Yenilsen de vuruşun boşa gitmez.
import * as THREE from 'three';
import { V, rnd, kis, sec, TAU } from './sahne3.js?v=198';
import { ZindanOyun, REIS } from './zindanOyun.js?v=198';
import { ekModel } from './blender3d.js?v=198';
import { dusmanYap } from './savasAlani.js?v=198';
import { canavarOf } from './canavar.js?v=198';
import { weekNo, hitBoss } from './online.js?v=198';
export const CV_SURE = 50, CV_CAN = 3400, cvKat = (v) => 1 + .5 * kis(v / CV_CAN, 0, 1);
// parçaların eklem yerleri, dövüş huyu, mermi rengi, ortam ışığı
const T = {
  mamut: { s: 1.02, b: [0, 2.55, 1.25], o: [.72, 1.38, .75], a: [.72, 1.38, -.95], k: [0, 2.2, -1.75], dort: 1, L: ['kos', 'ez', 'halka', 'kos', 'ezler'], h: 2.6, m: 0x9ae0ff, sis: 0xb8dcf4, gok: 0xe4f2ff, yer: 0x88a8c8 },
  ahtapot: { s: .98, b: [0, 1.7, 0], L: ['kollar', 'uclu', 'ez', 'kollar', 'yagmur'], h: 2.1, m: 0xb060ff, sis: 0x3f8fae, gok: 0xc8f0ff, yer: 0xa09870 },
  golem: { s: 1, b: [0, 3.25, .35], o: [1.35, 3.05, 0], a: [.55, 1.27, 0], L: ['ez', 'yagmur', 'ezler', 'ez', 'halka'], h: 1.9, m: 0xa8ff6a, sis: 0x6f9a58, gok: 0xeaf6d8, yer: 0x7a9a58 },
  lav: { s: 1.06, b: [0, 2.75, .2], o: [1, 2.1, .3], a: [.62, .7, .1], k: [0, .75, -1], L: ['nefes', 'kos', 'yagmur', 'halka', 'ez'], h: 2.4, m: 0xff8a2a, sis: 0x3a1a16, gok: 0xffd8b8, yer: 0x7a4030 },
};
Object.assign(REIS, Object.fromEntries(Object.entries(T).map(([k, q]) => [k, { L: q.L, h: q.h, o: 1, c: [] }])));
export class CanavarOyun extends ZindanOyun {
  get cvi() { return this._cv ??= canavarOf(this.g.__cvHafta ?? weekNo()); }
  get r() { return this._r ??= { g: [], vur: 42, can: 1100, y: 1 }; }
  odaKur() {
    const c = this.cvi, q = this.Q = T[c.id]; this.cam.far = 120; this.tc = this.can = this.r.can; this.sinX = 6; this.sv = 1; this.tema = 0; this.hal = 'gir'; this.sure = CV_SURE; this.top = 0; this.el.classList.add('cv3'); this.isikler.forEach((l, i) => { l.color.set(q.m); l.intensity = 22; l.distance = 15; if (i < 2) l.position.z = -6; }); this.sc.background.set(q.sis); this.sc.fog.color.set(q.sis); this.sc.fog.near = 24; this.sc.fog.far = 42; this.gok.color.set(q.gok); this.gok.groundColor.set(q.yer); this.gok.intensity *= c.id === 'lav' ? 1.05 : .72;
    this.k.pos.set(0, 0, 6.6); this.k.yaw = Math.PI; this.dq.yol.innerHTML = '<span class="cv-kt"><b>1,00 kat</b><span class="pbar"><i></i></span></span>'; this.kt = [this.dq.yol.querySelector('b'), this.dq.yol.querySelector('i')]; this.dq.oda.textContent = CV_SURE; this.ui.querySelector('.z3-cik').onclick = () => this.cikSor(); this.bekle('Canavarın inine gidiliyor…', () => this.son());
    ekModel('cv_' + c.id, c.id + '_alan').then(async (m) => { if (this.bitti) return; if (!m) throw new Error('model yok'); m.traverse((o) => { if (o.isMesh) { o.receiveShadow = true; o.castShadow = false; } }); this.sc.add(m); this.salon = m; await this.giydirHazir(c.id); if (this.bitti) return; this.karart(false); this.g.renderer.shadowMap.needsUpdate = true; this.devGel(); }).catch((e) => { window.pkHata?.(e, 'canavar'); if (!this.bitti) { this.kapat(); this.bittiCb?.({ hata: 1 }); } });
  }
  async giydirHazir(id) { const al = (p) => ekModel('cv_' + id, id + '_' + p), q = this.Q, P = this.P3 = { g: await al('g'), b: await al('b') }; if (q.o) { P.o = [await al('o'), await al('o')]; P.a = [await al('a'), await al('a')]; } if (q.k) P.k = await al('k'); if (id === 'mamut') P.h = await al('h'); if (id === 'ahtapot') { P.kl = []; for (let i = 0; i < 8; i++) P.kl.push(await al('kol')); P.cp = await al('capa'); } if (!P.g || !P.b) throw new Error('canavar yok'); }
  devGel() {
    const c = this.cvi, f = this.dogur({ k: c.id, ad: c.ad, can: CV_CAN, vur: 95, reis: 1 }, V(0, 0, -3.4)); f.hal = 'giris'; f.ht = 1.9; f.yaw = 0; f.root.scale.setScalar(1); this.dq.oda.classList.add('saat'); this.g.sfx.play('kukre'); if (!this.eco.w.cvDers) { this.eco.w.cvDers = 1; this.bek(() => this.ders(), 2300); }
  }
  dogur(q, p) { // canavarın kendi gövdesi
    const id = q.k, D = T[id], r = dusmanYap('ayi'), P = this.P3, R = new THREE.Group(), GV = new THREE.Group(), koy = (m, a, x = 1) => { const g = new THREE.Group(); g.position.set(a[0] * x, a[1], a[2]); if (x < 0) g.scale.x = -1; g.add(m); return g; };
    r.root.children.forEach((o) => { if (o !== r.shadow) o.visible = false; }); GV.add(P.g); const d = { R, GV, b: koy(P.b, D.b) }; GV.add(d.b); if (P.o) { d.o = [koy(P.o[0], D.o), koy(P.o[1], D.o, -1)]; d.a = [koy(P.a[0], D.a), koy(P.a[1], D.a, -1)]; GV.add(...d.o); (D.dort ? GV : R).add(...d.a); } if (P.k) GV.add(d.k = koy(P.k, D.k)); if (P.h) d.b.add(d.h = koy(P.h, [0, -.12, .92]));
    if (P.kl) { d.kl = P.kl.map((m, i) => { const a = i * Math.PI / 4 + Math.PI / 8, g = koy(m, [Math.sin(a) * .6, .95, Math.cos(a) * .6]); g.rotation.order = 'YXZ'; g.rotation.y = a; GV.add(g); return { g, a }; }); const cp = koy(P.cp, [0, -.9, 2.5]); cp.rotation.set(-.5, 0, .3); d.kl[0].g.add(cp); }
    R.add(GV); R.scale.setScalar(D.s); R.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); r.root.add(R); r.root.position.copy(p); this.sc.add(r.root); if (r.shadow) r.shadow.scale.setScalar(2.6);
    const f = Object.assign(r, { dv: d, k: id, T: { m: 2.6, g: .9, b: 'ez' }, R: REIS[id], ad: q.ad, s0: 1, pos: r.root.position, yaw: 0, can: q.can, tc: q.can, vurG: q.vur, r: 1.75, hal: 'yuru', ht: 0, cd: 1.2, yuk: 0, don: 0, yan: 0, yanT: 0, zeh: 0, zehT: 0, yvs: 0, dot: .5, no: 0, kx: 0, kz: 0, sira: 0, gucT: 0, dw: 0 }); this.E.push(f); this.reis = f; this.dq.reis.classList.remove('hidden'); this.dq.reisA.textContent = q.ad; this.mesaj(q.ad, 'reis', 1800); this.sarsil(.7); this.toz.emit(V(p.x, .3, p.z), { count: 36, color: this.Q.sis, speed: 6, life: .9, size: 1.1, gravity: -.3, grow: 1.6 }); return f;
  }
  mermi(p, a, hiz, h, renk, b = .2) { super.mermi(V(p.x + Math.sin(a) * 1.5, 0, p.z + Math.cos(a) * 1.5), a, hiz, h, this.Q.m, b * 1.25); }
  reisVur(f) {
    const L = f.R.L, t = L[f.sira % L.length]; if (t !== 'kollar') return super.reisVur(f); f.sira++; const G = .95 / (f.ofke ? 1.3 : 1), n = f.ofke ? 5 : 3, a0 = f.yaw; f.vt = 'kol'; this.gerin(f, G, null, () => { f.vur = .5; this.sarsil(.4); this.g.sfx.play('crit'); });
    for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .52; this.serit(V(f.pos.x + Math.sin(a) * 1.2, 0, f.pos.z + Math.cos(a) * 1.2), a, 6.2, 1.15, G, (o) => { if (f.oldu) return; for (let u = 1; u < 6; u += 1.6) this.toz.emit(V(o.p.x + Math.sin(a) * u, .1, o.p.z + Math.cos(a) * u), { count: 5, color: 0xe8d8b0, speed: 2.4, up: 1.4, life: .5, size: .55, gravity: 0, grow: 1 }); if (this.icinde(o)) this.carp(f.vurG, f.pos, f); }); }
  }
  yarala(f, h, ...x) { const c0 = f.can; super.yarala(f, h, ...x); if (f.dv) { this.top += Math.max(0, c0 - Math.max(0, f.can)); const k = cvKat(this.top); this.kt[0].textContent = k.toFixed(2).replace('.', ',') + ' kat'; this.kt[1].style.width = (k - 1) * 200 + '%'; } }
  oldur(f, dx, dz) { super.oldur(f, dx, dz); f.ox = f.oz = 0; }
  dusmanTik(f, dt) {
    if (f.oldu) { f.oldu += dt; const q = Math.min(1, f.oldu / .8), e = q * q, d = f.dv; d.R.rotation.z = e * 1.35; d.R.position.set(e * -.6, e * .55, 0); if (q >= 1 && !f.dustu) { f.dustu = 1; this.sarsil(.8); this.g.sfx.play('crit'); this.toz.emit(V(f.pos.x - 1.5, .3, f.pos.z), { count: 50, color: this.Q.sis, speed: 7, life: 1, size: 1.2, gravity: 0, grow: 1.8 }); } return false; }
    if (f.hal === 'giris') { f.ht -= dt; if (f.ht <= 0) { f.hal = 'yuru'; f.cd = .8; this.hal = 'savas'; } this.canlan(f, dt, 0); return false; }
    const x = f.pos.x, z = f.pos.z, v0 = f.vur, r = super.dusmanTik(f, dt); if (f.vur > 0 && !(v0 > 0)) f.vurB = .55; f.pos.y = 0; f.body.position.y = 0; this.canlan(f, dt, Math.hypot(f.pos.x - x, f.pos.z - z) / Math.max(dt, .001)); return r;
  }
  canlan(f, dt, sp) {
    const d = f.dv, S = Math.sin, t = this.t; f.hz3 = (f.hz3 || 0) + (Math.min(sp, 9) - (f.hz3 || 0)) * Math.min(1, dt * 8); f.dw += dt * (1.2 + f.hz3 * 1.7); const w = f.dw, a = Math.min(1, f.hz3 / 1.6), g = f.ger || 0, ger = S(g * Math.PI / 2); f.vurB = Math.max(0, (f.vurB || 0) - dt); const in_ = f.vurB > 0 ? S((1 - f.vurB / .55) * Math.PI) : 0, kuk = f.hal === 'giris' ? S(kis((1.75 - f.ht) / 1.3, 0, 1) * Math.PI) : 0, sol = S(t * 2.1) * .02, tr = f.sars > 0 ? S(t * 70) * .04 : 0; f.sars = Math.max(0, (f.sars || 0) - dt);
    f.root.rotation.y = f.yaw; f.root.scale.setScalar(1); d.GV.scale.set(1 - sol + in_ * .05, 1 + sol - in_ * .07, 1 - sol); d.GV.rotation.z = S(w) * .05 * a + tr; d.GV.position.y = Math.abs(S(w)) * .10 * a + sol;
    if (f.k === 'mamut') { d.GV.rotation.x = -ger * .20 + in_ * .22 - kuk * .10; d.b.rotation.x = ger * -.35 + in_ * .55 - kuk * .45 + S(t * 1.4) * .04; d.b.rotation.y = S(t * .8) * .10 * (1 - a); d.h.rotation.x = -kuk * 1.9 - ger * .9 + S(t * 2) * .10; d.h.rotation.z = S(t * 1.6) * .16; d.k.rotation.z = S(t * 3) * .4; d.o.forEach((q, i) => { q.rotation.x = S(w + i * Math.PI) * .5 * a - ger * .8 * (i ? .7 : 1) + in_ * .2; }); d.a.forEach((q, i) => { q.rotation.x = -S(w + i * Math.PI) * .5 * a; }); }
    else if (f.k === 'ahtapot') { d.b.rotation.x = -kuk * .25 - ger * .18 + in_ * .3 + S(t * 1.5) * .05; d.b.rotation.z = S(t * 1.1) * .07; d.b.scale.set(1 + S(t * 2.4) * .02 + ger * .06, 1 - S(t * 2.4) * .02 - ger * .05, 1 + ger * .06); d.GV.position.y += .06 + ger * .12; d.kl.forEach(({ g: q, a: y }, i) => { const on = Math.cos(y) > .3 ? 1 : .45; q.rotation.y = y + S(t * 1.5 + i * 1.9) * .13 + S(w * 1.4 + i * 2.2) * .18 * a; q.rotation.x = S(t * 2 + i * 1.3) * .08 - (ger * 1.15 + kuk * .8) * on + in_ * .24 * on - Math.max(0, S(w * 1.4 + i * 2.2)) * .25 * a; }); }
    else { const lv = f.k === 'lav'; d.GV.rotation.x = -ger * .20 + in_ * (lv ? .3 : .38) - kuk * .14 + (lv ? .06 * a : 0); d.b.rotation.x = -kuk * .35 - ger * .25 + in_ * .35 - (f.hal === 'nefes' ? .22 : 0); d.b.rotation.y = S(t * .9) * .14 * (1 - a); d.o.forEach((q, i) => { const s = i ? -1 : 1; q.rotation.x = -S(w) * s * .5 * a - ger * (lv ? 1.3 : 2.5) - kuk * (lv ? .6 : 1.2) - in_ * .7; q.rotation.z = s * (kuk * .7 + ger * .22 + S(t * 2.1) * .03); }); d.a.forEach((q, i) => { q.rotation.x = S(w + (i ? 0 : Math.PI)) * .5 * a; }); if (d.k) { d.k.rotation.y = S(t * 2) * .22; } if (lv && Math.random() < dt * 14) this.kiv.emit(V(f.pos.x + rnd(-1, 1), rnd(1.5, 3.6), f.pos.z + rnd(-.8, .4)), { count: 1, color: 0xff9a30, speed: .4, up: 1.6, life: .9, size: .18, gravity: -1 }); }
  }
  temizMi() { if (this.hal === 'savas' && this.reis == null && !this.E.some((f) => !f.oldu)) { this.k.sevin = 3; this.mesaj('Yere serdin!', 'yt', 1800); this.bitis(true); } }
  yenildi() { const k = this.k; this.can = 0; k.oldu = true; k.at = 0; this.basili = false; this.agir = .4; this.g.sfx.play('lose'); this.mesaj('Geri çekildin', 'kotu', 1700); this.bitis(false); }
  cikSor() { if (this.hal !== 'savas') return this.hal === 'son' ? null : this.son(); this.mesaj('Dövüş bitti', '', 1000); this.bitis(false); } // ortada çıkan da o ana kadarki katıyla vurur
  bitis(z) { if (this.hal === 'son') return; this.hal = 'son'; this.basili = false; for (const o of this.D) o.iptal = 1; for (const m of this.M) m.o = 0; this.bek(() => this.vurus(z), z ? 1900 : 1500); }
  async vurus(z) {
    const kat = cvKat(this.top), d = document.createElement('div'); d.className = 'z3-son cv3-son'; d.innerHTML = '<h3>Ordun vuruyor…</h3>'; this.ui.appendChild(d); let r; try { r = await hitBoss(kat); } catch { r = { ok: false, why: 'Bağlantı koptu' }; } if (this.bitti) return; const s = (n) => Math.round(n).toLocaleString('tr-TR');
    if (!r.ok) { d.innerHTML = `<h3>Vuruş gönderilemedi</h3><p></p><button class="btn buyuk" data-k="t">Tekrar dene</button><button class="btn ikincil" data-k="c">Çık</button>`; d.querySelector('p').textContent = r.why; d.querySelector('[data-k=t]').onclick = () => { d.remove(); this.vurus(z); }; d.querySelector('[data-k=c]').onclick = () => this.son(); return; }
    this.sonR = r; this.g.sfx.play(z ? 'levelup' : 'win'); d.innerHTML = `<h3>${z ? 'Tam isabet!' : 'İyi vuruş!'}</h3><strong class="cv3-hs">0</strong><small>ailenin canavarına hasar</small><div class="cv3-kt"><span>Dövüşün <b>${kat.toFixed(2).replace('.', ',')} kat</b></span>${r.zayif ? '<span>Zayıf yeri <b>1,5 kat</b></span>' : ''}</div><p>${z ? 'En yüksek kata ulaştın. 4 saat sonra yine vurabilirsin.' : 'Kırmızı yerlerden kaç, daha çok vur: en çok 1,5 kat olur.'}</p><button class="btn buyuk">Tamam</button>`; const h = d.querySelector('.cv3-hs'); for (let i = 1; i <= 16; i++) this.bek(() => { h.textContent = s(r.dmg * i / 16); }, i * 45); d.querySelector('button').onclick = () => this.son();
    if (z) for (let i = 0; i < 4; i++) this.bek(() => this.kiv.emit(V(rnd(-3, 3), 3, this.k.pos.z - 2), { count: 34, color: sec([0xffd34a, 0xff6a8a, 0x7fe0ff]), speed: 5, life: 1.2, size: .3, gravity: 3 }), i * 300);
  }
  son() { if (this.bitti) return; const r = this.sonR; this.kapat(); this.g.hud?.(true); this.g.ui.save?.(); this.bittiCb?.(r); }
  ejderKur() {} sandikAc() {}
  kamKoy(h, uz, yon, dt) { const k = this.k.pos, f = this.reis?.pos || V(0, 0, -3.4), z = this.hal === 'son'; super.kamKoy(V(z ? k.x : (k.x * .65 + f.x * .35) * .6, 1.1, z ? k.z - 1 : k.z * .55 + f.z * .45 - .3), 18, V(0, .98, 1), dt, z ? 8 : kis(7.4 + Math.abs(k.z - f.z) * .38, 9, 12)); this.sc.fog.near = this._ku + 7; this.sc.fog.far = this._ku + 34; } // kral ile canavar aynı karede
  tik(dt, d0) { super.tik(dt, d0); if (this.hal === 'savas') { this.sure -= dt; const n = Math.max(0, Math.ceil(this.sure)); if (n !== this._sn) { this._sn = n; this.dq.oda.textContent = n; this.dq.oda.classList.toggle('az', n <= 10); if (n <= 5 && n) this.g.sfx.play('pop'); } if (this.sure <= 0) { this.mesaj('Süre doldu!', 'yt', 1300); this.bitis(false); } } }
}
