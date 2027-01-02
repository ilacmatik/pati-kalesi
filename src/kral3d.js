// v177: Blender'da yapılan 3B Kral Tekir (img/3d/kral.glb). Eski gövde kumanda ve yedek olarak kalır: model inmezse ya da Ayarlar'da "Eski" seçilirse o görünür.
import * as THREE from 'three';
import { KILIC } from './kilic.js?v=200';
import { isaret, ekModel } from './blender3d.js?v=200';
const ADRES = 'img/3d/kral.glb?k=3', ETEK = .785; let soz = null, donanim = null; const DOKU = new Map();
export const kralYeniMi = () => { try { return localStorage.getItem('pk_kral') !== 'eski'; } catch { return true; } };
const yukle = () => soz ??= import('../lib/gltf.min.js').then(async (L) => (donanim = { g: await new L.GLTFLoader().loadAsync(ADRES), kopya: L.iskeletKopya })).catch((e) => { soz = null; throw e; });
// kostüm: pelerinin mavisi ve kürkün turuncusu resmin üstünde yeniden boyanır; altın işleme, göz ve burun aynı kalır
function doku(ana, K0) {
  const cape = K0?.cape && K0.id !== 'klasik' ? K0.cape : 0, fur = K0?.fur || 0, ad = cape + '-' + fur; if (!cape && !fur) return ana; if (DOKU.has(ad)) return DOKU.get(ad);
  const R = ana.image, W = R.width, H = R.height, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(R, 0, 0); const I = x.getImageData(0, 0, W, H), D = I.data, oku = (n) => [n >> 16, (n >> 8) & 255, n & 255], C = oku(cape), F = oku(fur);
  for (let j = Math.floor(H * (1 - ETEK)); j < H; j++) for (let i = 0; i < W; i++) {
    const o = (j * W + i) * 4, r = D[o], g = D[o + 1], b = D[o + 2];
    if (i > W * .79) { if (cape && b > r * 1.12) { const l = Math.min(1.5, b / 166); for (let q = 0; q < 3; q++) D[o + q] = Math.min(255, C[q] * l); } }
    else if (fur && g - b > r * .1) { const l = Math.min(1.08, .42 + (r * .5 + g * .5) / 330); for (let q = 0; q < 3; q++) D[o + q] = Math.min(255, F[q] * l); }
  }
  x.putImageData(I, 0, 0); const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = ana.wrapS; t.wrapT = ana.wrapT; t.anisotropy = 4; DOKU.set(ad, t); return t;
}
// Yılbaşı Kralı: boynunda beyaz kürk yaka, tacında çoban püskülü
function yilbasiSus(m) {
  const kurk = new THREE.MeshStandardMaterial({ color: 0xf7f2ea, roughness: 1 }), yap = new THREE.MeshStandardMaterial({ color: 0x2f7a3a, roughness: .6 }), kir = new THREE.MeshStandardMaterial({ color: 0xd8242c, roughness: .35 }), koy = (g, mt, p, r, s, ana) => { const o = new THREE.Mesh(g, mt); o.position.set(...p); if (r) o.rotation.set(...r); if (s) o.scale.set(...s); o.castShadow = true; m.add(o); m.updateMatrixWorld(true); m.getObjectByName(ana).attach(o); };
  const top = new THREE.SphereGeometry(.092, 8, 6), yp = new THREE.SphereGeometry(.07, 7, 5), tn = new THREE.SphereGeometry(.028, 7, 5);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; koy(top, kurk, [Math.sin(a) * YK.r, YK.y - Math.cos(a) * .035, Math.cos(a) * YK.r * .92 + YK.z], [i, i * 2, 0], [1.05, .85, 1.05], 'gogus'); }
  for (const s of [-1, 1]) { for (const d of [-1, 1]) koy(yp, yap, [s * YK.tx + d * .055, YK.ty + Math.abs(d) * .02, YK.tz], [0, 0, d * -.5], [1, .5, .3], 'bas'); for (const [x, y] of [[-.022, 0], [.022, 0], [0, .035]]) koy(tn, kir, [s * YK.tx + x, YK.ty + y, YK.tz + .03], 0, 0, 'bas'); }
}
// Efsane kostümleri: tacın üstüne boynuz, hilal ya da alev; Ejder'e sırtta kanat, omuzlara zırh
const EFS_SUS = { ejder: 1, yildiz: 1, anka: 1 };
function efsaneSus(m, id) {
  const M = (c, e = 0, r = .5) => new THREE.MeshStandardMaterial({ color: c, roughness: r, side: THREE.DoubleSide, emissive: e, emissiveIntensity: .55 }), koy = (g, mt, p, r, ana, s) => { const o = new THREE.Mesh(g, mt); o.position.set(...p); if (r) o.rotation.set(...r); if (s) o.scale.set(...s); o.castShadow = true; m.add(o); m.updateMatrixWorld(true); m.getObjectByName(ana).attach(o); };
  const koni = (r, h, n = 7) => new THREE.ConeGeometry(r, h, n).translate(0, h / 2, 0), omuz = (c, e) => { const mt = M(c, e, .4), al = M(0xf0b83a, 0, .35); for (const s of [-1, 1]) { koy(new THREE.SphereGeometry(.125, 10, 6, 0, 6.283, 0, 1.75), mt, [s * .245, .66, .02], [0, 0, -s * .55], 'gogus', [1, .8, 1.1]); koy(new THREE.TorusGeometry(.115, .016, 5, 14), al, [s * .27, .655, .02], [1.57, s * .55, 0], 'gogus', [1.05, 1.1, 1]); } };
  if (id === 'ejder') {
    const by = M(0x8a5a34), kn = M(0x3f7a3c), zr = M(0xb98a5a); omuz(0x2c7a48, 0);
    for (const s of [-1, 1]) { koy(koni(.042, .17), by, [s * .13, 1.44, .02], [0, 0, -s * .75], 'bas'); koy(koni(.03, .17), by, [s * .235, 1.545, .02], [0, 0, s * .15], 'bas'); 
      const g = new THREE.BufferGeometry(), P = [[0, 0, 0], [.34, .38, -.10], [.70, .22, -.20], [.55, .06, -.17], [.44, -.10, -.14], [.30, -.04, -.10], [.16, -.18, -.06]].map(([x, y, z]) => [x * s, y, z]); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); g.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5, 0, 5, 6]); g.computeVertexNormals(); koy(g, zr, [s * .12, .74, -.27], 0, 'gogus');
      for (const [x, y, z] of [P[1], P[2], P[4]]) { const d = Math.hypot(x, y, z), o = new THREE.CylinderGeometry(.012, .024, d, 5).translate(0, d / 2, 0), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x / d, y / d, z / d)), r = new THREE.Euler().setFromQuaternion(q); koy(o, kn, [s * .12, .74, -.265], [r.x, r.y, r.z], 'gogus'); } }
  } else if (id === 'yildiz') {
    const al = M(0xffd24a, 0x6a4a00, .3), gm = M(0xe8eefc, 0x5a6a9a, .4); koy(new THREE.TorusGeometry(.115, .026, 7, 18, 4.3), al, [0, 1.60, .03], [0, 0, .95], 'bas', [1, 1, .8]);
    const yl = new THREE.OctahedronGeometry(.036); [[0, .60, -.345], [-.12, .47, -.375], [.12, .46, -.375], [0, .33, -.41], [-.17, .29, -.40], [.17, .28, -.40]].forEach((p, i) => koy(yl, gm, p, [0, 0, i], i < 3 ? 'pel1' : 'pel2', [1, 1, .5])); koy(yl, al, [0, .70, .285], 0, 'gogus', [1.3, 1.3, .8]);
  } else {
    const K = [M(0xe8301a, 0x7a1400), M(0xff8a1e, 0x8a3a00), M(0xffd84a, 0x9a6a00)]; omuz(0xe8401c, 0x501000);
    [[0, .30, 0, 0], [-.07, .24, .22, 1], [.07, .24, -.22, 1], [-.13, .18, .45, 0], [.13, .18, -.45, 0], [0, .18, 0, 2]].forEach(([x, h, z, c], i) => koy(koni(.055, h, 6), K[c], [x, 1.43, i === 5 ? .10 : .02], [i === 5 ? .1 : -.1, 0, z], 'bas', [1, 1, .6]));
    for (let i = -2; i <= 2; i++) koy(koni(.062, .40, 5), K[Math.abs(i) % 3], [i * .10, .32 - Math.abs(i) * .02, -.36], [3.3, 0, i * .22], 'pel2', [1, 1, .3]);
  }
}
const YK = { r: .27, y: .74, z: .0, tx: .115, ty: 1.42, tz: .17 };
const eskiGorun = (k, v) => { k.body.visible = v; k.legs.forEach((l) => { l.visible = v; }); };
// k: buildKing iskeleti; K0: kostüm; sapka: kostümün şapka parçası (eski gövdeye göre yerleştirilmiş)
// kılıç: elin kemiğine takılır. Yeri modelin duruş anındaki ölçüsünden gelir (kral3d/parca.py: el ve SR)
const KL_EL = new THREE.Vector3(-.467, .38, .12), KL_Y = new THREE.Vector3(-.16, .93, .36).normalize(), KL_X = new THREE.Vector3().crossVectors(KL_Y, new THREE.Vector3(0, 0, 1)).normalize(), KL_M = new THREE.Matrix4().makeBasis(KL_X, KL_Y, new THREE.Vector3().crossVectors(KL_X, KL_Y)).setPosition(KL_EL);
// boy: ucu tutma yerinden en çok bu kadar uzakta (tahta kılıç .515). Güç arttıkça çok az uzar, kedinin yanında zarif kalır
const KL_UC = [.515, .555, .61, .645, .675, .70, .735, .755, .795, .835, .875, .955], kilicOlc = (no) => (.345 + no * .006) / KL_UC[no];
// 175. seviyeden sonra kılıç parlar: ağzı saran ışık kabuğu, üstünde yukarı akan parıltı ve çevresinde yumuşak hale. Basamak arttıkça güçlenir
const KL_KAY = .235, PARLA = 5, zam = { value: 0 }, HARE = [new THREE.PlaneGeometry(1, 1), new THREE.PlaneGeometry(1, 1).rotateY(Math.PI / 2)]; HARE.forEach((g) => { g.userData.ortak = true; });
const PM = new Map(); function parlaMat(no) {
  if (PM.has(no)) return PM.get(no); const c = new THREE.Color(KILIC[no][2]), g = .55 + (no - PARLA) * .11, u = () => ({ t: zam, c: { value: c }, g: { value: g }, s: { value: .01 } }), or = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  const L = { kabuk: new THREE.ShaderMaterial({ ...or, uniforms: u(), vertexShader: 'uniform float s; uniform mat4 l; varying float y; varying vec3 n,e; void main(){ vec4 w=modelViewMatrix*vec4(position+normal*s,1.); y=(l*vec4(position,1.)).y; n=normalize(normalMatrix*normal); e=normalize(-w.xyz); gl_Position=projectionMatrix*w; }', fragmentShader: 'uniform float t,g; uniform vec3 c; varying float y; varying vec3 n,e; void main(){ float f=pow(1.-abs(dot(n,e)),1.6), b=pow(.5+.5*sin(y*7.-t*4.2),10.), p=.75+.25*sin(t*2.6); gl_FragColor=vec4((c*(f*1.1+.16)*p+mix(c,vec3(1.),.35)*b*.95)*g*smoothstep(.07,.14,y),1.); }' }),
    hare: new THREE.ShaderMaterial({ ...or, side: THREE.DoubleSide, uniforms: u(), vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float t,g; uniform vec3 c; varying vec2 v; void main(){ float x=abs(v.x-.5)*2., k=1.-x; k=k*k*k; float u=smoothstep(0.,.18,v.y)*smoothstep(1.,.72,v.y), d=.72+.28*sin(v.y*13.-t*6.+sin(v.x*9.+t*3.)*1.2); gl_FragColor=vec4(c*k*u*d*g*2.1*(.85+.15*sin(t*2.6)),1.); }' }) }; PM.set(no, L); return L;
}
function parlat(m, no) {
  const P = parlaMat(no); m.updateMatrixWorld(true); const L = []; m.traverse((o) => { if (o.isMesh) L.push(o); }); for (const [i, o] of L.entries()) { let mt = P['k' + i]; if (!mt) { mt = P['k' + i] = P.kabuk.clone(); mt.uniforms.t = zam; mt.uniforms.s.value = .016 / Math.max(1e-6, o.getWorldScale(new THREE.Vector3()).x); mt.uniforms.l = { value: m.matrixWorld.clone().invert().multiply(o.matrixWorld) }; } const k = new THREE.Mesh(o.geometry, mt); k.position.copy(o.position); k.quaternion.copy(o.quaternion); k.scale.copy(o.scale); k.renderOrder = 5; k.castShadow = false; o.parent.add(k); }
  const b = KL_UC[no]; for (const g of HARE) { const h = new THREE.Mesh(g, P.hare); h.scale.set(.46, b * .98, .46); h.position.y = b * .60; h.renderOrder = 6; h.castShadow = false; m.add(h); }
}
export function kilicTak(k, no = 0) {
  k.klNo = no; const y = k.y3; if (!y) return; if (y.kl) { y.kl.removeFromParent(); y.kl = null; } const goster = (v) => y.m.traverse((o) => { if (o.isMesh && o.material.name === 'kilic') o.visible = v; }); goster(true); if (!no) return;
  ekModel('kilic', 'kl_' + no).then((m) => { if (!m || k.y3 !== y || k.klNo !== no || y.kl) return; let sk = null; y.m.traverse((o) => { if (o.isSkinnedMesh) sk ??= o; }); const i = sk.skeleton.bones.findIndex((b) => b.name === 'elD'); if (i < 0) return; const G = y.kl = new THREE.Group(); G.add(m); if (no >= PARLA) parlat(m, no); m.scale.setScalar(kilicOlc(no)); m.position.y = KL_KAY + (11 - no) * .004; /* pati kabzayı ortasından kavrar, siperlik elin üstünde kalır */ k.klUc = KL_UC[no] * kilicOlc(no); sk.skeleton.boneInverses[i].clone().multiply(sk.bindMatrix).multiply(KL_M).decompose(G.position, G.quaternion, G.scale); m.traverse((o) => { if (o.isMesh) { o.castShadow = !o.material.isShaderMaterial; o.receiveShadow = false; } }); sk.skeleton.bones[i].add(G); goster(false); }, () => { /* tahta kılıç kalır */ });
}
// kılıcın ucu dünyada nerede (ışıltı için)
export function kilicUcu(k, v, u = .6) { const g = k.y3?.kl; return g ? g.localToWorld(v.set((Math.random() - .5) * .08, u * (k.klUc || .5), (Math.random() - .5) * .08)) : null; } // u: 0 kabza, 1 uç
export function kralGiydir(k, K0, { sapka, hafif, kilic = 0 } = {}) {
  const no = k.y3no = (k.y3no || 0) + 1; if (k.y3) { k.y3.m.parent?.remove(k.y3.m); k.y3.mx.stopAllAction(); k.y3 = null; } eskiGorun(k, true); if (hafif || !kralYeniMi()) return Promise.resolve(false);
  return yukle().then(({ g, kopya }) => {
    if (k.y3no !== no) return false; const m = kopya(g.scene), S = k.root.scale, kask = !!sapka || (K0 && K0.sapka !== 'tac'), kabuk = new THREE.Sphere(new THREE.Vector3(0, .8, 0), 1.5); let ana = null;
    m.traverse((o) => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true; o.boundingSphere = kabuk; const t = o.material; if (t.map) { ana ??= t.map; t.map.anisotropy = 4; o.material = t.clone(); o.material.map = doku(ana, K0); } if (t.name === 'tac') o.visible = !kask; });
    m.scale.set(1.08, 1.08 * S.x / S.y, 1.08); m.updateMatrixWorld(true);
    if (sapka) { const bas = m.getObjectByName('bas'), u = new THREE.Group(), h = new THREE.Mesh(sapka.geometry, sapka.material); h.castShadow = true; isaret(h, 'sp_' + K0?.sapka); u.add(h); const [dy, o] = { hasir: [.30, .80], korsan: [.27, .80], sarik: [.16, .90], kask: [.05, .97] }[K0?.sapka] || [.015, 1]; u.position.y = dy; u.scale.setScalar(o); m.add(u); m.updateMatrixWorld(true); bas.attach(u); }
    if (K0?.id === 'yilbasi') yilbasiSus(m); else if (EFS_SUS[K0?.id]) efsaneSus(m, K0.id);
    const mx = new THREE.AnimationMixer(m), A = {}; for (const c of g.animations) { const a = mx.clipAction(c); a.play(); a.setEffectiveWeight(c.name === 'dur' ? 1 : 0); if (c.name === 'vur') a.timeScale = 0; A[c.name] = a; }
    k.root.add(m); eskiGorun(k, false); k.y3 = { m, mx, A, w: { dur: 1, yuru: 0, vur: 0, sevin: 0, bayil: 0 } }; kilicTak(k, kilic); return true;
  }).catch((e) => { window.pkHata?.(e, 'kral3d'); return false; });
}
// her kare: hız, vuruş ve bayılmaya göre hareketler yumuşakça karışır
export function kral3dTick(k, dt, { hiz = 0, atk = -1, bayil = false } = {}) {
  zam.value = performance.now() / 1000; const y = k.y3; if (!y || !dt) return; const { A, w } = y; if (k.sevin > 0) k.sevin -= dt; const v = atk >= 0, h = { bayil: bayil ? 1 : 0 }, s = k.sevin > 0 && hiz < .1 && !v; h.vur = !bayil && v ? 1 : 0; h.sevin = !bayil && s ? 1 : 0; h.yuru = bayil || v || s ? 0 : Math.min(1, hiz * 2.2); h.dur = Math.max(0, 1 - h.bayil - h.vur - h.sevin - h.yuru);
  for (const a in w) { w[a] += (h[a] - w[a]) * Math.min(1, dt * (a === 'vur' && h.vur ? 45 : 11)); A[a]?.setEffectiveWeight(w[a] < .004 ? 0 : w[a]); }
  if (A.yuru) A.yuru.timeScale = .5 + hiz * .9; if (v && A.vur) { const T = A.vur.getClip().duration; A.vur.time = T * (atk < .07 ? .16 + atk / .07 * .18 : atk < .17 ? .34 + (atk - .07) / .1 * .22 : .56 + Math.min(1, (atk - .17) / .11) * .3); } y.mx.update(dt);
}
