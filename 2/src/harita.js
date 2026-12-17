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
function serit(noktalar, gen, y = .02) {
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

// ---------------- su (şimdilik düz renk; W dokuları gelince değişecek) ----------------
const golet = new THREE.Mesh(new THREE.CircleGeometry(4, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x4fb3d8 })); golet.scale.set(1.35, 1, 1); golet.position.set(4, .03, 14); scene.add(golet);
const deniz = new THREE.Shape(); deniz.moveTo(-YARI, kiyi(-YARI)); for (let x = -YARI; x <= YARI; x += 2) deniz.lineTo(x, kiyi(x)); deniz.lineTo(YARI, YARI + 40); deniz.lineTo(-YARI, YARI + 40);
const denizM = new THREE.Mesh(new THREE.ShapeGeometry(deniz).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x3a9ad0, side: THREE.DoubleSide })); denizM.position.y = .03; scene.add(denizM);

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

document.getElementById('liste').innerHTML = `<b>Kullanılan yeni görseller:</b> ${kullanildi.join(', ')}<br>Binalar şimdilik eski resimler (yer tutucu). Kayıt: ${localStorage.getItem('pk_db') ? 'senin krallığın (sadece okunuyor)' : 'örnek krallık'}`;
window.__pk2 = { scene, cam, hedef, kameraKur, setZum: (z) => { zum = z; kameraKur(); } };
boyut();
renderer.setAnimationLoop(() => renderer.render(scene, cam));
