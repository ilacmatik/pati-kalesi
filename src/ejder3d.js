// v194: Savaş Ejderi: Blender'da yontulan tek parça deri burada kemiklere bağlanır. Pozlar elle çalınmaz, her kare hesaplanır: süzülme, kanat çırpma, dalış, alev, yeme, uyku
import * as THREE from 'three';
import { ekModel } from './blender3d.js?v=199';
import { ORTA } from './grafik.js?v=199';
const V = (x, y, z) => new THREE.Vector3(x, y, z), kis = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { const t = kis((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, kar = (a, b, t) => a + (b - a) * t;
export const EJ_RENK = { ates: [0xd23a20, 0xf6d592, 0x7a1a14, 0xff8a2a], buz: [0x8ccbea, 0xf6f0e0, 0x3d78b0, 0xa8ecff], simsek: [0x7a48b4, 0xd2b8e8, 0x3a2264, 0xffe95a] }; // ana pul, karın, sırt, nefes
// evreye göre oranlar: yavru kocaman kafalı, kısa bacaklı; efsane iri kanatlı
const ORAN = { boy: [.50, .70, .88, 1], bas: [1.66, 1.30, 1.09, 1], boynuz: [.30, .62, .95, 1.14], kanat: [.50, .80, .98, 1.08], boyun: [.66, .86, 1, 1.05], kuyruk: [.66, .88, 1, 1.05], bacak: [.66, .86, 1, 1] };
// ---- kemikler: [ad, üst, yer]
const KEMIK = [['govde', null, 0, 1.15, 0], ['boy1', 'govde', 0, 1.42, .72], ['boy2', 'boy1', 0, 1.74, 1.04], ['boy3', 'boy2', 0, 2.06, 1.23], ['bas', 'boy3', 0, 2.34, 1.28], ['cene', 'bas', 0, 2.31, 1.44], ['boynuz', 'bas', 0, 2.62, 1.28], ['gozL', 'bas', .212, 2.545, 1.595], ['gozR', 'bas', -.212, 2.545, 1.595], ['kapakL', 'gozL', .216, 2.662, 1.60], ['kapakR', 'gozR', -.216, 2.662, 1.60], ['kasL', 'bas', .13, 2.650, 1.70], ['kasR', 'bas', -.13, 2.650, 1.70],
  ['kuy1', 'govde', 0, 1.10, -.55], ['kuy2', 'kuy1', 0, 1.00, -1.05], ['kuy3', 'kuy2', 0, .90, -1.60], ['kuy4', 'kuy3', 0, .86, -2.15], ['kuy5', 'kuy4', 0, .92, -2.70]];
for (const s of [1, -1]) { const a = s > 0 ? 'L' : 'R'; KEMIK.push(['omuz' + a, 'govde', s * .30, 1.52, .50], ['dirsek' + a, 'omuz' + a, s * 1.12, 1.86, .28], ['bilek' + a, 'dirsek' + a, s * 1.98, 2.02, .78]); for (let i = 1; i < 5; i++) KEMIK.push([`p${i}${a}`, 'bilek' + a, s * 1.98, 2.02, .78]);
  KEMIK.push(['on' + a, 'govde', s * .43, 1.00, .62], ['onD' + a, 'on' + a, s * .47, .56, .50], ['onA' + a, 'onD' + a, s * .47, .17, .64], ['ar' + a, 'govde', s * .44, .90, -.36], ['arD' + a, 'ar' + a, s * .50, .52, -.20], ['arA' + a, 'arD' + a, s * .49, .20, -.46]); }
const NO = Object.fromEntries(KEMIK.map((k, i) => [k[0], i])), YER = Object.fromEntries(KEMIK.map((k) => [k[0], V(k[2], k[3], k[4])]));
const ZINCIR = [V(0, 1.08, -3.20), YER.kuy5, YER.kuy4, YER.kuy3, YER.kuy2, YER.kuy1, YER.boy1, YER.boy2, YER.boy3, YER.bas, V(0, 2.9, 1.34)], ZK = ['kuy5', 'kuy4', 'kuy3', 'kuy2', 'kuy1', 'govde', 'boy1', 'boy2', 'boy3', 'bas'].map((a) => NO[a]);
const PAR = [[3.62, .30], [3.34, -.82], [2.52, -1.48], [1.36, -1.42]], ACI = PAR.map(([x, z]) => Math.atan2(x - 1.98, -(z - .78))); // parmak uçları (kuşbakışı) ve bilekten açıları
function omurga(p, o) { let b = 9e9, i = 0, t = 0, L = 1; const d = V(), q = V(); for (let k = 0; k < 10; k++) { d.subVectors(ZINCIR[k + 1], ZINCIR[k]); const l2 = d.lengthSq(), u = kis(q.subVectors(p, ZINCIR[k]).dot(d) / l2, 0, 1), m = q.copy(ZINCIR[k]).addScaledVector(d, u).distanceToSquared(p); if (m < b) { b = m; i = k; t = u; L = Math.sqrt(l2); } }
  const r = .17; let a = ZK[i], w2 = 0, c = a; if (t * L < r && i > 0) { c = ZK[i - 1]; w2 = .5 - .5 * ss(0, r, t * L); } else if ((1 - t) * L < r && i < 9) { c = ZK[i + 1]; w2 = .5 - .5 * ss(0, r, (1 - t) * L); }
  const boyun = i >= 5 ? ss(1.16, 1.56, p.y + (p.z - .8) * .25) : 1, ekl = (k, w) => { if (k >= NO.boy1 && k <= NO.bas && boyun < 1) { o.push([NO.govde, w * (1 - boyun)], [k, w * boyun]); } else o.push([k, w]); }; ekl(a, 1 - w2); if (w2) ekl(c, w2); }
function bary(x, z, A, B, C) { const d = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]), a = ((B[1] - C[1]) * (x - C[0]) + (C[0] - B[0]) * (z - C[1])) / d, b = ((C[1] - A[1]) * (x - C[0]) + (A[0] - C[0]) * (z - C[1])) / d; return [a, b, 1 - a - b]; }
function kanatAg(p, o) {
  const a = p.x > 0 ? 'L' : 'R', x = Math.abs(p.x), z = p.z, n = (k) => NO[k + a], f = Math.atan2(x - 1.98, -(z - .78)), uz = Math.hypot(x - 1.98, z - .78);
  if (x < 1.25 && Math.abs(z - (.5 - (x - .3) * .268)) < .14 + .1 * (x < .5) && p.y > 1.35 + x * .30) { const w = ss(.98, 1.26, x), g = ss(.42, .20, x) * .6; o.push([NO.govde, g], [n('omuz'), (1 - w) * (1 - g)], [n('dirsek'), w * (1 - g)]); return; } // üst kol
  if (x >= 1.12 && x < 2.0 && Math.abs(z - (.28 + (x - 1.12) * .581)) < .13) { const w = ss(1.86, 2.02, x), v = ss(1.0, 1.24, x); o.push([n('omuz'), (1 - v) * (1 - w)], [n('dirsek'), v * (1 - w)], [n('bilek'), w]); return; } // ön kol
  if (uz < .12 || z > .80) { o.push([n('bilek'), 1]); return; }
  if (f >= ACI[3] - .02) { let i = 0; while (i < 2 && f < ACI[i + 1]) i++; const t = kis((ACI[i] - f) / (ACI[i] - ACI[i + 1]), 0, 1), k = ss(.0, .22, uz); o.push([n('bilek'), 1 - k], [n('p' + (i + 1)), (1 - t) * k], [n('p' + (i + 2)), t * k]); return; } // parmak arası zar
  const E = [1.12, .28], W = [1.98, .78], T = PAR[3], G = [.30, -.62], S = [.30, .50]; let b = bary(x, z, W, E, T); if (b[0] > -.01 && b[1] > -.01) { const e = kis(b[1], 0, 1), k = ss(0, .22, uz); o.push([n('bilek'), (1 - e) * (1 - k)], [n('dirsek'), e], [n('p4'), (1 - e) * k]); return; }
  b = bary(x, z, E, T, G); if (b[0] > -.02 && b[2] > -.02 && b[1] > -.06) { o.push([n('dirsek'), Math.max(0, b[0])], [n('p4'), Math.max(0, b[1])], [NO.govde, Math.max(0, b[2])]); return; }
  b = bary(x, z, S, E, G); o.push([n('dirsek'), kis(b[1], 0, 1)], [n('omuz'), kis(b[0], 0, 1) * .3], [NO.govde, kis(b[2], 0, 1) + kis(b[0], 0, 1) * .7]);
}
function govdeAg(p, o) {
  const x = Math.abs(p.x), a = p.x > 0 ? 'L' : 'R', on = p.z > .12, L = p.z > -.9 ? ss(on ? .96 : 1.0, on ? .66 : .68, p.y) * ss(.15, .31, x) : 0; if (L < 1) { const q = []; omurga(p, q); for (const [k, w] of q) o.push([k, w * (1 - L)]); }
  if (L > 0) { const [A, D, B] = on ? ['on', 'onD', 'onA'] : ['ar', 'arD', 'arA'], d = ss(.66, .46, p.y), y = ss(.25, .13, p.y); o.push([NO[A + a], L * (1 - d)], [NO[D + a], L * d * (1 - y)], [NO[B + a], L * d * y]); }
}
// ---- deri: bütün parçalar tek çizimde
let OZ = null;
async function oz() {
  const al = async (ad) => { const m = await ekModel('ejder', ad); if (!m) throw new Error('ejder modeli inmedi'); m.updateMatrixWorld(true); const L = []; m.traverse((o) => { if (o.isMesh) L.push(o); }); return L; };
  const birlestir = async (D) => {
    const P = [], N = [], C = [], U = [], SI = [], SW = [], I = []; const v = V(), n = V(), nm = new THREE.Matrix3();
    const ek = (g, M, fn, tip) => {
      const o0 = P.length / 3, p = g.attributes.position, q = g.attributes.normal, c = g.attributes.color; nm.getNormalMatrix(M);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(M); n.fromBufferAttribute(q, i).applyMatrix3(nm).normalize(); P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); const r = c ? [c.getX(i) ** 2 * 1.14, c.getY(i) ** 2 * 1.14, c.getZ(i) ** 2 * 1.14] : [1, 0, 0]; /* dosyada renkler karekök olarak durur */ C.push(...r); U.push(tip, tip === 2 ? ss(.80, .97, (r[0] + r[2]) / Math.max(.01, r[0] + r[1] + r[2])) : 0);
        const o = []; fn(v, o); const t = {}; for (const [k, w] of o) if (w > 0) t[k] = (t[k] || 0) + w; const S = Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 4), T = S.reduce((a, b) => a + b[1], 0) || 1; for (let j = 0; j < 4; j++) { SI.push(S[j] ? +S[j][0] : 0); SW.push(S[j] ? S[j][1] / T : 0); }
      }
      if (g.index) for (let i = 0, k = g.userData.gol?.[0] ?? g.index.count; i < k; i++) I.push(g.index.getX(i) + o0); else for (let i = 0; i < p.count; i++) I.push(i + o0);
    };
    for (const [ad, fn, tip] of D) for (const m of await al(ad)) ek(m.geometry, m.matrixWorld, fn, tip);
    if (D.length > 2) for (const s of [1, -1]) { const g = new THREE.SphereGeometry(1, 12, 8), M = new THREE.Matrix4().compose(V(s * .216, 2.545, 1.600), new THREE.Quaternion().setFromEuler(new THREE.Euler(-.06, s * .72, 0)), V(.118, .120, .078)); ek(g, M, (_, o) => o.push([NO[s > 0 ? 'kapakL' : 'kapakR'], 1]), 1); } // göz kapakları
    const g = new THREE.BufferGeometry(), F = (a, k) => new THREE.BufferAttribute(new Float32Array(a), k); g.setAttribute('position', F(P, 3)); g.setAttribute('normal', F(N, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(SI), 4)); g.setAttribute('skinWeight', F(SW, 4)); g.setIndex(I); g.userData = { C, U }; g.boundingSphere = new THREE.Sphere(V(0, 1.4, -.3), 4.6); return g;
  };
  const sb = (k) => (_, o) => o.push([NO[k], 1]);
  return { deri: await birlestir([['ej_govde', govdeAg, 2], ['ej_kanat', kanatAg, 1], ['ej_bas', sb('bas'), 2], ['ej_cene', sb('cene'), 2], ['ej_yuz', sb('bas'), 0], ['ej_kas', (p, o) => o.push([p.x > 0 ? NO.kasL : NO.kasR, 1]), 1], ['ej_goz', (p, o) => o.push([p.x > 0 ? NO.gozL : NO.gozR, 1]), 4], ['ej_dil', sb('cene'), 0], ['ej_boynuz', sb('boynuz'), 3], ['ej_alev', sb('kuy5'), 5]]), zirh: await birlestir([['ej_zirh', sb('govde'), 0]]), tac: await birlestir([['ej_tac', sb('bas'), 0]]), renk: {} };
}
function boya(G, id) { // renkler ağırlık taşır: ana, karın, sırt
  const M = EJ_RENK[id].map((h) => new THREE.Color(h).multiplyScalar(1.22)), yap = (g, altin) => { const { C, U } = g.userData, n = C.length / 3, c = new Float32Array(n * 3), p = new Float32Array(n); for (let i = 0; i < n; i++) { const [r, k, b] = [C[i * 3], C[i * 3 + 1], C[i * 3 + 2]]; const tp = U[i * 2]; if (tp === 3 && id !== 'ates') { const l = (r + k + b) / 3 * (id === 'buz' ? 2.3 : 1.5), h = id === 'buz' ? [.55, .86, 1.05] : [1.02, .70, .26]; c[i * 3] = h[0] * l; c[i * 3 + 1] = h[1] * l; c[i * 3 + 2] = h[2] * l; } else if (tp === 4 && id === 'buz' && r > b * 1.6) { c[i * 3] = b * .6; c[i * 3 + 1] = k * 1.35 + .05; c[i * 3 + 2] = r * 1.05; } else if (tp === 4 && id === 'simsek' && r > b * 1.6) { c[i * 3] = r * 1.15; c[i * 3 + 1] = k * 1.5; c[i * 3 + 2] = b * .8; } else if (tp === 5) { const q = id === 'buz' ? [b * 1.2 + .25, k * .8 + .45, r * 1.15] : id === 'simsek' ? [r * 1.1, k * 1.25 + .22, b + .12] : [r, k, b]; c[i * 3] = q[0] * 1.1; c[i * 3 + 1] = q[1] * 1.1; c[i * 3 + 2] = q[2] * 1.1; } else if (tp === 1 || tp === 2) { c[i * 3] = M[0].r * r + M[1].r * k + M[2].r * b; c[i * 3 + 1] = M[0].g * r + M[1].g * k + M[2].g * b; c[i * 3 + 2] = M[0].b * r + M[1].b * k + M[2].b * b; } else if (altin) { c[i * 3] = r * 1.30; c[i * 3 + 1] = k * 1.06; c[i * 3 + 2] = b * .62; } else { c[i * 3] = r * 1.15; c[i * 3 + 1] = k * 1.15; c[i * 3 + 2] = b * 1.15; } p[i] = tp === 5 ? -Math.max(.01, (g.attributes.position.getY(i) - 1.0) / .9) : U[i * 2 + 1]; } const q = new THREE.BufferGeometry(); for (const a of ['position', 'normal', 'skinIndex', 'skinWeight']) q.setAttribute(a, g.attributes[a]); q.setAttribute('color', new THREE.BufferAttribute(c, 3)); q.setAttribute('pul', new THREE.BufferAttribute(p, 1)); q.setIndex(g.index); q.boundingSphere = g.boundingSphere; return q; };
  return (G.renk[id] ??= { deri: yap(G.deri), zirh: yap(G.zirh, 1), tac: yap(G.tac, 1) });
}
function malzeme(altin) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: altin ? .34 : .58, metalness: altin && !ORTA ? .35 : 0, side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0 }), P = (m.userData.P = { par: { value: 0 }, t: { value: 0 }, pr: { value: new THREE.Color(0xff8a2a) } });
  m.onBeforeCompile = (s) => { s.uniforms.ejPar = P.par; s.uniforms.ejPr = P.pr; s.uniforms.ejT = P.t; s.uniforms.ejMet = { value: altin ? 1 : 0 }; s.vertexShader = 'attribute float pul; uniform float ejT; varying float vAlev; varying float vPul; varying vec3 vIlk; varying vec3 vIN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPul = max(pul, 0.); vIlk = position; vIN = normal; vAlev = pul < 0. ? 1. : 0.; if (pul < 0.) { float q = -pul; transformed.x += sin(ejT * 11. + position.y * 7.) * .11 * q; transformed.z += sin(ejT * 8.3 + position.y * 6. + 1.) * .10 * q; transformed.y += sin(ejT * 13. + position.x * 20.) * .07 * q; }');
    s.fragmentShader = `uniform float ejPar, ejMet; uniform vec3 ejPr; varying float vAlev; varying float vPul; varying vec3 vIlk; varying vec3 vIN;
      float ejY = 0., ejK = 0.;
      float ejPul(vec2 p) { float h = .42; for (int i = 0; i < 2; i++) { float r = floor(p.y) + float(i), o = .5 * mod(r, 2.); vec2 c = vec2(floor(p.x - o) + .5 + o, r); float d = length((p - c) * vec2(1.02, .80)); if (d < .60) { h = .42 + .58 * smoothstep(.60, .42, d) * (.62 + .38 * clamp((p.y - c.y) * -1. + .5, 0., 1.)); if (i == 0) break; } } return h; }\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      if (vPul > .02) { vec3 n = abs(vIN); vec2 u = n.x > max(n.y, n.z) ? vec2(vIlk.y, -vIlk.z) : n.y > n.z ? vec2(vIlk.x, -vIlk.z) : vec2(vIlk.x, vIlk.y); u *= 7.6; float w = max(fwidth(vIlk.x) + fwidth(vIlk.y) + fwidth(vIlk.z), .0) * 5.2; ejK = vPul * smoothstep(.60, .16, w); ejY = ejPul(u); diffuseColor.rgb *= mix(1., .60 + .56 * ejY, ejK); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if (ejK > .02) { vec3 P = -vViewPosition, sx = dFdx(P), sy = dFdy(P), R1 = cross(sy, normal), R2 = cross(normal, sx); float dt = dot(sx, R1); vec3 gr = sign(dt) * (clamp(dFdx(ejY), -.3, .3) * R1 + clamp(dFdy(ejY), -.3, .3) * R2); normal = normalize(abs(dt) * normal - .020 * ejK * gr); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance = diffuseColor.rgb * emissive + ejPr * ejPar * pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.2); if (ejMet > .5) { vec3 rf = reflect(-normalize(vViewPosition), normal); totalEmissiveRadiance += diffuseColor.rgb * (.62 * smoothstep(.25, .62, rf.y) * smoothstep(1.0, .72, rf.y) + .28 * smoothstep(.55, .95, rf.x) + .10); diffuseColor.rgb *= .62 + .38 * smoothstep(-.5, .35, rf.y); } if (vAlev > .5) totalEmissiveRadiance += diffuseColor.rgb * .30;`); };
  m.customProgramCacheKey = () => 'ejder3'; return m;
}
// kapalı kanat (çizimdeki duruş): üst kol geriye, ön kol dik yukarı, parmaklar arkaya doğru yelpaze; her kemik için dünya yönünden yerel dönüş çıkarılır
const KAPALI = (() => {
  const O = {}, M = (d, n) => { const x = V(...d).normalize(), z = V().crossVectors(x, V(...n)).normalize(), y = V().crossVectors(z, x); return new THREE.Matrix4().makeBasis(x, y, z); }, Q = (d0, n0, d1, n1) => new THREE.Quaternion().setFromRotationMatrix(M(d1, n1).multiply(M(d0, n0).transpose()));
  for (const s of [1, -1]) { const a = s > 0 ? 'L' : 'R', k = (d) => [d[0] * s, d[1], d[2]], up = [0, 1, 0], ic = k([-1, .22, 0]), o = Q(k([.82, .34, -.22]), up, k([.62, .42, -.66]), ic), d = Q(k([.86, .16, .50]), up, k([.20, .93, .22]), ic); O['omuz' + a] = o; O['dirsek' + a] = o.clone().invert().multiply(d); O['bilek' + a] = new THREE.Quaternion();
    [[[1.64, -.06, -.48], [.40, -.34, -.86]], [[1.36, -.22, -1.60], [.30, -.66, -.72]], [[.54, -.36, -2.26], [.20, -.88, -.50]], [[-.62, -.50, -2.20], [.06, -.97, -.28]]].forEach(([r0, r1], i) => { O[`p${i + 1}${a}`] = d.clone().invert().multiply(Q(k(r0), up, k(r1), ic)); }); }
  return O;
})();
export class Ejder3 {
  constructor(G, id, evre) {
    this.id = id; this.root = new THREE.Group(); this.ic = new THREE.Group(); this.root.add(this.ic); const R = boya(G, id), B = (this.B = {}), L = KEMIK.map(([ad, ust, x, y, z]) => { const b = (B[ad] = new THREE.Bone()); b.userData.ilk = V(x, y, z); if (ust) { const u = YER[ust]; b.position.set(x - u.x, y - u.y, z - u.z); B[ust].add(b); } else b.position.set(x, y, z); b.userData.yer = b.position.clone(); return b; });
    for (const a of 'LR') B['omuz' + a].rotation.order = 'ZYX'; this.ic.add(B.govde); this.ic.updateMatrixWorld(true); const sk = new THREE.Skeleton(L); this.mat = malzeme(false); this.matA = malzeme(true); this.mat.userData.P.pr.value.set(EJ_RENK[id][3]); this.matA.userData.P.pr.value.set(0xffe9a0);
    const ag = (g, m) => { const s = new THREE.SkinnedMesh(g, m); s.bind(sk, new THREE.Matrix4()); s.castShadow = true; s.receiveShadow = true; s.frustumCulled = false; this.ic.add(s); return s; }; this.deri = ag(R.deri, this.mat); this.zirh = ag(R.zirh, this.matA); this.tac = ag(R.tac, this.matA);
    this.t = Math.random() * 9; this.faz = 0; this.h = { uc: 0, cirp: 1, suz: 0, agiz: 0, yat: 0, uyku: 0, ye: 0, sev: 0, ger: 0, by: 0, bx: 0, dal: 0, donus: 0, par: 0 }; this.p = { ...this.h }; this.kir = 2; this.gec = { by: 0, bx: 0, d: 0 }; this.evre(evre);
  }
  evre(e) { this.e = e; const i = Math.floor(kis(e, 0, 3)), j = Math.min(3, i + 1), t = e - i, B = this.B, o = (k) => kar(ORAN[k][i], ORAN[k][j], t); this.boy = o('boy'); this.ic.scale.setScalar(this.boy); B.boy1.scale.setScalar(kar(.8, 1, kis(e / 2, 0, 1))); const by = o('boyun'); for (const k of ['boy2', 'boy3', 'bas']) B[k].position.copy(B[k].userData.yer).multiplyScalar(by); B.bas.scale.setScalar(o('bas') / B.boy1.scale.x); B.boynuz.scale.setScalar(o('boynuz')); for (const a of 'LR') B['omuz' + a].scale.setScalar(o('kanat')); B.kuy1.scale.setScalar(o('kuyruk')); this.bc = o('bacak'); this.kz = kar(1, 0, kis(e / 2, 0, 1)); for (const a of 'LR') B['goz' + a].scale.setScalar(kar(1.34, 1, kis(e / 2, 0, 1))); for (const k of ['onL', 'onR', 'arL', 'arR']) B[k].scale.set(1.08 - .08 * this.bc, this.bc, 1.08 - .08 * this.bc); this.zirh.visible = e >= 2; this.tac.visible = e >= 3; }
  agizYeri(v) { return this.B.cene.localToWorld(v.set(0, .02, .66)); }
  agizYon(v) { return v.set(0, -.04, 1).transformDirection(this.B.bas.matrixWorld); }
  // hedefler: uc uçuş, cirp çırpış gücü, suz süzülme, agiz ağız, yat yatma, uyku, ye, sev sevinç, by/bx bakış, dal dalış, donus yatış
  tik(dt) {
    const h = this.h, p = this.p, B = this.B, t = (this.t += dt), y = (k, v) => { p[k] += (h[k] - p[k]) * (1 - Math.exp(-v * dt)); return p[k]; }; for (const k in h) y(k, k === 'agiz' ? 14 : k === 'uc' ? 3.2 : k === 'by' || k === 'bx' ? 5 : 4.5); const { uc, cirp, suz, agiz, yat, uyku, ye, sev, ger, dal } = p, g = this.gec;
    const k0 = 1 - uc; g.by += (p.by - g.by) * (1 - Math.exp(-3 * dt)); g.bx += (p.bx - g.bx) * (1 - Math.exp(-3 * dt)); g.d += (p.donus - g.d) * (1 - Math.exp(-2 * dt));
    this.faz += dt * (uc * (5.2 + 3.4 * cirp) * (1 - .75 * suz) + k0 * (1.3 + sev * 9)) / Math.pow(this.boy, .45); const f = this.faz, c = Math.sin(f), nf = Math.sin(t * (1.5 - .6 * uyku)); // nefes
    // gövde
    const yy = B.govde.userData.yer.y, in_ = (1 - this.bc) * .92, zip = Math.max(0, Math.sin(t * 9)) * sev * .22 * k0; B.govde.position.y = yy - in_ + uc * (in_ - c * .13 * cirp * (1 - suz)) + k0 * (nf * .018 - yat * (.50 - in_ * .55) + zip); B.govde.rotation.set(-uc * .10 + dal * .55 + k0 * (-ger * .30 - sev * .10 * Math.sin(t * 9 + .6)) + uc * Math.cos(f) * .05 * cirp, 0, g.d * .55 + sev * k0 * Math.sin(t * 4.5) * .05); B.govde.scale.setScalar(1 + nf * .012);
    // boyun ve baş: gövde oynasa da bakış yerinde kalır
    const ud = uc * .30, by = p.by, bx = p.bx, yem = ye * (.52 + .12 * Math.sin(t * 11)), sal = Math.sin(t * .9) * .05 * (1 - uyku); B.boy1.rotation.set(ud + yat * .25 + yem * .62 - ger * .38 + bx * .2 + uyku * .62 + c * .03 * uc, g.by * .30 + sal + uyku * .22, 0); B.boy2.rotation.set(ud * .8 + yem * .5 - ger * .2 + bx * .25 + uyku * .30, by * .28 + sal + uyku * .22, 0); B.boy3.rotation.set(ud * .5 + yem * .25 + ger * .1 + bx * .25 - uyku * .25, by * .25 + uyku * .16, 0);
    B.bas.rotation.set(-ud * 1.9 - dal * .35 + yem * -.35 + ger * .42 + bx * .4 + Math.sin(t * 1.1) * .03 - c * .05 * uc - uyku * .72 + sev * .12 * Math.sin(t * 9), by * .35 + Math.sin(t * .63) * .06 * (1 - uyku), -by * .10 + sev * .16 * Math.sin(t * 4.5) + uyku * .10); B.cene.rotation.x = kis(agiz * .62 + ye * (.22 + .22 * Math.sin(t * 11)) + .02 + nf * .012 + sev * .16, 0, .75);
    this.kir -= dt; if (this.kir < -.16) this.kir = 2 + Math.random() * 3.5; const kp = Math.max(uyku, this.kir < 0 ? Math.sin(-this.kir / .16 * Math.PI) : 0, .0 + ger * .18 + agiz * .1); const kz = this.kz - ger * .6 - agiz * .5 + sev * .4 - ye * .1; for (const a of 'LR') { const s = a === 'L' ? 1 : -1; B['kapak' + a].scale.y = Math.max(.02, kp); const q = B['kas' + a]; q.position.y = q.userData.yer.y + kz * .045 - uyku * .03; q.rotation.z = -s * (kz * .30); }
    // kuyruk: kök hareketi uca gecikerek iner
    for (let i = 1; i < 6; i++) { const q = B['kuy' + i], a = i / 5, w = uc ? 1 : 1; q.rotation.set(uc * (Math.sin(f - .7 * i) * .11 * cirp * (1 - suz * .7) + .03 - dal * .10) + k0 * ((i < 3 ? .09 : -.10) * (1 - yat) + yat * (i === 1 ? .22 : -.03) + Math.sin(t * 1.2 - i * .6) * .03) * w, (Math.sin(t * (1.1 + sev * 5) - i * .7) * (.07 + .10 * a + sev * .12) * (1 - .85 * uyku)) - g.by * .10 - g.d * .16 + uyku * .42 + yat * .10 * (1 - uyku), 0); }
    // kanatlar
    for (const a of 'LR') {
      const s = a === 'L' ? 1 : -1, r = (b, x, yv, z) => B[b + a].rotation.set(x, s * yv, s * z), kat = kis(k0 * (1 - ger * .9 - sev * .55), 0, 1) + 0, ac = 1 - kat, gen = (uc * cirp * (1 - .88 * suz) + k0 * ger * .15 + k0 * sev * .25) * ac, u = Math.sin(f), u2 = Math.sin(f - .75), u3 = Math.sin(f - 1.35), don = g.d * s * -.12;
      r('omuz', -Math.cos(f) * .16 * gen, dal * .75 * ac, (.10 + u * .66 * gen + suz * .06 + ger * .42 * k0 + don + nf * .01) * ac); r('dirsek', 0, -dal * .9 * ac, (u2 * .34 * gen - .04 * suz) * ac); r('bilek', 0, dal * .25 * ac, (u3 * .36 * gen) * ac);
      const top = Math.max(0, -Math.cos(f - .9)) * gen; for (let i = 0; i < 4; i++) r('p' + (i + 1), (i - 1) * .02 * u3 * gen, dal * (.5 - i * .1) * ac + top * (.20 - .05 * i) * ac, (u3 * .10 * gen * (i < 2 ? 1 : .6)) * ac);
      if (kat > .002) { const y = kat * kat * (3 - 2 * kat); for (const b of ['omuz', 'dirsek', 'bilek', 'p1', 'p2', 'p3', 'p4']) { const q = B[b + a]; q.quaternion.slerp(KAPALI[b + a], y); } B['omuz' + a].rotateX(s * nf * .012 * kat); }
      // bacaklar
      const yur = Math.sin(t * 7 + (a === 'L' ? 0 : Math.PI)) * (this.yuru || 0), ot = ger * .05; B['on' + a].rotation.set(uc * .95 + k0 * (yat * -1.05 - yur * .5 + ot) - B.govde.rotation.x * k0, 0, s * (.04 * uc + yat * .12)); B['onD' + a].rotation.x = -uc * .15 + k0 * (yat * .25 + Math.max(0, yur) * .6) ; B['onA' + a].rotation.x = uc * .75 + k0 * (yat * .80 - Math.max(0, yur) * .1); B['ar' + a].rotation.set(uc * .85 + k0 * (yat * -.75 + yur * .45 + ot) - B.govde.rotation.x * k0, 0, s * (.05 * uc + yat * .18)); B['arD' + a].rotation.x = uc * .55 + k0 * (yat * 1.25 + Math.max(0, -yur) * .5); B['arA' + a].rotation.x = uc * .55 - k0 * (yat * .50);
    }
    this.mat.userData.P.t.value = t % 628; const par = this.mat.userData.P.par; par.value = p.par * .7 + (this.e >= 3 ? .20 + .07 * Math.sin(t * 2) : 0); this.matA.userData.P.par.value = this.e >= 3 ? .25 : .08;
  }
  sil() { this.mat.dispose(); this.matA.dispose(); this.deri.skeleton.dispose(); this.root.removeFromParent(); }
}
export async function ejderYap(id, evre = 0) { return new Ejder3(await (OZ ??= oz().catch((e) => { OZ = null; throw e; })), id, evre); }
export const yumurtaYap = (id) => ekModel('ejder', { ates: 'ej_yumA', buz: 'ej_yumB', simsek: 'ej_yumS' }[id]);
