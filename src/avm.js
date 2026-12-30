import { kralGiydir, kral3dTick } from './kral3d.js?v=186';
import { sim, simYaz } from './simge.js?v=186';
// v138: Büyük Çarşı'nın içi — köyden ayrı, kralın muhafızlarıyla yürüyerek gezdiği kapalı çarşı.
// Her üretim yeri bir dükkân; dükkânın önüne gelince kartı açılır, sayfalar çarşının içinde açılır.
import * as THREE from 'three';
import { PARLAK, ORTA, suMat, suZaman } from './grafik.js?v=186';
import { buildingMesh } from './buildings3d.js?v=186';
import { buildCat, buildKing, buildKitten } from './models.js?v=186';
import { buildSoldier } from './army.js?v=186';
import { B as BINA, RES } from './data.js?v=186';

const X = 20, Z = 14;
// [tür, ad, renk, mallar] — kuzey, doğu, batı, güney sıraları
const KUZEY = [['firin', 'Fırın', 0xd9662a, [0xe8c07a, 0xc98a4a, 0xfff0d0, 0xf2c14e]], ['degirmen', 'Değirmen', 0xb8862a, [0xfff8e8, 0xf4e6c0]], ['suthane', 'Süthane', 0x3a8ee0, [0xffe08a, 0xffffff, 0xf2c14e]], ['kasap', 'Kasap', 0xb8342a, [0xc04040, 0xe07a6a]],
  ['kumes', 'Kümes', 0xe0a030, [0xfff8e8, 0xf4e6c0, 0xfff8e8]], ['arici', 'Arıcı', 0xd99a10, [0xf2b020, 0xe89a10]], ['cay', 'Çay Bahçesi', 0x3a9a4a, [0x6fbf4a, 0xb8342a]]];
const DOGU = [['meyve', 'Meyve', 0xd9343c, [0xd9343c, 0x6fbf4a, 0xf2c14e]], ['bag', 'Üzüm Bağı', 0x8a4ab8, [0x7a3a9a, 0x9a5aba]], ['tarla', 'Manav', 0x5aae35, [0xf08a2c, 0x7fcf5a, 0xf08a2c]], ['ahir', 'Ahır', 0x7a5432, [0xffffff, 0xf4f0e0]]];
const BATI = [['oduncu', 'Oduncu', 0x8a5a35, [0x8a5a35, 0xa86a40]], ['tasocagi', 'Taş Ocağı', 0x7a7a80, [0x9a9aa0, 0x8a8a90]], ['demir', 'Demir Madeni', 0x4a5a6a, [0xb0b8c0, 0x90989f]]];
const GUNEY = [['kereste', 'Kereste', 0xa86a40, -7.6, [0xc98a4a]], ['tugla', 'Tuğla', 0xb8542a, -3, [0xb8542a, 0xc86a3a]], ['demirci', 'Demirci', 0x3a3a48, 1.2, [0x9098a0]], ['kmaden', 'Kuyumcu', 0x6a4ab8, 11.4, [0x8fd3ef, 0xb98aff]]];
const RENK = [[0xd9a066, 0xb07a40], [0x6a6a70, 0x4a4a50], [0xf4f0e8, 0xd8d0c0], [0x3a3a3a, 0x222222], [0xe8a060, 0xc07a40], [0xb0a090, 0x807060], [0xf0d8b0, 0xd0b080], [0x8a6a50, 0x5a4030]];
const GOL = { x: -14.2, z: 8.6, r: 4.9 };

const L = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, metalness: 0, ...o });
const tex = (f, w = 512, h = 512) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const resim = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

export class Avm {
  constructor(g) { this.g = g; this.acik = false; this.D = []; }

  // ---------------------------------------------------------------- sahne kurulumu (ilk girişte bir kez)
  async kur() {
    if (this.sc) return; const g = this.g;
    const sc = this.sc = new THREE.Scene(); sc.background = new THREE.Color(0x2a160a);
    this.hemi = new THREE.HemisphereLight(0xfff2d8, 0x7a5030, ORTA ? 1.4 : PARLAK ? .8 : 1.25); sc.add(this.hemi); if (PARLAK) { sc.environment = g.scene.environment; sc.environmentIntensity = .5; }
    const sun = this.sun = new THREE.DirectionalLight(0xffe0b0, PARLAK ? 2.7 : 1.7); sun.position.set(-12, 28, 16); sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -28, right: 28, top: 28, bottom: -28 }); sun.shadow.mapSize.set(PARLAK && !ORTA ? 2048 : 1024, PARLAK && !ORTA ? 2048 : 1024); sun.shadow.bias = -.0006; sc.add(sun);
    this.cam = new THREE.PerspectiveCamera(50, 1, .1, 200);
    const imgs = {}; await Promise.all([...KUZEY, ...DOGU, ...BATI, ...GUNEY].map((d) => d[0]).concat(['balikci', 'pazar', 'kervansaray']).map(async (k) => { imgs[k] = await resim(`img/b-${k}.jpg`); }));
    this.logo = await resim('img/logo.png'); this.imgs = imgs;
    const add = this.add = (geo, c, x, y, z, par = sc, o) => { const m = new THREE.Mesh(geo, typeof c === 'number' ? L(c, o) : c); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; };
    this.zemin(); this.duvarlar(); this.dukkanlar(); this.orta(); this.gol(); this.kediler();
    this.lambalar = [];
    for (let i = 0; i < 6; i++) { const pl = new THREE.PointLight(0xffb060, 0, 12, 1.6); pl.position.set(-14 + (i % 3) * 14, 3.8, i < 3 ? -6 : 6); sc.add(pl); this.lambalar.push(pl); }
  }
  cyl(r1, r2, h, c, x, y, z, s = 18, par) { return this.add(new THREE.CylinderGeometry(r1, r2, h, s), c, x, y, z, par); }
  top(r, c, x, y, z, par) { return this.add(new THREE.SphereGeometry(r, 16, 12), c, x, y, z, par); }
  rbox(w, h, d, rad, c, x, y, z, par) { const s = new THREE.Shape(), ww = w / 2 - rad, hh = h / 2 - rad;
    s.moveTo(-ww, -h / 2); s.lineTo(ww, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -hh); s.lineTo(w / 2, hh); s.quadraticCurveTo(w / 2, h / 2, ww, h / 2); s.lineTo(-ww, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, hh); s.lineTo(-w / 2, -hh); s.quadraticCurveTo(-w / 2, -h / 2, -ww, -h / 2);
    const geo = new THREE.ExtrudeGeometry(s, { depth: Math.max(.01, d - rad * 2), bevelEnabled: true, bevelSize: rad, bevelThickness: rad, bevelSegments: 3, curveSegments: 4 }); geo.translate(0, 0, -(d - rad * 2) / 2); return this.add(geo, c, x, y, z, par); }

  zemin() {
    const t = tex((g) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = ['#e6d2a6', '#dcc493', '#e9d8b0', '#d8bf8c', '#e2cc9c'][(i * 7 + j * 3) % 5]; g.fillRect(i * 64, j * 64, 64, 64); }
      g.strokeStyle = '#bfa06c'; g.lineWidth = 4; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); } });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(X / 2, Z / 2);
    this.add(new THREE.PlaneGeometry(X * 2, Z * 2), new THREE.MeshStandardMaterial({ map: t, roughness: .9 }), 0, 0, 0).rotation.x = -Math.PI / 2;
    // mermer yol: dükkânların önünden geçen damarlı beyaz mermer şerit
    const mer = tex((g, w, h) => { g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(150,140,130,.35)'; g.lineWidth = 3;
      for (let i = 0; i < 14; i++) { g.beginPath(); let x = (i * 97) % w, y = 0; g.moveTo(x, y); while (y < h) { x += (Math.sin(y * .05 + i) * 18); y += 24; g.lineTo(x, y); } g.stroke(); }
      g.strokeStyle = '#c9b48a'; g.lineWidth = 6; for (let x = 0; x <= w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.moveTo(0, h); g.lineTo(w, h); g.stroke(); }, 512, 256);
    mer.wrapS = mer.wrapT = THREE.RepeatWrapping;
    const yol = (w, d, x, z, ry) => { const m = mer.clone(); m.needsUpdate = true; m.repeat.set(w / 4, 1); const p = this.add(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: m, roughness: .35 }), x, .012, z); p.rotation.set(-Math.PI / 2, 0, ry); p.castShadow = false;
      const kenar = this.add(new THREE.PlaneGeometry(w + .2, d + .2), 0xb8862a, x, .008, z); kenar.rotation.set(-Math.PI / 2, 0, ry); kenar.castShadow = false; };
    yol(33.6, 1.8, 0, -8.9, 0); yol(14, 1.8, 15.1, -.3, Math.PI / 2); yol(10, 1.8, -15.1, -2.3, Math.PI / 2); yol(22, 1.8, 3.6, 8.9, 0);
    yol(3, 7, 6, 10.4, 0); // girişten içeri
    // ortada Pati Kalesi logolu taş madalyon
    const lg = tex((g, w) => { const c = w / 2; g.fillStyle = '#c9b48a'; g.beginPath(); g.arc(c, c, c, 0, Math.PI * 2); g.fill(); g.fillStyle = '#f4f1ea'; g.beginPath(); g.arc(c, c, c - 22, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#b8862a'; g.lineWidth = 10; g.beginPath(); g.arc(c, c, c - 40, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#b8862a'; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.beginPath(); g.arc(c + Math.cos(a) * (c - 31), c + Math.sin(a) * (c - 31), 6, 0, Math.PI * 2); g.fill(); }
      if (this.logo) { const lw = w * .78, lh = lw * this.logo.height / this.logo.width; g.drawImage(this.logo, c - lw / 2, c + 120 - lh / 2, lw, lh); } }, 1024, 1024);
    this.add(new THREE.CircleGeometry(6.2, 64), new THREE.MeshStandardMaterial({ map: lg, roughness: .5 }), 0, .015, 0).rotation.x = -Math.PI / 2;
  }

  duvarlar() {
    const pen = tex((g, w, h) => { g.fillStyle = '#d29a66'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a2e14'; g.beginPath(); g.moveTo(140, h); g.lineTo(140, 230); g.arc(256, 230, 116, Math.PI, 0); g.lineTo(372, h); g.fill();
      g.fillStyle = '#ffd88a'; g.beginPath(); g.moveTo(160, h); g.lineTo(160, 236); g.arc(256, 236, 96, Math.PI, 0); g.lineTo(352, h); g.fill(); g.strokeStyle = '#5a2e14'; g.lineWidth = 10; g.beginPath(); g.moveTo(256, 140); g.lineTo(256, h); g.moveTo(160, 320); g.lineTo(352, 320); g.stroke();
      g.fillStyle = '#b07a45'; g.fillRect(0, 0, w, 40); g.fillStyle = '#f2c14e'; for (let x = 0; x < w; x += 64) { g.beginPath(); g.arc(x + 32, 40, 14, 0, Math.PI); g.fill(); } });
    pen.wrapS = THREE.RepeatWrapping;
    const duvar = (w, x, z, ry) => { const t = pen.clone(); t.needsUpdate = true; t.repeat.set(w / 4, 1); const c = L(0xd29a66);
      this.add(new THREE.BoxGeometry(w, 4.4, .8), [c, c, L(0xb07a45), c, new THREE.MeshStandardMaterial({ map: t, roughness: .9 }), c], x, 2.2, z).rotation.y = ry;
      this.add(new THREE.BoxGeometry(w + .6, .35, 1.3), 0xb8342a, x, 4.55, z).rotation.y = ry; };
    duvar(X * 2, 0, -Z - .4, 0); duvar(Z * 2, -X - .4, 0, Math.PI / 2); duvar(Z * 2, X + .4, 0, -Math.PI / 2); // güney duvarı alçak: kamera güneyden bakar, kral duvarın arkasında kaybolmasın
    for (const [w, x] of [[X + 3.4, -X / 2 - 1.7], [X - 9.4, X / 2 + 4.7]]) { this.add(new THREE.BoxGeometry(w, .9, .8), 0xd29a66, x, .45, Z + .4); this.add(new THREE.BoxGeometry(w + .3, .2, 1.1), 0xb8342a, x, .95, Z + .4); }
    const sutun = (x, z) => { this.cyl(.42, .48, 4.6, 0xefe0c0, x, 2.3, z, 12); this.cyl(.62, .5, .35, 0xd8b070, x, 4.7, z, 12); this.top(.28, 0xf2c14e, x, 5.05, z); };
    for (let x = -X; x <= X; x += 4.95) sutun(x, -Z);
    for (let z = -Z + 4.95; z < Z; z += 4.95) { sutun(-X, z); sutun(X, z); }
    for (const x of [3.3, 8.7]) { this.cyl(.45, .5, 1.6, 0x8a4e2a, x, .8, Z + .4, 12); this.top(.35, 0xf2c14e, x, 1.75, Z + .4); }
    // bayrak dizileri (tek parça)
    const rk = [0xd9343c, 0xf2c14e, 0x2f6fb8, 0x3a9a4a, 0x8a4ab8], geo = new THREE.ConeGeometry(.15, .3, 3), mats = rk.map((c) => L(c));
    for (const [x1, z1, x2, z2] of [[-X, -6, X, -6], [-X, 6, X, 6], [-12, -Z, -12, Z], [12, -Z, 12, Z]]) for (let i = 0; i < 26; i++) { const t = (i + .5) / 26, f = new THREE.Mesh(geo, mats[i % 5]);
      f.position.set(x1 + (x2 - x1) * t, 6.2 - Math.sin(t * Math.PI) * .7, z1 + (z2 - z1) * t); f.rotation.z = Math.PI; if (x1 === x2) f.rotation.y = Math.PI / 2; this.sc.add(f); }
  }

  rozet(t, ad, renk, kapali) { const hex = kapali ? '#8a8078' : '#' + renk.toString(16).padStart(6, '0'), im = this.imgs[t]; return tex((g) => {
    g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 18; g.shadowOffsetY = 6; g.fillStyle = hex; g.beginPath(); g.roundRect(150, 168, 360, 84, 42); g.fill(); g.shadowColor = 'transparent';
    g.lineWidth = 8; g.strokeStyle = '#f2c14e'; g.stroke(); g.fillStyle = '#fff'; g.font = '900 46px "Baloo 2", Trebuchet MS, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(kapali ? '🔒 ' + ad : ad, 340, 212, 300);
    g.save(); g.beginPath(); g.arc(128, 128, 112, 0, Math.PI * 2); g.fillStyle = '#f2c14e'; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 18; g.fill(); g.restore();
    g.save(); g.beginPath(); g.arc(128, 128, 100, 0, Math.PI * 2); g.clip(); if (im) g.drawImage(im, 18, 18, 220, 220); if (kapali) { g.fillStyle = 'rgba(60,50,40,.55)'; g.fillRect(0, 0, 256, 256); } g.restore();
    g.lineWidth = 8; g.strokeStyle = '#fff8ea'; g.beginPath(); g.arc(128, 128, 100, 0, Math.PI * 2); g.stroke(); }, 512, 256); }
  tabela(t, ad, renk, x, z, y = 5.4) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.rozet(t, ad, renk), depthTest: false })); sp.position.set(x, y, z); sp.scale.set(2.8, 1.4, 1); sp.renderOrder = 9; this.sc.add(sp); return sp; }

  dukkan(t, ad, renk, x, z, ry, mal) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; this.sc.add(g);
    this.rbox(4.4, 3.4, .35, .08, 0xf6e8cc, 0, 1.7, -1.9, g); this.rbox(.3, 3.4, 3.8, .1, 0xead2a8, -2.2, 1.7, 0, g); this.rbox(.3, 3.4, 3.8, .1, 0xead2a8, 2.2, 1.7, 0, g);
    for (let k = 0; k < 6; k++) { const m = this.add(new THREE.CylinderGeometry(.75, .75, .74, 12, 1, true, 0, Math.PI), new THREE.MeshStandardMaterial({ color: k % 2 ? 0xfffaf0 : renk, side: THREE.DoubleSide, roughness: .8 }), -1.85 + k * .74, 3.05, 1.05, g); m.rotation.z = Math.PI / 2; m.scale.z = .9; }
    for (let k = 0; k < 7; k++) this.top(.1, renk, -2.1 + k * .7, 2.32, 1.8, g);
    this.rbox(3.3, .95, .8, .12, 0xb87e48, 0, .48, 1.3, g); this.rbox(3.45, .1, .95, .04, 0x7a4e2a, 0, .98, 1.3, g);
    const mallar = new THREE.Group(); g.add(mallar); mal.forEach((c, i) => this.top(.18, c, -1.2 + i * .48, 1.2, 1.3, mallar));
    try { const b = buildingMesh(t, 3); b.scale.setScalar(.82); b.position.set(0, 0, -.75); b.traverse((o) => { o.castShadow = true; }); g.add(b); } catch (e) { /* model yok */ }
    // kepenk: köyde kurulmamış dükkân kapalı görünür
    const kep = this.rbox(4, 2.9, .12, .04, 0x8a8078, 0, 1.45, 1.75, g); kep.visible = false;
    const fx = x + Math.sin(ry) * 2.3, fz = z + Math.cos(ry) * 2.3;
    const d = { t, ad, renk, x: fx, z: fz, g, kep, mallar, sp: this.tabela(t, ad, renk, x + Math.sin(ry) * 1.6, z + Math.cos(ry) * 1.6) }; this.D.push(d); return d;
  }
  dukkanlar() {
    const N = -Z + 2.1, E = X - 2.1, W = -X + 2.1, S = Z - 2.1;
    KUZEY.forEach(([t, a, c, m], i) => this.dukkan(t, a, c, -14.4 + i * 4.8, N, 0, m));
    DOGU.forEach(([t, a, c, m], i) => this.dukkan(t, a, c, E, -6.9 + i * 4.6, -Math.PI / 2, m));
    BATI.forEach(([t, a, c, m], i) => this.dukkan(t, a, c, W, -6.9 + i * 4.6, Math.PI / 2, m));
    GUNEY.forEach(([t, a, c, x, m]) => this.dukkan(t, a, c, x, S, Math.PI, m));
    // Kervan Durağı: at arabasıyla uzak pazara satış
    { const x = 16.2, z = S, g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.PI; this.sc.add(g);
      this.rbox(4.6, 3.6, .35, .08, 0xf6e8cc, 0, 1.8, -1.9, g); this.rbox(.3, 3.6, 3.8, .1, 0xead2a8, -2.3, 1.8, 0, g); this.rbox(.3, 3.6, 3.8, .1, 0xead2a8, 2.3, 1.8, 0, g);
      this.rbox(1.8, .6, 1.1, .1, 0xa86a40, 0, .75, -.6, g); for (const sx of [-.7, .7]) for (const sz of [0, -1.2]) this.add(new THREE.TorusGeometry(.38, .08, 6, 16), 0x5a3a1a, sx, .42, sz, g);
      for (let i = 0; i < 4; i++) this.top(.2, [0xd9343c, 0xf2c14e, 0x7fcf5a, 0xe8c07a][i], -.5 + i * .33, 1.2, -.6, g);
      const at = this.add(new THREE.CapsuleGeometry(.32, .9, 4, 10), 0x7a4e2a, 0, .95, .8, g); at.rotation.x = Math.PI / 2; this.add(new THREE.CapsuleGeometry(.18, .3, 4, 8), 0x7a4e2a, 0, 1.45, 1.35, g).rotation.x = .6;
      for (const [sx, sz] of [[-.18, .5], [.18, .5], [-.18, 1.1], [.18, 1.1]]) this.add(new THREE.CapsuleGeometry(.07, .5, 3, 6), 0x5a3418, sx, .35, sz, g);
      this.D.push({ t: 'kervan', ad: 'Kervan Durağı', renk: 0x6a4a2a, x, z: z - 2.3, g, sp: this.tabela('pazar', 'Kervan Durağı', 0x6a4a2a, x, z - 1.6) }); }
  }

  orta() {
    const { add } = this;
    // iki küçük çeşme (ortadaki logo açık kalsın)
    const cesme = (x, z) => { this.cyl(1.2, 1.3, .45, 0xcfc4b0, x, .22, z, 28); const su = this.cyl(1.02, 1.02, .08, new THREE.MeshStandardMaterial({ color: 0x5fb6d8, emissive: 0x153a5a, roughness: .2 }), x, .46, z, 28);
      this.cyl(.14, .2, 1, x === 0 ? 0 : 0xcfc4b0, x, .85, z, 10); this.cyl(.5, .3, .16, 0xcfc4b0, x, 1.38, z, 18); this.top(.14, 0xf2c14e, x, 1.6, z);
      for (let i = 0; i < 3; i++) { const a = i * 2.1; add(new THREE.CircleGeometry(.2, 8), 0x6fbf4a, x + Math.cos(a) * .7, .51, z + Math.sin(a) * .7).rotation.x = -Math.PI / 2; } return su; };
    this.sular = [cesme(-9.5, 1.5), cesme(9, 4.6)];
    // banklar ve oturan vatandaşlar
    const bank = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; this.sc.add(g);
      this.rbox(2.2, .14, .7, .05, 0x9c6a3c, 0, .48, 0, g); this.rbox(2.2, .55, .12, .05, 0x9c6a3c, 0, .85, -.32, g); for (const sx of [-.95, .95]) this.rbox(.12, .5, .6, .03, 0x3a2a1a, sx, .24, 0, g);
      this.rbox(1.9, .1, .55, .05, 0xb8342a, 0, .58, 0, g); return g; };
    this.oturan = [];
    [[-9.5, -1.2, 0], [-9.5, 4.2, Math.PI], [11.6, 4.6, -Math.PI / 2]].forEach(([x, z, ry], i) => { const g = bank(x, z, ry);
      for (const s of [-1, 1]) { const [fur, furD] = RENK[(i * 2 + (s > 0)) % 8], c = buildCat({ fur, furD, stripes: s < 0 }); c.root.position.set(s * .5, .32, .05); g.add(c.root); c.legs.forEach((l) => { l.rotation.x = -1.3; }); this.oturan.push(c); } });
    // saksılar
    const saksi = (x, z, s = 1) => { this.cyl(.55 * s, .42 * s, .7 * s, 0xc86a3a, x, .35 * s, z, 12); this.top(.62 * s, 0x4a9a3a, x, 1.05 * s, z); this.top(.42 * s, 0x5aae45, x + .25 * s, 1.4 * s, z + .1); this.top(.12 * s, 0xff9fc0, x - .3 * s, 1.35 * s, z + .3 * s); };
    const SK = [[-6.8, -6.2, .9], [6.8, -6.2, .9], [-6.4, 6.7, .9], [12.6, 7.2, .8], [3.8, 11.6, .7], [8.2, 11.6, .7]];
    for (const [x, z, s] of SK) saksi(x, z, s);
    this.engel = [{ x: -9.5, z: 1.5, r: 1.4 }, { x: 9, z: 4.6, r: 1.4 }, { x: -9.5, z: -1.2, r: 1.1 }, { x: -9.5, z: 4.2, r: 1.1 }, { x: 11.6, z: 4.6, r: 1.1 }, ...SK.map(([x, z, s]) => ({ x, z, r: .6 * s })), { x: 0, z: -6.9, r: 1 }, { x: 10.5, z: -1, r: 1.8 }];
    // vitrin: günün yıldızı
    this.rbox(1.5, .8, 1.5, .08, 0xb8862a, 0, .4, -6.9); const cam = add(new THREE.BoxGeometry(1.25, 1.1, 1.25), new THREE.MeshStandardMaterial({ color: 0xe0f4ff, transparent: true, opacity: .3, roughness: .05 }), 0, 1.35, -6.9); cam.castShadow = false;
    this.cyl(.36, .4, .38, 0xfff0e0, 0, 1, -6.9); this.cyl(.26, .3, .26, 0xffc0d0, 0, 1.32, -6.9);
    this.D.push({ t: 'vitrin', ad: 'Günün Yıldızı', renk: 0xb8862a, x: 0, z: -5.6, sp: null });
    // takas borsası
    { const g = new THREE.Group(); g.position.set(10.5, 0, -1); this.sc.add(g); this.rbox(3.4, .95, 1.4, .12, 0x8a5a35, 0, .48, 0, g); this.rbox(3.6, .12, 1.6, .05, 0xf2c14e, 0, 1, 0, g);
      this.cyl(.06, .08, 1.6, 0xb8862a, 0, 1.8, 0, 8, g); add(new THREE.BoxGeometry(2, .07, .07), 0xb8862a, 0, 2.6, 0, g); for (const sx of [-.95, .95]) this.cyl(.35, .25, .06, 0xb8862a, sx, 2.05, 0, 14, g);
      this.D.push({ t: 'takas', ad: 'Takas Borsası', renk: 0x8a5a2a, x: 10.5, z: 1, sp: this.tabela('kervansaray', 'Takas Borsası', 0x8a5a2a, 10.5, -1, 4.4) }); }
  }

  gol() {
    const { x: gx, z: gz } = GOL, { add } = this;
    this.golSu = add(new THREE.CircleGeometry(4.2, 40), PARLAK ? suMat({ c: [gx, gz], r: [4.35, 4.35] }) : new THREE.MeshStandardMaterial({ color: 0x4aa6d0, emissive: 0x0a2a40, roughness: .15 }), gx, .05, gz); this.golSu.rotation.x = -Math.PI / 2;
    add(new THREE.RingGeometry(4.2, 4.9, 40), 0xe8d6a0, gx, .04, gz).rotation.x = -Math.PI / 2;
    for (let i = 0; i < 7; i++) { add(new THREE.CircleGeometry(.36, 10), 0x6fbf4a, gx + Math.cos(i) * 2.5, .07, gz + Math.sin(i) * 2.1).rotation.x = -Math.PI / 2; if (i % 2) this.top(.1, 0xff9fc0, gx + Math.cos(i) * 2.5, .14, gz + Math.sin(i) * 2.1); }
    for (let i = 0; i < 14; i++) { const a = i * .45; this.top(.32, 0xa9a59c, gx + Math.cos(a) * 4.7, .12, gz + Math.sin(a) * 4.7).scale.y = .6; }
    try { const b = buildingMesh('balikci', 3); b.scale.setScalar(.8); b.position.set(gx + 2.6, 0, gz - 3.5); b.rotation.y = Math.PI * .75; this.sc.add(b); } catch (e) { /* */ }
    const k = buildCat({ fur: 0x9a9aa0, furD: 0x6a6a70 }); k.root.position.set(gx + 1.3, .1, gz - 1.9); k.root.rotation.y = 2.4; this.sc.add(k.root);
    this.D.push({ t: 'balikci', ad: 'Balıkçı', renk: 0x2f6fb8, x: gx + 3.4, z: gz - 4.6, sp: this.tabela('balikci', 'Balıkçı', 0x2f6fb8, gx + 1.5, gz - 2.5, 4.4) });
  }

  kediler() {
    // kral + iki muhafız
    this.kral = buildKing(); this.kral.root.scale.setScalar(1.25); this.sc.add(this.kral.root); kralGiydir(this.kral, this.g.eco?.kostum?.(), { kilic: this.g.eco?.kilicNo?.() || 0, hafif: this.g.kalite === 'endusuk' });
    this.halka = this.add(new THREE.RingGeometry(.62, .8, 32), new THREE.MeshBasicMaterial({ color: 0xffd23c }), 0, .06, 0); this.halka.rotation.x = -Math.PI / 2; this.halka.castShadow = false;
    this.muh = [-1, 1].map((s) => { const m = buildSoldier('kalkanli'); m.root.scale.setScalar(1.1); this.sc.add(m.root); m.s = s; m.walk = m.walk || 0; return m; });
    // yavrular
    this.yavru = [[-4.2, 7.2, .6], [-3.1, 7.6, 2.6], [-12.4, -2.6, -1.2], [5.2, -6.6, 1.2]].map(([x, z, ry], i) => { const k = buildKitten(i); k.root.position.set(x, 0, z); k.root.rotation.y = ry; this.sc.add(k.root); k.walk = 0; return k; });
    this.top(.22, 0xff6a9a, -3.6, .22, 7.4); this.top(.2, 0x6ad0ff, 4.6, .2, -6.9);
    // gezen müşteriler
    this.gezen = Array.from({ length: 12 }, (_, i) => { const [fur, furD] = RENK[i % 8], c = buildCat({ fur, furD, stripes: i % 2 === 0 }); this.sc.add(c.root); c.walk = 0;
      if (i % 2 === 0) { const p = new THREE.Mesh(new THREE.BoxGeometry(.26, .3, .12), L([0xd9343c, 0x3a8ee0, 0xf2c14e][i % 3])); p.position.set(.3, .45, .1); c.root.add(p); }
      const d = this.D[i * 3 % this.D.length]; c.root.position.set(d.x * .8, 0, d.z * .8); c.hedef = null; c.bekle = Math.random() * 3; return c; });
  }

  // ---------------------------------------------------------------- giriş / çıkış
  async ac() {
    if (this.acik) return; const g = this.g;
    if (!this.sc) { g.ui.toast?.('🏪 Çarşı hazırlanıyor…'); await this.kur(); }
    this.acik = true; document.body.classList.add('avm-acik'); this.hud(true);
    const K = this.kral.root; K.position.set(6, 0, 10.6); K.rotation.y = Math.PI; this.kSpeed = 0;
    this.muh.forEach((m, i) => m.root.position.set(6 + (i ? 1 : -1), 0, 12));
    this.yenile(); this.sun.shadow.needsUpdate = true; this._sf = 99; this.yakin = null;
    g.sfx?.play?.('pop');
  }
  kapat() { if (!this.acik) return; this.acik = false; document.body.classList.remove('avm-acik'); this.hud(false); this.kart(null); this.g.panels?.close?.(); }

  // köydeki duruma göre dükkânları aç/kapat, gece ışıkları
  yenile() {
    const e = this.g.eco; if (!e) return;
    for (const d of this.D) { if (!d.g || !BINA[d.t]) continue; const var_ = e.done(d.t).length > 0; d.var = var_; if (d.kep) d.kep.visible = !var_; if (d.mallar) d.mallar.visible = var_;
      if (d.sp && d.kapali !== !var_) { d.kapali = !var_; d.sp.material.map.dispose(); d.sp.material.map = this.rozet(d.t, d.ad, d.renk, !var_); } }
    const s = new Date().getHours(), gece = s >= 20 || s < 6; this.gece = gece;
    this.hemi.intensity = gece ? (PARLAK ? .4 : .6) : ORTA ? 1.4 : PARLAK ? .8 : 1.25; this.sun.intensity = gece ? .4 : PARLAK ? 2.7 : 1.7; if (PARLAK) this.sc.environmentIntensity = gece ? .18 : .5; this.lambalar.forEach((l) => { l.intensity = gece ? 9 : 0; });
    const c = e.carsi; if (c && this.$ust) simYaz(this.$ust, `Bugün ${c.mus || 0} müşteri · 💰 +${Math.round(c.gunKazanc || 0).toLocaleString('tr-TR')}`);
  }

  hud(on) {
    let h = document.getElementById('avm-hud');
    if (!h) { h = document.createElement('div'); h.id = 'avm-hud'; h.innerHTML = sim(`<div class="avm-ust"><img src="img/b-carsi.jpg" alt=""><div><b>Büyük Çarşı</b><small id="avm-bilgi"></small></div><button class="avm-raf" data-a="raf">📋 Raflar</button><button class="avm-geri" data-a="cik">🏡 Köye dön</button></div><div id="avm-kart" class="avm-kart hidden"></div>`);
      document.body.appendChild(h); this.$ust = h.querySelector('#avm-bilgi'); this.$kart = h.querySelector('#avm-kart');
      h.addEventListener('click', (ev) => { const b = ev.target.closest('[data-a]'); if (b) this.tikla(b.dataset.a, b.dataset.v); }); }
    h.classList.toggle('hidden', !on);
  }
  panel(kind, arg, ayar) { const p = this.g.panels; if (!p) return; Object.assign(p, ayar || {}); p._avmGec = true; p.open(kind, arg); p._avmGec = false; }
  tikla(a, v) {
    const e = this.g.eco, pz = e.done('pazar')[0];
    if (a === 'cik') return this.kapat();
    if (a === 'raf') return pz && this.panel('bina', pz.id, { pzTab: 'dukkan' });
    if (a === 'uret') { const b = e.done(v)[0]; if (b) this.panel('bina', b.id); return; }
    if (a === 'kur') return this.panel('insa', v);
    if (a === 'satis') return pz && this.panel('bina', pz.id, { pzTab: 'dukkan' });
    if (a === 'talep') return pz && this.panel('bina', pz.id, { pzTab: 'talep' });
    if (a === 'takas') return pz && this.panel('bina', pz.id, { pzTab: 'pazar', pzAlt: 'takas' });
    if (a === 'araba') return pz && this.panel('bina', pz.id, { pzTab: 'pazar', pzAlt: 'araba' });
  }
  kart(d) {
    if (!this.$kart) return; if (this._kd === d) return; this._kd = d;
    if (!d) { this.$kart.classList.add('hidden'); return; }
    const e = this.g.eco, img = { kervan: 'pazar', takas: 'kervansaray', vitrin: 'carsi' }[d.t] || d.t;
    let alt = '', btn = '';
    if (d.t === 'kervan') { alt = 'Fazla ürününü at arabasıyla uzak pazara gönder'; btn = `<button data-a="araba">🐴 Arabalar</button><button class="y" data-a="takas">⚖️ Takas</button>`; }
    else if (d.t === 'takas') { alt = 'Bugünün fiyatlarıyla al, sat'; btn = `<button data-a="takas">⚖️ Takas yap</button><button class="y" data-a="talep">📈 Ne aranıyor?</button>`; }
    else if (d.t === 'vitrin') { const k = e.featured?.(Date.now()); alt = k ? `Bugün ${RES[k]?.ad || k} ×1,6 fiyatla satılıyor` : 'Günün yıldızı ürünü'; btn = `<button data-a="satis">📋 Raflar</button><button class="y" data-a="talep">📈 Ne aranıyor?</button>`; }
    else if (!d.var) { alt = 'Köyde henüz kurulmadı, dükkânı kapalı'; btn = `<button class="y" data-a="kur" data-v="${d.t}">🏗 Köyde kur</button>`; }
    else { const b = e.done(d.t)[0]; alt = `Seviye ${b?.lv || 1} · ürünleri çarşıda satılır`; btn = `<button class="y" data-a="uret" data-v="${d.t}">🔨 Üretim</button><button data-a="satis">📦 Rafa koy</button>`; }
    this.$kart.innerHTML = `<img src="img/b-${img}.jpg" alt=""><div><b>${d.ad}</b><small>${alt}</small></div><div class="avm-btn">${btn}</div>`;
    this.$kart.classList.remove('hidden');
  }

  // ---------------------------------------------------------------- her kare
  frame(dt) {
    const g = this.g, K = this.kral, R = K.root.position;
    g._avmOku = true; const inp = g.panels?.cur ? { x: 0, y: 0 } : g.readKeys(); g._avmOku = false;
    const mag = Math.min(1, Math.hypot(inp.x, inp.y));
    this.kSpeed = THREE.MathUtils.damp(this.kSpeed, mag * 5.2, 14, dt);
    if (mag > .05) { const l = Math.hypot(inp.x, inp.y); this.dx = inp.x / l; this.dz = inp.y / l; K.root.rotation.y = Math.atan2(this.dx, this.dz); }
    if (this.kSpeed > .05 && this.dx !== undefined) { R.x += this.dx * this.kSpeed * dt; R.z += this.dz * this.kSpeed * dt; }
    this.carp(R, .4);
    g.animCat(K, dt, this.kSpeed / 5.2); kral3dTick(K, dt, { hiz: this.kSpeed / 5.2 });
    this.halka.position.set(R.x, .06, R.z); this.halka.material.opacity = 1; this.halka.visible = this.kSpeed > .5;
    // muhafızlar kralı arkadan takip eder
    const ry = K.root.rotation.y, fx = Math.sin(ry), fz = Math.cos(ry);
    for (const m of this.muh) { const P = m.root.position, tx = R.x - fx * 1.35 + fz * m.s * .95, tz = R.z - fz * 1.35 - fx * m.s * .95, ddx = tx - P.x, ddz = tz - P.z, d = Math.hypot(ddx, ddz);
      const sp = d > .15 ? Math.min(6, d * 3.2) : 0; if (sp) { P.x += ddx / d * sp * dt; P.z += ddz / d * sp * dt; m.root.rotation.y = Math.atan2(ddx, ddz); } else m.root.rotation.y = THREE.MathUtils.damp(m.root.rotation.y, ry, 6, dt);
      this.carp(P, .35, true); g.animCat(m, dt, sp / 5); }
    // müşteriler dükkândan dükkâna gezer
    for (const c of this.gezen) { const P = c.root.position;
      if (!c.hedef) { if ((c.bekle -= dt) > 0) { g.animCat(c, dt, 0); continue; } const d = this.D[(Math.random() * this.D.length) | 0]; c.hedef = { x: d.x * .92 + (Math.random() - .5), z: d.z * .92 + (Math.random() - .5) }; }
      const ddx = c.hedef.x - P.x, ddz = c.hedef.z - P.z, d = Math.hypot(ddx, ddz);
      if (d < .3) { c.hedef = null; c.bekle = 1.5 + Math.random() * 3; continue; }
      const ox = P.x, oz = P.z; P.x += ddx / d * 1.3 * dt; P.z += ddz / d * 1.3 * dt; this.carp(P, .3);
      if (Math.hypot(P.x - ox, P.z - oz) < .5 * 1.3 * dt) { if ((c.takil = (c.takil || 0) + dt) > .4) { c.takil = 0; c.hedef = null; c.bekle = .3; } } else c.takil = 0;
      c.root.rotation.y = Math.atan2(ddx, ddz); g.animCat(c, dt, .3); }
    for (const k of this.yavru) { k.root.rotation.y += dt * .6; g.animCat(k, dt, .05); }
    this.sular.forEach((u) => { u.rotation.y += dt * .3; });
    // en yakın dükkân
    let en = null, ed = 2.6; for (const d of this.D) { const dd = Math.hypot(d.x - R.x, d.z - R.z); if (dd < ed) { ed = dd; en = d; } }
    if (!g.panels?.cur) this.kart(en);
    if ((this._yt = (this._yt || 0) + dt) > 2) { this._yt = 0; this.yenile(); }
    // kamera kralı izler
    const W = g.W || innerWidth, H = g.H || innerHeight; if (this.cam.aspect !== W / H) { this.cam.aspect = W / H; this.cam.updateProjectionMatrix(); }
    const uzak = W / H < .7 ? 15.5 : 12; this._cx = THREE.MathUtils.damp(this._cx ?? R.x, R.x, 5, dt); this._cz = THREE.MathUtils.damp(this._cz ?? R.z, R.z, 5, dt);
    this.cam.position.set(this._cx, uzak, this._cz + uzak * .78); this.cam.lookAt(this._cx, 0, this._cz - 1.2);
    const r = g.renderer; if (++this._sf > 20) { this._sf = 0; r.shadowMap.needsUpdate = true; }
    suZaman.value = performance.now() / 1000; if (g.son) g.son.ciz(this.sc, this.cam); else r.render(this.sc, this.cam);
  }
  carp(P, rr, sadeceSinir) {
    P.x = Math.max(-X + 4.5, Math.min(X - 4.5, P.x)); P.z = Math.max(-Z + 4.3, Math.min(Z - 4.3, P.z)); if (sadeceSinir) return;
    for (const o of this.engel.concat(GOL)) { const dx = P.x - o.x, dz = P.z - o.z, d = Math.hypot(dx, dz), m = o.r + rr; if (d < m && d > 1e-4) { P.x = o.x + dx / d * m; P.z = o.z + dz / d * m; } }
  }
}
