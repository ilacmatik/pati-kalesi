// Dünya: zemin, fare yolları, seviyeyle büyüyen kale (3 kapı + kedi kapısı), bahçe süsleri
import { LIMAN_ONU, GEMI } from './liman.js?v=196';
import * as THREE from 'three';
import { isaret } from './blender3d.js?v=196';
import { PARLAK, cimMat, suMat, kumMat, yolMat, cimTutam } from './grafik.js?v=196';
import { copeAt, merge, P, S, C, B, K, vcMat, treeGeo, bushGeo, rockGeo, yarnGeo, yumakB } from './models.js?v=196';
const BX = B;
import { DIS_YOL, DUSMAN_YOL, YAVRU_YOL, PATIKA, PAZAR_YOL, KALE_ALAN } from './yerlesim.js?v=196';
import { MEYDAN, HARITA, SLOTS, REGIONS, OYUN_YERI, AKV_YERLER, ESER_YERI, GAR_YER, RAY, GAR_YOL } from './data.js?v=196';

// Kale seviyeleri: güney duvarı (tezgah tarafı) sabit, diğer kenarlar genişler
export const LEVELS = [
  { ad: 'Karton Kale', hp: 200, F: KALE_ALAN[0], img: 'img/kale-karton.jpg' },
  { ad: 'Tahta Kale', hp: 520, F: KALE_ALAN[1], img: 'img/kale-tahta.jpg' },
  { ad: 'Taş Kale', hp: 700, F: KALE_ALAN[2], img: 'img/kale-tas.jpg' },
  // kale 4+: kuzey ve doğu genişler (güneyde göl ve üretim, batıda kışla/revir olduğu için o taraflar sabit)
  { ad: 'Büyük Kale', hp: 900, F: KALE_ALAN[3], img: 'img/kale-buyuk.jpg' },
];
export const GATE_HALF = 1.2;
export const PET_DOOR = { x: -6, half: .6 };
export const SOUTH_GATE = .5;
// Fare yolları yerlesim.js'te: bina taşıma kuralları da aynı yolları kullanır
const FAR = DUSMAN_YOL;
export const KITTEN_PATH = YAVRU_YOL;

export function gatesFor(level) {
  const { x0, x1, z0 } = LEVELS[level].F, gz = Math.round((z0 + 7) / 2);
  return [
    { side: 'n', cx: 2, cz: z0, nx: 0, nz: -1, tx: 1, tz: 0, rot: 0 },
    { side: 'e', cx: x1, cz: gz, nx: 1, nz: 0, tx: 0, tz: 1, rot: -Math.PI / 2 },
    { side: 'w', cx: x0, cz: gz, nx: -1, nz: 0, tx: 0, tz: -1, rot: Math.PI / 2 },
    // güney: yalnız kedilerin kapısı (üretim alanına çıkış)
    { side: 's', cx: SOUTH_GATE, cz: 7, nx: 0, nz: 1, tx: -1, tz: 0, rot: Math.PI, cats: true },
  ];
}
export function pathPoints(side, level) {
  const g = gatesFor(level).find((q) => q.side === side);
  const F = LEVELS[level].F, out = (x, z) => !(x > F.x0 - 1.5 && x < F.x1 + 1.5 && z > F.z0 - 1.5 && z < F.z1 + 1.5);
  return [...FAR[side].filter(([x, z]) => out(x, z)), [g.cx + g.nx * 1.5, g.cz + g.nz * 1.5]];
}

function tex(loader, url, rep) {
  const t = loader.load(url); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function edgeAlpha() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 4; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 64, 0);
  g.addColorStop(0, '#000'); g.addColorStop(.3, '#fff'); g.addColorStop(.7, '#fff'); g.addColorStop(1, '#000');
  x.fillStyle = g; x.fillRect(0, 0, 64, 4); return new THREE.CanvasTexture(c);
}
export function ribbon(points, width, mat, y = .015) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  const n = Math.max(20, Math.round(curve.getLength() * 2)), pos = [], uv = [], idx = [];
  let dist = 0, prev = curve.getPoint(0);
  for (let i = 0; i <= n; i++) {
    const p = curve.getPoint(i / n), t = curve.getTangent(i / n); dist += p.distanceTo(prev); prev = p;
    const nx = -t.z, nz = t.x, w = width / 2;
    pos.push(p.x + nx * w, y, p.z + nz * w, p.x - nx * w, y, p.z - nz * w); uv.push(0, dist / width, 1, dist / width);
    if (i < n) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return { mesh: m, curve };
}
// tohumlu rastgele sayı (her açılışta aynı bahçe)
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- taş duvarların çağa göre renkleri (Taş, Büyük, Saray, İmparatorluk, Kristal) ----------
// v143: gri taş bitti: her çağın kendi rengi var (kum taşı + mavi, bal taşı + kırmızı, ak mermer + turkuaz, kızıl tuğla + mor...)
export const PAL = [
  { w: [0xe6d0a4, 0xedd9b0, 0xdcc596], t: 0xb8935c, r: 0x3f74d8, f: 0xf2c14e, d: 0x7a4e2a, b: 0x5a4636 },
  { w: [0xe3b878, 0xecc488, 0xd8aa68], t: 0x9a6236, r: 0xd2412e, f: 0xffd25a, d: 0x6a3f20, b: 0xd9a441 },
  { w: [0xefe9dc, 0xf5f0e4, 0xe6dfd0], t: 0xd9b24a, r: 0x2f8fa0, f: 0x2f8fa0, d: 0x8a5a35, b: 0xd9b24a },
  { w: [0xc0694c, 0xcb7656, 0xb35d42], t: 0xf2c14e, r: 0x6a2c9a, f: 0xf2c14e, d: 0x4a2814, b: 0xf2c14e },
  { w: [0xbfe6ff, 0xcdeeff, 0xb2ddf7], t: 0x7fc8f0, r: 0x6a5acd, f: 0x7fe3ff, d: 0x5a7fa8, b: 0x7fc8f0 },
  { w: [0x2c3264, 0x353c74, 0x272c58], t: 0xf2c14e, r: 0x1b1f45, f: 0xffe27a, d: 0x2a2140, b: 0xf2c14e }, // Yıldız Kalesi
  { w: [0xf7f8fc, 0xffffff, 0xeef0f6], t: 0x8fd0ff, r: 0x3b7fd6, f: 0xffffff, d: 0x9fb4cc, b: 0xf2c14e }, // Gök Sarayı
  { w: [0x2a2226, 0x342a2e, 0x221b1e], t: 0xd94a2a, r: 0x8a1e2a, f: 0xf2a23c, d: 0x1a1214, b: 0xf2c14e }, // Efsane Kale
  { w: [0xe8c45a, 0xf2d06e, 0xd9b24a], t: 0xfff3c2, r: 0xb81e2a, f: 0xffffff, d: 0x8a5a35, b: 0xfff3c2 }, // Ebedi Taht
];
let ERA = 0; // world.setEra ile değişir
// ---------- çit parçaları (1 birim, x ekseni boyunca) ----------
function segGeo(level, v) {
  if (level === 0) {
    const h = .72 + v * .14, tan = [0xc99a63, 0xd2a56e, 0xbf8f58][Math.floor(v * 3) % 3];
    return merge([P(B(.97, h, .6), tan, [0, h / 2, 0]), P(B(.97, .012, .16), 0xe6c690, [0, h + .006, 0]), P(B(.16, h * .98, .612), 0xe6c690, [.2, h / 2, 0]),
      P(B(.22, .14, .62), 0x6d4a2a, [-.22, h * .6, 0]), P(B(.97, .05, .63), 0xa77c48, [0, .025, 0])]);
  }
  if (level === 1) {
    const p = [P(B(1, .1, .07), 0x6b4428, [0, .38, -.13]), P(B(1, .1, .07), 0x6b4428, [0, 1.0, -.13])];
    for (let i = 0; i < 3; i++) {
      const h = 1.25 + ((v * 7 + i * 3.3) % 1) * .2, col = (i + Math.floor(v * 4)) % 2 ? 0x8a5a35 : 0x9b6a40;
      p.push(P(C(.13, .15, h, 7), col, [-.33 + i * .33, h / 2, 0]), P(K(.14, .3, 7), col, [-.33 + i * .33, h + .15, 0]));
    }
    return merge(p);
  }
  const Q = PAL[ERA], g = Q.w[Math.floor(v * 3) % 3], tr = Q.t;
  const p = [P(B(1.0, 1.15, .66), g, [0, .575, 0]), P(B(1.01, .035, .67), tr, [0, .4, 0]), P(B(1.01, .035, .67), tr, [0, .8, 0]),
    P(B(.42, .34, .68), g, [-.25, 1.32, 0]), P(B(.035, .4, .67), tr, [.2, .2, 0]), P(B(.035, .4, .67), tr, [-.15, .6, 0])];
  if (ERA >= 2) p.push(P(B(.44, .05, .7), tr, [-.25, 1.51, 0]));                  // saray ve sonrası: altın/buz taç kenarı
  if (ERA === 4 && v > .6) p.push(P(K(.09, .45, 6), 0x9ff0ff, [.25, 1.35, 0]));  // kristal sivri
  return merge(p);
}
function cornerGeo(level) {
  if (level === 0) return merge([P(B(1.1, .9, 1.1), 0xc39159, [0, .45, 0]), P(B(.9, .7, .9), 0xd2a56e, [0, 1.25, 0], [0, .3, 0]), P(B(.2, .7, .92), 0xe6c690, [0, 1.25, 0], [0, .3, 0]),
    P(C(.025, .025, 1.1, 5), 0x7a4e2a, [0, 2.15, 0]), P(B(.45, .28, .02), 0x2b4fa8, [.23, 2.5, 0]), P(S(.05, 6, 4), 0xf2c14e, [0, 2.72, 0])]);
  if (level === 1) return merge([P(C(.3, .34, 1.9, 8), 0x7d5030, [0, .95, 0]), P(K(.36, .5, 8), 0x7d5030, [0, 2.15, 0]),
    P(C(.025, .025, .9, 5), 0x5a3a20, [0, 2.6, 0]), P(B(.45, .28, .02), 0x2b4fa8, [.23, 2.9, 0])]);
  const Q = PAL[ERA], hh = ERA >= 2 ? 2.6 : 2.0;
  const p = [P(C(.75, .8, hh, 14), Q.w[0], [0, hh / 2, 0]), P(C(.85, .85, .25, 14), Q.t, [0, hh + .1, 0]), P(K(.95, 1.0 + ERA * .15, 14), Q.r, [0, hh + .75 + ERA * .07, 0]),
    P(C(.025, .025, .8, 5), 0x5a3a20, [0, hh + 1.5 + ERA * .15, 0]), P(B(.45, .28, .02), Q.f, [.23, hh + 1.75 + ERA * .15, 0])];
  if (ERA >= 2) p.push(P(S(.12, 8, 6), Q.t, [0, hh + 1.3 + ERA * .15, 0]));
  return merge(p);
}
function pillarGeo(level) {
  if (level === 0) return merge([P(B(.62, 1.4, .7), 0xc39159, [0, .7, 0]), P(B(.64, .14, .72), 0xe6c690, [0, 1.1, 0])]);
  if (level === 1) return merge([P(C(.24, .27, 1.9, 8), 0x7d5030, [0, .95, 0]), P(K(.28, .4, 8), 0x7d5030, [0, 2.1, 0])]);
  const Q = PAL[ERA];
  return merge([P(B(.8, 2.1, .85), Q.w[0], [0, 1.05, 0]), P(B(.9, .3, .95), Q.t, [0, 2.2, 0]), P(B(.3, .3, .95), Q.w[1], [0, 2.5, 0]), ...(ERA >= 2 ? [P(S(.13, 8, 6), Q.t, [0, 2.75, 0])] : [])]);
}
function leafGeo(level, dir) {
  const o = .575 * dir;
  if (level === 0) return merge([P(B(1.15, .9, .08), 0xd2a56e, [o, .45, 0]), P(B(1.1, .08, .09), 0xe6c690, [o, .45, 0], [0, 0, .65]), P(B(1.1, .08, .09), 0xe6c690, [o, .45, 0], [0, 0, -.65])]);
  if (level === 1) {
    const p = [P(B(1.15, .1, .11), 0x5f3c22, [o, .45, -.05]), P(B(1.15, .1, .11), 0x5f3c22, [o, 1.05, -.05]), P(B(1.2, .1, .11), 0x5f3c22, [o, .75, -.05], [0, 0, .7 * dir])];
    for (let i = 0; i < 4; i++) p.push(P(B(.27, 1.3, .08), i % 2 ? 0x9b6a40 : 0x8a5a35, [o + (-.43 + i * .287) * dir, .65, 0]));
    return merge(p);
  }
  const Q = PAL[ERA];
  return merge([P(B(1.15, 1.6, .12), Q.d, [o, .8, 0]), P(B(1.16, .08, .14), Q.b, [o, .4, 0]), P(B(1.16, .08, .14), Q.b, [o, 1.2, 0]), P(S(.06, 6, 4), 0xc9a24a, [o - .4 * dir, .8, .07])]);
}
function petDoorGeo() {
  return merge([P(B(.18, 1.0, .7), 0xa77c48, [-.68, .5, 0]), P(B(.18, 1.0, .7), 0xa77c48, [.68, .5, 0]), P(B(1.55, .2, .72), 0xc39159, [0, 1.05, 0]),
    P(B(.5, .34, .04), 0xfbe6c8, [0, 1.05, .38]), P(S(.06, 8, 6), 0xf08a2c, [0, 1.02, .4]), P(S(.03, 6, 4), 0xf08a2c, [-.07, 1.1, .4]), P(S(.03, 6, 4), 0xf08a2c, [.07, 1.1, .4])]);
}

export class World {
  constructor(scene) {
    this.scene = scene;
    const L = new THREE.TextureLoader();
    const grass = tex(L, 'img/cim.jpg', 72);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), PARLAK ? cimMat(grass, 0xffffff) : new THREE.MeshLambertMaterial({ map: grass, color: 0xe4f2cf }));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -12); ground.receiveShadow = true; scene.add(ground); this.ground = ground;
    this.yardTex = tex(L, 'img/cim.jpg', 4);
    this.yard = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), PARLAK ? cimMat(this.yardTex, 0xffffff, 1) : new THREE.MeshLambertMaterial({ map: this.yardTex, color: 0xbff59a }));
    this.yard.rotation.x = -Math.PI / 2; this.yard.position.y = .008; this.yard.receiveShadow = true; scene.add(this.yard);
    const dirt = tex(L, 'img/toprak.jpg', 1);
    this.pathMat = new (PARLAK ? yolMat : THREE.MeshLambertMaterial)({ map: dirt, alphaMap: edgeAlpha(), transparent: true, depthWrite: false, color: PARLAK ? 0xffffff : 0xf2dcc0, polygonOffset: true, polygonOffsetFactor: -1 });
    this.anaYol = [ribbon(KITTEN_PATH, 1.5, this.pathMat, .014).mesh]; scene.add(this.anaYol[0]);
    this.pathMeshes = {}; this.curves = {}; this.active = new Set();
    this.colliders = [];
    this.buildProps();
    this.buildRegions();
    this.buildAmbience();
    this.fence = null; this.level = 0; this.anims = [];
    this.buildFence(0, false);
  }

  // Bir fare yolunu görünür yap (veya seviye değişince yeniden çiz)
  setPath(side, show = true) {
    if (this.pathMeshes[side]) { this.scene.remove(this.pathMeshes[side]); this.pathMeshes[side].geometry.dispose(); }
    const ic = pathPoints(side, this.level), r = ribbon([...[...DIS_YOL[side]].reverse().slice(0, -1), ...ic], 2.6, this.pathMat);
    this.curves[side] = ribbon(ic, 2.6, this.pathMat).curve; this.pathMeshes[side] = r.mesh; // görüntü kenardan başlar, düşmanın yürüdüğü bölüm aynı
    r.mesh.visible = !this.agVar; if (show) { this.active.add(side); this.scene.add(r.mesh); }
  }
  pathPts(side) {
    if (!this.curves[side]) this.setPath(side, false);
    const c = this.curves[side], L = c.getLength(), out = [];
    for (let d = 0; d <= L; d += .9) out.push(c.getPointAt(Math.min(1, d / L)));
    return out;
  }

  buildProps() {
    const s = this.scene, mat = vcMat(), R = rng(7);
    const keep = [];
    for (const side of ['n', 'e', 'w']) { const c = new THREE.CatmullRomCurve3(pathPoints(side, 2).map(([x, z]) => new THREE.Vector3(x, 0, z))); for (let i = 0; i <= 80; i++) keep.push([c.getPoint(i / 80), 2.4]); }
    const kc = new THREE.CatmullRomCurve3(KITTEN_PATH.map(([x, z]) => new THREE.Vector3(x, 0, z))); for (let i = 0; i <= 30; i++) keep.push([kc.getPoint(i / 30), 1.6]);
    // kalenin arkası: gölet ve tepe (fareler buradan gelemez)
    this.buildPond(4, 21);
    keep.push([new THREE.Vector3(4, 0, 21), 6.2], [new THREE.Vector3(14, 0, 22), 5.5]);
    // üretim binalarının yerleri ve pazar yolu boş kalsın
    for (const [t, list] of Object.entries(SLOTS)) for (const [x, z] of list) if (!(x > -15 && x < 18.5 && z > -18.5 && z < 7.5)) keep.push([new THREE.Vector3(x, 0, z), t === 'oduncu' ? 3.2 : 3.6]);
    for (let x = 4; x <= 34; x += 2) keep.push([new THREE.Vector3(x, 0, 28.8 + (x - 4) * .05), 1.6]);
    keep.push([new THREE.Vector3(SOUTH_GATE, 0, 9), 2.2], [new THREE.Vector3(OYUN_YERI[0], 0, OYUN_YERI[1]), 3.1], ...AKV_YERLER.map((q) => [new THREE.Vector3(q[0], 0, q[1]), 3]));
    for (const [id, [x, z]] of Object.entries(ESER_YERI)) keep.push([new THREE.Vector3(x, 0, z), id === 'ambar' ? 4.6 : 3.4]);
    for (const P of Object.values(DIS_YOL)) { const c = new THREE.CatmullRomCurve3(P.map(([x, z]) => new THREE.Vector3(x, 0, z))); for (let i = 0; i <= 60; i++) keep.push([c.getPoint(i / 60), 2.4]); }
    for (const [Y, g] of [[PATIKA, 2.2], [PAZAR_YOL, 2.4]]) for (let i = 1; i < Y.length; i++) for (let k = 0; k <= 1; k += .25) keep.push([new THREE.Vector3(Y[i - 1][0] + (Y[i][0] - Y[i - 1][0]) * k, 0, Y[i - 1][1] + (Y[i][1] - Y[i - 1][1]) * k), g]);
    keep.push([new THREE.Vector3(3, 0, 11), 4]);
    // tren hattı, gar ve at arabası yolu boş kalır
    const garBos = [...[RAY, GAR_YOL].flatMap((Y) => Y.flatMap((q, i) => (i ? Array.from({ length: 14 }, (_, k) => [Y[i - 1][0] + (q[0] - Y[i - 1][0]) * k / 14, Y[i - 1][1] + (q[1] - Y[i - 1][1]) * k / 14, 2.3]) : []))), ...[-6, -2, 2, 6].map((d) => [GAR_YER[0] + 1, GAR_YER[1] + d, 5.4])]; for (const [x, z, r] of garBos) keep.push([new THREE.Vector3(x, 0, z), r]);
    this.buildRoad();
    const placed = [];
    const ok = (x, z, r) => {
      if (x > -16.5 && x < 20 && z > -20 && z < 9.5) return false;
      for (const [p, cl] of keep) if (Math.hypot(p.x - x, p.z - z) < cl + r) return false;
      for (const [px, pz, pr] of placed) if (Math.hypot(px - x, pz - z) < pr + r + .4) return false;
      return true;
    };
    const put = (geo, r, n, sc0, scv) => {
      let tries = 0;
      while (n > 0 && tries++ < 3000) {
        const x = -34 + R() * 64, z = -44 + R() * 71, sc = sc0 + R() * scv;
        if (!ok(x, z, r * sc)) continue;
        const m = new THREE.Mesh(geo(Math.floor(R() * 99)), mat); m.position.set(x, 0, z); m.rotation.y = R() * 6; m.scale.setScalar(sc); m.castShadow = m.receiveShadow = true; s.add(m);
        if (geo === treeGeo) (this.trees ??= []).push(m);
        if (geo === rockGeo) (this.rocks ??= []).push(m);
        if (geo === bushGeo) (this._calilar ??= []).push(m);
        m.userData.r = r * sc; m.userData.tur = geo === treeGeo ? 'agac' : geo === rockGeo ? 'kaya' : '';
        placed.push([x, z, r * sc]); this.colliders.push({ x, z, r: r * sc * .8 }); n--;
      }
    };
    put(treeGeo, .9, 62, .9, .5); put(bushGeo, .5, 40, .9, .3); put(rockGeo, .5, 16, .8, .6);
    const yarn = yarnGeo(.18);
    for (let i = 0; i < 6; i++) { const x = -26 + R() * 52, z = -36 + R() * 50; if (!ok(x, z, .3)) continue; const m = yumakB(new THREE.Mesh(yarn, mat), .18); m.position.set(x, .18, z); m.rotation.set(i, i * 2, 0); m.castShadow = true; s.add(m); }
    // haritanın geri kalanı: daha geniş alana seyrek ağaç, çalı ve kaya (göl, deniz ve bölgeler hariç)
    const disari = (x, z, r) => { const L = this.lakeC || { x: 1, z: 50.5, rx: 12.5, rz: 7.6 }; if (((x - L.x) / (L.rx + 2.5)) ** 2 + ((z - L.z) / (L.rz + 2.5)) ** 2 < 1) return false; if (z > 56) return false; if (x > 32 && z > 32) return false; return ok(x, z, r); };
    const put2 = (geo, r, n, sc0, scv) => { let tries = 0; while (n > 0 && tries++ < 4000) { const x = -46 + R() * 92, z = -54 + R() * 107, sc = sc0 + R() * scv; if (x > -34 && x < 30 && z > -44 && z < 27) continue; if (!disari(x, z, r * sc)) continue;
      const m = new THREE.Mesh(geo(Math.floor(R() * 99)), mat); m.position.set(x, 0, z); m.rotation.y = R() * 6; m.scale.setScalar(sc); m.castShadow = m.receiveShadow = true; s.add(m);
      if (geo === treeGeo) (this.trees ??= []).push(m); if (geo === rockGeo) (this.rocks ??= []).push(m); if (geo === bushGeo) (this._calilar ??= []).push(m); m.userData.r = r * sc; m.userData.tur = geo === treeGeo ? 'agac' : geo === rockGeo ? 'kaya' : ''; placed.push([x, z, r * sc]); this.colliders.push({ x, z, r: r * sc * .8 }); n--; } };
    put2(treeGeo, .9, 70, .9, .6); put2(bushGeo, .5, 45, .9, .4); put2(rockGeo, .5, 30, .7, .8);
    if (PARLAK) { const yol = [...keep, ...this.roadPts.map(([x, z]) => [{ x, z }, 1.3]), ...PATIKA.map(([x, z]) => [{ x, z }, 1.3])], L = this.lakeC || { x: 1, z: 50.5, rx: 12.5, rz: 7.6 };
      s.add(this.cimler = cimTutam((x, z) => !Object.values(MEYDAN).some(([a, b, w = 1.5, d = 1.5]) => Math.abs(x - a) < w + .5 && Math.abs(z - b) < d + .5) && !(x > -14.6 && x < 18.2 && z > -18.2 && z < 7.6 && !(Math.sin(x * 3.1) * Math.sin(z * 2.7) > .8 && x > -13 && x < 16.5 && z > -16.5 && z < 2 && Math.abs(z + 5.2) > 1.5 && Math.abs(x - 1.8) > 3.2)) && z < 54 && !(((x - L.x) / (L.rx + 2)) ** 2 + ((z - L.z) / (L.rz + 2)) ** 2 < 1) && !yol.some(([p, c]) => Math.hypot(p.x - x, p.z - z) < c * .82))); }
    // v175: genişleyen kenarlar: orman öbekleri. Uzakta oldukları için bölge bölge tek parça çizilir
    { const H = {}, dy = [...Object.values(DIS_YOL).flat(), ...PAZAR_YOL], N = Object.values(REGIONS).map((r) => r.box); let n = 0, t = 0; const ob = []; for (let i = 0; i < 46; i++) ob.push([-73 + R() * 146, -98 + R() * 151]);
      while (n < 330 && t++ < 9000) { const [ox, oz] = ob[Math.floor(R() * 46)], x = ox + (R() + R() - 1) * 11, z = oz + (R() + R() - 1) * 11; if ((x > -46 && x < 46 && z > -54) || Math.abs(x) > 77 || z > 54 || z < -100) continue;
        if (N.some((b) => x > b[0] - 1 && x < b[2] + 1 && z > b[1] - 1 && z < b[3] + 1) || dy.some((q) => Math.hypot(q[0] - x, q[1] - z) < 5.4) || garBos.some((q) => Math.hypot(q[0] - x, q[1] - z) < q[2] + 1.2) || placed.some(([a, b, c]) => Math.abs(a - x) < 3 && Math.hypot(a - x, b - z) < c + 1)) continue;
        const k = R(), geo = k < .66 ? treeGeo : k < .88 ? bushGeo : rockGeo, r = (k < .66 ? .9 : .5), sc = .9 + R() * .7, g = geo(Math.floor(R() * 99)); g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), R() * 6), new THREE.Vector3(sc, sc, sc)));
        (this._orman ??= []).push({ tur: geo === treeGeo ? 'agac' : geo === bushGeo ? 'cali' : 'kaya', x, z, s: sc, a: k * 9 }); (H[Math.floor(x / 24) + ',' + Math.floor(z / 24)] ??= []).push(g); placed.push([x, z, r * sc]); this.colliders.push({ x, z, r: r * sc * .8 }); n++; }
      for (const L of Object.values(H)) { const g = new THREE.BufferGeometry(); for (const ad of ['position', 'normal', 'color']) { const A = L.map((q) => (q.index ? q.toNonIndexed() : q).attributes[ad].array), d = new Float32Array(A.reduce((a, q) => a + q.length, 0)); let o = 0; for (const q of A) { d.set(q, o); o += q.length; } g.setAttribute(ad, new THREE.BufferAttribute(d, 3)); } const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; s.add(m); (this._ormanM ??= []).push(m); } }
    this.buildSinir();
    // çalılar sabit: 16 birimlik bölgeler hâlinde birleşir, ekranda görünmeyen bölge çizilmez; ağaçlar rüzgârda sallandığı için ayrı kalır
    if (this._calilar?.length) { const H = {}; for (const m of this._calilar) { m.updateMatrix(); const g = m.geometry.clone(); g.applyMatrix4(m.matrix); s.remove(m); m.geometry.dispose(); (H[Math.floor(m.position.x / 16) + ',' + Math.floor(m.position.z / 16)] ??= []).push(g); } const birlestir = (L) => { const A = L.map((g) => (g.index ? g.toNonIndexed() : g)); const n = A.reduce((t, g) => t + g.attributes.position.count, 0), out = new THREE.BufferGeometry();
      for (const ad of ['position', 'normal', 'color']) { if (!A.every((g) => g.attributes[ad])) continue; const arr = new Float32Array(n * 3); let o = 0; for (const g of A) { arr.set(g.attributes[ad].array, o); o += g.attributes[ad].count * 3; } out.setAttribute(ad, new THREE.BufferAttribute(arr, 3)); }
      return out; };
      for (const gs of Object.values(H)) { const bg = birlestir(gs), tek = new THREE.Mesh(bg, mat); tek.receiveShadow = true; s.add(tek); (this._calM ??= []).push(tek); let o = 0; for (const g of gs) { const n = (g.index ? g.index.count : g.attributes.position.count); g.computeBoundingSphere(); const c = g.boundingSphere.center; (this._calP ??= []).push({ g: bg, o, n, x: c.x, z: c.z }); o += n; } } this._calilar = null; }
  }

  // bir binanın çevresindeki ağaç ve kayaları kaldırır (bina görünsün, yol tıkanmasın)
  acikla(x, z, r) {
    for (const m of [...(this.trees || []), ...(this.rocks || [])]) {
      if (!m.visible || Math.hypot(m.position.x - x, m.position.z - z) > r + (m.userData.r || 0)) continue;
      m.visible = false; m.userData.gizli = 1; const i = this.colliders.findIndex((c) => c.x === m.position.x && c.z === m.position.z); if (i >= 0) m.userData.carp = this.colliders.splice(i, 1)[0];
    }
  }

  // yola denk gelen çim tutamlarını kısar
  cimYol(N) { if (!this.cimler) return; const S = new Set(); for (const [x, z] of N) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) S.add(Math.round((x + a * .5) * 2) + ',' + Math.round((z + b * .5) * 2)); for (const m of this.cimler.children) { const p = m.instanceMatrix.array; let d = 0; for (let i = 0; i < m.count; i++) { const o = i * 16; if (!S.has(Math.round(p[o + 12] * 2) + ',' + Math.round(p[o + 14] * 2))) continue; p[o] = p[o + 5] = p[o + 10] = 0; p[o + 1] = p[o + 2] = p[o + 4] = p[o + 6] = p[o + 8] = p[o + 9] = 0; d = 1; } if (d) m.instanceMatrix.needsUpdate = true; } }
  // birleşik çizilen çalılardan yola denk geleni gizler
  calGizle(x, z, r) { for (const c of this._calP || []) { if (c.yok || Math.hypot(c.x - x, c.z - z) > r + .5) continue; c.yok = 1; if (c.im) { c.im.setMatrixAt(c.i, new THREE.Matrix4().makeScale(0, 0, 0)); c.im.instanceMatrix.needsUpdate = true; } const a = c.g.attributes.position; for (let i = c.o; i < c.o + c.n; i++) a.setXYZ(i, c.x, -3, c.z); a.needsUpdate = true; const k = this.colliders.findIndex((q) => Math.hypot(q.x - c.x, q.z - c.z) < .35 && q.r < 1.2); if (k >= 0) this.colliders.splice(k, 1); } }

  // harita sınırı: tahta çit yerine keşfedilmemiş topraklar (yumuşak sis)
  buildSinir() {
    const W = 300, N = 512, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), k = N / W, px = (v) => (v + W / 2) * k;
    x.fillStyle = 'rgba(232,240,228,.97)'; x.fillRect(0, 0, N, N);
    x.globalCompositeOperation = 'destination-out';
    const ic = { x0: -HARITA.x - 1, x1: HARITA.x + 1, z0: HARITA.z0 - 15, z1: 120 }, adim = 16, gen = 11;
    for (let i = 0; i < adim; i++) { const d = gen * (1 - i / adim); x.fillStyle = `rgba(0,0,0,${1 / adim * 1.6})`; x.beginPath(); x.roundRect(px(ic.x0 + d), px(ic.z0 + d), (ic.x1 - ic.x0 - 2 * d) * k, (ic.z1 - ic.z0 - 2 * d) * k, 40 * k); x.fill(); }
    x.fillStyle = '#000'; x.beginPath(); x.roundRect(px(ic.x0 + gen), px(ic.z0 + gen), (ic.x1 - ic.x0 - 2 * gen) * k, (ic.z1 - ic.z0 - 2 * gen) * k, 30 * k); x.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W, W), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = 6; m.renderOrder = 3; this.scene.add(m); this.sinir = m;
  }

  // pazar arabasının yolu (doğuya, şehre)
  buildRoad() {
    const pts = PAZAR_YOL;
    this.roadPts = pts;
    this.anaYol.push(ribbon(pts, 1.6, this.pathMat, .013).mesh);
    // kapıdan üretim alanına giden patika
    this.anaYol.push(ribbon(PATIKA, 1.3, this.pathMat, .012).mesh); for (const m of this.anaYol.slice(1)) this.scene.add(m); // yol ağı kurulunca gizlenir, hepsini tek dokuyla o çizer
  }

  // v102: dalgalı su dokusu (ince dalga çizgileri ve parıltılar), UV kaydırılarak akar
  suDoku() {
    if (this._suDoku) return this._suDoku;
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 46; i++) { const px = Math.random() * 256, py = Math.random() * 256, w = 14 + Math.random() * 30; x.strokeStyle = `rgba(160,210,235,${.35 + Math.random() * .3})`; x.lineWidth = 2; x.beginPath(); x.moveTo(px - w / 2, py); x.quadraticCurveTo(px, py - 5, px + w / 2, py); x.stroke(); }
    for (let i = 0; i < 26; i++) { const px = Math.random() * 256, py = Math.random() * 256; x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.ellipse(px, py, 3 + Math.random() * 4, 1.2, 0, 0, 6.28); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; this._suDoku = t; return t;
  }
  // v112: Pati Kalesi 2'nin boyalı su dokuları (gölet ve deniz)
  suResim(ad, rx, ry, ayna) { const t = new THREE.TextureLoader().load('img/su/' + ad + '?v=112'); t.wrapS = THREE.RepeatWrapping; t.wrapT = ayna ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
  buildPond(cx, cz) {
    const s = this.scene, g = new THREE.Group(); g.position.set(cx, 0, cz); s.add(g);
    const shore = new THREE.Mesh(new THREE.CircleGeometry(4.6, 40), PARLAK ? kumMat({ c: [cx, cz], r: [5.4, 4] }, .55) : new THREE.MeshLambertMaterial({ color: 0xd9c79a })); shore.rotation.x = -Math.PI / 2; shore.position.y = .012; shore.scale.set(1.35, 1, 1); if (PARLAK) shore.scale.multiplyScalar(1.12); shore.receiveShadow = true; g.add(shore);
    // derinlik: ortası koyu mavi, kenarı turkuaz; üstünde akan dalga dokusu
    const wg = new THREE.CircleGeometry(4, 48, 0, Math.PI * 2), pa = wg.attributes.position, cols = [], cA = new THREE.Color(0x6a9ec0), cB = new THREE.Color(0xffffff), tc = new THREE.Color();
    for (let i = 0; i < pa.count; i++) { const d = Math.hypot(pa.getX(i), pa.getY(i)) / 4; tc.copy(cA).lerp(cB, Math.pow(d, 1.6)); cols.push(tc.r, tc.g, tc.b); }
    wg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    const sd = this.suResim('golet.jpg', 1.4, 1.1); this.suDokuG = sd;
    const water = new THREE.Mesh(wg, PARLAK ? suMat({ c: [cx, cz], r: [5.4, 4] }) : new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, map: sd }));
    // kıyı köpüğü halkası ve kenar taşları
    const kp = new THREE.Mesh(new THREE.RingGeometry(3.82, 4.05, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .45, depthWrite: false })); kp.rotation.x = -Math.PI / 2; kp.position.y = .036; kp.scale.set(1.35, 1, 1); if (!PARLAK) { g.add(kp); this.golKopuk = kp; }
    { const tp = []; for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2 + Math.sin(i) * .1; if (a > 2.3 && a < 4.9 && i % 2) continue; tp.push(P(new THREE.DodecahedronGeometry(.16 + (i % 3) * .06, 0), [0xb8b2a6, 0xa49e92, 0xc8c2b6][i % 3], [Math.cos(a) * 4.15 * 1.35, .06, Math.sin(a) * 4.15], [i, i * 2, 0], [1.3, .6, 1])); }
      const tm = new THREE.Mesh(merge(tp), vcMat()); tm.receiveShadow = true; tm.userData.b3 = 'bos'; tm.userData.b3yer = []; g.add(tm); }
    water.rotation.x = -Math.PI / 2; water.position.y = .03; water.scale.set(1.35, 1, 1); water.renderOrder = -2; shore.renderOrder = -3; g.add(water); this.water = water;
    const mat = vcMat(), p = [];
    for (let i = 0; i < 7; i++) { const a = i * 2.3, r = 1.2 + (i % 3) * .9; p.push(P(C(.38, .38, .02, 10, false, 0, Math.PI * 1.8), 0x5c9e3c, [Math.cos(a) * r * 1.3, .05, Math.sin(a) * r], [0, a, 0])); if (i % 2) p.push(P(S(.08, 6, 4), 0xff9ec4, [Math.cos(a) * r * 1.3, .1, Math.sin(a) * r])); }
    for (let i = 0; i < 16; i++) { const a = 2.4 + i * .16, r = 4.3; p.push(P(K(.05, .9 + (i % 3) * .25, 4), 0x6f9a3c, [Math.cos(a) * r * 1.3, .45, Math.sin(a) * r])); if (i % 3 === 0) p.push(P(C(.06, .06, .3, 6), 0x7a4e2a, [Math.cos(a) * r * 1.3, 1.05, Math.sin(a) * r])); }
    // küçük iskele
    const deco = new THREE.Mesh(merge(p), mat); deco.castShadow = true; deco.userData.b3 = 'goletsus'; g.add(deco);
    // tepe ve kayalar
    const hill = new THREE.Mesh(merge([P(S(4.5, 20, 12), 0x79b64c, [0, -2.2, 0], [0, 0, 0], [1.25, .85, 1]), P(S(2.6, 16, 10), 0x86c257, [1.5, -.4, 1.2], [0, 0, 0], [1, .9, 1])]), mat);
    hill.position.set(14 - cx, 0, 22 - cz); hill.receiveShadow = true; hill.castShadow = true; hill.userData.b3 = 'tepe'; g.add(hill);
    for (const [x, z, sc] of [[9, 19.5, 1.3], [11, 18, .9], [17.8, 18.6, 1.6], [16, 25.5, 1.1], [12.5, 26, 1.4]]) { const r = new THREE.Mesh(rockGeo(x), mat); r.position.set(x - cx, 0, z - cz); r.scale.setScalar(sc); r.castShadow = true; r.userData.b3 = 'kaya' + (Math.round(x) % 3); g.add(r); }
    this.colliders.push({ x: cx, z: cz, r: 4.6 }, { x: cx - 2.6, z: cz, r: 3.4 }, { x: cx + 2.6, z: cz, r: 3.4 }, { x: 14, z: 22, r: 5 });
  }

  // ---------- kale çiti ----------
  get F() { return LEVELS[this.level].F; }
  fencePlan(level) {
    const out = [], { x0, x1, z0, z1 } = LEVELS[level].F, G = gatesFor(level);
    const gate = (side) => G.find((g) => g.side === side);
    const edge = (ax, az, bx, bz, gaps) => {
      const len = Math.hypot(bx - ax, bz - az), n = Math.round(len), dx = (bx - ax) / len, dz = (bz - az) / len;
      for (let i = 0; i < n; i++) {
        const t = (i + .5) * len / n, x = ax + dx * t, z = az + dz * t;
        if (gaps.some(([c, h]) => Math.abs((dx ? x : z) - c) < h)) continue;
        out.push({ x, z, rot: Math.atan2(-dz, dx) });
      }
    };
    edge(x0 + .6, z0, x1 - .6, z0, [[gate('n').cx, GATE_HALF + .45]]);
    edge(x0 + .6, z1, x1 - .6, z1, [[PET_DOOR.x, PET_DOOR.half + .3], [SOUTH_GATE, GATE_HALF + .45]]);
    edge(x0, z0 + .6, x0, z1 - .6, [[gate('w').cz, GATE_HALF + .45]]);
    edge(x1, z0 + .6, x1, z1 - .6, [[gate('e').cz, GATE_HALF + .45]]);
    return out;
  }
  setEra(e) { ERA = Math.max(0, Math.min(PAL.length - 1, e)); this.era = ERA; }
  buildFence(level, animate) {
    const old = this.fence;
    this.level = level;
    const { x0, x1, z0, z1 } = this.F;
    this.yard.scale.set(x1 - x0, z1 - z0, 1); this.yard.position.set((x0 + x1) / 2, .008, (z0 + z1) / 2);
    this.yardTex.repeat.set((x1 - x0) / 4, (z1 - z0) / 4);
    const g = new THREE.Group(), mat = vcMat(), plan = this.fencePlan(level), b3 = (m, ad) => { m.userData.b3c = PAL[ERA]; isaret(m, ad); }, ek = ['a', 'b'][level] ?? '';
    const geos = [segGeo(level, .1), segGeo(level, .45), segGeo(level, .8)];
    const pieces = [];
    plan.forEach((p, i) => { const m = new THREE.Mesh(geos[(i * 7) % 3], mat); m.position.set(p.x, 0, p.z); m.rotation.y = p.rot + ((i % 2) ? Math.PI : 0); m.castShadow = m.receiveShadow = true; g.add(m); pieces.push(m); b3(m, 'sur' + (ek || (i * 7) % 3)); });
    const cg = cornerGeo(level);
    for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) { const m = new THREE.Mesh(cg, mat); m.position.set(x, 0, z); m.rotation.y = Math.atan2(x, z) + Math.PI; m.castShadow = m.receiveShadow = true; g.add(m); pieces.push(m); b3(m, 'kose' + (ek || (ERA < 2 ? 0 : 1))); }
    const pd = new THREE.Mesh(petDoorGeo(), mat); pd.position.set(PET_DOOR.x, 0, z1); pd.castShadow = true; g.add(pd); pieces.push(pd); b3(pd, 'evkapi');
    // kapılar
    this.gates = gatesFor(level);
    const pg = pillarGeo(level);
    for (const gt of this.gates) {
      const gg = new THREE.Group(); gg.position.set(gt.cx, 0, gt.cz); gg.rotation.y = gt.rot; g.add(gg);
      gt.leaves = [];
      for (const sx of [-1, 1]) {
        const m = new THREE.Mesh(pg, mat); m.position.set(sx * (GATE_HALF + .15), 0, 0); m.castShadow = true; gg.add(m); pieces.push(m); b3(m, 'direk' + ek);
        const hinge = new THREE.Group(); hinge.position.set(sx * GATE_HALF, 0, 0);
        const leaf = new THREE.Mesh(leafGeo(level, -sx), mat); leaf.castShadow = true; b3(leaf, 'kanat' + ek + (sx < 0 ? 1 : 0)); hinge.add(leaf); gg.add(hinge); pieces.push(hinge); gt.leaves.push(hinge);
      }
      gt.open = 0; gt.shake = 0;
    }
    this.scene.add(g); this.fence = g;
    for (const side of [...this.active]) this.setPath(side, true);
    if (animate) {
      const c = new THREE.Vector3((x0 + x1) / 2, 0, (z0 + z1) / 2);
      pieces.forEach((m) => { const wp = m.getWorldPosition(new THREE.Vector3()), d = wp.distanceTo(c); m.scale.set(1, .001, 1); this.anims.push({ m, t: -(.5 + d * .05), kind: 'up', dust: true }); });
      if (old) { old.children.forEach((m) => { const wp = m.getWorldPosition(new THREE.Vector3()), d = wp.distanceTo(c); this.anims.push({ m, t: -d * .03, kind: 'down' }); }); this.anims.push({ remove: old, t: -2.5 }); }
    } else if (old) { this.scene.remove(old); copeAt(old); }
    return pieces;
  }
  // ---------- uzak bölgeler (sisle kapalı) ----------
  buildRegions() {
    const s = this.scene, mat = vcMat(), R = rng(23);
    const keep = [];
    for (const list of Object.values(SLOTS)) for (const [x, z, , reg] of list) if (reg || x < -20) keep.push([x, z, 3.8]);
    for (const r of Object.values(REGIONS)) keep.push([r.sign[0], r.sign[1], 2]);
    const free = (x, z, rr) => keep.every(([a, b, c]) => Math.hypot(a - x, b - z) > c + rr);
    this.trees ??= []; this.rocks ??= [];
    // Çam Ormanı
    const O = REGIONS.orman.box;
    const pine = (seed) => { const h = 1 + (seed % 3) * .25, p = [P(C(.12, .16, .7 * h, 6), 0x7a4e2a, [0, .35 * h, 0])]; for (let i = 0; i < 3; i++) p.push(P(K(.95 - i * .22, 1.1 * h, 8), [0x2f7a3a, 0x3a8a44, 0x469a4e][i], [0, .9 * h + i * .62 * h, 0])); return merge(p); };
    const pg = [pine(0), pine(1), pine(2)];
    let n = 0, tries = 0;
    while (n < 100 && tries++ < 4000) {
      const x = O[0] + R() * (O[2] + 9 - O[0]), z = O[1] + R() * (O[3] - O[1]);
      if (!free(x, z, 1) || this.colliders.some((c) => !c.box && Math.hypot(c.x - x, c.z - z) < c.r + 1)) continue;
      const m = new THREE.Mesh(pg[n % 3], mat), sc = .85 + R() * .5; m.position.set(x, 0, z); m.scale.setScalar(sc); m.rotation.y = R() * 6; m.castShadow = m.receiveShadow = true; s.add(m);
      m.userData.r = .6 * sc; m.userData.tur = 'cam'; this.trees.push(m); this.colliders.push({ x, z, r: .55 * sc }); n++;
    }
    // Büyük Göl
    const G = REGIONS.gol.box, lx = (G[0] + G[2]) / 2, lz = 50.5;
    const shore = new THREE.Mesh(new THREE.CircleGeometry(1, 48), PARLAK ? kumMat({ c: [lx, lz], r: [11.5, 6.6] }, 1.15) : new THREE.MeshLambertMaterial({ color: 0xd9c79a })); shore.rotation.x = -Math.PI / 2; shore.position.set(lx, .012, lz); shore.scale.set(12.5, 7.6, 1); if (PARLAK) shore.scale.set(14, 9, 1); shore.receiveShadow = true; s.add(shore);
    const lg = new THREE.CircleGeometry(1, 64), lpa = lg.attributes.position, lcol = [], lA = new THREE.Color(0x5d93b8), lB = new THREE.Color(0xffffff), ltc = new THREE.Color();
    for (let i = 0; i < lpa.count; i++) { const d = Math.hypot(lpa.getX(i), lpa.getY(i)); ltc.copy(lA).lerp(lB, Math.pow(d, 1.5)); lcol.push(ltc.r, ltc.g, ltc.b); }
    lg.setAttribute('color', new THREE.Float32BufferAttribute(lcol, 3)); this.suDokuL = this.suResim('golet.jpg', 3.2, 1.9);
    const lake = new THREE.Mesh(lg, PARLAK ? suMat({ c: [lx, lz], r: [11.5, 6.6] }) : new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, map: this.suDokuL }));
    lake.rotation.x = -Math.PI / 2; lake.position.set(lx, .03, lz); lake.scale.set(11.5, 6.6, 1); lake.renderOrder = -2; shore.renderOrder = -3; s.add(lake); this.lake = lake;
    const lp = [];
    for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; if (Math.abs(a - Math.PI * 1.5) < .5) continue; lp.push(P(K(.06, .9 + (i % 3) * .3, 4), 0x6f9a3c, [lx + Math.cos(a) * 12, .45, lz + Math.sin(a) * 7.2])); }
    for (let i = 0; i < 10; i++) { const a = i * 2.1; lp.push(P(C(.5, .5, .02, 10, false, 0, Math.PI * 1.8), 0x5c9e3c, [lx + Math.cos(a) * (3 + i % 4 * 1.6), .05, lz + Math.sin(a) * (2 + i % 3)], [0, a, 0])); }
    const ld = new THREE.Mesh(merge(lp), mat); ld.castShadow = true; s.add(ld); this.golSus = ld;
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; this.colliders.push({ x: lx + Math.cos(a) * 9.2, z: lz + Math.sin(a) * 4.6, r: 2.6 }); }
    this.colliders.push({ x: lx, z: lz, r: 5 });
    this.lakeC = { x: lx, z: lz, rx: 12.5, rz: 7.6 };
    // Açık deniz: haritanın güneyi (ekranın sol altı) — Liman burada
    const KK = PARLAK ? -3.6 : -2.2, kum = new THREE.Shape(), deniz = new THREE.Shape(), X0 = -130, X1 = 130, ZE = 150;
    const kiyi = (x, o) => 60.6 + o + Math.sin(x * .23) * .7 + Math.sin(x * .07 + 1) * 1.1;
    kum.moveTo(X0, kiyi(X0, KK)); for (let x = X0; x <= X1; x += 2) kum.lineTo(x, kiyi(x, KK)); kum.lineTo(X1, ZE); kum.lineTo(X0, ZE);
    const KD = PARLAK ? -.8 : 0; deniz.moveTo(X0, kiyi(X0, KD)); for (let x = X0; x <= X1; x += 2) deniz.lineTo(x, kiyi(x, KD)); deniz.lineTo(X1, ZE); deniz.lineTo(X0, ZE);
    const yatir = (g) => { g.rotateX(Math.PI / 2); return g; };
    const kumM = new THREE.Mesh(yatir(new THREE.ShapeGeometry(kum)), PARLAK ? kumMat({ deniz: 1 }, 2.4) : new THREE.MeshLambertMaterial({ color: 0xe3cf98, side: THREE.DoubleSide })); kumM.position.y = .014; kumM.receiveShadow = true; kumM.renderOrder = -3; s.add(kumM);
    // deniz: kıyıda açık turkuaz, açıkta koyu lacivert; akan dalga dokusu
    const dg = yatir(new THREE.ShapeGeometry(deniz)), dp = dg.attributes.position, dc = [], sA = new THREE.Color(0xc8f4ff), sB = new THREE.Color(0xe6f0f8), sc = new THREE.Color(), uv = [];
    for (let i = 0; i < dp.count; i++) { const x = dp.getX(i), z = dp.getZ(i), d = Math.min(1, Math.max(0, (z - kiyi(x, 0)) / 14)); sc.copy(sA).lerp(sB, Math.pow(d, .7)); dc.push(sc.r * 1.15, sc.g * 1.12, sc.b); uv.push(x / 22, z / 11); }
    dg.setAttribute('color', new THREE.Float32BufferAttribute(dc, 3)); dg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const dd = this.suResim('deniz.jpg', 1, 1, true); this.suDokuD = dd;
    const denizM = new THREE.Mesh(dg, PARLAK ? suMat({ deniz: 1, ada: [[-28, 73, 4], [-2, 79, 4], [24, 85, 4.8], [8, 67.6, 2.9], [43, 77, 13.7]] }) : new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, map: dd, side: THREE.DoubleSide }));
    denizM.position.y = .035; denizM.renderOrder = -2; s.add(denizM); this.sea = denizM;
    // açığa doğru koyulaşan derinlik örtüsü
    if (!PARLAK) { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(10,40,90,0)'); gr.addColorStop(.25, 'rgba(10,40,90,.35)'); gr.addColorStop(1, 'rgba(8,30,70,.65)'); x.fillStyle = gr; x.fillRect(0, 0, 4, 256);
      const dm = new THREE.Mesh(new THREE.PlaneGeometry(270, 90), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); dm.rotation.x = -Math.PI / 2; dm.position.set(0, .04, 60.6 + 45 + 1); s.add(dm); }
    // kıyı köpüğü ve açıkta koyu su bantları
    const kp = [];
    for (let x = X0; x < X1; x += 1.6) kp.push(P(BX(1.75, .02, .2), 0xffffff, [x + .8, .05, kiyi(x + .8, .35)]));
    const kopuk = new THREE.Mesh(merge(kp), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55, depthWrite: false })); if (!PARLAK) s.add(kopuk); this.kopuk = kopuk;
    const acik = new THREE.Mesh(new THREE.PlaneGeometry(260, 80), new THREE.MeshBasicMaterial({ color: 0x1d6fa3, transparent: true, opacity: .16, depthWrite: false }));
    acik.rotation.x = -Math.PI / 2; acik.position.set(0, .04, 111); if (!PARLAK) s.add(acik);
    // Liman seferi adaları
    this.adalar = { balik: [-28, 73], baharat: [-2, 79], hazine: [24, 85] };
    const ap = [];
    for (const [id, [x, z]] of Object.entries(this.adalar)) {
      const r = id === 'hazine' ? 4.2 : 3.4;
      ap.push(P(C(r, r + .6, .5, 18), 0xe3cf98, [x, .1, z]), P(C(r * .7, r * .8, .35, 16), 0x6fae55, [x, .45, z]));
      for (const [dx, dz, h] of [[-1, -.6, 2.4], [1.1, .4, 2.0], [.2, 1.3, 1.7]]) {
        ap.push(P(C(.09, .13, h, 6), 0x8a5a35, [x + dx, .5 + h / 2, z + dz], [0, 0, .12]));
        for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; ap.push(P(BX(1.1, .06, .32), 0x3a8a44, [x + dx + Math.cos(a) * .5, .5 + h, z + dz + Math.sin(a) * .5], [0, -a, -.35])); }
      }
      if (id === 'balik') ap.push(P(C(.06, .06, 1.2, 6), 0x7a4e2a, [x + 1.8, .9, z - 1.2]), P(BX(.9, .5, .08), 0x3f8fd0, [x + 1.8, 1.4, z - 1.2]));
      if (id === 'baharat') for (let i = 0; i < 3; i++) ap.push(P(C(.35, .45, .6, 10), [0xd9343c, 0xe0731e, 0xc9922a][i], [x - .9 + i * .9, .9, z - 1.6]));
      if (id === 'hazine') ap.push(P(BX(1.1, .6, .7), 0x8a5a35, [x - 1.2, .95, z - 1.5]), P(BX(1.15, .14, .75), 0xf2c14e, [x - 1.2, 1.3, z - 1.5]), P(S(.3, 8, 6), 0xffe066, [x - 1.2, 1.4, z - 1.5]));
    }
    const adaM = new THREE.Mesh(merge(ap), mat); adaM.castShadow = true; s.add(adaM); this.adaM = adaM;
    // sefere çıkan gemi
    const gp = GEMI.sefer();
    this.gemiM = new THREE.Mesh(merge(gp), mat); this.gemiM.castShadow = true; this.gemiM.visible = false; s.add(this.gemiM);
    // Dağ ve Maden
    const D = REGIONS.dag.box;
    const mp = [];
    for (const [x, z, r, h] of [[43, 51, 6, 9], [36, 53, 5, 7], [46.5, 43.5, 4.2, 6.5], [31, 54, 4, 5]]) {
      mp.push(P(K(r, h, 9), 0x8e8478, [x, h / 2, z]), P(K(r * .43, h * .4, 9), 0xf4f7fb, [x, h - h * .2 + .12, z]), P(K(r * .8, h * .5, 9), 0x7f7569, [x + r * .3, h * .25, z - r * .3]));
      this.colliders.push({ x, z, r: r * .9 });
    }
    mp.push(P(BX(2.2, 1.8, .4), 0x5a3a20, [36, .9, 46.5]), P(BX(1.5, 1.3, .45), 0x1b1717, [36, .7, 46.55]), P(BX(2.4, .25, .6), 0x7a4e2a, [36, 1.85, 46.6]));
    const mt = new THREE.Mesh(merge(mp), mat); mt.castShadow = true; mt.receiveShadow = false; mt.userData.b3 = 'daglar'; s.add(mt);
    n = 0; tries = 0;
    while (n < 18 && tries++ < 3000) {
      const x = D[0] + 1 + R() * (D[2] - D[0] - 2), z = D[1] + 1 + R() * (D[3] - D[1] - 2);
      if (!free(x, z, 1) || this.colliders.some((c) => !c.box && Math.hypot(c.x - x, c.z - z) < c.r + .9)) continue;
      const m = new THREE.Mesh(rockGeo(n * 7), mat), sc = 1 + R() * .7; m.position.set(x, 0, z); m.scale.setScalar(sc); m.rotation.y = R() * 6; m.castShadow = m.receiveShadow = true; s.add(m);
      m.userData.r = .5 * sc; m.userData.tur = 'kaya'; this.rocks.push(m); this.colliders.push({ x, z, r: .45 * sc }); n++;
    }
    // Kristal Mağaraları: mor kayalar ve parlayan kristal kümeleri
    const KR = REGIONS.kristal?.box;
    if (KR) {
      const kp = [];
      for (const [x, z, r, h] of [[60, 50.5, 5, 6.6], [55.6, 54, 3.4, 4.8], [64, 44.5, 4, 5.6]]) { kp.push(P(K(r, h, 8), 0x4a4f63, [x, h / 2, z]), P(K(r * .5, h * .45, 8), 0x7fe3ff, [x + r * .2, h * .6, z + r * .1])); this.colliders.push({ x, z, r: r * .85 }); }
      kp.push(P(BX(2.6, 2.0, .5), 0x3a2a4a, [56, 1, 46.4]), P(BX(1.8, 1.5, .55), 0x0f1020, [56, .75, 46.45]));
      for (let i = 0; i < 26; i++) {
        const x = KR[0] + 2 + R() * (KR[2] - KR[0] - 4), z = KR[1] + 2 + R() * (KR[3] - KR[1] - 4); if (!free(x, z, 1.2) || Math.hypot(x - 53, z - 37.6) < 3.5) continue;
        const c = [0x7fe3ff, 0xb59cff, 0x9ff0ff][i % 3];
        for (let j = 0; j < 3; j++) { const h = .6 + R() * 1.1; kp.push(P(K(.16 + R() * .1, h, 6), c, [x + (j - 1) * .25, h / 2, z + (R() - .5) * .4], [(R() - .5) * .5, R() * 3, (R() - .5) * .5])); }
        this.colliders.push({ x, z, r: .6 }); (this.kristaller ??= []).push({ position: new THREE.Vector3(x, 0, z), visible: true, userData: { r: .7 } }); // madenciler buraya yürür
      }
      const km = this.kristalM = new THREE.Mesh(merge(kp), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .25, metalness: .1, emissive: 0x2a3a6a, emissiveIntensity: .35 }));
      km.castShadow = true; s.add(km);
    }
    // tabelalar ve sis
    const sign = merge([P(C(.08, .1, 1.6, 6), 0x7a4e2a, [0, .8, 0]), P(BX(1.3, .7, .1), 0xc49a6c, [0, 1.45, 0]), P(BX(1.4, .1, .14), 0x8a5a35, [0, 1.82, 0]), P(BX(1.4, .1, .14), 0x8a5a35, [0, 1.08, 0])]);
    this.fog = {}; this.signs = {};
    const fm = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x9aa3b0, emissiveIntensity: .35 });
    for (const [id, r] of Object.entries(REGIONS)) {
      const sm = new THREE.Mesh(sign, mat); sm.position.set(r.sign[0], 0, r.sign[1]); sm.castShadow = true; sm.userData.b3 = 'bolge'; s.add(sm); this.signs[id] = sm;
      // tek parça bulut (telefon için hafif): üst üste binen küreler birleştirilir
      const [x0, z0, x1, z1] = r.box, parts = [];
      for (let i = 0; i < 22; i++) { const sc = 2.8 + R() * 3.2; parts.push(P(S(1, 10, 6), [0xf6f8fb, 0xeef1f6, 0xe6eaf0][i % 3], [x0 + R() * (x1 - x0), 1.2 + R() * 2.2, z0 + R() * (z1 - z0)], [0, R() * 3, 0], [sc * 1.3, sc * .65, sc])); }
      const c = new THREE.Mesh(merge(parts), fm.clone()); c.renderOrder = 9;
      const g = new THREE.Group(); g.add(c); s.add(g); this.fog[id] = g;
    }
  }
  setRegionOpen(id, anim) {
    const g = this.fog[id]; if (!g) return;
    if (!anim) { this.scene.remove(g); delete this.fog[id]; return; }
    g.children.forEach((c) => { c.material.transparent = true; c.material.depthWrite = false; this.anims.push({ m: c, t: 0, kind: 'fog' }); });
    this.anims.push({ remove: g, t: -2.5 }); delete this.fog[id];
  }
  // canlılık: ağaç sallanması, göl parıltısı, bulut gölgeleri, kelebekler
  buildAmbience() {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.6, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    this.clouds = [];
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: .1, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.position.set(-40 + i * 22, .05, -40 + ((i * 37) % 60)); m.scale.set(14 + i * 3, 9 + i * 2, 1); m.renderOrder = 1;
      this.scene.add(m); this.clouds.push(m);
    }
    this.flies = [];
    const wing = new THREE.PlaneGeometry(.16, .12); wing.translate(.08, 0, 0);
    for (let i = 0; i < 7; i++) {
      const col = [0xffe066, 0xff9ec4, 0xffffff, 0x9fd6ff][i % 4], m = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
      const b = new THREE.Group(), l = new THREE.Mesh(wing, m), r = new THREE.Mesh(wing, m); r.scale.x = -1; b.add(l, r); this.scene.add(b);
      this.flies.push({ b, l, r, cx: [-4, 6, -9, 3, 10, -2, 14][i], cz: [12, 16, 18, -14, 9, 22, -6][i], ph: i * 1.7 });
    }
    this.t = 0;
  }
  // gemi: yarı yolda adaya varır, sonra döner
  gemi(S, now) {
    const m = this.gemiM; if (!m) return;
    if (!S || !this.adalar[S.id]) { m.visible = false; return; }
    const k = Math.min(1, Math.max(0, (now - S.at) / (S.until - S.at))), git = k < .5, u = git ? k * 2 : 2 - k * 2;
    const h = [-14.5 + LIMAN_ONU[0], 59.8 + LIMAN_ONU[1]], [ax, az] = this.adalar[S.id], hx = ax + (h[0] - ax) * .2, hz = az - 4.8;
    const e = u * u * (3 - 2 * u), x = h[0] + (hx - h[0]) * e + Math.sin(e * Math.PI) * 3, z = h[1] + (hz - h[1]) * e;
    m.visible = true; m.position.set(x, Math.sin(now / 600) * .06, z);
    m.rotation.y = Math.atan2(git ? hx - h[0] : h[0] - hx, git ? hz - h[1] : h[1] - hz); m.rotation.z = Math.sin(now / 800) * .05;
  }
  ambience(dt) {
    this.t = (this.t || 0) + dt; const t = this.t;
    if (this.trees) for (let i = 0; i < this.trees.length; i++) { const m = this.trees[i]; m.rotation.z = Math.sin(t * 1.1 + i) * .025; m.rotation.x = Math.cos(t * .9 + i * 1.3) * .015; }
    if (this.water) { this.water.material.emissiveIntensity = .25 + Math.sin(t * 1.5) * .06; if (this.suDokuG) { this.suDokuG.offset.x = t * .008; this.suDokuG.offset.y = t * .005; } if (this.golKopuk) { this.golKopuk.material.opacity = .32 + Math.sin(t * 1.3) * .14; const k = 1 + Math.sin(t * 1.3) * .006; this.golKopuk.scale.set(1.35 * k, k, 1); } }
    if (this.suDokuL) { this.suDokuL.offset.x = t * .006; this.suDokuL.offset.y = t * .004; }
    if (this.sea) { this.sea.material.emissiveIntensity = .3 + Math.sin(t * .9) * .05; if (this.suDokuD) { this.suDokuD.offset.x = t * .006; this.suDokuD.offset.y = -t * .004; } this.kopuk.position.z = Math.sin(t * 1.1) * .25; this.kopuk.material.opacity = .4 + Math.sin(t * 1.1 + 1) * .18; }
    if (this.clouds) for (const c of this.clouds) { c.position.x += dt * 1.1; c.position.z += dt * .35; if (c.position.x > 50) { c.position.x = -55; c.position.z = -45 + Math.random() * 60; } }
    if (this.flies) for (const f of this.flies) {
      const a = t * .5 + f.ph; f.b.position.set(f.cx + Math.sin(a) * 2.5, 1 + Math.sin(t * 2 + f.ph) * .4, f.cz + Math.sin(a * 1.7) * 1.6);
      f.b.rotation.y = Math.atan2(Math.cos(a) * 2.5, Math.cos(a * 1.7) * 2.7);
      const fl = Math.sin(t * 22 + f.ph) * 1.1; f.l.rotation.y = fl; f.r.rotation.y = -fl;
    }
  }
  update(dt, onDust) {
    this.ambience(dt);
    for (let i = this.anims.length - 1; i >= 0; i--) {
      const a = this.anims[i]; a.t += dt;
      if (a.remove) { if (a.t >= 0) { this.scene.remove(a.remove); copeAt(a.remove); this.anims.splice(i, 1); } continue; }
      if (a.t < 0) continue;
      if (a.kind === 'up') {
        if (a.dust) { a.dust = false; onDust(a.m.getWorldPosition(new THREE.Vector3())); }
        const k = Math.min(1, a.t / .45), e = 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
        a.m.scale.set(1, Math.max(.001, e), 1); if (k >= 1) { a.m.scale.set(1, 1, 1); this.anims.splice(i, 1); }
      } else if (a.kind === 'fog') {
        const k = Math.min(1, a.t / 1.6); a.m.position.y += dt * 3; a.m.material.opacity = 1 - k; if (k >= 1) this.anims.splice(i, 1);
      } else {
        const k = Math.min(1, a.t / .3); a.m.scale.set(1 + k * .2, Math.max(.001, 1 - k), 1 + k * .2); if (k >= 1) this.anims.splice(i, 1);
      }
    }
  }
}
