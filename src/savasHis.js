// v187: savaşın hissi: askerin savuruşu ve öne atılışı, ok izi, top mermisinin patlaması, yenilen düşmanın savrulup düşmesi, yoldaki akan yön okları.
// Hepsinin üst sınırı var: kalabalık savaşta telefon yorulmasın.
import * as THREE from 'three';
import { suZaman } from './grafik.js?v=193';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a);
const YAY = new Set(['kilicli', 'sovalye', 'akinci', 'kalkanli']), RENK = { sovalye: 0xffe08a, akinci: 0xffc070 };
let izGeo = null, izMat = null, lekeGeo = null;
// okun arkasındaki ışıklı iz: çapraz iki şerit, uca doğru söner
function okIz() {
  if (!izGeo) { const p = [], c = [], ix = []; for (const [x, y] of [[.035, 0], [0, .035]]) { const k = p.length / 3; p.push(-x, -y, .1, x, y, .1, x * .2, y * .2, -1.5, -x * .2, -y * .2, -1.5); c.push(1, .93, .7, 1, .93, .7, 0, 0, 0, 0, 0, 0); ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    izGeo = new THREE.BufferGeometry(); izGeo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); izGeo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); izGeo.setIndex(ix); izMat = new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, opacity: .75, depthWrite: false, side: THREE.DoubleSide, fog: false }); }
  const m = new THREE.Mesh(izGeo, izMat); m.renderOrder = 6; return m;
}
export const SavasHis = {
  // yakın dövüşçünün hamlesi: hilal iz (sınırlı sayıda)
  hamleHis(s, m) {
    if (!YAY.has(s.k) && !s.kmt) return; if (this.time < (this._hmT || 0) || this.slashes.list.length > 6) return; this._hmT = this.time + .07;
    this.slashes.spawn(V(s.pos.x, .85, s.pos.z).addScaledVector(this.camDir, .35), Math.atan2(m.pos.x - s.pos.x, m.pos.z - s.pos.z), RENK[s.k] || 0xdff2ff, s.kmt ? 1.05 : .8);
  },
  // öne atılıp geri çekilme; okçu yayı bırakınca hafif geri teper
  hamleGovde(s, uzak) { const q = s.atk > 0 ? Math.sin((1 - s.atk / .3) * Math.PI) : 0; s.body.position.z = q * (uzak ? -.07 : .24); if (q && !uzak) s.body.rotation.x += q * .10; },
  // vuruş yıldızı: Flow'dan çıkan sprite, küçük ve hızlı
  vurusYildiz(p, g = .5) { if (this.time < (this._vyT || 0)) return; this._vyT = this.time + .09; const f = this.fx?.('vurus', p.addScaledVector(this.camDir, 1.1), { genis: g, tekrar: 1, fps: 46, cy: .5, op: .95 }); if (f) { f.t = 0; f.s.material.rotation = rnd(-.6, .6); } },
  okIzi(mesh) { if (this.arrows.length < 16) mesh.add(okIz()); },
  topAtis(s, m) { const a = Math.atan2(m.pos.x - s.pos.x, m.pos.z - s.pos.z), p = V(s.pos.x + Math.sin(a) * .5, .9, s.pos.z + Math.cos(a) * .5); this.parts.emit(p, { count: 7, color: 0xe8e2d6, speed: 1.6, life: .6, size: .34, gravity: -.8, grow: 1.2, dir: { x: Math.sin(a) * 1.4, z: Math.cos(a) * 1.4 } }); },
  // top mermisi: alev topu, duman, iki halka, yerde sönen is lekesi
  topPatla(p, r) {
    const f = this.fx?.('vurus', V(p.x, .55, p.z), { genis: r * 1.15, tekrar: 1, fps: 34, cy: .5 }); if (f) f.t = 0;
    this.sparks.emit(V(p.x, .5, p.z), { count: 16, color: 0xffa838, speed: 7.5, life: .45, size: .22, gravity: 7, up: 1.1 }); this.parts.emit(V(p.x, .4, p.z), { count: 12, color: 0x8d8378, speed: 2.6, life: .9, size: .6, gravity: -1.2, grow: 1.5, up: .8 });
    this.rings.spawn(p, 0xffc46a, r * 1.7, .34); this.shake = Math.max(this.shake, .26); this.leke(p, r * .8);
  },
  leke(p, r) {
    const L = this._leke ??= []; lekeGeo ??= new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2); let q = L.length < 10 ? null : L.shift();
    if (!q) { const m = new THREE.Mesh(lekeGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { o: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float o; void main(){ float r=length(u)*(1.+.13*sin(atan(u.y,u.x)*7.)); gl_FragColor=vec4(.09,.06,.05,o*(1.-smoothstep(.15,.95,r))); }' })); m.renderOrder = 3; q = { m }; }
    q.t = 0; q.m.position.set(p.x, .045, p.z); q.m.rotation.y = rnd(0, 6); q.m.scale.setScalar(r); this.scene.add(q.m); L.push(q);
  },
  // yenilen düşman: vuruşun geldiği yönün tersine savrulur, sırtüstü düşer, tozla kaybolur. Sığmazsa false (eskisi gibi hemen kaybolur)
  dusenYap(m, from) {
    const L = this._dusen ??= []; if (L.length >= 9 || m.hidden || this.hafif) return false; const dx = m.pos.x - from.x, dz = m.pos.z - from.z, d = Math.hypot(dx, dz) || 1, agir = m.boss || m.s0 > 1.3, k = agir ? .45 : 1;
    if (m.shadow) m.shadow.visible = false; m.mat.emissiveIntensity = 0; m.root.scale.setScalar(m.s0); m.dusen = 1; const r = m.root; r.rotation.order = 'YXZ'; r.rotation.y = Math.atan2(-dx, -dz); // yüzü vurana dönük, geriye devrilir
    L.push({ m, t: 0, v: V(dx / d * rnd(2.6, 3.6) * k, (agir ? 2.6 : rnd(4.6, 6)) + (m.st.fly ? -3 : 0), dz / d * rnd(2.6, 3.6) * k), rx: 0, hiz: agir ? 2.6 : rnd(7, 10), tur: agir ? 1 : Math.random() < .35 ? 5 : 1, yer: 0, agir }); return true;
  },
  dusenBirak(q) { const m = q.m; this.scene.remove(m.root); m.sack?.geometry.dispose(); m.mat.dispose(); },
  savasHisTick(dt) {
    if (!dt) return;
    for (let L = this._leke || [], i = L.length - 1; i >= 0; i--) { const q = L[i]; q.t += dt; q.m.material.uniforms.o.value = .62 * Math.min(1, q.t * 12) * Math.min(1, (5 - q.t) / 2); if (q.t >= 5) { this.scene.remove(q.m); q.m.material.dispose(); L.splice(i, 1); } }
    for (let L = this._dusen || [], i = L.length - 1; i >= 0; i--) {
      const q = L[i], m = q.m, r = m.root, p = r.position, SON = q.tur * Math.PI / 2; q.t += dt; q.v.y -= 17 * dt; p.addScaledVector(q.v, dt); q.rx = Math.min(SON, q.rx + q.hiz * dt); r.rotation.x = -q.rx; const taban = Math.sin(Math.min(1, q.rx / SON) * Math.PI / 2) * .26 * m.s0;
      if (m.legs) { const w = Math.sin(q.t * 26) * (q.yer ? .25 * Math.max(0, 1 - q.yer * 3) : .8); m.legs[0].rotation.x = w; m.legs[1].rotation.x = -w; }
      if (p.y < taban && q.v.y < 0) { p.y = taban; if (!q.yer) { q.yer = .001; this.dust(V(p.x, .15, p.z), q.agir ? 16 : 5, q.agir ? .8 : .4, 0xe6ddcc); if (q.agir) { this.shake = Math.max(this.shake, m.boss ? .7 : .3); this.sfx.play('gate', .15); this.rings.spawn(p, 0xffe9c0, 3.4 * m.s0, .5); } } q.v.y = q.v.y < -2.5 ? -q.v.y * .28 : 0; q.v.x *= .45; q.v.z *= .45; }
      if (q.yer) { q.yer += dt; q.rx = SON; } const kal = (m.boss ? 1.5 : .6) - q.yer; if (kal < .22) r.scale.setScalar(m.s0 * Math.max(.001, kal / .22)); if (kal <= 0 || q.t > 4) { if (kal <= 0) { this.dust(V(p.x, .3, p.z), q.agir ? 12 : 6, .5 * Math.min(1.6, m.s0), 0xf2ece0); this.sparks.emit(V(p.x, .5, p.z), { count: 5, color: 0xffe28a, speed: 2.4, life: .5, size: .16, gravity: -1, up: 1.4 }); } this.dusenBirak(q); L.splice(i, 1); }
    }
  },
  // yan yana duran aynı tür düşmanların yalnız birinde resim çıkar (kalabalıkta savaşı örtmesin)
  resimSade() { const L = this.mice, S = []; for (const m of L) { if (m.dead) continue; m.resimYok = S.some((q) => q.kind === m.kind && Math.abs(q.pos.x - m.pos.x) + Math.abs(q.pos.z - m.pos.z) < 6); if (!m.resimYok) S.push(m); } },
  // yoldaki yön oku: kapıya doğru akan ince, ışıklı kıvrımlar (tek mesh)
  yonOku() {
    const p = [], f = [], ix = [], n = 5, ar = .78; for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const k = p.length / 3, z = i * ar, a = .62, h = .52, w = .27; p.push(0, 0, z + h, 0, 0, z + h - w, s * a, 0, z - w, s * a, 0, z); for (const y of [0, .7, 1, .5]) f.push(i / n, y); ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('f', new THREE.Float32BufferAttribute(f, 2)); g.setIndex(ix);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: suZaman, o: { value: 1 }, h: { value: 0 } }, vertexShader: 'attribute vec2 f; varying vec2 u; void main(){ u=f; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform float t,o,h; varying vec2 u; void main(){ float k=fract(u.x-t*(.55+h*.45)), a=pow(k,2.6)*smoothstep(-.05,.18,u.x)*(1.-.35*u.y); gl_FragColor=vec4(mix(vec3(.90,.13,.06),vec3(1.,.55,.16),pow(k,5.)*(1.-u.y*.6)),a*o); }' })); m.frustumCulled = false; m.renderOrder = 6; return m;
  },
};
