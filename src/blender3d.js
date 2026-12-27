// v178: Blender'da yapılan binalar, gemiler, ağaçlar ve kıyı süsleri (img/3d/*.glb, hepsi tek dokuyu kullanır: img/3d/atlas.webp).
// Kodla yapılan modeller yerinde durur; Blender modeli inince üstüne giydirilir. İnmezse ya da hafif ayarda eski görünüm kalır.
import * as THREE from 'three';
const S = '?k=1', DOSYA = ['doga', 'liman', 'balikci'], L = {}, MAT = {}; let ist = null, hata = 0;
function malzeme() {
  const t = new THREE.TextureLoader().load('img/3d/atlas.webp' + S); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  for (const ad of ['doku', 'isik', 'kumas']) { const m = MAT[ad] = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: .8, metalness: 0, side: ad === 'kumas' ? THREE.DoubleSide : THREE.FrontSide }); if (ad === 'isik') { m.emissive.set(0xffffff); m.emissiveMap = t; m.emissiveIntensity = .5; }
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb*=vColor*vColor;').replace('#include <opaque_fragment>', 'float kn=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.); outgoingLight+=kn*(.35+.65*saturate(normal.y))*vec3(1.,.9,.72)*(.05+.20*diffuseColor.rgb);\n#include <opaque_fragment>'); }; }
}
// dosyalar sırayla iner; oyun açılırken yükü bölünür
const yukle = () => ist ??= import('../lib/gltf.min.js').then(async (G) => { if (!MAT.doku) malzeme(); const y = new G.GLTFLoader(); for (const d of DOSYA) { const g = await y.loadAsync(`img/3d/${d}.glb${S}`); for (const o of [...g.scene.children]) { o.traverse((m) => { if (m.isMesh) { m.material = MAT[m.material.name] || MAT.doku; m.castShadow = m.receiveShadow = true; m.geometry.userData.ortak = true; } }); L[o.name] = o; } } })
  .catch((e) => { ist = null; if (++hata === 1) window.pkHata?.(e, 'blender3d'); });
// m: kodla yapılmış model; ad: Blender dosyasındaki karşılığı. Tabela, cam ve su gibi dokulu ya da saydam parçalar yerinde kalır.
export function giydir3(m, ad, v) {
  if (!m) return; const u = m.userData; v = !!v && !!(u.y3g || L[ad]); if (!!u.y3 === v) return; u.y3 = v;
  if (!u.y3g) { u.y3a = []; m.traverse((o) => { if (o.isMesh && !o.material.map && !(o.material.transparent && o.material.opacity < 1)) u.y3a.push(o); }); u.y3g = L[ad].clone(); m.add(u.y3g); }
  u.y3g.visible = v; for (const o of u.y3a) o.layers.set(v ? 31 : 0);
}
// tek parça doğa modeli: ağaç, çalı, kaya (konumu çözülmüş geometri)
const GEO = {}, geoL = (ad) => { if (GEO[ad]) return GEO[ad]; const o = L[ad], R = []; if (!o) return R; o.updateMatrixWorld(true); o.traverse((m) => { if (!m.isMesh) return; const g = m.geometry.clone(), p = g.attributes.position, n = g.attributes.normal, P = new Float32Array(p.count * 3), N = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { P.set([p.getX(i), p.getY(i), p.getZ(i)], i * 3); N.set([n.getX(i), n.getY(i), n.getZ(i)], i * 3); } g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.applyMatrix4(m.matrixWorld); g.computeBoundingSphere(); g.userData.ortak = true; R.push({ g, mat: m.material }); }); return (GEO[ad] = R); }, geo = (ad) => geoL(ad)[0].g;
const sec = (x, z, n) => { const k = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return Math.floor((k - Math.floor(k)) * n); }, AGAC = [0, 0, 2, 2, 1, 0, 2, 3];
const dogaAd = (tur, x, z) => (tur === 'agac' ? 'agac' + AGAC[sec(x, z, 8)] : tur + sec(x, z, 3));
// aynı modelden çok sayıda: H = 'ad|bölge' -> [{ x, z, s, a }]
function topluca(H) {
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), g = new THREE.Group();
  for (const [k, A] of H) for (const { g: gm, mat } of geoL(k.split('|')[0])) { const im = new THREE.InstancedMesh(gm, mat, A.length); im.castShadow = im.receiveShadow = true; A.forEach((c, i) => { q.setFromAxisAngle(Y, c.a); M.compose(new THREE.Vector3(c.x, 0, c.z), q, new THREE.Vector3(c.s, c.s, c.s)); if (c.yok) M.makeScale(0, 0, 0); im.setMatrixAt(i, M); c.im = im; c.i = i; }); im.computeBoundingSphere(); g.add(im); }
  return g;
}
const obek = (H, ad, c, d = 24) => { const k = `${ad}|${Math.floor(c.x / d)},${Math.floor(c.z / d)}`; (H.get(k) || H.set(k, []).get(k)).push(c); };
function doga(W, v) {
  if (W._b3 === v || !L.kaya0) return; W._b3 = v;
  for (const m of [...(W.trees || []), ...(W.rocks || [])]) { const u = m.userData, t = u.tur; if (!t) continue; if (v) { u.esk ??= [m.geometry, m.material]; m.geometry = geo(dogaAd(t, m.position.x, m.position.z)); m.material = MAT.kumas; } else if (u.esk) [m.geometry, m.material] = u.esk; }
  // çalılar ve kenar ormanları: 24 birimlik bölgeler hâlinde, aynı modelden tek seferde çizilir
  if (v && !W._b3g) { const H = new Map(); for (const c of W._calP || []) { c.a = c.x * 7; c.s = .95 + sec(c.z, c.x, 5) * .08; obek(H, dogaAd('cali', c.x, c.z), c); } for (const c of W._orman || []) obek(H, dogaAd(c.tur, c.x, c.z), c); W.scene.add(W._b3g = topluca(H)); }
  if (W._b3g) W._b3g.visible = v; for (const m of W._calM || []) m.visible = !v; for (const m of W._ormanM || []) m.visible = !v;
}
const BINA = { balikci: 'kulube', gozlem: 'gozlem', liman: 'rihtim' }; // oyundaki bina -> Blender modeli
export const Blender3 = {
  // yol kenarındaki bank, fener, fıçı, çömlek ve çalılar (cevre.js her yeniden kurduğunda listesini verir)
  b3Cevre(v) {
    const C = this._cv; if (!C || !L.bank) return; if (v && !C.b3) { const H = new Map(); for (const c of C.liste) obek(H, c.ad === 'cali' ? 'cali' + sec(c.x, c.z, 3) : c.ad, c, 32); C.push(C.b3 = topluca(H)); this.scene.add(C.b3); }
    if (C.b3 && C.b3v !== v) { C.b3v = v; C.b3.visible = v; for (const m of C.eski) m.visible = !v; }
  },
  b3Tick(dt) {
    if ((this._b3t = (this._b3t ?? 1.5) - dt) > 0) return; this._b3t = 1; const v = !this.hafif, W = this.world; if (v && hata < 3) yukle(); if (!v && !ist) return;
    doga(W, v); giydir3(W.golSus, 'golsus', v); giydir3(W.adaM, 'adalar', v); if (L.sahil) { if (!W._sahil) W.scene.add(W._sahil = L.sahil); W._sahil.visible = v; }
    for (const r of this.bm.values()) if (r.mesh && BINA[r.t]) giydir3(r.mesh, BINA[r.t], v);
    const D = this._lmn; if (D) { for (const m of D.B) giydir3(m, m.userData.ad, v); D.A.forEach((m, i) => giydir3(m, 'sandal' + i, v)); } giydir3(this.tgemiM, 'tuccar', v); giydir3(W.gemiM, 'sefer', v);
    giydir3(this._oe?.m, 'oyunevi', v); this.b3Cevre(v); if (this._ae?.m) { giydir3(this._ae.m, 'akvaryum', v); giydir3(this._ae.b, 'akvbalik', v); }
  },
};
