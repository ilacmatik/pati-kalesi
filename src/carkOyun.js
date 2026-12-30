// v184: Şans çarkı: akşam panayırı çadırında gerçek bir çark. Parmakla savur ya da düğmeye bas; pati dil çivilere vura vura yavaşlatır, sandık açılır.
import * as THREE from 'three';
import { Sahne3, V, rnd, kis, sec, TAU } from './sahne3.js?v=184';
import { ORTA } from './grafik.js?v=184';
import { ITEMS, RES } from './data.js?v=184';
import { CARK_GARANTI, CARK_HAK, CARK_RENK } from './cark.js?v=184';
const N = 8, DLM = TAU / N, R = 1.62, HY = 3.02, CZ = -.8, SURE = 6.2, AMP = 24;
// dilimin üstündeki yazı: ne kadar kazanılır
const etiket = (o) => { const [k, v] = Object.entries(o.r)[0]; return o.r.anahtar && o.r.h60 ? 'HAZİNE' : o.r.ib ? `${o.r.ib + o.r.ic} iksir` : { h60: `${v} saat`, parca: `${v} parça`, altin: `${v} altın`, kart: `${v} paket`, anahtar: `${v} anahtar`, kristal: `${v} kristal` }[k] || String(v); };
const resim = (u) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });
export class CarkOyun extends Sahne3 {
  constructor(g, bitti) {
    super(g, { arka: 0x1c0c1c, sis0: 26, sis1: 50, gok: 0xffe6d0, yer: 0x8a4a4a, gokG: .8, gunes: 0xfff0d8, gunesG: .8, gunesY: [-4, 11, 12], golge: 6, ortam: .32, sinif: 'ck3', fov: 34 });
    this.yanBolum = true; this.eco = g.eco; this.bittiCb = bitti; this.rot = this.eco.w.stats?.spins ? rnd(0, TAU) : 0; this.dilA = 0; this.dilH = 0; this.kap = 0; this.yak = 0; this.karart(true, null, 0); this.bekle('Çark hazırlanıyor…', () => this.son()); this.kur();
  }
  async kur() {
    try {
      const m = (ad, p, r, s) => this.model('cark', ad, p, r, s); const yer = await m('ck_yer'); await m('ck_ayak', [0, 0, CZ]); this.cark = await m('ck_cark', [0, HY, CZ]); this.dil = await m('ck_dil', [0, HY + R + .42, CZ + .24], 0, 1.2); await m('ck_sandik', [1.22, 0, 1.0], -.4); this.kapak = await m('ck_kapak', [1.22 + Math.sin(.4) * .33, .47, 1.0 - Math.cos(.4) * .33], -.4); await m('ck_kutular', [1.9, 0, .1], -.5, .9); if (this.bitti) return; yer.traverse((o) => { if (o.isMesh) o.castShadow = false; });
      const e = this.eco, L = this.L = e.carkL(), c = document.createElement('canvas'), B = c.width = c.height = ORTA ? 1024 : 1280, x = c.getContext('2d'), u = B / 2 / (R - .13), I = await Promise.all(L.map((o) => Promise.all((o.r.anahtar && o.r.h60 ? ['img/i-buyuk-sandik.png'] : Object.keys(o.r).map((k) => (ITEMS[k] || RES[k]).img)).map(resim)))); if (this.bitti) return; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; await document.fonts?.ready;
      L.forEach((o, i) => { // yazı dışta, resim ortada
        x.save(); x.translate(B / 2, B / 2); x.rotate(i * DLM); const koy = (q, X, Y, b) => { if (!q) return; const k = b * u / Math.max(q.width, q.height); x.save(); x.shadowColor = 'rgba(40,10,20,.55)'; x.shadowBlur = .05 * u; x.shadowOffsetY = .02 * u; x.drawImage(q, X * u - q.width * k / 2, -Y * u - q.height * k / 2, q.width * k, q.height * k); x.restore(); }, q = I[i];
        if (q.length > 1) { koy(q[0], -.17, .92, .42); koy(q[1], .17, .92, .42); } else koy(q[0], 0, .86, o.big ? .64 : .54);
        const y = etiket(o); x.font = `900 ${(y.length > 8 ? .168 : .2) * u}px system-ui`; x.lineWidth = .06 * u; x.strokeStyle = 'rgba(50,16,28,.92)'; x.strokeText(y, 0, -1.25 * u); x.fillStyle = o.big ? '#ffe98a' : '#fff'; x.fillText(y, 0, -1.25 * u); x.restore();
      });
      const t = this.tx = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const d = new THREE.Mesh(new THREE.CircleGeometry(R - .13, 40), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); d.userData.at = 1; d.position.z = .082; this.cark.add(d);
      const A = this.amp = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 10, 8), new THREE.MeshBasicMaterial({ fog: false }), AMP), M4 = new THREE.Matrix4(); A.userData.at = 1; for (let i = 0; i < AMP; i++) { const a = i / AMP * TAU; A.setMatrixAt(i, M4.makeTranslation(Math.sin(a) * (R + .205), HY + Math.cos(a) * (R + .205), CZ - .02)); A.setColorAt(i, new THREE.Color(0xffd070)); } A.frustumCulled = false; this.sc.add(A);
      this.nokta = this.isik(0xffd8a0, 24, 9, 0, 4.4, 3.2); this.alt = this.isik(0xffa860, 7, 5, -2, 1.4, 1.2); this.k = this.kral(e.w.kostum, 1.22, e.kilicNo()); this.k.pos.set(-1.2, 0, 1.0); this.k.yaw = .3; this.dilA0 = Math.floor(this.rot / DLM - .5); this.arayuz(); this.karart(false); this.g.sfx.play('happy');
    } catch (e) { window.pkHata?.(e, 'cark'); if (!this.bitti) { this.kapat(); this.bittiCb?.(true); } }
  }
  // ==================== ekran
  arayuz() {
    this.ui.innerHTML = '<div class="mn3-alan"></div><div class="mn3-ust"><button class="z3-cik" aria-label="Kapat">✕</button><div class="mn3-ad"></div></div><div class="ck3-alt"><div class="ck3-bilgi"></div><button class="btn buyuk"></button></div>'; const q = (s) => this.ui.querySelector(s); this.dq = { ad: q('.mn3-ad'), bl: q('.ck3-bilgi'), b: q('.btn.buyuk') }; q('.z3-cik').onclick = () => this.son(); this.dq.b.onclick = () => this.cevir(); this.yenile();
    const al = q('.mn3-alan'), ac = (v) => { const [a, b] = this.ekran(V(0, HY, CZ)); return [Math.atan2(v.clientX - a, b - v.clientY), Math.hypot(v.clientX - a, v.clientY - b) / this.yc]; }; let P = null; // dokun: dilimi oku; savur: çevir
    al.onpointerdown = (v) => { const [a, u] = ac(v); if (this.don || u > 1.25) return; P = { id: v.pointerId, a, r: this.rot, top: 0, h: 0, t: performance.now() }; try { al.setPointerCapture(v.pointerId); } catch { /* yok */ } };
    al.onpointermove = (v) => { if (!P || v.pointerId !== P.id || this.don) return; const [a] = ac(v), f = Math.atan2(Math.sin(a - P.a), Math.cos(a - P.a)), n = performance.now(), dt = Math.max(4, n - P.t) / 1000; P.h += (f / dt - P.h) * .4; P.a = a; P.t = n; P.top += Math.abs(f); this.rot -= f; };
    al.onpointerup = al.onpointercancel = (v) => { const p = P; P = null; if (!p || this.don) return; if (p.top < .06) { const [a, u] = ac(v); if (u > .2 && u < 1.05) this.anlat(((Math.round((a + this.rot) / DLM) % N) + N) % N); return; } if (Math.abs(p.h) > 2.2 && performance.now() - p.t < 120 && this.eco.wheelFree(Date.now())) this.cevir(Math.sign(p.h)); }; // savurmak yalnız bedava hakla çevirir, yanlışlıkla konserve gitmesin
  }
  anlat(i) { const o = this.L[i]; this.dq.bl.style.setProperty('--c', CARK_RENK[i]); this.dq.bl.innerHTML = `<span>${o.ad}</span><span class="ok-satir">${this.g.panels.odulKare(o.r)}</span>`; this.g.sfx.play('pop'); }
  yenile() {
    const e = this.eco, now = Date.now(), free = e.wheelFree(now), c = e.wheelCost(now), W = e.wheelState(now), k = e.carkKalan(), d = this.dq; d.ad.innerHTML = `<div><b>Şans Çarkı</b><small>${free ? 'Bedava hakkın hazır' : c === false ? 'Yarın yine gel' : `Bugün ${CARK_HAK - W.paid} hak daha`}</small></div><small>${k <= 1 ? 'Bu çevirmede büyük ödül kesin!' : `En geç ${k} çevirmede büyük ödül kesin`}</small><div class="ck3-gar">${Array.from({ length: CARK_GARANTI }, (_, i) => `<i class="${i < CARK_GARANTI - k ? 'd' : ''}"></i>`).join('')}</div>`;
    d.b.disabled = this.don || c === false || (c && !e.canAfford(c)); d.b.innerHTML = this.don ? 'Dönüyor…' : free ? 'Bedava çevir' : c === false ? 'Yarın yine gel' : `Tekrar çevir <small><img src="${RES.konserve.img}" alt="konserve">${c.konserve.toLocaleString('tr-TR')}</small>`; d.bl.style.removeProperty('--c'); d.bl.textContent = 'Bir dilime dokun, içindekini gör'; d.bl.style.visibility = this.don || this.sn ? 'hidden' : '';
  }
  // ==================== çevirme
  cevir(yon = 1) {
    if (this.don) return; const e = this.eco, r = e.spin(Date.now()); if (!r.ok) { this.mesaj(r.why, 'kotu', 1700); return; } const got = e.give(r.prize); this.g.ui.save?.(); this.sn?.remove(); this.sn = null; this.kapH = 0; // ödül hemen kaydedilir, gösterimi dönüş bitince
    const hedef = r.i * DLM + rnd(-.36, .36) * DLM, fark = ((((this.rot - hedef) * yon) % TAU) + TAU) % TAU; this.don = { t: 0, a: this.rot, d: -yon * (fark + TAU * 6), r: { ...r, o: this.L[r.i] }, got }; this.g.sfx.play('swing'); this.g.sfx.play('wave'); this.k.sevin = .8; this.yenile();
  }
  bitir(D) {
    this.don = null; this.rot = ((D.a + D.d) % TAU + TAU) % TAU; const b = D.r.big; this.yan = b ? 5 : 2.4; this.kapH = 1; this.k.sevin = b ? 4 : 1.8; this.sarsil(b ? .5 : .15); const s = this.g.sfx; s.play(b ? 'win' : 'levelup'); s.play('happy'); if (b) this.bek(() => s.play('levelup'), 500);
    const p = V(1.22, .7, 1); for (let i = 0; i < (b ? 9 : 3); i++) this.bek(() => { this.kiv.emit(p, { count: 14, color: sec([0xffd34a, 0xffe9a0]), speed: 1.6, up: 3.2, life: 1.1, size: .16, gravity: 5 }); s.play('coin', .5); }, 200 + i * 220); for (let i = 0; i < (b ? 10 : 3); i++) this.bek(() => this.kiv.emit(V(rnd(-1.8, 1.8), 5.4, rnd(-.2, 1.2)), { count: 24, color: sec([0xffd34a, 0xff5a7a, 0x7fd8ff, 0xa8f07a, 0xc88aff]), speed: 2.8, life: 1.7, size: .17, gravity: 2.8 }), i * 170);
    const c = this.sn = document.createElement('div'); c.className = 'ck3-son' + (b ? ' big' : ''); c.innerHTML = `${b ? '<small>Büyük ödül!</small>' : ''}<b>${D.r.ad}</b><span class="ok-satir">${this.g.panels.odulKare(D.got)}</span>${/^\d/.test(etiket(D.r.o)) ? `<small>${etiket(D.r.o)}</small>` : ''}`; this.ui.appendChild(c); this.g.hud?.(true); this.yenile(); this.bek(() => { if (this.sn !== c) return; c.remove(); this.sn = null; this.kapH = 0; this.yenile(); }, b ? 6500 : 4200);
  }
  son() { if (this.kapanis) return; this.kapanis = 1; const D = this.don; this.karart(true, () => { this.kapat(); if (D) this.g.ui.toast(D.r.ad, this.g.panels.odulYazi(D.r.prize), 'img/i-cark.png'); this.g.hud?.(true); this.g.ui.save?.(); this.bittiCb?.(); }, 240); }
  // ==================== her kare
  tik(dt) {
    if (!this.dq) return; const t = this.t, D = this.don; let hiz = 0;
    if (D) { // önce hafif geri çekilir, sonra savrulup çivi çivi yavaşlar
      D.t += dt; const g = .28; if (D.t < g) this.rot = D.a - Math.sign(D.d) * .16 * Math.sin(D.t / g * Math.PI / 2); else { const p = Math.min(1, (D.t - g) / SURE), b = D.a - Math.sign(D.d) * .16, k = 1 - (1 - p) ** 3.1, y = b + (D.a + D.d - b) * k; hiz = Math.abs(y - this.rot) / Math.max(dt, .001); this.rot = y; if (p >= 1) this.bitir(D); }
    }
    if (this.don == null && this.bitti) return; const n = Math.floor(this.rot / DLM - .5); if (n !== this.dilA0) { const y = n < this.dilA0 ? 1 : -1; this.dilA0 = n; this.dilH = y * (6 + Math.min(5, hiz)); if (t - (this.ses || 0) > .045) { this.ses = t; this.g.sfx.play('drop', D ? .55 : .3); } }
    this.dilH += (-this.dilA * 260 - this.dilH * 13) * Math.min(dt, .03); this.dilA = kis(this.dilA + this.dilH * Math.min(dt, .03), -.5, .5); this.dil.rotation.z = this.dilA; this.cark.rotation.z = this.rot;
    this.kap += ((this.kapH || 0) - this.kap) * Math.min(1, dt * 6); this.kapak.rotation.set(0, -.4, 0); this.kapak.rotateX(-1.75 * this.kap); if (this.kap > .5 && Math.random() < dt * 14) this.kiv.emit(V(1.22 + rnd(-.3, .3), .6, 1 + rnd(-.2, .2)), { count: 1, color: 0xffe28a, speed: .3, up: 1.4, life: .9, size: .13, gravity: -.4 });
    this.yan = Math.max(0, (this.yan || 0) - dt); const c = this._c ??= new THREE.Color(), f = D ? t * 16 : this.yan ? Math.floor(t * 7) : t * 2.4; for (let i = 0; i < AMP; i++) { const v = this.yan ? ((i + f) % 2 ? 1 : .22) : ((Math.floor(f) + i) % 3 === 0 ? 1 : .34); this.amp.setColorAt(i, c.setRGB(1 * v, .80 * v, .38 * v)); } this.amp.instanceColor.needsUpdate = true;
    this.nokta.intensity = 24 + (this.yan ? Math.sin(t * 14) * 6 : 0); const kr = this.k; kr.yaw += ((D ? 1.15 : .3) - kr.yaw) * Math.min(1, dt * 5); this.kralTik(kr, dt, 0);
    const yk = D ? kis((D.t - 1) / 3.5, 0, 1) : 0; this.yak += (yk - this.yak) * Math.min(1, dt * 2); const dar = this.H / this.W < 1.75 ? 1 : 0; this.kamKoy(V(0, 2.42 + this.yak * .75 + dar * .42, -.3), 9, this._yon ??= V(0, .045, 1).normalize(), dt, 4.25 - this.yak * .35); const [a, b] = this.ekran(V(0, HY, CZ)), [a2] = this.ekran(V(R, HY, CZ)); this.yc = Math.max(20, a2 - a);
  }
  birak() { this.tx?.dispose(); }
}
