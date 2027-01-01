// v194: Savaş Ejderi köyün göğünde (Game'e karışır): barışta arada bir kalenin çevresinde tur atar, saldırıda düşmanın en kalabalık yerine dalıp nefesini püskürtür.
// Hasarı düşman canının yüzdesidir: ejder yardım eder, savaşı tek başına bitirmez (asıl katkısı ordu gücüne eklenen paydır).
import * as THREE from 'three';
import { ejderYap, EJ_RENK } from './ejder3d.js?v=194';
import { ejEvre } from './gucYolu.js?v=194';
import { KEEP } from './data.js?v=194';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), kis = (v, a, b) => Math.max(a, Math.min(b, v)), OLCEK = .78, YUK = 7.2;
const P = V(), Y = V(), Q = V(), T = V();
export const ejVurus = (l, boss) => (boss ? .010 + .0004 * l : .05 + .003 * l); // bir nefes dokunuşu: düşman canının payı (bir dalışta en çok 3 dokunuş)
export const EjderKoy = {
  ejKoyTick(dt) {
    const e = this.eco, E = e?.w.ej, id = E?.s; if (!dt || !id || !E.d[id] || this.kalite === 'endusuk') { if (this._ejk && (!id || !E?.d[id])) this.ejKoySil(); return; }
    const K = (this._ejk ??= { bek: 20, ac: 0 }), savas = this.raid?.state === 'raid' && !this.over;
    if (!K.j) { K.bek -= dt; if (K.yuk || !(savas || K.bek <= 0) || this.paused) return; K.yuk = 1; ejderYap(id, ejEvre(E.d[id].l)).then((j) => { K.yuk = 0; if (this._ejk !== K) return j.sil(); K.j = j; K.id = id; j.root.scale.setScalar(OLCEK); j.deri.castShadow = j.zirh.castShadow = j.tac.castShadow = false; j.h.uc = j.p.uc = 1; this.ejGir(K); this.scene.add(j.root); }, () => { K.yuk = 0; K.bek = 120; }); return; }
    const j = K.j, r = j.root, ev = ejEvre(E.d[id].l); if (K.id !== id) { this.ejKoySil(); return; } if (ev !== j.e) j.evre(ev); K.t += dt; K.as -= dt; const C = T;
    // hedef
    if (K.d === 'tur') {
      const R = savas ? 9 : 12, a = Math.atan2(r.position.x - K.mx, r.position.z - K.mz) + .55; C.set(K.mx + Math.sin(a) * R, YUK + Math.sin(K.t * .7) * .7, K.mz + Math.cos(a) * R); j.h.suz = Math.sin(K.t * .55) > .25 ? 1 : 0; j.h.cirp = 1;
      if (savas && K.as <= 0) { const m = this.yetMerkez?.(3.2); if (m && Math.hypot(m.x - r.position.x, m.z - r.position.z) > 6) { K.d = 'dal'; K.h = m.clone(); K.dt = 0; K.vur = new Map(); K.tik = 0; this.sfx.play('kukre', .5); } else K.as = .5; }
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
