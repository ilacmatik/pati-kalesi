// v188: Zindanın içi: patron parmaklık arkasında, muhafızlar kapıda. Kral fidyeyi alıp salar ya da patronu kendi yanına alır.
import * as THREE from 'three';
import { Sahne3, V, rnd, kis, sec, aciFark, oynat } from './sahne3.js?v=187';
import { dusmanYap } from './savasAlani.js?v=187';
import { buildSoldier } from './army.js?v=187';
import { ENEMY, UNITS } from './data.js?v=187';
const BOYU = { kaptan: 1.75, kralbuldok: 1.85, kurtkral: 1.95 }, HZ = -1.72, KX = -1.42;
const SOZ = { kaptan: ['Peynirimi geri verin!', 'Tayfam gelip beni alacak!', 'Bu kapı pas tutmuş!'], kralbuldok: ['Hav! Çıkarın beni!', 'Yemekler hiç güzel değil!', 'Bir daha yapmam, söz!'], kurtkral: ['Auuu! Kral dediğin hapse girmez!', 'Bu parmaklıklar bana dar!', 'Ay bile buradan küçük görünüyor.'] };
const VEDA = { fidye: ['Al fidyeni, gidiyorum!', 'Hazinem gitti!', 'Bir daha buralara uğramam!'], asker: ['Artık senin yanındayım!', 'Emret kralım!', 'Tayfamı da getirdim!'] };
export class EsirOyun extends Sahne3 {
  constructor(g, bitti) {
    super(g, { arka: 0x120c16, sis0: 24, sis1: 46, gok: 0xc8c0e0, yer: 0x5a4650, gokG: 1.05, gunes: 0xffe6c8, gunesG: .75, gunesY: [3, 9, 12], golge: 6, ortam: .3, sinif: 'es3', fov: 34 });
    this.yanBolum = true; this.eco = g.eco; this.bittiCb = bitti; this.no = 0; this.kap = this.kapH = 0; this.A = []; this.don = null; this.soz = null; this.karart(true, null, 0); this.bekle('Zindan açılıyor…', () => this.son()); this.kur();
  }
  get P() { return this.eco.w.prison || []; }
  async kur() {
    try {
      const m = (ad, p, r, s) => this.model('esir', ad, p, r, s), oda = await m('es_oda'); this.kapi = await m('es_kapi', [KX, 0, -.75]); this.kilit = await m('es_kilit', [1.27, 1.32, -.60]); this.cuval = await m('es_cuval', [.95, 0, 1.55], -.2); if (this.bitti) return; if (!oda || !this.kapi || !this.kilit || !this.cuval) throw new Error('zindan modeli inmedi'); this.cuval.visible = false;
      this.ates = [this.isik(0xffa050, 26, 9, -2.2, 3.0, .5), this.isik(0xffa050, 26, 9, 2.2, 3.0, .5)]; this.ay = this.isik(0x9cb8ff, 16, 6, .4, 2.5, -2.3); this.onIsik = this.isik(0xffd8a8, 12, 8, 0, 2.6, 3.6);
      const e = this.eco; this.k = this.kral(e.kostum().id, 1.2, e.kilicNo()); this.k.pos.set(-1.7, 0, 2.5); this.k.yaw = .5;
      this.M = [['mizrakli', -2.0, -.05, .25], ['kalkanli', 2.0, -.05, -.25]].map(([k, x, z, y]) => this.asker(k, x, z, y)); this.arayuz(); this.esirKoy(0); this.karart(false); this.g.sfx.play('gate');
    } catch (h) { window.pkHata?.(h, 'esir'); if (!this.bitti) { this.kapat(); this.bittiCb?.(true); } }
  }
  asker(k, x, z, yaw) { const c = buildSoldier(k); c.root.position.set(x, 0, z); c.root.scale.setScalar(1.25); c.pos = c.root.position; c.yaw = c.yaw0 = yaw; c.h = null; c.hiz = 0; this.sc.add(c.root); this.A.push(c); return c; }
  // ==================== ekran
  arayuz() {
    this.ui.innerHTML = '<div class="mn3-alan"></div><div class="mn3-ust"><button class="z3-cik" aria-label="Kapat">✕</button><div class="mn3-ad"></div></div><div class="es3-soz hidden"></div><div class="es3-alt"></div>'; const q = (s) => this.ui.querySelector(s); this.dq = { ad: q('.mn3-ad'), alt: q('.es3-alt'), soz: q('.es3-soz') }; q('.z3-cik').onclick = () => this.son();
    q('.mn3-alan').onpointerdown = (v) => { if (this.don || !this.f) return; const [x, y] = this.ekran(this.f.pos, 1), r = this.W * .26; if (Math.hypot(v.clientX - x, v.clientY - y) < r) this.kiz(); }; // patrona dokun: parmaklığı sarsıp söylenir
  }
  yenile() {
    const e = this.eco, P = this.P, p = P[this.no], d = this.dq; d.ad.innerHTML = `<div><b>Zindan</b><small>${P.length} / ${e.prisonCap} esir</small></div>`; if (this.don) { d.alt.innerHTML = ''; return; }
    if (!p) { d.alt.innerHTML = '<div class="es3-bos"><b>Zindan boş</b><small>Saldırıda gelen patronu yenersen muhafızlar onu buraya getirir.</small></div>'; return; }
    const A = Object.entries(e.recruits(p.kind)).map(([k, n]) => `<span class="ok-kare mavi"><img src="${UNITS[k].img}" alt="${UNITS[k].ad}"><i>${n}</i></span>`).join('');
    d.alt.innerHTML = `<div class="es3-kim">${P.length > 1 ? '<button data-y="-1" aria-label="Önceki esir">‹</button>' : ''}<div><b>${ENEMY[p.kind].ad}</b>${P.length > 1 ? `<small>${this.no + 1}. esir, toplam ${P.length}</small>` : '<small>Ne yapalım, kralım?</small>'}</div>${P.length > 1 ? '<button data-y="1" aria-label="Sonraki esir">›</button>' : ''}</div>
      <div class="es3-sec"><button class="fid" data-h="fidye"><b>Fidye al, sal</b><span class="ok-satir">${this.g.panels.odulKare(e.ransom(p.kind))}</span></button><button class="ask" data-h="asker"><b>Yanına al</b><span class="ok-satir">${A}</span><small>Askerleri de gelir</small></button></div>`;
    d.alt.querySelectorAll('[data-y]').forEach((b) => { b.onclick = () => this.gec(+b.dataset.y); }); d.alt.querySelectorAll('[data-h]').forEach((b) => { b.onclick = () => this.karar(b.dataset.h); });
  }
  soyle(y, ms = 2200) { const d = this.dq.soz; d.textContent = y; d.classList.remove('hidden'); const s = this.soz = { t: 0, s: ms / 1000 }; void d.offsetWidth; d.style.animation = 'none'; void d.offsetWidth; d.style.animation = ''; return s; }
  // ==================== esir
  esirSil() { const f = this.f; if (!f) return; this.sc.remove(f.root); f.mat?.dispose?.(); this.f = null; }
  esirKoy(i) {
    this.esirSil(); this.no = kis(i, 0, Math.max(0, this.P.length - 1)); const p = this.P[this.no]; this.don = null; this.kapH = 0; this.kilitle(); this.dq.soz.classList.add('hidden'); this.soz = null;
    if (p) { const f = dusmanYap(p.kind); f.s0 = BOYU[p.kind] || 1.8; f.pos = f.root.position; f.pos.set(.2, 0, HZ - .6); f.yaw = 0; f.kind = p.kind; f.gez = 1.2; f.hx = 0; f.hz = HZ; if (f.shadow) f.shadow.visible = true; f.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); this.sc.add(f.root); this.f = f; this.bek(() => { if (this.f === f && !this.don) this.soyle(sec(SOZ[f.kind] || SOZ.kaptan)); }, 900); }
    this.yenile();
  }
  kilitle() { const k = this.kilit; k.visible = true; k.position.set(1.27, 1.32, -.60); k.rotation.set(0, 0, 0); this.kd = null; }
  gec(y) { if (this.don || this.P.length < 2) return; const n = this.P.length; this.g.sfx.play('pop'); this.don = { gec: 1 }; this.karart(true, () => { this.esirKoy((this.no + y + n) % n); this.karart(false, null, 200); }, 200); }
  kiz() { const f = this.f; f.ger = 1; f.kiz = .8; f.hz = HZ + .12; f.hx = f.pos.x; f.gez = 1.6; this.sarsil(.12); this.g.sfx.play(f.kind === 'kaptan' ? 'squeak' : 'bark'); this.g.sfx.play('gate', .4); this.soyle(sec(SOZ[f.kind] || SOZ.kaptan)); }
  // ==================== karar: kayıt hemen yapılır, gösterimi sonra
  karar(how) {
    if (this.don || !this.f) return; const r = this.eco.prisoner(this.no, how); if (!r.ok) return; this.g.ui.save?.(); const f = this.f, D = this.don = { r, how }, s = this.g.sfx; this.yenile(); this.dq.soz.classList.add('hidden'); this.k.sevin = .9; s.play('pop'); f.hx = 0; f.hz = HZ; f.ger = 0;
    this.bek(() => { this.kd = { v: 2.2, w: rnd(3, 6) }; s.play('coin'); this.kiv.emit(V(1.27, 1.0, -.5), { count: 14, color: 0xffd34a, speed: 3, life: .4, size: .16, gravity: 5 }); }, 500); // kilit düşer
    this.bek(() => { this.kapH = 1; s.play('gate'); this.sarsil(.14); this.toz.emit(V(.9, .1, -.4), { count: 12, color: 0xb0a090, speed: 1.6, life: .7, size: .45, gravity: -.3, grow: 1 }); }, 950); // kapı açılır
    this.bek(() => { f.yol = [V(.1, 0, -.4), V(.35, 0, .95)]; f.hizY = 1.7; }, 1500);
    this.bek(() => { this.soyle(sec(VEDA[how]), 1900); if (how === 'fidye') { f.vur = .28; this.cuval.visible = true; this.cv0 = 0; s.play('throw'); this.bek(() => { s.play('win'); this.paraUc(); this.k.sevin = 2; }, 350); } else { f.zipla = 1; s.play('levelup'); this.k.sevin = 2; } this.sonuc(D); }, 3250);
    if (how === 'asker') this.bek(() => { ['kilicli', 'mizrakli', 'okcu'].forEach((k, i) => { const u = Object.keys(r.al)[i % Object.keys(r.al).length], c = this.asker(UNITS[u] ? u : k, 4.2 + i * .7, 3.0 + (i % 2) * .5, -1.6); c.h = V(.75 + i * .6, 0, 1.75 + (i % 2) * .55); c.git = 1; }); }, 3500);
    this.bek(() => { f.zipla = 0; f.yol = [V(2.2, 0, 2.2), V(5.4, 0, 3.4)]; f.hizY = 2.6; for (const c of this.A) if (c.git) { c.zip = 0; c.h = V(5.6 + rnd(0, 1), 0, 3.6); c.sil = 1; } }, 6200);
    this.bek(() => { this.kapH = 0; s.play('gate', .3); this.cuval.visible = false; }, 7500); this.bek(() => { this.sn?.remove(); this.sn = null; this.esirKoy(this.no); }, 8300);
  }
  paraUc() { for (let i = 0; i < 7; i++) this.bek(() => { this.kiv.emit(V(.95, .7, 1.55), { count: 9, color: sec([0xffd34a, 0xffe9a0]), speed: 1.8, up: 3.4, life: 1, size: .15, gravity: 6, dir: { x: -1.6, z: .3, y: 0 } }); this.g.sfx.play('coin', .5); }, i * 170); }
  sonuc(D) {
    const c = this.sn = document.createElement('div'), F = D.how === 'fidye'; c.className = 'ck3-son es3-son'; c.innerHTML = `<b>${F ? 'Fidye alındı!' : 'Sana katıldı!'}</b><span class="ok-satir">${F ? this.g.panels.odulKare(D.r.al) : Object.entries(D.r.al).map(([k, n]) => `<span class="ok-kare mavi"><img src="${UNITS[k].img}" alt="${UNITS[k].ad}"><i>${n}</i></span>`).join('')}</span>`; this.ui.appendChild(c); this.g.hud?.(true);
  }
  son() { if (this.kapanis) return; this.kapanis = 1; this.karart(true, () => { this.kapat(); this.g.hud?.(true); this.g.ui.save?.(); this.bittiCb?.(); }, 240); }
  // ==================== her kare
  tik(dt) {
    if (!this.dq || !this.k) return; const t = this.t, f = this.f, D = this.don;
    this.ates.forEach((l, i) => { l.intensity = 26 + Math.sin(t * 9 + i * 2) * 3 + Math.sin(t * 23 + i) * 2; }); if (Math.random() < dt * 9) { const s = Math.random() < .5 ? -1 : 1; this.kiv.emit(V(s * 2.35 + rnd(-.08, .08), 2.8, -.3), { count: 1, color: 0xffa040, speed: .3, up: .9, life: .8, size: .10, gravity: -.6 }); }
    this.kap += (this.kapH - this.kap) * Math.min(1, dt * 3.4); this.kapi.rotation.y = -1.85 * this.kap; if (this.kd) { const k = this.kilit, p = k.position; this.kd.v -= 12 * dt; p.y += this.kd.v * dt; p.z += .8 * dt * (p.y > .1 ? 1 : 0); k.rotation.z += this.kd.w * dt; if (p.y < .12) { p.y = .12; if (this.kd.v < -1) { this.kd.v *= -.3; this.kd.w *= .4; this.g.sfx.play('drop'); } else { this.kd.v = this.kd.w = 0; k.rotation.x = -1.4; } } }
    if (this.cuval.visible) { this.cv0 = Math.min(1, this.cv0 + dt * 3.2); const p = this.cuval.position, k = this.cv0; p.set(.45 + .5 * k, Math.sin(k * Math.PI) * .9, 1.0 + .55 * k); }
    if (f) { // esir: hücrede volta atar, bazen parmaklığa gelir
      let sp = 0, hy = null; if (f.yol?.length) { const h = f.yol[0], dx = h.x - f.pos.x, dz = h.z - f.pos.z, d = Math.hypot(dx, dz); if (d < .08) f.yol.shift(); else { sp = Math.min(f.hizY, d / dt); f.pos.x += dx / d * sp * dt; f.pos.z += dz / d * sp * dt; hy = Math.atan2(dx, dz); } } else {
        if (!D) { f.kiz = Math.max(0, (f.kiz || 0) - dt); f.ger = f.kiz > 0 ? 1 : 0; if ((f.gez -= dt) < 0) { f.gez = rnd(2.2, 4.5); const on = Math.random() < .5; f.hx = rnd(-.35, .75); f.hz = on ? HZ : HZ - rnd(.4, .8); if (on && Math.random() < .35) this.soyle(sec(SOZ[f.kind] || SOZ.kaptan)); } }
        const dx = f.hx - f.pos.x, dz = f.hz - f.pos.z, d = Math.hypot(dx, dz); if (d > .05 && !(D && f.pos.z > -1)) { sp = Math.min(.9, d / dt); f.pos.x += dx / d * sp * dt; f.pos.z += dz / d * sp * dt; hy = Math.atan2(dx, dz); } }
      if (hy == null) hy = f.pos.z > 0 ? Math.atan2(this.k.pos.x - f.pos.x, this.k.pos.z - f.pos.z) * .6 : Math.sin(t * .6) * .25; f.yaw += aciFark(hy, f.yaw) * Math.min(1, dt * 7); oynat(f, dt, sp, t);
    }
    for (let i = this.A.length - 1; i >= 0; i--) { const c = this.A[i]; let sp = 0, hy = c.yaw0; if (c.h) { const dx = c.h.x - c.pos.x, dz = c.h.z - c.pos.z, d = Math.hypot(dx, dz); if (d > .06) { sp = Math.min(2.6, d / dt); c.pos.x += dx / d * sp * dt; c.pos.z += dz / d * sp * dt; hy = Math.atan2(dx, dz); } else if (c.sil) { this.sc.remove(c.root); this.A.splice(i, 1); continue; } else { hy = -.5; c.zip = 1; } } else if (D && f) hy = kis(Math.atan2(f.pos.x - c.pos.x, f.pos.z - c.pos.z), -1.7, 1.7); else hy = c.yaw0 + Math.sin(t * .5 + i * 2) * .3; c.yaw += aciFark(hy, c.yaw) * Math.min(1, dt * 5); c.root.rotation.y = c.yaw; this.g.animCat.call(this, c, dt, sp / 2.6); c.pos.y = c.zip ? Math.abs(Math.sin(t * 7 + i)) * .16 : 0; }
    const k = this.k; k.yaw += aciFark(D && f ? Math.atan2(f.pos.x - k.pos.x, f.pos.z - k.pos.z) * .55 : 1.0 + Math.sin(t * .7) * .12, k.yaw) * Math.min(1, dt * 4); this.kralTik(k, dt, 0);
    if (this.soz) { this.soz.t += dt; const d = this.dq.soz; if (this.soz.t > this.soz.s || !f) { this.soz = null; d.classList.add('hidden'); } else { const [x, y] = this.ekran(f.pos, f.s0 * 1.18); d.style.left = kis(x, 110, this.W - 110) + 'px'; d.style.top = y - 8 + 'px'; } }
    const dar = this.H / this.W < 1.75 ? 1 : 0; this.kamKoy(V(0, 2.05 - dar * .15, -.2), 10, this._yon ??= V(0, .10, 1).normalize(), dt, 5.1);
  }
  get time() { return this.t; }
  birak() { this.f?.mat?.dispose?.(); }
}
