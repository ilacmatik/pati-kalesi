// Pati Kalesi 2 — önizleme haritası (Aşama 1: zemin)
// Oyunun kendi verisini (bina yerleri, kale seviyesi, yollar) aynen kullanır; kayda hiçbir şey YAZMAZ.
import * as THREE from 'three';
import { SLOTS, slotXZ, KEEP, B } from '../../src/data.js?v=105';
import { LEVELS, pathPoints, KITTEN_PATH, SOUTH_GATE } from '../../src/world.js?v=105';

const DUNYA = 140, YARI = DUNYA / 2; // zemin -70…70
const IMG = './img/';

// ---------------- oyuncunun kaydını sadece oku ----------------
function kayitOku() {
  try { const db = JSON.parse(localStorage.getItem('pk_db')); const u = db?.users?.[db.current]; if (u?.world?.bld) return u.world; } catch {}
  // kayıt yoksa örnek bir krallık
  const bld = []; let id = 1;
  for (const [t, a] of Object.entries(SLOTS)) a.forEach((s, i) => { if ((s[2] || 1) <= 7 && i < 3) bld.push({ id: id++, t, slot: i, lv: 5 }); });
  return { castle: 7, bld, regions: ['orman', 'gol', 'dag'] };
}
const W = kayitOku(), CASTLE = Math.max(1, W.castle || 1), LVIDX = Math.min(CASTLE, 4) - 1;

// ---------------- sahne, izometrik kamera (yukarıdan 30°, sağ-ön köşe bize bakar) ----------------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x5e8f3a);
const cam = new THREE.OrthographicCamera(-10, 10, 10, -10, -200, 400);
const YON = new THREE.Vector3(Math.cos(Math.PI / 6) * Math.SQRT1_2, Math.sin(Math.PI / 6), Math.cos(Math.PI / 6) * Math.SQRT1_2).normalize();
const hedef = new THREE.Vector3(KEEP.x + 2, 0, KEEP.z + 8); let zum = 22;
function kameraKur() {
  const a = innerWidth / innerHeight; cam.left = -zum * a / 2; cam.right = zum * a / 2; cam.top = zum / 2; cam.bottom = -zum / 2; cam.updateProjectionMatrix();
  cam.position.copy(hedef).addScaledVector(YON, 120); cam.lookAt(hedef);
}
function boyut() { renderer.setSize(innerWidth, innerHeight, false); kameraKur(); }
addEventListener('resize', boyut);

// ---------------- dokular ----------------
const yukleyici = new THREE.TextureLoader(), kullanildi = [];
function doku(ad) { const t = yukleyici.load(IMG + 'zemin/' + ad + '.jpg'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); kullanildi.push(ad); return t; }
const T = { cim: doku('Z01'), yol: doku('Z03'), tas: doku('Z04'), kum: doku('Z05'), toprak: doku('Z06') };

// ---------------- zemin haritası (hangi noktada hangi zemin): iki tuval ----------------
const N = 1024, px = (v) => (v + YARI) / DUNYA * N;
function tuval() { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, N, N); return [c, x]; }
const [cA, xA] = tuval(), [cB, xB] = tuval();
// A.r: koyu çim lekeleri (tekrarı kırar), A.g: taş döşeme, A.b: kum ; B.r: sürülmüş tarla toprağı
function yumusakDaire(x, cx, cz, r, renk, bulanik) { x.save(); x.filter = `blur(${bulanik}px)`; x.fillStyle = renk; x.beginPath(); x.ellipse(px(cx), px(cz), r / DUNYA * N, r / DUNYA * N, 0, 0, 6.283); x.fill(); x.restore(); }
xA.globalCompositeOperation = 'lighter';
let tohum = 7; const rnd = () => ((tohum = (tohum * 16807) % 2147483647) / 2147483647);
for (let i = 0; i < 70; i++) yumusakDaire(xA, rnd() * DUNYA - YARI, rnd() * DUNYA - YARI, 2 + rnd() * 6, `rgba(${90 + rnd() * 90 | 0},0,0,1)`, 14);
// kale avlusu: taş döşeme (kale seviyesinin duvarlarının içi)
const F = LEVELS[LVIDX].F;
xA.save(); xA.filter = 'blur(6px)'; xA.fillStyle = 'rgb(0,255,0)'; xA.fillRect(px(F.x0 + .6), px(F.z0 + .6), (F.x1 - F.x0 - 1.2) / DUNYA * N, (F.z1 - F.z0 - 1.2) / DUNYA * N); xA.restore();
// gölet kıyısı ve deniz kıyısı: kum
xA.save(); xA.filter = 'blur(5px)'; xA.fillStyle = 'rgb(0,0,255)'; xA.beginPath(); xA.ellipse(px(4), px(14), 5.4 * 1.35 / DUNYA * N, 5.4 / DUNYA * N, 0, 0, 6.283); xA.fill(); xA.restore();
const kiyi = (x) => 53.6 + Math.sin(x * .23) * .7 + Math.sin(x * .07 + 1) * 1.1;
xA.save(); xA.filter = 'blur(5px)'; xA.fillStyle = 'rgb(0,0,255)'; xA.beginPath(); xA.moveTo(0, N); for (let x = -YARI; x <= YARI; x += 2) xA.lineTo(px(x), px(kiyi(x) - 3.2)); xA.lineTo(N, N); xA.fill(); xA.restore();
// tarlalar: sürülmüş toprak
const binalar = W.bld.filter((b) => b.lv >= 1 && SLOTS[b.t]?.[b.slot]).map((b) => { const [x, z] = slotXZ(b.t, b.slot, CASTLE); return { ...b, x, z }; });
for (const b of binalar.filter((b) => b.t === 'tarla')) { xB.save(); xB.filter = 'blur(3px)'; xB.fillStyle = '#f00'; xB.fillRect(px(b.x - 2.1), px(b.z - 1.6), 4.2 / DUNYA * N, 3.2 / DUNYA * N); xB.restore(); }
const harita = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; return t; };

// ---------------- zemin: tek parça, dokuları karıştıran gölgelendirici ----------------
const zeminMat = new THREE.ShaderMaterial({
  uniforms: { cim: { value: T.cim }, tas: { value: T.tas }, kum: { value: T.kum }, toprak: { value: T.toprak }, hA: { value: harita(cA) }, hB: { value: harita(cB) } },
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `
    uniform sampler2D cim, tas, kum, toprak, hA, hB; varying vec3 vW;
    vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
    void main(){
      vec2 s = vec2((vW.x + ${YARI}.) / ${DUNYA}., 1. - (vW.z + ${YARI}.) / ${DUNYA}.);
      vec4 a = texture2D(hA, s); float tp = texture2D(hB, s).r;
      vec3 c = texture2D(cim, vec2(vW.x / 9., vW.z / 16.)).rgb;
      c = mix(c, c * vec3(.80, .88, .70), a.r * .85);              // koyu çim lekeleri
      c = mix(c, texture2D(toprak, vW.xz / 4.).rgb, smoothstep(.15, .85, tp));
      c = mix(c, texture2D(tas, vW.xz / 5.).rgb, smoothstep(.15, .85, a.g));
      c = mix(c, texture2D(kum, vW.xz / 8.).rgb, smoothstep(.15, .85, a.b));
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }`,
});
// dokular sRGB olarak yüklendi; gölgelendirici örnekleri doğrusal döner, çıktı sRGB'ye çevrilir
const zemin = new THREE.Mesh(new THREE.PlaneGeometry(DUNYA, DUNYA, 1, 1).rotateX(-Math.PI / 2), zeminMat); scene.add(zemin);

// ---------------- yollar: Z03, yol boyunca akan tekerlek izleriyle, kenarı yumuşak ----------------
const yolMat = new THREE.ShaderMaterial({
  uniforms: { yol: { value: T.yol } }, transparent: true, depthWrite: false,
  vertexShader: `varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D yol; varying vec2 vU; void main(){ vec4 c = texture2D(yol, vec2(vU.x * .55 + .22, vU.y * .5)); float k = smoothstep(0., .22, vU.x) * smoothstep(1., .78, vU.x); gl_FragColor = vec4(c.rgb, k); \n#include <colorspace_fragment>\n }`,
});
const YOLLAR = [];
function serit(noktalar, gen, y = .02) {
  YOLLAR.push(noktalar);
  const curve = new THREE.CatmullRomCurve3(noktalar.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  const n = Math.max(20, Math.round(curve.getLength() * 2)), pos = [], uv = [], idx = []; let d = 0, onceki = curve.getPoint(0);
  for (let i = 0; i <= n; i++) { const p = curve.getPoint(i / n), t = curve.getTangent(i / n); d += p.distanceTo(onceki); onceki = p; const nx = -t.z, nz = t.x, w = gen / 2;
    pos.push(p.x + nx * w, y, p.z + nz * w, p.x - nx * w, y, p.z - nz * w); uv.push(0, d / gen, 1, d / gen); if (i < n) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, yolMat); m.renderOrder = 1; scene.add(m);
}
for (const k of ['n', 'e', 'w']) serit(pathPoints(k, LVIDX), 3.2);
const pazarYolu = []; for (let x = 4.5; x <= 38; x += 3) pazarYolu.push([x, 21.8 + (x - 4) * .05 + Math.sin(x * .4) * .4]);
serit(pazarYolu, 2.2); serit([[SOUTH_GATE, 7.2], [-.4, 8.8], [-2.6, 10.2], [-3.2, 13.2], [-2.8, 16.4], [-1.4, 20.2], [4.5, 21.8]], 1.8); serit(KITTEN_PATH, 1.8);

// ---------------- su: Flow dokuları (gölet W01, deniz W02), kıyıda köpük (W03), hafif akıntı ----------------
function suDoku(ad, rx, ry, ayna) { const t = yukleyici.load(IMG + 'su/' + ad + '?v=1'); t.wrapS = THREE.RepeatWrapping; t.wrapT = ayna ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const goletT = suDoku('golet.jpg', 1.6, 1.2), denizT = suDoku('deniz.jpg', 1 / 22, 1 / 11, true);
const golet = new THREE.Mesh(new THREE.CircleGeometry(4, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: goletT })); golet.scale.set(1.35, 1, 1); golet.position.set(4, .03, 14); scene.add(golet);
const deniz = new THREE.Shape(); deniz.moveTo(-YARI, kiyi(-YARI)); for (let x = -YARI; x <= YARI; x += 2) deniz.lineTo(x, kiyi(x)); deniz.lineTo(YARI, YARI + 40); deniz.lineTo(-YARI, YARI + 40);
const denizG = new THREE.ShapeGeometry(deniz); denizG.rotateX(Math.PI / 2);
const denizM = new THREE.Mesh(denizG, new THREE.MeshBasicMaterial({ map: denizT, side: THREE.DoubleSide })); denizM.position.y = .03; scene.add(denizM);
// köpük şeridi: u=0 su tarafı, u=1 kara tarafı; doku boyunca kayarak dalga gibi gelip gider
const kopukT = yukleyici.load(IMG + 'su/kopuk.webp?v=1'); kopukT.wrapS = THREE.RepeatWrapping; kopukT.colorSpace = THREE.SRGBColorSpace;
const kopukMat = new THREE.ShaderMaterial({ uniforms: { k: { value: kopukT }, z: { value: 0 } }, transparent: true, depthWrite: false,
  vertexShader: `varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D k; uniform float z; varying vec2 vU; void main(){ float d = sin(z * .9 + vU.y * .7) * .06; vec4 c = texture2D(k, vec2(vU.y * .35 + z * .01, clamp(vU.x + d, .0, 1.))); c.a *= smoothstep(0., .12, vU.x) * smoothstep(1., .9, vU.x); gl_FragColor = c; \n#include <colorspace_fragment>\n }` });
function kopukSerit(noktalar, gen) {
  const curve = new THREE.CatmullRomCurve3(noktalar.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  const n = Math.max(40, Math.round(curve.getLength() * 2)), pos = [], uv = [], idx = []; let d = 0, o = curve.getPoint(0);
  for (let i = 0; i <= n; i++) { const p = curve.getPoint(i / n), t = curve.getTangent(i / n); d += p.distanceTo(o); o = p; const nx = -t.z, nz = t.x, w = gen / 2;
    pos.push(p.x + nx * w, .045, p.z + nz * w, p.x - nx * w, .045, p.z - nz * w); uv.push(0, d / gen, 1, d / gen); if (i < n) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, kopukMat); m.renderOrder = 1; scene.add(m);
}
const kiyiN = []; for (let x = -YARI; x <= YARI; x += 2) kiyiN.push([x, kiyi(x) + .2]); kopukSerit(kiyiN, 3);
const goletN = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * 6.2832; goletN.push([4 + Math.cos(a) * 4.15 * 1.35, 14 + Math.sin(a) * 4.15]); } kopukSerit(goletN, 1.6);
function suAkis(t) { goletT.offset.set(t * .004, t * .003); denizT.offset.set(t * .0016, t * .0008); kopukMat.uniforms.z.value = t; }

// ---------------- binalar: şimdilik eski Flow resimleri yer tutucu (yeri doğru, sırayla yenilenecek) ----------------
const bilinen = new Set(['ahir', 'akademi', 'balikci', 'demir', 'depo', 'kedievi', 'kisla', 'kule', 'oduncu', 'okcu', 'pazar', 'revir', 'salon', 'suthane', 'tarla', 'tasocagi', 'topcu', 'yardimci', 'zindan']);
const golgeDoku = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
function hayalet(x, z, ad, boy) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: yukleyici.load(IMG + 'bina/' + ad + '.png', (t) => { t.colorSpace = THREE.SRGBColorSpace; const r = t.image.height / t.image.width; s.scale.set(boy, boy * r, 1); }), transparent: true }));
  s.center.set(.5, .12); s.position.set(x, 0, z); s.renderOrder = 3 + (x + z) * .001; scene.add(s);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(boy * .9, boy * .45).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: golgeDoku, transparent: true, depthWrite: false })); g.position.set(x + .3, .04, z + .3); g.renderOrder = 2; scene.add(g);
}
for (const b of binalar) if (bilinen.has(b.t) && b.t !== 'tarla') hayalet(b.x, b.z, b.t, (b.t === 'kedievi' ? 2.6 : 3.4));
hayalet(KEEP.x, KEEP.z, 'kale-buyuk', 7);


// ---------------- Aşama 2: süsler (taş, ot, çiçek, ağaç, çalı) ve küçük canlılar ----------------
const SUS = IMG + 'sus/', dokuOnbellek = {};
function susDoku(ad) { return dokuOnbellek[ad] ||= yukleyici.load(SUS + ad + '.webp?v=3', (t) => { t.colorSpace = THREE.SRGBColorSpace; }); }
const BOY = { agac: 3.2, cam: 3.8, elma: 3, kiraz: 3.2, cali: 1.4, bogurtlen: 1.4, 'cali-cicek': 1.4, kutuk: 1.2, 'kaya-yosun': 1.9, kaya: 1.5, tas: .8, cakil: 1.1,
  ot: .8, 'ot-uzun': 1.4, papatya: 1.1, gelincik: 1.1, lavanta: 1.2, 'sari-cicek': 1.3, mantar: .8, nilufer: 1, kamis: 1.7, 'kiyi-tas': 2.6 };
function yerlestir(ad, x, z, olcek = 1, ayna = false) {
  const t = susDoku(ad), b = BOY[ad] * olcek, s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, alphaTest: .05 }));
  const oran = () => { if (!t.image?.width) return setTimeout(oran, 300); const r = t.image.height / t.image.width; s.scale.set(b * (ayna ? -1 : 1), b * r, 1); };
  oran();
  s.center.set(.5, .03); s.position.set(x, 0, z); s.renderOrder = 3; scene.add(s);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(b * .85, b * .4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: golgeDoku, transparent: true, depthWrite: false, opacity: .8 }));
  g.position.set(x + b * .06, .035, z + b * .06); g.renderOrder = 2; g.material.depthTest = false; scene.add(g); return s;
}
// boş mu? (bina, yol, su, kale avlusu dışında)
function yolaUzaklik(x, z) { let m = 1e9; for (const p of YOLLAR) for (let i = 0; i < p.length - 1; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1], dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l)); m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return m; }
const dolu = [];
function bosMu(x, z, r) {
  if (x > F.x0 - 2 && x < F.x1 + 2 && z > F.z0 - 2 && z < F.z1 + 2) return false;
  if (((x - 4) / 1.35) ** 2 + (z - 14) ** 2 < (5.6 + r) ** 2) return false;
  if (z > kiyi(x) - 3.6 - r) return false;
  if (Math.hypot(x - KEEP.x, z - KEEP.z) < 9) return false;
  for (const b of binalar) if (Math.hypot(x - b.x, z - b.z) < 3.2 + r) return false;
  if (yolaUzaklik(x, z) < 1.9 + r) return false;
  for (const [dx, dz, dr] of dolu) if (Math.hypot(x - dx, z - dz) < dr + r) return false;
  return true;
}
function serp(ad, adet, alan, r, olcek = [1, 1]) {
  let n = 0, deneme = 0;
  while (n < adet && deneme++ < adet * 60) {
    const x = alan[0] + rnd() * (alan[1] - alan[0]), z = alan[2] + rnd() * (alan[3] - alan[2]);
    if (!bosMu(x, z, r)) continue; dolu.push([x, z, r]); n++;
    yerlestir(ad, x, z, olcek[0] + rnd() * (olcek[1] - olcek[0]), rnd() < .3 && !['elma', 'kiraz', 'cam', 'agac'].includes(ad));
  }
}
const TUM = [-58, 58, -58, 50];
tohum = 41;
// orman kümeleri: kuzey ve batı kenarları
for (const [cx, cz] of [[-38, -34], [-44, 2], [30, -40], [44, -10], [-30, 32], [46, 34]]) { serp('cam', 7, [cx - 9, cx + 9, cz - 8, cz + 8], 1.4, [.85, 1.15]); serp('agac', 5, [cx - 10, cx + 10, cz - 9, cz + 9], 1.5, [.85, 1.1]); }
serp('agac', 14, TUM, 1.6, [.85, 1.1]); serp('elma', 5, [-20, 30, -6, 40], 1.5); serp('kiraz', 5, TUM, 1.5);
serp('cali', 22, TUM, .8, [.8, 1.2]); serp('bogurtlen', 8, TUM, .8); serp('cali-cicek', 10, TUM, .8);
serp('kaya-yosun', 6, TUM, 1, [.8, 1.2]); serp('kaya', 7, TUM, .9); serp('kutuk', 6, TUM, .7);
serp('tas', 26, TUM, .35, [.7, 1.3]); serp('cakil', 14, TUM, .45);
const CICEK = ['papatya', 'gelincik', 'lavanta', 'sari-cicek'], cicekYer = [];
for (let i = 0; i < 45; i++) { const yakin = i < 25, cx = yakin ? -22 + rnd() * 55 : -45 + rnd() * 95, cz = yakin ? -10 + rnd() * 50 : -45 + rnd() * 95; for (let k = 0; k < 4; k++) { const ad = CICEK[(i + k) % 4], x = cx + (rnd() - .5) * 4, z = cz + (rnd() - .5) * 4; if (bosMu(x, z, .45)) { dolu.push([x, z, .45]); yerlestir(ad, x, z, .8 + rnd() * .4, rnd() < .5); cicekYer.push([x, z]); } } }
// gölet: nilüferler suyun üstünde, kamışlar ve taşlar kıyıda
for (const [a, r, b] of [[.4, .45, .9], [2.2, .55, 1], [3.6, .35, .8], [5.2, .6, 1.1]]) { const n = yerlestir('nilufer', 4 + Math.cos(a) * 4 * r * 1.35, 14 + Math.sin(a) * 4 * r, b); n.center.set(.5, .35); n.position.y = .05; }
for (const [a, ad, b] of [[3.3, 'kamis', 1], [3.75, 'kamis', .85], [5.6, 'kamis', 1.1], [1.2, 'kiyi-tas', 1], [4.6, 'kiyi-tas', .9], [.2, 'kamis', .9]]) { const x = 4 + Math.cos(a) * 4.5 * 1.35, z = 14 + Math.sin(a) * 4.5; yerlestir(ad, x, z, b, a > 3); dolu.push([x, z, 1]); }
serp('ot', 90, [-25, 35, -12, 45], .25, [.7, 1.3]); serp('ot', 110, TUM, .25, [.7, 1.3]); serp('tas', 14, [-25, 35, -12, 45], .35); serp('cali', 10, [-25, 35, -12, 45], .8); serp('ot-uzun', 30, TUM, .5, [.8, 1.2]); serp('mantar', 10, TUM, .3);

// canlılar: iki kareyle kanat çırpar, kendi yollarında dolaşırlar
const CANLI = [];
function canli(adA, adB, boy, x, z, tur) {
  const m = new THREE.SpriteMaterial({ map: susDoku(adA), transparent: true, alphaTest: .05 }), s = new THREE.Sprite(m);
  s.center.set(.5, .5); s.scale.set(boy, boy, 1); s.renderOrder = 9; scene.add(s);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(boy * .7, boy * .35).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: golgeDoku, transparent: true, depthWrite: false, opacity: .5 })); scene.add(g);
  const c = { s, g, m, A: susDoku(adA), B: adB && susDoku(adB), x, z, hx: x, hz: z, boy, tur, t: rnd() * 10, bekle: 0, ucuyor: tur !== 'serce' && tur !== 'ugur' };
  CANLI.push(c); return c;
}
const cicekSec = () => cicekYer[(rnd() * cicekYer.length) | 0] || [0, 20];
for (let i = 0; i < 8; i++) { const [x, z] = cicekSec(); canli(i % 2 ? 'kel-sari-a' : 'kel-mavi-a', i % 2 ? 'kel-sari-b' : 'kel-mavi-b', .42, x, z, 'kelebek'); }
for (let i = 0; i < 5; i++) { const [x, z] = cicekSec(); canli('ari-a', 'ari-b', .34, x, z, 'ari'); }
for (let i = 0; i < 2; i++) { const [x, z] = cicekSec(); canli('ugur', null, .2, x + .5, z + .4, 'ugur'); }
for (let i = 0; i < 4; i++) { let x, z; do { x = -40 + rnd() * 80; z = -30 + rnd() * 70; } while (!bosMu(x, z, .3)); canli('serce', null, .5, x, z, 'serce'); }
function hedefSec(c) {
  if (c.tur === 'serce') { let x, z, d = 0; do { x = c.x + (rnd() - .5) * 24; z = c.z + (rnd() - .5) * 24; } while (!bosMu(x, z, .2) && d++ < 30); c.hx = x; c.hz = z; c.ucuyor = true; return; }
  if (c.tur === 'ugur') { const a = rnd() * 6.28; c.hx = c.x + Math.cos(a) * .8; c.hz = c.z + Math.sin(a) * .8; return; }
  const [x, z] = rnd() < .7 ? cicekSec() : [c.x + (rnd() - .5) * 8, c.z + (rnd() - .5) * 8]; c.hx = x; c.hz = z;
}
CANLI.forEach(hedefSec);
const saat = new THREE.Clock();
function canlilar(dt) {
  for (const c of CANLI) {
    c.t += dt; const dx = c.hx - c.x, dz = c.hz - c.z, d = Math.hypot(dx, dz);
    const hiz = { kelebek: 1.4, ari: 2, serce: 5, ugur: .12 }[c.tur];
    if (c.bekle > 0) { c.bekle -= dt; if (c.bekle <= 0) hedefSec(c); }
    else if (d < .15) { c.bekle = { kelebek: 1.5 + rnd() * 3, ari: 1 + rnd() * 2, serce: 4 + rnd() * 8, ugur: 1 + rnd() * 3 }[c.tur]; if (c.tur === 'serce') { c.ucuyor = false; c.m.map = c.A; } }
    else { const k = Math.min(1, hiz * dt / d), sal = c.tur === 'kelebek' ? Math.sin(c.t * 3) * .6 : c.tur === 'ari' ? Math.sin(c.t * 7) * .3 : 0;
      c.x += dx * k + (-dz / d) * sal * dt; c.z += dz * k + (dx / d) * sal * dt; if (Math.abs(dx) > .05) c.s.scale.x = Math.abs(c.s.scale.x) * ((dx - dz) > 0 ? -1 : 1); }
    let y = 0;
    if (c.tur === 'kelebek') { y = .9 + Math.sin(c.t * 2.1) * .25; c.m.map = (c.t * 9 | 0) % 2 ? c.B : c.A; }
    else if (c.tur === 'ari') { y = .7 + Math.sin(c.t * 4) * .1; c.m.map = (c.t * 24 | 0) % 2 ? c.B : c.A; }
    else if (c.tur === 'serce') { if (c.ucuyor && c.bekle <= 0) { const ilerleme = Math.min(1, d / 6); y = .2 + 1.6 * Math.sin(Math.min(1, ilerleme) * Math.PI * .5); c.m.map = susDoku((c.t * 10 | 0) % 2 ? 'serce-ucus-a' : 'serce-ucus-b'); } else { y = .25 + (c.bekle > 0 && (c.t % 2.2) < .12 ? .12 : 0); c.m.map = c.A; } }
    else y = .1;
    c.s.position.set(c.x, y, c.z); c.g.position.set(c.x + y * .5, .04, c.z + y * .5); c.g.material.opacity = .5 / (1 + y);
  }
}

// ---------------- dokunma: sürükle gez, iki parmak / tekerlek yakınlaş ----------------
const dokunus = new Map(); let ilkMesafe = 0, ilkZum = zum;
canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); dokunus.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (dokunus.size === 2) { const [a, b] = [...dokunus.values()]; ilkMesafe = Math.hypot(a.x - b.x, a.y - b.y); ilkZum = zum; } });
canvas.addEventListener('pointermove', (e) => {
  const o = dokunus.get(e.pointerId); if (!o) return;
  if (dokunus.size === 1) { const k = zum / innerHeight, dx = (e.clientX - o.x) * k, dy = (e.clientY - o.y) * k;
    const sag = new THREE.Vector3(1, 0, -1).normalize(), ileri = new THREE.Vector3(-1, 0, -1).normalize();
    hedef.addScaledVector(sag, -dx).addScaledVector(ileri, dy / Math.sin(Math.PI / 6)); kameraKur(); }
  o.x = e.clientX; o.y = e.clientY;
  if (dokunus.size === 2) { const [a, b] = [...dokunus.values()]; zum = Math.min(60, Math.max(8, ilkZum * ilkMesafe / Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)))); kameraKur(); }
});
const birak = (e) => dokunus.delete(e.pointerId); canvas.addEventListener('pointerup', birak); canvas.addEventListener('pointercancel', birak);
canvas.addEventListener('wheel', (e) => { zum = Math.min(60, Math.max(8, zum * (e.deltaY > 0 ? 1.1 : .9))); kameraKur(); }, { passive: true });

document.getElementById('liste').innerHTML = `<b>Yeni görseller:</b> zemin ${kullanildi.join(', ')} · su W01–W06 · ${Object.keys(dokuOnbellek).length} süs ve canlı<br>Binalar şimdilik eski resimler (yer tutucu). Kayıt: ${localStorage.getItem('pk_db') ? 'senin krallığın (sadece okunuyor)' : 'örnek krallık'}`;
window.__pk2 = { scene, cam, hedef, kameraKur, setZum: (z) => { zum = z; kameraKur(); } };
boyut();
renderer.setAnimationLoop(() => { suAkis(saat.elapsedTime); canlilar(Math.min(.05, saat.getDelta())); renderer.render(scene, cam); });
