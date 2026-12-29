// v177: Blender'da yapılan 3B Kral Tekir (img/3d/kral.glb). Eski gövde kumanda ve yedek olarak kalır: model inmezse ya da Ayarlar'da "Eski" seçilirse o görünür.
import * as THREE from 'three';
import { isaret } from './blender3d.js?v=179';
const ADRES = 'img/3d/kral.glb?k=2', ETEK = .785; let soz = null, donanim = null; const DOKU = new Map();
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
const YK = { r: .27, y: .74, z: .0, tx: .115, ty: 1.42, tz: .17 };
const eskiGorun = (k, v) => { k.body.visible = v; k.legs.forEach((l) => { l.visible = v; }); };
// k: buildKing iskeleti; K0: kostüm; sapka: kostümün şapka parçası (eski gövdeye göre yerleştirilmiş)
export function kralGiydir(k, K0, { sapka, hafif } = {}) {
  const no = k.y3no = (k.y3no || 0) + 1; if (k.y3) { k.y3.m.parent?.remove(k.y3.m); k.y3.mx.stopAllAction(); k.y3 = null; } eskiGorun(k, true); if (hafif || !kralYeniMi()) return Promise.resolve(false);
  return yukle().then(({ g, kopya }) => {
    if (k.y3no !== no) return false; const m = kopya(g.scene), S = k.root.scale, kask = !!sapka || (K0 && K0.sapka !== 'tac'), kabuk = new THREE.Sphere(new THREE.Vector3(0, .8, 0), 1.5); let ana = null;
    m.traverse((o) => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true; o.boundingSphere = kabuk; const t = o.material; if (t.map) { ana ??= t.map; t.map.anisotropy = 4; o.material = t.clone(); o.material.map = doku(ana, K0); } if (t.name === 'tac') o.visible = !kask; });
    m.scale.set(1.08, 1.08 * S.x / S.y, 1.08); m.updateMatrixWorld(true);
    if (sapka) { const bas = m.getObjectByName('bas'), u = new THREE.Group(), h = new THREE.Mesh(sapka.geometry, sapka.material); h.castShadow = true; isaret(h, 'sp_' + K0?.sapka); u.add(h); const [dy, o] = { hasir: [.30, .80], korsan: [.27, .80], sarik: [.16, .90], kask: [.05, .97] }[K0?.sapka] || [.015, 1]; u.position.y = dy; u.scale.setScalar(o); m.add(u); m.updateMatrixWorld(true); bas.attach(u); }
    if (K0?.id === 'yilbasi') yilbasiSus(m);
    const mx = new THREE.AnimationMixer(m), A = {}; for (const c of g.animations) { const a = mx.clipAction(c); a.play(); a.setEffectiveWeight(c.name === 'dur' ? 1 : 0); if (c.name === 'vur') a.timeScale = 0; A[c.name] = a; }
    k.root.add(m); eskiGorun(k, false); k.y3 = { m, mx, A, w: { dur: 1, yuru: 0, vur: 0, sevin: 0, bayil: 0 } }; return true;
  }).catch((e) => { window.pkHata?.(e, 'kral3d'); return false; });
}
// her kare: hız, vuruş ve bayılmaya göre hareketler yumuşakça karışır
export function kral3dTick(k, dt, { hiz = 0, atk = -1, bayil = false } = {}) {
  const y = k.y3; if (!y || !dt) return; const { A, w } = y; if (k.sevin > 0) k.sevin -= dt; const v = atk >= 0, h = { bayil: bayil ? 1 : 0 }, s = k.sevin > 0 && hiz < .1 && !v; h.vur = !bayil && v ? 1 : 0; h.sevin = !bayil && s ? 1 : 0; h.yuru = bayil || v || s ? 0 : Math.min(1, hiz * 2.2); h.dur = Math.max(0, 1 - h.bayil - h.vur - h.sevin - h.yuru);
  for (const a in w) { w[a] += (h[a] - w[a]) * Math.min(1, dt * (a === 'vur' && h.vur ? 45 : 11)); A[a]?.setEffectiveWeight(w[a] < .004 ? 0 : w[a]); }
  if (A.yuru) A.yuru.timeScale = .5 + hiz * 1.05; if (v && A.vur) { const T = A.vur.getClip().duration; A.vur.time = T * (atk < .07 ? .16 + atk / .07 * .18 : atk < .17 ? .34 + (atk - .07) / .1 * .22 : .56 + Math.min(1, (atk - .17) / .11) * .3); } y.mx.update(dt);
}
