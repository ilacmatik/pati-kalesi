// Pati Kalesi — oyun döngüsü
import { Efekt } from './efekt.js?v=202';
import { isaret } from './blender3d.js?v=202';
import * as THREE from 'three';
import { PARLAK, ORTA, APPLE, SonIslem, ortam, suZaman, suKarart, cubuk, yaz } from './grafik.js?v=202';
import * as M from './models.js?v=202';
import { World, LEVELS, GATE_HALF, KITTEN_PATH } from './world.js?v=202';
import { Particles, Slashes, Rings, Floaters } from './fx.js?v=202';
import { HARITA, ENEMY, RAID, REGIONS } from './data.js?v=202';
import { Kingdom } from './kingdom.js?v=202';
import { Gather } from './gather.js?v=202';
import { Komutan } from './komutan.js?v=202';
import { Zeka } from './zeka.js?v=202';
import { GucOyun } from './savasGucu.js?v=202';
import { TurOyun } from './saldiriTur.js?v=202';
import { EserCiz } from './eserCiz.js?v=202';
import { OyunEvi } from './oyunEvi.js?v=202';
import { YilSahne } from './yilbasi.js?v=202';
import { DostSahne } from './dost.js?v=202';
import { AkvEv } from './akvEv.js?v=202';
import { Army } from './army.js?v=202';
import { Visitors } from './visitors.js?v=202';
import { Patrol } from './patrol.js?v=202';
import { SavasHis } from './savasHis.js?v=202';
import { KarakolOyun } from './karakolSahne.js?v=202';
import { TuristOyun } from './turistSahne.js?v=202';
import { BiliyorOyun } from './biliyor.js?v=202';
import { GucOyunu } from './gucSayfa.js?v=202';
import { TatilOyun } from './tatilSahne.js?v=202';
import { LunaBin } from './lunaBin.js?v=202';
import { Kafile } from './kafile.js?v=202';
import { Sahne } from './sahne.js?v=202';
import { Avm } from './avm.js?v=202';
import { Savas2 } from './savas2.js?v=202';
import { Ahali } from './ahali.js?v=202';
import { Meydan } from './meydan.js?v=202';
import { Mera } from './mera.js?v=202';
import { GarSahne } from './garSahne.js?v=202';
import { Liman } from './liman.js?v=202';
import { Blender3 } from './blender3d.js?v=202';
import { kral3dTick, kilicUcu } from './kral3d.js?v=202';
import { KILIC } from './kilic.js?v=202';
import { MahalleOyun } from './mahalle.js?v=202';
import { YolAg } from './yolag.js?v=202';
import { Cevre } from './cevre.js?v=202';
import { KaleYangin } from './kaleYangin.js?v=202';
import { KaleInsaat } from './kaleInsaat.js?v=202';
import { Tasi } from './tasi.js?v=202';
import { Kral } from './kral.js?v=202';
import { BalonAnlat } from './balonAnlat.js?v=202';
import { YetGor } from './yetGor.js?v=202';
import { EjderKoy } from './ejderKoy.js?v=202';
// HUD sayıları: 12.345 → 12,3B, 1.250.000 → 1,25M — kutular taşmasın
const kisa = (n) => { n = Math.floor(n); if (n < 10000) return String(n); if (n < 999500) return (n / 1000).toFixed(n < 1e5 ? 1 : 0).replace('.', ',') + 'B'; return (n / 1e6).toFixed(n < 1e7 ? 2 : 1).replace('.', ',') + 'M'; };

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const VIS = 1.3; // karakterler yukarıdan da seçilsin diye biraz büyük
const RANK = ['firtina', 'ejder', 'mamut', 'kurtkral', 'kralbuldok', 'kaptan', 'kartal', 'buldok', 'rakun', 'tilki', 'kostebek', 'kuzgun', 'kopek', 'kilicli', 'mizrakci'];
const damp = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt));
const wrapA = (a) => ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
const angDamp = (a, b, l, dt) => a + wrapA(b - a) * (1 - Math.exp(-l * dt));
const elastic = (k) => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
const $ = (id) => document.getElementById(id);

const TOWER = { range: 8, cd: 2.0, dmg: [5, 8], splash: .65 };
const KING_SPEED = 4.6;
// Tezgah kalenin içinde; yavru kediler kedi kapısından girip sıraya dizilir
const TABLE = { x: -4.2, z: 4.4 };
const DEPOSIT = V(-2.75, 0, 4.4);
const COIN_TILE = V(-2.75, 0, 2.2);
const PILE = V(-4.2, .84, 4.4);
const QUEUE = [[-5.3, 4.4], [-5.45, 5.35], [-5.7, 6.25], [-6, 7.4], [-6.5, 8.5], [-7.6, 9.6], [-9, 11.4]].map(([x, z]) => V(x, 0, z));
const EXIT = [[-6.6, 5.2], [-6.5, 6.4], [-6.05, 7.9], [-8, 10.2], [-12, 15.6], [-18, 23.2]].map(([x, z]) => V(x, 0, z));
const KITTEN_SPAWN = V(KITTEN_PATH.at(-1)[0], 0, KITTEN_PATH.at(-1)[1]);

export class Game {
  constructor(canvas, sfx, ui) {
    this.canvas = canvas; this.sfx = sfx; this.ui = ui;
    // yüksek çözünürlüklü telefonlarda (iPhone vb.) kenar yumuşatma gereksiz ve pahalı
    const hiDpr = devicePixelRatio >= 2;
    const Q = localStorage.getItem('pk_kalite') || 'orta'; this.kalite = Q;
    const az = Q === 'dusuk' || Q === 'endusuk'; this.hafif = az; this.fpsCap = Q === 'endusuk' ? 30 : Q === 'dusuk' ? 40 : 0;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: (!hiDpr || ORTA) && !az, powerPreference: az ? 'low-power' : 'high-performance' });
    this.pr = Math.min(devicePixelRatio, Q === 'endusuk' ? .7 : Q === 'dusuk' ? 1 : Q === 'yuksek' ? 2 : ORTA ? 1.5 : hiDpr ? 1.5 : 1.75); r.setPixelRatio(this.pr); this._ft = []; this.shadowEvery = Q === 'yuksek' ? 2 : ORTA ? 4 : 3; this._sf = 0;
    r.shadowMap.enabled = !az; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = ORTA ? .86 : PARLAK ? .74 : 1.05;
    const s = this.scene = new THREE.Scene();
    s.background = new THREE.Color(0xa9d48a); s.fog = new THREE.Fog(0xa9d48a, 50, 105);
    this.camera = new THREE.PerspectiveCamera(32, 1, .5, 220);
    this.camDir = V(1, 1.72, 1).normalize(); this.camTarget = V(0, 0, 0); this.camDist = 24; this.shake = 0;
    s.add(new THREE.HemisphereLight(0xfff0d6, 0x5f8a48, 1.55));
    if (PARLAK) { if (!ORTA) s.environment = ortam(r); s.environmentIntensity = .42; s.children[0].color.set(0xbfd8ff); s.children[0].groundColor.set(0x7d9a4a); s.children[0].intensity = ORTA ? 1.15 : .5; if (!ORTA) { this.son = new SonIslem(r); r.shadowMap.type = THREE.PCFSoftShadowMap; } }
    const sun = this.sun = new THREE.DirectionalLight(PARLAK ? 0xffdca8 : 0xffd9a0, PARLAK ? 3.5 : 2.75);
    sun.castShadow = true; sun.shadow.intensity = .74; const ms = Q === 'yuksek' ? 2048 : PARLAK && !ORTA ? 1536 : 1024; sun.shadow.mapSize.set(ms, ms);
    Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 75 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
    s.add(sun, sun.target);

    this._hataN = 0; this.ekranKoru();
    this.world = new World(s);
    this.parts = new Particles(s, 900, false); this.sparks = new Particles(s, 500, true);
    this.slashes = new Slashes(s); this.rings = new Rings(s);
    this.layer = $('fx-layer'); this._pv = V(); this.avm = new Avm(this);
    this.floaters = new Floaters(this.layer, (p) => this.project(p));
    this.geo = { kilcik: M.kilcikGeo(), coin: M.coinGeo(), yarn: M.yarnGeo(.15) };
    this.mat = { vc: M.vcMat(), coin: M.coinMat() };

    this.buildTezgah();
    this.king = this.makeKing();
    this.initKingdom(); this.initArmy(); this.initVisitors(); this.initPatrol(); this.initSahne(); this.initSavas2();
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
    this.toSpawn = []; this.spawnT = 0;
    this.hpMax = LEVELS[0].hp; this.hp = this.hpMax;
    this.freeze = 0; this.paused = true; this.over = false; this.time = 0;
    this.paths = {}; this.alertFlash = {}; this.activateSide('n', true);
    this.kittens = []; for (let i = 0; i < 4; i++) this.spawnKitten(i, true);
    this.updateWalls();
  }
  get konserve() { return Math.floor(this.eco?.res.konserve ?? 0); }
  set konserve(v) { if (this.eco) this.eco.res.konserve = v; }
  get carry() { return this.eco ? this.eco.carry : 12; }

  makeKing() {
    const k = M.buildKing();
    k.root.position.set(1.2, 0, 2.6); k.root.scale.set(1.16, 1.3, 1.16); this.scene.add(k.root); // kral biraz daha uzun ve heybetli
    k.arms[0].rotation.order = 'YXZ';
    return Object.assign(k, { pos: k.root.position, yaw: Math.PI * .75, speed: 0, atk: -1, cd: 0, hitDone: false, swingYaw: 0, moving: false });
  }

  buildTezgah() {
    const t = isaret(M.buildTezgah(), 'tezgah'); t.position.set(TABLE.x, 0, TABLE.z); t.rotation.y = -Math.PI / 2; this.scene.add(t);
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
    m.rotation.x = -Math.PI / 2; m.position.set(p.x, .05, p.z); m.renderOrder = 4; m.material.polygonOffset = true; m.material.polygonOffsetFactor = -2; this.scene.add(m); return m;
  }

  // ======================================================== giriş: kingdom.js
  readKeys() {
    if (this.avm?.acik && !this._avmOku) return { x: 0, y: 0 }; // çarşıdayken köydeki kral durur
    const k = this.keys; let x = 0, y = 0;
    if (k.KeyA || k.ArrowLeft) x--; if (k.KeyD || k.ArrowRight) x++; if (k.KeyW || k.ArrowUp) y--; if (k.KeyS || k.ArrowDown) y++;
    if (x || y) { const l = Math.hypot(x, y); this.ui.movedOnce(); return { x: x / l, y: y / l }; }
    return this.input;
  }

  // sahneden çıkar ve ekran belleğini boşalt
  sil(o) { if (!o) return; this.scene.remove(o); M.copeAt(o); }

  resize() {
    // tuval ekranın tamamını kaplar (iPhone'da alt çubuk dahil)
    const rc = this.canvas.getBoundingClientRect(), w = Math.round(rc.width) || innerWidth, h = Math.round(rc.height) || innerHeight; this.W = w; this.H = h;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    const t = Math.tan(THREE.MathUtils.degToRad(16)) * 2;
    this.camDist = Math.max(12.5 / (t * w / h), 21);
    this._joyHome?.();
    const sc = h * this.renderer.getPixelRatio() / t;
    this.parts.mat.uniforms.uScale.value = sc; this.sparks.mat.uniforms.uScale.value = sc;
  }
  project(p) {
    const v = this._pv.copy(p).project(this.camera);
    return { x: (v.x * .5 + .5) * this.W, y: (-v.y * .5 + .5) * this.H, vis: v.z < 1 };
  }

  // telefon zorlanırsa çözünürlük ve gölgeyi kendiliğinden düşür
  setQuality(q) { this._kostum = null; // kral görünüşü grafik ayarına göre yeniden kurulur
   
    if (!APPLE && q !== this.kalite && [q, this.kalite].every((k) => k === 'orta' || k === 'yuksek')) { localStorage.setItem('pk_kalite', q); try { localStorage.removeItem('pk_son'); } catch { /* yok */ } this.ui.save?.(); this.ui.toast('🎨 Görüntü değişiyor', 'Oyun yeniden açılıyor', 'img/i-ayarlar.png'); setTimeout(() => location.reload(), 900); return; } // ışık ve malzeme açılışta kurulur
    if ((q === 'dusuk' || q === 'endusuk') === PARLAK) { localStorage.setItem('pk_kalite', q); this.ui.save?.(); this.ui.toast('🎨 Görüntü değişiyor', 'Oyun yeniden açılıyor', 'img/i-ayarlar.png'); setTimeout(() => location.reload(), 900); return; } // malzemeler açılışta kurulur
    if (q === 'yuksek') { try { localStorage.removeItem('pk_son'); } catch { /* yok */ } if (this.son && !this.son.seviye) { localStorage.setItem('pk_kalite', q); this.ui.save?.(); setTimeout(() => location.reload(), 300); return; } if (this.son) this.son.seviye = 2; }
    this.kalite = q; localStorage.setItem('pk_kalite', q); const az = q === 'dusuk' || q === 'endusuk'; this.hafif = az; this.fpsCap = q === 'endusuk' ? 30 : q === 'dusuk' ? 40 : 0;
    this.pr = Math.min(devicePixelRatio, q === 'endusuk' ? .7 : q === 'dusuk' ? 1 : q === 'yuksek' ? 2 : 1.5); this.renderer.setPixelRatio(this.pr); this.resize();
    const ms = q === 'yuksek' ? 2048 : 1024; if (this.sun.shadow.mapSize.x !== ms) { this.sun.shadow.mapSize.set(ms, ms); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; }
    this.hafifUygula?.();
    this.renderer.shadowMap.enabled = !az; this.renderer.shadowMap.needsUpdate = true; this.scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
  }
  autoQuality(raw) {
    if (this.paused || raw > .5 || this.kalite === 'yuksek' || this.fpsCap) return;
    const f = this._ft; f.push(raw); if (f.length < 90) return;
    const avg = f.reduce((a, b) => a + b, 0) / f.length; f.length = 0;
    const sinir = .026; this._yavas = avg > sinir ? (this._yavas || 0) + 1 : 0;
    if (this.time < 10) return; // açılıştaki takılma sayılmaz
    if (this.son?.seviye && avg > .026) { if (this._yavas >= 2) { this._yavas = 0; this.son.dusur(); } return; } // önce temas gölgesi, sonra parlama kapanır
    if (avg <= sinir) { this._prD = null; return; }
    if (this.shadowEvery < 6) { this.shadowEvery += 2; return; } // önce gölgeler seyrekleşir, görüntü net kalır
    const oran = (p) => { this.pr = p; this.renderer.setPixelRatio(p); this.resize(); };
    if (this._prD) { const d = this._prD; this._prD = null; if (avg > d.avg * .93) { this._prSon = 1; oran(d.pr); return; } } // küçültmek hızlandırmadıysa boşuna bulanık durmasın
    if (!this._prSon && this.pr > 1.15) {
      this._prD = { pr: this.pr, avg }; oran(Math.max(1.15, this.pr - .2));
      if (this.pr <= 1.25 && this.sun.shadow.mapSize.x > 1024) { this.sun.shadow.mapSize.set(1024, 1024); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; }
    }
  }
  start() { this.paused = false; this.last = performance.now(); this.renderer.setAnimationLoop((t) => this.frame(t)); }
  renderOnce() { this.updateCamera(0); this.renderer.shadowMap.needsUpdate = true; this.goster(); }
  frame(t) { try { this.kare(t); this._hataN = 0; } catch (e) { window.pkHata?.(e, 'oyun'); if (++this._hataN === 40) this.ui.toast('⚠ Oyun takıldı', 'Kaydedildi · yenilemek için dokun', 'img/i-ayarlar.png', () => location.reload()); this.last = t; } }
  // ekran belleği kaybı (iPhone arka planda sık yapar): kaydet, geri gelince yansımayı yeniden kur, gelmezse sayfayı yenile
  ekranKoru() {
    const c = this.canvas; let z = 0;
    c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); window.pkHata?.(new Error('Ekran belleği kayboldu'), 'ekran'); this.ui.save?.(); this.ui.toast('Görüntü yenileniyor…', 'Kaydın güvende', 'img/i-ayarlar.png');
      const bak = () => { if (!this.renderer.getContext().isContextLost()) return; if (document.hidden) { z = setTimeout(bak, 1500); return; } let n = 0; try { n = +(sessionStorage.getItem('pk_ekran') || 0); sessionStorage.setItem('pk_ekran', n + 1); } catch { /* yok */ } if (n < 2) location.reload(); }; clearTimeout(z); z = setTimeout(bak, 3500); });
    c.addEventListener('webglcontextrestored', () => { clearTimeout(z); if (PARLAK && !ORTA) { this.scene.environment = ortam(this.renderer); if (this.avm?.sc) this.avm.sc.environment = this.scene.environment; } this.renderer.shadowMap.needsUpdate = true; });
  }
  kare(t) {
    if (this.fpsCap && t - this.last < 1000 / this.fpsCap - 3) return; // düşük kalitede kare sınırı: pil ve ısınma
    if (t - this.last < 9.5) return; // 120 Hz ekranda da 60 kare: iki kat iş ısıtır, ısınan telefon yavaşlar
    const raw = (t - this.last) / 1000, dt = Math.min(.05, raw); this.last = t;
    if (!this.alan?.netPr) this.autoQuality(raw);
    if (this.mini) return; // mini oyun açıkken arkadaki krallık çizilmez: telefon ısınmaz
    if (this.alan) { this.alan.frame(dt); return; } // sefer savaşı: köy bekler
    if (!this.paused) this.update(dt);
    if (this.avm?.acik) { this.avm.frame(dt); return; } // v138: çarşının içi
    this.updateCamera(dt);
    // gölge haritası her karede değil (ışık kayarsa hemen) güncellenir
    const sp = this.sun.position, moved = sp.x !== this._sx || sp.z !== this._sz;
    if (moved || ++this._sf >= this.shadowEvery) { this._sf = 0; this._sx = sp.x; this._sz = sp.z; this.renderer.shadowMap.needsUpdate = true; }
    if (this.ui.panelAcik?.() && (this._pg = !this._pg)) return; // sayfa açıkken arkadaki krallık yarı hızda çizilir
    this.goster();
  }
  goster() { if (PARLAK) { const k = 1 - .72 * (this._gece || 0); this.scene.environmentIntensity = .42 * k; if (ORTA) this.scene.children[0].intensity = 1.15 * k; suKarart.value = k; } suZaman.value = performance.now() / 1000; if (this.son) this.son.ciz(this.scene, this.camera); else this.renderer.render(this.scene, this.camera); }

  update(dt) {
    this.time += dt;
    let g = dt;
    if (this.freeze > 0) { this.freeze -= dt; g = 0; } else if (this._agir > 0) { this._agir -= dt; g *= .32; } // patron devrilirken kısa ağır çekim
    this.updateKing(g); this.updateMice(g); this.updateTowers(g); this.updateProjectiles(g);
    this.updateDrops(g); this.updateStack(dt); this.updateFliers(g); this.updateDebris(g); this.savasHisTick(g);
    this.updateTezgah(g); this.updateKittens(g); this.updateGates(g); this.updateRaids(g); this.updateKingdom(g); this.updateGrowers(dt);
    this.world.update(g, (p) => this.dust(p, 6, .5)); this.world.gemi(this.eco?.w.ship, Date.now());
    this.updateInsaat?.(g); this.updateGather(g); this.updateSoldiers(g); this.updateTraps(g); this.updateVisitors(g); this.updatePatrol(g); this.karakolTick?.(g); this.updateKafile(g); this.updateSahne(g); this.savas2Tick(g); this.kmtTick(g); this.zekaTick(g);
    this.parts.update(dt); this.sparks.update(dt); this.slashes.update(dt); this.rings.update(dt); this.floaters.update(dt);
    this.updateGuide(dt); this.updateAlerts(dt); this.updateOverlays();
  }

  // ======================================================== kral
  kingHurt(dmg) {
    const K = this.king; if (!K.hpMax || K.down > 0) return;
    K.hp -= dmg; K.flashT = .15;
    if (K.hp <= 0) { K.hp = 0; K.down = 4; if (this.raid?.bil) this.raid.bil.kral++; this.floaters.spawn('Kral bayıldı! 😵', V(K.pos.x, 2, K.pos.z), 'crit', { life: 1.6 }); this.shake = .4; this.sfx.play('lose', .2); }
  }
  kingBar() {
    const K = this.king; let el = this._kbar;
    if (!el) { el = this._kbar = document.createElement('div'); el.className = 'hpbar kral'; el.innerHTML = '<i></i>'; this.layer.appendChild(el); }
    const show = K.hp < K.hpMax - 1 || K.down > 0; el.style.display = show ? '' : 'none'; if (!show) return;
    const p = this.project(V(K.pos.x, 2.3, K.pos.z)); el.style.transform = `translate3d(${p.x}px,${p.y}px,0)`; cubuk(el.firstChild, K.hp / K.hpMax); el.classList.toggle('bayildi', K.down > 0);
  }
  updateKing(dt) {
    if (!dt) return;
    const K = this.king;
    // kral canı: düşman yanındayken azalır, ölmez; sıfırlanınca kısa süre bayılır
    K.hpMax = 120 + (this.eco?.w.lvl || 1) * 8; K.hp ??= K.hpMax;
    if (K.down > 0) { K.down -= dt; if (K.down <= 0) { K.hp = K.hpMax * .5; this.floaters.spawn('Kral ayağa kalktı!', V(K.pos.x, 2, K.pos.z), 'gain', { life: 1.2 }); } }
    else K.hp = Math.min(K.hpMax, K.hp + K.hpMax * (this.raid?.state === 'raid' ? .01 : .06) * dt);
    this.kingBar();
    const inp = this.over || K.down > 0 ? { x: 0, y: 0 } : this.readKeys();
    let mag = Math.min(1, Math.hypot(inp.x, inp.y)); const yol = mag > .05 || K.down > 0 ? (K.yol = null) : this.kralYolu(dt);
    // ekran sağı = dünya (1,0,-1), ekran aşağısı = dünya (1,0,1)
    const mx = yol ? yol.x : (inp.x + inp.y) * Math.SQRT1_2, mz = yol ? yol.z : (-inp.x + inp.y) * Math.SQRT1_2; if (yol) mag = 1;
    K.speed = damp(K.speed, mag * KING_SPEED, 14, dt);
    if (mag > .05) { const l = Math.hypot(mx, mz); K.dirX = mx / l; K.dirZ = mz / l; K.yawMove = Math.atan2(K.dirX, K.dirZ); }
    if (K.speed > .05 && K.dirX !== undefined) { K.pos.x += K.dirX * K.speed * dt; K.pos.z += K.dirZ * K.speed * dt; }
    this.collide(K.pos, .38);
    K.moving = K.speed > .4;
    // v129: kral yürürken ayağının altında altın seçim halkası (kim olduğu belli olsun)
    if (!this._kHalka) { const g = new THREE.RingGeometry(.58, .72, 40); g.rotateX(-Math.PI / 2); this._kHalka = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffd23c, transparent: true, opacity: 0, depthWrite: false })); this._kHalka.renderOrder = 2; this.scene.add(this._kHalka); }
    { const h = this._kHalka, hedef = (K.speed > .2 || this.kralSec) && !K.down ? .85 : 0; h.material.opacity = damp(h.material.opacity, hedef, 8, dt); h.visible = h.material.opacity > .02; h.position.set(K.pos.x, .04, K.pos.z); const sc = 1 + Math.sin(this.time * 6) * .05; h.scale.set(sc, 1, sc); }

    K.cd -= dt;
    if (K.atk < 0 && K.cd <= 0 && !(K.down > 0)) {
      let best = null, bd = 1.65;
      for (const m of this.mice) { if (!this.canHit(m, true, 'kral')) continue; const d = Math.hypot(m.pos.x - K.pos.x, m.pos.z - K.pos.z) - m.r; if (d < bd) { bd = d; best = m; } }
      if (best) {
        K.atk = 0; K.hitDone = false; K.swingYaw = Math.atan2(best.pos.x - K.pos.x, best.pos.z - K.pos.z); K.yaw = K.swingYaw;
        this.slashes.spawn(V(K.pos.x, .6, K.pos.z), K.swingYaw, KILIC[K.klNo || 0][2]); this.sfx.play('swing');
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
    if (K.klNo > 4 && dt && Math.random() < dt * (K.atk >= 0 ? 45 : 3)) { const p = kilicUcu(K, this._kv ??= V(), .2 + Math.random() * .8); if (p) this.sparks.emit(p, { count: 1, color: KILIC[K.klNo][2], speed: .3, up: .3, life: .55, size: .11, gravity: -.2 }); }
    kral3dTick(K, dt, { hiz: K.speed / KING_SPEED, atk: K.atk, bayil: K.down > 0 });
  }

  kingHit() {
    const K = this.king; let hits = 0, kills = 0;
    for (const m of this.mice) {
      if (!this.canHit(m, true, 'kral')) continue;
      const dx = m.pos.x - K.pos.x, dz = m.pos.z - K.pos.z, d = Math.hypot(dx, dz) - m.r;
      if (d > 1.85) continue;
      if (Math.abs(wrapA(Math.atan2(dx, dz) - K.swingYaw)) > 1.45 && d > .4) continue;
      const crit = Math.random() < .18, dmg = Math.round(rnd(10, 14) * (crit ? 2 : 1) * (1 + (this.eco ? this.eco.tech('kral') + this.eco.kingGear('kilic') : 0)));
      hits++; if (this.hurt(m, dmg, K.pos, crit, 1, true)) kills++;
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
    if (c.cape) { c.cape.rotation.x = damp(c.cape.rotation.x, a * .6 + Math.sin(w * 2) * .05 * a, 6, dt || .016); c.cape.rotation.z = Math.sin(this.time * 2) * .03; }
  }

  // ======================================================== çarpışma
  updateWalls() {
    const { x0, x1, z0, z1 } = this.world.F, h = GATE_HALF - .05;
    const G = (s) => this.world.gates.find((g) => g.side === s);
    const n = G('n'), e = G('e'), w = G('w'), so = G('s');
    this.walls = [[x0, z0, n.cx - h, z0], [n.cx + h, z0, x1, z0], [x1, z0, x1, e.cz - h], [x1, e.cz + h, x1, z1], [x0, z0, x0, w.cz - h], [x0, w.cz + h, x0, z1], [x0, z1, so.cx - h, z1], [so.cx + h, z1, x1, z1]];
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
    p.x = clamp(p.x, -HARITA.x, HARITA.x); p.z = clamp(p.z, HARITA.z0, 59.5);
    // kilitli bölgelere girilmez
    if (this.eco) for (const [id, R] of Object.entries(REGIONS)) {
      if (this.eco.regionOpen(id)) continue;
      const [ax, az, bx, bz] = R.box, m = r;
      if (p.x > ax - m && p.x < bx + m && p.z > az - m && p.z < bz + m) {
        const o = [p.x - (ax - m), (bx + m) - p.x, p.z - (az - m), (bz + m) - p.z], i = o.indexOf(Math.min(...o));
        if (i === 0) p.x = ax - m; else if (i === 1) p.x = bx + m; else if (i === 2) p.z = az - m; else p.z = bz + m;
      }
    }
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
    const st = ENEMY[kind], rig = st.siege ? M.buildSiege(kind) : st.model ? M.buildDog(kind) : st.fly ? M.buildCrow(kind) : st.dig ? M.buildMole() : st.dog ? M.buildDog(kind) : M.buildMouse(kind), p0 = this.paths[side][0];
    rig.root.position.set(p0.x + rnd(-.8, .8), 0, p0.z + rnd(-.8, .8)); this.scene.add(rig.root);
    const hp = Math.round((boss ? 1000 : st.hp) * (1 + Math.min(this.raid?.n || 0, 20) * .04) * (1 + .12 * Math.max(0, (this.eco?.w.castle || 1) - 3)) * (this.raid?.zor || this.eco?.zor || 1));
    const m = Object.assign(rig, {
      kind, st, side, hp, maxHp: hp, pos: rig.root.position, vel: V(), yaw: 0, pi: 1, state: 'walk', atkT: rnd(0, .8), flash: 0, squash: 0,
      walk: rnd(0, 6), r: st.r || .3, slot: rnd(-1.05, 1.05), poke: 0, dead: false, boss: !!(boss || kind === 'kralbuldok' || kind === 'kurtkral' || kind === 'ejder' || kind === 'mamut' || kind === 'firtina' || kind === 'ayi'), hpEl: null, s0: (st.scale || 1) * VIS,
    });
    { const q = this.cikisYeri(m, p0); rig.root.position.set(q.x, 0, q.z); }
    this.mice.push(m); this.kusatmaGiydir?.(m);
    if (st.fly || st.dig) this.makeRaider(m);
    this.tavirVer(m); this.kusatDogdu(m); this.dusmanGel(m);
    if (st.fly && !this._ucanKomut && this.soldiers?.length && !this.bossM) { this._ucanKomut = true; this.ui.komut?.(true, 'Uçanlar'); }
    if (m.boss) { $('boss').classList.remove('hidden'); $('boss').firstElementChild.textContent = st.ad; this.bossM = m; if (this.soldiers?.length) this.ui.komut?.(true, st.ad); }
    this.ui.newEnemy?.(kind);
  }

  // uçan kuzgun havadayken yakın dövüşle vurulamaz, kazan köstebek toprak altındayken hiç vurulamaz
  // yer altındakini sadece kral ve kazmacı vurur; havadakini yakın dövüş vuramaz (kral da)
  canHit(m, melee, who) { return !m.dead && !(who === 'kule' && m.st.siege && !this.eco?.kusatmaVar?.()) && !(m.hidden && who !== 'kral' && who !== 'kazmaci') && !(melee && m.st.fly && m.pos.y > (who === 'kral' ? 2.6 : .7)); }

  updateMice(dt) {
    if (!dt) return;
    const TP = this.eco?.trapPower();
    const drums = this.mice.filter((d) => !d.dead && d.st.aura);
    for (const m of this.mice) {
      if (m.dead) continue;
      if (m.gel) { this.dusmanGelis(m, dt); continue; }
      if (m.stunT > 0) { m.stunT -= dt; m.flash = 0; m.mat.emissiveIntensity = m.buz ? .55 : 0; continue; }
      m.drum = 1; for (const d of drums) if (d !== m && Math.hypot(d.pos.x - m.pos.x, d.pos.z - m.pos.z) < 3.8) { m.drum = 1 + d.st.aura; break; }
      const st = m.st, g = this.gate(m.side), pts = this.paths[m.side];
      m.pos.addScaledVector(m.vel, dt); m.vel.multiplyScalar(Math.exp(-9 * dt));
      if (m.thief) { this.thiefMove(m, dt); continue; }
      if (this.mouseFight(m, dt)) continue;
      let tx, tz;
      if (m.pi < pts.length) { const p = pts[m.pi], sk = Math.pow(Math.max(0, 1 - m.pi / (pts.length * .75)), 1.4); tx = p.x + (m.sx || 0) * sk; tz = p.z + (m.sz || 0) * sk; if (Math.hypot(tx - m.pos.x, tz - m.pos.z) < 1.0) m.pi++; }
      else { tx = g.cx + g.nx * (.8 + m.r) + g.tx * m.slot; tz = g.cz + g.nz * (.8 + m.r) + g.tz * m.slot; }
      const ty = this.tavirYol(m, dt, pts); if (ty) { tx = ty.x; tz = ty.z; }
      const dx = tx - m.pos.x, dz = tz - m.pos.z, d = Math.hypot(dx, dz) || 1;
      let vx = 0, vz = 0;
      const rx = m.pos.x - g.cx, rz = m.pos.z - g.cz, dn = rx * g.nx + rz * g.nz, dtg = rx * g.tx + rz * g.tz;
      const reach = st.reach || 1.3, atGate = !this.over && !ty && m.pi >= pts.length - (st.reach ? 2 : 0) && dn < reach + m.r && Math.abs(dtg) < GATE_HALF + (st.reach ? 3 : .8);
      if (m.state === 'walk' && atGate) { m.state = 'atk'; if (this.breach) { this.makeThief(m); continue; } }
      if (m.state === 'atk' && !atGate) m.state = 'walk';
      const nearGate = TP && m.pi >= pts.length - 3 && dn < 4 && Math.abs(dtg) < GATE_HALF + 2.5;
      if (nearGate && TP.dps) { m.trapAcc = (m.trapAcc || 0) + TP.dps * dt; if (m.trapAcc >= 3) { const d0 = Math.floor(m.trapAcc); m.trapAcc -= d0; if (this.hurt(m, d0, V(g.cx, 0, g.cz), false, .05)) continue; } }
      if (m.state === 'walk' && !this.over) { const sp0 = st.speed * (this._dh || 1) * (nearGate ? 1 - TP.slow : 1) * (m.slowF || 1) * (m.ejY > this.time ? .5 : 1) * (m.drum || 1) * (m.zh || 1) * (m.koru ? this.patronHiz(m, dt) : 1); vx = dx / d * sp0; vz = dz / d * sp0; if (d < .15) vx = vz = 0; }
      for (const o of this.mice) {
        if (o === m || o.dead) continue;
        const ox = m.pos.x - o.pos.x, oz = m.pos.z - o.pos.z, od = Math.hypot(ox, oz), mm = m.r + o.r + .08;
        if (od < mm && od > 1e-4) { const f = (mm - od) / mm * 6; vx += ox / od * f; vz += oz / od * f; }
      }
      m.pos.x += vx * dt; m.pos.z += vz * dt;
      this.pushOutside(m.pos, m.r);
      const kd = Math.hypot(m.pos.x - this.king.pos.x, m.pos.z - this.king.pos.z);
      if (m.boss && kd < m.r + .45) { const ux = (this.king.pos.x - m.pos.x) / (kd || 1), uz = (this.king.pos.z - m.pos.z) / (kd || 1); this.king.pos.x += ux * (m.r + .45 - kd); this.king.pos.z += uz * (m.r + .45 - kd); } // patron kralı iter
      else this.pushCircle(m.pos, this.king.pos.x, this.king.pos.z, .3, m.r);
      if (kd < m.r + .75 && !this.over) { m.kAtk = (m.kAtk ?? rnd(0, .5)) - dt; if (m.kAtk <= 0) { m.kAtk = st.cd * rnd(.9, 1.2); m.poke = .25; this.kingHurt(Math.round(st.dmg * Math.sqrt(this.raid?.vur || 1))); } }
      const sp = Math.hypot(vx, vz);
      const want = m.state === 'atk' ? Math.atan2(-g.nx, -g.nz) : (sp > .2 ? Math.atan2(vx, vz) : m.yaw);
      m.yaw = angDamp(m.yaw, want, 10, dt); m.root.rotation.y = m.yaw;
      if (m.state === 'atk') { m.atkT -= dt; if (m.atkT <= 0) { m.atkT = st.cd * rnd(.85, 1.15); m.poke = .25; this.gateHit(Math.round(st.dmg * (this.raid?.vurK || this.raid?.vur || 1)), m, g); } }
      m.walk += dt * (sp > .2 ? sp * 1.6 : 0);
      const w = m.walk * 7, a = Math.min(1, sp / 1.2);
      m.legs[0].rotation.x = Math.sin(w) * .9 * a; m.legs[1].rotation.x = -Math.sin(w) * .9 * a;
      m.body.rotation.z = Math.sin(w) * .12 * a; m.body.position.y = Math.abs(Math.sin(w)) * .06 * a;
      m.poke = Math.max(0, m.poke - dt);
      const pk = m.poke > 0 ? Math.sin((1 - m.poke / .25) * Math.PI) : 0;
      m.armR.position.z = .05 + pk * .3; m.armR.rotation.x = -pk * .4;
      if (m.siege) { m.legs[0].rotation.x = m.legs[1].rotation.x = m.walk * 4; m.body.rotation.z = Math.sin(w) * .02 * a; m.body.position.y = 0; m.armR.position.z = 0;
        if (m.kind === 'mancinik') m.armR.rotation.x = -.55 + pk * 1.9; else m.body.position.z = pk * .35; }
      m.flash = Math.max(0, m.flash - dt); m.mat.emissiveIntensity = m.flash > 0 ? .45 * Math.min(1, m.flash / .05) : 0;
      m.squash = Math.max(0, m.squash - dt);
      const q = m.squash / .18, s0 = m.s0;
      m.root.scale.set(s0 * (1 + q * .25), s0 * (1 - q * .22), s0 * (1 + q * .25));
    }
    for (let i = this.mice.length - 1; i >= 0; i--) if (this.mice[i].dead) { const m = this.mice[i]; if (!m.dusen) { this.scene.remove(m.root); m.sack?.geometry.dispose(); m.mat.dispose(); } if (m.hpEl) m.hpEl.remove(); if (m.tagEl) m.tagEl.remove(); m.tavEl?.remove(); this.mice.splice(i, 1); }
  }

  thiefMove(m, dt) {
    const v = this.thiefStep(m, dt) || { vx: 0, vz: 0 };
    if (m.tutT > this.time) { v.vx *= .4; v.vz *= .4; }
    if (m.agT > 0) { v.vx *= .3; v.vz *= .3; }
    for (const o of this.mice) {
      if (o === m || o.dead) continue;
      const ox = m.pos.x - o.pos.x, oz = m.pos.z - o.pos.z, od = Math.hypot(ox, oz), mm = m.r + o.r + .08;
      if (od < mm && od > 1e-4) { const f = (mm - od) / mm * 6; v.vx += ox / od * f; v.vz += oz / od * f; }
    }
    m.pos.x += v.vx * dt; m.pos.z += v.vz * dt;
    if (m.raider) this.raiderFx(m, dt);
    else if (!m.inside) this.pushOutside(m.pos, m.r);
    else for (const c of this.world.colliders) if (!c.box && c.r < 2) this.pushCircle(m.pos, c.x, c.z, c.r, m.r);
    this.pushCircle(m.pos, this.king.pos.x, this.king.pos.z, .3, m.r);
    const sp = Math.hypot(v.vx, v.vz);
    if (sp > .2) m.yaw = angDamp(m.yaw, Math.atan2(v.vx, v.vz), 10, dt); m.root.rotation.y = m.yaw;
    m.walk += dt * sp * 1.8;
    const w = m.walk * 7, a = Math.min(1, sp / 1.2);
    m.legs[0].rotation.x = Math.sin(w) * .9 * a; m.legs[1].rotation.x = -Math.sin(w) * .9 * a;
    m.body.rotation.z = Math.sin(w) * .12 * a; m.body.position.y = Math.abs(Math.sin(w)) * .08 * a;
    if (m.sack) m.sack.position.y = 1.1 + Math.abs(Math.sin(w)) * .06;
    m.flash = Math.max(0, m.flash - dt); m.mat.emissiveIntensity = m.flash > 0 ? .45 * Math.min(1, m.flash / .05) : 0;
    m.squash = Math.max(0, m.squash - dt);
    const q = m.squash / .18, s0 = m.s0;
    m.root.scale.set(s0 * (1 + q * .25), s0 * (1 - q * .22), s0 * (1 + q * .25));
    if (!m.st.fly && Math.random() < dt * (m.hidden ? 14 : 4)) this.dust(V(m.pos.x, .1, m.pos.z), m.hidden ? 2 : 1, m.hidden ? .45 : .3, m.hidden ? 0x8a6a48 : undefined);
  }
  // kuzgun: uçuş yüksekliği + kanat; köstebek: toprak altı / yüzey
  raiderFx(m, dt) {
    const dp = m.depoPos, dd = dp ? Math.hypot(m.pos.x - dp.x, m.pos.z - dp.z) : 99;
    if (m.st.fly) {
      const want = m.thief === 'in' ? (dd < 3.2 ? 0 : 2.2) : (dd < 1.5 ? .3 : 2.4);
      m.pos.y = damp(m.pos.y, want, 3, dt);
      const f = Math.sin(this.time * (m.pos.y > .5 ? 18 : 5)) * (m.pos.y > .5 ? .8 : .25);
      if (m.wings) { m.wings[0].rotation.z = f; m.wings[1].rotation.z = -f; }
      m.shadow.position.y = -m.pos.y + .02; m.shadow.scale.setScalar(Math.max(.4, 1 - m.pos.y * .2));
      m.inside = this.insideWalls(m.pos);
    } else if (m.st.dig) {
      m.inside = this.insideWalls(m.pos);
      const hide = !m.inside && (m.thief === 'in' ? dd > 2.8 : dd > 6);
      if (hide !== m.hidden) { m.hidden = hide; this.dust(V(m.pos.x, .2, m.pos.z), 14, .7, 0x8a6a48); if (!hide) this.sfx.play('pop'); }
      m.root.visible = true; m.pos.y = damp(m.pos.y, hide ? -.5 * m.s0 : 0, 8, dt); // yer altında sadece başı görünür
    }
  }
  insideWalls(p) { const F = this.world.F; return p.x > F.x0 && p.x < F.x1 && p.z > F.z0 && p.z < F.z1; }

  // benim: vuran kral ya da sahadaki komutan mı (sayı yalnız onlarda ve seyrek yazılır)
  hurt(m, dmg, from, crit, kbScale, benim) {
    if (m.st.dodge && kbScale < 1 && Math.random() < m.st.dodge) { if (!(m._iskaT > this.time)) { m._iskaT = this.time + 1.5; this.floaters.spawn('ıska', V(m.pos.x, 1.1 * Math.max(1, m.s0 * .9), m.pos.z), 'iska', { life: .6, rise: 30 }); } return false; } // tilki savuşturur
    if (m.st.armor && kbScale < 1) dmg = Math.max(1, Math.round(dmg * m.st.armor));
    if (m.st.rArmor && kbScale < 1) dmg = Math.max(1, Math.round(dmg * m.st.rArmor));
    if (this.raid?.kusat) dmg = this.kusatVurus(m, dmg);
    m.hp -= dmg;
    // v161: iri düşman (kaplumbağa, ayı, patron) beyaz parlamaz: herkes ona vurunca bembeyaz kalıyordu; vuruşu sayı, kıvılcım ve can çubuğu gösterir. Küçükler arada bir hafifçe parlar
    const iri = m.boss || m.s0 > 1.15;
    if (!iri && !(this.time < m._isT)) { m._isT = this.time + .5; m.flash = .09; }
    if (!(this.time < m._ezT)) { m._ezT = this.time + (iri ? .7 : .25); m.squash = iri ? .08 : .18; }
    const dx = m.pos.x - from.x, dz = m.pos.z - from.z, d = Math.hypot(dx, dz) || 1;
    const kb = (crit ? 6.5 : 4.6) * kbScale * m.st.kb * (m.koru ? 0 : m.boss ? .12 : 1); m.vel.x += dx / d * kb; m.vel.z += dz / d * kb;
    const hp = V(m.pos.x - dx / d * .2, .65 * m.s0, m.pos.z - dz / d * .2);
    if (benim || this.time - (this._kvT || 0) > (iri ? .16 : .07)) { this._kvT = this.time; this.sparks.emit(hp, { count: benim ? (crit ? 14 : 8) : 3, color: crit ? 0xffe27a : iri ? 0xffc46a : 0xffffff, speed: crit ? 7 : 5, life: .25, size: .16, gravity: 3, drag: 5, up: .3, dir: { x: dx / d * 1.2, z: dz / d * 1.2, y: 0 } }); this.vurusYildiz(V(hp.x, m.pos.y + .6 * m.s0, hp.z), crit ? .8 : benim ? .62 : .42); }
    m.hpT = this.time; if (benim) this.floaters.hasar(dmg, V(m.pos.x, 1.15 * Math.max(1, m.s0 * .9), m.pos.z), crit, this.time);
    if (m.hp <= 0) { this.killMouse(m, from); return true; }
    return false;
  }

  killMouse(m, from) {
    m.dead = true; this.kills++; if (this.raid) this.raid.killed++;
    if (this.eco) { this.eco.w.stats.kills++; this.eco.gainXp(m.boss ? 25 : 1); this.eco.evPts('istila', m.boss ? 60 : 4); }
    if (m.loot) { const got = this.eco.add(m.loot.k, m.loot.n); const Bl = this.raid?.bil; if (Bl) Bl.kurtarilan[m.loot.k] = (Bl.kurtarilan[m.loot.k] || 0) + got; this.floaters.spawn(`+${got} geri alındı!`, V(m.pos.x, 1.6, m.pos.z), 'gain', { life: 1.4 }); m.loot = null; this.hud(); }
    const p = V(m.pos.x, .4, m.pos.z), big = m.boss ? 2 : (m.s0 > 1.1 ? 1.4 : 1), esir = m.boss && this.eco?.capture(m.kind), dus = !esir && this.dusenYap(m, from); if (m.boss) this._agir = .7; if (dus) this.vurusYildiz(V(m.pos.x, .7 * m.s0, m.pos.z), .8 * Math.min(1.6, m.s0)); else this.fxOlum?.(m);
    this.dust(p, (dus ? 5 : 14) * big, .55 * big, 0xd9d4cc);
    this.sparks.emit(V(p.x, .7, p.z), { count: 12 * big, color: 0xffd84a, speed: 6, life: .4, size: .2, gravity: 4, up: .8 });
    if (!dus) this.rings.spawn(p, 0xffffff, 1.4 * big, .3);
    this.sfx.play(m.st.dog ? 'bark' : 'squeak'); this.sfx.play('pop');
    if (dus) { /* miğferi başında savrulur */ } else { const h = new THREE.Mesh(M.helmetGeo(m.kind), this.mat.vc); h.castShadow = true; isaret(h, 'dk_' + m.kind);
    h.position.set(m.pos.x, .85 * m.s0, m.pos.z); h.scale.setScalar(m.s0); this.scene.add(h);
    const dx = m.pos.x - from.x, dz = m.pos.z - from.z, d = Math.hypot(dx, dz) || 1;
    this.debris.push({ m: h, v: V(dx / d * 3 + rnd(-1, 1), rnd(5, 7), dz / d * 3 + rnd(-1, 1)), spin: V(rnd(-12, 12), rnd(-6, 6), rnd(-12, 12)), t: 0, life: 1.4 }); }
    for (let i = 0; i < m.st.drop; i++) this.spawnDrop(m.pos, m.inside);
    if (m.boss) {
      $('boss').classList.add('hidden'); this.bossM = null; this.emir = null; this.ui.komut?.(false); this.shake = .8; this.freeze = .15;
      if (esir) { this.ui.toast('Patron yakalandı! 🔒', `${m.st.ad} zindana götürülüyor · fidye iste`, m.st.img, true); this.esirGotur(m.kind, m.pos); }
    }
  }

  // ======================================================== kapılar ve kale canı
  gateHit(dmg, m, g) {
    if (this.over || this.breach) return;
    if (m.koru) dmg = Math.max(dmg, this.hpMax * .12); // patron kapıyı birkaç vuruşta kırar
    this.hp -= dmg; g.shake = .2; g.hitT = this.time; this.sfx.play('gate', .1);
    const col = [0xd2a56e, 0x8a5a35, 0xa9a59c][Math.min(2, this.world.level)];
    this.parts.emit(V(g.cx + g.nx * .3 + (m.pos.x - g.cx) * .3, .6, g.cz + g.nz * .3 + (m.pos.z - g.cz) * .3), { count: 3, color: col, speed: 3, life: .5, size: .14, gravity: 9, up: .9 });
    if (this.hp <= 0) { this.hp = 0; this.breachGate(g); }
  }
  updateGates(dt) {
    const K = this.king;
    for (const g of this.world.gates) {
      const near = !this.over && (Math.hypot(K.pos.x - g.cx, K.pos.z - g.cz) < 2.1 || (g.side === 's' && (this.ki?.kapi || this._yaya?.some((k) => k.L && k.m.visible && Math.hypot(k.x - g.cx, k.z - g.cz) < 1.9))));
      g.open = damp(g.open, near ? 1 : 0, 8, dt || .016);
      g.shake = Math.max(0, g.shake - (dt || 0));
      const sh = g.shake > 0 ? Math.sin(this.time * 70) * g.shake * .25 : 0;
      if (!g.broken) { g.leaves[0].rotation.y = -1.3 * g.open + sh; g.leaves[1].rotation.y = 1.3 * g.open - sh; }
    }
  }

  // ======================================================== kuleler
  buildTower(xz, instant = false) {
    const [x, z] = xz, tree = isaret(M.buildCatTree(), 'yumakkule'); tree.position.set(x, 0, z); tree.scale.set(1, .001, 1); tree.castShadow = true; this.scene.add(tree);
    const cat = M.buildYumakci(); cat.root.position.set(x, 2.07 * 1.4, z); cat.root.scale.setScalar(.001); this.scene.add(cat.root); cat.shadow.visible = false;
    cat.arms[0].rotation.order = 'YXZ';
    const t = { pos: V(x, 0, z), tree, cat, cd: 1, th: -1, grow: instant ? 5 : 0, yaw: Math.PI };
    this.towers.push(t); this.world.colliders.push({ x, z, r: .72 }); this.built++;
    if (instant) return t;
    this.dust(V(x, .2, z), 16, .7); this.rings.spawn(V(x, 0, z), 0xffe27a, 2.5, .5);
    this.sfx.play('build'); this.shake = .35;
    this.floaters.spawn('Yumakçı geldi!', V(x, 2.8, z), 'gain', { life: 1.4, rise: 40 });
    return t;
  }
  updateTowers(dt) {
    if (!dt) return;
    for (const t of this.towers) {
      t.grow += dt;
      const e = elastic(Math.min(1, t.grow / .5));
      const KH = 1.4; t.tree.scale.set(1, Math.max(.001, e) * KH, 1); // v103: kuleler daha uzun
      const k2 = clamp((t.grow - .45) / .35, 0, 1);
      t.cat.root.scale.setScalar(Math.max(.001, elastic(k2) * .85)); t.cat.root.position.y = 2.07 * e * KH;
      if (k2 < 1) continue;
      let best = null, bd = TOWER.range * this.kuleMenzil();
      for (const m of this.mice) { if (!this.canHit(m, false, 'kule')) continue; const d = Math.hypot(m.pos.x - t.pos.x, m.pos.z - t.pos.z); if (d < bd) { bd = d; best = m; } }
      if (t.susT > this.time) { best = null; t.th = -1; t.yaw += dt * 5; } // kule bozanın taşı: kısa süre sersem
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
    const p = pts[Math.min(m.pi, pts.length - 1)], ddx = p.x - m.pos.x, ddz = p.z - m.pos.z, dl = Math.hypot(ddx, ddz) || 1, vel = walking ? m.st.speed * (this._dh || 1) : 0;
    const to = V(m.pos.x + ddx / dl * vel * dur, .3, m.pos.z + ddz / dl * vel * dur);
    const mesh = M.yumakB(new THREE.Mesh(this.geo.yarn, this.mat.vc), .15); mesh.castShadow = true; mesh.position.copy(from); this.scene.add(mesh);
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
        const tk = 1 + (this.eco ? this.eco.tech('kule') + (this.eco.kusatmaBonus?.() || 0) + this.eco.hero('tarcin') * .5 + this.eco.hero('cark') + this.eco.kingGear('muhur') : 0); for (const m of this.mice) { if (!this.canHit(m, false)) continue; if (Math.hypot(m.pos.x - p.to.x, m.pos.z - p.to.z) < TOWER.splash + m.r) this.hurt(m, Math.round(rnd(...TOWER.dmg) * tk), p.to, false, .4); }
      }
    }
  }

  // ======================================================== ganimet
  spawnDrop(at, inside) {
    const mesh = isaret(new THREE.Mesh(this.geo.kilcik, this.mat.vc), 'kilcik'); mesh.castShadow = true; mesh.scale.setScalar(1.6);
    mesh.position.set(at.x, .5, at.z); this.scene.add(mesh);
    const a = rnd(0, Math.PI * 2), s = rnd(1.2, 2.6);
    this.drops.push({ mesh, v: V(Math.cos(a) * s, rnd(4.5, 6.5), Math.sin(a) * s), state: 'air', t: 0, spin: rnd(-8, 8), inside: !!inside });
  }
  updateDrops(dt) {
    if (!dt) return;
    const K = this.king;
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i], p = d.mesh.position; d.t += dt;
      if (d.state === 'air') {
        d.v.y -= 16 * dt; p.addScaledVector(d.v, dt); d.mesh.rotation.y += d.spin * dt;
        if (p.y < .12) { p.y = .12; if (d.v.y < -2) { d.v.y *= -.38; d.v.x *= .6; d.v.z *= .6; } else { d.state = 'rest'; d.v.set(0, 0, 0); this.placeDrop(d); } }
      } else if (d.t > 90 && !d.claim) { // v103: uzun süre alınmayan kılçık kendiliğinden ambara gider
        this.drops.splice(i, 1); this.sparks.emit(V(p.x, .4, p.z), { count: 6, color: 0xfff4c0, speed: 1.2, life: .5, size: .14, gravity: -2 });
        this.fly(d.mesh, p.clone(), V(-4.2, 1, 4.4), .9, .6, () => { this.scene.remove(d.mesh); this.eco?.add('kilcik', 1); this.hud(); }, 'pile');
        continue;
      } else {
        p.y = .14 + Math.sin(this.time * 4 + i) * .05; d.mesh.rotation.y += dt * 1.6;
        if (Math.random() < dt * 1.2) this.sparks.emit(V(p.x, .35, p.z), { count: 1, color: 0xfff4c0, speed: .4, life: .5, size: .12, gravity: -1 });
      }
      const near = d.t > .35 && Math.hypot(p.x - K.pos.x, p.z - K.pos.z) < 1.5;
      if (near && this.stack.length + this.flyingTo('stack') < this.carry) {
        this.drops.splice(i, 1); this.collected++;
        d.mesh.scale.setScalar(1.25);
        this.fly(d.mesh, p.clone(), () => this.stackTop(this.stack.length), .22, 1.2, () => { this.stack.push(d.mesh); this.sfx.play('pickup'); this.hud(); }, 'stack');
      } else if (near && this.time - (this.fullMsg || 0) > 1.5) {
        this.fullMsg = this.time; this.floaters.spawn('Sırtın dolu!', V(K.pos.x, 2.2, K.pos.z), 'gain', { life: 1 }); this.sfx.play('full');
      }
    }
  }
  // kılçık bina/ağaç içinde ya da ulaşılamaz yerde kalmasın; düştüğü taraf (kale içi/dışı) korunur
  placeDrop(d) {
    const p = d.mesh.position, q = { x: p.x, z: p.z };
    q.z = Math.max(q.z, -40.5); q.x = clamp(q.x, -44, 44);
    for (let i = 0; i < 3; i++) for (const c of this.world.colliders) if (!c.box) this.pushCircle(q, c.x, c.z, c.r, .35);
    if (!d.inside) this.pushOutside(q, .2);
    p.x = q.x; p.z = q.z;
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
    this.coinMesh.visible = this.coinPile.length > 0; // v105: konserve karesi artık sadece eski konserve kaldıysa görünür
    this.depT = (this.depT ?? 0) - dt; this.colT = (this.colT ?? 0) - dt;
    // v103: kılçıklar tezgaha peş peşe hızla uçar ve kılçık ambarına girer (konserve yerine)
    if (onDep && this.stack.length && this.depT <= 0) {
      this.depT = .045;
      const m = this.stack.pop(), to = V(PILE.x + rnd(-.15, .15), PILE.y + .1, PILE.z + rnd(-.3, .3));
      this.fly(m, m.position.clone(), to, .16, .7, () => { this.scene.remove(m); this.eco?.add('kilcik', 1); this.sfx.play('coin'); this.hud(true); }, 'pile');
      this.delivered++; this.hud();
      if (!this.stack.length) this.floaters.spawn(`+${this.delivered - (this._depBas ?? 0)} kılçık ambara`, V(DEPOSIT.x, 1.6, DEPOSIT.z), 'gain', { life: 1.4, rise: 50 });
    }
    if (!onDep) this._depBas = this.delivered;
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
    if (this.kittens.length) { for (const k of this.kittens) this.scene.remove(k.root); this.kittens.length = 0; } return; // v103: yavru kedi alışverişi kaldırıldı, kılçık ambara girer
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
          const c = new THREE.Mesh(this.geo.coin, this.mat.coin); c.castShadow = true; isaret(c, 'sikke');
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

  // ======================================================== yön oku ve ipuçları
  objective() {
    const K = this.king; let best = null, bd = 16;
    if (this.stack.length + this.flyingTo('stack') < this.carry) for (const d of this.drops) { const dd = Math.hypot(d.mesh.position.x - K.pos.x, d.mesh.position.z - K.pos.z); if (dd < bd) { bd = dd; best = d.mesh.position; } }
    if (best) return { p: best, hint: this.collected < 3 ? 'Kılçıkları topla!' : null };
    if (this.stack.length) return { p: DEPOSIT, hint: this.delivered < 3 ? 'Kılçıkları tezgaha götür!' : null };
    if (this.coinPile.length) return { p: COIN_TILE, hint: this.coinsTaken < 3 ? 'Konserveleri al!' : null };
    if (this.raid?.state !== 'raid' && this.eco) {
      let tb = null, td = 30; for (const b of this.eco.w.bld) { if (this.eco.stock(b) < 3) continue; const r = this.bm.get(b.id); if (!r) continue; const d = Math.hypot(r.pos.x - K.pos.x, r.pos.z - K.pos.z); if (d < td) { td = d; tb = r; } }
      if (tb) return { p: tb.pos, hint: null };
    }
    if (this.mice.length) {
      let m = null, md = 1e9; for (const o of this.mice) { const d = Math.hypot(o.pos.x - K.pos.x, o.pos.z - K.pos.z); if (d < md) { md = d; m = o; } }
      if (this.kills === 0 || md > 7) return { p: m.pos, hint: this.kills === 0 ? 'Krala dokun, farelere yolla!' : null };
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
      let n = 0, hitting = false, top = 99;
      for (const m of this.mice) if (!m.dead && m.side === side) { n++; if (m.state === 'atk') hitting = true; top = Math.min(top, RANK.indexOf(m.kind) >>> 0); }
      const raiding = this.raid?.state === 'raid';
      if (raiding) for (const q of this.toSpawn) if (q.side === side) { n++; top = Math.min(top, RANK.indexOf(q.kind) >>> 0); }
      this.alertFlash[side] = Math.max(0, (this.alertFlash[side] || 0) - dt);
      const on = !this.over && (n > 0 || this.alertFlash[side] > 0) && (raiding || this.alertFlash[side] > 0);
      // yerdeki ok
      let mesh = this.alertMeshes[side];
      if (!mesh) {
        mesh = this.alertMeshes[side] = this.yonOku(); this.scene.add(mesh);
      }
      mesh.visible = on;
      if (on) {
        const a = pts[Math.max(0, pts.length - 7)], b = pts[pts.length - 1], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1;
        mesh.position.set(a.x - dx / l * .6, .07, a.z - dz / l * .6); mesh.rotation.y = Math.atan2(dx, dz); mesh.material.uniforms.h.value = hitting ? 1 : 0;
      }
      // ekran kenarındaki ok
      let el = this.alertEls[side];
      if (!el) { el = this.alertEls[side] = document.createElement('div'); el.className = 'edge-ok'; el.innerHTML = '<i></i><img alt=""><b></b>'; this.layer.appendChild(el); }
      const s = this.project(V(g.cx + g.nx * 2, .5, g.cz + g.nz * 2));
      let dx = s.x - this.W / 2, dy = s.y - this.H / 2; if (!s.vis) { dx = -dx; dy = -dy; }
      const mx = this.W / 2 - 80, my = this.H / 2 - 90, t = Math.min(mx / (Math.abs(dx) || 1e-6), my / (Math.abs(dy) || 1e-6));
      const off = !s.vis || t < 1;
      // kenar oku sade kalsın: o yönden düşman ilk belirince 6 sn, kapıya vuruluyorsa sürekli
      this.alertSeen ??= {};
      if (n > 0 && !this.alertSeen[side]) this.alertSeen[side] = this.time; if (!n && !this.alertFlash[side]) this.alertSeen[side] = 0;
      const fresh = this.alertFlash[side] > 0 || (this.alertSeen[side] && this.time - this.alertSeen[side] < 6);
      const show = on && off && (fresh || hitting);
      el.style.display = show ? '' : 'none';
      if (show) {
        el.style.transform = `translate3d(${this.W / 2 + dx * Math.min(1, t)}px,${this.H / 2 + 20 + dy * Math.min(1, t)}px,0)`;
        el.firstChild.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
        el.lastChild.textContent = n ? String(n) : '!'; el.classList.toggle('vur', hitting);
        const im = el.children[1], src = ENEMY[RANK[top]]?.img || ''; if (im.dataset.k !== src) { im.dataset.k = src; im.src = src; im.style.display = src ? '' : 'none'; }
      }
    }
  }

  // ======================================================== ekran üstü
  updateOverlays() {
    this.resimSade();
    for (const m of this.mice) {
      // özel düşmanların başında küçük resmi: ne geldiği uzaktan anlaşılsın
      if (m.st.img && !['mizrakci', 'kilicli'].includes(m.kind) && !m.boss) {
        if (!m.tagEl) { m.tagEl = document.createElement('img'); m.tagEl.className = 'dtag'; m.tagEl.src = m.st.img; this.layer.appendChild(m.tagEl); }
        const s = this.project(V(m.pos.x, m.pos.y + 1.55 * m.s0, m.pos.z)); m.tagEl.style.display = m.hidden || m.resimYok || !s.vis ? 'none' : '';
        m.tagEl.style.transform = `translate3d(${s.x}px,${s.y}px,0)`;
      }
      if (m.hpEl) m.hpEl.style.display = m.hp < m.maxHp && this.time - (m.hpT || 0) < 3 ? '' : 'none';
      if (m.hp < m.maxHp && !m.boss && this.time - (m.hpT || 0) < 3) {
        if (!m.hpEl) { m.hpEl = document.createElement('div'); m.hpEl.className = 'hpbar low mini'; m.hpEl.innerHTML = '<i></i>'; this.layer.appendChild(m.hpEl); }
        const s = this.project(V(m.pos.x, 1.35, m.pos.z));
        m.hpEl.style.transform = `translate3d(${s.x}px,${s.y}px,0)`; cubuk(m.hpEl.firstChild, m.hp / m.maxHp);
      }
    }
    if (this.bossM) $('boss-bar').style.width = Math.max(0, this.bossM.hp / this.bossM.maxHp * 100) + '%';
    const f = this.hp / this.hpMax;
    this.gateEls ??= {};
    for (const g of this.world.gates) {
      let el = this.gateEls[g.side];
      if (!el) { el = this.gateEls[g.side] = document.createElement('div'); el.className = 'hpbar'; el.innerHTML = '<i></i>'; this.layer.appendChild(el); }
      const savas = this.raid && (this.raid.state === 'raid' || this.raid.warned), vis = !!this.paths[g.side] && !g.cats && (savas || this.time - (g.hitT ?? -99) < 4);
      el.style.display = vis ? '' : 'none'; if (!vis) continue;
      const s = this.project(V(g.cx, [1.9, 2.5, 3.0][Math.min(2, this.world.level)], g.cz));
      el.style.transform = `translate3d(${s.x}px,${s.y}px,0)`; cubuk(el.firstChild, f);
      el.classList.toggle('low', f < .35); el.classList.toggle('hit', this.time - (g.hitT ?? -9) < .25);
    }
    const head = this.kittens.find((k) => k.state === 'queue' && k.slot === 0 && Math.hypot(k.pos.x - QUEUE[0].x, k.pos.z - QUEUE[0].z) < .3);
    if (!this.bubble) { this.bubble = document.createElement('div'); this.bubble.className = 'bubble'; this.bubble.innerHTML = '<div class="b-in"><div class="b-fill"></div><img src="img/kilcik.png"><b></b></div>'; this.layer.appendChild(this.bubble); }
    this.bubble.style.display = head ? '' : 'none';
    if (head) {
      const s = this.project(V(head.pos.x, 1.05, head.pos.z)); this.bubble.style.transform = `translate3d(${s.x}px,${s.y}px,0)`;
      this.bubble.querySelector('b').textContent = head.want - head.got; this.bubble.querySelector('.b-fill').style.height = (head.got / head.want * 100) + '%';
    }
    this.raidHud();
    $('kale-bar').style.width = f * 100 + '%'; $('kale-bar').parentElement.classList.toggle('low', f < .35);
  }
  hud(bumpCoin) {
    const k = $('konserve'), c = $('kilcik'), e = this.eco;
    const kv = kisa(this.konserve);
    if (k.textContent !== kv) { k.textContent = kv; if (bumpCoin) { const el = k.parentElement; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } }
    // v103: büyük sayı ambardaki kılçık; küçük yazı sırttaki yük
    const ks = kisa(Math.floor(e?.res.kilcik || 0)); if (c.textContent !== ks) c.textContent = ks; yaz($('kilcik-max'), this.stack.length ? ` +${this.stack.length}/${this.carry}` : ` 0/${this.carry}`);
    c.parentElement.classList.toggle('full', this.stack.length >= this.carry);
    if (!e) return;
    k.parentElement.classList.toggle('full', this.konserve >= e.konserveCap() * .999); // kasa dolu
    for (const r of ['demir', 'kristal']) { const on = (e.res[r] || 0) > 0; $('c-' + r).classList.toggle('hidden', !on); if (on) { const t = kisa(Math.floor(e.res[r])); if ($('r-' + r).textContent !== t) $('r-' + r).textContent = t; } }
    for (const r of ['odun', 'tas']) { const el = $('r-' + r), v = Math.floor(e.res[r]), t = kisa(v); if (el.textContent !== t) el.textContent = t; el.parentElement.classList.toggle('full', v >= e.capOf(r)); }
    yaz($('lvl'), e.w.lvl); $('xp-bar').style.width = Math.min(100, e.w.xp / (50 + e.w.lvl * 40) * 100) + '%';
    yaz($('pop'), e.pop);
    const gv = kisa(e.towerMyPower(true)); if ($('guc').textContent !== gv) $('guc').textContent = gv;
    this.questHud();
    const dn = e.dailyClaimable(Date.now()), de = $('gunluk-n'); yaz(de, dn); de.classList.toggle('hidden', !dn);
    // sipariş panosu, çark, sıradaki hedef
    const sb = $('btn-siparis'), so = e.ordersOpen(); if (sb.classList.contains('hidden') === so) sb.classList.toggle('hidden', !so);
    const sn = so ? e.deliverable() : 0, se = $('siparis-n'); if (se.textContent !== String(sn)) se.textContent = sn; se.classList.toggle('hidden', !sn);
    $('cark-n').classList.toggle('hidden', !e.wheelFree(Date.now()));
    const G = e.nextGoal(), hd = $('hedef');
    if (hd.classList.contains('hidden') === !!G) hd.classList.toggle('hidden', !G);
    if (G) { const pc = Math.round(G.p * 100) + '%'; if ($('hedef-p').textContent !== pc) { $('hedef-p').textContent = pc; $('hedef-bar').style.width = pc; } const ad = G.up ? `${G.ad} yükseliyor…` : G.ad; if ($('hedef-ad').textContent !== ad) $('hedef-ad').textContent = ad; hd.classList.toggle('tamam', G.p >= .999); }
    // ekran sade kalsın: menüdeki özelliklerden en fazla 2 tanesi (en acil olanlar) kısayol olarak görünür
    const now = Date.now(), up = (id) => $(id).classList.contains('yukselt'), att = this._att = {
      'btn-tuccar': !!(e.w.caravan && e.w.caravan.until > now), 'btn-siparis': sn > 0, 'btn-cark': e.wheelFree(now),
      'btn-gunluk': dn > 0, 'btn-etkinlik': e.eventClaimable(), 'btn-kahraman': up('btn-kahraman'), 'btn-ordu': up('btn-ordu'),
      'btn-av': false, 'btn-aile': !!this._aileDikkat, giris: e.loginReady(now) };
    // sağ sütun (Whiteout gibi): etkinlik kısayolları hep görünür, hazır olanın üstünde kırmızı nokta
    for (const id of ['btn-siparis', 'btn-cark', 'btn-gunluk', 'btn-etkinlik', 'btn-aile']) { const el = $(id); if (el.classList.contains('dikkat') !== !!att[id]) el.classList.toggle('dikkat', !!att[id]); }
    const rest = (att.giris ? 1 : 0) + (e.item('anahtar') > 0 ? 1 : 0) + e.basarimHazir(), mn = $('menu-n');
    if (mn.textContent !== String(rest)) mn.textContent = rest; mn.classList.toggle('hidden', !rest);
    const pr = (e.w.prison || []).length, eb = $('btn-esir'); if (eb.classList.contains('hidden') === !!pr) eb.classList.toggle('hidden', !pr);
    if (pr) { const k = e.w.prison[0].kind, im = eb.firstChild; if (im.dataset.k !== k) { im.src = ENEMY[k].img; im.dataset.k = k; } const n = $('esir-n'); if (n.textContent !== String(pr)) n.textContent = pr; }
    for (const [id, on] of [['btn-tgemi', !!e.tuccarGemi(now)], ['btn-festival', e.festivalHazir(now)], ['btn-depo-uyari', e.depoDurum().uyar], ['btn-ordu-fazla', e.armyCount() > e.armyCap]]) {
      if (id === 'btn-ordu-fazla' && on) { const t = '+' + (e.armyCount() - e.armyCap), n = $('ordu-fazla-n'); if (n.textContent !== t) n.textContent = t; } const el = $(id); if (el.classList.contains('hidden') === on) el.classList.toggle('hidden', !on); }
    const tc = att['btn-tuccar'], tb = $('btn-tuccar'); if (tb.classList.contains('hidden') === tc) tb.classList.toggle('hidden', !tc);
  }
  raidHud() {
    const R = this.raid, e = this.eco; if (!e) return;
    let txt, bar;
    if (R.state === 'raid') { const left = this.toSpawn.length + this.mice.length; txt = this.breach ? `⚠ Kapı kırık! ${left}` : `Saldırı ${R.n + 1} · 🐭${left}`; bar = 1 - left / Math.max(1, R.total); }
    else { const s = Math.max(0, (e.w.raid.next - Date.now()) / 1000); txt = this.barisVar?.() ? `Turist barışı ${this.barisSure()}` : s <= RAID.warn ? `⚠ Fareler geliyor ${Math.ceil(s)}` : `Saldırıya ${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; bar = 1 - s / (RAID.interval[Math.min(e.w.castle, 4)] || 200); }
    if (txt !== this._wt) { $('dalga-txt').textContent = txt; this._wt = txt; $('dalga').classList.toggle('tehlike', R.state === 'raid' || txt[0] === '⚠'); }
    $('dalga-bar').style.width = clamp(bar, 0, 1) * 100 + '%'; this.karakolHud?.();
    if ((this._hudT = (this._hudT || 0) + 1) % 15 === 0) this.hud();
  }
  dust(p, count = 10, size = .5, color = 0xe8dcc6) {
    this.parts.emit(V(p.x, Math.max(.2, p.y ?? .2), p.z), { count, color, speed: 2.4, life: .6, size, grow: 1.4, gravity: -.6, drag: 4, up: .4, jitter: .5 });
  }
}

function roundRect(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }

Object.assign(Game.prototype, Kingdom, Gather, Army, Visitors, Patrol, KarakolOyun, TuristOyun, TatilOyun, LunaBin, GucOyunu, EjderKoy, BiliyorOyun, SavasHis, Kafile, Sahne, Savas2, Kral, Tasi, KaleInsaat, KaleYangin, Cevre, YolAg, GarSahne, MahalleOyun, Liman, Blender3, Mera, Meydan, Ahali, BalonAnlat, YetGor, Efekt, Komutan, Zeka, GucOyun, OyunEvi, AkvEv, EserCiz, TurOyun, YilSahne, DostSahne);
