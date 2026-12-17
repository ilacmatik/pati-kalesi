// Pati Kalesi 2 — yeni harita (önizleme). Oyunun kaydını yalnızca okur, hiçbir şey yazmaz.
import * as THREE from 'three';
import { B } from '../../src/data.js?v=105';
import { YARI, kiyi, SUR, KAPI, KALE, GOL, YOLLAR, yerlestir } from './yerlesim.js?v=10';
import { arayuzKur } from './arayuz.js?v=10';

const V = './img/v/', DUNYA = YARI * 2;
const M = await (await fetch(V + 'liste.json?v=10')).json();

// ---------------- kayıt (sadece okunur) ----------------
function kayitOku() {
  try { const db = JSON.parse(localStorage.getItem('pk_db')); const u = db?.users?.[db.current]; if (u?.world?.bld) return { w: u.world, ad: u.name || db.current, gercek: true }; } catch {}
  const bld = []; let id = 1; const ekle = (t, n = 1, lv = 6) => { for (let i = 0; i < n; i++) bld.push({ id: id++, t, lv }); };
  for (const t of Object.keys(B)) if (!['kedievi', 'tarla', 'kule', 'depo', 'surlar'].includes(t) && (B[t].castle || 1) <= 14) ekle(t);
  ekle('kedievi', 12); ekle('tarla', 10); ekle('kule', 8); ekle('depo', 2);
  const res = { konserve: 48210, odun: 3120, tas: 2875, kilcik: 312, demir: 640, kristal: 42 };
  return { w: { castle: 12, lvl: 31, bld, res }, ad: 'Misafir', gercek: false };
}
const K = kayitOku(), W = K.w, CASTLE = Math.max(1, W.castle || 1);
const BINA = yerlestir((W.bld || []).filter((b) => b.lv >= 1 && B[b.t]));

// ---------------- sahne ve kamera (izometrik: yukarıdan 30°) ----------------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.outputColorSpace = THREE.SRGBColorSpace;
const SIS = new THREE.Color(0xd9e2cf);
const scene = new THREE.Scene(); scene.background = SIS;
const cam = new THREE.OrthographicCamera(-10, 10, 10, -10, -300, 500);
const YON = new THREE.Vector3(Math.cos(Math.PI / 6) * Math.SQRT1_2, Math.sin(Math.PI / 6), Math.cos(Math.PI / 6) * Math.SQRT1_2).normalize();
const hedef = new THREE.Vector3(KALE.x + 2, 0, KALE.z - 12); let zum = 34;
function kameraKur() {
  hedef.x = Math.max(-62, Math.min(62, hedef.x)); hedef.z = Math.max(-62, Math.min(62, hedef.z));
  const a = innerWidth / innerHeight; cam.left = -zum * a / 2; cam.right = zum * a / 2; cam.top = zum / 2; cam.bottom = -zum / 2; cam.updateProjectionMatrix();
  cam.position.copy(hedef).addScaledVector(YON, 200); cam.lookAt(hedef);
}
function boyut() { renderer.setSize(innerWidth, innerHeight, false); kameraKur(); }
addEventListener('resize', boyut);
const derin = (x, z) => 1000 + (x + z) * 4; // ressam sırası: kameraya yakın olan sonra çizilir

// ---------------- dokular ----------------
const yk = new THREE.TextureLoader(), dokuOn = {};
function doku(yol, tekrar = false) {
  if (dokuOn[yol]) return dokuOn[yol];
  const t = yk.load(yol); t.colorSpace = THREE.SRGBColorSpace; if (tekrar) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; }
  return (dokuOn[yol] = t);
}
const Z = (k) => doku('./img/zemin/' + k + '.jpg', true);
const T = { cim: Z('Z01'), yol: Z('Z03'), tas: Z('Z04'), kum: Z('Z05'), toprak: Z('Z06') };
let rs = 11; const rnd = () => ((rs = (rs * 16807) % 2147483647) / 2147483647);

// ---------------- zemin haritası: hangi noktada hangi doku ----------------
const N = 1024, px = (v) => (v + YARI) / DUNYA * N, pr = (r) => r / DUNYA * N;
function tuval() { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, N, N); return [c, x]; }
const [cA, xA] = tuval(), [cB, xB] = tuval();
function leke(x, cx, cz, rx, rz, renk, bul, ac = 0) { x.save(); x.filter = `blur(${bul}px)`; x.fillStyle = renk; x.beginPath(); x.ellipse(px(cx), px(cz), pr(rx), pr(rz), ac, 0, 6.283); x.fill(); x.restore(); }
xA.globalCompositeOperation = 'lighter';
for (let i = 0; i < 110; i++) leke(xA, rnd() * DUNYA - YARI, rnd() * DUNYA - YARI, 3 + rnd() * 7, 3 + rnd() * 7, `rgba(${70 + rnd() * 110 | 0},0,0,1)`, 16);
leke(xA, -66, -14, 22, 30, 'rgba(150,0,0,1)', 30); leke(xA, -30, -52, 26, 14, 'rgba(120,0,0,1)', 30);
xA.save(); xA.filter = 'blur(5px)'; xA.fillStyle = 'rgb(0,255,0)';
xA.beginPath(); xA.roundRect(px(KALE.x - 13), px(KALE.z - 9), pr(26), pr(20), pr(3)); xA.fill();
for (const [x, z] of Object.values(KAPI)) { xA.beginPath(); xA.ellipse(px(x), px(z), pr(5.5), pr(5.5), 0, 0, 6.283); xA.fill(); }
xA.restore();
xA.save(); xA.filter = 'blur(6px)'; xA.fillStyle = 'rgb(0,0,255)'; xA.beginPath(); xA.moveTo(0, N); for (let x = -YARI; x <= YARI; x += 2) xA.lineTo(px(x), px(kiyi(x) - 3.4)); xA.lineTo(N, N); xA.fill(); xA.restore();
leke(xA, GOL.x, GOL.z, GOL.rx + 2.2, GOL.rz + 2, 'rgb(0,0,255)', 5);
for (const b of BINA) {
  if (b.t === 'tarla') { xB.save(); xB.filter = 'blur(2px)'; xB.fillStyle = '#f00'; xB.fillRect(px(b.x - 2.35), px(b.z - 2), pr(4.7), pr(4)); xB.restore(); }
  else leke(xB, b.x + .3, b.z + .3, b.t === 'kedievi' ? 2.3 : 3.3, b.t === 'kedievi' ? 2 : 2.8, 'rgba(0,150,0,1)', 9);
}
for (const [x, z] of [[46, -32], [60, -40], [64, -58]]) leke(xB, x, z, 6, 5, 'rgba(0,170,0,1)', 12);
const harita = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; return t; };

const zemin = new THREE.Mesh(new THREE.PlaneGeometry(DUNYA, DUNYA).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
  uniforms: { cim: { value: T.cim }, tas: { value: T.tas }, kum: { value: T.kum }, toprak: { value: T.toprak }, yol: { value: T.yol }, hA: { value: harita(cA) }, hB: { value: harita(cB) }, sis: { value: SIS } },
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `uniform sampler2D cim, tas, kum, toprak, yol, hA, hB; uniform vec3 sis; varying vec3 vW;
    void main(){
      vec2 s = vec2((vW.x + ${YARI}.) / ${DUNYA}., 1. - (vW.z + ${YARI}.) / ${DUNYA}.);
      vec4 a = texture2D(hA, s); vec4 b = texture2D(hB, s);
      vec3 c = texture2D(cim, vec2(vW.x / 9., vW.z / 16.)).rgb;
      c = mix(c, c * vec3(.74, .84, .66), a.r * .9);
      c = mix(c, texture2D(yol, vW.xz / 6.).rgb * vec3(1.02,.98,.92), smoothstep(.1, .9, b.g) * .75);
      c = mix(c, texture2D(toprak, vW.xz / 4.).rgb, smoothstep(.15, .85, b.r));
      c = mix(c, texture2D(tas, vW.xz / 5.).rgb, smoothstep(.15, .85, a.g));
      c = mix(c, texture2D(kum, vW.xz / 8.).rgb, smoothstep(.15, .85, a.b));
      float e = max(abs(vW.x), vW.z < 0. ? -vW.z : 0.);
      c = mix(c, sis, smoothstep(62., 84., e));
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }`,
}));
zemin.renderOrder = 0; scene.add(zemin);

// ---------------- şeritler (yol, köpük) ----------------
function seritGeo(noktalar, gen, y) {
  const curve = new THREE.CatmullRomCurve3(noktalar.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  const n = Math.max(24, Math.round(curve.getLength() * 2)), pos = [], uv = [], idx = []; let d = 0, o = curve.getPoint(0);
  for (let i = 0; i <= n; i++) { const p = curve.getPoint(i / n), t = curve.getTangent(i / n); d += p.distanceTo(o); o = p; const nx = -t.z, nz = t.x, w = gen / 2;
    pos.push(p.x + nx * w, y, p.z + nz * w, p.x - nx * w, y, p.z - nz * w); uv.push(0, d / gen, 1, d / gen); if (i < n) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
const yolMat = (tx, olcek) => new THREE.ShaderMaterial({
  uniforms: { t: { value: tx }, sis: { value: SIS } }, transparent: true, depthWrite: false, depthTest: false,
  vertexShader: `varying vec2 vU; varying vec3 vW; void main(){ vU = uv; vW = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D t; uniform vec3 sis; varying vec2 vU; varying vec3 vW; void main(){ vec4 c = texture2D(t, vec2(vU.x * ${olcek} + .2, vU.y * ${olcek})); float k = smoothstep(0., .2, vU.x) * smoothstep(1., .8, vU.x);
    float e = max(abs(vW.x), vW.z < 0. ? -vW.z : 0.); c.rgb = mix(c.rgb, sis, smoothstep(62., 84., e)); gl_FragColor = vec4(c.rgb, k * (1. - smoothstep(78., 86., e)));
    #include <colorspace_fragment>
  }` });
const MAT = { toprak: yolMat(T.yol, '.55'), tas: yolMat(T.tas, '.8') };
for (const [p, g, tur] of YOLLAR) { const m = new THREE.Mesh(seritGeo(p, g, .02), MAT[tur]); m.renderOrder = tur === 'tas' ? 2 : 1; scene.add(m); }

// ---------------- su ----------------
function suDoku(ad, rx, ry, ayna) { const t = yk.load('./img/su/' + ad + '?v=1'); t.wrapS = THREE.RepeatWrapping; t.wrapT = ayna ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; return t; }
const goletT = suDoku('golet.jpg', 2.2, 1.6), denizT = suDoku('deniz.jpg', 1 / 22, 1 / 11, true);
const suMat = (t) => new THREE.MeshBasicMaterial({ map: t, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
const golet = new THREE.Mesh(new THREE.CircleGeometry(1, 72).rotateX(-Math.PI / 2), suMat(goletT)); golet.scale.set(GOL.rx, 1, GOL.rz); golet.position.set(GOL.x, .03, GOL.z); golet.renderOrder = 3; scene.add(golet);
const dS = new THREE.Shape(); dS.moveTo(-YARI - 10, kiyi(-YARI - 10)); for (let x = -YARI - 10; x <= YARI + 10; x += 2) dS.lineTo(x, kiyi(x)); dS.lineTo(YARI + 10, YARI + 60); dS.lineTo(-YARI - 10, YARI + 60);
const denizG = new THREE.ShapeGeometry(dS); denizG.rotateX(Math.PI / 2);
const deniz = new THREE.Mesh(denizG, suMat(denizT)); deniz.position.y = .03; deniz.renderOrder = 3; scene.add(deniz);
const kopukT = yk.load('./img/su/kopuk.webp?v=1'); kopukT.wrapS = THREE.RepeatWrapping; kopukT.colorSpace = THREE.SRGBColorSpace;
const kopukMat = new THREE.ShaderMaterial({ uniforms: { k: { value: kopukT }, z: { value: 0 } }, transparent: true, depthWrite: false, depthTest: false,
  vertexShader: `varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D k; uniform float z; varying vec2 vU; void main(){ float d = sin(z * .9 + vU.y * .7) * .06; vec4 c = texture2D(k, vec2(vU.y * .35 + z * .01, clamp(vU.x + d, 0., 1.))); c.a *= smoothstep(0., .12, vU.x) * smoothstep(1., .9, vU.x); gl_FragColor = c;
    #include <colorspace_fragment>
  }` });
{ const k = []; for (let x = -YARI - 8; x <= YARI + 8; x += 2) k.push([x, kiyi(x) + .2]); const m = new THREE.Mesh(seritGeo(k, 3, .04), kopukMat); m.renderOrder = 4; scene.add(m); }
{ const k = []; for (let i = 0; i <= 64; i++) { const a = i / 64 * 6.2832; k.push([GOL.x + Math.cos(a) * (GOL.rx + .15), GOL.z + Math.sin(a) * (GOL.rz + .15)]); } const m = new THREE.Mesh(seritGeo(k, 1.8, .04), kopukMat); m.renderOrder = 4; scene.add(m); }

// ---------------- resimler (sprite) ----------------
const golgeT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(20,24,10,.5)'); g.addColorStop(1, 'rgba(20,24,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
function golge(x, z, r, op = .55) { const g = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: golgeT, transparent: true, depthWrite: false, depthTest: false, opacity: op })); g.position.set(x + r * .15, .05, z + r * .15); g.renderOrder = 6; scene.add(g); return g; }
// yeni Flow resmi: genis = nesnenin ekrandaki genişliği (dünya birimi); gölgesi resmin içinde
function spr(ad, x, z, genis, o = {}) {
  const m = M[ad] || { ax: .5, ay: .95, r: 1, ow: .8 }, t = o.kare ? doku(V + ad + '.webp?v=10').clone() : doku(V + ad + '.webp?v=10');
  if (o.kare) { t.repeat.set(1 / m.n, 1); t.needsUpdate = true; }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, opacity: o.op ?? 1 }));
  const sx = genis / (o.kare ? .6 : (m.ow || .8)), sy = o.kare ? sx * m.r : sx * (m.r || 1);
  s.scale.set(sx * (o.ayna ? -1 : 1), sy, 1); s.center.set(o.ayna ? 1 - (m.ax ?? .5) : (m.ax ?? .5), 1 - (m.ay ?? .95));
  s.position.set(x, o.y || 0, z); s.renderOrder = o.sira ?? derin(x, z); s.userData = { ad, m, t, genis }; scene.add(s); return s;
}
// eski Flow resimleri (süsler, yer tutucu binalar): yükseklikle, gölgesiz
function eski(yol, x, z, boy, o = {}) {
  const t = doku(yol), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false }));
  const kur = () => { if (!t.image?.width) return setTimeout(kur, 250); const r = t.image.height / t.image.width; s.scale.set(boy / r * (o.ayna ? -1 : 1), boy, 1); }; kur();
  s.center.set(.5, o.cy ?? .04); s.position.set(x, o.y || 0, z); s.renderOrder = o.sira ?? derin(x, z); scene.add(s);
  if (o.golge !== false) golge(x, z, Math.max(.35, boy * (o.gr || .32)), .5);
  return s;
}
const sus = (ad, x, z, boy, ayna) => eski('./img/sus/' + ad + '.webp?v=3', x, z, boy, { ayna });

// ---------------- dolu yerler (süsler binaların, yolların, suyun üstüne düşmesin) ----------------
const dolu = [];
function yolMesafe(x, z) { let m = 1e9; for (const [p, g] of YOLLAR) for (let i = 0; i < p.length - 1; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1], dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l)); m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t) - g / 2); } return m; }
const icerde = (x, z, p = 0) => x > SUR.x0 - p && x < SUR.x1 + p && z > SUR.z0 - p;
function bosMu(x, z, r, dis = false) {
  if (Math.abs(x) > 80 || Math.abs(z) > 80) return false;
  if (z > kiyi(x) - 3.8 - r) return false;
  if (((x - GOL.x) / (GOL.rx + 2.5 + r)) ** 2 + ((z - GOL.z) / (GOL.rz + 2.5 + r)) ** 2 < 1) return false;
  if (dis && icerde(x, z, 3)) return false;
  if (Math.hypot(x - KALE.x, z - KALE.z) < 10 + r) return false;
  if (yolMesafe(x, z) < .8 + r) return false;
  for (const [a, b, c] of dolu) if (Math.hypot(x - a, z - b) < c + r) return false;
  return true;
}

// ---------------- kale, surlar, kapılar, kuleler ----------------
const kaleAd = CASTLE < 2 ? 'V01-karton' : CASTLE < 3 ? 'V02-tahta' : CASTLE < 6 ? 'V03-tas' : CASTLE < 10 ? 'V04-buyuk' : CASTLE < 15 ? 'V05-saray' : CASTLE < 20 ? 'V06-imparator' : 'V07-kristal';
const kale = spr(kaleAd, KALE.x, KALE.z + 2, 13 + Math.min(4, CASTLE * .25)); kale.userData.bina = { t: 'kale', lv: CASTLE, x: KALE.x, z: KALE.z };
dolu.push([KALE.x, KALE.z, 10]);
// surlar: gerçek 3B taş duvar (iç ve dış yüzü, üstte yürüme yolu ve mazgallar); izometrik açıya kusursuz oturur
scene.add(new THREE.AmbientLight(0xfff4e0, 1.25)); const gunes = new THREE.DirectionalLight(0xffe2b8, 1.9); gunes.position.set(-60, 90, 25); scene.add(gunes);
const tasT = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#8a7a62'; x.fillRect(0, 0, 256, 256);
  let r = 5; const rn = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < 256; y += 32) { let px = -(y / 32 % 2) * 24; while (px < 256) { const w = 38 + rn() * 34, v = 178 + rn() * 34 | 0;
    x.fillStyle = `rgb(${v + 14},${v + 2},${v - 16})`; x.beginPath(); x.roundRect(px + 2, y + 2, w - 4, 28, 5); x.fill();
    x.fillStyle = 'rgba(255,240,210,.22)'; x.fillRect(px + 4, y + 3, w - 8, 4); x.fillStyle = 'rgba(40,30,20,.18)'; x.fillRect(px + 4, y + 24, w - 8, 4);
    if (rn() < .12) { x.fillStyle = 'rgba(90,130,50,.45)'; x.beginPath(); x.ellipse(px + w / 2, y + 26, w / 3, 5, 0, 0, 6.3); x.fill(); }
    px += w; } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
const DUVAR_H = 2.9, DUVAR_K = 1.9;
const tasMat = (rx, ry) => { const t = tasT.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return new THREE.MeshLambertMaterial({ map: t }); };
const MD = { gov: null, ust: new THREE.MeshLambertMaterial({ color: 0xcdb999 }), mazgal: tasMat(.4, .35) };
function surParca(x, z, len, xEks, dis) {
  const g = new THREE.Group(), sira = derin(x, z) - 2;
  const gov = new THREE.Mesh(xEks ? new THREE.BoxGeometry(len, DUVAR_H, DUVAR_K) : new THREE.BoxGeometry(DUVAR_K, DUVAR_H, len), tasMat(len / 2.6, DUVAR_H / 2.6)); gov.position.y = DUVAR_H / 2; g.add(gov);
  const ust = new THREE.Mesh(xEks ? new THREE.BoxGeometry(len, .22, DUVAR_K + .25) : new THREE.BoxGeometry(DUVAR_K + .25, .22, len), MD.ust); ust.position.y = DUVAR_H + .11; g.add(ust);
  const n = Math.max(2, Math.round(len / 1.15));
  for (let i = 0; i < n; i++) { const t = (i + .5) / n - .5, m = new THREE.Mesh(new THREE.BoxGeometry(xEks ? .66 : .45, .6, xEks ? .45 : .66), MD.mazgal);
    m.position.set(xEks ? t * len : dis * (DUVAR_K / 2 - .1), DUVAR_H + .5, xEks ? dis * (DUVAR_K / 2 - .1) : t * len); g.add(m); }
  const ic = new THREE.Mesh(xEks ? new THREE.BoxGeometry(len, .28, .22) : new THREE.BoxGeometry(.22, .28, len), MD.mazgal); ic.position.set(xEks ? 0 : -dis * (DUVAR_K / 2 - .1), DUVAR_H + .32, xEks ? -dis * (DUVAR_K / 2 - .1) : 0); g.add(ic);
  g.position.set(x, 0, z); g.traverse((o) => { o.renderOrder = sira; }); scene.add(g);
  golge(x + (xEks ? 0 : .9), z + (xEks ? .9 : 0), xEks ? len * .55 : 1.4, .35);
}
function surBoyu(ax, az, bx, bz, kapilar, dis) {
  const L = Math.hypot(bx - ax, bz - az), n = Math.round(L / 4), xEks = Math.abs(bx - ax) > Math.abs(bz - az);
  for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
    if (kapilar.some(([kx, kz]) => Math.hypot(x - kx, z - kz) < 3)) continue;
    surParca(x, z, L / n + .02, xEks, dis); dolu.push([x, z, 2]); }
}
const kz = [KAPI.n, KAPI.w, KAPI.e];
surBoyu(SUR.x0, kiyi(SUR.x0) - 2.4, SUR.x0, SUR.z0, kz, -1); surBoyu(SUR.x0, SUR.z0, SUR.x1, SUR.z0, kz, -1); surBoyu(SUR.x1, SUR.z0, SUR.x1, kiyi(SUR.x1) - 2.4, kz, 1);
spr('V10-kapi', KAPI.n[0], KAPI.n[1], 6.6, { ayna: true, sira: derin(KAPI.n[0], KAPI.n[1]) + 6 }); spr('V10-kapi', KAPI.w[0], KAPI.w[1], 6.6, { sira: derin(KAPI.w[0], KAPI.w[1]) + 6 }); spr('V10-kapi', KAPI.e[0], KAPI.e[1], 6.6, { sira: derin(KAPI.e[0], KAPI.e[1]) + 6 });
for (const [x, z] of [[SUR.x0, SUR.z0], [SUR.x1, SUR.z0], [SUR.x0, kiyi(SUR.x0) - 2.2], [SUR.x1, kiyi(SUR.x1) - 2.2]]) { spr('V09-kose-kule', x, z, 3.8, { sira: derin(x, z) + 6 }); dolu.push([x, z, 2.5]); }

// ---------------- binalar ----------------
const ART = { ahir: 'B01-ahir', kumes: 'B02-kumes', arici: 'B03-arici', bag: 'B04-bag', meyve: 'B05-meyve', suthane: 'K01-suthane', firin: 'K02-firin', degirmen: 'K03-degirmen-kanatsiz', kasap: 'K04-kasap', kereste: 'K05-kereste', tugla: 'K06-tugla', demirci: 'K07-demirci', terzi: 'K08-terzi', cay: 'K09-cay', iksir: 'K10-iksir',
  kedievi: 'V11-kedievi', depo: 'V12-depo', pazar: 'V13-pazar', banka: 'V14-banka', hamam: 'V15-hamam', postane: 'V16-postane', kervansaray: 'V17-kervansaray', vergid: 'V18-vergid', liman: 'V19-liman', anit: 'V20-anit', salon: 'V21-salon',
  kule: 'M01-kule', kisla: 'M02-kisla', okcu: 'M03-okcu-evi', topcu: 'M04-topcu', akademi: 'M05-akademi', revir: 'M06-revir', zindan: 'M07-zindan', talimhane: 'M08-talimhane', gozcu: 'M09-gozcu', kusatma: 'M10-kusatma', gozlem: 'E05-gozlem', oduncu: 'E01-oduncu', balikci: 'E02-balikci', yardimci: 'E03-yardimci', tasocagi: 'E04-tasocagi',
  demir: 'HK3-maden', kmaden: 'HK4-kristal' };
const ESKI = {  };
const GENIS = { kedievi: 3.7, kule: 2.6, gozcu: 2.2, anit: 2.8, degirmen: 3.4, liman: 7, kisla: 5.8, akademi: 5.4, salon: 5.8, kervansaray: 5.8, depo: 5.4, talimhane: 6, demir: 6.5, kmaden: 7, bag: 5.6, meyve: 4.4, arici: 4.4 };
const BINALAR = [], BACA = [];
for (const b of BINA) {
  if (b.t === 'tarla') continue;
  let s;
  if (ART[b.t]) s = spr(ART[b.t], b.x, b.z, GENIS[b.t] || 4.8, { sira: b.sur ? derin(b.x, b.z) + 6 : undefined });
  else if (ESKI[b.t]) s = eski('./img/bina/' + ESKI[b.t] + '.png', b.x, b.z, 4.2, { gr: .5 });
  else continue;
  s.userData.bina = b; BINALAR.push(s); dolu.push([b.x, b.z, b.t === 'kedievi' ? 2.1 : 3]);
  // zemine otursun: ön kenarına kısa ot ve çakıl
  const g = (GENIS[b.t] || 4.8) * .5;
  if (!b.sur) for (let i = 0; i < (b.t === 'kedievi' ? 3 : 5); i++) {
    const a = -.4 + rnd() * 2.4, r = g * (.75 + rnd() * .25), x = b.x + Math.cos(a) * r, z = b.z + Math.sin(a) * r * .8;
    if (yolMesafe(x, z) > .3) sus(rnd() < .75 ? 'ot' : 'cakil', x, z, .45 + rnd() * .35, rnd() < .5);
  }
  if (['firin', 'demirci', 'tugla', 'kedievi', 'hamam'].includes(b.t) && (b.t !== 'kedievi' || rnd() < .35)) BACA.push([b, s]);
}

// ---------------- tarlalar: ekinler büyür ----------------
const EKIN = { havuc: 'T01', marul: 'T02', bugday: 'T03', misir: 'T04', cilek: 'T05' }, EKINLER = Object.keys(EKIN), TARLA = [];
BINA.filter((b) => b.t === 'tarla').forEach((b, i) => {
  const tur = b.crop?.k && EKIN[b.crop.k] ? b.crop.k : EKINLER[i % 5], sira = [];
  for (const dx of [-1.65, -.55, .55, 1.65]) sira.push(spr(EKIN[tur] + 'a-' + tur, b.x + dx, b.z + .15, 2.55, { sira: derin(b.x + dx, b.z) }));
  const dur = b.crop ? (B.tarla.crops[tur]?.time || 100) * 1300 : 0;
  TARLA.push({ b, tur, sira, bas: b.crop?.at || Date.now() - rnd() * 60000, dur, asama: -1, i });
  spr('H04-cit', b.x - 2.55, b.z, 2.7, { sira: derin(b.x - 2.55, b.z) - 1 }); dolu.push([b.x, b.z, 2.6]);
  for (const s of sira) s.userData.bina = b;
  BINALAR.push(...sira);
});
function tarlaGuncelle(now) {
  for (const T of TARLA) {
    const p = T.dur ? (now - T.bas) / T.dur : ((now / 1000 + T.i * 7) % 48) / 40;
    const a = Math.min(3, Math.floor(Math.max(0, p) * 4)), k = 'abcd'[a];
    if (a === T.asama) continue; T.asama = a;
    for (const s of T.sira) { const ad = EKIN[T.tur] + k + '-' + T.tur; s.material.map = doku(V + ad + '.webp?v=10'); s.userData.m = M[ad]; s.material.needsUpdate = true; }
  }
}

// ---------------- doğa: orman, göl kıyısı, dağlar, tepeler, süsler ----------------
function serp(ad, adet, alan, r, boy, o = {}) {
  let n = 0, d = 0;
  while (n < adet && d++ < adet * 80) {
    const x = alan[0] + rnd() * (alan[1] - alan[0]), z = alan[2] + rnd() * (alan[3] - alan[2]);
    if (!bosMu(x, z, r, o.dis)) continue; dolu.push([x, z, r]); n++;
    sus(ad, x, z, boy[0] + rnd() * (boy[1] - boy[0]), !['elma', 'kiraz', 'cam', 'agac'].includes(ad) && rnd() < .3);
  }
}
for (const [x, z, g] of [[48, -66, 22], [70, -48, 20], [26, -74, 18], [74, -70, 16], [58, -78, 14]]) { spr('HK1-dag', x, z, g); dolu.push([x, z, g * .4]); }
for (const [x, z, g] of [[30, -46, 12], [62, -22, 11], [-14, -40, 12], [10, -58, 10]]) spr('HK2-tepe', x, z, g, { sira: 900 + (x + z) });
if (!BINA.some((b) => b.t === 'demir')) spr('HK3-maden', 48, -40, 6.5);
if (!BINA.some((b) => b.t === 'kmaden')) spr('HK4-kristal', 64, -60, 7);
dolu.push([48, -40, 4], [64, -60, 4]);
for (let i = 0; i < 70; i++) { const a = rnd() * 6.283, r = 1.5 + rnd() * 1.1, x = GOL.x + Math.cos(a) * (GOL.rx + 5) * r, z = GOL.z + Math.sin(a) * (GOL.rz + 5) * r; if (bosMu(x, z, 1.3, true)) { dolu.push([x, z, 1.3]); sus(rnd() < .55 ? 'cam' : 'agac', x, z, 3.4 + rnd() * 1.4); } }
serp('cam', 70, [-84, -42, -80, 48], 1.25, [3.6, 4.8], { dis: true }); serp('agac', 40, [-84, -42, -80, 48], 1.35, [3.2, 4.2], { dis: true });
serp('cam', 40, [-40, 40, -84, -16], 1.3, [3.6, 4.6], { dis: true }); serp('agac', 26, [-40, 30, -84, -16], 1.4, [3.2, 4], { dis: true });
serp('cam', 30, [42, 84, -40, 46], 1.3, [3.6, 4.6], { dis: true }); serp('agac', 20, [42, 84, -30, 46], 1.4, [3.2, 4], { dis: true });
serp('elma', 6, [-60, -42, 26, 44], 1.4, [3.2, 3.6], { dis: true }); serp('kiraz', 8, [-84, 84, -60, 46], 1.4, [3.2, 3.8], { dis: true });
serp('kaya-yosun', 12, [20, 84, -84, -14], 1.1, [1.8, 2.4], { dis: true }); serp('kaya', 12, [-84, 84, -84, 46], .9, [1.4, 1.8], { dis: true });
serp('kutuk', 10, [-84, -42, -60, 46], .7, [1.1, 1.4], { dis: true });
serp('cali', 40, [-84, 84, -84, 46], .8, [1.2, 1.6], { dis: true }); serp('bogurtlen', 12, [-84, 84, -84, 46], .8, [1.3, 1.5], { dis: true }); serp('cali-cicek', 16, [-84, 84, -84, 46], .8, [1.3, 1.5], { dis: true });
for (const [a, ad, b] of [[3.3, 'kamis', 1.9], [3.7, 'kamis', 1.7], [5.6, 'kamis', 2], [.2, 'kamis', 1.8], [1.2, 'kiyi-tas', 2.6], [4.6, 'kiyi-tas', 2.4], [2.4, 'kamis', 1.7], [6, 'kiyi-tas', 2.2]]) { const x = GOL.x + Math.cos(a) * (GOL.rx + .8), z = GOL.z + Math.sin(a) * (GOL.rz + .6); sus(ad, x, z, b, a > 3); }
for (const [a, r] of [[.5, .5], [2.1, .62], [3.8, .4], [5.1, .66], [1.3, .3]]) { const n = sus('nilufer', GOL.x + Math.cos(a) * GOL.rx * r, GOL.z + Math.sin(a) * GOL.rz * r, 1.1); n.center.set(.5, .35); n.renderOrder = 8; }
const CICEK = ['papatya', 'gelincik', 'lavanta', 'sari-cicek'], cicekYer = [];
function cicekObek(cx, cz, n, dis) { for (let k = 0; k < n; k++) { const ad = CICEK[(k + (cx * 7 | 0)) & 3], x = cx + (rnd() - .5) * 4, z = cz + (rnd() - .5) * 3.4; if (bosMu(x, z, .4, dis)) { dolu.push([x, z, .4]); sus(ad, x, z, 1.05 + rnd() * .35, rnd() < .5); cicekYer.push([x, z]); } } }
for (let i = 0; i < 14; i++) { const a = rnd() * 6.283; cicekObek(GOL.x + Math.cos(a) * (GOL.rx + 3.5), GOL.z + Math.sin(a) * (GOL.rz + 3), 4, true); }
for (let i = 0; i < 26; i++) cicekObek(-80 + rnd() * 160, -80 + rnd() * 120, 4, true);
for (let i = 0; i < 18; i++) cicekObek(-36 + rnd() * 72, -9 + rnd() * 52, 3, false);
serp('agac', 16, [SUR.x0 + 3, SUR.x1 - 3, SUR.z0 + 4, 44], 1.4, [2.8, 3.4]); serp('kiraz', 6, [SUR.x0 + 3, SUR.x1 - 3, SUR.z0 + 4, 44], 1.4, [2.8, 3.2]); serp('cali', 22, [SUR.x0 + 2, SUR.x1 - 2, SUR.z0 + 3, 44], .8, [1.1, 1.4]); serp('cali-cicek', 14, [SUR.x0 + 2, SUR.x1 - 2, SUR.z0 + 3, 44], .8, [1.1, 1.4]);
serp('ot', 260, [-84, 84, -84, 46], .25, [.7, 1.2]); serp('ot-uzun', 70, [-84, 84, -84, 46], .45, [1.2, 1.6], { dis: true });
serp('tas', 40, [-84, 84, -84, 46], .3, [.7, 1.1]); serp('cakil', 26, [-84, 84, -84, 46], .4, [.9, 1.2]); serp('mantar', 14, [-84, -40, -70, 44], .3, [.7, .9], { dis: true });

// ---------------- sur içi süsler ----------------
function susY(ad, x, z, g, o = {}) { if (!o.zorla && !bosMu(x, z, o.r ?? .8)) return null; dolu.push([x, z, o.r ?? .8]); return spr(ad, x, z, g, o); }
susY('SS05-havuz', 0, 14, 3.6, { r: 2, zorla: true }); susY('SS07-heykel', -7.5, 23.5, 1.9, { zorla: true }); susY('SS08-sampiyon', 7.5, 23.5, 1.5, { zorla: true });
susY('SS04-cesme', -12.5, 24, 1.8, { zorla: true }); susY('SS01-cicek-tarhi', -4.5, 17.5, 3, { zorla: true }); susY('SS01-cicek-tarhi', 4.5, 17.5, 3, { zorla: true });
for (const [x, z] of [[-3, -6], [3, -6], [-3, 2], [3, 2], [-3, 10], [3, 10], [-3, 20], [3, 20], [-33, 19.5], [-22, 19.5], [33, 19.5], [22, 19.5]]) susY('SS03-fener', x, z, .9, { zorla: true, r: .4 });
for (const [x, z] of [[-6, 12], [6, 12], [-16, 30.5], [16, 30.5]]) susY('SS02-bank', x, z, 1.7, { r: .9 });
for (const [x, z, ay] of [[-3.8, -13.5, true], [3.8, -13.5, false], [-41.5, 18.5, false], [41.5, 18.5, true]]) spr('SS06-bayrak', x, z, 1.5, { ayna: ay });
for (const [x, z, ay] of [[-5, -17, false], [5, -17, true], [-45.5, 17, true], [45.5, 17, false]]) spr('SS09-kazik', x, z, 2.4, { ayna: ay });
spr('SS10-yag', 7, -9.5, 1.6); spr('SS10-yag', -37, 26, 1.6);
for (const [x, z] of [[-8.5, 15.5], [-10.5, 17.2]]) spr('H03-saman', x, z, 1.3);
spr('DZ04-balik-ada', -52, 70, 18, { sira: 950 }); spr('DZ05-baharat-ada', 6, 76, 17, { sira: 950 }); spr('DZ06-hazine-ada', 58, 69, 15, { sira: 950 });

// ---------------- sis ve bulut ----------------
const SISLER = [];
for (const [x, z, g] of [[2, -82, 40], [-40, -84, 40], [44, -84, 40], [-82, 12, 36], [82, 8, 36], [-84, -40, 40], [84, -40, 40], [-80, 40, 30], [80, 40, 30]]) {
  const s = spr('HK6-sis', x, z, g, { sira: 8000, op: .9 }); s.center.set(.5, .5); s.position.y = 1.5; SISLER.push({ s, x, f: rnd() * 6 });
}
const BULUT = [];
for (let i = 0; i < 6; i++) { const s = spr('HK5-bulut', -90 + rnd() * 180, -95 + rnd() * 30, 9 + rnd() * 7, { sira: 9000, op: .42 }); s.center.set(.5, .5); s.position.y = 18; BULUT.push({ s, h: .6 + rnd() * .8 }); }

// ---------------- canlılar ----------------
const CANLI = [];
const ayn = (s, dx, dz) => { if (Math.abs(dx - dz) > .01) s.scale.x = Math.abs(s.scale.x) * (dx - dz < 0 ? -1 : 1); };
function yuruyen(ad, yol, genis, hiz, o = {}) { const s = spr(ad, yol[0][0], yol[0][1], genis, o); const c = { s, yol, i: 0, hiz, t: rnd() * 10, bekle: 0, ...o }; CANLI.push(c); return c; }
function yurut(c, dt) {
  c.t += dt; if (c.bekle > 0) { c.bekle -= dt; return; }
  const [tx, tz] = c.yol[(c.i + 1) % c.yol.length], dx = tx - c.s.position.x, dz = tz - c.s.position.z, d = Math.hypot(dx, dz);
  if (d < .1) { c.i = (c.i + 1) % c.yol.length; if (c.dur?.includes(c.i)) c.bekle = c.durSn || 3; return; }
  const k = Math.min(1, c.hiz * dt / d); c.s.position.x += dx * k; c.s.position.z += dz * k; ayn(c.s, dx, dz);
  c.s.renderOrder = derin(c.s.position.x, c.s.position.z) + 2;
  if (!c.kare) { c.s.position.y = Math.abs(Math.sin(c.t * 9)) * .09; c.s.material.rotation = Math.sin(c.t * 9) * .04; }
}
const bina = (t) => BINA.find((b) => b.t === t);
const kralYuru = { ad: 'an-kral-yuru', n: M['an-kral-yuru']?.n || 6 }, kralVur = { ad: 'an-kral-vur', n: M['an-kral-vur']?.n || 12 };
const kral = yuruyen('an-kral-yuru', [[-6, 26], [6, 26], [6, 22], [-6, 22]], 1.3, 1.1, { kare: true, dur: [1, 3], durSn: 2.4 });
const fareYol = [[2, -86], [-5, -66], [6, -46], [-2, -28], [0, -19]];
const fareler = [0, 1, 2].map((i) => { const c = yuruyen('an-fare-kos', fareYol.map(([x, z]) => [x + (i - 1) * 1.1, z - i * 1.6]), 1.05, 3.2, { kare: true }); c.fare = true; c.son = true; return c; });
for (const [ad, x, z, ay] of [['A01-kilicli', -1.6, -16, false], ['A02-kalkanli', 1.6, -16, true], ['A03-okcu', -5.2, -14.5, false], ['A05-mizrakli', -43.5, 20.4, true], ['A01-kilicli', -43.5, 23.8, true], ['A06-avci', 43.5, 20.4, false], ['A02-kalkanli', 43.5, 23.8, false], ['A07-topcu', 9, -15, true]]) CANLI.push({ s: spr(ad, x, z, 1.15, { ayna: ay }), nobet: true, t: rnd() * 5 });
const od = bina('oduncu') || { x: -48, z: 32 }, dp = bina('depo') || { x: 20, z: 36 }, pz = bina('pazar') || { x: 26, z: 34 };
yuruyen('W01-oduncu', [[od.x + 2, od.z], [-46, 23], [-40, 22], [-26, 22], [-16, 26], [-26, 22], [-40, 22], [-46, 23]], 1.1, 1.6, { dur: [0], durSn: 4 });
yuruyen('W03-tasiyici', [[-26, 22], [-16, 26], [-10, 30], [0, 25], [0, 20], [10, 30], [16, 26], [dp.x - 2, dp.z - 2], [16, 26], [10, 30], [0, 25], [-10, 30], [-16, 26]], 1, 1.5, { dur: [7], durSn: 3 });
yuruyen('W03-tasiyici', [[0, -10], [0, 6], [18, 6], [0, 6]], 1, 1.4);
yuruyen('W05-araba', [[pz.x, pz.z - 3], [26, 22], [40, 22], [56, 12], [70, 15], [86, 6], [70, 15], [56, 12], [40, 22], [26, 22]], 3.4, 2.2, { dur: [0, 5], durSn: 5 });
const tarlaB = BINA.filter((b) => b.t === 'tarla');
if (tarlaB.length) yuruyen('W02-ciftci', tarlaB.slice(0, 6).map((b) => [b.x, b.z + 2.3]), 1.05, 1.1, { dur: [0, 1, 2, 3, 4, 5], durSn: 3 });
for (const b of BINA.filter((b) => b.t === 'kedievi').slice(0, 4)) spr('W04-yavru', b.x + 1.8, b.z + 1.6, .75, { ayna: rnd() < .5 });
spr('DZ03-oltaci', GOL.x + GOL.rx * .72, GOL.z + GOL.rz + .4, 1.3);
const lm = BINA.find((b) => b.t === 'liman') || { x: -22, z: 46.5 }; spr('DZ03-oltaci', lm.x + 2.6, lm.z + 1.4, 1.2);
const HAYVAN = [];
const ah = bina('ahir'), km = bina('kumes');
if (ah) for (let i = 0; i < 3; i++) { const x = ah.x + 3.2 + i * 2.2, z = ah.z + 3.4 + (i % 2) * 1.5; HAYVAN.push({ s: spr('H01a-inek', x, z, 1.9, { ayna: i % 2 === 1 }), a: 'H01a-inek', b: 'H01b-inek-otluyor', ev: [x, z], t: rnd() * 8, hiz: .35 }); }
if (km) for (let i = 0; i < 4; i++) { const x = km.x + 2.5 + (i % 2) * 1.4, z = km.z + 2.2 + (i >> 1) * 1.2; HAYVAN.push({ s: spr('H02a-tavuk', x, z, .75, { ayna: i % 2 === 0 }), a: 'H02a-tavuk', b: 'H02b-tavuk-gagaliyor', ev: [x, z], t: rnd() * 5, hiz: .6, tavuk: true }); }
function hayvanlar(dt) {
  for (const h of HAYVAN) {
    h.t += dt; const faz = h.t % (h.tavuk ? 4 : 10), yuru = faz < (h.tavuk ? 1.2 : 3.5);
    const ad = yuru || (h.tavuk && (h.t * 3 | 0) % 2) ? h.a : h.b;
    if (h.s.userData.ad !== ad) { h.s.material.map = doku(V + ad + '.webp?v=10'); h.s.userData.ad = ad; }
    if (yuru) { if (!h.hedef || Math.hypot(h.hedef[0] - h.s.position.x, h.hedef[1] - h.s.position.z) < .1) h.hedef = [h.ev[0] + (rnd() - .5) * 3, h.ev[1] + (rnd() - .5) * 2.4];
      const dx = h.hedef[0] - h.s.position.x, dz = h.hedef[1] - h.s.position.z, d = Math.hypot(dx, dz) || 1, k = Math.min(1, h.hiz * dt / d);
      h.s.position.x += dx * k; h.s.position.z += dz * k; ayn(h.s, dx, dz); h.s.renderOrder = derin(h.s.position.x, h.s.position.z); }
  }
}
const TEKNE = [];
for (const [x, z, g, ad, hiz] of [[-30, 56, 3.2, 'DZ01-tekne', .6], [30, 54, 3, 'DZ01-tekne', -.5], [-70, 62, 6.5, 'DZ02-gemi', .9]]) TEKNE.push({ s: spr(ad, x, z, g, { sira: 960 + z }), z, hiz, t: rnd() * 6 });
const KUCUK = [];
const susT = (ad) => doku('./img/sus/' + ad + '.webp?v=3');
function kucuk(adA, adB, boy, x, z, tur) { const m = new THREE.SpriteMaterial({ map: susT(adA), transparent: true, depthTest: false, depthWrite: false }), s = new THREE.Sprite(m); s.scale.set(boy, boy, 1); scene.add(s);
  const g = golge(x, z, boy * .35, .4); const c = { s, g, m, A: susT(adA), B: adB && susT(adB), x, z, hx: x, hz: z, tur, t: rnd() * 10, bekle: 0 }; KUCUK.push(c); return c; }
const cicekSec = () => cicekYer[(rnd() * cicekYer.length) | 0] || [GOL.x, GOL.z + 10];
for (let i = 0; i < 16; i++) { const [x, z] = cicekSec(); kucuk(i % 2 ? 'kel-sari-a' : 'kel-mavi-a', i % 2 ? 'kel-sari-b' : 'kel-mavi-b', .5, x, z, 'kelebek'); }
for (let i = 0; i < 10; i++) { const [x, z] = cicekSec(); kucuk('ari-a', 'ari-b', .4, x, z, 'ari'); }
const ar = bina('arici'); if (ar) for (let i = 0; i < 5; i++) kucuk('ari-a', 'ari-b', .4, ar.x + 1, ar.z + 1, 'ari');
for (let i = 0; i < 3; i++) { const [x, z] = cicekSec(); kucuk('ugur', null, .24, x + .4, z + .3, 'ugur'); }
for (let i = 0; i < 8; i++) { let x, z, d = 0; do { x = -80 + rnd() * 160; z = -80 + rnd() * 124; } while (!bosMu(x, z, .3) && d++ < 40); kucuk('serce', null, .6, x, z, 'serce'); }
const baliklar = []; for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: doku(V + 's/balik.webp?v=7'), transparent: true, depthTest: false, depthWrite: false, opacity: .32, color: 0x1d4a5a })); s.scale.set(.9, .9, 1); s.renderOrder = 7; scene.add(s); baliklar.push({ s, a: rnd() * 6.28, r: .3 + rnd() * .5, h: (.2 + rnd() * .3) * (rnd() < .5 ? -1 : 1) }); }
function hedefSec(c) {
  if (c.tur === 'serce') { let x, z, d = 0; do { x = c.x + (rnd() - .5) * 26; z = c.z + (rnd() - .5) * 26; } while (!bosMu(x, z, .2) && d++ < 30); c.hx = x; c.hz = z; c.ucuyor = true; return; }
  if (c.tur === 'ugur') { const a = rnd() * 6.283; c.hx = c.x + Math.cos(a) * .9; c.hz = c.z + Math.sin(a) * .9; return; }
  const [x, z] = rnd() < .75 ? cicekSec() : [c.x + (rnd() - .5) * 8, c.z + (rnd() - .5) * 8]; c.hx = x; c.hz = z;
}
KUCUK.forEach(hedefSec);
function kucukler(dt) {
  for (const c of KUCUK) {
    c.t += dt; const dx = c.hx - c.x, dz = c.hz - c.z, d = Math.hypot(dx, dz), hiz = { kelebek: 1.4, ari: 2, serce: 6, ugur: .12 }[c.tur];
    if (c.bekle > 0) { c.bekle -= dt; if (c.bekle <= 0) hedefSec(c); }
    else if (d < .15) { c.bekle = { kelebek: 1.5 + rnd() * 3, ari: 1 + rnd() * 2, serce: 4 + rnd() * 8, ugur: 1 + rnd() * 3 }[c.tur]; if (c.tur === 'serce') c.ucuyor = false; }
    else { const k = Math.min(1, hiz * dt / d), sal = c.tur === 'kelebek' ? Math.sin(c.t * 3) * .6 : c.tur === 'ari' ? Math.sin(c.t * 7) * .3 : 0; c.x += dx * k + (-dz / d) * sal * dt; c.z += dz * k + (dx / d) * sal * dt; if (Math.abs(dx - dz) > .05) c.s.scale.x = Math.abs(c.s.scale.x) * (dx - dz > 0 ? -1 : 1); }
    let y = .1;
    if (c.tur === 'kelebek') { y = 1 + Math.sin(c.t * 2.1) * .3; c.m.map = (c.t * 9 | 0) % 2 ? c.B : c.A; }
    else if (c.tur === 'ari') { y = .8 + Math.sin(c.t * 4) * .12; c.m.map = (c.t * 24 | 0) % 2 ? c.B : c.A; }
    else if (c.tur === 'serce') { if (c.ucuyor && c.bekle <= 0) { y = .3 + 2 * Math.sin(Math.min(1, d / 6) * Math.PI * .5); c.m.map = susT((c.t * 10 | 0) % 2 ? 'serce-ucus-a' : 'serce-ucus-b'); } else { y = .3 + (c.bekle > 0 && (c.t % 2.2) < .12 ? .14 : 0); c.m.map = c.A; } }
    c.s.position.set(c.x, y, c.z); c.s.renderOrder = derin(c.x, c.z) + 30; c.g.position.set(c.x + y * .5, .05, c.z + y * .5); c.g.material.opacity = .4 / (1 + y);
  }
}

// ---------------- efektler (Flow videolarından) ----------------
const FX = [];
function efekt(ad, x, z, genis, y, tekrar = 0, o = {}) {
  const s = spr('fx-' + ad, x, z, genis, { kare: true, sira: o.sira ?? derin(x, z) + 60, op: o.op ?? 1 }); s.center.set(.5, .2); s.position.y = y;
  const f = { s, ad, t: 0, fps: o.fps || 10, tekrar, ...o }; FX.push(f); return f;
}
function efektler(dt) {
  for (let i = FX.length - 1; i >= 0; i--) { const f = FX[i]; f.t += dt; const n = 16;
    if (Math.floor(f.t * f.fps) >= n) { if (f.tekrar === 0) f.t = 0; else if (--f.tekrar <= 0) { scene.remove(f.s); FX.splice(i, 1); continue; } else f.t = 0; }
    f.s.userData.t.offset.x = (Math.floor(f.t * f.fps) % n) / n; }
}
for (const [b, s] of BACA) { const h = Math.abs(s.scale.y) * (1 - s.center.y) * .9; efekt(b.t === 'hamam' ? 'buhar' : 'duman', b.x + .6, b.z - .3, b.t === 'kedievi' ? 1.6 : 2.2, h, 0, { fps: 7 + rnd() * 2, op: .85 }); }
for (const b of BINA.filter((b) => b.t === 'demirci')) efekt('kivilcim', b.x + 1, b.z + 1.2, 1.6, .6, 0, { fps: 12 });
const KANAT = [];
for (const b of BINA.filter((b) => b.t === 'degirmen')) { const s = BINALAR.find((x) => x.userData.bina === b); const k = spr('K03k-kanat', b.x + .15, b.z + .15, 3.6, { sira: derin(b.x, b.z) + 1 }); k.center.set(.5, .5); k.position.y = Math.abs(s.scale.y) * .62; KANAT.push(k); }

// ---------------- dokunma: gez, yakınlaş, binaya dokun ----------------
const dok = new Map(); let ilkMes = 0, ilkZum = zum, bas = null;
canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); dok.set(e.pointerId, { x: e.clientX, y: e.clientY }); bas = dok.size === 1 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; if (dok.size === 2) { const [a, b] = [...dok.values()]; ilkMes = Math.hypot(a.x - b.x, a.y - b.y); ilkZum = zum; } });
canvas.addEventListener('pointermove', (e) => {
  const o = dok.get(e.pointerId); if (!o) return;
  if (dok.size === 1) { const k = zum / innerHeight, dx = (e.clientX - o.x) * k, dy = (e.clientY - o.y) * k;
    hedef.addScaledVector(new THREE.Vector3(1, 0, -1).normalize(), -dx).addScaledVector(new THREE.Vector3(-1, 0, -1).normalize(), dy / Math.sin(Math.PI / 6)); kameraKur(); }
  o.x = e.clientX; o.y = e.clientY;
  if (dok.size === 2) { const [a, b] = [...dok.values()]; zum = Math.min(70, Math.max(10, ilkZum * ilkMes / Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)))); kameraKur(); }
});
const ray = new THREE.Raycaster();
canvas.addEventListener('pointerup', (e) => {
  dok.delete(e.pointerId);
  if (bas && Math.hypot(e.clientX - bas.x, e.clientY - bas.y) < 9 && performance.now() - bas.t < 450) {
    ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), cam);
    const hit = ray.intersectObjects([kale, ...BINALAR]).sort((a, b) => b.object.renderOrder - a.object.renderOrder)[0];
    if (hit) ui.binaAc(hit.object.userData.bina);
  }
  bas = null;
});
canvas.addEventListener('pointercancel', (e) => dok.delete(e.pointerId));
canvas.addEventListener('wheel', (e) => { zum = Math.min(70, Math.max(10, zum * (e.deltaY > 0 ? 1.1 : .9))); kameraKur(); }, { passive: true });

const ui = arayuzKur({ W, K, B, kaleAd, ART, ESKI, yakin: () => { zum = Math.max(10, zum * .8); kameraKur(); }, uzak: () => { zum = Math.min(70, zum * 1.25); kameraKur(); }, kralaGit: () => { hedef.set(kral.s.position.x, 0, kral.s.position.z - 4); zum = 22; kameraKur(); }, git: (x, z, zz) => { hedef.set(x, 0, z); if (zz) zum = zz; kameraKur(); }, parla: (b) => efekt('yukselt', b.x, b.z, 5, .2, 2, { fps: 12 }) });

// ---------------- döngü ----------------
const saat = new THREE.Clock(); let kralVurT = 9;
function kralKare(an) { kral.s.material.map = kral.s.userData.t = doku(V + an.ad + '.webp?v=10').clone(); kral.s.userData.t.repeat.set(1 / an.n, 1); kral.s.userData.t.needsUpdate = true; }
function dongu() {
  const dt = Math.min(.05, saat.getDelta()), t = saat.elapsedTime, now = Date.now();
  goletT.offset.set(t * .004, t * .003); denizT.offset.set(t * .0016, t * .0008); kopukMat.uniforms.z.value = t;
  for (const c of CANLI) {
    if (c.nobet) { c.t += dt; c.s.position.y = Math.abs(Math.sin(c.t * 1.6)) * .04; continue; }
    if (c.fare && c.vurdu) continue;
    if (c.fare && c.i >= c.yol.length - 1) { c.vurdu = true; const [x, z] = c.yol[c.yol.length - 1]; efekt('vurus', x, z + 1, 2, .6, 1, { fps: 14 }); c.s.material.opacity = 0; setTimeout(() => { c.s.position.set(c.yol[0][0], 0, c.yol[0][1]); c.i = 0; c.vurdu = false; c.s.material.opacity = 1; }, 6000 + rnd() * 6000); continue; }
    yurut(c, dt);
    if (c.kare) { const an = c === kral ? (c.vur ? kralVur : kralYuru) : { n: M['an-fare-kos']?.n || 16 }; const oyna = c.bekle <= 0 || c.vur;
      c.kf = (c.kf || 0) + dt * (c.vur ? 7 : 10); c.s.userData.t.offset.x = (oyna ? Math.floor(c.kf) % an.n : 0) / an.n; }
  }
  kralVurT -= dt;
  if (kralVurT < 0 && !kral.vur && kral.bekle > 0) { kral.vur = true; kral.kf = 0; kralKare(kralVur); kral.bekle = kralVur.n / 7; }
  if (kral.vur && kral.kf >= kralVur.n - .01) { kral.vur = false; kralKare(kralYuru); kralVurT = 10 + rnd() * 6; }
  hayvanlar(dt); kucukler(dt); efektler(dt); tarlaGuncelle(now);
  for (const k of KANAT) k.material.rotation -= dt * .9;
  for (const b of baliklar) { b.a += dt * b.h; b.s.position.set(GOL.x + Math.cos(b.a) * GOL.rx * b.r, .04, GOL.z + Math.sin(b.a) * GOL.rz * b.r); b.s.material.rotation = -b.a + (b.h > 0 ? Math.PI : 0); }
  for (const tk of TEKNE) { tk.t += dt; tk.s.position.x += tk.hiz * dt; if (tk.s.position.x > 95) tk.s.position.x = -95; if (tk.s.position.x < -95) tk.s.position.x = 95; tk.s.position.y = Math.sin(tk.t * 1.4) * .08; tk.s.material.rotation = Math.sin(tk.t * 1.1) * .03; tk.s.scale.x = Math.abs(tk.s.scale.x) * (tk.hiz < 0 ? -1 : 1); }
  for (const b of BULUT) { b.s.position.x += b.h * dt; if (b.s.position.x > 100) b.s.position.x = -100; }
  for (const f of SISLER) f.s.position.x = f.x + Math.sin(t * .15 + f.f) * 2.5;
  renderer.render(scene, cam);
}
window.__pk2 = { scene, cam, hedef, kameraKur, setZum: (z) => { zum = z; kameraKur(); }, BINA, M, adim: (n = 1) => { for (let i = 0; i < n; i++) dongu(); } };
boyut();
renderer.setAnimationLoop(dongu);
