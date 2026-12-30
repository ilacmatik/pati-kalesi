// v184: akvaryumun üç boyutlu içi. Balıklar eski çizimlerin hacim verilmiş hâlidir: yanları resimden, gövde kalınlığı BICIM'den gelir, kuyruk gölgelendiricide bükülür.
// Ekrandaki yerler akvaryumSahne.js'in piksel dünyasıyla aynıdır: balık, yem ve dokunma hep üst üste oturur.
import * as THREE from 'three';
import { Sahne3, V, rnd, kis } from './sahne3.js?v=185';
import { ekModel } from './blender3d.js?v=185';
import { ORTA } from './grafik.js?v=185';
const UZ = 13.7, BOYH = 10, zam = { value: 0 };
// gövde: [x, orta y, yarı yükseklik] (resmin enine oranla); k: kalınlık oranı
const BICIM = {
  lepistes: { k: .62, g: [[.012, .30, 0], [.10, .325, .075], [.30, .345, .112], [.475, .338, .088], [.62, .338, .055], [.70, .338, .02]] },
  neon: { k: .55, g: [[.018, .30, 0], [.09, .30, .085], [.225, .304, .134], [.475, .31, .14], [.675, .30, .088], [.825, .294, .05], [.88, .294, .015]] },
  kilic: { k: .58, g: [[.025, .225, 0], [.09, .23, .07], [.175, .24, .109], [.325, .242, .125], [.525, .244, .08], [.675, .235, .06], [.74, .235, .015]] },
  copcu: { k: .72, g: [[.05, .425, 0], [.11, .39, .11], [.2, .369, .156], [.375, .344, .181], [.6, .35, .137], [.8, .331, .068], [.86, .33, .015]] },
  japon: { k: .78, g: [[.02, .375, 0], [.075, .365, .10], [.15, .356, .144], [.325, .356, .194], [.475, .344, .156], [.565, .313, .06], [.62, .31, .015]] },
  melek: { k: .27, g: [[.02, .634, 0], [.10, .634, .14], [.195, .634, .244], [.39, .647, .33], [.61, .646, .23], [.756, .659, .095], [.82, .66, .02]] },
  beta: { k: .62, g: [[.012, .394, 0], [.09, .39, .085], [.21, .388, .134], [.418, .373, .119], [.58, .373, .072], [.66, .373, .02]] },
  diskus: { k: .24, g: [[.02, .589, 0], [.08, .57, .16], [.18, .554, .30], [.43, .5, .39], [.643, .5, .30], [.80, .5, .10], [.86, .5, .02]] },
  arowana: { k: .5, g: [[.03, .175, 0], [.09, .19, .08], [.175, .215, .135], [.375, .228, .172], [.575, .22, .166], [.775, .2125, .1], [.862, .206, .066], [.92, .206, .015]] },
  palyaco: { k: .6, g: [[.02, .32, 0], [.08, .32, .12], [.22, .315, .195], [.45, .31, .20], [.66, .31, .125], [.77, .31, .07], [.83, .31, .015]] },
  cerrah: { k: .36, g: [[.02, .33, 0], [.09, .33, .12], [.25, .33, .215], [.48, .33, .22], [.70, .33, .11], [.79, .33, .045], [.84, .33, .012]] },
  kelebek: { k: .28, g: [[.02, .42, 0], [.10, .42, .05], [.20, .42, .20], [.45, .41, .32], [.68, .41, .20], [.80, .41, .06], [.85, .41, .015]] },
  denizati: { k: .8, dik: 1, g: [] },
  balon: { k: .92, g: [[.03, .40, 0], [.09, .40, .16], [.25, .40, .27], [.48, .40, .29], [.68, .40, .17], [.80, .40, .06], [.86, .40, .015]] },
  aslan: { k: .6, g: [[.12, .44, 0], [.18, .44, .09], [.32, .435, .145], [.52, .43, .13], [.72, .42, .07], [.80, .42, .045], [.86, .42, .012]] },
};
const GEO = {}, DOKU = {};
const gen = (G, x) => { if (x <= G[0][0] || x >= G.at(-1)[0]) return null; let i = 1; while (G[i][0] < x) i++; const a = G[i - 1], b = G[i], u = (x - a[0]) / (b[0] - a[0]), s = u * u * (3 - 2 * u); return [a[1] + (b[1] - a[1]) * s, Math.sqrt(a[2] ** 2 + (b[2] ** 2 - a[2] ** 2) * u)]; };
// resimden gövde: alfa kanalı dolu yerlere ağ örülür, iki yüzü vardır
function govde(t, im) {
  if (GEO[t]) return GEO[t]; const B = BICIM[t], W = im.naturalWidth || im.width, H = im.naturalHeight || im.height, o = H / W, nx = 46, ny = Math.max(12, Math.round(nx * o)), c = document.createElement('canvas'), w = c.width = nx * 3, h = c.height = ny * 3, q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0, w, h); const D = q.getImageData(0, 0, w, h).data, alfa = (i, j) => { let m = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const X = kis(i * 3 + a, 0, w - 1), Y = kis(j * 3 + b, 0, h - 1); m = Math.max(m, D[(Y * w + X) * 4 + 3]); } return m > 40; };
  const kal = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = i / nx, y = j / ny * o; let z = .0035; if (B.dik) { let a = i; const ic = (k) => alfa(k, j); let l = i, r = i; if (ic(a)) { while (l > 0 && ic(l - 1)) l--; while (r < nx && ic(r + 1)) r++; const m = (l + r) / 2, y2 = Math.max(1, (r - l) / 2 + .6); z = Math.max(z, Math.sqrt(Math.max(0, 1 - ((i - m) / y2) ** 2)) * Math.min(.11, y2 / nx) * B.k); } } else { const g = gen(B.g, x); if (g && g[1] > .004) { const d = Math.abs(y - g[0]) / g[1]; if (d < 1) z = Math.max(z, g[1] * B.k * Math.sqrt(1 - d * d)); } } kal.push(z); }
  const P = [], U = [], I = [], S = nx + 1, n = S * (ny + 1); for (const s of [1, -1]) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { P.push(i / nx - .5, (.5 - j / ny) * o, s * kal[j * S + i]); U.push(i / nx, 1 - j / ny); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (!(alfa(i, j) || alfa(i + 1, j) || alfa(i, j + 1) || alfa(i + 1, j + 1))) continue; const a = j * S + i, b = a + 1, d = a + S, e = d + 1; I.push(a, d, b, b, d, e, a + n, b + n, d + n, b + n, e + n, d + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), .9); g.userData.ortak = true; return (GEO[t] = g);
}
function doku(k, im) { if (DOKU[k]) return DOKU[k]; const t = im instanceof HTMLCanvasElement ? new THREE.CanvasTexture(im) : new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return (DOKU[k] = t); }
export class Akv3 extends Sahne3 {
  constructor(g, o) {
    super(g, { arka: 0x1c7a98, sis: 0x1c7a98, sis0: UZ - 1, sis1: UZ + 16, gok: 0xc8f4ff, yer: 0x9a8a5a, gokG: .95, gunes: 0xfff6dc, gunesG: .8, gunesY: [-2.5, 14, 5], golge: 7, ortam: .3, sinif: 'akv3s', fov: 40 });
    this.o = o; this.B = new Map(); this.sus = {}; this.sal = []; this.oda = ''; this.env = new THREE.Group(); this.sc.add(this.env); this.gunes.shadow.camera.top = 9; this.gunes.shadow.camera.updateProjectionMatrix(); this.isiklar();
  }
  // piksel → dünya: z derinliğindeki düzlemde
  px(x, y, z = 0) { const k = (UZ - z) / UZ, a = BOYH / this.H; return V((x - this.W / 2) * a * k, (this.H / 2 - y) * a * k, z); }
  isiklar() {
    // yukarıdan süzülen ışık huzmeleri
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'), I = x.createImageData(64, 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 64; i++) { const u = Math.sin(i / 63 * Math.PI) ** 1.6, v = (1 - j / 127) ** 1.5 * Math.min(1, j / 10); I.data.set([255, 255, 255, 255 * u * v], (j * 64 + i) * 4); } x.putImageData(I, 0, 0); const t = this.tx = new THREE.CanvasTexture(c);
    this.hz = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, -.5, 0), new THREE.MeshBasicMaterial({ map: t, color: 0xd8fff4, transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.userData.at = 1; m.position.set(-3 + i * 1.25, 7.2, -5.5 + (i % 3) * 1.6); m.scale.set(1.2 + (i % 3) * .5, 12, 1); m.rotation.z = -.16 + i * .06; this.sc.add(m); this.hz.push(m); }
    // arkadaki su: üstü aydınlık, dibi koyu
    const c2 = document.createElement('canvas'); c2.width = 4; c2.height = 256; const y = c2.getContext('2d'); this.gc = [c2, y]; const t2 = this.t2 = new THREE.CanvasTexture(c2); t2.colorSpace = THREE.SRGBColorSpace; const w = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), new THREE.MeshBasicMaterial({ map: t2, fog: false })); w.userData.at = 1; w.position.set(0, 1, -9.8); this.sc.add(w);
    // suyun yüzü ve kumdaki ışık oyunu
    const su = (o, k) => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: zam, g: { value: o } }, vertexShader: 'varying vec3 p; void main(){ vec4 w=modelMatrix*vec4(position,1.); p=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: `varying vec3 p; uniform float t,g; float d(vec2 u){ float a=0.; vec2 q=u; for(int i=0;i<3;i++){ q+=vec2(sin(q.y*1.7+t*.7+float(i)*2.1),cos(q.x*1.6-t*.6+float(i)*1.3))*.55; a+=abs(sin(q.x+q.y*.6)); } return pow(max(0.,1.-a/3.*1.35),2.2); } void main(){ float c=d(p.xz*${k.toFixed(2)}); gl_FragColor=vec4(vec3(.85,1.,.92)*c*g*smoothstep(-9.5,-4.5,p.z),1.); }` }); const q = new THREE.Mesh(new THREE.PlaneGeometry(26, 14).rotateX(-Math.PI / 2), m); q.userData.at = 1; return q; };
    const a = this.yuzey = su(.9, .8); a.position.set(0, 5.2, -4); a.rotation.x = Math.PI; a.material.side = THREE.DoubleSide; this.sc.add(a); const b = this.kum = su(.55, 1.5); b.position.set(0, .06, -2); b.renderOrder = 2; this.env.add(b);
  }
  renk(tuz) { const [c, x] = this.gc, g = x.createLinearGradient(0, 0, 0, 256), K = tuz ? ['#c8fff4', '#52c8e0', '#1f7fc0', '#14508c'] : ['#d8ffe8', '#5cc6c8', '#1f86a0', '#125a78']; K.forEach((k, i) => g.addColorStop([.14, .3, .55, 1][i], k)); x.fillStyle = g; x.fillRect(0, 0, 4, 256); this.t2.needsUpdate = true; const s = tuz ? 0x1c78b8 : 0x1c7a98; this.sc.fog.color.set(s); this.sc.background.set(s); }
  // sallanan bitki: köke yakın yer durur, uç gider gelir
  salla(m, guc = 1) { m.traverse((o) => { if (!o.isMesh || o.userData.sal) return; o.userData.sal = 1; const e = o.material, k = e.clone(), on = e.onBeforeCompile; k.onBeforeCompile = (s, r) => { on?.call(e, s, r); s.uniforms.zt = zam; s.vertexShader = 'uniform float zt;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n vec3 kp=(modelMatrix*vec4(0.,0.,0.,1.)).xyz; float kh=max(0.,position.y); float ks=pow(kh,1.35)*${(.075 * guc).toFixed(3)}; transformed.x+=sin(zt*1.25+kp.x*2.1+position.y*1.4)*ks; transformed.z+=cos(zt*.95+kp.z*1.7+position.y*1.2)*ks*.6;`); }; k.customProgramCacheKey = () => 'akvsal' + guc; o.material = k; this.sal.push(k); }); }
  async koy(ad, x, z, r = 0, s = 1, ayna = 1, dosya = 'akv') { const m = await ekModel(dosya, ad); if (!m || this.bitti) return null; const q = new THREE.Group(); q.add(m); q.position.set(x, 0, z); q.rotation.y = r; q.scale.set(s * ayna, s, s); m.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); this.env.add(q); return q; }
  async kur(tuz) { // oda değişince dekor yeniden kurulur
    const oda = tuz ? 'tuz' : 'tatli'; if (this.oda === oda) return; this.oda = oda; for (const o of [...this.env.children]) if (o !== this.kum) this.env.remove(o); this.sus = {}; this.kapak = this.tepe = null; this.renk(tuz); const Y = [];
    const e = async (...a) => { const m = await this.koy(...a); if (this.oda !== oda) { if (m) this.env.remove(m); return null; } return m; }, bit = async (ad, x, z, r, s, a) => { const m = await e(ad, x, z, r, s, a); if (m) this.salla(m); };
    Y.push(e('ak_kum', 0, 0));
    if (tuz) { Y.push(e('ak_resif', 0, -.6), e('ak_anemon', -1.15, .1, 0, 1.15).then((m) => m && this.salla(m, 1.6)), e('ak_anemon', 1.45, -1.3, 1, .9).then((m) => m && this.salla(m, 1.6)), e('as_mercan', 1.75, -.2, .4, .9), e('as_yelpaze', -1.9, -1.5, .2, 1.1).then((m) => m && this.salla(m, .5)), e('as_beyin', .55, .9, 0, .7), e('as_sunger', -.3, -2.4, 0, .85), e('ak_kaya3', -1.75, 1.2, .5, .8)); }
    else { Y.push(e('ak_kale', .42, -4.1, -.08, 1.05), e('ak_kok', -2.05, -1.9, .1, 1.05), e('ak_kok', 2.65, -2.5, -.25, 1.0, -1), e('ak_kaya1', 1.85, -.4, .4, .75), e('ak_kaya2', -1.75, .7, 0, .85), e('ak_kaya3', 2.75, -4.4, 0, 1.4), e('ak_blok', 1.0, 1.35, .25, .72)); for (const a of [['ak_yosun1', -2.35, -3.2, 0, 1.1], ['ak_yosun2', 2.3, -3.3, 0, 1.15], ['ak_yosun1', 2.95, -5, 1, 1.25], ['ak_yosun2', -3.0, -5, 1, 1.4], ['ak_yosun3', -.95, -1.1, 0, .9], ['ak_yosun3', 1.5, .5, 1, .8], ['ak_yosun4', -1.35, -1.5, 0, .85], ['ak_yosun4', 1.85, -1.9, 1, .9], ['ak_yosun3', -1.9, 1.7, 2, .9], ['ak_yosun2', -1.5, -5.6, 2, 1.2], ['ak_yosun1', 5.2, -4, 0, 1.4], ['ak_yosun1', -5.2, -4, 2, 1.4]]) Y.push(bit(...a)); }
    await Promise.all(Y); if (!this.bitti && this.oda === oda) { this.susler(this._S || {}); this.g.renderer.shadowMap.needsUpdate = true; }
  }
  // satın alınan süsler
  susler(S) {
    this._S = S; if (this.oda !== 'tatli') return; for (const k in this.sus) if (!S[k]) { const o = this.sus[k]; delete this.sus[k]; if (o?.isObject3D) this.env.remove(o); if (k === 'gemi') { this.tepe?.forEach((m) => this.env.remove(m)); this.tepe = null; } if (k === 'sandik' && this.kapak) { this.env.remove(this.kapak); this.kapak = null; } }
    for (const k in S) { if (!S[k] || this.sus[k] || !SUS_YER[k]) continue; const [x, z, r, s, y = 0] = SUS_YER[k]; this.sus[k] = 1; if (k === 'gemi') for (const [a, b, c, d] of [[-2.2, -7.2, .4, 3.3], [.7, -7.4, 2, 3.6], [2.6, -6.6, 1, 2.4]]) this.koy('ak_kaya1', a, b, c, d).then((m) => { if (m) (this.tepe ??= []).push(m); }); this.koy('as_' + k, x, z, r, s).then((m) => { if (!m || this.oda !== 'tatli' || !this._S[k]) { if (m) this.env.remove(m); delete this.sus[k]; return; } this.sus[k] = m; m.position.y = y; if (k === 'yelpaze') this.salla(m, .5); m.userData.ac = .01; }); if (k === 'sandik') this.koy('as_kapak', x, z, r, s).then((m) => { if (!m) return; if (this.oda !== 'tatli' || !this._S.sandik) return this.env.remove(m); const a = r - .35; m.rotation.y = a; m.position.set(x - Math.sin(a) * .29 * s, .53 * s, z - Math.cos(a) * .29 * s); m.rotation.order = 'YXZ'; this.kapak = m; }); }
  }
  balik(f, P, L, resim, h) { // f: ekonomideki balık, P: ekrandaki hâli, L: piksel boyu
    let b = this.B.get(f.id); const an = f.t + (f.c || ''); if (b && b.an !== an) { this.sc.remove(b.G); b = null; }
    if (!b) {
      const im = resim(f.t, f.c); if (!im) return; const bic = resim(f.t); if (!bic) return; const u = { f: { value: 0 }, a: { value: .06 } }, mt = new THREE.MeshStandardMaterial({ map: doku(an, im), alphaTest: .38, roughness: .42, metalness: .06, emissive: 0xffffff, emissiveMap: doku(an, im), emissiveIntensity: .3 }), dik = BICIM[f.t].dik;
      mt.onBeforeCompile = (s) => { s.uniforms.bf = u.f; s.uniforms.ba = u.a; s.vertexShader = 'uniform float bf,ba;\n' + s.vertexShader.replace('#include <begin_vertex>', dik ? '#include <begin_vertex>\n transformed.z+=sin(bf+position.y*3.)*ba*.35*smoothstep(.1,-.7,position.y);' : '#include <begin_vertex>\n float bt=position.x+.5; transformed.z+=(sin(bf-bt*4.2)*(.10+bt*bt*1.55)-sin(bf)*.08)*ba; transformed.z+=sin(bf*1.7+position.y*16.+bt*5.)*.10*ba*smoothstep(.12,.34,abs(position.y))*bt;'); }; mt.customProgramCacheKey = () => 'balik' + (dik ? 1 : 0);
      const m = new THREE.Mesh(govde(f.t, bic), mt); m.castShadow = true; m.userData.b = 1; const G = new THREE.Group(); G.rotation.order = 'YZX'; G.add(m); this.sc.add(G); b = { G, m, u, an, z: rnd(-2.4, .9), hz: rnd(-2.4, .9), zt: rnd(2, 7), ya: 0, oran: (bic.naturalHeight || bic.height) / (bic.naturalWidth || bic.width) }; this.B.set(f.id, b);
    }
    b.gor = this.t; const dt = h; if ((b.zt -= dt) < 0) { b.zt = rnd(4, 9); b.hz = rnd(-2.6, 1); } const hd = P.on3 ? .9 : b.hz, vz = kis(hd - b.z, -.5, .5) * Math.min(1, .25 + (P.sur || 0) / 40); b.z += vz * dt; b.ya += (kis(vz * 1.1, -.5, .5) - b.ya) * Math.min(1, dt * 2.5);
    const k = (UZ - b.z) / UZ, S = L * BOYH / this.H * k, p = this.px(P.x, P.y + Math.sin(P.faz * .35) * 2.5, b.z), G = b.G; G.position.copy(p); G.scale.setScalar(S * (1 + P.agiz * .04)); const d = P.don; G.rotation.y = (1 + d) / 2 * Math.PI + b.ya * (d > 0 ? -1 : 1) * .9 + Math.sin(this.t * .7 + f.id) * .10; G.rotation.z = (P.eg || 0) * .8; if (f.h) G.rotation.x = .9; else G.rotation.x *= .9;
    b.u.f.value = P.faz * 1.9; b.u.a.value = f.h ? .03 : kis(.055 + (P.sur || 0) * .0011, .05, .16); P.k3 = 1 / k; return true;
  }
  ciz(dt, kumPx, kir) {
    zam.value = this.t; for (const [id, b] of this.B) if (b.gor !== this.t) { this.sc.remove(b.G); b.m.material.dispose(); this.B.delete(id); }
    this.env.position.y = this.px(0, kumPx).y; this.hz.forEach((m, i) => { m.material.opacity = (.13 + .09 * Math.sin(this.t * .5 + i * 1.9)) * (1 - kir * .7); m.position.x = -3 + i * 1.25 + Math.sin(this.t * .16 + i) * .35; });
    if (this.kapak) { const s = Math.sin(this.t * .55), a = s > .55 ? Math.sin((s - .55) / .45 * Math.PI / 2) : 0; this.kapak.rotation.x = -a * 1.15; if (a > .35 && Math.random() < dt * 16) this.o.kabarcik?.(this.kapak); } for (const k in this.sus) { const m = this.sus[k]; if (m?.userData?.ac < 1) { const u = m.userData.ac = Math.min(1, m.userData.ac + dt * 1.8), s = SUS_YER[k][3]; m.scale.setScalar(s * (1 + Math.sin(u * Math.PI) * .18) * Math.min(1, u * 2)); } }
    this.kamKoy(V(0, 0, 0), UZ, V(0, 0, 1)); this.frame(dt);
  }
  ekranda(o) { const v = V(); o.getWorldPosition(v); v.y += .2; return this.ekran(v); }
  kapat() { for (const b of this.B.values()) b.m.material.dispose(); this.sal.forEach((m) => m.dispose()); this.tx.dispose(); this.t2.dispose(); super.kapat(); }
}
export const SUS_YER = { gemi: [-.35, -7.0, .16, 1.3, 1.75], sandik: [-.75, -.55, .15, .78], amfora: [1.75, -1.35, 0, .85], dalgic: [.55, .35, -.25, .62], mercan: [1.35, -2.7, 0, 1.05], yelpaze: [-1.5, -2.9, .15, .88], beyin: [-1.6, -.35, 0, .72], sunger: [2.35, -1.6, 0, 1.0], heykel: [-.95, -3.4, .35, .95], sutun: [2.35, -5.6, -.2, 1.15], kemer: [-.75, -5.0, .1, 1.1], capa: [-1.05, 1.0, .5, .62] };
