// v201: lunaparkta binmek. Kamera kedinin gözüne geçer: dönme dolap, hız treni, korsan gemisi, atlıkarınca. Köyün kendisi çizilir, ayrı sahne kurulmaz.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), kis = (v, a, b) => Math.max(a, Math.min(b, v)), yum = (k) => k * k * (3 - 2 * k), TAM = Math.PI * 2;
// ad, resim, süre (sn), bakış alanı, bırakınca baş öne döner mi
export const BINIS = {
  dolap: { ad: 'Dönme dolap', img: 'img/y/lb-dolap.webp', alt: 'Köyü tepeden gör', fov: 62, sure: 44 },
  tren: { ad: 'Hız treni', img: 'img/y/lb-tren.webp', alt: 'Rampa, düşüş ve takla', fov: 76, don: 1 },
  gemi: { ad: 'Korsan gemisi', img: 'img/y/lb-gemi.webp', alt: 'Bir ileri bir geri', fov: 70, sure: 30, don: 1 },
  atli: { ad: 'Atlıkarınca', img: 'img/y/lb-atli.webp', alt: 'Sakin sakin dön', fov: 64, sure: 32 },
};
const gokYap = () => new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() } },
  vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform vec3 a,b;varying vec3 p;float h(vec2 v){return fract(sin(dot(v,vec2(41.3,289.1)))*43758.5);}float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){vec3 d=normalize(p);float y=max(d.y,0.);vec3 c=mix(a,b,smoothstep(0.,.55,y));vec2 q=d.xz/(y+.22)*1.5;float s=n(q)*.55+n(q*2.1+3.)*.3+n(q*4.3)*.15;c=mix(c,mix(a,vec3(1.),.55),smoothstep(.5,.78,s)*smoothstep(.02,.2,y)*.8);gl_FragColor=vec4(c,1.);}' }));
const GUN = [new THREE.Color(0xcfe9f6), new THREE.Color(0x4fa6e0)], GECE = [new THREE.Color(0x2c3a66), new THREE.Color(0x0d1538)];
export const LunaBin = {
  binAcik() { return !!(this._tt?.g && this.eco.ttVar('luna')); },
  async binAc(tur) {
    const Q = this._tt; if (!BINIS[tur] || this._bin) return; if (!this.binAcik()) return this.ui.toast('Lunapark hazırlanıyor', 'Birazdan yeniden dene', BINIS[tur].img); if (this.raid?.state === 'raid') return this.ui.toast('Saldırı var', 'Önce kaleyi savun, sonra eğlen', BINIS[tur].img);
    const c = this.camera, el = document.createElement('div'); el.className = 'lb'; el.innerHTML = `<div class="lb-alan"></div><i class="lb-perde var"></i><div class="lb-ust"><button class="z3-cik" aria-label="İn">✕</button><b></b></div><div class="lb-ip">Parmağını sürükle, etrafına bak</div><div class="lb-alt hidden"><div class="lb-sec">${Object.entries(BINIS).map(([k, b]) => `<button data-k="${k}"><img src="${b.img}" alt=""><span>${b.ad}</span></button>`).join('')}</div><div class="lb-dug"><button class="btn buyuk" data-k="yine">Bir tur daha</button><button class="btn buyuk ikincil" data-k="in">İn</button></div></div>`;
    document.body.appendChild(el); const B = this._bin = { el, tur, t: 0, yaw: 0, pit: 0, p: V(), q: new THREE.Quaternion(), ilk: 1, sakin: matchMedia('(prefers-reduced-motion: reduce)').matches, es: { fov: c.fov, near: c.near, far: c.far, x: this.camTarget.x, z: this.camTarget.z, zoom: this.zoom, serbest: this.camFree } };
    B.gok = gokYap(); B.gok.renderOrder = -1000; B.gok.frustumCulled = false; this.scene.add(B.gok); document.body.classList.add('bin-acik'); this.setZoom(2.2); this.camTarget.set(30, 0, 50); this.camFree = true;
    const al = el.firstChild; let s = null; al.addEventListener('pointerdown', (e) => { s = [e.clientX, e.clientY]; try { al.setPointerCapture(e.pointerId); } catch { /* yok */ } }); al.addEventListener('pointermove', (e) => { if (!s) return; B.yaw += (e.clientX - s[0]) * .0058; B.pit = kis(B.pit + (e.clientY - s[1]) * .0045, -.9, .8); s = [e.clientX, e.clientY]; B.el_ = 1.6; el.querySelector('.lb-ip').classList.add('git'); }); const birak = () => { s = null; }; al.addEventListener('pointerup', birak); al.addEventListener('pointercancel', birak); B.tut = () => !!s;
    el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; this.sfx.unlock(); this.sfx.play('pop'); const k = b.dataset.k; if (!k || k === 'in') return this.binBit(); this.binGec(k === 'yine' ? B.tur : k); });
    B.geri = () => this.binBit(true); addEventListener('popstate', B.geri); this.binBasla(tur); this._tt.bin = tur; setTimeout(() => el.querySelector('.lb-perde').classList.remove('var'), 120); Q.h = 9;
  },
  // perde iner, yeni tur başlar, perde kalkar
  binGec(k) { const B = this._bin, p = B?.el.querySelector('.lb-perde'); if (!B || B.gec) return; B.gec = 1; p.classList.add('var'); setTimeout(() => { if (this._bin !== B) return; this.binBasla(k); B.gec = 0; p.classList.remove('var'); }, 330); },
  binBasla(k) {
    const B = this._bin, Q = this._tt; Object.assign(B, { tur: k, t: 0, yaw: 0, pit: 0, ilk: 1, bitti: 0, cig: 0 }); Q.bin = k; B.el.querySelector('.lb-alt').classList.add('hidden'); B.el.querySelector('.lb-ust b').textContent = BINIS[k].ad; for (const b of B.el.querySelectorAll('.lb-sec button')) b.classList.toggle('secili', b.dataset.k === k);
    if (k === 'tren') { Q.s = 0; Q.v = .6; Q.dur = 1.6; B.s0 = 0; } if (k === 'dolap') { let j = 0, en = 9; Q.kb.forEach((o, i) => { if (o.position.y < en) { en = o.position.y; j = i; } }); B.i = j; B.a0 = Q.da || 0; } if (k === 'gemi') Q.ga = 0; this.sfx.play(k === 'tren' ? 'cuf' : 'duduk'); const c = this.camera; c.fov = BINIS[k].fov * (this.W > this.H ? .8 : 1); c.near = .07; c.far = 150; c.updateProjectionMatrix();
  },
  binSon() { const B = this._bin; if (!B || B.bitti) return; B.bitti = 1; B.el.querySelector('.lb-alt').classList.remove('hidden'); this.sfx.play('happy'); },
  binBit(hizli) {
    const B = this._bin; if (!B || B.cik) return; B.cik = 1; removeEventListener('popstate', B.geri); const p = B.el.querySelector('.lb-perde'), son = () => {
      const c = this.camera, E = B.es; this._bin = null; if (this._tt) { this._tt.bin = null; this._tt.h = 0; } this.scene.remove(B.gok); B.gok.geometry.dispose(); B.gok.material.dispose(); c.fov = E.fov; c.near = E.near; c.far = E.far; c.up.set(0, 1, 0); c.updateProjectionMatrix(); this.setZoom(E.zoom); this._cz = null; this.camTarget.set(E.x, 0, E.z); this.camFree = E.serbest; this._gAn = null; document.body.classList.remove('bin-acik'); B.el.classList.add('git'); setTimeout(() => B.el.remove(), 320); this.renderer.shadowMap.needsUpdate = true;
    }; if (hizli) return son(); p.classList.add('var'); setTimeout(son, 300);
  },
  // her karede: koltuğun yeri ve bakışı; sis ve gök açık havaya döner
  binKamera(dt) {
    const B = this._bin, Q = this._tt, T = BINIS[B.tur], c = this.camera; if (this.raid?.state === 'raid' && !B.cik) { this.binBit(true); this.ui.toast('Saldırı başladı!', 'Lunaparktan hemen döndün', 'img/i-ordu.png'); return; }
    B.t += dt; const L = Q.g.matrixWorld, p = B.p, z = V(), u = V(0, 1, 0); let bit = false; Q.g.updateMatrixWorld();
    if (B.tur === 'dolap') { const k = Q.kb[B.i], s = k.rotation.z; p.set(k.position.x + Math.sin(s) * .56, k.position.y - .5, k.position.z - .68); z.set(.27, -.13 - .1 * kis((k.position.y - 1) / 7, 0, 1), -1); if (!B.sakin) u.set(-Math.sin(s) * .5, 1, 0); bit = (Q.da - B.a0) > TAM; }
    else if (B.tur === 'tren') { const m = Q.vg[0].matrix, e = m.elements; p.set(0, .74, .02).applyMatrix4(m); z.set(e[8], e[9], e[10]); u.set(e[4], e[5], e[6]); if (B.sakin) u.lerp(V(0, 1, 0), .6); const d = z.y; if (d < -.55 && B.cig <= 0) { B.cig = 3.5; this.sfx.play('miyav'); navigator.vibrate?.(40); } B.cig -= dt; if (Q.s < (B.s0 || 0) - 5) B.tam = 1; else if (B.t < 1) B.tam = 0; B.s0 = Q.s; bit = B.tam && Q.dur < 3.2; if (B.bitti) Q.dur = 3; }
    else if (B.tur === 'gemi') { const a = Q.sal.rotation.z, o = V(1.62, -1.15, 0).applyAxisAngle(V(0, 0, 1), a); p.copy(Q.sal.position).add(o); z.set(-1, -.16, 0).applyAxisAngle(V(0, 0, 1), a); u.set(0, 1, 0).applyAxisAngle(V(0, 0, 1), a * (B.sakin ? .3 : 1)); if (Math.abs(a) > .8 && B.cig <= 0) { B.cig = 4; this.sfx.play('miyav'); } B.cig -= dt; bit = B.t > T.sure; }
    else { const a = Q.atli.rotation.y + .4, r = 1.45, y = Math.sin(B.t * 2.1) * .09; p.set(Q.atli.position.x + Math.sin(a) * r, Q.atli.position.y + 1.42 + y, Q.atli.position.z + Math.cos(a) * r); z.set(Math.cos(a) + Math.sin(a) * .35, -.05, -Math.sin(a) + Math.cos(a) * .35); bit = B.t > T.sure; }
    p.applyMatrix4(L); z.transformDirection(L); u.transformDirection(L); const M = new THREE.Matrix4().lookAt(V(), z, u), q = new THREE.Quaternion().setFromRotationMatrix(M);
    if (B.ilk) { B.q.copy(q); B.ilk = 0; } else B.q.slerp(q, 1 - Math.exp(-dt * (B.tur === 'tren' ? 9 : 14)));
    B.el_ = Math.max(0, (B.el_ || 0) - dt); if (T.don && !B.tut() && !B.el_) { const k = Math.exp(-dt * 2.4); B.yaw *= k; B.pit *= k; }
    c.position.copy(p); c.quaternion.copy(B.q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(B.pit, B.yaw, 0, 'YXZ'))); if (bit) this.binSon();
    const g = this._gece || 0, A = B.gok.material.uniforms; A.a.value.copy(GUN[0]).lerp(GECE[0], g); A.b.value.copy(GUN[1]).lerp(GECE[1], g); this.scene.fog.color.copy(A.a.value); this.scene.fog.near = 40; this.scene.fog.far = 138; B.gok.position.copy(p); B.gok.scale.setScalar(120); const S = this.sun, C = this._tt.g.position; S.position.set(C.x - 15, 15, C.z + 6); S.target.position.set(C.x, 0, C.z);
  },
};
