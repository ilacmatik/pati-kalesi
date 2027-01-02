// Pati Kalesi — parlak grafik paketi: yumuşak kenarlı kutular, gerçekçi malzeme, gökyüzü yansıması, su, çim, ışık parlaması ve temas gölgesi.
import * as THREE from 'three';

export const PARLAK = (() => { try { const q = localStorage.getItem('pk_kalite') || 'orta'; return q !== 'dusuk' && q !== 'endusuk'; } catch { return true; } })();

// v160: gerçek ORTA ayar: aynı renkler ve gölgeler; son işlem, gökyüzü yansıması ve ince doku yok (ekran kartı işi yarıdan az).
// iPhone'ların ekran kartı güçlü: orada orta ayar eskisi gibi kalır.
export const APPLE = /iPhone|iPad|Mac OS X/.test(navigator.userAgent || '');
export const ORTA = PARLAK && !APPLE && (() => { try { return localStorage.getItem('pk_kalite') !== 'yuksek'; } catch { return true; } })();

// ---------- pahlı kutu: köşeler ışığı yakalar ----------
export function pahli(w, h, d) {
  const m = Math.min(w, h, d), b = Math.min(.05, m * .22); if (b < .016) return new THREE.BoxGeometry(w, h, d);
  const X = w / 2, Y = h / 2, Z = d / 2, x = X - b, y = Y - b, z = Z - b, pos = [], nor = [], ix = [];
  // her köşenin üç noktası (x, y, z yüzünde); normaller yüze yakın ama hafif yuvarlak
  const V = {}, ek = (k, p, n) => { V[k] = pos.length / 3; pos.push(...p); const l = Math.hypot(...n); nor.push(n[0] / l, n[1] / l, n[2] / l); };
  for (const a of [-1, 1]) for (const c of [-1, 1]) for (const e of [-1, 1]) { const k = `${a}${c}${e}`, t = .1; ek('x' + k, [a * X, c * y, e * z], [a, c * t, e * t]); ek('y' + k, [a * x, c * Y, e * z], [a * t, c, e * t]); ek('z' + k, [a * x, c * y, e * Z], [a * t, c * t, e]); }
  const P = (i) => new THREE.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]), u = new THREE.Vector3(), v = new THREE.Vector3();
  const uc = (i, j, k) => { const A = P(i), B = P(j), C = P(k); u.subVectors(B, A).cross(v.subVectors(C, A)); (u.dot(A.add(B).add(C)) >= 0) ? ix.push(i, j, k) : ix.push(i, k, j); }, dort = (a, b2, c, e) => { uc(a, b2, c); uc(a, c, e); };
  const S = [-1, 1]; for (const a of S) { dort(V[`x${a}-1-1`], V[`x${a}1-1`], V[`x${a}11`], V[`x${a}-11`]); dort(V[`y-1${a}-1`], V[`y1${a}-1`], V[`y1${a}1`], V[`y-1${a}1`]); dort(V[`z-1-1${a}`], V[`z1-1${a}`], V[`z11${a}`], V[`z-11${a}`]);
    for (const c of S) { dort(V[`x${a}${c}-1`], V[`x${a}${c}1`], V[`y${a}${c}1`], V[`y${a}${c}-1`]); dort(V[`x${a}-1${c}`], V[`x${a}1${c}`], V[`z${a}1${c}`], V[`z${a}-1${c}`]); dort(V[`y-1${a}${c}`], V[`y1${a}${c}`], V[`z1${a}${c}`], V[`z-1${a}${c}`]); for (const e of S) uc(V[`x${a}${c}${e}`], V[`y${a}${c}${e}`], V[`z${a}${c}${e}`]); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(ix); return g;
}
// ---------- yaprak öbeği: yumuşak gölgeli, hafif girintili çıkıntılı ----------
export function yaprak(r) {
  const g = new THREE.IcosahedronGeometry(r, (r < .5 ? 2 : 3) - (ORTA ? 1 : 0)), p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const k = 1 + .07 * Math.sin(v.x * 9 + r * 7) * Math.sin(v.y * 8 + 1) + .06 * Math.sin(v.z * 11 + v.x * 5); n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, v.x * r * k, v.y * r * k, v.z * r * k); }
  return g;
}

const GURULTU = `
float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
const dunya = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDP;').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 dp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n dp=instanceMatrix*dp;\n#endif\n vDP=(modelMatrix*dp).xyz; }'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDP;' + GURULTU); };
// ---------- ana malzeme: köşe rengine göre altın parlar, pencere ışır, taş ve yaprakta ince doku ----------
export function parlakMat(o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .74, metalness: 0, ...o });
  m.onBeforeCompile = (sh) => { dunya(sh);
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 vec3 kr=diffuseColor.rgb; float altin=smoothstep(.5,.62,kr.r)*smoothstep(.40,.47,kr.g)*(1.-smoothstep(.60,.68,kr.g))*(1.-smoothstep(.10,.16,kr.b));
 float cam=step(.93,kr.r)*smoothstep(.68,.72,kr.g)*(1.-smoothstep(.80,.86,kr.g))*step(.1,kr.b)*(1.-step(.35,kr.b));
 float yes=smoothstep(.02,.12,kr.g-max(kr.r,kr.b));
 float dk=${ORTA ? 'n3(vDP*6.)' : 'n3(vDP*5.)*.6+n3(vDP*13.)*.4'}; diffuseColor.rgb*=mix(.93+.14*dk,.74+.5*dk,yes);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.3,altin); roughnessFactor=clamp(roughnessFactor+(dk-.5)*.18+yes*.12,.2,1.);')
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n metalnessFactor=mix(metalnessFactor,${ORTA ? '.15' : '.72'},altin);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=cam*vec3(1.25,.72,.2)*1.15+altin*vec3(.16,.09,.01);')
      .replace('#include <opaque_fragment>', `float kn=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.); outgoingLight+=kn*(.35+.65*saturate(normal.y))*vec3(1.,.9,.72)*(.10+.32*diffuseColor.rgb);
#include <opaque_fragment>`); };
  return m;
}
// ---------- zemin: tekrar eden doku kırılır, açık-koyu çayır lekeleri, papatya öbekleri ----------
// kışın ve yılbaşında karın kalınlığı (0-1): çim, yol, çatı ve ağaç aynı değeri okur, sahne.js yavaşça değiştirir
export const KAR = { value: 0 };
export function cimMat(map, renk, ic) {
  const m = new THREE.MeshStandardMaterial({ map, color: renk, roughness: .95 }); m.customProgramCacheKey = () => 'cim' + !!ic;
  m.onBeforeCompile = (sh) => { dunya(sh); sh.uniforms.kar = KAR; sh.fragmentShader = 'uniform float kar;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
 vec2 yp=vDP.xz; float ln=dot(texture2D(map,vMapUv*.8).rgb,vec3(.3,.6,.1)), a=n3(vec3(yp*.10,1.)), b=n3(vec3(yp*.55+a*2.,4.)), ot=n3(vec3(yp.x*7.+yp.y*2.,yp.y*3.2,2.));
 vec3 koyu=vec3(${ic ? '.235,.455,.085' : '.235,.435,.085'}), orta=vec3(${ic ? '.335,.575,.115' : '.335,.550,.115'}), acik=vec3(${ic ? '.470,.690,.170' : '.475,.665,.170'});
 float k=a*.62+b*.38; vec3 y=mix(koyu,orta,smoothstep(.18,.5,k)); y=mix(y,acik,smoothstep(.5,.82,k)); y*=(.86+.20*ot)*(.84+1.0*ln);
 vec2 hc=floor(yp*2.4), hf=fract(yp*2.4)-.5; float hr=h31(vec3(hc,3.)); if(hr<.16*smoothstep(.56,.74,b)){ vec2 o=hf-(vec2(h31(vec3(hc,5.)),h31(vec3(hc,7.)))-.5)*.6; float q=length(o), an=atan(o.y,o.x); float yap=1.-smoothstep(.11,.14,q+.025*cos(an*5.)); y=mix(y,hr<.05?vec3(.95,.62,.10):vec3(.92,.90,.84),yap); y=mix(y,vec3(.95,.55,.05),1.-smoothstep(.035,.05,q)); }
 float ke=.73-.43*kar, km=min(1.,kar*3.)*smoothstep(ke,ke+.16,k+.16*(ot-.5)); diffuseColor.rgb=mix(diffuseColor.rgb*y,vec3(.87,.91,.97)*(.88+.10*ot+.12*b),km*.95);`); };
  return m;
}
// ---------- toprak yol: kenarı çime karışır, içinde gömülü yassı taşlar ----------
export function yolMat(o) {
  const m = new THREE.MeshLambertMaterial(o);
  m.onBeforeCompile = (sh) => { dunya(sh); sh.uniforms.kar = KAR; sh.fragmentShader = 'uniform float kar;\n' + sh.fragmentShader.replace('#include <alphamap_fragment>', `
 vec2 yp=vDP.xz; float ya=texture2D(alphaMap,vAlphaMapUv).g, g1=n3(vec3(yp*2.6,1.)), g2=n3(vec3(yp*9.,2.)); ya=smoothstep(.30,.56,ya+(g1-.5)*.46+(g2-.5)*.16);
 vec3 tr=mix(vec3(.50,.285,.135),vec3(.72,.47,.255),g1*.6+g2*.4); tr*=1.06+.22*n3(vec3(yp*.7,5.));
 vec2 tc=floor(yp*2.1), tf=fract(yp*2.1); float en=9.; vec3 tid=vec3(0.); for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){ vec2 c=vec2(float(i),float(j)); vec3 kk=vec3(tc+c,1.); float h=h31(kk), h2=h31(kk+3.); vec2 q=c+.5+(vec2(h,h2)-.5)*.62-tf; float an=atan(q.y,q.x); float d=length(q*vec2(1.,1.25))-(h2>.42?.20+.20*h:-1.)-.03*sin(an*3.+h*20.); if(d<en){en=d;tid=vec3(h,h2,0.);} }
 float ts=1.-smoothstep(-.05,.02,en); vec3 tas=mix(vec3(.50,.44,.36),vec3(.74,.69,.60),tid.x)*(.80+.34*g2); tas*=.78+.34*smoothstep(0.,-.14,en); tr*=1.-.38*(1.-smoothstep(.0,.13,en))*(1.-ts); float ic=smoothstep(.55,.95,ya); tr=mix(tr,tas,ts*ic);
 tr=mix(tr,vec3(.87,.91,.97),kar*(.22+.68*smoothstep(.50,.66,g1*.7+g2*.3))*(1.-.45*ts)); diffuseColor=vec4(tr*diffuse,ya*opacity);`); };
  return m;
}
// ---------- kıyı: suya uzaklık (+ su, - kara). K: { deniz, ada:[[x,z,r]] } ya da { c:[x,z], r:[rx,rz] } ----------
const kiyiGL = (K) => K.gl ?? `float kiyi(vec2 p){ ${K.deniz ? `float d=p.y-(60.6+sin(p.x*.23)*.7+sin(p.x*.07+1.)*1.1); ${(K.ada || []).map(([x, z, r]) => `d=min(d,length(p-vec2(${x.toFixed(2)},${z.toFixed(2)}))-${r.toFixed(2)});`).join(' ')} return d;` : `vec2 q=(p-vec2(${K.c.map((v) => v.toFixed(2))}))/vec2(${K.r.map((v) => v.toFixed(2))}); float f=max(length(q),.001); return (.96-f)*f/length(q/vec2(${K.r.map((v) => v.toFixed(2))}));`} }`;
// kum: ıslak kenar, rüzgâr izi, deniz kabukları; çime dağılarak karışır (en: kumsalın eni)
export function kumMat(K, en = 1.6) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide }); m.customProgramCacheKey = () => 'kum' + JSON.stringify(K) + en;
  m.onBeforeCompile = (sh) => { dunya(sh); sh.fragmentShader = sh.fragmentShader.replace('void main() {', kiyiGL(K) + '\nvoid main() {').replace('#include <map_fragment>', `
 vec2 yp=vDP.xz; float uz=smoothstep(.10,.03,length(fwidth(yp))); float kd=kiyi(yp), g1=n3(vec3(yp*1.1,1.)), g2=mix(.5,n3(vec3(yp*8.,2.)),uz); float iz=sin((yp.y+yp.x*.25)*7.+g1*7.)*.5+.5;
 vec3 km=mix(vec3(.70,.50,.255),vec3(.90,.72,.43),g1*.55+iz*.18+g2*.27); km=mix(km,vec3(.42,.285,.14),(1.-smoothstep(.15,.75,-kd+(g1-.5)*.5))*.85);
 vec2 hc=floor(yp*2.2); float hr=h31(vec3(hc,9.)); if(hr<.075&&kd<-.4){ vec2 o=fract(yp*2.2)-.5-(vec2(h31(vec3(hc,5.)),h31(vec3(hc,7.)))-.5)*.5; float q=length(o*vec2(1.,1.35)); km=mix(km*(1.-.35*(1.-smoothstep(.10,.2,q))),hr<.03?vec3(.95,.72,.62):hr<.055?vec3(.90,.87,.80):vec3(.50,.45,.40),1.-smoothstep(.08,.11,q)); }
 diffuseColor.rgb=km; diffuseColor.a=smoothstep(.12,-.12,-kd-${en.toFixed(2)}+(g1-.5)*1.1+(g2-.5)*.3);`); };
  return m;
}
// ---------- su: kıyıda saydam turkuaz, açıkta derin mavi; kıyıya vuran köpüklü dalgalar ----------
export const suZaman = { value: 0 }, suKarart = { value: 1 };
export function suMat(K) {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, uniforms: { t: suZaman, kr: suKarart, gun: { value: new THREE.Vector3(-.68, .68, .27).normalize() } }, fog: false,
    vertexShader: 'varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `uniform float t,kr; uniform vec3 gun; varying vec3 w; ${GURULTU}
 ${kiyiGL(K)}
 float yk(vec2 p){ float g=n3(vec3(p*.55+vec2(t*.10,t*.07),t*.12)); return g*.55+n3(vec3(p*2.1-vec2(t*.22,-t*.16),t*.3+7.))*.33+(sin(p.x*1.3+p.y*2.1+g*5.+t*1.1)*.5+.5)*.12; }
 void main(){ vec2 p=w.xz; float uz=smoothstep(.14,.05,length(fwidth(p))), e=.07,h=yk(p); vec3 n=normalize(vec3((h-yk(p+vec2(e,0)))/e*.55,1.,(h-yk(p+vec2(0,e)))/e*.55)); vec3 v=normalize(cameraPosition-w);
 float g=n3(vec3(p*.9,t*.1)), g3=n3(vec3(p*4.2+n.xz*2.,t*.45)), d=kiyi(p)+(g-.5)*.55, s=d+.20*sin(t*.85+g*3.); if(s<0.) discard;
 vec3 r=mix(vec3(.20,.66,.56),vec3(.022,.32,.44),smoothstep(.1,${K.deniz ? '4.5' : '2.8'},d)); r=mix(r,${K.deniz ? 'vec3(.006,.105,.30),smoothstep(2.5,15.,d)' : 'vec3(.012,.19,.34),smoothstep(2.2,6.5,d)'}); r*=.74+.56*h;
 float ks=1.-abs(g3*2.-1.); r+=vec3(.24,.40,.34)*pow(ks,7.)*(1.-smoothstep(.3,5.,d))*.55;
 r=mix(r,vec3(.50,.80,.90),smoothstep(.70,.74,h+(g3-.5)*.16)*.26);
 float f=pow(1.-max(dot(n,v),0.),3.); r=mix(r,vec3(.50,.76,.95),.06+.55*f); vec3 hv=normalize(v+gun); r+=vec3(1.6,1.4,1.05)*pow(max(dot(n,hv),0.),300.)*1.3*(.35+.65*uz);
 float ln=fract(d*.42+t*.13+g*.55), dl=smoothstep(.78,.95,ln)*(1.-smoothstep(.95,1.,ln))*(1.-smoothstep(1.,${K.deniz ? '4.8' : '2.4'},d))*smoothstep(.25,.62,g3+.12);
 float kp=1.-smoothstep(.10,.34,s+(g3-.5)*.40); r=mix(r,vec3(.93,.98,1.),clamp(kp*.92+dl*.75,0.,1.));
 float al=mix(.52,1.,smoothstep(0.,1.9,d)); al=max(al,kp)*smoothstep(0.,.06,s); gl_FragColor=vec4(r*kr,al);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
}
// ---------- çim tutamları: rüzgârda sallanır, 22 birimlik parçalar hâlinde; ekranda görünmeyen parça çizilmez ----------
export function cimTutam(uygun, n = ORTA ? 5000 : 9000, yuk = null, [ax, aw, az, ah] = [-44, 88, -44, 97]) { // yuk: zeminin yüksekliği (aile adası)
  const v = [], nr = [], k = []; for (let i = 0; i < 5; i++) { const a = i * 1.26, r = .05 + (i % 2) * .05, h = .2 + (i % 3) * .06, x = Math.cos(a) * r, z = Math.sin(a) * r, g = .032, dx = Math.cos(a + 1.57) * g, dz = Math.sin(a + 1.57) * g; v.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x * 2.1, h, z * 2.1); for (let j = 0; j < 3; j++) nr.push(x, 1, z); k.push(0, 0, 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nr, 3)); g.setAttribute('uc', new THREE.Float32BufferAttribute(k, 1));
  const m = new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.DoubleSide }); m.onBeforeCompile = (sh) => { sh.uniforms.rz = suZaman; sh.vertexShader = 'uniform float rz; attribute float uc; varying float vU;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vU=uc; transformed.xz+=uc*.05*sin(rz*1.7+instanceMatrix[3].x*.6+instanceMatrix[3].z*.4+vec2(0.,1.3));'); sh.fragmentShader = 'varying float vU;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb*=.4+1.15*vU;').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);'); };
  const im = new THREE.InstancedMesh(g, m, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), c = new THREE.Color(), yk = new THREE.Vector3(0, 1, 0); let i = 0, d = 0, sd = 5; const R = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  while (i < n && d++ < n * 8) { const x = ax + R() * aw, z = az + R() * ah; if (!uygun(x, z)) continue; const kum = 1 + (R() < .5 ? 0 : 4); for (let j = 0; j < kum && i < n; j++) { q.setFromAxisAngle(yk, R() * 6.28); s.setScalar(.9 + R() * .9); const cx = x + (R() - .5) * .7, cz = z + (R() - .5) * .7; M.compose(new THREE.Vector3(cx, yuk ? yuk(cx, cz) : 0, cz), q, s); im.setMatrixAt(i, M); im.setColorAt(i++, c.setHSL(.23 + R() * .06, .46, .34 + R() * .14)); } }
  const H = new Map(), kok = new THREE.Group(), p = im.instanceMatrix.array; for (let a = 0; a < i; a++) { const an = Math.floor(p[a * 16 + 12] / 22) + ',' + Math.floor(p[a * 16 + 14] / 22); if (!H.has(an)) H.set(an, []); H.get(an).push(a); }
  for (const L of H.values()) { const t = new THREE.InstancedMesh(g, m, L.length); L.forEach((a, b) => { im.getMatrixAt(a, M); t.setMatrixAt(b, M); im.getColorAt(a, c); t.setColorAt(b, c); }); t.computeBoundingSphere(); t.receiveShadow = true; kok.add(t); }
  im.dispose(); return kok;
}
// ---------- gökyüzü yansıması ----------
export function ortam(r) {
  const s = new THREE.Scene(), m = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; void main(){ vec3 d=normalize(p); vec3 c=mix(vec3(1.0,.86,.66),vec3(.34,.58,1.),smoothstep(0.,.6,d.y)); c=mix(c,vec3(.17,.26,.08),smoothstep(.04,-.12,d.y)); c+=vec3(7.,5.2,3.2)*pow(max(dot(d,normalize(vec3(-.68,.6,.27))),0.),60.); gl_FragColor=vec4(c,1.); }' })); s.add(m);
  const g = new THREE.PMREMGenerator(r), t = g.fromScene(s, .02).texture; g.dispose(); return t;
}
// ---------- son işlem: temas gölgesi + parlama + renk ayarı ----------
export class SonIslem {
  constructor(r) {
    this.r = r; this.seviye = 2; try { this.seviye = Math.max(0, Math.min(2, +(localStorage.getItem('pk_son') ?? 2))); } catch { /* özel gezinme */ } this.dogrulandi = 0; const H = THREE.HalfFloatType, rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: H, depthBuffer: false, ...o });
    this.ana = new THREE.WebGLRenderTarget(4, 4, { type: H, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) }); this.ao = rt({ type: THREE.UnsignedByteType }); this.ao2 = rt({ type: THREE.UnsignedByteType }); this.b = [0, 1, 2, 3].map(() => [rt(), rt()]);
    this.sc = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc.add(this.q);
    const V = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', M = (un, f) => new THREE.ShaderMaterial({ uniforms: un, vertexShader: V, fragmentShader: 'varying vec2 u;\n' + f, depthTest: false, depthWrite: false, toneMapped: false }), U = (value) => ({ value });
    this.mAo = M({ d: U(), px: U(new THREE.Vector2()), ip: U(new THREE.Matrix4()), pr: U(new THREE.Matrix4()) }, `uniform sampler2D d; uniform vec2 px; uniform mat4 ip,pr; vec3 vp(vec2 c){ float z=texture2D(d,c).r; vec4 p=ip*vec4(vec3(c,z)*2.-1.,1.); return p.xyz/p.w; }
 void main(){ vec3 p=vp(u); vec3 n=normalize(cross(dFdx(p),dFdy(p))); float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283, o=0.; float R=pr[1][1]*.5/-p.z;
 for(int i=0;i<12;i++){ float k=(float(i)+.5)/12., g=a+float(i)*2.4; vec2 s=u+vec2(cos(g)*pr[0][0]/pr[1][1],sin(g))*k*1.0*R; vec3 v=vp(s)-p; float l=length(v); o+=max(dot(n,v)/(l+.02)-.12,0.)*smoothstep(1.,.25,l/1.5); } gl_FragColor=vec4(vec3(clamp(1.-o/12.*3.6,0.,1.)),1.); }`);
    this.mAb = M({ s: U(), d: U(), px: U(new THREE.Vector2()) }, 'uniform sampler2D s; uniform vec2 px; void main(){ float t=0.; for(int x=-2;x<2;x++) for(int y=-2;y<2;y++) t+=texture2D(s,u+(vec2(x,y)+.5)*px).r; gl_FragColor=vec4(vec3(t/16.),1.); }');
    this.mIn = M({ s: U(), px: U(new THREE.Vector2()), es: U(1) }, 'uniform sampler2D s; uniform vec2 px; uniform float es; void main(){ vec3 c=vec3(0.); for(int x=-1;x<2;x+=2) for(int y=-1;y<2;y+=2) c+=min(texture2D(s,u+vec2(x,y)*px).rgb,vec3(6.)); c*=.25; if(es>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.95,1.7,l); } gl_FragColor=vec4(c,1.); }');
    this.mBl = M({ s: U(), y: U(new THREE.Vector2()) }, 'uniform sampler2D s; uniform vec2 y; void main(){ vec3 c=texture2D(s,u).rgb*.2; c+=(texture2D(s,u+y*1.4).rgb+texture2D(s,u-y*1.4).rgb)*.24; c+=(texture2D(s,u+y*3.3).rgb+texture2D(s,u-y*3.3).rgb)*.12; c+=(texture2D(s,u+y*5.2).rgb+texture2D(s,u-y*5.2).rgb)*.04; gl_FragColor=vec4(c,1.); }');
    this.mSon = M({ s: U(), a: U(), b0: U(), b1: U(), b2: U(), b3: U(), isik: U(1) }, `uniform sampler2D s,a,b0,b1,b2,b3; uniform float isik; vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
 void main(){ vec3 c=texture2D(s,u).rgb; float k=texture2D(a,u).r; c*=mix(vec3(.30,.27,.42),vec3(1.),k); vec3 b=texture2D(b0,u).rgb*.5+texture2D(b1,u).rgb*.45+texture2D(b2,u).rgb*.4+texture2D(b3,u).rgb*.4; c+=b*.34; c*=isik; c=mat3(.975,.012,.01,.02,.97,.045,.005,.018,.945)*c; c=aces(c*.74); c=mix(c,c*c*(3.-2.*c),.35);
 float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.10); c=mix(c*vec3(.94,.98,1.10),c*vec3(1.05,1.01,.94),smoothstep(.08,.65,l)); vec2 q=u-.5; c*=1.-dot(q,q)*.34; gl_FragColor=vec4(pow(max(c,0.),vec3(1./2.2)),1.); }`);
  }
  boy() { const s = this.r.getDrawingBufferSize(new THREE.Vector2()), w = s.x, h = s.y; if (this.w === w && this.h === h) return; this.w = w; this.h = h; this.ana.setSize(w, h); this.ao.setSize(w >> 1, h >> 1); this.ao2.setSize(w >> 1, h >> 1); this.b.forEach((p, i) => p.forEach((t) => t.setSize(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2))))); }
  gec(m, hedef) { this.q.material = m; this.r.setRenderTarget(hedef); this.r.render(this.sc, this.cam); }
  dusur() { if (this.seviye <= 0) return false; this.seviye--; try { localStorage.setItem('pk_son', this.seviye); } catch { /* yok */ } if (!this.seviye) { this.r.setRenderTarget(null); [this.ana, this.ao, this.ao2, ...this.b.flat()].forEach((t) => t.dispose()); this.w = 0; } return true; }
  // bazı telefonlar bu hedefleri desteklemez: ilk karelerde sonuç simsiyahsa düz çizime dön
  dogrula() { const g = this.r.getContext(), p = new Uint8Array(4); let t = 0; for (const [a, b] of [[.5, .5], [.3, .6], [.7, .4], [.5, .3], [.4, .75]]) { g.readPixels(this.w * a | 0, this.h * b | 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, p); t += p[0] + p[1] + p[2]; } if (t < 12) { this.seviye = 1; this.dusur(); } }
  ciz(sahne, kam) {
    const r = this.r; if (!this.seviye || !(sahne.fog || sahne.environment)) { r.setRenderTarget(null); r.render(sahne, kam); return; }
    this.boy(); r.setRenderTarget(this.ana); r.clear(); r.render(sahne, kam); const A = this.mAo.uniforms;
    if (this.seviye > 1) { A.d.value = this.ana.depthTexture; A.ip.value.copy(kam.projectionMatrixInverse); A.pr.value.copy(kam.projectionMatrix); this.gec(this.mAo, this.ao); this.mAb.uniforms.s.value = this.ao.texture; this.mAb.uniforms.px.value.set(2 / this.w, 2 / this.h); this.gec(this.mAb, this.ao2); } else if (!this.beyaz) { this.beyaz = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); this.beyaz.needsUpdate = true; }
    let k = this.ana.texture, kw = this.w, kh = this.h; this.b.forEach(([a, b], i) => { this.mIn.uniforms.s.value = k; this.mIn.uniforms.px.value.set(1 / kw, 1 / kh); this.mIn.uniforms.es.value = i ? 0 : 1; this.gec(this.mIn, a); this.mBl.uniforms.s.value = a.texture; this.mBl.uniforms.y.value.set(1 / a.width, 0); this.gec(this.mBl, b); this.mBl.uniforms.s.value = b.texture; this.mBl.uniforms.y.value.set(0, 1 / a.height); this.gec(this.mBl, a); k = a.texture; kw = a.width; kh = a.height; });
    const S = this.mSon.uniforms; S.s.value = this.ana.texture; S.a.value = this.seviye > 1 ? this.ao2.texture : this.beyaz; this.b.forEach(([a], i) => { S['b' + i].value = a.texture; }); this.gec(this.mSon, null); if (this.dogrulandi < 3 && ++this.dogrulandi === 3) this.dogrula(); }
}

// v161: ekrana yalnızca değişen yazılır. Çubuk genişlikle değil ölçekle dolar: sayfa düzeni yeniden hesaplanmaz
export const cubuk = (i, f) => { f = Math.round(Math.max(0, f) * 100) / 100; if (i._f !== f) { i._f = f; i.style.transform = `scaleX(${f})`; } };
export const yaz = (el, v) => { v = String(v); if (el.textContent !== v) el.textContent = v; };
