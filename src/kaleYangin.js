// v167: güçlü akında patron kapıyı kırar, yancılarıyla kaleye yürür; kale aşama aşama alev alır. Savaştan sonra kale hasara göre onarılır.
// w.kaleH: { h: hasar 0-100, on: { start, until, h0 } | null }
import * as THREE from 'three';
import { KEEP, ENEMY } from './data.js?v=168';
import { sim } from './simge.js?v=168';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), PI = Math.PI, $ = (id) => document.getElementById(id);
export const KUSAT_ORAN = .9; // düşman gücü bizim gücümüzün %90'ı ve üstündeyse patron kapıyı kırabilir
const PATRON = ['firtina', 'ejder', 'mamut', 'kurtkral', 'kralbuldok', 'ayi', 'kaptan'], yaya = (k) => ENEMY[k] && !ENEMY[k].fly && !ENEMY[k].dig;

// ---------- alev: tek çizimde, hareketi ekran kartında ----------
function alevKur(w, H) {
  const g = new THREE.Group(), N = 216, D = 46, dizi = (n, k) => new Float32Array(n * k), nokta = [];
  // ateşin çıktığı yerler: önce önde iki pencere, sonra kuleler, en son çatı
  const yer = [[.55, .5, .62], [-.35, .38, .8], [.8, .66, .1], [-.7, .6, .35], [.15, .74, .5], [.45, .3, .85], [-.8, .68, -.3], [0, .86, .1], [.7, .5, -.6], [-.25, .8, -.35], [.3, .9, -.1], [-.55, .25, .75]];
  const P = dizi(N, 3), S = dizi(N, 4); for (let i = 0; i < N; i++) { const y = Math.min(yer.length - 1, Math.floor(i / N * yer.length)), [x, h, z] = yer[y]; P.set([x * w + (Math.random() - .5) * .7, h * H + (Math.random() - .5) * .35, z * w + (Math.random() - .5) * .7], i * 3); S.set([Math.random(), .75 + Math.random() * .7, y / yer.length + Math.random() * .04, Math.random() * 6.28], i * 4); if (i % 12 === 0) nokta.push(y); }
  const Q = dizi(D, 3), T = dizi(D, 4); for (let i = 0; i < D; i++) { const y = i % yer.length, [x, h, z] = yer[y]; Q.set([x * w * .8, h * H + .3, z * w * .8], i * 3); T.set([Math.random(), .8 + Math.random() * .8, y / yer.length * .8, Math.random() * 6.28], i * 4); }
  const yap = (p, s, U, vs, fs, bl) => { const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(p, 3)); G.setAttribute('aS', new THREE.BufferAttribute(s, 4)); const m = new THREE.Points(G, new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, blending: bl })); m.frustumCulled = false; m.renderOrder = 6; g.add(m); return m; };
  const U = { uT: { value: 0 }, uG: { value: 0 }, uD: { value: 0 }, uP: { value: 600 } }, bas = 'attribute vec4 aS; uniform float uT, uG, uD, uP; varying float vK; varying float vR; ';
  const duman = yap(Q, T, U, bas + `void main(){ float k = fract(uT*.16*(.7+aS.x*.5)+aS.x); vK = k; float v = smoothstep(aS.z-.02, aS.z+.12, max(uG, uD)); vR = v; vec3 p = position; p.y += k*3.6; p.x += k*1.1 + sin(uT*.7+aS.w+k*3.)*.25; p.z += sin(uT*.5+aS.w)*.2 - k*.5; vec4 m = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*m; gl_PointSize = v*(.7+k*2.1)*aS.y*uP/-m.z; }`,
    'varying float vK; varying float vR; void main(){ float d = length(gl_PointCoord-.5); float a = smoothstep(.5,.1,d)*(1.-vK)*smoothstep(0.,.12,vK)*.5*vR; if(a<.01) discard; gl_FragColor = vec4(mix(vec3(.13,.11,.1), vec3(.36,.34,.33), vK), a); }', THREE.NormalBlending);
  const alev = yap(P, S, U, bas + `void main(){ float k = fract(uT*(.95+aS.x*.7)+aS.x*7.); vK = k; float v = smoothstep(aS.z-.01, aS.z+.1, uG); vR = v; vec3 p = position; float g = .75+uG*.75; p.y += k*1.25*g; p.x += sin(uT*5.+aS.w+k*4.)*.13*k + k*.18; p.z += cos(uT*4.+aS.w)*.1*k; vec4 m = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*m; gl_PointSize = v*g*aS.y*(1.4-k*.95)*uP/-m.z; }`,
    'varying float vK; varying float vR; void main(){ vec2 q = gl_PointCoord-.5; q.x *= 1.25 + (.5-gl_PointCoord.y)*.9; float d = length(q); float a = smoothstep(.5,.24,d)*(1.-vK*vK)*smoothstep(0.,.08,vK)*.9*vR; if(a<.01) discard; float c = d*1.7+vK*.75; vec3 r = c<.45 ? mix(vec3(1.,.95,.55), vec3(1.,.66,.12), c/.45) : mix(vec3(1.,.66,.12), vec3(.86,.16,.03), min(1.,(c-.45)/.7)); gl_FragColor = vec4(r, a); }', THREE.NormalBlending);
  // yerdeki ateş ışığı: gerçek ışık değil, bütün malzemeleri yeniden derletmez
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 4, 32, 32, 32); gr.addColorStop(0, 'rgba(255,170,60,.9)'); gr.addColorStop(1, 'rgba(255,90,10,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const isik = new THREE.Mesh(new THREE.PlaneGeometry(w * 5.4, w * 5.4).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); isik.position.y = .06; isik.renderOrder = 4; g.add(isik);
  return { g, U, alev, duman, isik };
}

export const KaleYangin = {
  // plan hazırlanırken: güç yakınsa patron kaleyi hedefler. Listede yürüyen patron yoksa bir Kaptan eklenir
  kusatHazir(P) { const o = P.dus / Math.max(1, P.biz.top); P.oran = o; P.kusat = this.eco.w.castle >= 3 && o >= KUSAT_ORAN && P.list.some((q) => PATRON.includes(q.kind) && yaya(q.kind)); return P; },
  patronEkle(P) { if (P.guclu && this.eco.w.castle >= 3 && !P.list.some((q) => PATRON.includes(q.kind) && yaya(q.kind))) P.list.push({ kind: 'kaptan', side: P.list[0]?.side || 'n', boss: true }); },
  // en iri yürüyen patron: kaleye ulaşıp ateşi yakana dek tamamen yıkılmaz
  kusatDogdu(m) { const R = this.raid; if (!R?.kusat || R.patron || !PATRON.includes(m.kind) || !yaya(m.kind)) return; if (this.toSpawn.some((q) => PATRON.includes(q.kind) && yaya(q.kind) && PATRON.indexOf(q.kind) < PATRON.indexOf(m.kind))) return; R.patron = m; m.koru = true; },
  kusatVurus(m, dmg) { if (!m.koru) return this.raid?.patron === m ? dmg * 1.5 : dmg; const k = m.hp / m.maxHp; return dmg * clamp((k - .45) / .4, 0, 1); },
  // patron yolda oyalanmaz: ne kadar uzun sürerse o kadar kararlı yürür
  patronHiz(m, dt) { m.yolT = (m.yolT || 0) + dt; return m.yolT < 12 ? 1.15 : Math.min(2.4, 1.15 + (m.yolT - 12) * .06); },
  // hırsız yerine kaleye yürüyenler
  kaleciYap(m) {
    const g = this.breach, a0 = Math.atan2(g.cx - KEEP.x, g.cz - KEEP.z), n = (this.raid.kaleciN = (this.raid.kaleciN || 0) + 1), a = m === this.raid.patron ? a0 : a0 + (n % 2 ? 1 : -1) * (.35 + Math.floor(n / 2) * .28), R = 2.75 + m.r + (n % 3) * .2; m.kaleci = true; m.thief = 'in'; m.state = 'thief'; m.inside = false; m.depoPos = null;
    m.route = [V(g.cx + g.nx * 1.6, 0, g.cz + g.nz * 1.6), V(g.cx, 0, g.cz), V(g.cx - g.nx * 1.8, 0, g.cz - g.nz * 1.8), V(KEEP.x + Math.sin(a) * R, 0, KEEP.z + Math.cos(a) * R)]; m.ri = 0;
  },
  kaleciAdim(m, dt) {
    const T = m.route[m.ri], R = this.raid; m.inside = m.ri >= 1; if (m.vurT > 0) m.vurT -= dt;
    const pk = m.vurT > 0 ? Math.sin((1 - m.vurT / .3) * PI) : 0; if (m.armR) { m.armR.position.z = .05 + pk * .35; m.armR.rotation.x = -pk * .6; }
    // yanındaki asker ya da kral ona vuruyorsa karşılık verir
    m.karsT = (m.karsT ?? 1) - dt; if (m.karsT <= 0) { m.karsT = m.st.cd * 1.6; const s = this.soldiers?.find((q) => !q.dead && !q.back && Math.hypot(q.pos.x - m.pos.x, q.pos.z - m.pos.z) < 1.3 + m.r); if (s) { m.vurT = .3; this.soldierHurt(s, Math.round(m.st.dmg * (R.vur || 1))); } else if (!(this.king.down > 0) && Math.hypot(this.king.pos.x - m.pos.x, this.king.pos.z - m.pos.z) < 1 + m.r) { m.vurT = .3; this.kingHurt(Math.round(m.st.dmg * Math.sqrt(R.vur || 1))); } }
    if (T) { const dx = T.x - m.pos.x, dz = T.z - m.pos.z, d = Math.hypot(dx, dz) || 1; m.takT = (m.takT || 0) + dt; if (d < .55 || (m.takT > 9 && Math.hypot(KEEP.x - m.pos.x, KEEP.z - m.pos.z) < 5)) { m.ri++; m.takT = 0; } const sp = Math.max(1.15, m.st.speed) * (m === R.patron ? 1.15 : 1); return { vx: dx / d * sp, vz: dz / d * sp }; }
    // kalenin dibinde: vurur, kale yanar
    m.yaw = Math.atan2(KEEP.x - m.pos.x, KEEP.z - m.pos.z); m.root.rotation.y = m.yaw; m.vurK = (m.vurK ?? .3) - dt;
    if (m.vurK <= 0) { const P = m === R.patron; m.vurK = m.st.cd; m.vurT = .3; this.kaleVuruldu(m, P ? 1.7 * m.st.cd : .16 * m.st.cd); }
    return { vx: 0, vz: 0 };
  },
  kaleVuruldu(m, n) {
    const R = this.raid, e = this.eco, ilk = !R.yandi; if (ilk) { R.yandi = 1; R.h0 = e.kaleHasar(); R.tavan = Math.min(90, R.h0 + clamp(15 + ((R.oran || 1) - KUSAT_ORAN) * 170, 15, 60)); this.kaleYandi(); }
    const once = e.kaleHasar(); e.kaleYak(n, R.tavan); const h = e.kaleHasar(); R.yakti = h - R.h0; this.shake = Math.max(this.shake, m === R.patron ? .22 : .06); this.sfx.play('gate', .15);
    this.parts.emit(V(m.pos.x + (KEEP.x - m.pos.x) * .45, .9, m.pos.z + (KEEP.z - m.pos.z) * .45), { count: m === R.patron ? 5 : 2, color: 0xb9ab95, speed: 3, life: .5, size: .16, gravity: 9, up: .9 });
    for (const [s, y] of [[25, 'Alevler büyüyor!'], [50, 'Kale yanıyor!']]) if (once < s && h >= s) { this.floaters.spawn(y, V(KEEP.x, 1.6, KEEP.z + 2), 'crit', { life: 1.8 }); this.shake = .6; }
    if (R.patron?.koru && R.yakti >= Math.min(10, R.tavan - R.h0 - 1)) { R.patron.koru = false; this.floaters.spawn('Patron yoruldu!', V(R.patron.pos.x, 2, R.patron.pos.z), 'gain', { life: 2 }); this.sfx.play('levelup'); }
  },
  kaleYandi() { this.ui.banner('Kale alev aldı! 🔥', 'Patronu yen, yangın dursun', 'img/kale-hasarli.jpg', true); this.sfx.play('lose'); if (!this.joy && !this.pan) { this.focus(KEEP.x, KEEP.z + 1); this._yanBak = 3; } },
  // kapı kırılınca ordu kaleyi savunmaya döner
  kaleyiSavun() {
    const L = (this.soldiers || []).filter((s) => !s.dead && !s.back), g = this.breach, a0 = Math.atan2(g.cx - KEEP.x, g.cz - KEEP.z); L.forEach((s, i) => { const a = a0 + ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * .3), R = (s.st && (s.U?.range || 0) > 2 ? 4.6 : 3.9); s.gate = g; s.post = V(KEEP.x + Math.sin(a) * R, 0, KEEP.z + Math.cos(a) * R); s.route = this.routeTo(s.pos, s.post, g); s.ri = 0; s.birlik = null; s.av = null; s.wp = null; }); this.emirH = null; this.emir = null;
  },
  kaleYanginTick(dt) {
    const e = this.eco; if (!e || !this.keep) return; e.onarTick(); const R = this.raid, savas = R?.state === 'raid', h = e.kaleHasar(), onar = !!e.w.kaleH?.on;
    if (this._yanBak > 0) { this._yanBak -= dt; if (this._yanBak <= 0 && !this.pan && this.camFree) this.recenter(); if (this.pan || this.joy) this._yanBak = 0; }
    if (savas && this.breach && R.kusat && !R.cekildi) { R.icT = (R.icT || 0) + (R.yandi ? dt : 0); if (R.icT > (R.patron?.dead ? 45 : 80)) this.kaleciVazgec(!R.patron?.dead); }
    // alevler: savaşta hasarla büyür, savaştan sonra söner; geriye is ve duman kalır
    if (h > 0 && !this._yn) { const b = new THREE.Box3().setFromObject(this.keep), w = clamp((b.max.x - b.min.x) / 2 * .62, 1, 2.1); this._yn = Object.assign(alevKur(w, Math.max(2.4, b.max.y * .92)), { is: -1, lv: this.keepLv, x: KEEP.x }); this._yn.g.position.set(KEEP.x, 0, KEEP.z); this.scene.add(this._yn.g); }
    const Y = this._yn; if (!Y) return; if (h <= 0 || Y.lv !== this.keepLv || Y.x !== KEEP.x) { this.yanginSil(); return; }
    const sicak = savas && R.yandi ? clamp(.12 + h / 62, 0, 1) : 0, u = Y.U; u.uT.value += dt; u.uG.value += (sicak - u.uG.value) * (1 - Math.exp(-(sicak > u.uG.value ? 1.4 : .35) * dt)); u.uD.value += ((onar ? .12 : .15 + h / 160) - u.uD.value) * (1 - Math.exp(-1.2 * dt)); u.uP.value = this.parts.mat.uniforms.uScale.value;
    Y.alev.visible = u.uG.value > .03; Y.isik.visible = Y.alev.visible; Y.isik.material.opacity = u.uG.value * (.62 + Math.sin(this.time * 11) * .08 + Math.sin(this.time * 17.3) * .06);
    if (Y.alev.visible && !this.hafif && Math.random() < dt * 9 * u.uG.value) this.sparks.emit(V(KEEP.x, 3, KEEP.z), { count: 1, color: 0xffa63a, speed: 1.6, life: 1.3, size: .1, gravity: -1.6, up: 1.6, jitter: 2.6 });
    const is = Math.round(h / 5) * 5; if (is !== Y.is) { Y.is = is; this.kaleIsle(is / 100); }
  },
  // is: kalenin rengi hasarla kararır. Ortak malzeme bozulmasın diye kale kendi kopyasını kullanır
  kaleIsle(k) { this.keep.traverse((o) => { if (!o.isMesh) return; if (k > 0 && !o.userData.asil) { o.userData.asil = o.material; o.material = o.material.clone(); } if (o.userData.asil) { if (k <= 0) { o.material.dispose(); o.material = o.userData.asil; delete o.userData.asil; } else { const c = 1 - Math.min(.62, k * 1.05); o.material.color.setRGB(c, c * .96, c * .92); } } }); },
  yanginSil() { const Y = this._yn; if (!Y) return; this._yn = null; this.scene.remove(Y.g); Y.g.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); }); if (this.keep) this.kaleIsle(0); },
  // patron yenilmeden süre dolarsa düşman malı alıp çekilir: saldırı kaybedilir
  kaleciVazgec(kayip) { const R = this.raid; R.cekildi = kayip ? 2 : 1; if (kayip) { this.eco.moral.kirik = Date.now(); this.ui.toast('Düşman çekiliyor', 'Kaçarken yakala, malını kurtar', 'img/m3/depo.webp'); } for (const m of this.mice) if (m.kaleci && !m.dead) { m.kaleci = false; m.koru = false; m.thief = null; this.makeThief(m); m.ri = 3; m.inside = true; } },
  kaleYenildiMi() { return !!this.breach && (!this.raid.kusat || this.raid.cekildi === 2); },
  // savaşta kalenin can çubuğu, barışta "Onar" düğmesi
  kaleBalon() {
    const e = this.eco, h = e.kaleHasar(), savas = this.raid?.state === 'raid', O = e.w.kaleH?.on, gor = h > 0 && !this.placing && (!savas || this.raid.yandi); let el = this._kbEl; if (!gor) { if (el) el.style.display = 'none'; return; }
    if (!el) { el = this._kbEl = document.createElement('div'); this.layer.appendChild(el); el.onpointerdown = (ev) => { if (this.raid?.state === 'raid') return; ev.stopPropagation(); this.sfx.unlock(); this.ui.panel?.('kale'); }; }
    const kal = O ? Math.max(0, Math.ceil((O.until - Date.now()) / 1000)) : 0, html = savas ? `<b>🔥 Kale %${Math.round(100 - h)}</b><i><u style="width:${(100 - h).toFixed(0)}%"></u></i>` : O ? `<b>🔨 Onarılıyor ${kal >= 60 ? `${Math.ceil(kal / 60)} dk` : `${kal} sn`}</b>` : `<b>🔨 Kaleyi onar</b>`; el.className = 'bb kale-bb ' + (savas ? 'savas' : O ? 'suruyor' : 'hazir'); if (el._h !== html) { el._h = html; el.innerHTML = sim(html); el._en = 0; }
    const p = this.project(V(KEEP.x, savas ? 7.4 : 5.8, KEEP.z)); el.style.display = p.vis ? '' : 'none'; el.style.transform = `translate3d(${p.x}px,${Math.max(p.y, savas ? 150 : -99)}px,0) translateX(-50%)`;
  },
};
