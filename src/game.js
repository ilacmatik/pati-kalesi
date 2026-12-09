// Pati Kalesi — oyun döngüsü
import * as THREE from 'three';
import * as M from './models.js';
import { World, LEVELS, GATE_HALF, KITTEN_PATH } from './world.js';
import { Particles, Slashes, Rings, Floaters } from './fx.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const damp = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt));
const wrapA = (a) => ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
const angDamp = (a, b, l, dt) => a + wrapA(b - a) * (1 - Math.exp(-l * dt));
const elastic = (k) => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
const $ = (id) => document.getElementById(id);

export const WAVES = 10;
const MOUSE = {
  mizrakci: { hp: 30, speed: 1.6, dmg: 4, cd: 1.2, drop: 1, kb: 1 },
  kilicli: { hp: 22, speed: 2.5, dmg: 3, cd: .8, drop: 1, kb: 1.15 },
  kaptan: { hp: 400, speed: 1.0, dmg: 20, cd: 1.4, drop: 8, kb: .2 },
};
const TOWER = { range: 8, cd: 2.0, dmg: [5, 8], splash: .65 };
// Fiyatlı kareler (her biri "after" listesindekiler bitince açılır)
export const TILES = [
  { id: 'kule1', type: 'kule', price: 10, tile: [4.5, -4.3], tower: [4.5, -5.9], after: [] },
  { id: 'kule2', type: 'kule', price: 15, tile: [-0.6, -4.3], tower: [-0.6, -5.9], after: ['kule1'] },
  { id: 'kule3', type: 'kule', price: 20, tile: [5.0, 2.6], tower: [6.9, 2.4], after: ['kule2'] },
  { id: 'kale2', type: 'kale', price: 45, tile: [1.5, 0.4], level: 1, after: ['kule3'] },
  { id: 'kule4', type: 'kule', price: 25, tile: [-5.6, -3.0], tower: [-8.0, -3.4], after: ['kale2'] },
  { id: 'kule5', type: 'kule', price: 30, tile: [6.6, -3.6], tower: [8.8, -4.6], after: ['kale2'] },
  { id: 'kale3', type: 'kale', price: 80, tile: [1.5, 0.4], level: 2, after: ['kule4', 'kule5'] },
  { id: 'kule6', type: 'kule', price: 40, tile: [-3.0, -7.6], tower: [-3.0, -9.9], after: ['kale3'] },
  { id: 'kule7', type: 'kule', price: 45, tile: [8.4, -7.8], tower: [10.6, -9.6], after: ['kale3'] },
];
const MAX_CARRY = 12;
const KING_SPEED = 4.6;
// Tezgah kalenin içinde; yavru kediler kedi kapısından girip sıraya dizilir
const TABLE = { x: -4.2, z: 4.4 };
const DEPOSIT = V(-2.75, 0, 4.4);
const COIN_TILE = V(-2.75, 0, 2.2);
const PILE = V(-4.2, .84, 4.4);
const QUEUE = [[-5.3, 4.4], [-5.45, 5.35], [-5.7, 6.25], [-6, 7.4], [-6.5, 8.5], [-7.6, 9.5], [-9, 10.4]].map(([x, z]) => V(x, 0, z));
const EXIT = [[-6.6, 5.2], [-6.5, 6.4], [-6.05, 7.9], [-8, 10.2], [-12, 12.6], [-19, 16.5]].map(([x, z]) => V(x, 0, z));
const KITTEN_SPAWN = V(KITTEN_PATH.at(-1)[0], 0, KITTEN_PATH.at(-1)[1]);

export class Game {
  constructor(canvas, sfx, ui) {
    this.canvas = canvas; this.sfx = sfx; this.ui = ui;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    const s = this.scene = new THREE.Scene();
    s.background = new THREE.Color(0xa9d48a); s.fog = new THREE.Fog(0xa9d48a, 50, 105);
    this.camera = new THREE.PerspectiveCamera(32, 1, .5, 220);
    this.camDir = V(1, 1.72, 1).normalize(); this.camTarget = V(0, 0, 0); this.camDist = 24; this.shake = 0;
    s.add(new THREE.HemisphereLight(0xfff3dc, 0x6f9050, 1.7));
    const sun = this.sun = new THREE.DirectionalLight(0xffe4b8, 2.5);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 75 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
    s.add(sun, sun.target);

    this.world = new World(s);
    this.parts = new Particles(s, 900, false); this.sparks = new Particles(s, 500, true);
    this.slashes = new Slashes(s); this.rings = new Rings(s);
    this.layer = $('fx-layer'); this._pv = V();
    this.floaters = new Floaters(this.layer, (p) => this.project(p));
    this.geo = { kilcik: M.kilcikGeo(), coin: M.coinGeo(), yarn: M.yarnGeo(.15) };
    this.mat = { vc: M.vcMat(), coin: M.coinMat() };

    this.buildTezgah();
    this.king = this.makeKing();
    this.resetState();
    this.setupInput();
    this.resize(); addEventListener('resize', () => this.resize());
    window.__pk = this; // test için
  }

  // ======================================================== kurulum
  resetState() {
    this.konserve = 0; this.stack = []; this.drops = []; this.mice = []; this.fliers = []; this.debris = []; this.projectiles = []; this.towers = [];
    this.kills = 0; this.collected = 0; this.delivered = 0; this.coinsTaken = 0; this.built = 0;
    this.pile = []; this.coinPile = [];
    this.wave = 0; this.waveState = 'intro'; this.waveTimer = 4; this.toSpawn = []; this.spawnT = 0; this.waveTotal = 1; this.waveKilled = 0; this.holdWaves = false;
    this.hpMax = LEVELS[0].hp; this.hp = this.hpMax;
    this.freeze = 0; this.paused = true; this.over = false; this.time = 0;
    this.paths = {}; this.alertFlash = {}; this.activateSide('n', true);
    this.kittens = []; for (let i = 0; i < 4; i++) this.spawnKitten(i, true);
    this.tiles = TILES.map((t) => this.makeTile(t));
    this.tiles.forEach((t) => { if (!t.def.after.length) this.revealTile(t, true); });
    this.updateWalls();
    this.hud();
  }

  makeKing() {
    const k = M.buildKing();
    k.root.position.set(1, 0, -.5); this.scene.add(k.root);
    k.arms[0].rotation.order = 'YXZ';
    return Object.assign(k, { pos: k.root.position, yaw: Math.PI * .75, speed: 0, atk: -1, cd: 0, hitDone: false, swingYaw: 0, moving: false });
  }

  buildTezgah() {
    const t = M.buildTezgah(); t.position.set(TABLE.x, 0, TABLE.z); t.rotation.y = -Math.PI / 2; this.scene.add(t);
    this.world.colliders.push({ box: [TABLE.x - .55, TABLE.z - 1.15, TABLE.x + .55, TABLE.z + 1.15] });
    this.depositMesh = this.groundTile(DEPOSIT, 'rgba(80,230,90,.45)', '#7dff6e', 'kilcik');
    this.coinMesh = this.groundTile(COIN_TILE, 'rgba(255,200,40,.4)', '#ffd84a', 'konserve');
    const isci = M.buildIsci(); isci.root.position.set(-3.1, 0, 6.0); isci.root.rotation.y = Math.PI * .75; this.scene.add(isci.root);
    this.isci = Object.assign(isci, { hop: 0 });
    this.world.colliders.push({ x: -3.1, z: 6.0, r: .35 });
  }
  groundTile(p, fill, stroke, icon) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.fillStyle = fill; x.strokeStyle = stroke; x.lineWidth = 10; roundRect(x, 8, 8, 112, 112, 22); x.fill(); x.stroke();
    x.save(); x.globalAlpha = .55; x.translate(64, 64); x.rotate(-Math.PI / 4); x.drawImage(this.ui.img[icon], -30, -30, 60, 60); x.restore();
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(p.x, .03, p.z); m.renderOrder = 2; this.scene.add(m); return m;
  }

  // ======================================================== giriş (joystick + klavye)
  setupInput() {
    this.input = { x: 0, y: 0 }; this.joy = null; this.keys = {};
    const joyEl = $('joy'), knob = joyEl.firstElementChild, R = 55;
    const down = (e) => {
      if (e.target !== this.canvas || this.joy) return;
      this.joy = { id: e.pointerId, bx: e.clientX, by: e.clientY }; this.sfx.unlock();
      joyEl.style.left = e.clientX + 'px'; joyEl.style.top = e.clientY + 'px'; joyEl.classList.remove('hidden'); knob.style.transform = '';
    };
    const move = (e) => {
      const j = this.joy; if (!j || e.pointerId !== j.id) return;
      let dx = e.clientX - j.bx, dy = e.clientY - j.by; const l = Math.hypot(dx, dy);
      if (l > R * 1.5) { const k = (l - R * 1.5) / l; j.bx += dx * k; j.by += dy * k; dx = e.clientX - j.bx; dy = e.clientY - j.by; joyEl.style.left = j.bx + 'px'; joyEl.style.top = j.by + 'px'; }
      const ll = Math.hypot(dx, dy), s = ll > R ? R / ll : 1;
      knob.style.transform = `translate(${dx * s}px,${dy * s}px)`;
      const m = Math.min(1, ll / R); this.input.x = ll > 4 ? dx / ll * m : 0; this.input.y = ll > 4 ? dy / ll * m : 0;
      if (ll > 12) this.ui.movedOnce();
    };
    const up = (e) => { if (this.joy && e.pointerId === this.joy.id) { this.joy = null; this.input.x = this.input.y = 0; joyEl.classList.add('hidden'); } };
    addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    addEventListener('touchmove', (e) => { if (e.target === this.canvas) e.preventDefault(); }, { passive: false });
    addEventListener('keydown', (e) => { this.keys[e.code] = true; }); addEventListener('keyup', (e) => { this.keys[e.code] = false; });
  }
  readKeys() {
    const k = this.keys; let x = 0, y = 0;
    if (k.KeyA || k.ArrowLeft) x--; if (k.KeyD || k.ArrowRight) x++; if (k.KeyW || k.ArrowUp) y--; if (k.KeyS || k.ArrowDown) y++;
    if (x || y) { const l = Math.hypot(x, y); this.ui.movedOnce(); return { x: x / l, y: y / l }; }
    return this.input;
  }

  resize() {
    const w = innerWidth, h = innerHeight; this.W = w; this.H = h;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    const t = Math.tan(THREE.MathUtils.degToRad(16)) * 2;
    this.camDist = Math.max(12.5 / (t * w / h), 21);
    const sc = h * this.renderer.getPixelRatio() / t;
    this.parts.mat.uniforms.uScale.value = sc; this.sparks.mat.uniforms.uScale.value = sc;
  }
  project(p) {
    const v = this._pv.copy(p).project(this.camera);
    return { x: (v.x * .5 + .5) * this.W, y: (-v.y * .5 + .5) * this.H, vis: v.z < 1 };
  }

  start() { this.paused = false; this.last = performance.now(); this.renderer.setAnimationLoop((t) => this.frame(t)); }
  renderOnce() { this.updateCamera(0); this.renderer.render(this.scene, this.camera); }
  frame(t) {
    const dt = Math.min(.05, (t - this.last) / 1000); this.last = t;
    if (!this.paused) this.update(dt);
    this.updateCamera(dt);
    this.renderer.render(this.scene, this.camera);
  }

  update(dt) {
    this.time += dt;
    let g = dt;
    if (this.freeze > 0) { this.freeze -= dt; g = 0; }
    this.updateKing(g); this.updateMice(g); this.updateTowers(g); this.updateProjectiles(g);
    this.updateDrops(g); this.updateStack(dt); this.updateFliers(g); this.updateDebris(g);
    this.updateTezgah(g); this.updateKittens(g); this.updateTiles(g); this.updateGates(g); this.updateWaves(g);
    this.world.update(g, (p) => this.dust(p, 6, .5));
    this.parts.update(dt); this.sparks.update(dt); this.slashes.update(dt); this.rings.update(dt); this.floaters.update(dt);
    this.updateGuide(dt); this.updateAlerts(dt); this.updateOverlays();
  }

  updateCamera(dt) {
    const k = this.king.pos;
    const tx = clamp(k.x, -24, 24), tz = clamp(k.z, -36, 15);
    if (dt === 0) this.camTarget.set(tx, 0, tz); else { this.camTarget.x = damp(this.camTarget.x, tx, 5, dt); this.camTarget.z = damp(this.camTarget.z, tz, 5, dt); }
    this.shake = Math.max(0, this.shake - dt * 2.2);
    const s = this.shake * this.shake * .9;
    this.camera.position.copy(this.camTarget).addScaledVector(this.camDir, this.camDist).add(V(rnd(-s, s), rnd(-s, s), rnd(-s, s)));
    this.camera.lookAt(this.camTarget);
    this.sun.position.set(this.camTarget.x - 10, 18, this.camTarget.z + 3); this.sun.target.position.copy(this.camTarget);
  }

  // ======================================================== kral
  updateKing(dt) {
    if (!dt) return;
    const K = this.king, inp = this.over ? { x: 0, y: 0 } : this.readKeys();
    const mag = Math.min(1, Math.hypot(inp.x, inp.y));
    // ekran sağı = dünya (1,0,-1), ekran aşağısı = dünya (1,0,1)
    const mx = (inp.x + inp.y) * Math.SQRT1_2, mz = (-inp.x + inp.y) * Math.SQRT1_2;
    K.speed = damp(K.speed, mag * KING_SPEED, 14, dt);
    if (mag > .05) { const l = Math.hypot(mx, mz); K.dirX = mx / l; K.dirZ = mz / l; K.yawMove = Math.atan2(K.dirX, K.dirZ); }
    if (K.speed > .05 && K.dirX !== undefined) { K.pos.x += K.dirX * K.speed * dt; K.pos.z += K.dirZ * K.speed * dt; }
    this.collide(K.pos, .38);
    K.moving = K.speed > .4;

    K.cd -= dt;
    if (K.atk < 0 && K.cd <= 0) {
      let best = null, bd = 1.65;
      for (const m of this.mice) { if (m.dead) continue; const d = Math.hypot(m.pos.x - K.pos.x, m.pos.z - K.pos.z) - m.r; if (d < bd) { bd = d; best = m; } }
      if (best) {
        K.atk = 0; K.hitDone = false; K.swingYaw = Math.atan2(best.pos.x - K.pos.x, best.pos.z - K.pos.z); K.yaw = K.swingYaw;
        this.slashes.spawn(V(K.pos.x, .6, K.pos.z), K.swingYaw); this.sfx.play('swing');
      }
    }
    if (K.atk >= 0) {
      K.atk += dt;
      if (!K.hitDone && K.atk >= .07) { K.hitDone = true; this.kingHit(); }
      if (K.atk >= .28) { K.atk = -1; K.cd = .16; }
    }
    const wantYaw = K.atk >= 0 ? K.swingYaw : (K.yawMove ?? K.yaw);
    K.yaw = angDamp(K.yaw, wantYaw, K.atk >= 0 ? 30 : 14, dt);
    K.root.rotation.y = K.yaw;
    this.animCat(K, dt, K.speed / KING_SPEED);
    const arm = K.arms[0];
    if (K.atk >= 0) {
      const t = K.atk, e = t < .07 ? t / .07 : 1;
      const sweep = t < .07 ? 1.3 - .1 * e : (t < .17 ? 1.2 - 2.6 * ((t - .07) / .1) : -1.4);
      const back = t > .17 ? (t - .17) / .11 : 0;
      arm.rotation.set(-1.45 * (1 - back * .7), sweep * (1 - back) + -0.1 * back, 0);
      K.sword.rotation.x = -back * 1.6;
      K.body.rotation.y = (t < .07 ? .35 : (t < .17 ? .35 - .8 * ((t - .07) / .1) : -.45 * (1 - back)));
    } else {
      arm.rotation.x = damp(arm.rotation.x, K.moving ? -.5 + Math.sin(K.walk * 10) * .3 : -.45, 12, dt);
      arm.rotation.y = damp(arm.rotation.y, 0, 12, dt); arm.rotation.z = damp(arm.rotation.z, .25, 12, dt);
      K.sword.rotation.x = damp(K.sword.rotation.x, -1.7, 12, dt);
      K.body.rotation.y = damp(K.body.rotation.y, 0, 12, dt);
    }
  }

  kingHit() {
    const K = this.king; let hits = 0, kills = 0;
    for (const m of this.mice) {
      if (m.dead) continue;
      const dx = m.pos.x - K.pos.x, dz = m.pos.z - K.pos.z, d = Math.hypot(dx, dz) - m.r;
      if (d > 1.85) continue;
      if (Math.abs(wrapA(Math.atan2(dx, dz) - K.swingYaw)) > 1.45 && d > .4) continue;
      const crit = Math.random() < .18, dmg = Math.round(rnd(10, 14) * (crit ? 2 : 1));
      hits++; if (this.hurt(m, dmg, K.pos, crit, 1)) kills++;
    }
    if (hits) {
      this.sfx.play(kills ? 'crit' : 'hit');
      this.freeze = Math.max(this.freeze, kills ? .075 : .04);
      this.shake = Math.max(this.shake, kills ? .42 : .26);
    }
  }

  animCat(c, dt, sp) {
    c.walk += dt * (sp > .05 ? 1 + sp * .6 : 0);
    const w = c.walk * 10, a = Math.min(1, sp * 1.4);
    c.legs[0].rotation.x = Math.sin(w) * .8 * a; c.legs[1].rotation.x = -Math.sin(w) * .8 * a;
    c.body.position.y = Math.abs(Math.sin(w)) * .07 * a + (1 - a) * Math.sin(this.time * 3) * .012;
    c.body.rotation.x = damp(c.body.rotation.x, a * .1, 8, dt || .016);
    c.body.rotation.z = Math.sin(w) * .06 * a;
    if (c.arms[1]) c.arms[1].rotation.x = -Math.sin(w) * .5 * a - .2;
    c.tail.rotation.y = Math.sin(this.time * 2.5) * .35; c.tail.rotation.x = -a * .4;
    if (c.cape) { c.cape.rotation.x = damp(c.cape.rotation.x, -a * .55 - Math.sin(w * 2) * .05 * a, 6, dt || .016); c.cape.rotation.z = Math.sin(this.time * 2) * .03; }
  }

  // ======================================================== çarpışma
  updateWalls() {
    const { x0, x1, z0, z1 } = this.world.F, h = GATE_HALF - .05;
    const G = (s) => this.world.gates.find((g) => g.side === s);
    const n = G('n'), e = G('e'), w = G('w');
    this.walls = [[x0, z0, n.cx - h, z0], [n.cx + h, z0, x1, z0], [x1, z0, x1, e.cz - h], [x1, e.cz + h, x1, z1], [x0, z0, x0, w.cz - h], [x0, w.cz + h, x0, z1], [x0, z1, x1, z1]];
    this.pillars = []; for (const g of this.world.gates) for (const s of [-1, 1]) this.pillars.push([g.cx + g.tx * s * (GATE_HALF + .15), g.cz + g.tz * s * (GATE_HALF + .15)]);
  }
  collide(p, r) {
    const rr = r + .32;
    for (const [ax, az, bx, bz] of this.walls) {
      const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
      const t = clamp(((p.x - ax) * dx + (p.z - az) * dz) / L2, 0, 1), cx = ax + dx * t, cz = az + dz * t;
      const ex = p.x - cx, ez = p.z - cz, d = Math.hypot(ex, ez);
      if (d < rr && d > 1e-5) { p.x = cx + ex / d * rr; p.z = cz + ez / d * rr; }
    }
    for (const [px, pz] of this.pillars) this.pushCircle(p, px, pz, .42, r);
    for (const c of this.world.colliders) {
      if (c.box) {
        const [ax, az, bx, bz] = c.box;
        if (p.x > ax - r && p.x < bx + r && p.z > az - r && p.z < bz + r) {
          const o = [p.x - (ax - r), (bx + r) - p.x, p.z - (az - r), (bz + r) - p.z], i = o.indexOf(Math.min(...o));
          if (i === 0) p.x = ax - r; else if (i === 1) p.x = bx + r; else if (i === 2) p.z = az - r; else p.z = bz + r;
        }
      } else this.pushCircle(p, c.x, c.z, c.r, r);
    }
    p.x = clamp(p.x, -30, 30); p.z = clamp(p.z, -42, 18);
  }
  pushCircle(p, cx, cz, cr, r) {
    const dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz), m = cr + r;
    if (d < m && d > 1e-4) { p.x = cx + dx / d * m; p.z = cz + dz / d * m; }
  }
  // fareler kale alanına giremez
  pushOutside(p, r) {
    const { x0, x1, z0, z1 } = this.world.F, m = .45 + r;
    if (p.x > x0 - m && p.x < x1 + m && p.z > z0 - m && p.z < z1 + m) {
      const o = [p.x - (x0 - m), (x1 + m) - p.x, p.z - (z0 - m), (z1 + m) - p.z], i = o.indexOf(Math.min(...o));
      if (i === 0) p.x = x0 - m; else if (i === 1) p.x = x1 + m; else if (i === 2) p.z = z0 - m; else p.z = z1 + m;
    }
  }

  // ======================================================== fare yolları
  gate(side) { return this.world.gates.find((g) => g.side === side); }
  activateSide(side, quiet) {
    if (this.paths[side]) return;
    this.world.setPath(side, true); this.paths[side] = this.world.pathPts(side);
    this.alertFlash[side] = quiet ? 0 : 9;
  }
  refreshPaths() {
    for (const side of Object.keys(this.paths)) this.paths[side] = this.world.pathPts(side);
    for (const m of this.mice) {
      const pts = this.paths[m.side]; let bi = 0, bd = 1e9;
      pts.forEach((p, i) => { const d = Math.hypot(p.x - m.pos.x, p.z - m.pos.z); if (d < bd) { bd = d; bi = i; } });
      m.pi = Math.min(pts.length, bi + 1); m.state = 'walk';
    }
    this.updateWalls();
  }

  // ======================================================== fareler
  spawnMouse(kind, side, boss = false) {
    const st = MOUSE[kind], rig = M.buildMouse(kind), p0 = this.paths[side][0];
    rig.root.position.set(p0.x + rnd(-.8, .8), 0, p0.z + rnd(-.8, .8)); this.scene.add(rig.root);
    const hp = boss ? 1000 : st.hp;
    const m = Object.assign(rig, {
      kind, st, side, hp, maxHp: hp, pos: rig.root.position, vel: V(), yaw: 0, pi: 1, state: 'walk', atkT: rnd(0, .8), flash: 0, squash: 0,
      walk: rnd(0, 6), r: kind === 'kaptan' ? .5 : .3, slot: rnd(-1.05, 1.05), poke: 0, dead: false, boss: kind === 'kaptan', hpEl: null,
    });
    this.mice.push(m);
    if (m.boss) { $('boss').classList.remove('hidden'); this.bossM = m; }
  }

  updateMice(dt) {
    if (!dt) return;
    for (const m of this.mice) {
      if (m.dead) continue;
      const st = m.st, g = this.gate(m.side), pts = this.paths[m.side];
      m.pos.addScaledVector(m.vel, dt); m.vel.multiplyScalar(Math.exp(-9 * dt));
      let tx, tz;
      if (m.pi < pts.length) { const p = pts[m.pi]; tx = p.x; tz = p.z; if (Math.hypot(tx - m.pos.x, tz - m.pos.z) < 1.0) m.pi++; }
      else { tx = g.cx + g.nx * (.8 + m.r) + g.tx * m.slot; tz = g.cz + g.nz * (.8 + m.r) + g.tz * m.slot; }
      const dx = tx - m.pos.x, dz = tz - m.pos.z, d = Math.hypot(dx, dz) || 1;
      let vx = 0, vz = 0;
      const rx = m.pos.x - g.cx, rz = m.pos.z - g.cz, dn = rx * g.nx + rz * g.nz, dtg = rx * g.tx + rz * g.tz;
      const atGate = !this.over && m.pi >= pts.length && dn < 1.3 + m.r && Math.abs(dtg) < GATE_HALF + .8;
      if (m.state === 'walk' && atGate) m.state = 'atk';
      if (m.state === 'atk' && !atGate) m.state = 'walk';
      if (m.state === 'walk' && !this.over) { vx = dx / d * st.speed; vz = dz / d * st.speed; if (d < .15) vx = vz = 0; }
      for (const o of this.mice) {
        if (o === m || o.dead) continue;
        const ox = m.pos.x - o.pos.x, oz = m.pos.z - o.pos.z, od = Math.hypot(ox, oz), mm = m.r + o.r + .08;
        if (od < mm && od > 1e-4) { const f = (mm - od) / mm * 6; vx += ox / od * f; vz += oz / od * f; }
      }
      m.pos.x += vx * dt; m.pos.z += vz * dt;
      this.pushOutside(m.pos, m.r);
      this.pushCircle(m.pos, this.king.pos.x, this.king.pos.z, .3, m.r);
      const sp = Math.hypot(vx, vz);
      const want = m.state === 'atk' ? Math.atan2(-g.nx, -g.nz) : (sp > .2 ? Math.atan2(vx, vz) : m.yaw);
      m.yaw = angDamp(m.yaw, want, 10, dt); m.root.rotation.y = m.yaw;
      if (m.state === 'atk') { m.atkT -= dt; if (m.atkT <= 0) { m.atkT = st.cd * rnd(.85, 1.15); m.poke = .25; this.gateHit(st.dmg, m, g); } }
      m.walk += dt * (sp > .2 ? sp * 1.6 : 0);
      const w = m.walk * 7, a = Math.min(1, sp / 1.2);
      m.legs[0].rotation.x = Math.sin(w) * .9 * a; m.legs[1].rotation.x = -Math.sin(w) * .9 * a;
      m.body.rotation.z = Math.sin(w) * .12 * a; m.body.position.y = Math.abs(Math.sin(w)) * .06 * a;
      m.poke = Math.max(0, m.poke - dt);
      const pk = m.poke > 0 ? Math.sin((1 - m.poke / .25) * Math.PI) : 0;
      m.armR.position.z = .05 + pk * .3; m.armR.rotation.x = -pk * .4;
      m.flash = Math.max(0, m.flash - dt); m.mat.emissiveIntensity = m.flash > 0 ? .9 * Math.min(1, m.flash / .05) : 0;
      m.squash = Math.max(0, m.squash - dt);
      const q = m.squash / .18, s0 = m.boss ? 1.55 : 1;
      m.root.scale.set(s0 * (1 + q * .25), s0 * (1 - q * .22), s0 * (1 + q * .25));
    }
    for (let i = this.mice.length - 1; i >= 0; i--) if (this.mice[i].dead) { const m = this.mice[i]; this.scene.remove(m.root); m.mat.dispose(); if (m.hpEl) m.hpEl.remove(); this.mice.splice(i, 1); }
  }

  hurt(m, dmg, from, crit, kbScale) {
    m.hp -= dmg; m.flash = .09; m.squash = .18;
    const dx = m.pos.x - from.x, dz = m.pos.z - from.z, d = Math.hypot(dx, dz) || 1;
    const kb = (crit ? 6.5 : 4.6) * kbScale * m.st.kb; m.vel.x += dx / d * kb; m.vel.z += dz / d * kb;
    const hp = V(m.pos.x - dx / d * .2, .65 * (m.boss ? 1.5 : 1), m.pos.z - dz / d * .2);
    this.sparks.emit(hp, { count: crit ? 14 : 8, color: crit ? 0xffe27a : 0xffffff, speed: crit ? 7 : 5, life: .25, size: .16, gravity: 3, drag: 5, up: .3, dir: { x: dx / d * 1.2, z: dz / d * 1.2, y: 0 } });
    this.floaters.spawn(String(dmg), V(m.pos.x, 1.15 * (m.boss ? 1.4 : 1), m.pos.z), crit ? 'crit' : '');
    if (m.hp <= 0) { this.killMouse(m, from); return true; }
    return false;
  }

  killMouse(m, from) {
    m.dead = true; this.kills++; this.waveKilled++;
    const p = V(m.pos.x, .4, m.pos.z), big = m.boss ? 2 : 1;
    this.dust(p, 14 * big, .55 * big, 0xd9d4cc);
    this.sparks.emit(V(p.x, .7, p.z), { count: 12 * big, color: 0xffd84a, speed: 6, life: .4, size: .2, gravity: 4, up: .8 });
    this.rings.spawn(p, 0xffffff, 1.4 * big, .3);
    this.sfx.play('squeak'); this.sfx.play('pop');
    const h = new THREE.Mesh(M.helmetGeo(m.kind), this.mat.vc); h.castShadow = true;
    h.position.set(m.pos.x, .78 * (m.boss ? 1.55 : 1), m.pos.z); h.scale.setScalar(m.boss ? 1.55 : 1); this.scene.add(h);
    const dx = m.pos.x - from.x, dz = m.pos.z - from.z, d = Math.hypot(dx, dz) || 1;
    this.debris.push({ m: h, v: V(dx / d * 3 + rnd(-1, 1), rnd(5, 7), dz / d * 3 + rnd(-1, 1)), spin: V(rnd(-12, 12), rnd(-6, 6), rnd(-12, 12)), t: 0, life: 1.4 });
    for (let i = 0; i < m.st.drop; i++) this.spawnDrop(m.pos);
    if (m.boss) { $('boss').classList.add('hidden'); this.bossM = null; this.shake = .8; this.freeze = .15; }
  }

  // ======================================================== kapılar ve kale canı
  gateHit(dmg, m, g) {
    if (this.over) return;
    this.hp -= dmg; g.shake = .2; g.hitT = this.time; this.sfx.play('gate', .1);
    const col = [0xd2a56e, 0x8a5a35, 0xa9a59c][this.world.level];
    this.parts.emit(V(g.cx + g.nx * .3 + (m.pos.x - g.cx) * .3, .6, g.cz + g.nz * .3 + (m.pos.z - g.cz) * .3), { count: 3, color: col, speed: 3, life: .5, size: .14, gravity: 9, up: .9 });
    if (this.hp <= 0) { this.hp = 0; this.lose(g); }
  }
  updateGates(dt) {
    const K = this.king;
    for (const g of this.world.gates) {
      const near = !this.over && Math.hypot(K.pos.x - g.cx, K.pos.z - g.cz) < 2.1;
      g.open = damp(g.open, near ? 1 : 0, 8, dt || .016);
      g.shake = Math.max(0, g.shake - (dt || 0));
      const sh = g.shake > 0 ? Math.sin(this.time * 70) * g.shake * .25 : 0;
      if (!g.broken) { g.leaves[0].rotation.y = -1.3 * g.open + sh; g.leaves[1].rotation.y = 1.3 * g.open - sh; }
    }
    if (this.waveState === 'break' && this.hp < this.hpMax) this.hp = Math.min(this.hpMax, this.hp + 15 * dt);
  }

  // ======================================================== kuleler
  buildTower(def, instant = false) {
    const [x, z] = def.tower, tree = M.buildCatTree(); tree.position.set(x, 0, z); tree.scale.set(1, .001, 1); tree.castShadow = true; this.scene.add(tree);
    const cat = M.buildYumakci(); cat.root.position.set(x, 2.07, z); cat.root.scale.setScalar(.001); this.scene.add(cat.root); cat.shadow.visible = false;
    cat.arms[0].rotation.order = 'YXZ';
    const t = { pos: V(x, 0, z), tree, cat, cd: 1, th: -1, grow: instant ? 5 : 0, yaw: Math.PI };
    this.towers.push(t); this.world.colliders.push({ x, z, r: .72 }); this.built++;
    if (instant) return;
    this.dust(V(x, .2, z), 16, .7); this.rings.spawn(V(x, 0, z), 0xffe27a, 2.5, .5);
    this.sfx.play('build'); this.shake = .35;
    this.floaters.spawn('Yumakçı geldi!', V(x, 2.8, z), 'gain', { life: 1.4, rise: 40 });
  }
  updateTowers(dt) {
    if (!dt) return;
    for (const t of this.towers) {
      t.grow += dt;
      const e = elastic(Math.min(1, t.grow / .5));
      t.tree.scale.set(1, Math.max(.001, e), 1);
      const k2 = clamp((t.grow - .45) / .35, 0, 1);
      t.cat.root.scale.setScalar(Math.max(.001, elastic(k2) * .85)); t.cat.root.position.y = 2.07 * e;
      if (k2 < 1) continue;
      let best = null, bd = TOWER.range;
      for (const m of this.mice) { if (m.dead) continue; const d = Math.hypot(m.pos.x - t.pos.x, m.pos.z - t.pos.z); if (d < bd) { bd = d; best = m; } }
      if (best) t.yaw = Math.atan2(best.pos.x - t.pos.x, best.pos.z - t.pos.z);
      else t.yaw += Math.sin(this.time * .7 + t.pos.x) * dt * .3;
      t.cat.root.rotation.y = angDamp(t.cat.root.rotation.y, t.yaw, 10, dt);
      t.cd -= dt;
      if (best && t.cd <= 0 && t.th < 0) { t.th = 0; t.target = best; }
      const arm = t.cat.arms[0];
      if (t.th >= 0) {
        t.th += dt; const q = t.th;
        arm.rotation.x = q < .14 ? -1.0 - q / .14 * 1.9 : -2.9 + Math.min(1, (q - .14) / .1) * 2.7; arm.rotation.z = 0;
        if (q >= .17 && t.cat.ball.visible) { t.cat.ball.visible = false; this.throwYarn(t); }
        if (q > .4) { t.th = -1; t.cd = TOWER.cd * rnd(.9, 1.1); }
      } else { arm.rotation.x = damp(arm.rotation.x, -.9 + Math.sin(this.time * 3) * .05, 8, dt); }
      if (t.cd < .6) t.cat.ball.visible = true;
      this.animCat(t.cat, dt, 0);
    }
  }
  throwYarn(t) {
    const m = t.target; if (!m || m.dead) return;
    const from = V(t.pos.x + Math.sin(t.yaw) * .3, 2.9, t.pos.z + Math.cos(t.yaw) * .3);
    const d = Math.hypot(m.pos.x - from.x, m.pos.z - from.z), dur = clamp(d / 11, .35, .85);
    const pts = this.paths[m.side], walking = m.state === 'walk' && m.pi < pts.length;
    const p = pts[Math.min(m.pi, pts.length - 1)], ddx = p.x - m.pos.x, ddz = p.z - m.pos.z, dl = Math.hypot(ddx, ddz) || 1, vel = walking ? m.st.speed : 0;
    const to = V(m.pos.x + ddx / dl * vel * dur, .3, m.pos.z + ddz / dl * vel * dur);
    const mesh = new THREE.Mesh(this.geo.yarn, this.mat.vc); mesh.castShadow = true; mesh.position.copy(from); this.scene.add(mesh);
    this.projectiles.push({ mesh, from, to, t: 0, dur, h: 1.6 + d * .12 });
    this.sfx.play('throw');
  }
  updateProjectiles(dt) {
    if (!dt) return;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i]; p.t += dt; const k = Math.min(1, p.t / p.dur);
      p.mesh.position.lerpVectors(p.from, p.to, k); p.mesh.position.y += Math.sin(k * Math.PI) * p.h;
      p.mesh.rotation.x += dt * 14; p.mesh.rotation.z += dt * 9;
      if (k > .1 && Math.random() < .5) this.parts.emit(p.mesh.position, { count: 1, color: 0x6f8fd8, speed: .3, life: .3, size: .09, gravity: 0 });
      if (k >= 1) {
        this.scene.remove(p.mesh); this.projectiles.splice(i, 1);
        this.parts.emit(V(p.to.x, .4, p.to.z), { count: 10, color: 0x4a6cc0, speed: 3.5, life: .45, size: .13, gravity: 7, up: 1 });
        this.rings.spawn(p.to, 0x8fb2ff, 1.0, .25); this.sfx.play('yarn', .06);
        for (const m of this.mice) { if (m.dead) continue; if (Math.hypot(m.pos.x - p.to.x, m.pos.z - p.to.z) < TOWER.splash + m.r) this.hurt(m, Math.round(rnd(...TOWER.dmg)), p.to, false, .4); }
      }
    }
  }

  // ======================================================== ganimet
  spawnDrop(at) {
    const mesh = new THREE.Mesh(this.geo.kilcik, this.mat.vc); mesh.castShadow = true; mesh.scale.setScalar(1.6);
    mesh.position.set(at.x, .5, at.z); this.scene.add(mesh);
    const a = rnd(0, Math.PI * 2), s = rnd(1.2, 2.6);
    this.drops.push({ mesh, v: V(Math.cos(a) * s, rnd(4.5, 6.5), Math.sin(a) * s), state: 'air', t: 0, spin: rnd(-8, 8) });
  }
  updateDrops(dt) {
    if (!dt) return;
    const K = this.king;
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i], p = d.mesh.position; d.t += dt;
      if (d.state === 'air') {
        d.v.y -= 16 * dt; p.addScaledVector(d.v, dt); d.mesh.rotation.y += d.spin * dt;
        if (p.y < .12) { p.y = .12; if (d.v.y < -2) { d.v.y *= -.38; d.v.x *= .6; d.v.z *= .6; } else { d.state = 'rest'; d.v.set(0, 0, 0); } }
      } else {
        p.y = .14 + Math.sin(this.time * 4 + i) * .05; d.mesh.rotation.y += dt * 1.6;
        if (Math.random() < dt * 1.2) this.sparks.emit(V(p.x, .35, p.z), { count: 1, color: 0xfff4c0, speed: .4, life: .5, size: .12, gravity: -1 });
      }
      const near = d.t > .35 && Math.hypot(p.x - K.pos.x, p.z - K.pos.z) < 1.5;
      if (near && this.stack.length + this.flyingTo('stack') < MAX_CARRY) {
        this.drops.splice(i, 1); this.collected++;
        d.mesh.scale.setScalar(1.25);
        this.fly(d.mesh, p.clone(), () => this.stackTop(this.stack.length), .22, 1.2, () => { this.stack.push(d.mesh); this.sfx.play('pickup'); this.hud(); }, 'stack');
      } else if (near && this.time - (this.fullMsg || 0) > 1.5) {
        this.fullMsg = this.time; this.floaters.spawn('Sırtın dolu!', V(K.pos.x, 2.2, K.pos.z), 'gain', { life: 1 }); this.sfx.play('full');
      }
    }
  }
  flyingTo(tag) { let n = 0; for (const f of this.fliers) if (f.tag === tag) n++; return n; }
  stackTop(i) {
    const K = this.king, bx = -Math.sin(K.yaw) * .36, bz = -Math.cos(K.yaw) * .36;
    return V(K.pos.x + bx, .7 + i * .1 + K.body.position.y, K.pos.z + bz);
  }
  updateStack(dt) {
    const K = this.king;
    this.stack.forEach((m, i) => {
      const t = this.stackTop(i), l = Math.max(5, 26 - i * 1.6);
      m.position.x = damp(m.position.x, t.x, l, dt); m.position.z = damp(m.position.z, t.z, l, dt); m.position.y = damp(m.position.y, t.y, 30, dt);
      m.rotation.set(Math.sin(this.time * 6 + i) * .04 * K.speed, K.yaw + Math.PI / 2 + Math.sin(i * 1.7) * .25, 0);
    });
  }
  fly(mesh, from, to, dur, arc, done, tag, spin = 0) {
    this.fliers.push({ mesh, from, to, dur, arc, done, tag, t: 0, spin });
  }
  updateFliers(dt) {
    if (!dt) return;
    for (let i = this.fliers.length - 1; i >= 0; i--) {
      const f = this.fliers[i]; f.t += dt;
      if (f.t < 0) continue;
      if (!f.mesh.parent) this.scene.add(f.mesh);
      const k = Math.min(1, f.t / f.dur), e = k * k * (3 - 2 * k);
      const to = typeof f.to === 'function' ? f.to() : f.to;
      f.mesh.position.lerpVectors(f.from, to, e); f.mesh.position.y += Math.sin(k * Math.PI) * f.arc;
      if (f.spin) f.mesh.rotation.y += f.spin * dt;
      if (k >= 1) { this.fliers.splice(i, 1); f.done?.(); }
    }
  }
  updateDebris(dt) {
    if (!dt) return;
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i]; d.t += dt;
      d.v.y -= 18 * dt; d.m.position.addScaledVector(d.v, dt);
      d.m.rotation.x += d.spin.x * dt; d.m.rotation.y += d.spin.y * dt; d.m.rotation.z += d.spin.z * dt;
      if (d.m.position.y < .15) { d.m.position.y = .15; d.v.y *= -.35; d.v.x *= .6; d.v.z *= .6; d.spin.multiplyScalar(.5); }
      if (d.t > d.life - .3) d.m.scale.setScalar(Math.max(.001, (d.life - d.t) / .3) * (d.s0 ??= d.m.scale.x));
      if (d.t >= d.life) { d.m.removeFromParent(); this.debris.splice(i, 1); }
    }
  }

  // ======================================================== tezgah, yavru kediler, konserve alanı
  onTile(p) { const K = this.king; return Math.abs(K.pos.x - p.x) < .9 && Math.abs(K.pos.z - p.z) < .9; }
  updateTezgah(dt) {
    if (!dt) return;
    const onDep = this.onTile(DEPOSIT), onCoin = this.onTile(COIN_TILE);
    this.depositMesh.scale.setScalar(onDep ? 1.06 + Math.sin(this.time * 12) * .03 : 1);
    this.coinMesh.scale.setScalar(onCoin ? 1.06 + Math.sin(this.time * 12) * .03 : (this.coinPile.length ? 1 + Math.sin(this.time * 5) * .03 : 1));
    this.depT = (this.depT ?? 0) - dt; this.colT = (this.colT ?? 0) - dt;
    if (onDep && this.stack.length && this.depT <= 0 && this.pile.length + this.flyingTo('pile') < 16) {
      this.depT = .085;
      const m = this.stack.pop(), idx = this.pile.length + this.flyingTo('pile');
      const to = V(PILE.x + rnd(-.15, .15), PILE.y + Math.floor(idx / 2) * .06, PILE.z + (idx % 2 ? .35 : -.35) + rnd(-.08, .08));
      this.fly(m, m.position.clone(), to, .22, .8, () => { this.pile.push(m); m.rotation.set(0, Math.PI / 2 + rnd(-.3, .3), 0); this.sfx.play('drop'); }, 'pile');
      this.delivered++; this.hud();
    }
    if (onCoin && this.coinPile.length && this.colT <= 0) {
      this.colT = .04;
      const c = this.coinPile.pop();
      this.fly(c, c.position.clone(), () => V(this.king.pos.x, 1.2, this.king.pos.z), .2, .9, () => {
        this.scene.remove(c); this.konserve++; this.coinsTaken++; this.sfx.play('coin'); this.hud(true);
      }, 'coin', 10);
    }
    const I = this.isci; I.hop = Math.max(0, I.hop - dt);
    I.root.position.y = I.hop > 0 ? Math.sin((1 - I.hop / .35) * Math.PI) * .25 : 0;
    this.animCat(I, dt, 0);
    I.arms[1].rotation.x = -.4 + Math.sin(this.time * 5) * .5; I.arms[1].rotation.z = -.9;
  }
  coinSpot(n) {
    const col = n % 4, row = Math.floor(n / 4);
    return V(COIN_TILE.x + (col % 2 ? .22 : -.22), .04 + row * .065, COIN_TILE.z + (col > 1 ? .22 : -.22));
  }

  spawnKitten(slot, instant) {
    const rig = M.buildKitten(Math.floor(Math.random() * 4));
    const p = instant ? QUEUE[Math.min(slot, QUEUE.length - 1)] : KITTEN_SPAWN;
    rig.root.position.set(p.x, 0, p.z); this.scene.add(rig.root);
    const route = instant ? [] : KITTEN_PATH.slice().reverse().map(([x, z]) => V(x, 0, z)).slice(1);
    const k = Object.assign(rig, { slot, want: 2 + (Math.random() < .5 ? 1 : 0), got: 0, state: 'queue', pos: rig.root.position, yaw: Math.PI / 2, takeT: .3, hop: 0, exit: 0, route });
    this.kittens.push(k); return k;
  }
  updateKittens(dt) {
    if (!dt) return;
    const head = this.kittens.find((k) => k.state === 'queue' && k.slot === 0);
    for (const k of this.kittens) {
      let target = null;
      if (k.state === 'queue') {
        const slotP = QUEUE[Math.min(k.slot, QUEUE.length - 1)];
        // dışarıdan gelirken kedi yolunu izle; yerine yaklaşınca doğrudan git
        while (k.route.length && Math.hypot(k.route[0].x - k.pos.x, k.route[0].z - k.pos.z) < .35) k.route.shift();
        if (k.route.length && Math.hypot(slotP.x - k.pos.x, slotP.z - k.pos.z) > Math.hypot(slotP.x - k.route[0].x, slotP.z - k.route[0].z)) target = k.route[0];
        else { k.route.length = 0; target = slotP; }
      } else if (k.state === 'leave') {
        target = EXIT[Math.min(k.exit, EXIT.length - 1)];
        if (Math.hypot(target.x - k.pos.x, target.z - k.pos.z) < .3) { k.exit++; if (k.exit >= EXIT.length) k.gone = true; }
      }
      let sp = 0;
      if (target && k.state !== 'happy') {
        const dx = target.x - k.pos.x, dz = target.z - k.pos.z, d = Math.hypot(dx, dz);
        if (d > .05) { const s = Math.min(d / dt, k.state === 'leave' ? 2.8 : 2.4); k.pos.x += dx / d * s * dt; k.pos.z += dz / d * s * dt; sp = s; k.yaw = angDamp(k.yaw, Math.atan2(dx, dz), 10, dt); }
        else if (k.state === 'queue') { const f = QUEUE[Math.max(0, k.slot - 1)]; k.yaw = angDamp(k.yaw, k.slot === 0 ? Math.PI / 2 : Math.atan2(f.x - k.pos.x, f.z - k.pos.z), 8, dt); }
      }
      k.root.rotation.y = k.yaw;
      k.hop = Math.max(0, k.hop - dt);
      k.root.position.y = k.hop > 0 ? Math.abs(Math.sin(k.hop * 14)) * .3 : 0;
      this.animCat(k, dt, sp / 2.4);
    }
    if (head && Math.hypot(head.pos.x - QUEUE[0].x, head.pos.z - QUEUE[0].z) < .2) {
      head.takeT -= dt;
      if (head.got < head.want && this.pile.length && head.takeT <= 0) {
        head.takeT = .3; head.got++;
        const m = this.pile.pop();
        this.fly(m, m.position.clone(), V(head.pos.x, .7, head.pos.z), .25, .6, () => { this.scene.remove(m); this.sfx.play('pickup'); }, 'kitten');
      }
      if (head.got >= head.want && head.takeT <= 0) {
        head.state = 'happy'; head.hop = .6; head.leaveT = .65; this.isci.hop = .35; this.sfx.play('happy');
        this.sparks.emit(V(head.pos.x, 1.0, head.pos.z), { count: 10, color: 0xff7fb0, speed: 2.5, life: .8, size: .22, gravity: -1.5, up: 2 });
        // konserveler tezgahın yanındaki sarı alana düşer
        const pay = head.want * 2;
        for (let i = 0; i < pay; i++) {
          const c = new THREE.Mesh(this.geo.coin, this.mat.coin); c.castShadow = true;
          const n = this.coinPile.length + this.flyingTo('tcoin');
          this.fly(c, V(head.pos.x, .8, head.pos.z), this.coinSpot(n), .45, 1.6, () => { this.coinPile.push(c); this.sfx.play('coin'); }, 'tcoin', 8);
          this.fliers.at(-1).t = -i * .07;
        }
      }
    }
    for (const k of this.kittens) if (k.state === 'happy' && (k.leaveT -= dt) <= 0) {
      k.state = 'leave'; k.slot = -1;
      for (const o of this.kittens) if (o.state === 'queue') o.slot--;
      this.spawnKitten(this.kittens.filter((o) => o.state === 'queue').length, false);
    }
    for (let i = this.kittens.length - 1; i >= 0; i--) if (this.kittens[i].gone) { this.scene.remove(this.kittens[i].root); this.kittens.splice(i, 1); }
  }

  // ======================================================== fiyatlı kareler
  makeTile(def) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(def.tile[0], .035, def.tile[1]); m.renderOrder = 3; m.visible = false;
    this.scene.add(m);
    const t = { def, mesh: m, canvas: c, tex, left: def.price, state: 'hidden', payT: 0, pop: 0 };
    this.drawTile(t); return t;
  }
  drawTile(t) {
    const x = t.canvas.getContext('2d'), img = this.ui.img;
    x.clearRect(0, 0, 256, 256);
    x.fillStyle = 'rgba(25,80,45,.72)'; roundRect(x, 22, 22, 212, 212, 26); x.fill();
    const prog = 1 - t.left / t.def.price;
    if (prog > 0) { x.save(); roundRect(x, 22, 22, 212, 212, 26); x.clip(); x.fillStyle = 'rgba(255,210,60,.55)'; x.fillRect(22, 234 - 212 * prog, 212, 212 * prog); x.restore(); }
    x.strokeStyle = '#fff'; x.lineWidth = 9; x.lineCap = 'round';
    for (const [cx, cy, sx, sy] of [[10, 10, 1, 1], [246, 10, -1, 1], [10, 246, 1, -1], [246, 246, -1, -1]]) { x.beginPath(); x.moveTo(cx, cy + 42 * sy); x.lineTo(cx, cy); x.lineTo(cx + 42 * sx, cy); x.stroke(); }
    x.save(); x.translate(128, 128); x.rotate(-Math.PI / 4);
    if (t.def.type === 'kule') x.drawImage(img.yumak, -38, -88, 76, 76);
    else { x.font = '64px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🏰', 0, -50); }
    x.drawImage(img.konserve, -74, 2, 58, 58);
    x.fillStyle = '#fff'; x.font = '900 62px "Trebuchet MS", sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle';
    x.lineWidth = 8; x.strokeStyle = 'rgba(0,0,0,.35)'; x.strokeText(String(t.left), -10, 33); x.fillText(String(t.left), -10, 33);
    x.restore();
    t.tex.needsUpdate = true;
  }
  revealTile(t, quiet) {
    if (t.state !== 'hidden') return;
    t.state = 'active'; t.mesh.visible = true; t.pop = quiet ? 1 : 0;
    if (!quiet) { this.sparks.emit(V(t.def.tile[0], .3, t.def.tile[1]), { count: 16, color: 0xffe27a, speed: 3, life: .7, size: .2, gravity: -1, up: 1.5 }); this.sfx.play('happy'); }
  }
  revealNext(delay = 900) {
    for (const o of this.tiles) if (o.state === 'hidden' && o.def.after.every((id) => this.tiles.find((q) => q.def.id === id).state === 'done')) {
      if (delay) setTimeout(() => this.revealTile(o), delay); else this.revealTile(o, true);
    }
  }
  updateTiles(dt) {
    if (!dt) return;
    const K = this.king;
    for (const t of this.tiles) {
      if (t.state !== 'active') continue;
      t.pop = Math.min(1, t.pop + dt * 2.5);
      const [tx, tz] = t.def.tile, on = Math.hypot(K.pos.x - tx, K.pos.z - tz) < 1.05;
      t.mesh.scale.setScalar(Math.max(.01, elastic(t.pop)) * (on ? 1.07 + Math.sin(this.time * 14) * .03 : 1));
      t.payT -= dt;
      if (on && this.konserve > 0 && t.left > 0 && t.payT <= 0) {
        t.payT = .05; this.konserve--; t.left--; this.hud();
        const c = new THREE.Mesh(this.geo.coin, this.mat.coin); c.position.set(K.pos.x, 1.2, K.pos.z);
        this.fly(c, c.position.clone(), V(tx, .15, tz), .22, 1, () => { this.scene.remove(c); }, 'pay', 10);
        this.sfx.play('pay', .03); this.drawTile(t);
        if (t.left === 0) { t.state = 'done'; setTimeout(() => this.completeTile(t), 260); }
      }
    }
  }
  completeTile(t) {
    t.mesh.visible = false; const p = V(t.def.tile[0], .2, t.def.tile[1]);
    this.rings.spawn(p, 0xffe27a, 2.2, .45); this.sparks.emit(p, { count: 20, color: 0xffe27a, speed: 5, life: .6, size: .2, gravity: 2, up: 1.5 });
    if (t.def.type === 'kule') this.buildTower(t.def); else this.upgradeCastle(t.def.level);
    this.revealNext();
  }
  upgradeCastle(level, instant = false) {
    this.world.buildFence(level, !instant);
    this.hpMax = LEVELS[level].hp; this.hp = this.hpMax;
    this.refreshPaths();
    for (const g of this.world.gates) g.hitT = -9;
    if (instant) return;
    this.sfx.play('build'); this.shake = .5;
    setTimeout(() => {
      this.sfx.play('win');
      this.ui.modal({ title: `${LEVELS[level].ad}!`, img: LEVELS[level].img, text: `Kale büyüdü, içeride yeni alan açıldı! Kale canı ${LEVELS[level].hp} oldu.`, btn: 'Harika!', pause: true });
    }, 2300);
  }

  // ======================================================== dalgalar
  sidesFor(n) { return n < 3 ? ['n'] : (n < 5 ? ['n', 'e'] : ['n', 'e', 'w']); }
  startWave(n) {
    this.wave = n; this.waveState = 'wave';
    const sides = this.sidesFor(n), fresh = sides.filter((s) => !this.paths[s]);
    for (const s of fresh) this.activateSide(s, true);
    const list = [], count = 8 + n * 3;
    for (let i = 0; i < count; i++) list.push({ kind: n >= 3 && i % 3 === 2 ? 'kilicli' : 'mizrakci', side: sides[i % sides.length] });
    if (n === 5) list.push({ kind: 'kaptan', side: 'n' });
    if (n === WAVES) list.push({ kind: 'kaptan', side: 'n', boss: true });
    this.toSpawn = list; this.spawnT = 0; this.waveTotal = list.length; this.waveKilled = 0;
    this.interval = Math.max(.35, 1.2 - n * .08);
    for (const s of fresh) this.alertFlash[s] = 9;
    const sub = fresh.length ? 'Yeni yönden geliyorlar!' : (n === WAVES ? 'Fare Kaptan geliyor!' : (n === 5 ? 'Fare Kaptan da aralarında!' : 'Fareler geliyor!'));
    this.ui.banner(`Saldırı ${n}`, sub);
    this.sfx.play('wave');
  }
  updateWaves(dt) {
    if (!dt || this.over) return;
    if (this.waveState === 'intro' || this.waveState === 'break') {
      if (!this.holdWaves) this.waveTimer -= dt;
      if (this.waveTimer <= 0) this.startWave(this.wave + 1);
    } else if (this.waveState === 'wave') {
      this.spawnT -= dt;
      if (this.toSpawn.length && this.spawnT <= 0) {
        const s = this.toSpawn.shift(); this.spawnMouse(s.kind, s.side, s.boss); this.spawnT = this.interval * rnd(.7, 1.3);
      }
      if (!this.toSpawn.length && !this.mice.length) {
        if (this.wave >= WAVES) this.win();
        else { this.waveState = 'break'; this.waveTimer = 9; this.ui.banner('Saldırı püskürtüldü!', 'Kılçıkları topla, kaleni güçlendir'); this.ui.checkpoint?.(this.snapshot()); }
      }
    }
  }

  // ======================================================== kayıt: kaldığın dalgadan devam
  snapshot() {
    return {
      // saldırı sürerken kaydedilirse o saldırının başından devam edilir
      wave: this.waveState === 'wave' ? Math.max(0, this.wave - 1) : this.wave, konserve: this.konserve + this.coinPile.length + this.flyingTo('tcoin') + this.stack.length + this.pile.length,
      done: this.tiles.filter((t) => t.state === 'done').map((t) => t.def.id),
      paid: Object.fromEntries(this.tiles.filter((t) => t.state === 'active' && t.left < t.def.price).map((t) => [t.def.id, t.def.price - t.left])),
    };
  }
  restore(cp) {
    const ids = new Set(cp.done || []);
    let level = 0;
    for (const t of this.tiles) {
      if (!ids.has(t.def.id)) continue;
      t.state = 'done'; t.left = 0; t.mesh.visible = false;
      if (t.def.type === 'kule') this.buildTower(t.def, true); else level = Math.max(level, t.def.level);
    }
    if (level) this.upgradeCastle(level, true);
    this.revealNext(0);
    for (const t of this.tiles) if (t.state === 'active' && cp.paid?.[t.def.id]) { t.left = Math.max(1, t.def.price - cp.paid[t.def.id]); this.drawTile(t); }
    this.konserve = Math.max(0, cp.konserve | 0); this.wave = clamp(cp.wave | 0, 0, WAVES - 1);
    for (const s of this.sidesFor(this.wave)) this.activateSide(s, true);
    this.waveState = 'break'; this.waveTimer = 6; this.hud();
  }

  win() {
    this.over = true; this.waveState = 'done'; this.sfx.play('win'); this.ui.finished?.(WAVES, true, this.kills);
    for (let i = 0; i < 6; i++) setTimeout(() => this.sparks.emit(V(this.king.pos.x + rnd(-3, 3), 2, this.king.pos.z + rnd(-3, 3)), { count: 25, color: [0xffd84a, 0xff7fb0, 0x7fd0ff][i % 3], speed: 6, life: 1.2, size: .25, gravity: 4, up: 2 }), i * 250);
    setTimeout(() => this.ui.modal({ title: 'Zafer!', img: 'img/zafer.jpg', text: 'Arka Bahçe kurtarıldı! Fare Kaptan kaçtı, krallık güvende.', btn: 'Yeniden Oyna', restart: true }), 1500);
  }
  lose(g) {
    this.over = true; this.sfx.play('lose'); this.ui.finished?.(this.wave - 1, false, this.kills);
    g.broken = true;
    g.leaves.forEach((h) => { this.debris.push({ m: h, v: V(rnd(-2, 2) - g.nx * 3, 6, rnd(-2, 2) - g.nz * 3), spin: V(rnd(-6, 6), rnd(-3, 3), rnd(-6, 6)), t: 0, life: 2.5 }); });
    this.dust(V(g.cx, .5, g.cz), 30, 1, 0xcbb89a); this.shake = .9;
    setTimeout(() => this.ui.modal({ title: 'Kale düştü!', img: 'img/yenilgi.jpg', text: `${this.wave}. saldırıda kale düştü. Kral Tekir pes etmez!`, btn: 'Son saldırıdan devam et', restart: true, lost: true }), 1800);
  }

  // ======================================================== yön oku ve ipuçları
  objective() {
    const K = this.king; let best = null, bd = 16;
    if (this.stack.length + this.flyingTo('stack') < MAX_CARRY) for (const d of this.drops) { const dd = Math.hypot(d.mesh.position.x - K.pos.x, d.mesh.position.z - K.pos.z); if (dd < bd) { bd = dd; best = d.mesh.position; } }
    if (best) return { p: best, hint: this.collected < 3 ? 'Kılçıkları topla!' : null };
    if (this.stack.length) return { p: DEPOSIT, hint: this.delivered < 3 ? 'Kılçıkları tezgaha götür!' : null };
    if (this.coinPile.length) return { p: COIN_TILE, hint: this.coinsTaken < 3 ? 'Konserveleri al!' : null };
    if (this.konserve > 0) {
      let tb = null, td = 1e9; for (const t of this.tiles) if (t.state === 'active') { const d = Math.hypot(t.def.tile[0] - K.pos.x, t.def.tile[1] - K.pos.z); if (d < td) { td = d; tb = t; } }
      if (tb) return { p: V(tb.def.tile[0], 0, tb.def.tile[1]), hint: this.built < 1 ? 'Konserveyle kule kur!' : null };
    }
    if (this.mice.length) {
      let m = null, md = 1e9; for (const o of this.mice) { const d = Math.hypot(o.pos.x - K.pos.x, o.pos.z - K.pos.z); if (d < md) { md = d; m = o; } }
      if (this.kills === 0 || md > 7) return { p: m.pos, hint: this.kills === 0 ? 'Farelere yaklaş, kral kendisi vurur!' : null };
    }
    return null;
  }
  updateGuide(dt) {
    if (!this.arrow) {
      const sh = new THREE.Shape(); sh.moveTo(0, .55); sh.lineTo(.42, 0); sh.lineTo(.17, 0); sh.lineTo(.17, -.4); sh.lineTo(-.17, -.4); sh.lineTo(-.17, 0); sh.lineTo(-.42, 0); sh.closePath();
      const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI);
      this.arrow = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: .9, depthWrite: false })); this.arrow.renderOrder = 7; this.scene.add(this.arrow);
      this.marker = new THREE.Mesh(new THREE.ConeGeometry(.28, .55, 4), new THREE.MeshBasicMaterial({ color: 0xffe14a })); this.marker.rotation.x = Math.PI; this.scene.add(this.marker);
    }
    const o = this.over ? null : this.objective(), K = this.king;
    const show = o && Math.hypot(o.p.x - K.pos.x, o.p.z - K.pos.z) > 2.3;
    this.arrow.visible = this.marker.visible = !!show;
    if (show) {
      const a = Math.atan2(o.p.x - K.pos.x, o.p.z - K.pos.z), r = 1.25 + Math.sin(this.time * 6) * .12;
      this.arrow.position.set(K.pos.x + Math.sin(a) * r, .06, K.pos.z + Math.cos(a) * r); this.arrow.rotation.y = a;
      this.marker.position.set(o.p.x, 1.6 + Math.abs(Math.sin(this.time * 4)) * .4, o.p.z); this.marker.rotation.y += dt * 3;
    }
    this.ui.hint(o?.hint ?? null);
  }

  // ======================================================== kırmızı saldırı okları
  // Farelerin geldiği yolda kapıya bakan kırmızı ok + kapı ekran dışındaysa kenarda kırmızı ok
  updateAlerts(dt) {
    this.alertEls ??= {}; this.alertMeshes ??= {};
    for (const side of Object.keys(this.paths)) {
      const pts = this.paths[side], g = this.gate(side);
      let n = 0, hitting = false;
      for (const m of this.mice) if (!m.dead && m.side === side) { n++; if (m.state === 'atk') hitting = true; }
      if (this.waveState === 'wave') n += this.toSpawn.filter((s) => s.side === side).length;
      this.alertFlash[side] = Math.max(0, (this.alertFlash[side] || 0) - dt);
      const on = !this.over && (n > 0 || this.alertFlash[side] > 0) && (this.waveState === 'wave' || this.alertFlash[side] > 0);
      // yerdeki ok
      let mesh = this.alertMeshes[side];
      if (!mesh) {
        const sh = new THREE.Shape(); sh.moveTo(0, .9); sh.lineTo(.75, 0); sh.lineTo(.3, 0); sh.lineTo(.3, -.8); sh.lineTo(-.3, -.8); sh.lineTo(-.3, 0); sh.lineTo(-.75, 0); sh.closePath();
        const geo = new THREE.ShapeGeometry(sh); geo.rotateX(-Math.PI / 2); geo.rotateY(Math.PI);
        mesh = this.alertMeshes[side] = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xff2a1f, transparent: true, depthWrite: false }));
        mesh.renderOrder = 6; this.scene.add(mesh);
      }
      mesh.visible = on;
      if (on) {
        const a = pts[Math.max(0, pts.length - 7)], b = pts[pts.length - 1], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1;
        const k = (this.time * .9) % 1;
        mesh.position.set(a.x + dx / l * k * 2.2, .08, a.z + dz / l * k * 2.2); mesh.rotation.y = Math.atan2(dx, dz);
        mesh.material.opacity = Math.sin(k * Math.PI) * .95; mesh.scale.setScalar(hitting ? 1.5 : 1.25);
      }
      // ekran kenarındaki ok
      let el = this.alertEls[side];
      if (!el) { el = this.alertEls[side] = document.createElement('div'); el.className = 'edge-ok'; el.innerHTML = '<i></i><b></b>'; this.layer.appendChild(el); }
      const s = this.project(V(g.cx + g.nx * 2, .5, g.cz + g.nz * 2));
      let dx = s.x - this.W / 2, dy = s.y - this.H / 2; if (!s.vis) { dx = -dx; dy = -dy; }
      const mx = this.W / 2 - 34, my = this.H / 2 - 70, t = Math.min(mx / (Math.abs(dx) || 1e-6), my / (Math.abs(dy) || 1e-6));
      const off = !s.vis || t < 1;
      el.style.display = on && off ? '' : 'none';
      if (on && off) {
        el.style.transform = `translate3d(${this.W / 2 + dx * Math.min(1, t)}px,${this.H / 2 + 20 + dy * Math.min(1, t)}px,0)`;
        el.firstChild.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
        el.lastChild.textContent = n ? '🐭' + n : '!'; el.classList.toggle('vur', hitting);
      }
    }
  }

  // ======================================================== ekran üstü
  updateOverlays() {
    for (const m of this.mice) {
      if (m.hp < m.maxHp && !m.boss) {
        if (!m.hpEl) { m.hpEl = document.createElement('div'); m.hpEl.className = 'hpbar low mini'; m.hpEl.innerHTML = '<i></i>'; this.layer.appendChild(m.hpEl); }
        const s = this.project(V(m.pos.x, 1.35, m.pos.z));
        m.hpEl.style.transform = `translate3d(${s.x}px,${s.y}px,0)`; m.hpEl.firstChild.style.width = Math.max(0, m.hp / m.maxHp * 100) + '%';
      }
    }
    if (this.bossM) $('boss-bar').style.width = Math.max(0, this.bossM.hp / this.bossM.maxHp * 100) + '%';
    const f = this.hp / this.hpMax;
    this.gateEls ??= {};
    for (const g of this.world.gates) {
      let el = this.gateEls[g.side];
      if (!el) { el = this.gateEls[g.side] = document.createElement('div'); el.className = 'hpbar'; el.innerHTML = '<i></i>'; this.layer.appendChild(el); }
      const vis = !!this.paths[g.side];
      el.style.display = vis ? '' : 'none'; if (!vis) continue;
      const s = this.project(V(g.cx, [1.9, 2.5, 3.0][this.world.level], g.cz));
      el.style.transform = `translate3d(${s.x}px,${s.y}px,0)`; el.firstChild.style.width = f * 100 + '%';
      el.classList.toggle('low', f < .35); el.classList.toggle('hit', this.time - (g.hitT ?? -9) < .25);
    }
    const head = this.kittens.find((k) => k.state === 'queue' && k.slot === 0 && Math.hypot(k.pos.x - QUEUE[0].x, k.pos.z - QUEUE[0].z) < .3);
    if (!this.bubble) { this.bubble = document.createElement('div'); this.bubble.className = 'bubble'; this.bubble.innerHTML = '<div class="b-in"><div class="b-fill"></div><img src="img/kilcik.png"><b></b></div>'; this.layer.appendChild(this.bubble); }
    this.bubble.style.display = head ? '' : 'none';
    if (head) {
      const s = this.project(V(head.pos.x, 1.05, head.pos.z)); this.bubble.style.transform = `translate3d(${s.x}px,${s.y}px,0)`;
      this.bubble.querySelector('b').textContent = head.want - head.got; this.bubble.querySelector('.b-fill').style.height = (head.got / head.want * 100) + '%';
    }
    const txt = this.waveState === 'break' ? `Sonraki saldırı ${Math.ceil(this.waveTimer)}` : (this.waveState === 'intro' ? 'Hazırlan!' : `Saldırı ${this.wave}/${WAVES}`);
    if (txt !== this._wt) { $('dalga-txt').textContent = txt; this._wt = txt; }
    $('dalga-bar').style.width = (this.waveState === 'wave' ? this.waveKilled / this.waveTotal * 100 : 100) + '%';
    $('kale-bar').style.width = f * 100 + '%'; $('kale-bar').parentElement.classList.toggle('low', f < .35);
  }
  hud(bumpCoin) {
    const k = $('konserve'), c = $('kilcik');
    if (k.textContent !== String(this.konserve)) { k.textContent = this.konserve; if (bumpCoin) { const e = k.parentElement; e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } }
    c.textContent = this.stack.length; $('kilcik-max').textContent = '/' + MAX_CARRY;
    c.parentElement.classList.toggle('full', this.stack.length >= MAX_CARRY);
  }
  dust(p, count = 10, size = .5, color = 0xe8dcc6) {
    this.parts.emit(V(p.x, Math.max(.2, p.y ?? .2), p.z), { count, color, speed: 2.4, life: .6, size, grow: 1.4, gravity: -.6, drag: 4, up: .4, jitter: .5 });
  }
}

function roundRect(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
