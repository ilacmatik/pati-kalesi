// v194: Savaş Ejderi köyün göğünde (Game'e karışır): barışta arada bir kalenin çevresinde tur atar, saldırıda düşmanın en kalabalık yerine dalıp nefesini püskürtür.
// Hasarı düşman canının yüzdesidir: ejder yardım eder, savaşı tek başına bitirmez (asıl katkısı ordu gücüne eklenen paydır).
import * as THREE from 'three';
import { ejderYap, EJ_RENK } from './ejder3d.js?v=200';
import { ejEvre } from './gucYolu.js?v=200';
import { KEEP } from './data.js?v=200';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), kis = (v, a, b) => Math.max(a, Math.min(b, v)), OLCEK = .78, YUK = 7.2;
const P = V(), Y = V(), Q = V(), T = V();
export const ejVurus = (l, boss) => (boss ? .010 + .0004 * l : .05 + .003 * l); // bir nefes dokunuşu: düşman canının payı (bir dalışta en çok 3 dokunuş)
export const EjderKoy = {
  ejKoyTick(dt) {
    const e = this.eco, E = e?.w.ej, id = E?.s; if (!dt || !id || !E.d[id] || this.kalite === 'endusuk') { if (this._ejk && (!id || !E?.d[id])) this.ejKoySil(); return; }
    const K = (this._ejk ??= { bek: 20, ac: 0 }), savas = this.raid?.state === 'raid' && !this.over;
    if (!K.j) { K.bek -= dt; if (K.yuk || !(savas || K.bek <= 0) || this.paused) return; K.yuk = 1; ejderYap(id, ejEvre(E.d[id].l)).then((j) => { K.yuk = 0; if (this._ejk !== K) return j.sil(); K.j = j; K.id = id; j.root.scale.setScalar(OLCEK); j.deri.castShadow = j.zirh.castShadow = j.tac.castShadow = false; j.h.uc = j.p.uc = 1; this.ejGir(K); this.scene.add(j.root); }, () => { K.yuk = 0; K.bek = 120; }); return; }
    const j = K.j, r = j.root, ev = ejEvre(E.d[id].l); if (K.id !== id) { this.ejKoySil(); return; } if (ev !== j.e) j.evre(ev); K.t += dt; K.as -= dt; if (K.d === 'bak') return this.ejBak(K, j, dt, savas); const C = T;
    // hedef
    if (K.d === 'tur') {
      const R = savas ? 9 : 12, a = Math.atan2(r.position.x - K.mx, r.position.z - K.mz) + .55; C.set(K.mx + Math.sin(a) * R, YUK + Math.sin(K.t * .7) * .7, K.mz + Math.cos(a) * R); j.h.suz = Math.sin(K.t * .55) > .25 ? 1 : 0; j.h.cirp = 1;
      if (savas && K.as <= 0) { const m = this.yetMerkez?.(3.2); if (m && Math.hypot(m.x - r.position.x, m.z - r.position.z) > 6) { K.d = 'dal'; K.h = m.clone(); K.dt = 0; K.vur = new Map(); K.tik = 0; this.sfx.play('kukre', .5); } else K.as = .5; }
      else if (!savas && K.t > 5 && !K.bk && this.ejBakUygun()) { K.bk = 1; E.bk = Date.now(); K.d = 'bak'; K.bt = 0; K.b0 = r.position.clone(); K.yaw = r.rotation.y; K.ad = 0; }
      else if (!savas && K.t > 34) { K.d = 'git'; K.gy = Math.atan2(r.position.x - K.mx, r.position.z - K.mz); }
    } else if (K.d === 'dal') {
      K.dt += dt; const m = K.tz ? null : this.yetMerkez?.(3.2); if (m && m.distanceTo(K.h) < 6) K.h.lerp(m, Math.min(1, dt * 2)); const u = Math.hypot(K.h.x - r.position.x, K.h.z - r.position.z); C.set(K.h.x, 2.5 + Math.max(0, u - 5) * .45, K.h.z); j.h.suz = 1; if (u < 6.4 && !K.nf) { K.nf = 1; j.h.agiz = 1; j.h.par = .8; this.sfx.play(id === 'simsek' ? 'crit' : 'wave', .5); } if (K.nf) this.ejNefes(K, j, dt, E.d[id].l);
      if ((u < 1.3 && K.dt > .5) || K.dt > 6) { K.d = 'cik'; K.dt = 0; K.nf = 0; j.h.agiz = 0; j.h.par = 0; j.h.suz = 0; K.cx = r.position.x + Math.sin(r.rotation.y) * 12; K.cz = r.position.z + Math.cos(r.rotation.y) * 12; this.ejYaz(K, id); K.as = 9 - Math.min(2.5, E.d[id].l * .05); }
    } else if (K.d === 'cik') { K.dt += dt; C.set(K.cx, YUK + 1, K.cz); j.h.cirp = 1.25; if (K.dt > 1.9) { K.d = 'tur'; K.t = savas ? 0 : 20; } }
    else { C.set(K.mx + Math.sin(K.gy) * 60, 13, K.mz + Math.cos(K.gy) * 60); if (savas) K.d = 'tur'; else if (Math.hypot(r.position.x - K.mx, r.position.z - K.mz) > 40) { this.ejKoySil(); this._ejk = { bek: rnd(100, 170) }; return; } }
    // uçuş: sınırlı dönüş hızı, yumuşak tırmanış
    const dx = C.x - r.position.x, dz = C.z - r.position.z, hd = Math.atan2(dx, dz), f = Math.atan2(Math.sin(hd - r.rotation.y), Math.cos(hd - r.rotation.y)), dal = K.d === 'dal', w = kis(f * 2.2, -1.5, 1.5) * (dal ? 1.35 : 1); K.w += (w - K.w) * Math.min(1, dt * 4); r.rotation.y += K.w * dt; const hz = (K.hz += ((dal ? 9.5 : K.d === 'cik' ? 8 : 5.6) - K.hz) * Math.min(1, dt * 1.6)); r.position.x += Math.sin(r.rotation.y) * hz * dt; r.position.z += Math.cos(r.rotation.y) * hz * dt;
    const vy = kis((C.y - r.position.y) * 1.5, -6, 4.5); K.vy += (vy - K.vy) * Math.min(1, dt * 3.5); r.position.y = Math.max(1.6, r.position.y + K.vy * dt); j.h.donus = kis(-K.w * .75, -1, 1); j.h.dal = kis(-K.vy * .12, -.35, .5); j.h.bx = K.nf ? .35 : 0; j.h.by = kis(f * .5, -.5, .5); j.tik(dt);
  },
  ejGir(K) { K.mx = KEEP.x; K.mz = KEEP.z + 2; const a = rnd(0, 6.28), r = K.j.root; r.position.set(K.mx + Math.sin(a) * 24, 11, K.mz + Math.cos(a) * 24); r.rotation.y = a + Math.PI; K.d = 'tur'; K.t = 0; K.as = 2.5; K.w = K.vy = 0; K.hz = 7; K.nf = 0; },
  // ---- ekrana gelme: oyuncu köyde gezerken ejder bir kez kameraya süzülür, göz göze gelir, ekrana nefesini püskürtür ve turuna döner
  ejBakUygun() { const c = document.body.classList, E = this.eco.w.ej, R = this.raid; return Date.now() - (E.bk || 0) > EJ_BAK_ARA && R?.state === 'calm' && !R.warned && (this.eco.w.raid.next - Date.now() > 30e3 || !!this.barisVar?.()) && !this.alan && !this.paused && !this.placing && !['panel-acik', 'vk-acik', 'gelis-acik', 'alan-acik'].some((k) => c.contains(k)) && !!document.querySelector('#modal')?.classList.contains('hidden') && !window.pkDers?.(); },
  ejBak(K, j, dt, savas) {
    const r = j.root, h = j.h, cam = this.camera, u = (K.bt += dt), ss = (a, b) => { const t = kis((u - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    if (savas || this.alan) { this.ejBakBit(K, j); return; }
    // ekranda hep aynı irilikte dursun: uzaklık yakınlaştırmaya göre seçilir, fark ölçekle kapanır
    const gen = 2 * Math.tan(cam.fov * Math.PI / 360) * Math.min(cam.aspect, .8), ist = 5.9 * j.boy * OLCEK / gen, d0 = kis(ist, 11, this._cz * .74), geri = ss(4.5, 4.95) * .10 - ss(4.95, 5.3) * .24 + ss(6.5, 7.1) * .14, d = d0 * (1 + geri), gel = ss(0, 2.7), git = ss(7.5, 10), olc = d0 / ist;
    P.set(0, 0, -1).transformDirection(cam.matrixWorld); Y.set(0, 1, 0).transformDirection(cam.matrixWorld); const H = d * Math.tan(cam.fov * Math.PI / 360); Q.copy(cam.position).addScaledVector(P, d).addScaledVector(Y, H * (-.20 + Math.sin(u * 2.1) * .018)); T.set(1, 0, 0).transformDirection(cam.matrixWorld); Q.addScaledVector(T, H * Math.sin(u * .9) * .03 * (1 - git));
    if (git > 0 && !K.b1) { K.b1 = V(K.mx + Math.sin(K.yaw) * 13, YUK + 2, K.mz + Math.cos(K.yaw) * 13); }
    r.position.lerpVectors(K.b0, Q, gel); r.position.addScaledVector(T, Math.sin(gel * Math.PI) * 2.2); if (git > 0) r.position.lerp(K.b1, git); r.scale.setScalar(OLCEK * (1 + (olc - 1) * gel * (1 - git)));
    // gövde kameraya döner; hafif aşağıdan bakar ki yüzü ve açık kanatları görünsün
    const bw = ss(.7, 2.5) * (1 - ss(7.4, 8.7)), M = (K.M ??= new THREE.Matrix4()), q1 = (K.q1 ??= new THREE.Quaternion()), q2 = (K.q2 ??= new THREE.Quaternion()), z = K.zv ??= V(), y = K.yv ??= V(); z.copy(P).negate().addScaledVector(Y, -.16).normalize(); y.copy(Y).addScaledVector(z, -Y.dot(z)).normalize(); M.makeBasis(T.crossVectors(y, z), y, z); q2.setFromRotationMatrix(M); q1.setFromAxisAngle(z.set(0, 1, 0), K.yaw); r.quaternion.slerpQuaternions(q1, q2, bw);
    const nf = u > 4.95 && u < 6.5; h.uc = 1; h.cirp = u < 2.4 ? 1.1 : .82; h.suz = u > .8 && u < 1.7 ? 1 : 0; h.dal = 0; h.donus = Math.sin(gel * Math.PI) * .6; h.bx = u > 4.4 && u < 4.95 ? -.35 : u > 2.4 && !nf ? .16 : 0; h.by = u > 2.9 && u < 3.5 ? .34 : u > 3.5 && u < 4.2 ? -.30 : 0; h.agiz = nf ? 1 : u > 4.4 && u < 4.95 ? .25 : 0; h.par = u > 4.3 && u < 6.4 ? .9 : 0; h.sev = u > 6.6 && u < 7.6 ? .7 : 0;
    if (K.ad < 1 && u > .5) { K.ad = 1; this.sfx.play('wave', .5); } if (K.ad < 2 && u > 2.7) { K.ad = 2; this.sfx.play('mir', .8); } if (K.ad < 3 && u > 4.4) { K.ad = 3; this.sfx.play('kukre', .9); }
    j.tik(dt);
    if (K.ad < 4 && nf) { K.ad = 4; if (!document.body.classList.contains('panel-acik') && !document.hidden) { j.agizYeri(P); const p = P.project(cam); ekranNefesi(j.id, (p.x * .5 + .5) * innerWidth, (-p.y * .5 + .5) * innerHeight); this.sfx.play(j.id === 'simsek' ? 'crit' : 'wave', .8); navigator.vibrate?.([30, 30, 90]); } }
    if (nf) this.shake = Math.max(this.shake, .05); if (u > 10) this.ejBakBit(K, j);
  },
  ejBakBit(K, j) { const r = j.root, h = j.h; r.rotation.set(0, K.yaw, 0); r.scale.setScalar(OLCEK); Object.assign(h, { suz: 0, agiz: 0, par: 0, sev: 0, bx: 0, by: 0, donus: 0, dal: 0 }); K.w = K.vy = 0; K.hz = 5; K.d = 'tur'; K.t = 12; K.b1 = null; },
  ejKoySil() { const K = this._ejk; K?.j?.sil(); this._ejk = null; },
  ejNefes(K, j, dt, lv) {
    const id = j.id, c = EJ_RENK[id][3], b = j.boy * OLCEK; j.agizYeri(P); j.agizYon(Y); Y.y = Math.min(Y.y, -.45); Y.normalize(); const u = kis(-P.y / Y.y, 0, 5.5); Q.copy(P).addScaledVector(Y, u); Q.y = .1; const n = Math.floor(dt * 70 + Math.random());
    if (id === 'simsek') { const q = P.clone(); for (let d = 0; d < 1; d += .05) { q.lerpVectors(P, Q, d); q.x += rnd(-.18, .18); q.z += rnd(-.18, .18); this.sparks.emit(q, { count: 1, color: Math.random() < .5 ? 0xffe95a : 0xffffff, speed: .1, life: .08, size: .2, gravity: 0, jitter: 0 }); } }
    else (Math.random() < .6 ? this.parts : this.sparks).emit(P, { count: n, color: id === 'ates' ? (Math.random() < .5 ? 0xff7a1a : 0xffc040) : Math.random() < .5 ? 0x8fe0ff : 0xffffff, speed: 11, up: 0, upVar: .12, spread: .12, dir: Y, life: .5, size: .26 * b + .08, gravity: 0, grow: 3, drag: .8, jitter: .08 });
    if (id !== 'simsek') (Math.random() < .6 ? this.parts : this.sparks).emit(Q, { count: Math.max(1, n >> 1), color: c, speed: 2, up: .9, life: .6, size: .34, gravity: -1.5, grow: 1, jitter: 1.3 });
    if ((K.tik -= dt) > 0) return; K.tik = .22; const R = 1.9 + .9 * b, L = this.mice.filter((m) => !m.dead && !m.hidden && Math.hypot(m.pos.x - Q.x, m.pos.z - Q.z) < R && (K.vur.get(m) || 0) < 3);
    if (id === 'simsek' && L.length) { const a = L[0], z = this.mice.filter((m) => !m.dead && !m.hidden && !L.includes(m) && (K.vur.get(m) || 0) < 3).sort((x, y) => x.pos.distanceToSquared(a.pos) - y.pos.distanceToSquared(a.pos)).slice(0, 3).filter((m) => m.pos.distanceTo(a.pos) < 6); let o = a; for (const m of z) { for (let d = 0; d <= 1; d += .08) this.sparks.emit(Q.lerpVectors(o.pos, m.pos, d).setY(.7 + rnd(-.15, .15)), { count: 1, color: 0xffe95a, speed: .1, life: .16, size: .18, gravity: 0, jitter: .1 }); o = m; L.push(m); } }
    for (const m of L.slice(0, 9)) { K.vur.set(m, (K.vur.get(m) || 0) + 1); if (id === 'buz') m.ejY = this.time + 3; this.hurt(m, Math.max(1, Math.round((m.maxHp || m.hp) * ejVurus(lv, m.boss))), r0(j), false, .2, true); } if (L.length) { this.shake = Math.max(this.shake, .07); K.say = Math.max(K.say || 0, K.vur.size); }
  },
  ejYaz(K, id) { const n = K.vur?.size || 0; if (!n || !this.yetYaz || K.yaz === this.raid?.n) return; K.yaz = this.raid?.n; /* her saldırıda bir kez yazar */ const E = this.eco.w.ej; if (!E.vs && this.ui.vidKart) { E.vs = 1; this.ui.vidKart('ej-savas', 'Ejderin savaşta!', 'Her saldırıda krallığını savunacak', { sinif: 'savas' }); return; } this.yetYaz({ img: `img/y/ej-${id}.webp` }, { ad: 'Ejderin daldı' }, `${n} düşmanı ${id === 'ates' ? 'yaktı' : id === 'buz' ? 'yavaşlattı' : 'çarptı'}`); },
};
const r0 = (j) => j.root.position;
const EJ_BAK_ARA = 3 * 3600e3; // en az üç saatte bir; oyun açıkken de tekrar etmez
// nefes ekranı kaplar: ağızdan cama doğru büyüyen kıvılcım yumakları; dokunmaları engellemez, kendiliğinden silinir
const TON = { ates: ['255,244,190', '255,170,50', '240,70,16'], buz: ['255,255,255', '170,228,255', '90,170,240'], simsek: ['255,255,240', '255,234,120', '160,110,255'] };
export function ekranNefesi(id, ax, ay) {
  const az = matchMedia?.('(prefers-reduced-motion: reduce)').matches, c = document.createElement('canvas'), S = .5, W = (c.width = Math.ceil(innerWidth * S)), H = (c.height = Math.ceil(innerHeight * S)), x = c.getContext('2d'); if (!x) return; c.className = 'ej-nefes'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); ax *= S; ay *= S;
  // alev yumağı: tek yuvarlak değil, dört beş lekenin birleşimi; kenarı yumuşak, içi dolgun
  const yumak = (k, o) => { const q = document.createElement('canvas'); q.width = q.height = 96; const y = q.getContext('2d'); for (let i = 0; i < 6; i++) { const a = i * 1.05 + o, R = i ? 15 : 0, X = 48 + Math.cos(a) * R * 1.25, Y_ = 48 + Math.sin(a) * R, w = i ? 21 + (i % 3) * 4 : 32, g = y.createRadialGradient(X, Y_, 0, X, Y_, w); g.addColorStop(0, `rgba(${k},.85)`); g.addColorStop(.55, `rgba(${k},.55)`); g.addColorStop(1, `rgba(${k},0)`); y.fillStyle = g; y.fillRect(0, 0, 96, 96); } return q; }, top = [0, 1, 2].map((n) => [yumak(TON[id][n], 0), yumak(TON[id][n], .6)]), L = [], B = Math.hypot(W, H); let t0 = 0, son = 0, biriken = 0, simsek = null, sT = 0;
  const ciz = (now) => {
    t0 ||= now; const t = (now - t0) / 1000, dt = Math.min(.05, son ? (now - son) / 1000 : .016); son = now; if (t > 2.5) { c.remove(); return; } requestAnimationFrame(ciz); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); const g = Math.min(1, t / .35) * Math.min(1, Math.max(0, (2.3 - t) / .9)), v = x.createRadialGradient(ax, ay, B * .05, ax, ay, B * .85); v.addColorStop(0, `rgba(${TON[id][1]},${.30 * g})`); v.addColorStop(1, `rgba(${TON[id][2]},${(id === 'simsek' ? .30 : .42) * g})`); x.fillStyle = v; x.fillRect(0, 0, W, H); if (az) return;
    if (t < 1.3) { biriken += dt * (id === 'simsek' ? 26 : 210); while (biriken > 1) { biriken--; const a = Math.random() * 6.283, h = .2 + Math.random() * 1.15; L.push({ a, h, t: 0, y: .62 + Math.random() * .4, b: .5 + Math.random() * .7, d: (Math.random() - .5) * 2 }); } }
    // geriden öne: eskiler (dışta, koyu) altta, yeniler (ağızda, sıcak) üstte
    for (let i = L.length - 1; i >= 0; i--) { L[i].t += dt; if (L[i].t >= L[i].y) L.splice(i, 1); } for (let i = 0; i < L.length; i++) { const p = L[i], k = p.t / p.y, e = k * k * .8 + k * .2, R = e * B * .60 * p.h, s_ = (9 + e * B * .30 * p.b), q = p.a + p.d * k * .5; x.globalAlpha = Math.min(1, k * 8) * Math.min(1, (1 - k) * 2.2) * (id === 'simsek' ? .5 : .92); const n = k < .24 ? 0 : k < .58 ? 1 : 2; x.setTransform(Math.cos(q), Math.sin(q), -Math.sin(q), Math.cos(q), ax + Math.cos(q) * R, ay + Math.sin(q) * R - (id === 'ates' ? e * H * .05 : 0)); x.drawImage(top[n][i & 1], -s_ * .95, -s_ * .5, s_ * 1.9, s_); if (n && k < .85) { x.globalAlpha *= .6 * (1 - k); x.drawImage(top[n - 1][i & 1], -s_ * .75, -s_ * .26, s_ * 1.15, s_ * .52); } } x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1;
    x.globalCompositeOperation = 'lighter'; if (id === 'simsek' && t < 1.5) { if ((sT -= dt) <= 0) { sT = .36; simsek = Array.from({ length: 5 }, (_, i) => { const a = i / 5 * 6.283 + Math.random(), P = [[ax, ay]]; for (let k = 1; k < 12; k++) { const R = k / 11 * B * .75, q = a + (Math.random() - .5) * .34; P.push([ax + Math.cos(q) * R, ay + Math.sin(q) * R]); } return P; }); } const m = Math.max(0, sT / .36); for (const [w, r_, o] of [[9, TON[id][2], .35], [4, TON[id][1], .7], [1.6, TON[id][0], 1]]) { x.strokeStyle = `rgba(${r_},${o * m})`; x.lineWidth = w; x.lineJoin = 'round'; x.beginPath(); for (const P of simsek) P.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); } }
    if (id === 'buz') { const m = Math.min(1, t / .8) * Math.min(1, Math.max(0, (2.5 - t) / .8)); x.globalCompositeOperation = 'source-over'; const f = x.createRadialGradient(W / 2, H / 2, B * .24, W / 2, H / 2, B * .55); f.addColorStop(0, 'rgba(235,250,255,0)'); f.addColorStop(1, `rgba(235,250,255,${.85 * m})`); x.fillStyle = f; x.fillRect(0, 0, W, H); }
  }; requestAnimationFrame(ciz);
}
