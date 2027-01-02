// v178: Blender'da yapılan binalar, gemiler, ağaçlar ve kıyı süsleri (img/3d/*.glb, hepsi tek dokuyu kullanır: img/3d/atlas.webp).
// Kodla yapılan modeller yerinde durur; Blender modeli inince üstüne giydirilir. İnmezse ya da hafif ayarda eski görünüm kalır.
import * as THREE from 'three';
import { KAR } from './grafik.js?v=196';
import { yilbasi } from './yilEko.js?v=196';
const KABART = 1; // kabartmanın gücü
const S = '?k=1', YK = { petek: 2, kazi: 2 }, DOSYA = ['doga', 'liman', 'balikci', 'basak', 'tomruk', 'petek', 'cevher', 'ocak', 'kervan', 'pence', 'kale', 'meydan', 'karakol', 'kedi', 'dusman', 'cesit'], L = {}, MAT = {}; let ist = null, hata = 0, tamam = false, acik = true;
const CANLI = new Set(['kedi', 'dusman', 'cesit', 'yilbasi', 'dost', 'zindan', 'minik', 'tombala', 'av', 'akv', 'kilic', 'turist', 'tatil', 'ejder', 'ejyuva']);
// v187: kabartma dokusu: taş derzi, kiremit, tuğla ve ahşap ışığı gerçek girinti gibi yakalar (inmezse düz görünüm kalır)
function malzeme(kb) {
  if (kb) { kb.flipY = false; kb.anisotropy = 2; }
  const t = new THREE.TextureLoader().load('img/3d/atlas.webp' + S); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  for (const ad of ['doku', 'isik', 'kumas', 'canli']) { const m = MAT[ad] = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: .8, metalness: 0, side: ad === 'kumas' || ad === 'canli' ? THREE.DoubleSide : THREE.FrontSide }); if (ad === 'isik') { m.emissive.set(0xffffff); m.emissiveMap = t; m.emissiveIntensity = .5; }
    if (kb && ad === 'doku') { m.normalMap = kb; m.normalScale.set(KABART, KABART); }
    m.clone = function () { const c = THREE.MeshStandardMaterial.prototype.clone.call(this); c.onBeforeCompile = this.onBeforeCompile; c.clone = this.clone; return c; };
    const kr = ad === 'doku' || ad === 'kumas'; m.customProgramCacheKey = () => 'b3' + kr; // kar binaların ve ağaçların üstüne yağar, kedilerle düşmanlara yağmaz
    m.onBeforeCompile = (sh) => { if (kr) { sh.uniforms.kar = KAR; sh.fragmentShader = 'uniform float kar;\n' + sh.fragmentShader.replace('#include <lights_physical_fragment>', 'if(kar>.01){ vec3 kp=cameraPosition-vViewPosition*mat3(viewMatrix); float ky=inverseTransformDirection(nonPerturbedNormal,viewMatrix).y; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.92,.98),kar*max(.80*smoothstep(.42,.60,ky)*smoothstep(.34,.60,sin(kp.x*1.9+sin(kp.z*2.3)*1.3)*sin(kp.z*1.7+sin(kp.x*1.3+kp.y*2.)*1.4)),.34*smoothstep(.80,.95,ky))); }\n#include <lights_physical_fragment>'); } sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb*=vColor*vColor*1.14;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_EMISSIVEMAP\n totalEmissiveRadiance*=vColor*vColor;\n#endif').replace('#include <opaque_fragment>', 'float kn=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.); outgoingLight+=kn*(.35+.65*saturate(normal.y))*vec3(1.,.9,.72)*(.05+.20*diffuseColor.rgb);\n#include <opaque_fragment>'); }; }
}
// gölge için sade üçgen listesi: köşeler küçük küplere toplanır, aynı geometrinin dizinine eklenir; gölge çizilirken yalnız o bölüm kullanılır
function golgeEk(g, olc = 1) {
  const p = g.attributes.position, I = g.index; if (!I || g.userData.gol || I.count < 900) return; g.boundingSphere ?? g.computeBoundingSphere(); const h = Math.min(.17, Math.max(.075, g.boundingSphere.radius * olc / 22)) / olc, n = p.count, R = new Uint32Array(n), H = new Map(), S = [], G = new Set();
  for (let i = 0; i < n; i++) { const k = (Math.floor(p.getX(i) / h) + 2048) * 16777216 + (Math.floor(p.getY(i) / h) + 2048) * 4096 + Math.floor(p.getZ(i) / h) + 2048, v = H.get(k); if (v === undefined) { H.set(k, i); R[i] = i; } else R[i] = v; }
  for (let i = 0; i < I.count; i += 3) { const a = R[I.getX(i)], b = R[I.getX(i + 1)], c = R[I.getX(i + 2)]; if (a === b || b === c || a === c) continue; const m = Math.min(a, b, c), y = Math.max(a, b, c), k = (m * 131072 + (a + b + c - m - y)) * 131072 + y; if (G.has(k)) continue; G.add(k); S.push(a, b, c); }
  const N = new (n < 65536 ? Uint16Array : Uint32Array)(I.count + S.length); N.set(I.array); N.set(S, I.count); g.setIndex(new THREE.BufferAttribute(N, 1)); g.setDrawRange(0, I.count); g.userData.gol = [I.count, S.length];
}
const golOn = (r, o, c, sc, g) => { const u = g.userData.gol; if (u) g.setDrawRange(u[0], u[1]); }, golSon = (r, o, c, sc, g) => { const u = g.userData.gol; if (u) g.setDrawRange(0, u[0]); };
const golBag = (m, olc) => { golgeEk(m.geometry, olc); m.onBeforeShadow = golOn; m.onAfterShadow = golSon; };
// dosyalar sırayla iner; oyun açılırken yükü bölünür
let okuyan = null; const oku = async (d) => { const g = await okuyan.loadAsync(`img/3d/${d}.glb?k=${YK[d] || 1}`); for (const o of [...g.scene.children]) { o.traverse((m) => { if (m.isMesh) { const n = m.material.name; if (n[0] === 'p' && n[1] === '_') o.userData.pal = m.userData.pal = n[2]; m.material = CANLI.has(d) && n !== 'isik' ? MAT.canli : MAT[n] || MAT.doku; m.castShadow = m.receiveShadow = true; m.geometry.userData.ortak = true; golBag(m, o.scale.x); } }); L[o.name] = o; } };
let ilk = null; const basla = () => ilk ??= import('../lib/gltf.min.js').then(async (G) => { if (!MAT.doku) { const kb = await new THREE.TextureLoader().loadAsync('img/3d/kabartma.webp' + S).catch(() => null); if (!MAT.doku) malzeme(kb); } okuyan = new G.GLTFLoader(); }).catch((e) => { ilk = null; throw e; });
const yukle = () => ist ??= basla().then(async () => { for (const d of [...DOSYA, ...(yilbasi() ? ['yilbasi'] : [])]) await oku(d); tamam = true; })
  .catch((e) => { ist = null; if (++hata === 1) window.pkHata?.(e, 'blender3d'); });
// yalnız gereken oyuncuda inen ek dosya: ana modeller bittikten sonra iner, içinden istenen modelin kopyası döner
const EK = {}; export const ekModel = async (dosya, ad) => { await basla(); if (!L[ad]) await (EK[dosya] ??= oku(dosya).catch((e) => { delete EK[dosya]; throw e; })); return L[ad] ? klon(L[ad]) : null; };
// çağa göre renk değiştiren parçalar (sur, kapı, kale, bayrak): duvar, çatı ve kuşak renkleri paletten; hepsi tek geometride birleşir
const BOYA = new Map(), KAT = { w: [1.02, 0], W: [2.7, 0], t: [1.1], r: [1.55], f: [1.15], d: [1.15], b: [1.1], e: [1], v: [1.25], x: [1.25] };
// hayvan ve kedi kürkü: köşe rengi üç kürk renginin (kürk a, karın c, çizgi k) ağırlığını taşır
const hz = (ad) => ad.split('+').every((a) => L[a] || a === 'bos'), _r = [0, 1, 2].map(() => new THREE.Color());
function boyali(ad, Q) {
  const im = JSON.stringify(Q); let B = BOYA.get(im); if (!B) BOYA.set(im, B = {}); if (!B[ad]) { const R = { doku: [], isik: [] }; for (const a of ad.split('+')) { L[a].updateMatrixWorld(true); L[a].traverse((m) => { if (m.isMesh) R[m.material === MAT.isik ? 'isik' : 'doku'].push(m); }); }
    B[ad] = Object.entries(R).filter(([, A]) => A.length).map(([k, A]) => { let n = 0, t = 0; for (const m of A) { n += m.geometry.attributes.position.count; t += m.geometry.drawRange.count === Infinity ? m.geometry.index.count : m.geometry.drawRange.count; } const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), K = new Float32Array(n * 3), I = new Uint32Array(t), v = new THREE.Vector3(), nm = new THREE.Matrix3(), c = new THREE.Color(); let o = 0, j = 0;
      for (const m of A) { const g = m.geometry, a = g.attributes, e = m.userData.pal; nm.getNormalMatrix(m.matrixWorld); const kr = e === 'k'; if (kr) [Q.a, Q.c, Q.k].forEach((h, i) => _r[i].set(h ?? 0xffffff).multiplyScalar(1.12)); if (e && !kr) { c.set([].concat(Q[e.toLowerCase()] ?? 0xffffff)[0]).multiplyScalar(KAT[e][0]); c.setRGB(Math.sqrt(c.r), Math.sqrt(c.g), Math.sqrt(c.b), THREE.LinearSRGBColorSpace); } else c.setRGB(1, 1, 1, THREE.LinearSRGBColorSpace);
        for (let i = 0; i < a.position.count; i++) { v.fromBufferAttribute(a.position, i).applyMatrix4(m.matrixWorld).toArray(P, (o + i) * 3); v.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize().toArray(N, (o + i) * 3); U[(o + i) * 2] = a.uv.getX(i); U[(o + i) * 2 + 1] = a.uv.getY(i); if (kr) { const x = a.color.getX(i) ** 2, y = a.color.getY(i) ** 2, z = a.color.getZ(i) ** 2, [A, C, D] = _r; K[(o + i) * 3] = Math.sqrt(x * A.r + y * C.r + z * D.r); K[(o + i) * 3 + 1] = Math.sqrt(x * A.g + y * C.g + z * D.g); K[(o + i) * 3 + 2] = Math.sqrt(x * A.b + y * C.b + z * D.b); continue; } K[(o + i) * 3] = a.color.getX(i) * c.r; K[(o + i) * 3 + 1] = a.color.getY(i) * c.g; K[(o + i) * 3 + 2] = a.color.getZ(i) * c.b; }
        for (let i = 0, z = g.userData.gol?.[0] ?? g.index.count; i < z; i++) I[j++] = g.index.getX(i) + o; o += a.position.count; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(K, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); g.userData.ortak = true; return [g, k === 'isik' ? MAT.isik : A[0].material === MAT.canli ? MAT.canli : MAT.kumas]; }); }
  const G = new THREE.Group(); for (const [g, m] of B[ad]) { const q = new THREE.Mesh(g, m); golBag(q); q.castShadow = q.receiveShadow = true; G.add(q); } return G;
}
const DUZ = {}, kop = (ad, u) => (ad === 'bos' ? new THREE.Group() : ad.includes('+') || L[ad].userData.pal || u?.b3c ? boyali(ad, u?.b3c || DUZ) : klon(L[ad])), klon = (o) => { const c = o.clone(); c.traverse((m) => { if (m.isMesh) golBag(m); }); return c; };
// vurulunca beyaz parlayan düşman: eski malzemenin parlaması Blender malzemesinin kopyasına aktarılır
const PAR = new WeakMap(); function parla(q, kod) { if (q.material === MAT.isik) return; let c = PAR.get(kod); if (!c) { PAR.set(kod, c = q.material.clone()); c.emissiveIntensity = 0; } q.material = c; q.onBeforeRender = () => { c.emissive.copy(kod.emissive); c.emissiveIntensity = kod.emissiveIntensity; }; }
// kendi Blender karşılığı olan alt parçalar (rütbe süsü gibi) ayrıca giydirilir
const b3Alt = (o, m) => { for (let q = o; q && q !== m; q = q.parent) if (q.userData.b3) return true; return false; };
// m: kodla yapılmış model; ad: Blender dosyasındaki karşılığı. Tabela, cam ve su gibi dokulu ya da saydam parçalar yerinde kalır.
export function giydir3(m, ad, v) {
  if (!m) return; const u = m.userData; v = !!v && !!(u.y3g || hz(ad) || (u.b3yer && L[u.b3yer[0]?.[0]])); if (!!u.y3 === v) return; u.y3 = v;
  if (!u.y3g) { if (u.b3yer) { u.y3g = new THREE.Group(); for (const [a, x, z] of u.b3yer) { const q = kop(a, u), g = new THREE.Group(); g.position.set(x, 0, z); g.add(q); u.y3g.add(g); } m.add(u.y3g); u.y3a = [m]; u.y3g.visible = v; m.layers.set(31); return; } u.y3a = []; m.traverse((o) => { if (o.isMesh && !o.material.map && !(o.material.transparent && o.material.opacity < 1) && (o === m || !b3Alt(o, m))) u.y3a.push(o); }); u.y3g = kop(ad, u); if (u.b3o) { const g = new THREE.Group(); g.add(u.y3g); g.scale.setScalar(u.b3o); u.y3g = g; } if (m.isMesh) { const e = m.material, f = e.emissive?.getHex() === 0xffffff && !e.map; u.y3g.traverse((q) => { if (!q.isMesh) return; q.castShadow = m.castShadow && (q.geometry.boundingSphere ?? (q.geometry.computeBoundingSphere(), q.geometry.boundingSphere)).radius * q.scale.x * (u.b3o || 1) > .27; if (f) parla(q, e); }); /* kol, bacak, silah gibi ufak parçalar ayrıca gölge çizmez */ } m.add(u.y3g); }
  u.y3g.visible = v; for (const o of u.y3a) o.layers.set(v ? 31 : 0);
}
// parça parça kurulan modeller (inek, at, araba, hayvanlar, rütbe süsleri): yapan kod parçayı adıyla işaretler; Blender modeli hazırsa hemen, değilse inince giydirilir
// ek dosyadaki model inince giydirilen parça (inşaat aşamaları gibi az kişinin gördükleri)
export const ekIsaret = (m, dosya, ad) => { ekModel(dosya, ad).then((o) => { if (o) isaret(m, ad); }, () => { /* eski görünüm kalır */ }); return m; };
export function isaret(m, ad) { m.userData.b3 = ad; if (tamam && acik) giydir3(m, ad, true); return m; }
function tara(s, v) { const Q = []; s.traverse((o) => { if (o.userData.b3) Q.push(o); }); for (const o of Q) giydir3(o, o.userData.b3, v); }
// tek parça doğa modeli: ağaç, çalı, kaya (konumu çözülmüş geometri)
const GEO = {}, geoL = (ad) => { if (GEO[ad]) return GEO[ad]; const o = L[ad], R = []; if (!o) return R; o.updateMatrixWorld(true); o.traverse((m) => { if (!m.isMesh) return; const g = m.geometry.clone(), p = g.attributes.position, n = g.attributes.normal, P = new Float32Array(p.count * 3), N = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { P.set([p.getX(i), p.getY(i), p.getZ(i)], i * 3); N.set([n.getX(i), n.getY(i), n.getZ(i)], i * 3); } g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.applyMatrix4(m.matrixWorld); g.computeBoundingSphere(); g.userData.ortak = true; R.push({ g, mat: m.material }); }); return (GEO[ad] = R); }, geo = (ad) => geoL(ad)[0].g;
const sec = (x, z, n) => { const k = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return Math.floor((k - Math.floor(k)) * n); }, AGAC = [0, 0, 2, 2, 1, 0, 2, 3];
const dogaAd = (tur, x, z) => (tur === 'agac' ? 'agac' + AGAC[sec(x, z, 8)] : tur + sec(x, z, 3));
// aynı modelden çok sayıda: H = 'ad|bölge' -> [{ x, z, s, a }]
function topluca(H) {
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), g = new THREE.Group();
  for (const [k, A] of H) for (const { g: gm, mat } of geoL(k.split('|')[0])) { const im = new THREE.InstancedMesh(gm, mat, A.length); golBag(im); im.castShadow = im.receiveShadow = true; A.forEach((c, i) => { q.setFromAxisAngle(Y, c.a); M.compose(new THREE.Vector3(c.x, 0, c.z), q, new THREE.Vector3(c.s, c.s, c.s)); if (c.yok) M.makeScale(0, 0, 0); im.setMatrixAt(i, M); c.im = im; c.i = i; }); im.computeBoundingSphere(); g.add(im); }
  return g;
}
const obek = (H, ad, c, d = 24) => { const k = `${ad}|${Math.floor(c.x / d)},${Math.floor(c.z / d)}`; (H.get(k) || H.set(k, []).get(k)).push(c); };
function doga(W, v) {
  if (W._b3 === v || !tamam) return; W._b3 = v;
  for (const m of [...(W.trees || []), ...(W.rocks || [])]) { const u = m.userData, t = u.tur; if (!t) continue; if (v) { u.esk ??= [m.geometry, m.material]; m.geometry = geo(dogaAd(t, m.position.x, m.position.z)); golBag(m); m.material = MAT.kumas; } else if (u.esk) [m.geometry, m.material] = u.esk; }
  // çalılar ve kenar ormanları: 24 birimlik bölgeler hâlinde, aynı modelden tek seferde çizilir
  if (v && !W._b3g) { const H = new Map(); for (const c of W._calP || []) { c.a = c.x * 7; c.s = .95 + sec(c.z, c.x, 5) * .08; obek(H, dogaAd('cali', c.x, c.z), c); } for (const c of W._orman || []) obek(H, dogaAd(c.tur, c.x, c.z), c); W.scene.add(W._b3g = topluca(H)); }
  if (v && !W._b3kr && W.kristaller && L.kristal0) { const H = new Map(); for (const k of W.kristaller) { const x = k.position.x, z = k.position.z; obek(H, 'kristal' + sec(x, z, 3), { x, z, s: .85 + sec(z, x, 5) * .1, a: x * 5 }); } W.scene.add(W._b3kr = topluca(H)); }
  if (W._b3kr) W._b3kr.visible = v; if (W.kristalM && L.kristaldag) giydir3(W.kristalM, 'kristaldag', v);
  if (W._b3g) W._b3g.visible = v; for (const m of W._calM || []) m.visible = !v; for (const m of W._ormanM || []) m.visible = !v;
}
const AYNI = 'arici meyve cay bag tasocagi demir kmaden anit demirci tugla cam kuyumcu cini akademi kervansaray postane banka vergid hamam terzi iksir salon kisla okcu revir topcu surlar talimhane kusatma zindan gozcu yardimci'.split(' ');
const BINA = { ...Object.fromEntries(AYNI.map((a) => [a, a])), balikci: 'kulube', gozlem: 'gozlem', liman: 'rihtim', degirmen: 'degirmen', ahir: 'ahir', karakol: (b) => (b.lv < 10 ? 'karakol' : 'karakol2'), kumes: 'kumes', oduncu: 'oduncu', kereste: 'kereste', pazar: (b) => (b.lv < 8 ? 'pazar1' : 'pazar2'), suthane: 'suthane', firin: 'firin', kasap: 'kasap', kedievi: (b) => 'kedievi' + (b.lv < 4 ? 0 : b.lv < 8 ? 1 : b.lv < 15 ? 2 : b.lv < 28 ? 3 : 4), depo: (b, c) => (c < 4 ? 'depo' : b.lv < 8 ? 'depob0' : 'depob1'), tarla: (b) => 'tarla' + Math.max(1, Math.min(b.lv, 3)) }; // oyundaki bina -> Blender modeli
export const Blender3 = {
  // yol kenarındaki bank, fener, fıçı, çömlek ve çalılar (cevre.js her yeniden kurduğunda listesini verir)
  b3Cevre(v) {
    const C = this._cv; if (!C || !L.bank) return; if (v && !C.b3) { const H = new Map(); for (const c of C.liste) obek(H, c.ad === 'cali' ? 'cali' + sec(c.x, c.z, 3) : c.ad, c, 32); C.push(C.b3 = topluca(H)); this.scene.add(C.b3); }
    if (C.b3 && C.b3v !== v) { C.b3v = v; C.b3.visible = v; for (const m of C.eski) m.visible = !v; }
  },
  b3Degirmen(r, v) { const u = r.mesh.userData; if (u.kanat) u.kanat.visible = !!u.y3; if (!u.y3) { this._b3k = null; return; } if (!u.kanat && L.kanat) { const k = u.kanat = new THREE.Group(); k.position.set(0, 3.35, 1.12); k.rotation.x = -.06; const d = new THREE.Group(); d.add(L.kanat.clone()); k.add(d); r.mesh.add(k); u.don = d; } this._b3k = u.don; },
  b3Ekin(C, v) { const u = C.userData; if (!!u.y3 === v || !geoL(u.kind).length) return; u.y3 = v; const im = u.im; if (v) { u.esk ??= [im.geometry, im.material]; im.geometry = geo(u.kind); golBag(im); im.material = MAT.canli; im.receiveShadow = true; } else [im.geometry, im.material] = u.esk; for (const o of C.children) if (o !== im) o.visible = !v; },
  b3Tick(dt) {
    if (this._b3k) this._b3k.rotation.z -= dt * .55; // yel değirmeninin kanatları döner
    if ((this._b3t = (this._b3t ?? 1.5) - dt) > 0) return; this._b3t = 1; const v = !this.hafif, W = this.world; if (v && hata < 3) yukle(); if (!v && !ist) return;
    doga(W, v); giydir3(W.golSus, 'golsus', v); giydir3(W.adaM, 'adalar', v); if (L.sahil) { if (!W._sahil) W.scene.add(W._sahil = klon(L.sahil)); W._sahil.visible = v; }
    if (tamam && this._b3v !== v) { this._b3v = acik = v; tara(W.scene, v); }
    for (const r of this.bm.values()) { const a = BINA[r.t]; if (!r.mesh || !a) continue; giydir3(r.mesh, typeof a === 'string' ? a : a(r, this.eco.w.castle), v); if (r.t === 'degirmen') this.b3Degirmen(r, v); if (r.t === 'tarla' && r.crop) this.b3Ekin(r.crop, v); }
    if (this._mr?.[1]) { giydir3(this._mr[1], 'mera', v); if (L.mera) this._mr[0].visible = !v; }
    const D = this._lmn; if (D) { for (const m of D.B) giydir3(m, m.userData.ad, v); D.A.forEach((m, i) => giydir3(m, 'sandal' + i, v)); } giydir3(this.tgemiM, 'tuccar', v); giydir3(W.gemiM, 'sefer', v);
    giydir3(this._oe?.m, 'oyunevi', v); this.b3Cevre(v); if (this._ae?.m) { giydir3(this._ae.m, 'akvaryum', v); giydir3(this._ae.b, 'akvbalik', v); }
  },
};
