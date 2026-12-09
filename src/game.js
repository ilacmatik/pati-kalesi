// Pati Kalesi — oyun döngüsü
import * as THREE from 'three';
import * as M from './models.js';
import { World, FENCE, GATE, TEZ, KITTEN_PATH, LEVELS } from './world.js';
import { Particles, Slashes, Rings, Floaters } from './fx.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const damp = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt));
const wrapA = (a) => ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
const angDamp = (a, b, l, dt) => a + wrapA(b - a) * (1 - Math.exp(-l * dt));
const $ = (id) => document.getElementById(id);

export const WAVES = 8;
const MOUSE = {
  mizrakci: { hp: 30, speed: 1.6, dmg: 2, cd: 1.2, drop: 1, kb: 1 },
  kilicli: { hp: 22, speed: 2.5, dmg: 1.5, cd: .8, drop: 1, kb: 1.15 },
  kaptan: { hp: 220, speed: 1.05, dmg: 7, cd: 1.5, drop: 6, kb: .25 },
};
const TILES = [
  { id: 'kule1', type: 'kule', price: 10, tile: [4.6, -3.3], tower: [4.6, -5.0], after: [] },
  { id: 'kule2', type: 'kule', price: 12, tile: [-0.8, -3.3], tower: [-0.8, -5.0], after: ['kule1'] },
  { id: 'kale2', type: 'kale', price: 30, tile: [2, -0.4], level: 1, after: ['kule2'] },
  { id: 'kule3', type: 'kule', price: 20, tile: [5.0, 0.6], tower: [6.0, -2.2], after: ['kale2'] },
  { id: 'kule4', type: 'kule', price: 20, tile: [-3.9, -3.3], tower: [-3.9, -5.0], after: ['kale2'] },
  { id: 'kale3', type: 'kale', price: 40, tile: [2, -0.4], level: 2, after: ['kule3', 'kule4'] },
];
const MAX_CARRY = 12;
const KING_SPEED = 4.6;
const TABLE = { x: TEZ.x, z: FENCE.z1 };
const DEPOSIT = V(TEZ.x, 0, FENCE.z1 - 1.3);
const PILE = V(TEZ.x - .55, .84, FENCE.z1 - .05);
const COINS = V(TEZ.x + .5, .86, FENCE.z1 - .05);

export class Game {
  constructor(canvas, sfx, ui) {
    this.canvas = canvas; this.sfx = sfx; this.ui = ui;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    const s = this.scene = new THREE.Scene();
    s.background = new THREE.Color(0xa9d48a); s.fog = new THREE.Fog(0xa9d48a, 45, 95);
    this.camera = new THREE.PerspectiveCamera(32, 1, .5, 200);
    this.camDir = V(1, 1.72, 1).normalize(); this.camTarget = V(0, 0, -2); this.camDist = 24; this.shake = 0;
    s.add(new THREE.HemisphereLight(0xfff3dc, 0x6f9050, 1.7));
    const sun = this.sun = new THREE.DirectionalLight(0xffe4b8, 2.5);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 70 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
    s.add(sun, sun.target);

    this.world = new World(s);
    this.parts = new Particles(s, 900, false); this.sparks = new Particles(s, 500, true);
    this.slashes = new Slashes(s); this.rings = new Rings(s);
    this.layer = $('fx-layer'); this._pv = V();
    this.floaters = new Floaters(this.layer, (p) => this.project(p));

    // paylaşılan geometri/malzeme
    this.geo = { kilcik: M.kilcikGeo(), coin: M.coinGeo(), yarn: M.yarnGeo(.15) };
    this.mat = { vc: M.vcMat(), coin: M.coinMat() };

    this.pathPts = [];
    const c = this.world.enemyCurve, L = c.getLength();
    for (let d = 0; d <= L; d += .9) this.pathPts.push(c.getPointAt(Math.min(1, d / L)));
    const kc = new THREE.CatmullRomCurve3(KITTEN_PATH.map(([x, z]) => V(x, 0, z)));
    this.kittenSlots = []; for (let i = 0; i < 6; i++) this.kittenSlots.push(kc.getPointAt(Math.min(1, i * .95 / kc.getLength())));
    this.kittenSpawn = kc.getPointAt(1);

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
    this.pile = []; this.tableCoins = [];
    this.wave = 0; this.waveState = 'intro'; this.waveTimer = 4; this.toSpawn = []; this.spawnT = 0; this.waveTotal = 1; this.waveKilled = 0;
    this.gateMax = LEVELS[0].gateHp; this.gateHp = this.gateMax; this.gateOpen = 0; this.gateShake = 0;
    this.freeze = 0; this.paused = true; this.over = false; this.time = 0;
    this.kittens = []; for (let i = 0; i < 4; i++) this.spawnKitten(i, true);
    this.tiles = TILES.map((t) => this.makeTile(t));
    this.tiles.forEach((t) => { if (!t.def.after.length) this.revealTile(t, true); });
    this.hud();
  }

  makeKing() {
    const k = M.buildKing();
    k.root.position.set(1.5, 0, -2.5); this.scene.add(k.root);
    k.arms[0].rotation.order = 'YXZ';
    return Object.assign(k, { pos: k.root.position, yaw: Math.PI * .75, speed: 0, atk: -1, cd: 0, hitDone: false, swingYaw: 0, moving: false });
  }

  buildTezgah() {
    const t = M.buildTezgah(); t.position.set(TABLE.x, 0, TABLE.z); this.scene.add(t);
    this.world.colliders.push({ box: [TABLE.x - 1.45, TABLE.z - .5, TABLE.x + 1.45, TABLE.z + .5] });
    // bırakma alanı (yeşil kare, reklamdaki gibi)
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.fillStyle = 'rgba(80,230,90,.45)'; x.strokeStyle = '#7dff6e'; x.lineWidth = 10; roundRect(x, 8, 8, 112, 112, 22); x.fill(); x.stroke();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(DEPOSIT.x, .03, DEPOSIT.z); m.renderOrder = 2; this.scene.add(m); this.depositMesh = m;
    // işçi kedi
    const isci = M.buildIsci(); isci.root.position.set(TABLE.x + 1.75, 0, TABLE.z - .75); isci.root.rotation.y = Math.PI * .8; this.scene.add(isci.root);
    this.isci = Object.assign(isci, { hop: 0 });
    this.world.colliders.push({ x: isci.root.position.x, z: isci.root.position.z, r: .35 });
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
    addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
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
    this.updateTezgah(g); this.updateKittens(g); this.updateTiles(g); this.updateGate(g); this.updateWaves(g);
    this.world.update(g, (p) => this.dust(p, 6, .5));
    this.parts.update(dt); this.sparks.update(dt); this.slashes.update(dt); this.rings.update(dt); this.floaters.update(dt);
    this.updateGuide(dt); this.updateOverlays();
  }

  updateCamera(dt) {
    const k = this.king.pos;
    const tx = clamp(k.x, -16, 18), tz = clamp(k.z, -30, 14);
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
    // ekran yönünden dünya yönüne (kamera +x+z köşesinden bakıyor)
    // ekran sağı = dünya (1,0,-1), ekran aşağısı = dünya (1,0,1)
    const mx = (inp.x + inp.y) * Math.SQRT1_2, mz = (-inp.x + inp.y) * Math.SQRT1_2;
    const prev = K.pos.clone();
    K.speed = damp(K.speed, mag * KING_SPEED, 14, dt);
    if (mag > .05) { const l = Math.hypot(mx, mz); K.dirX = mx / l; K.dirZ = mz / l; K.yawMove = Math.atan2(K.dirX, K.dirZ); }
    if (K.speed > .05 && K.dirX !== undefined) { K.pos.x += K.dirX * K.speed * dt; K.pos.z += K.dirZ * K.speed * dt; }
    this.collide(K.pos, prev, .38, true);
    K.moving = K.speed > .4;

    // otomatik saldırı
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
    // yönelme
    const wantYaw = K.atk >= 0 ? K.swingYaw : (K.yawMove ?? K.yaw);
    K.yaw = angDamp(K.yaw, wantYaw, K.atk >= 0 ? 30 : 14, dt);
    K.root.rotation.y = K.yaw;
    this.animCat(K, dt, K.speed / KING_SPEED);
    // kılıç kolu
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
      this.sfx.play(hits && kills ? 'crit' : 'hit');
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
  collide(p, prev, r, king) {
    const th = .32, { x0, x1, z0, z1 } = FENCE;
    const wallX = (wx) => { if (p.z > z0 - th - r && p.z < z1 + th + r && Math.abs(p.x - wx) < r + th) p.x = wx + Math.sign(prev.x - wx || 1) * (r + th); };
    const wallZ = (wz, gap) => {
      if (p.x > x0 - th - r && p.x < x1 + th + r && Math.abs(p.z - wz) < r + th) {
        if (gap && Math.abs(p.x - gap.x) < gap.half - .05) return;
        p.z = wz + Math.sign(prev.z - wz || 1) * (r + th);
      }
    };
    wallX(x0); wallX(x1); wallZ(z0, king ? GATE : null); wallZ(z1, null);
    // kapı direkleri
    for (const sx of [-1, 1]) this.pushCircle(p, GATE.x + sx * (GATE.half + .15), z0, .42, r);
    for (const c of this.world.colliders) {
      if (c.box) {
        const [ax, az, bx, bz] = c.box;
        if (p.x > ax - r && p.x < bx + r && p.z > az - r && p.z < bz + r) {
          const o = [p.x - (ax - r), (bx + r) - p.x, p.z - (az - r), (bz + r) - p.z], i = o.indexOf(Math.min(...o));
          if (i === 0) p.x = ax - r; else if (i === 1) p.x = bx + r; else if (i === 2) p.z = az - r; else p.z = bz + r;
        }
      } else this.pushCircle(p, c.x, c.z, c.r, r);
    }
    p.x = clamp(p.x, -22, 23); p.z = clamp(p.z, -32, 16);
  }
  pushCircle(p, cx, cz, cr, r) {
    const dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz), m = cr + r;
    if (d < m && d > 1e-4) { p.x = cx + dx / d * m; p.z = cz + dz / d * m; }
  }

  // ======================================================== fareler
  spawnMouse(kind, boss = false) {
    const st = MOUSE[kind], rig = M.buildMouse(kind);
    const p0 = this.pathPts[0];
    rig.root.position.set(p0.x + rnd(-.8, .8), 0, p0.z + rnd(-.5, .5)); this.scene.add(rig.root);
    const hp = boss ? 450 : st.hp;
    const m = Object.assign(rig, {
      kind, st, hp, maxHp: hp, pos: rig.root.position, vel: V(), yaw: 0, pi: 1, state: 'walk', atkT: rnd(0, .8), flash: 0, squash: 0,
      walk: rnd(0, 6), r: kind === 'kaptan' ? .5 : .3, slotX: rnd(-1.05, 1.05), poke: 0, dead: false, boss: kind === 'kaptan', hpEl: null,
    });
    this.mice.push(m);
    if (m.boss) { $('boss').classList.remove('hidden'); this.bossM = m; }
  }

  updateMice(dt) {
    if (!dt) return;
    const gz = FENCE.z0;
    for (const m of this.mice) {
      if (m.dead) continue;
      const st = m.st;
      // geri itilme
      m.pos.addScaledVector(m.vel, dt); m.vel.multiplyScalar(Math.exp(-9 * dt));
      let tx, tz;
      if (m.pi < this.pathPts.length) { const p = this.pathPts[m.pi]; tx = p.x; tz = p.z; if (Math.hypot(tx - m.pos.x, tz - m.pos.z) < 1.0) m.pi++; }
      else { tx = GATE.x + m.slotX; tz = gz - .8; }
      let dx = tx - m.pos.x, dz = tz - m.pos.z; const d = Math.hypot(dx, dz) || 1;
      let vx = 0, vz = 0;
      const atGate = !this.over && m.pos.z > gz - 1.25 - m.r && Math.abs(m.pos.x - GATE.x) < GATE.half + .7;
      if (m.state === 'walk' && atGate && m.pi >= this.pathPts.length) m.state = 'atk';
      if (m.state === 'atk' && !atGate) m.state = 'walk';
      if (m.state === 'walk') { vx = dx / d * st.speed; vz = dz / d * st.speed; if (d < .15) vx = vz = 0; }
      if (this.over) { vx = vz = 0; }
      // birbirini itme
      for (const o of this.mice) {
        if (o === m || o.dead) continue;
        const ox = m.pos.x - o.pos.x, oz = m.pos.z - o.pos.z, od = Math.hypot(ox, oz), mm = m.r + o.r + .08;
        if (od < mm && od > 1e-4) { const f = (mm - od) / mm * 6; vx += ox / od * f; vz += oz / od * f; }
      }
      m.pos.x += vx * dt; m.pos.z += vz * dt;
      if (Math.abs(m.pos.x) < FENCE.x1 + .6 && m.pos.z > gz - .45 - m.r) m.pos.z = gz - .45 - m.r; // içeri giremez
      this.pushCircle(m.pos, this.king.pos.x, this.king.pos.z, .3, m.r);
      const sp = Math.hypot(vx, vz);
      // yön
      const want = m.state === 'atk' ? Math.atan2(GATE.x - m.pos.x, gz - m.pos.z) : (sp > .2 ? Math.atan2(vx, vz) : m.yaw);
      m.yaw = angDamp(m.yaw, want, 10, dt); m.root.rotation.y = m.yaw;
      // saldırı
      if (m.state === 'atk') {
        m.atkT -= dt;
        if (m.atkT <= 0) { m.atkT = st.cd * rnd(.85, 1.15); m.poke = .25; this.gateHit(st.dmg, m); }
      }
      // animasyon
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
    // ölüleri temizle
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
    // kask uçar
    const h = new THREE.Mesh(M.helmetGeo(m.kind), this.mat.vc); h.castShadow = true;
    h.position.set(m.pos.x, .78 * (m.boss ? 1.55 : 1), m.pos.z); h.scale.setScalar(m.boss ? 1.55 : 1); this.scene.add(h);
    const dx = m.pos.x - from.x, dz = m.pos.z - from.z, d = Math.hypot(dx, dz) || 1;
    this.debris.push({ m: h, v: V(dx / d * 3 + rnd(-1, 1), rnd(5, 7), dz / d * 3 + rnd(-1, 1)), spin: V(rnd(-12, 12), rnd(-6, 6), rnd(-12, 12)), t: 0, life: 1.4 });
    for (let i = 0; i < m.st.drop; i++) this.spawnDrop(m.pos);
    if (m.boss) { $('boss').classList.add('hidden'); this.bossM = null; this.shake = .8; this.freeze = .15; }
  }

  // ======================================================== kapı
  gateHit(dmg, m) {
    if (this.over) return;
    this.gateHp -= dmg; this.gateShake = .2; this.sfx.play('gate', .1);
    const col = [0xd2a56e, 0x8a5a35, 0xa9a59c][this.world.level];
    this.parts.emit(V(m.pos.x * .3 + GATE.x * .7, .6, FENCE.z0 - .2), { count: 3, color: col, speed: 3, life: .5, size: .14, gravity: 9, up: .9 });
    if (this.gateHp <= 0) { this.gateHp = 0; this.lose(); }
  }
  updateGate(dt) {
    const K = this.king, near = !this.over && Math.hypot(K.pos.x - GATE.x, K.pos.z - FENCE.z0) < 2.1;
    this.gateOpen = damp(this.gateOpen, near ? 1 : 0, 8, dt || .016);
    this.gateShake = Math.max(0, this.gateShake - (dt || 0));
    const sh = this.gateShake > 0 ? Math.sin(this.time * 70) * this.gateShake * .25 : 0;
    const L = this.world.gateParts.leaves;
    if (!this.over) { L[0].rotation.y = -1.3 * this.gateOpen + sh; L[1].rotation.y = 1.3 * this.gateOpen - sh; }
    if (this.waveState === 'break' && this.gateHp < this.gateMax) this.gateHp = Math.min(this.gateMax, this.gateHp + 10 * dt);
  }

  // ======================================================== kuleler
  buildTower(def) {
    const [x, z] = def.tower, tree = M.buildCatTree(); tree.position.set(x, 0, z); tree.scale.set(1, .001, 1); tree.castShadow = true; this.scene.add(tree);
    const cat = M.buildYumakci(); cat.root.position.set(x, 2.07, z); cat.root.scale.setScalar(.001); this.scene.add(cat.root); cat.shadow.visible = false;
    cat.arms[0].rotation.order = 'YXZ';
    const t = { pos: V(x, 0, z), tree, cat, cd: 1, th: -1, grow: 0, yaw: Math.PI };
    this.towers.push(t); this.world.colliders.push({ x, z, r: .72 });
    this.dust(V(x, .2, z), 16, .7); this.rings.spawn(V(x, 0, z), 0xffe27a, 2.5, .5);
    this.sfx.play('build'); this.shake = .35; this.built++;
    this.floaters.spawn('Yumakçı geldi!', V(x, 2.8, z), 'gain', { life: 1.4, rise: 40 });
  }
  updateTowers(dt) {
    if (!dt) return;
    for (const t of this.towers) {
      t.grow += dt;
      const k = Math.min(1, t.grow / .5), e = 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
      t.tree.scale.set(1, Math.max(.001, e), 1);
      const k2 = clamp((t.grow - .45) / .35, 0, 1), e2 = 1 + 2.7 * Math.pow(k2 - 1, 3) + 1.7 * Math.pow(k2 - 1, 2);
      t.cat.root.scale.setScalar(Math.max(.001, e2 * .85)); t.cat.root.position.y = 2.07 * e;
      if (k2 < 1) continue;
      // hedef bul
      let best = null, bd = 9.5;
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
        if (q > .4) { t.th = -1; t.cd = 1.15; }
      } else { arm.rotation.x = damp(arm.rotation.x, -.9 + Math.sin(this.time * 3) * .05, 8, dt); }
      if (t.cd < .55) t.cat.ball.visible = true;
      this.animCat(t.cat, dt, 0);
    }
  }
  throwYarn(t) {
    const m = t.target; if (!m || m.dead) return;
    const from = V(t.pos.x + Math.sin(t.yaw) * .3, 2.9, t.pos.z + Math.cos(t.yaw) * .3);
    const d = Math.hypot(m.pos.x - from.x, m.pos.z - from.z), dur = clamp(d / 11, .35, .85);
    const vel = m.state === 'walk' && m.pi < this.pathPts.length ? m.st.speed : 0;
    const p = this.pathPts[Math.min(m.pi, this.pathPts.length - 1)], ddx = p.x - m.pos.x, ddz = p.z - m.pos.z, dl = Math.hypot(ddx, ddz) || 1;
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
        this.rings.spawn(p.to, 0x8fb2ff, 1.1, .25); this.sfx.play('yarn', .06);
        let hit = false;
        for (const m of this.mice) { if (m.dead) continue; if (Math.hypot(m.pos.x - p.to.x, m.pos.z - p.to.z) < .85 + m.r) { this.hurt(m, Math.round(rnd(9, 12)), p.to, false, .5); hit = true; } }
        if (hit) this.shake = Math.max(this.shake, .12);
      }
    }
  }

  // ======================================================== ganimet
  spawnDrop(at) {
    const mesh = new THREE.Mesh(this.geo.kilcik, this.mat.vc); mesh.castShadow = true;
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
        if (Math.abs(p.x) < FENCE.x1 && p.z > FENCE.z0 - .5 && p.z < FENCE.z0 + .5) p.z = FENCE.z0 - .5; // çitin üstüne düşmesin
      } else {
        p.y = .14 + Math.sin(this.time * 4 + i) * .05; d.mesh.rotation.y += dt * 1.6;
        if (Math.random() < dt * 1.2) this.sparks.emit(V(p.x, .35, p.z), { count: 1, color: 0xfff4c0, speed: .4, life: .5, size: .12, gravity: -1 });
      }
      if (d.t > .35 && this.stack.length + this.flyingToStack() < MAX_CARRY && Math.hypot(p.x - K.pos.x, p.z - K.pos.z) < 1.5) {
        this.drops.splice(i, 1); this.collected++;
        this.fly(d.mesh, p.clone(), () => this.stackTop(this.stack.length), .22, 1.2, () => { this.stack.push(d.mesh); this.sfx.play('pickup'); this.hud(); }, 'stack');
      } else if (d.t > .35 && this.stack.length >= MAX_CARRY && Math.hypot(p.x - K.pos.x, p.z - K.pos.z) < 1.5 && this.time - (this.fullMsg || 0) > 1.5) {
        this.fullMsg = this.time; this.floaters.spawn('Sırtın dolu!', V(K.pos.x, 2.2, K.pos.z), 'gain', { life: 1 }); this.sfx.play('full');
      }
    }
  }
  flyingToStack() { let n = 0; for (const f of this.fliers) if (f.tag === 'stack') n++; return n; }
  stackTop(i) {
    const K = this.king, bx = -Math.sin(K.yaw) * .36, bz = -Math.cos(K.yaw) * .36;
    return V(K.pos.x + bx, .7 + i * .085 + K.body.position.y, K.pos.z + bz);
  }
  updateStack(dt) {
    const K = this.king;
    this.stack.forEach((m, i) => {
      const t = this.stackTop(i), l = Math.max(5, 26 - i * 1.6);
      m.position.x = damp(m.position.x, t.x, l, dt); m.position.z = damp(m.position.z, t.z, l, dt); m.position.y = damp(m.position.y, t.y, 30, dt);
      m.rotation.set(Math.sin(this.time * 6 + i) * .04 * K.speed, K.yaw + Math.PI / 2 + Math.sin(i * 1.7) * .25, 0);
    });
  }

  // genel uçuş (ganimet → sırt, sırt → tezgah, konserve → kral …)
  fly(mesh, from, to, dur, arc, done, tag, spin = 0) {
    if (!mesh.parent) this.scene.add(mesh);
    this.fliers.push({ mesh, from, to, dur, arc, done, tag, t: 0, spin, s0: mesh.scale.x });
  }
  updateFliers(dt) {
    if (!dt) return;
    for (let i = this.fliers.length - 1; i >= 0; i--) {
      const f = this.fliers[i]; f.t += dt; const k = Math.min(1, f.t / f.dur), e = k * k * (3 - 2 * k);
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

  // ======================================================== tezgah + yavru kediler
  onDeposit() { const K = this.king; return Math.abs(K.pos.x - DEPOSIT.x) < .95 && Math.abs(K.pos.z - DEPOSIT.z) < .95; }
  updateTezgah(dt) {
    if (!dt) return;
    const on = this.onDeposit();
    this.depositMesh.scale.setScalar(on ? 1.06 + Math.sin(this.time * 12) * .03 : 1);
    this.depT = (this.depT ?? 0) - dt; this.colT = (this.colT ?? 0) - dt;
    if (on && this.stack.length && this.depT <= 0 && this.pile.length + this.flyingPile() < 14) {
      this.depT = .085;
      const m = this.stack.pop(), idx = this.pile.length + this.flyingPile();
      const to = V(PILE.x + rnd(-.12, .12), PILE.y + idx * .06, PILE.z + rnd(-.1, .1));
      this.fly(m, m.position.clone(), to, .22, .8, () => { this.pile.push(m); m.rotation.set(0, rnd(0, 6), 0); this.sfx.play('drop'); }, 'pile');
      this.delivered++; this.hud();
    }
    if (on && this.tableCoins.length && this.colT <= 0) {
      this.colT = .05;
      const c = this.tableCoins.pop();
      this.fly(c, c.position.clone(), () => V(this.king.pos.x, 1.2, this.king.pos.z), .2, .9, () => {
        this.scene.remove(c); this.konserve++; this.coinsTaken++; this.sfx.play('coin'); this.hud(true);
      }, 'coin', 10);
    }
    // işçi kedi
    const I = this.isci; I.hop = Math.max(0, I.hop - dt);
    I.root.position.y = Math.sin((1 - I.hop / .35) * Math.PI) * (I.hop > 0 ? .25 : 0);
    this.animCat(I, dt, 0);
    I.arms[1].rotation.x = -.4 + Math.sin(this.time * 5) * .5; I.arms[1].rotation.z = -.9;
  }
  flyingPile() { let n = 0; for (const f of this.fliers) if (f.tag === 'pile') n++; return n; }

  spawnKitten(slot, instant) {
    const rig = M.buildKitten(Math.floor(Math.random() * 4));
    const p = instant ? this.kittenSlots[slot] : this.kittenSpawn;
    rig.root.position.set(p.x, 0, p.z); this.scene.add(rig.root);
    const k = Object.assign(rig, { slot, want: 2 + (Math.random() < .5 ? 1 : 0), got: 0, state: 'queue', pos: rig.root.position, yaw: Math.PI, takeT: .3, hop: 0, exit: 0 });
    this.kittens.push(k); return k;
  }
  updateKittens(dt) {
    if (!dt) return;
    const head = this.kittens.find((k) => k.state === 'queue' && k.slot === 0);
    for (const k of this.kittens) {
      let target = null;
      if (k.state === 'queue') target = this.kittenSlots[k.slot];
      else if (k.state === 'leave') {
        const ex = [V(TEZ.x + 1.8, 0, FENCE.z1 + 1.6), V(3, 0, 8.6), V(8, 0, 11), V(12, 0, 15)];
        target = ex[Math.min(k.exit, ex.length - 1)];
        if (Math.hypot(target.x - k.pos.x, target.z - k.pos.z) < .3) { k.exit++; if (k.exit >= ex.length) k.gone = true; }
      }
      let sp = 0;
      if (target && k.state !== 'happy') {
        const dx = target.x - k.pos.x, dz = target.z - k.pos.z, d = Math.hypot(dx, dz);
        if (d > .05) { const s = Math.min(d / dt, 2.4); k.pos.x += dx / d * s * dt; k.pos.z += dz / d * s * dt; sp = s; k.yaw = angDamp(k.yaw, Math.atan2(dx, dz), 10, dt); }
        else if (k.state === 'queue') k.yaw = angDamp(k.yaw, Math.PI, 8, dt);
      }
      k.root.rotation.y = k.yaw;
      k.hop = Math.max(0, k.hop - dt);
      k.root.position.y = k.hop > 0 ? Math.abs(Math.sin(k.hop * 14)) * .3 : 0;
      this.animCat(k, dt, sp / 2.4);
    }
    // sıradaki yavru tezgahtan kılçık alır
    if (head && Math.hypot(head.pos.x - this.kittenSlots[0].x, head.pos.z - this.kittenSlots[0].z) < .2) {
      head.takeT -= dt;
      if (head.got < head.want && this.pile.length && head.takeT <= 0) {
        head.takeT = .3; head.got++;
        const m = this.pile.pop();
        this.fly(m, m.position.clone(), V(head.pos.x, .7, head.pos.z), .25, .6, () => { this.scene.remove(m); this.sfx.play('pickup'); }, 'kitten');
      }
      if (head.got >= head.want && head.takeT <= 0) {
        head.state = 'happy'; head.hop = .6; this.isci.hop = .35; this.sfx.play('happy');
        this.sparks.emit(V(head.pos.x, 1.0, head.pos.z), { count: 10, color: 0xff7fb0, speed: 2.5, life: .8, size: .22, gravity: -1.5, up: 2 });
        const pay = head.want * 2;
        for (let i = 0; i < pay; i++) {
          const c = new THREE.Mesh(this.geo.coin, this.mat.coin); c.castShadow = true; c.position.set(head.pos.x, .8, head.pos.z);
          setTimeout(() => {
            const n = this.tableCoins.length + this.coinsFlying(), col = n % 2, row = Math.floor(n / 2);
            this.fly(c, c.position.clone(), V(COINS.x + col * .36, COINS.y + row * .065, COINS.z), .3, 1, () => { this.tableCoins.push(c); this.sfx.play('coin'); }, 'tcoin', 8);
          }, i * 70);
        }
        setTimeout(() => {
          head.state = 'leave'; head.slot = -1;
          for (const k of this.kittens) if (k.state === 'queue') k.slot--;
          this.spawnKitten(this.kittens.filter((k) => k.state === 'queue').length, false);
        }, 650);
      }
    }
    for (let i = this.kittens.length - 1; i >= 0; i--) if (this.kittens[i].gone) { this.scene.remove(this.kittens[i].root); this.kittens.splice(i, 1); }
  }
  coinsFlying() { let n = 0; for (const f of this.fliers) if (f.tag === 'tcoin') n++; return n; }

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
    // içerik ekrana göre dik dursun diye 45° döndürülür (kamera çapraz bakıyor)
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
  updateTiles(dt) {
    if (!dt) return;
    const K = this.king;
    for (const t of this.tiles) {
      if (t.state !== 'active') continue;
      t.pop = Math.min(1, t.pop + dt * 2.5);
      const e = 1 + 2.7 * Math.pow(t.pop - 1, 3) + 1.7 * Math.pow(t.pop - 1, 2);
      const [tx, tz] = t.def.tile, on = Math.hypot(K.pos.x - tx, K.pos.z - tz) < 1.05;
      t.mesh.scale.setScalar(Math.max(.01, e) * (on ? 1.07 + Math.sin(this.time * 14) * .03 : 1));
      t.payT -= dt;
      if (on && this.konserve > 0 && t.left > 0 && t.payT <= 0) {
        t.payT = .055; this.konserve--; t.left--; this.hud();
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
    for (const o of this.tiles) if (o.state === 'hidden' && o.def.after.every((id) => this.tiles.find((q) => q.def.id === id).state === 'done')) setTimeout(() => this.revealTile(o), 900);
  }
  upgradeCastle(level) {
    this.world.buildFence(level, true);
    this.gateMax = LEVELS[level].gateHp; this.gateHp = this.gateMax;
    this.sfx.play('build'); this.shake = .5;
    setTimeout(() => {
      this.sfx.play('win');
      this.ui.modal({ title: `${LEVELS[level].ad}!`, img: LEVELS[level].img, text: `Kapı canı ${LEVELS[level].gateHp} oldu. Fareler artık zor girer!`, btn: 'Harika!', pause: true });
    }, 2100);
  }

  // ======================================================== dalgalar
  startWave(n) {
    this.wave = n; this.waveState = 'wave';
    const list = [], count = 4 + n * 2;
    for (let i = 0; i < count; i++) list.push(n >= 3 && i % 3 === 2 ? 'kilicli' : 'mizrakci');
    if (n === 4) list.push('kaptan');
    if (n === WAVES) list.push('boss');
    this.toSpawn = list; this.spawnT = 0; this.waveTotal = list.length; this.waveKilled = 0;
    this.interval = Math.max(.55, 1.35 - n * .1);
    this.ui.banner(`Dalga ${n}`, n === WAVES ? 'Fare Kaptan geliyor!' : (n === 1 ? 'Fareler geliyor!' : ''));
    this.sfx.play('wave');
  }
  updateWaves(dt) {
    if (!dt || this.over) return;
    if (this.waveState === 'intro' || this.waveState === 'break') {
      this.waveTimer -= dt;
      if (this.waveTimer <= 0) this.startWave(this.wave + 1);
    } else if (this.waveState === 'wave') {
      this.spawnT -= dt;
      if (this.toSpawn.length && this.spawnT <= 0) {
        const k = this.toSpawn.shift(); this.spawnMouse(k === 'boss' ? 'kaptan' : k, k === 'boss'); this.spawnT = this.interval * rnd(.7, 1.3);
      }
      if (!this.toSpawn.length && !this.mice.length) {
        if (this.wave >= WAVES) this.win();
        else { this.waveState = 'break'; this.waveTimer = 8; this.ui.banner('Dalga temizlendi!', 'Kılçıkları topla, kaleni güçlendir'); }
      }
    }
  }

  win() {
    this.over = true; this.waveState = 'done'; this.sfx.play('win'); this.ui.saveBest(WAVES, true);
    for (let i = 0; i < 6; i++) setTimeout(() => this.sparks.emit(V(this.king.pos.x + rnd(-3, 3), 2, this.king.pos.z + rnd(-3, 3)), { count: 25, color: [0xffd84a, 0xff7fb0, 0x7fd0ff][i % 3], speed: 6, life: 1.2, size: .25, gravity: 4, up: 2 }), i * 250);
    setTimeout(() => this.ui.modal({ title: 'Zafer!', img: 'img/zafer.jpg', text: 'Arka Bahçe kurtarıldı! Fare Kaptan kaçtı, krallık güvende.', btn: 'Yeniden Oyna', restart: true }), 1500);
  }
  lose() {
    this.over = true; this.sfx.play('lose'); this.ui.saveBest(this.wave, false);
    const L = this.world.gateParts.leaves;
    L.forEach((h, i) => { this.debris.push({ m: h, v: V(rnd(-2, 2), 6, 5), spin: V(rnd(-6, 6), rnd(-3, 3), rnd(-6, 6)), t: 0, life: 2.5 }); });
    this.dust(V(GATE.x, .5, FENCE.z0), 30, 1, 0xcbb89a); this.shake = .9;
    setTimeout(() => this.ui.modal({ title: 'Kale düştü!', img: 'img/yenilgi.jpg', text: `Dalga ${this.wave}'e kadar dayandın. Kral Tekir pes etmez!`, btn: 'Tekrar Dene', restart: true }), 1800);
  }

  // ======================================================== yön okları ve ipuçları
  objective() {
    const K = this.king; let best = null, bd = 16;
    if (this.stack.length + this.flyingToStack() < MAX_CARRY) for (const d of this.drops) { const dd = Math.hypot(d.mesh.position.x - K.pos.x, d.mesh.position.z - K.pos.z); if (dd < bd) { bd = dd; best = d.mesh.position; } }
    if (best) return { p: best, hint: this.collected < 3 ? 'Kılçıkları topla!' : null };
    if (this.stack.length) return { p: DEPOSIT, hint: this.delivered < 3 ? 'Kılçıkları tezgaha götür!' : null };
    if (this.tableCoins.length) return { p: DEPOSIT, hint: this.coinsTaken < 3 ? 'Konserveleri al!' : null };
    if (this.konserve > 0) {
      let tb = null, td = 1e9; for (const t of this.tiles) if (t.state === 'active') { const d = Math.hypot(t.def.tile[0] - K.pos.x, t.def.tile[1] - K.pos.z); if (d < td) { td = d; tb = t; } }
      if (tb) return { p: V(tb.def.tile[0], 0, tb.def.tile[1]), hint: this.built < 1 ? 'Konserveyle kule kur!' : null };
    }
    if (this.kills === 0 && this.mice.length) { let m = this.mice[0]; return { p: m.pos, hint: 'Farelere yaklaş, kral kendisi vurur!' }; }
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

  // ======================================================== ekran üstü (can çubukları, baloncuk)
  updateOverlays() {
    for (const m of this.mice) {
      if (m.hp < m.maxHp && !m.boss) {
        if (!m.hpEl) { m.hpEl = document.createElement('div'); m.hpEl.className = 'hpbar low'; m.hpEl.innerHTML = '<i></i>'; m.hpEl.style.width = '40px'; m.hpEl.style.height = '7px'; m.hpEl.style.marginLeft = '-20px'; this.layer.appendChild(m.hpEl); }
        const s = this.project(V(m.pos.x, 1.35, m.pos.z));
        m.hpEl.style.transform = `translate3d(${s.x}px,${s.y}px,0)`; m.hpEl.firstChild.style.width = Math.max(0, m.hp / m.maxHp * 100) + '%';
      }
    }
    if (this.bossM) $('boss-bar').style.width = Math.max(0, this.bossM.hp / this.bossM.maxHp * 100) + '%';
    if (!this.gateEl) { this.gateEl = document.createElement('div'); this.gateEl.className = 'hpbar'; this.gateEl.innerHTML = '<i></i>'; this.layer.appendChild(this.gateEl); }
    const gs = this.project(V(GATE.x, [1.9, 2.5, 3.0][this.world.level], FENCE.z0));
    this.gateEl.style.transform = `translate3d(${gs.x}px,${gs.y}px,0)`; const f = this.gateHp / this.gateMax;
    this.gateEl.firstChild.style.width = f * 100 + '%'; this.gateEl.classList.toggle('low', f < .35);
    // yavru baloncuğu
    const head = this.kittens.find((k) => k.state === 'queue' && k.slot === 0 && Math.hypot(k.pos.x - this.kittenSlots[0].x, k.pos.z - this.kittenSlots[0].z) < .3);
    if (!this.bubble) { this.bubble = document.createElement('div'); this.bubble.className = 'bubble'; this.bubble.innerHTML = '<div class="b-in"><div class="b-fill"></div><img src="img/kilcik.png"><b></b></div>'; this.layer.appendChild(this.bubble); }
    this.bubble.style.display = head ? '' : 'none';
    if (head) {
      const s = this.project(V(head.pos.x, 1.05, head.pos.z)); this.bubble.style.transform = `translate3d(${s.x}px,${s.y}px,0)`;
      this.bubble.querySelector('b').textContent = head.want - head.got; this.bubble.querySelector('.b-fill').style.height = (head.got / head.want * 100) + '%';
    }
    // dalga çubuğu
    const txt = this.waveState === 'break' ? `Sonraki dalga ${Math.ceil(this.waveTimer)}` : (this.waveState === 'intro' ? 'Hazırlan!' : `Dalga ${this.wave}/${WAVES}`);
    if (txt !== this._wt) { $('dalga-txt').textContent = txt; this._wt = txt; }
    $('dalga-bar').style.width = (this.waveState === 'wave' ? this.waveKilled / this.waveTotal * 100 : 100) + '%';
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
