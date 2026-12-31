// v182: Aile tombalası odası: şömineli sıcak oda, kadife torba, fıçı taşlar. Torbayı salla, çıkan sayıyı kartında kendin yakala; aile masanın çevresinde seninle oynar.
import * as THREE from 'three';
import { Sahne3, V, rnd, kis, sec, TAU } from './sahne3.js?v=187';
import { ekModel } from './blender3d.js?v=187';
import { ORTA } from './grafik.js?v=187';
import { TOMB_AD, tombOdul, tombSayi } from './haftalik.js?v=187';
import { hafta } from './aileHedef.js?v=187';
import { KOSTUM } from './yenilik.js?v=187';
import { kilicOf } from './kilic.js?v=187';
import { loadBoard } from './online.js?v=187';
const SOZ = { 1: 'Tek başına', 2: 'Çift kuyruk', 7: 'Uğurlu yedi', 9: 'Dokuz canlı', 10: 'On numara', 11: 'İki sopa', 13: 'Uğursuz deme', 20: 'Yirmilik delikanlı', 22: 'İki ördek', 33: 'Doktor kedi', 40: 'Kırk yamalı', 44: 'Çift patili', 50: 'Yarı yol', 55: 'Tekir ikizler', 66: 'Altmış altı', 77: 'Kancalı bıyıklar', 88: 'Tombul teyzeler', 90: 'Büyükanne' };
const TORBA = V(-.55, 1.035, -.15), TEPSI = V(.80, 1.04, .30), YR = [[0, -2.95], [-1.5, -2.6], [1.5, -2.6], [-2.55, -1.55], [2.55, -1.55]];
const YUVA = (i) => (i < 8 ? V(TEPSI.x + Math.sin(i / 8 * TAU) * .60, 1.22, TEPSI.z + Math.cos(i / 8 * TAU) * .60) : V(TEPSI.x + Math.sin(i / 4 * TAU + .4) * .22, 1.22, TEPSI.z + Math.cos(i / 4 * TAU + .4) * .22));
export class TombalaOyun extends Sahne3 {
  constructor(g, bitti) {
    super(g, { arka: 0x1a1016, sis0: 30, sis1: 60, gok: 0xffe8cc, yer: 0x8a5a44, gokG: .92, gunes: 0xffdcae, gunesG: .62, gunesY: [2.5, 9, 7], golge: 6.5, ortam: .3, sinif: 't3', fov: 30 });
    this.yanBolum = true; this.eco = g.eco; this.bittiCb = bitti; this.ks = []; this.ts = []; this.sira = []; this.gizli = new Set(); this.sal = 0; this.zin = 0; this.karart(true, null, 0); this.bekle('Masa hazırlanıyor…', () => this.son()); this.kur();
  }
  async kur() {
    try {
      const m = (ad, p, r, s) => this.model('tombala', ad, p, r, s); await m('tm_oda'); await m('tm_masa'); this.torba = await m('tm_torba', TORBA.toArray()); await m('tm_tepsi', TEPSI.toArray()); await m('tm_kart', [-1.0, 1.04, .98], .12, 1); await m('tm_kart', [.05, 1.04, -1.45], Math.PI, .9); if (this.bitti) return; for (const [x, z] of YR) await m('tm_sandalye', [x, 0, z], Math.atan2(-x, -z)); this.tasM = await ekModel('tombala', 'tm_tas'); if (this.bitti) return;
      this.ates = this.isik(0xff8a3a, 30, 9, 0, .9, -3.7); this.isik(0xffd8a0, 26, 9, 0, 4.1, .4); const c = document.createElement('canvas'); c.width = 960; c.height = 864; const x = c.getContext('2d'); x.scale(1.5, 1.5); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 42px system-ui'; for (let n = 1; n <= 90; n++) { const i = (n - 1) % 10, j = Math.floor((n - 1) / 10); x.fillStyle = '#fffaf0'; x.fillRect(i * 64, j * 64, 64, 64); x.fillStyle = '#b01c2c'; x.fillText(n, i * 64 + 32, j * 64 + 35); if (n === 6 || n === 9 || n === 66 || n === 68 || n === 86 || n === 89) x.fillRect(i * 64 + 18, j * 64 + 54, 28, 4); } const t = this.tx = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; this.tm = new THREE.MeshBasicMaterial({ map: t });
      const T = this.eco.tomb, L = tombSayi(T.wk); L.slice(Math.max(0, T.ac - 1) * 12, T.ac * 12).forEach((n, i) => { const o = this.tas(n); o.position.copy(YUVA(i)); o.rotation.y = rnd(-.4, .4); this.ts.push(o); }); this.arayuz(); this.karart(false); this.g.sfx.play('happy'); this.aile();
    } catch (e) { window.pkHata?.(e, 'tombala'); if (!this.bitti) { this.kapat(); this.bittiCb?.(true); } }
  }
  tas(n) { const o = new THREE.Group(); o.add(this.tasM.clone()); const G = new THREE.CircleGeometry(.112, 22), u = G.attributes.uv, i = (n - 1) % 10, j = Math.floor((n - 1) / 10); for (let k = 0; k < u.count; k++) u.setXY(k, (i + u.getX(k)) / 10, 1 - (j + 1 - u.getY(k)) / 9); const d = new THREE.Mesh(G.rotateX(-Math.PI / 2), this.tm); d.userData.at = 1; d.position.y = .146; o.add(d); o.traverse((q) => { if (q.isMesh) q.castShadow = true; }); o.n = n; this.sc.add(o); return o; }
  async aile() {
    let r = null; try { r = await loadBoard(); } catch { /* çevrimdışı */ } if (this.bitti) return; const n = this.g.kalite === 'endusuk' ? 2 : ORTA ? 4 : 5, wk = hafta(), L = (r?.list || []).filter((p) => p.uid !== r.me && p.ad).sort((a, b) => (b.lvl || 0) - (a.lvl || 0)).slice(0, n).map((p) => ({ kos: p.kostum, kl: p.kl ?? kilicOf(p.lvl), ad: String(p.ad).slice(0, 12), s: p.tmb?.w === wk ? p.tmb.s : null })); while (L.length < Math.min(n, 3)) L.push({ kos: KOSTUM[(L.length * 5 + 2) % KOSTUM.length].id, ad: '' }); // aile yoksa komşular oturur
    L.forEach((p, i) => this.bek(() => { const k = this.kral(p.kos, 1.02, p.kl), [x, z] = YR[i]; k.pos.set(x, .56, z); k.yaw = Math.atan2(-x, 1.2 - z); Object.assign(k, { ad: p.ad, st: p.s, bs: rnd(3, 9) }); this.ks.push(k); }, i * 220));
  }
  // ==================== ekran
  arayuz() {
    this.ui.innerHTML = '<div class="mn3-alan"></div><div class="mn3-ust"><button class="z3-cik" aria-label="Kapat">✕</button><div class="mn3-ad t3-ad"></div></div><div class="t3-cagri hidden"></div><div class="t3-alt"><div class="t3-is"></div><div class="tb-kart"></div><div class="t3-od"></div></div>'; const q = (s) => this.ui.querySelector(s); this.dq = { ad: q('.t3-ad'), cg: q('.t3-cagri'), is: q('.t3-is'), kart: q('.tb-kart'), od: q('.t3-od') }; q('.z3-cik').onclick = () => this.son(); const al = q('.mn3-alan'); al.onpointerdown = () => { this.hizli = 1; }; al.onpointerup = al.onpointercancel = () => { this.hizli = 0; };
    const T = this.eco.tomb; this.dq.kart.innerHTML = T.t.map((n) => (n ? `<button data-n="${n}">${n}</button>` : '<span></span>')).join(''); this.dq.kart.querySelectorAll('button').forEach((b) => { b.onclick = () => this.bas(+b.dataset.n, b); }); this.yenile();
  }
  acik(n) { return this.eco.tombIsaret(n) && !this.gizli.has(n); }
  satir() { const T = this.eco.tomb; return [0, 1, 2].map((s) => T.t.slice(s * 9, s * 9 + 9).every((n) => !n || this.acik(n))); }
  yenile() {
    const e = this.eco, T = e.tomb, d = this.dq, S = this.satir(), n = S.filter(Boolean).length, bek = e.tombBekler(), jk = e.tombJoker(), is = this.sira.length || this.tur; d.ad.innerHTML = `<div><b>Aile Tombalası</b><small>${e.tombGun()}. gün</small></div><small>${n === 3 ? 'Tombala! Bütün kart kapandı' : `${T.t.filter((x) => x && this.acik(x)).length}/15 sayı kapandı, ${n} satır tamam`}</small>`;
    d.kart.querySelectorAll('button').forEach((b) => { const x = +b.dataset.n; b.className = T.jk.includes(x) ? 'jk' : this.acik(x) ? 'var' : this.sec === x ? 'sec' : ''; }); [...d.kart.children].forEach((c, i) => c.classList.toggle('tam', S[Math.floor(i / 9)]));
    const h = is ? '' : this.sec ? `<button class="btn buyuk mor" data-i="joker">${this.sec} sayısını jokerle kapat</button>` : bek ? `<button class="btn buyuk" data-i="cek">${bek > 1 ? `Torbayı salla (${bek} günlük)` : 'Torbayı salla'}</button>` : `<div class="t3-bilgi">${jk > 0 ? `<b>${jk} jokerin var.</b> Çıkmayan bir sayıya dokun.` : e.tombGun() >= 7 ? 'Haftanın son sayıları çekildi. Yarın yeni kart!' : 'Bugünün sayıları çekildi. Yarın yenileri gelir.'}</div>`; if (h !== this._h) { this._h = h; d.is.innerHTML = h; const b = d.is.querySelector('button'); if (b) b.onclick = () => (b.dataset.i === 'cek' ? this.cek() : this.joker()); }
    const o = TOMB_AD.map((a, i) => { const al = T.od.includes(i), hz = !al && !is && n > i && T.od.length === i; return `<button class="${al ? 'al' : hz ? 'hazir' : ''}" data-o="${i}" ${hz ? '' : 'disabled'}><b>${a}</b><span class="ok-satir">${this.g.panels.odulKare({ ...tombOdul(i, Math.max(1, e.w.castle)), ...(i === 2 ? { kart: 3 } : {}) })}</span><small>${al ? '✓ Aldın' : hz ? 'Ödülü al!' : `${i + 1} satır kapat`}</small></button>`; }).join(''); if (o !== this._o) { this._o = o; d.od.innerHTML = o; d.od.querySelectorAll('.hazir').forEach((b) => { b.onclick = () => this.al(); }); }
  }
  al() { const r = this.eco.tombAl(); if (!r.ok) return; this.g.sfx.play(r.i === 2 ? 'levelup' : 'win'); this.kutla(r.i === 2 ? 3 : 1); this.mesaj(r.i === 2 ? 'TOMBALA!' : `${TOMB_AD[r.i]}!`, 'yt', 2200); this.odul({ ...r.R, ...(r.i === 2 ? { kart: 3 } : {}) }); this.g.ui.save?.(); this.g.hud?.(true); this.yenile(); }
  odul(R) { const e = document.createElement('div'); e.className = 'z3-odul'; e.innerHTML = this.g.panels.odulKare(R); this.ui.appendChild(e); this.bek(() => e.remove(), 2600); }
  kutla(k) { this.ks.forEach((q) => { q.sevin = 1.2 + k * .5; }); for (let i = 0; i < 3 * k; i++) this.bek(() => this.kiv.emit(V(rnd(-1.8, 1.8), 3.6, rnd(-1.5, 1)), { count: 26, color: sec([0xffd34a, 0xff5a7a, 0x7fd8ff, 0xa8f07a]), speed: 3.2, life: 1.4, size: .17, gravity: 3 }), i * 170); }
  // ==================== çekiliş
  cek() {
    const e = this.eco; if (this.tur || this.sira.length) return; const L = []; for (;;) { const r = e.tombCek(); if (!r.ok) break; L.push(...r.L); } if (!L.length) return; this.g.ui.save?.(); L.forEach((n) => this.gizli.add(n)); this.sira = L; this.sayi0 = L.length; this.yak = 0; this.tur = { faz: 'salla', t: 0 }; this.yenile(); this.tut0 = this.satir().filter(Boolean).length; this.g.sfx.play('wave');
    const es = this.ts; this.ts = []; es.forEach((o, i) => { o.uc = { t: -i * .05, a: o.position.clone(), b: TORBA.clone().add(V(0, 1, 0)), sil: 1 }; (this.uc ??= []).push(o); });
  }
  sonraki() {
    const n = this.sira.shift(); if (n == null) return this.tamam(); if (this.ts.length >= 12) { const o = this.ts.shift(); this.sc.remove(o); this.ts.forEach((q, i) => { q.uc = { t: 0, a: q.position.clone(), b: YUVA(i), h: .15 }; (this.uc ??= []).push(q); }); } const o = this.tas(n), var_ = this.eco.tomb.t.includes(n) && !this.eco.tomb.jk.includes(n); o.position.copy(TORBA).add(V(0, .9, 0)); this.tur = { faz: 'cik', t: 0, n, o, var: var_ }; this.sal = .5; this.g.sfx.play('drop'); this.zin = 1;
    const d = this.dq.cg; d.className = 't3-cagri'; d.innerHTML = `<b>${n}</b><span>${SOZ[n] || `${this.sayi0 - this.sira.length}. sayı`}</span>`;
  }
  bas(n, b) {
    const t = this.tur; if (t) { if (t.faz !== 'goster' && t.faz !== 'cik') return; if (n === t.n && t.var) return this.yakala(true); if (!this.acik(n)) { b.classList.add('yanlis'); this.bek(() => b.classList.remove('yanlis'), 380); this.g.sfx.play('hit', .3); } return; }
    if (this.acik(n) || this.sira.length) return; if (this.eco.tombJoker() < 1) { this.mesaj('Jokerin yok', '', 1100); return; } this.sec = this.sec === n ? 0 : n; this.g.sfx.play('pop'); this.yenile();
  }
  joker() { const n = this.sec, r = this.eco.tombJokerKoy(n); this.sec = 0; if (!r.ok) { this.mesaj(r.why, '', 1600); return this.yenile(); } this.g.sfx.play('win'); this.g.ui.save?.(); this.parla(n); this.yenile(); this.satirBak(); }
  parla(n) { const b = this.dq.kart.querySelector(`[data-n="${n}"]`); b?.classList.add('parla'); this.bek(() => b?.classList.remove('parla'), 700); }
  yakala(ben) {
    const t = this.tur; if (t.faz === 'koy') return; this.gizli.delete(t.n); t.faz = 'koy'; t.t = 0; t.a = t.o.position.clone(); t.q = t.o.quaternion.clone(); if (ben) { this.yak++; const R = this.eco.tombYakala(t.n); this.g.sfx.play('coin'); this.g.sfx.play('happy'); this.ks.forEach((k) => { if (Math.random() < .6) k.sevin = 1; }); this.dq.cg.innerHTML = `<b>${t.n}</b><span>${this.yak >= 3 ? `Yakaladın! ${this.yak} oldu` : 'Yakaladın!'}</span>${R?.h5 ? '<small>+3 hızlandırma</small>' : ''}`; this.dq.cg.classList.add('iyi'); this.kiv.emit(t.o.position, { count: 22, color: 0xffd860, speed: 2.4, life: .7, size: .16, gravity: 2 }); } else this.g.sfx.play('pop'); this.parla(t.n); this.yenile(); this.satirBak();
  }
  satirBak() { const n = this.satir().filter(Boolean).length; if (n > (this.tut0 ?? 0)) { this.tut0 = n; this.g.sfx.play('levelup'); this.kutla(n === 3 ? 3 : 1); this.mesaj(n === 3 ? 'TOMBALA!' : `${TOMB_AD[n - 1]}!`, 'yt', 2000); } }
  tamam() { this.tur = null; this.dq.cg.className = 't3-cagri hidden'; this.gizli.clear(); this._h = null; this.yenile(); this.satirBak(); this.mesaj(this.yak ? `${this.yak} sayı yakaladın!` : 'Bugünlük bu kadar', 'iyi', 1900); this.g.ui.save?.(); this.g.hud?.(true); }
  son() { if (this.kapanis) return; this.kapanis = 1; this.gizli.clear(); this.karart(true, () => { this.kapat(); this.g.ui.save?.(); this.bittiCb?.(); }, 240); }
  // ==================== her kare
  tik(dt) {
    if (!this.dq || !this.torba) return; const t = this.t, T = this.tur, c = this.cam, on = this._on ??= V(), bk = V(0, .52, 1).normalize(); this.kamKoy(V(0, .15 + (this.H < 700 ? .35 : 0), -.2), 13, bk, dt * .6, 5.3); on.set(0, 2.72, 1.5);
    if (this.ates) this.ates.intensity = 26 + Math.sin(t * 9) * 4 + Math.sin(t * 23) * 3; if (Math.random() < dt * 16) this.kiv.emit(V(rnd(-.42, .42), .45, -4.25), { count: 1, color: sec([0xffb040, 0xff7a20, 0xffd870]), speed: .35, up: 1.5, life: .55, size: .30, gravity: -1.2 });
    this.sal = Math.max(0, this.sal - dt); const s = this.torba, sl = T?.faz === 'salla' ? 1 : this.sal * 1.4; s.rotation.set(Math.sin(t * 27) * .10 * sl, Math.sin(t * 13) * .25 * sl, Math.sin(t * 31) * .13 * sl); s.position.y = TORBA.y + Math.abs(Math.sin(t * 15)) * .16 * sl; s.scale.set(1 + Math.sin(t * 22) * .05 * sl, 1 - Math.sin(t * 22) * .06 * sl, 1 + Math.sin(t * 22) * .05 * sl);
    if (T) {
      T.t += dt * (T.var || T.faz === 'salla' ? 1 : this.hizli ? 3 : this.sira.length > 12 ? 1.5 : 1); if (T.faz === 'salla') { if ((T.ses = (T.ses || 0) - dt) <= 0) { T.ses = .16; this.g.sfx.play('drop', .4); } if (T.t > 1.25) this.sonraki(); }
      else {
        const o = T.o, yuz = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.position.clone().sub(on).normalize());
        if (T.faz === 'cik') { const p = Math.min(1, T.t / .62), e = 1 - (1 - p) ** 3, a = TORBA; o.position.set(a.x + (on.x - a.x) * e, a.y + .8 + (on.y - a.y - .8) * e + Math.sin(p * Math.PI) * .5, a.z + (on.z - a.z) * e); o.quaternion.setFromAxisAngle(V(1, .3, 0).normalize(), (1 - e) * 9).premultiply(yuz); o.scale.setScalar(1 + e * 3.1); if (p >= 1) { T.faz = 'goster'; T.t = 0; } }
        else if (T.faz === 'goster') { o.position.copy(on); o.position.y += Math.sin(t * 3) * .03; o.quaternion.copy(yuz); if (T.var && T.t > 1.7 && !T.ip) { T.ip = 1; this.dq.kart.querySelector(`[data-n="${T.n}"]`)?.classList.add('ip'); } if (T.var ? T.t > 4.6 : T.t > .95) { if (T.var) this.yakala(false); else { T.faz = 'koy'; T.t = 0; T.a = o.position.clone(); T.q = o.quaternion.clone(); } } }
        else if (T.faz === 'koy') { const p = Math.min(1, T.t / .5), h = YUVA(this.ts.length), e = p * p * (3 - 2 * p); o.position.lerpVectors(T.a, h, e); o.position.y += Math.sin(p * Math.PI) * .35; o.quaternion.slerpQuaternions(T.q, new THREE.Quaternion(), e); o.scale.setScalar(4.1 - 3.1 * e); if (p >= 1) { this.ts.push(o); this.g.sfx.play('drop', .5); this.sonraki(); } }
      }
    }
    if (this.uc) for (let i = this.uc.length - 1; i >= 0; i--) { const o = this.uc[i], u = o.uc; u.t += dt / .45; if (u.t < 0) continue; const p = Math.min(1, u.t); o.position.lerpVectors(u.a, u.b, p); o.position.y += Math.sin(p * Math.PI) * (u.h ?? .8); if (p >= 1) { this.uc.splice(i, 1); if (u.sil) this.sc.remove(o); } }
    for (const k of this.ks) { k.bs -= dt; if (k.bs < 0) { k.bs = rnd(5, 12); if (!T) k.sevin = .9; } this.kralTik(k, dt, 0); }
  }
  yaz(x) { for (const k of this.ks) if (k.ad) { const [a, b] = this.ekran(k.pos, 1.86); this._dolu = true; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 4; x.strokeStyle = 'rgba(40,16,10,.85)'; x.font = '800 15px system-ui'; const ax = kis(a, 34, this.W - 34); x.strokeText(k.ad, ax, b); x.fillStyle = '#fff'; x.fillText(k.ad, ax, b); if (k.st != null) { const s = k.st === 3 ? 'Tombala!' : `${k.st} satır`; x.font = '700 13px system-ui'; x.strokeText(s, ax, b + 15); x.fillStyle = '#ffe27a'; x.fillText(s, ax, b + 15); } } }
  birak() { this.tx?.dispose(); this.tm?.dispose(); }
}
