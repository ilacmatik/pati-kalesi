// v175: ahırların solundaki otlak: inekler ve koyunlar burada otlar, ara sıra yoldan ahıra girip çıkar
import * as THREE from 'three';
import { MERA, OYUN_YERI } from './data.js?v=195';
import { merge, P, B, C, S, K, T, mesh, vcMat } from './models.js?v=195';
import { BUILD_SIZE } from './buildings3d.js?v=195';
const rnd = (a, b) => a + Math.random() * (b - a), hy = Math.hypot, PI = Math.PI;
export const meraIc = (k = .82) => { const a = rnd(0, 6.283), d = Math.sqrt(Math.random()) * k; return [MERA.x + Math.cos(a) * d * MERA.rx, MERA.z + Math.sin(a) * d * MERA.rz]; };
export const Mera = {
  meraYakin(p) { return hy(p.x - MERA.x, p.z - MERA.z) < 17; },
  meraKur(var_) {
    if (this._mr) { for (const m of this._mr) { this.scene.remove(m); m.geometry.dispose(); } this._mr = null; } if (!var_) return; let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, p = [];
    for (let i = 0; i < 60; i++) { const a = i / 60 * PI * 2; for (const k of [.35, .7, 1.02]) { this.world.acikla(MERA.x + Math.cos(a) * MERA.rx * k, MERA.z + Math.sin(a) * MERA.rz * k, .7); this.world.calGizle(MERA.x + Math.cos(a) * MERA.rx * k, MERA.z + Math.sin(a) * MERA.rz * k, .8); } }
    // parlak yeşil çayır: kenarı yumuşak
    if (!this._mrD) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 34, 64, 64, 63); g.addColorStop(0, '#fff'); g.addColorStop(.75, '#ddd'); g.addColorStop(1, '#000'); x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = this.world.yardTex.clone(); t.repeat.set(3, 2.4); t.needsUpdate = true; this._mrD = new THREE.MeshLambertMaterial({ map: t, alphaMap: new THREE.CanvasTexture(c), color: 0xd4ff86, emissive: 0x2c5a08, emissiveIntensity: .55, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }); }
    const ot = new THREE.Mesh(new THREE.PlaneGeometry(MERA.rx * 2.35, MERA.rz * 2.35).rotateX(-PI / 2), this._mrD); ot.position.set(MERA.x, .0125, MERA.z); ot.receiveShadow = true; ot.renderOrder = 1.4; this.scene.add(ot);
    // gür otlar ve kır çiçekleri
    for (let i = 0; i < (this.hafif ? 90 : 210); i++) { const a = R() * 6.283, d = Math.sqrt(R()), x = MERA.x + Math.cos(a) * d * MERA.rx * .98, z = MERA.z + Math.sin(a) * d * MERA.rz * .98; for (let j = 0; j < 3; j++) p.push(P(K(.035, .2 + R() * .2, 3), [0x7ccf3a, 0x96e04a, 0x5fb52e][j], [x + (R() - .5) * .22, .12, z + (R() - .5) * .18], [(R() - .5) * .5, R() * 3, (R() - .5) * .5])); if (i % 7 === 0) p.push(P(new THREE.SphereGeometry(.07, 5, 3), [0xffffff, 0xffe066, 0xff9ec4][i % 3], [x + .1, .25, z], [0, 0, 0], [1, .6, 1]), P(new THREE.SphereGeometry(.03, 4, 2), 0xffb02a, [x + .1, .29, z])); }
    // çit: ahır tarafında geniş kapı
    const n = 34, N = [], g0 = Math.atan2((MERA.kapi[1] - MERA.z) / MERA.rz, (MERA.kapi[0] - MERA.x) / MERA.rx); for (let i = 0; i <= n; i++) { const a = g0 + .24 + i / n * (PI * 2 - .48); N.push([MERA.x + Math.cos(a) * (MERA.rx + .35), MERA.z + Math.sin(a) * (MERA.rz + .35)]); }
    N.forEach(([x, z], i) => { p.push(P(C(.075, .09, .85, 6), 0xa8713a, [x, .42, z]), P(new THREE.SphereGeometry(.085, 6, 4), 0xe2b77a, [x, .86, z])); if (!i) return; const [a, b] = N[i - 1], d = hy(x - a, z - b), y = Math.atan2(x - a, z - b); for (const h of [.34, .64]) p.push(P(B(.06, .09, d + .04), 0xc98f50, [(x + a) / 2, h, (z + b) / 2], [0, y, 0])); });
    // yalak, ot balyaları, gölgelik ağaç
    p.push(P(B(1.7, .34, .6), 0x8a5a35, [MERA.x - 1.2, .2, MERA.z - 2.4]), P(B(1.5, .04, .42), 0x6fd0f2, [MERA.x - 1.2, .36, MERA.z - 2.4])); for (const [x, z, r] of [[2.6, -2.2, .3], [3.3, -1.6, 1.1]]) p.push(P(C(.36, .36, .62, 14), 0xf0cf6a, [MERA.x + x, .36, MERA.z + z], [PI / 2, 0, r]), P(T(.36, .025, 4, 14), 0xb98a3a, [MERA.x + x, .36, MERA.z + z], [0, r, 0]));
    const m = mesh(merge(p), vcMat()); m.receiveShadow = true; this.scene.add(m); this._mr = [ot, m];
  },
  // inek: çayırda otlar, dolaşır; ara sıra kapıdan çıkıp yoldan ahıra girer, dinlenip döner
  inekAdim(c, r, dt) {
    const u = c.userData, p = c.position; u.ev ??= rnd(25, 110); u.t = (u.t ?? rnd(0, 3)) - dt; let hx = null, hz = 0, hiz = .4;
    if (u.hal === 'ic') { c.visible = false; if ((u.ev -= dt) <= 0) { u.hal = 'don'; u.yi = 0; u.yol = this.inekYol(r).reverse(); p.set(u.yol[0].x, 0, u.yol[0].z); c.visible = true; } return; }
    if (u.hal === 'git' || u.hal === 'don') { const h = u.yol[u.yi]; hiz = .85; if (!h) { if (u.hal === 'git') { u.hal = 'ic'; u.ev = rnd(14, 30); return; } u.hal = null; u.ev = rnd(60, 150); u.t = 0; } else if (hy(h.x - p.x, h.z - p.z) < .35) u.yi++; else { hx = h.x; hz = h.z; } }
    else { if ((u.ev -= dt) <= 0) { u.hal = 'git'; u.yi = 0; u.yol = this.inekYol(r); }
      if (u.t <= 0) { if (u.durum === 'yuru' || Math.random() < .35) { u.durum = 'otla'; u.t = rnd(5, 11); } else { u.durum = 'yuru'; [u.hx, u.hz] = meraIc(.78); u.t = 20; } }
      if (u.durum === 'yuru') { if (hy(u.hx - p.x, u.hz - p.z) < .15) { u.durum = 'otla'; u.t = rnd(5, 11); } else { hx = u.hx; hz = u.hz; } }
      for (const o of this._inek || []) if (o !== c && o.visible && !o.userData.hal) { const ox = p.x - o.position.x, oz = p.z - o.position.z, d = hy(ox, oz); if (d < 1.35 && d > .001) { p.x += ox / d * (1.35 - d) * .3; p.z += oz / d * (1.35 - d) * .3; } } }
    let yur = 0; if (hx !== null) { const dx = hx - p.x, dz = hz - p.z, d = hy(dx, dz); let f = Math.atan2(dx, dz) - c.rotation.y; f = Math.atan2(Math.sin(f), Math.cos(f)); c.rotation.y += f * Math.min(1, dt * 2.6); if (Math.abs(f) < .6) { const v = Math.min(hiz * dt, d); p.x += Math.sin(c.rotation.y) * v; p.z += Math.cos(c.rotation.y) * v; yur = 1; } }
    const t = this.time, h = u.head; if (h) { const a = !yur && u.durum === 'otla' ? .75 + Math.sin(t * 3 + u.ph) * .06 : Math.sin(t * .7 + u.ph) * .08; h.rotation.x += (a - h.rotation.x) * Math.min(1, dt * 3); } if (u.tail) u.tail.rotation.z = Math.sin(t * 2.2 + u.ph) * .35; if (u.body) u.body.position.y = yur ? Math.abs(Math.sin(t * 6 + u.ph)) * .03 : 0;
  },
  inekYol(r) { const k = { x: MERA.kapi[0], z: MERA.kapi[1] }, L = this.yolTarif?.(k, r.pos, 0, (BUILD_SIZE.ahir || 1.6) + .2) || [new THREE.Vector3(r.pos.x, 0, r.pos.z + 1.9)]; return [new THREE.Vector3(k.x - 1.2, 0, k.z + .5), new THREE.Vector3(k.x, 0, k.z), ...L]; },
};
