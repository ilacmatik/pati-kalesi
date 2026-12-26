// Görsel efektler: parçacıklar, kılıç izi, şok halkası, uçan yazılar
import { simYaz } from './simge.js?v=167';
import * as THREE from 'three';

// ---------- Parçacık sistemi (tek çizim çağrısı) ----------
export class Particles {
  constructor(scene, max = 700, additive = false) {
    this.max = max; this.n = 0;
    this.p = new Float32Array(max * 3); this.v = new Float32Array(max * 3);
    this.col = new Float32Array(max * 3); this.a = new Float32Array(max); this.sz = new Float32Array(max);
    this.life = new Float32Array(max); this.age = new Float32Array(max); this.size0 = new Float32Array(max); this.grow = new Float32Array(max);
    this.grav = new Float32Array(max); this.drag = new Float32Array(max);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aColor', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(this.a, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aSize', new THREE.BufferAttribute(this.sz, 1).setUsage(THREE.DynamicDrawUsage));
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uScale: { value: 600 } }, transparent: true, depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: `attribute vec3 aColor; attribute float aAlpha; attribute float aSize; uniform float uScale;
        varying vec3 vC; varying float vA;
        void main(){ vC=aColor; vA=aAlpha; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_Position=projectionMatrix*mv; gl_PointSize=aSize*uScale/-mv.z; }`,
      fragmentShader: `varying vec3 vC; varying float vA;
        void main(){ float d=length(gl_PointCoord-0.5); float a=smoothstep(0.5,0.18,d)*vA; if(a<0.01) discard; gl_FragColor=vec4(vC,a); }`,
    });
    this.points = new THREE.Points(g, this.mat); this.points.frustumCulled = false; this.points.renderOrder = 5;
    scene.add(this.points); this.geo = g;
  }
  emit(pos, o = {}) {
    const c = new THREE.Color(o.color ?? 0xffffff);
    for (let k = 0; k < (o.count ?? 10); k++) {
      if (this.n >= this.max) return;
      const i = this.n++;
      const sp = (o.speed ?? 3) * (0.4 + Math.random() * 0.6), ang = Math.random() * Math.PI * 2;
      const up = o.up ?? 0.5, spread = o.spread ?? 1;
      let dx = Math.cos(ang) * spread, dz = Math.sin(ang) * spread, dy = up + (Math.random() - .5) * (o.upVar ?? .6);
      if (o.dir) { dx += o.dir.x; dz += o.dir.z; dy += o.dir.y ?? 0; }
      const l = Math.hypot(dx, dy, dz) || 1;
      this.p[i * 3] = pos.x + (Math.random() - .5) * (o.jitter ?? .2); this.p[i * 3 + 1] = pos.y + (Math.random() - .5) * (o.jitter ?? .2); this.p[i * 3 + 2] = pos.z + (Math.random() - .5) * (o.jitter ?? .2);
      this.v[i * 3] = dx / l * sp; this.v[i * 3 + 1] = dy / l * sp; this.v[i * 3 + 2] = dz / l * sp;
      const cv = o.colorVar ?? .1;
      this.col[i * 3] = Math.min(1, c.r * (1 - cv + Math.random() * cv * 2)); this.col[i * 3 + 1] = Math.min(1, c.g * (1 - cv + Math.random() * cv * 2)); this.col[i * 3 + 2] = Math.min(1, c.b * (1 - cv + Math.random() * cv * 2));
      this.life[i] = (o.life ?? .6) * (0.7 + Math.random() * 0.6); this.age[i] = 0;
      this.size0[i] = (o.size ?? .3) * (0.7 + Math.random() * 0.6); this.grow[i] = o.grow ?? 0;
      this.grav[i] = o.gravity ?? 6; this.drag[i] = o.drag ?? 2; this.a[i] = 1; this.sz[i] = this.size0[i];
    }
  }
  update(dt) {
    for (let i = 0; i < this.n; i++) {
      this.age[i] += dt;
      if (this.age[i] >= this.life[i]) { this.kill(i); i--; continue; }
      const f = Math.exp(-this.drag[i] * dt);
      this.v[i * 3] *= f; this.v[i * 3 + 2] *= f; this.v[i * 3 + 1] = this.v[i * 3 + 1] * f - this.grav[i] * dt;
      this.p[i * 3] += this.v[i * 3] * dt; this.p[i * 3 + 1] += this.v[i * 3 + 1] * dt; this.p[i * 3 + 2] += this.v[i * 3 + 2] * dt;
      if (this.p[i * 3 + 1] < 0.03) { this.p[i * 3 + 1] = 0.03; this.v[i * 3 + 1] *= -0.3; }
      const t = this.age[i] / this.life[i];
      this.a[i] = t < .1 ? t * 10 : 1 - (t - .1) / .9;
      this.sz[i] = this.size0[i] * (1 + this.grow[i] * t);
    }
    this.geo.setDrawRange(0, this.n);
    for (const k of ['position', 'aColor', 'aAlpha', 'aSize']) this.geo.attributes[k].needsUpdate = true;
  }
  kill(i) {
    const j = --this.n;
    if (i === j) return;
    for (const arr of [this.p, this.v, this.col]) { arr[i * 3] = arr[j * 3]; arr[i * 3 + 1] = arr[j * 3 + 1]; arr[i * 3 + 2] = arr[j * 3 + 2]; }
    for (const arr of [this.a, this.sz, this.life, this.age, this.size0, this.grow, this.grav, this.drag]) arr[i] = arr[j];
  }
}

// ---------- Kılıç izi: hilal şeklinde parlayan yay ----------
function arcGeometry(r0, r1, a0, a1, seg = 28) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, a = a0 + (a1 - a0) * t;
    for (const [r, v] of [[r0, 0], [r1, 1]]) { pos.push(Math.sin(a) * r, 0, Math.cos(a) * r); uv.push(t, v); }
    if (i < seg) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}
export class Slashes {
  constructor(scene) {
    this.scene = scene; this.list = [];
    this.geo = arcGeometry(.35, 1.75, 1.45, -1.45); this.bos = [];
    this.spawn({ x: 0, y: -60, z: 0 }, 0); // ekran kartı açılışta hazırlansın, savaşın ortasında değil
  }
  // v161: biten iz saklanıp yeniden kullanılır; silinince ekran kartı programı da siliniyor ve her savuruşta baştan derleniyordu
  spawn(pos, yaw, color = 0xcff6ff, scale = 1) {
    let m = this.bos.pop(); if (!m) m = this.yap(); const u = m.material.uniforms; u.uHead.value = 0; u.uFade.value = 1; u.uColor.value.set(color);
    m.position.copy(pos); m.rotation.y = yaw; m.scale.setScalar(scale); this.scene.add(m); this.list.push({ m, t: 0 });
  }
  yap() {
    const mat = new THREE.ShaderMaterial({
      uniforms: { uHead: { value: 0 }, uFade: { value: 1 }, uColor: { value: new THREE.Color() } },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `varying vec2 vUv; uniform float uHead; uniform float uFade; uniform vec3 uColor;
        void main(){ float d=uHead-vUv.x; if(d<0.0) discard; float tail=1.0-smoothstep(0.0,0.55,d);
          float rad=smoothstep(0.0,0.75,vUv.y)*(1.0-smoothstep(0.9,1.0,vUv.y));
          float core=smoothstep(0.55,0.95,vUv.y)*(1.0-smoothstep(0.95,1.0,vUv.y));
          float a=tail*rad*uFade; vec3 c=mix(uColor,vec3(1.0),core*tail);
          gl_FragColor=vec4(c*a*1.6,a); }`,
    });
    const m = new THREE.Mesh(this.geo, mat);
    m.renderOrder = 6; m.frustumCulled = false; return m;
  }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const s = this.list[i]; s.t += dt;
      const u = s.m.material.uniforms;
      u.uHead.value = Math.min(1.4, s.t / .13);
      u.uFade.value = s.t < .13 ? 1 : Math.max(0, 1 - (s.t - .13) / .14);
      if (s.t > .28) { this.scene.remove(s.m); this.bos.push(s.m); this.list.splice(i, 1); }
    }
  }
}

// ---------- Yerde genişleyen şok halkası ----------
export class Rings {
  constructor(scene) { this.scene = scene; this.list = []; this.geo = new THREE.RingGeometry(.8, 1, 40); this.geo.rotateX(-Math.PI / 2); this.bos = []; this.spawn({ x: 0, y: 0, z: 0 }, 0xffffff, 0, .4); }
  spawn(pos, color = 0xffffff, size = 2, life = .4) {
    const m = this.bos.pop() || new THREE.Mesh(this.geo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.frustumCulled = false;
    m.material.color.set(color); m.material.opacity = .9; m.scale.setScalar(.2);
    m.position.set(pos.x, .06, pos.z); m.renderOrder = 4; this.scene.add(m); this.list.push({ m, t: 0, size, life });
  }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const r = this.list[i]; r.t += dt; const k = r.t / r.life;
      r.m.scale.setScalar(.2 + r.size * (1 - Math.pow(1 - k, 3))); r.m.material.opacity = .9 * (1 - k);
      if (k >= 1) { this.scene.remove(r.m); this.bos.push(r.m); this.list.splice(i, 1); }
    }
  }
}

// ---------- Ekranda uçan yazılar (hasar sayısı, +konserve) ----------
export class Floaters {
  constructor(layer, project) { this.layer = layer; this.project = project; this.list = []; this.pool = []; }
  // v113: aynı düşmana gelen vuruşlar tek sayıda toplanır; ekranda en çok 12 sayı olur (oyun kasmasın, ne vurduğu belli olsun)
  hasar(dmg, wpos, crit, t) {
    // v146: her vuruşta değil; arada bir, ekranda en çok 3 sayı. Kalanını can çubuğu gösterir
    if (t - (this._hT ?? -9) < (crit ? .45 : .9) || this.list.reduce((n, f) => n + (f.vur ? 1 : 0), 0) >= 3) return;
    this._hT = t; this.spawn(String(dmg), wpos, crit ? 'crit' : 'vur', { life: .7, rise: 38 }); const g = this.list[this.list.length - 1]; g.vur = 1; g.dx *= .4;
  }
  spawn(text, wpos, cls = '', o = {}) {
    if (this.list.length >= 22) { const o0 = this.list.shift(); o0.el.remove(); this.pool.push(o0.el); }
    const el = this.pool.pop() || document.createElement('div');
    el.className = 'dmg ' + cls; el._y = null; simYaz(el, text); this.layer.appendChild(el);
    this.list.push({ el, p: wpos.clone(), t: 0, life: o.life ?? .75, dx: (Math.random() - .5) * 30, rise: o.rise ?? 55 });
  }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const f = this.list[i]; f.t += dt; const k = f.t / f.life;
      if (k >= 1) { f.el.remove(); this.pool.push(f.el); this.list.splice(i, 1); continue; }
      const s = this.project(f.p);
      const pop = k < .15 ? 0.5 + k / .15 * 0.9 : (k < .3 ? 1.4 - (k - .15) / .15 * .4 : 1);
      f.el.style.transform = `translate3d(${s.x + f.dx * k}px,${s.y - f.rise * (1 - Math.pow(1 - k, 2))}px,0) translate(-50%,-50%) scale(${pop})`;
      f.el.style.opacity = k > .7 ? (1 - k) / .3 : 1;
    }
  }
}
