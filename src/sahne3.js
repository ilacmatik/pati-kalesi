// v182: oyun içi 3D bölümlerin ortak motoru (zindan, ada, yavru yuvası, tombala). Köyün çizicisini kullanır; açıkken köy bekler.
import * as THREE from 'three';
import * as M from './models.js?v=188';
import { PARLAK, ORTA, suZaman, KAR } from './grafik.js?v=188';
import { Particles } from './fx.js?v=188';
import { ekModel } from './blender3d.js?v=188';
import { kralGiydir, kral3dTick, kilicUcu } from './kral3d.js?v=188';
import { sapkaParca } from './sahne.js?v=188';
import { KOSTUM } from './yenilik.js?v=188';
import { KILIC } from './kilic.js?v=188';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), kis = (v, a, b) => Math.max(a, Math.min(b, v)), sec = (L) => L[Math.floor(Math.random() * L.length)], TAU = Math.PI * 2;
export const aciFark = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export class Sahne3 {
  constructor(g, o = {}) {
    this.g = g; this.t = 0; this.agir = 0; this.sars = 0; this.z = []; const sc = this.sc = new THREE.Scene(); sc.background = new THREE.Color(o.arka ?? 0x0c0a16); sc.fog = new THREE.Fog(o.sis ?? sc.background, o.sis0 ?? 30, o.sis1 ?? 60);
    this.gok = new THREE.HemisphereLight(o.gok ?? 0xbfd0ff, o.yer ?? 0x6a5a4a, (ORTA ? 1.15 : PARLAK ? .7 : 1.5) * (o.gokG ?? 1)); sc.add(this.gok); if (PARLAK) { sc.environment = g.scene.environment; sc.environmentIntensity = o.ortam ?? .42; }
    const s = this.gunes = new THREE.DirectionalLight(o.gunes ?? 0xffe0b8, (PARLAK ? 3.2 : 2.5) * (o.gunesG ?? 1)), b = o.golge ?? 13; s.position.set(...(o.gunesY ?? [-9, 20, 9])); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); Object.assign(s.shadow.camera, { left: -b, right: b, top: b, bottom: -b, near: 1, far: 70 }); s.shadow.bias = -.0006; s.shadow.normalBias = .025; sc.add(s, s.target);
    this.cam = new THREE.PerspectiveCamera(o.fov ?? 36, 1, .1, 220); this.toz = new Particles(sc, 420, false); this.kiv = new Particles(sc, 420, true);
    const el = this.el = document.createElement('div'); el.className = 'sahne3 ' + (o.sinif || ''); el.innerHTML = '<canvas class="s3-yazi"></canvas><div class="s3-ui"></div><div class="s3-perde"></div>'; document.body.appendChild(el); this.ui = el.querySelector('.s3-ui'); this.perde = el.querySelector('.s3-perde'); this.cv = el.firstChild; this.cx = this.cv.getContext('2d');
    this.onceki = g.alan; this.kar0 = KAR.value; KAR.value = 0; g.alan = this; /* köyün karı buraya yağmaz */ document.body.classList.add('alan-acik'); g.renderer.shadowMap.needsUpdate = true;
  }
  get W() { return this.g.W || innerWidth; } get H() { return this.g.H || innerHeight; }
  bekle(y, cik) { this.perde.innerHTML = '<div class="s3-bekle"><b></b><button class="btn ikincil">Vazgeç</button></div>'; this.perde.querySelector('b').textContent = y; const b = this.perde.querySelector('button'); b.style.visibility = 'hidden'; this.bek(() => { b.style.visibility = ''; }, 6000); b.onclick = cik; } // iniş uzarsa çıkılabilsin
  bek(f, ms) { const o = { f, k: ms / 1000 }; this.z.push(o); return o; } // sahne saatiyle çalışan bekleme: sahne kapanınca hepsi düşer
  // kralın kendisi: üstündeki kostümle
  kral(kostum, s = 1.3, kilic = 0) {
    const K0 = KOSTUM.find((k) => k.id === kostum) || KOSTUM[0], k = M.buildKing({ cape: K0.cape, fur: K0.fur, furD: K0.furD, crown: K0.sapka === 'tac' }), p = sapkaParca(K0.sapka); let sp = null; if (p.length) k.body.add(sp = M.mesh(M.merge(p), k.mat));
    k.root.scale.setScalar(s); this.sc.add(k.root); k.pos = k.root.position; k.yaw = 0; k.s0 = s; kralGiydir(k, K0, { sapka: sp, hafif: this.g.kalite === 'endusuk', kilic }); return k;
  }
  kralTik(k, dt, hiz, atk = -1, bayil = false) {
    k.root.rotation.y = k.yaw; if (k.klNo > 4 && Math.random() < dt * (atk >= 0 ? 40 : 3)) { const p = kilicUcu(k, this._kv ??= V(), rnd(.2, 1)); if (p) this.kiv.emit(p, { count: 1, color: KILIC[k.klNo][2], speed: .25, up: .3, life: .55, size: .09 * (k.s0 || 1), gravity: -.2 }); } if (k.y3) return kral3dTick(k, dt, { hiz: Math.min(1.1, hiz / 5.4), atk, bayil }); /* hız köydeki gibi 0-1 arası verilir, yoksa ayaklar titrer */ k.walk = (k.walk || 0) + dt * hiz; const w = k.walk * 3.2, a = Math.min(1, hiz / 2); k.legs[0].rotation.x = Math.sin(w) * .8 * a; k.legs[1].rotation.x = -Math.sin(w) * .8 * a; k.arms[0].rotation.x = atk >= 0 ? -2.2 * Math.sin(Math.min(1, atk / .28) * Math.PI) : -.3; k.body.position.y = Math.abs(Math.sin(w)) * .06 * a; if (bayil) k.body.rotation.x = -1.4;
  }
  async model(dosya, ad, p, r = 0, s = 1) { const m = await ekModel(dosya, ad); if (!m || this.bitti) return null; const q = new THREE.Group(); q.add(m); if (p) q.position.set(...p); q.rotation.y = r; q.scale.setScalar(s); m.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); this.sc.add(q); this.g.renderer.shadowMap.needsUpdate = true; return q; }
  isik(c, g, r, x, y, z) { const l = new THREE.PointLight(c, g, r, 1.7); l.position.set(x, y, z); this.sc.add(l); return l; }
  mesaj(y, c = '', ms = 1500) { this.ui.querySelector('.s3-mesaj')?.remove(); const e = document.createElement('div'); e.className = 's3-mesaj ' + c; e.textContent = y; this.ui.appendChild(e); this.bek(() => e.remove(), ms); }
  karart(v, f, ms = 320) { if (!v) this.perde.innerHTML = ''; this.perde.style.transitionDuration = ms + 'ms'; this.perde.classList.toggle('acik', v); if (f) this.bek(f, ms + 40); }
  // parmakla yürüme: ekranın sol yarısında nereye basılırsa çubuk orada belirir
  cubukKur(alan) {
    const J = this.J = { x: 0, y: 0, on: false, id: null }, e = document.createElement('div'); e.className = 's3-cubuk'; e.innerHTML = '<i></i>'; this.ui.appendChild(e); const top = e.firstChild, R = 52;
    alan.addEventListener('pointerdown', (ev) => { if (J.on || J.kilit) return; J.on = true; J.id = ev.pointerId; J.ox = ev.clientX; J.oy = ev.clientY; e.style.left = J.ox + 'px'; e.style.top = J.oy + 'px'; e.classList.add('on'); top.style.transform = ''; try { alan.setPointerCapture(ev.pointerId); } catch { /* yok */ } });
    alan.addEventListener('pointermove', (ev) => { if (!J.on || ev.pointerId !== J.id) return; let x = ev.clientX - J.ox, y = ev.clientY - J.oy; const d = Math.hypot(x, y); if (d > R) { x *= R / d; y *= R / d; } top.style.transform = `translate(${x}px,${y}px)`; J.x = Math.abs(x) < 5 && Math.abs(y) < 5 ? 0 : x / R; J.y = Math.abs(x) < 5 && Math.abs(y) < 5 ? 0 : y / R; });
    J.birak = () => { J.on = false; J.id = null; J.x = J.y = 0; e.classList.remove('on'); }; const b = (ev) => { if (ev.pointerId === J.id) J.birak(); }; alan.addEventListener('pointerup', b); alan.addEventListener('pointercancel', b); return J;
  }
  ekran(p, y = 0) { const q = V(p.x, p.y + y, p.z).project(this.cam); return [(q.x + 1) / 2 * this.W, (1 - q.y) / 2 * this.H, q.z < 1]; }
  sarsil(v) { this.sars = Math.max(this.sars, v); }
  kamKoy(h, uz, yon, dt = 0, gen = 0) { // h: bakılan yer, yon: birim yön; gen: en az görünen genişlik
    const a = this.W / this.H; if (this.cam.aspect !== a) { this.cam.aspect = a; this.cam.updateProjectionMatrix(); } if (gen) uz = Math.max(uz, gen / (2 * Math.tan(this.cam.fov * Math.PI / 360) * a));
    if (!this._kh || !dt) { this._kh = h.clone(); this._ku = uz; } else { const k = 1 - Math.exp(-6 * dt); this._kh.lerp(h, k); this._ku += (uz - this._ku) * k; }
    const s = localStorage.getItem('pk_sars') === '0' ? 0 : this.sars * .55; this.cam.position.copy(yon).normalize().multiplyScalar(this._ku).add(this._kh); this.cam.position.x += rnd(-s, s); this.cam.position.y += rnd(-s, s); this.cam.lookAt(this._kh); this.cam.updateMatrixWorld();
  }
  // yazılı sahnelerde keskin çizim: çözünürlük yalnız burada artar, telefon yetişemezse kademe kademe geri iner
  netlik(p) { const g = this.g; if (g.kalite === 'endusuk') return; const h = Math.min(devicePixelRatio || 1, p); if (h > g.pr + .1) { this.netPr = h; this._nt = [0, 0]; g.renderer.setPixelRatio(h); } }
  netBak(d) { const n = this._nt; if (this.t < 1.5) return; n[0] += d; if (++n[1] < 45) return; const o = n[0] / n[1]; n[0] = n[1] = 0; if (o > .025 && this.netPr > this.g.pr) { this.netPr = Math.max(this.g.pr, this.netPr - .35); this.g.renderer.setPixelRatio(this.netPr); } }
  tik() {} yaz() {}
  frame(d0) {
    if (this.bitti) return; if (this.netPr) this.netBak(d0); this.agir = Math.max(0, this.agir - d0); const dt = this.agir > 0 ? d0 * (this.agirK ?? .08) : d0; this.t += dt; for (let i = this.z.length - 1; i >= 0; i--) if ((this.z[i].k -= d0) <= 0) { const f = this.z.splice(i, 1)[0].f; f(); if (this.bitti) return; }
    this.sars = Math.max(0, this.sars - d0 * 1.6); this.tik(dt, d0); if (this.bitti) return; this.toz.update(dt); this.kiv.update(dt);
    const g = this.g, r = g.renderer; if (g.son?.sahte) return; r.shadowMap.needsUpdate = (this._n = (this._n || 0) + 1) % 2 === 1; suZaman.value = performance.now() / 1000; if (g.son) g.son.ciz(this.sc, this.cam); else r.render(this.sc, this.cam); this.yaziCiz(d0);
  }
  yaziCiz(dt) { const o = Math.min(2, devicePixelRatio || 1), w = Math.round(this.W * o), h = Math.round(this.H * o), c = this.cv, x = this.cx; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } if (this._dolu) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); this._dolu = false; } x.setTransform(o, 0, 0, o, 0, 0); this.yaz(x, dt); }
  kapat() {
    if (!this.bitti && !this.onceki) KAR.value = this.kar0;
    if (this.bitti) return; this.bitti = true; const g = this.g; if (this.netPr) g.renderer.setPixelRatio(g.pr); g.alan = null; document.body.classList.remove('alan-acik'); this.el.remove(); g.renderer.shadowMap.needsUpdate = true; g.last = performance.now(); this.birak?.();
    this.sc.traverse((o) => { if (o.isPoints) { o.geometry.dispose(); o.material.dispose(); } if (o.isLight) o.shadow?.dispose?.(); if (o.userData?.at) { o.geometry?.dispose(); o.material?.dispose?.(); } });
  }
}
// kodla ya da Blender'la giydirilmiş dövüşçünün yürüyüş, vuruş, sevinç hareketi (ortak)
export function oynat(f, dt, sp, t) {
  f.walk = (f.walk || 0) + dt * sp; const w = f.walk * 3.4, a = Math.min(1, sp / 2); f.legs?.[0] && (f.legs[0].rotation.x = Math.sin(w) * .85 * a); f.legs?.[1] && (f.legs[1].rotation.x = -Math.sin(w) * .85 * a);
  f.vur = Math.max(0, (f.vur || 0) - dt); const v = f.vur > 0 ? Math.sin((1 - f.vur / .28) * Math.PI) : 0, gr = f.ger || 0, z = f.zipla ? Math.abs(Math.sin(t * 7 + f.walk)) : 0;
  if (f.yuk) { f.pos.y = f.yuk * (1 - v * .7) + Math.sin(t * 4 + (f.no || 0)) * .12; if (f.wings) { const q = Math.sin(t * 16 + (f.no || 0)) * .7; [f.wings].flat().forEach((k, i) => { if (k?.rotation) k.rotation.z = (i ? -1 : 1) * q; }); } }
  f.body.position.y = Math.abs(Math.sin(w)) * .07 * a + z * .4; f.body.rotation.z = Math.sin(w) * .07 * a + (gr ? Math.sin(t * 40) * .03 * gr : 0); f.body.rotation.x = a * .1 + v * .32 - gr * .26;
  if (f.armR) { f.armR.position.z = .05 + v * .35 - gr * .15; f.armR.rotation.x = f.zipla ? -2.4 : -v * .7 - gr * 1.5; } else if (f.arms) { f.arms[0].rotation.x = f.zipla ? -2.7 : -.35 - v * 1.7 - gr * 1.6; if (f.arms[1]) f.arms[1].rotation.x = f.zipla ? -2.7 : -Math.sin(w) * .5 * a - .2; }
  f.sars = Math.max(0, (f.sars || 0) - dt); if (f.mat?.emissive) f.mat.emissiveIntensity = f.sars > 0 ? .38 : 0; const q = f.sars / .14; f.root.scale.set(f.s0 * (1 + q * .14), f.s0 * (1 - q * .14 - gr * .05), f.s0 * (1 + q * .14)); f.root.rotation.y = f.yaw;
}
