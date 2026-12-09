// Dünya: zemin, yollar, kale çiti (3 seviye), kapı, bahçe süsleri
import * as THREE from 'three';
import { merge, P, S, C, B, K, T, vcMat, treeGeo, bushGeo, rockGeo, yarnGeo } from './models.js';

export const FENCE = { x0: -7, x1: 7, z0: -6, z1: 6 };
export const GATE = { x: 2, half: 1.2 };            // kuzey kenarda (fareler buradan gelir)
export const TEZ = { x: -3, half: 1.1 };            // güney kenarda tezgah boşluğu
export const ENEMY_PATH = [[4, -30], [5.5, -23], [2, -18], [4.5, -13], [2.6, -9.6], [2, -7.4]];
export const KITTEN_PATH = [[-3, 7.1], [-3.5, 8.2], [-4.4, 9.2], [-5.6, 10], [-7, 10.8], [-9, 11.8], [-12, 13.5]];
export const LEVELS = [
  { ad: 'Karton Kale', gateHp: 120, img: 'img/kale-karton.jpg' },
  { ad: 'Tahta Kale', gateHp: 260, img: 'img/kale-tahta.jpg' },
  { ad: 'Taş Kale', gateHp: 450, img: 'img/kale-tas.jpg' },
];

function tex(loader, url, rep) {
  const t = loader.load(url); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function edgeAlpha() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 4; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 64, 0);
  g.addColorStop(0, '#000'); g.addColorStop(.3, '#fff'); g.addColorStop(.7, '#fff'); g.addColorStop(1, '#000');
  x.fillStyle = g; x.fillRect(0, 0, 64, 4); const t = new THREE.CanvasTexture(c); return t;
}
function ribbon(points, width, mat, y = .015) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  const n = Math.max(20, Math.round(curve.getLength() * 2)), pos = [], uv = [], idx = [];
  let dist = 0, prev = curve.getPoint(0);
  for (let i = 0; i <= n; i++) {
    const p = curve.getPoint(i / n), t = curve.getTangent(i / n); dist += p.distanceTo(prev); prev = p;
    const nx = -t.z, nz = t.x, w = width * (i === 0 || i === n ? .8 : 1) / 2;
    pos.push(p.x + nx * w, y, p.z + nz * w, p.x - nx * w, y, p.z - nz * w); uv.push(0, dist / width, 1, dist / width);
    if (i < n) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.renderOrder = 0; return { mesh: m, curve };
}

// ---------- çit parçası geometrileri (1 birim uzunluk, x ekseni boyunca) ----------
function segGeo(level, v) {
  if (level === 0) { // karton kutular
    const h = .72 + v * .14, tan = [0xc99a63, 0xd2a56e, 0xbf8f58][Math.floor(v * 3) % 3];
    return merge([P(B(.97, h, .6), tan, [0, h / 2, 0]), P(B(.97, .012, .16), 0xe6c690, [0, h + .006, 0]), P(B(.16, h * .98, .612), 0xe6c690, [.2, h / 2, 0]),
      P(B(.22, .14, .62), 0x6d4a2a, [-.22, h * .6, 0]), P(B(.97, .05, .63), 0xa77c48, [0, .025, 0])]);
  }
  if (level === 1) { // ahşap kazık çit
    const p = [P(B(1, .1, .07), 0x6b4428, [0, .38, -.13]), P(B(1, .1, .07), 0x6b4428, [0, 1.0, -.13])];
    for (let i = 0; i < 3; i++) {
      const h = 1.25 + ((v * 7 + i * 3.3) % 1) * .2, col = (i + Math.floor(v * 4)) % 2 ? 0x8a5a35 : 0x9b6a40;
      p.push(P(C(.13, .15, h, 7), col, [-.33 + i * .33, h / 2, 0]), P(K(.14, .3, 7), col, [-.33 + i * .33, h + .15, 0]));
    }
    return merge(p);
  }
  // taş sur
  const g = [0xaaa69d, 0xb4b0a6, 0x9f9b92][Math.floor(v * 3) % 3];
  return merge([P(B(1.0, 1.15, .66), g, [0, .575, 0]), P(B(1.01, .035, .67), 0x8b877f, [0, .4, 0]), P(B(1.01, .035, .67), 0x8b877f, [0, .8, 0]),
    P(B(.42, .34, .68), g, [-.25, 1.32, 0]), P(B(.035, .4, .67), 0x8b877f, [.2, .2, 0]), P(B(.035, .4, .67), 0x8b877f, [-.15, .6, 0])]);
}
function cornerGeo(level) {
  if (level === 0) return merge([P(B(1.1, .9, 1.1), 0xc39159, [0, .45, 0]), P(B(.9, .7, .9), 0xd2a56e, [0, 1.25, 0], [0, .3, 0]), P(B(.2, .7, .92), 0xe6c690, [0, 1.25, 0], [0, .3, 0]),
    P(C(.025, .025, 1.1, 5), 0x7a4e2a, [0, 2.15, 0]), P(B(.45, .28, .02), 0x2b4fa8, [.23, 2.5, 0]), P(S(.05, 6, 4), 0xf2c14e, [0, 2.72, 0])]);
  if (level === 1) return merge([P(C(.3, .34, 1.9, 8), 0x7d5030, [0, .95, 0]), P(K(.36, .5, 8), 0x7d5030, [0, 2.15, 0]),
    P(C(.025, .025, .9, 5), 0x5a3a20, [0, 2.6, 0]), P(B(.45, .28, .02), 0x2b4fa8, [.23, 2.9, 0])]);
  return merge([P(C(.75, .8, 2.0, 14), 0xa9a59c, [0, 1.0, 0]), P(C(.85, .85, .25, 14), 0x9b978e, [0, 2.1, 0]), P(K(.95, 1.0, 14), 0x3d5fb0, [0, 2.75, 0]),
    P(C(.025, .025, .8, 5), 0x5a3a20, [0, 3.5, 0]), P(B(.45, .28, .02), 0xf2c14e, [.23, 3.75, 0])]);
}
function pillarGeo(level) {
  if (level === 0) return merge([P(B(.62, 1.4, .7), 0xc39159, [0, .7, 0]), P(B(.64, .14, .72), 0xe6c690, [0, 1.1, 0])]);
  if (level === 1) return merge([P(C(.24, .27, 1.9, 8), 0x7d5030, [0, .95, 0]), P(K(.28, .4, 8), 0x7d5030, [0, 2.1, 0])]);
  return merge([P(B(.8, 2.1, .85), 0xa9a59c, [0, 1.05, 0]), P(B(.9, .3, .95), 0x9b978e, [0, 2.2, 0]), P(B(.3, .3, .95), 0xa9a59c, [0, 2.5, 0])]);
}
function leafGeo(level, dir) { // dir: +1 sol kanat (menteşe solda), -1 sağ kanat
  const o = .575 * dir;
  if (level === 0) return merge([P(B(1.15, .9, .08), 0xd2a56e, [o, .45, 0]), P(B(1.1, .08, .09), 0xe6c690, [o, .45, 0], [0, 0, .65]), P(B(1.1, .08, .09), 0xe6c690, [o, .45, 0], [0, 0, -.65])]);
  if (level === 1) {
    const p = [P(B(1.15, .1, .11), 0x5f3c22, [o, .45, -.05]), P(B(1.15, .1, .11), 0x5f3c22, [o, 1.05, -.05]), P(B(1.2, .1, .11), 0x5f3c22, [o, .75, -.05], [0, 0, .7 * dir])];
    for (let i = 0; i < 4; i++) p.push(P(B(.27, 1.3, .08), i % 2 ? 0x9b6a40 : 0x8a5a35, [o + (-.43 + i * .287) * dir, .65, 0]));
    return merge(p);
  }
  return merge([P(B(1.15, 1.6, .12), 0x6e4529, [o, .8, 0]), P(B(1.16, .08, .14), 0x3d3d44, [o, .4, 0]), P(B(1.16, .08, .14), 0x3d3d44, [o, 1.2, 0]), P(S(.06, 6, 4), 0xc9a24a, [o - .4 * dir, .8, .07])]);
}

export class World {
  constructor(scene) {
    this.scene = scene;
    const L = new THREE.TextureLoader();
    // zemin
    const grass = tex(L, 'img/cim.jpg', 30);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshLambertMaterial({ map: grass, color: 0xe4f2cf }));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -8); ground.receiveShadow = true; scene.add(ground);
    const inner = tex(L, 'img/cim.jpg', 4); inner.repeat.set(3.5, 3);
    const yard = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), new THREE.MeshLambertMaterial({ map: inner, color: 0xbff59a }));
    yard.rotation.x = -Math.PI / 2; yard.position.y = .008; yard.receiveShadow = true; scene.add(yard);
    // yollar
    const dirt = tex(L, 'img/toprak.jpg', 1); dirt.repeat.set(1, 1);
    const pathMat = new THREE.MeshLambertMaterial({ map: dirt, alphaMap: edgeAlpha(), transparent: true, depthWrite: false, color: 0xf2dcc0, polygonOffset: true, polygonOffsetFactor: -1 });
    const ep = ribbon(ENEMY_PATH, 2.6, pathMat); this.enemyCurve = ep.curve; scene.add(ep.mesh);
    scene.add(ribbon(KITTEN_PATH, 1.5, pathMat, .014).mesh);
    this.colliders = []; // {x,z,r}
    this.buildProps();
    this.fence = null; this.level = 0; this.anims = [];
    this.gate = new THREE.Group(); scene.add(this.gate);
    this.buildFence(0, false);
  }

  buildProps() {
    const s = this.scene, mat = vcMat();
    const put = (geo, x, z, r, rot = 0, sc = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, 0, z); m.rotation.y = rot; m.scale.setScalar(sc); m.castShadow = true; m.receiveShadow = true; s.add(m); if (r) this.colliders.push({ x, z, r: r * sc }); return m; };
    const trees = [[-11, -10], [-13, -3], [-12, 4], [-15, -16], [-8, -16], [11, -6], [12, 2], [13, -14], [10, 9], [-14, 12], [-4, -22], [12, -24], [-9, -26], [17, -19], [-18, -6], [18, 5], [3, 14], [9, 15], [-18, 18]];
    trees.forEach(([x, z], i) => put(treeGeo(i + 1), x, z, .6, i, .9 + (i % 3) * .15));
    const bushes = [[-8.5, -7.5], [-8.6, 7.2], [8.8, 7], [8.6, -8], [-2, -9.5], [7, -12], [-6, -13], [9.5, -1], [-9.5, 1], [0, 9.5], [6, 10.5], [-5, 13], [14, -9], [-16, 0], [6.5, -18]];
    bushes.forEach(([x, z], i) => put(bushGeo(i + 3), x, z, .45, i));
    const rocks = [[-1, -12], [9, -16], [-10, -20], [7.5, 4], [-6, 9], [15, 0], [-14, 7], [2, -20]];
    rocks.forEach(([x, z], i) => put(rockGeo(i + 7), x, z, .45, i, .9 + (i % 2) * .4));
    const yarn = yarnGeo(.18);
    [[8.2, -3], [-8, -3.5], [5.5, 8.5]].forEach(([x, z], i) => { const m = new THREE.Mesh(yarn, mat); m.position.set(x, .18, z); m.rotation.set(i, i * 2, 0); m.castShadow = true; s.add(m); });
    // bahçe tahta çiti (uzak kenarlar)
    const plank = merge([P(B(1.0, 2.6, .12), 0xc49a6c, [0, 1.3, 0]), P(K(.5, .3, 4), 0xc49a6c, [0, 2.75, 0], [0, Math.PI / 4, 0], [1, 1, .17]), P(B(1.02, .12, .14), 0x9c7550, [0, .6, -.05]), P(B(1.02, .12, .14), 0x9c7550, [0, 2.0, -.05])]);
    const n1 = 52, n2 = 52, im = new THREE.InstancedMesh(plank, mat, n1 + n2), m4 = new THREE.Matrix4();
    for (let i = 0; i < n1; i++) im.setMatrixAt(i, m4.makeTranslation(-24 + i * 1.02, 0, -34));
    for (let i = 0; i < n2; i++) { m4.makeRotationY(Math.PI / 2); m4.setPosition(-24, 0, -34 + i * 1.02); im.setMatrixAt(n1 + i, m4); }
    im.castShadow = true; im.receiveShadow = true; s.add(im);
  }

  // ---------- kale çiti ----------
  fencePlan() {
    const out = [], { x0, x1, z0, z1 } = FENCE;
    const edge = (ax, az, bx, bz, gaps) => {
      const len = Math.hypot(bx - ax, bz - az), n = Math.round(len), dx = (bx - ax) / len, dz = (bz - az) / len;
      for (let i = 0; i < n; i++) {
        const t = (i + .5) * len / n, x = ax + dx * t, z = az + dz * t;
        if (gaps.some(([c, h]) => Math.abs((dx ? x : z) - c) < h)) continue;
        out.push({ x, z, rot: Math.atan2(-dz, dx) });
      }
    };
    edge(x0 + .6, z0, x1 - .6, z0, [[GATE.x, GATE.half + .45]]);
    edge(x0 + .6, z1, x1 - .6, z1, [[TEZ.x, TEZ.half + .1]]);
    edge(x0, z0 + .6, x0, z1 - .6, []);
    edge(x1, z0 + .6, x1, z1 - .6, []);
    return out;
  }
  buildFence(level, animate) {
    const old = this.fence, oldGate = this.gateParts;
    const g = new THREE.Group(), mat = vcMat(), plan = this.fencePlan();
    const geos = [segGeo(level, .1), segGeo(level, .45), segGeo(level, .8)];
    const pieces = [];
    plan.forEach((p, i) => {
      const m = new THREE.Mesh(geos[(i * 7) % 3], mat); m.position.set(p.x, 0, p.z); m.rotation.y = p.rot + ((i % 2) ? Math.PI : 0); m.castShadow = m.receiveShadow = true; g.add(m); pieces.push(m);
    });
    const cg = cornerGeo(level);
    for (const [x, z] of [[FENCE.x0, FENCE.z0], [FENCE.x1, FENCE.z0], [FENCE.x0, FENCE.z1], [FENCE.x1, FENCE.z1]]) {
      const m = new THREE.Mesh(cg, mat); m.position.set(x, 0, z); m.rotation.y = Math.atan2(x, z) + Math.PI; m.castShadow = m.receiveShadow = true; g.add(m); pieces.push(m);
    }
    // kapı
    const pg = pillarGeo(level), gp = { pillars: [], leaves: [] };
    for (const sx of [-1, 1]) {
      const m = new THREE.Mesh(pg, mat); m.position.set(GATE.x + sx * (GATE.half + .15), 0, FENCE.z0); m.castShadow = true; g.add(m); pieces.push(m); gp.pillars.push(m);
      const hinge = new THREE.Group(); hinge.position.set(GATE.x + sx * GATE.half, 0, FENCE.z0);
      const leaf = new THREE.Mesh(leafGeo(level, -sx), mat); leaf.castShadow = true; hinge.add(leaf); g.add(hinge); pieces.push(hinge); gp.leaves.push(hinge);
    }
    this.scene.add(g);
    this.fence = g; this.gateParts = gp; this.level = level;
    if (animate) {
      // eski çit çöker, yenisi kapıdan dışa doğru dalga halinde fırlar
      pieces.forEach((m) => { const d = Math.hypot(m.position.x - GATE.x, m.position.z - FENCE.z0); m.scale.set(1, .001, 1); this.anims.push({ m, t: -(.35 + d * .045), kind: 'up', dust: true }); });
      if (old) { old.children.forEach((m) => { const d = Math.hypot(m.position.x - GATE.x, m.position.z - FENCE.z0); this.anims.push({ m, t: -d * .045, kind: 'down' }); }); this.anims.push({ remove: old, t: -2.2 }); }
    } else if (old) this.scene.remove(old);
    return pieces;
  }
  // animasyonları ilerlet; toz çıkarılacak noktaları döndür
  update(dt, onDust) {
    for (let i = this.anims.length - 1; i >= 0; i--) {
      const a = this.anims[i]; a.t += dt;
      if (a.remove) { if (a.t >= 0) { this.scene.remove(a.remove); this.anims.splice(i, 1); } continue; }
      if (a.t < 0) continue;
      if (a.kind === 'up') {
        if (a.dust) { a.dust = false; onDust(a.m.position); }
        const k = Math.min(1, a.t / .45), e = 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); // geri sekmeli
        a.m.scale.set(1, Math.max(.001, e), 1); if (k >= 1) { a.m.scale.set(1, 1, 1); this.anims.splice(i, 1); }
      } else {
        const k = Math.min(1, a.t / .3); a.m.scale.set(1 + k * .2, Math.max(.001, 1 - k), 1 + k * .2); if (k >= 1) this.anims.splice(i, 1);
      }
    }
  }
}
