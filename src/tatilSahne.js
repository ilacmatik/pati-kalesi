// v190: Tatil Adası'nın haritadaki hâli (dönen aletler, gezen kediler) ve sayfası. Kurallar: tatil.js
import * as THREE from 'three';
import { yanKay } from './dizi.js?v=200';
import { ekModel } from './blender3d.js?v=200';
import { fmtTime } from './economy.js?v=200';
import { ORTA, ortam } from './grafik.js?v=200';
import { TATIL, TT_KAP, ODA } from './tatil.js?v=200';
import { BINIS } from './lunaBin.js?v=200';
import { TREN } from './tatilYol.js?v=200';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), hy = Math.hypot, kis = (v, a, b) => Math.max(a, Math.min(b, v)), say = (n) => Math.floor(n).toLocaleString('tr-TR'), K2 = Math.SQRT1_2;
export const ADA_C = [43, 77]; const YG = .36, RA = 13.6;
// ada içi eksen (u sağ, v öne) ile dünya arasında çeviri; ada 45 derece dönüktür
const dun = (u, v) => [ADA_C[0] + (u + v) * K2, ADA_C[1] + (v - u) * K2], ic = (x, z) => { const a = x - ADA_C[0], b = z - ADA_C[1]; return [(a - b) * K2, (a + b) * K2]; };
const B0 = [-.35, -24.4], B1 = [.9, -12.2], BD = [B1[0] - B0[0], B1[1] - B0[1]], BL2 = BD[0] ** 2 + BD[1] ** 2;
export const taYer = (x, z) => { const [u, v] = ic(x, z), r = hy(u, v); if (r > 26) return 0; const t = ((u - B0[0]) * BD[0] + (v - B0[1]) * BD[1]) / BL2; if (v < -12 && t > -.05) { const q = kis(t, 0, 1); return .135 + (YG - .06) * q + .95 * Math.sin(Math.PI * q); } return r < RA ? YG : 0; };
// yürüme ağı (ada içi eksen)
const D = { kopru: B0, k1: B1, y1: [.2, -5.5], n: [0, -4], e: [1.5, -2.4], w: [-1.5, -2.4], s: [0, -.8], o1: [4, -3], otel: [6.5, -3.1], d1: [-3.6, -2], dolap: [-7.4, -2.7], a1: [-.4, 1.3], a2: [-1, 3.2], a3: [-1.9, 6.4], t1: [-2.7, 8.6], top: [-1.4, 10.6], r1: [2.4, 1.75], ray: [4.8, 2.45], g1: [-3.2, 3.5], gemi: [-5, 4], atli: [-4.3, 2.4], p1: [-7, 4.3], pamuk: [-8.9, 4.5], m1: [-.7, 8], misir: [.4, 7.8] };
const KN = 'kopru-k1 k1-y1 y1-n n-e n-w e-s w-s e-o1 o1-otel w-d1 d1-dolap s-a1 a1-a2 a2-a3 a3-t1 t1-top a1-r1 r1-ray a2-g1 g1-gemi g1-atli gemi-p1 p1-pamuk a3-m1 m1-misir'.split(' ').map((q) => q.split('-')), KOM = {}; for (const [a, b] of KN) { (KOM[a] ??= []).push(b); (KOM[b] ??= []).push(a); }
const LUNA = ['dolap', 'gemi', 'atli', 'ray', 'top', 'pamuk', 'misir'];
const agYol = (a, b) => { const g = { [a]: null }, S = [a]; while (S.length) { const q = S.shift(); if (q === b) break; for (const k of KOM[q]) if (!(k in g)) { g[k] = q; S.push(k); } } const L = []; for (let q = b; q; q = g[q]) L.unshift(q); return L; };
const kasaMin = (e, id) => Math.max(200, (id === 'luna' ? e.lunaSaat() : e.otelSaat(6)) * .75);
export const TatilOyun = {
  // turistin iskele başından adadaki bir noktaya yolu (dünya ekseni)
  tatilYol(n) { return [V(22.3, 0, 58.8), ...agYol('kopru', n).map((k) => { const [x, z] = dun(...D[k]); return V(x, 0, z); })]; },
  tatilNokta() { const e = this.eco, L = [...(e.ttVar('luna') ? LUNA : []), ...(e.ttVar('otel') ? ['otel'] : [])]; return this._tt?.g && L.length ? L[Math.floor(Math.random() * L.length)] : null; },
  tatilTick(dt) {
    const e = this.eco; if (!e || !dt || !e.turistAcik()) return; const Q = (this._tt ??= {}); if (!Q.g) { if (Q.is || this.time < (Q.bek || 4)) return; Q.is = 1; this.tatilKur(Q).catch((h) => { Q.is = 0; Q.bek = this.time + 60; window.pkHata?.(h, 'tatil'); }); return; }
    if ((Q.h = (Q.h || 0) - dt) <= 0) { Q.h = 1; const l = e.ttVar('luna'), o = e.ttVar('otel'); if (Q.l !== l || Q.o !== o) { Q.l = l; Q.o = o; for (const m of Q.luna) m.visible = l; Q.otel.visible = o; Q.a1.visible = !l; Q.a2.visible = !o; this.tatilHalk(Q); } if (o && Q.mis !== e.otelMisafir()) this.tatilHalk(Q); }
    const yak = Q.bin || this.nearCam(Q.g.position, 32); Q.g.visible = yak || this.nearCam(Q.g.position, 62); if (!yak) return; const t = this.time;
    if (Q.l) { Q.da = (Q.da || 0) + dt * .16; Q.dolap.rotation.z = Q.da; for (const [i, k] of Q.kb.entries()) { const a = i / Q.kb.length * Math.PI * 2 + Q.da; k.position.set(-7.5 + Math.cos(a) * 3.3, YG + 4.15 + Math.sin(a) * 3.3, -5.5); k.rotation.z = Math.sin(t * 1.1 + i) * .05; } Q.atli.rotation.y = t * .55; if (Q.bin === 'gemi') { Q.ga += dt; Q.sal.rotation.z = Math.sin(Q.ga * 1.25) * Math.min(1, Q.ga / 9) * 1.02; } else Q.sal.rotation.z = Math.sin(t * 1.15) * (.62 + .22 * Math.sin(t * .13)); this.trenTick(Q, dt); }
    if (Q.o) this.parTick(Q, dt); for (const z of Q.K) this.tatilYuru(z, dt);
  },
  async tatilKur(Q) {
    const g = new THREE.Group(), al = async (a, x = 0, y = 0, z = 0) => { const o = new THREE.Group(); o.add(await ekModel('tatil', a)); o.position.set(x, y, z); g.add(o); return o; }; await al('ta_ada'); Q.a1 = await al('ta_arsa', -4.6, YG, 3.4); Q.a2 = await al('ta_arsa', 6.5, YG, -6); Q.otel = await al('ta_otel', 6.5, YG, -5.7); Q.otel.add(await ekModel('tatil', 'ta_otelP')); this.otelParlat(Q); const park = await al('ta_park', 0, YG, 0); Q.dolap = await al('ta_dolap', -7.5, YG + 4.15, -5.5); Q.kb = []; for (let i = 0; i < 10; i++) Q.kb.push(await al('ta_kabin' + i % 3)); Q.atli = await al('ta_atli', -6.6, YG, .9); Q.sal = await al('ta_salinan', -5.2, YG + 3.35, 6.6); Q.ray = await al('ta_ray', 4.8, YG, 6.1); Q.vg = []; for (let i = 0; i < 4; i++) { const o = await al('ta_vagon' + (i ? 1 : 0)); o.matrixAutoUpdate = false; Q.vg.push(o); }
    Q.luna = [park, Q.dolap, ...Q.kb, Q.atli, Q.sal, Q.ray, ...Q.vg]; Q.M = []; for (let i = 0; i < 5; i++) Q.M.push(await ekModel('turist', 'k_tr' + i)); Q.K = []; Q.s = 0; Q.v = 2; Q.dur = 2;
    g.position.set(ADA_C[0], 0, ADA_C[1]); g.rotation.y = Math.PI / 4; this.scene.add(g); Q.g = g; this._cvK = null; // yolu köprüye uzat
  },
  // lüks otel: cam, inci ve altın yüzeyler çevreyi yansıtır; üstünde yıldız parıltıları gezer
  otelParlat(Q) {
    if (!this.hafif) { let m = null; Q.otel.children[1].traverse((o) => { if (!o.isMesh) return; m ??= Object.assign(o.material.clone(), { roughness: .16, metalness: .28, envMap: this.scene.environment || ortam(this.renderer), envMapIntensity: 1.5 }); o.material = m; }); }
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), h = x.createRadialGradient(32, 32, 0, 32, 32, 30); h.addColorStop(0, 'rgba(255,255,255,1)'); h.addColorStop(.18, 'rgba(255,244,200,.55)'); h.addColorStop(1, 'rgba(255,230,150,0)'); x.fillStyle = h; x.fillRect(0, 0, 64, 64); x.fillStyle = '#fff'; for (const a of [0, Math.PI / 2]) { x.save(); x.translate(32, 32); x.rotate(a); x.beginPath(); x.moveTo(-32, 0); x.quadraticCurveTo(0, -2.4, 32, 0); x.quadraticCurveTo(0, 2.4, -32, 0); x.fill(); x.restore(); }
    const mt = () => new THREE.SpriteMaterial({ map: this._ttPt ??= new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }); Q.pr = []; for (let i = 0; i < (this.hafif ? 4 : ORTA ? 9 : 14); i++) { const s = new THREE.Sprite(mt()); s.scale.setScalar(.01); Q.otel.add(s); Q.pr.push({ s, t: rnd(0, 2), d: 1 }); }
  },
  parTick(Q, dt) { for (const p of Q.pr) { if ((p.t += dt / p.d) >= 1) { p.t = -rnd(.1, 1.2); p.d = rnd(.7, 1.3); p.b = rnd(.7, 1.5); const y = rnd(.5, 8), ic_ = Math.random() < .4 && y > 2.3, r = ic_ ? Math.sqrt(Math.max(0, 3.42 ** 2 - (y - 5.42) ** 2)) : Math.sqrt(Math.max(0, 4.23 ** 2 - (y - 4.45) ** 2)); p.s.position.set((Math.random() < .5 ? -1 : 1) * r * (ic_ ? 1 : rnd(.8, 1)), y, (2 - .13 * y) / 2 + .25); } const k = p.t > 0 ? Math.sin(p.t * Math.PI) : 0; p.s.visible = k > .02; p.s.scale.setScalar(Math.max(.01, k * (p.b || 1))); p.s.material.rotation = p.t * .8; } },
  // hız treni: istasyonda durur, rampada yavaş, inişte hızlı
  trenTick(Q, dt) {
    const n = TREN.p.length / 3, L = TREN.l, P = (A, s) => { const f = ((s / L) % 1 + 1) % 1 * n, i = Math.floor(f), j = (i + 1) % n, k = f - i; return V(A[i * 3] + (A[j * 3] - A[i * 3]) * k, A[i * 3 + 1] + (A[j * 3 + 1] - A[i * 3 + 1]) * k, A[i * 3 + 2] + (A[j * 3 + 2] - A[i * 3 + 2]) * k); };
    if (Q.dur > 0) Q.dur -= dt; else { const y = P(TREN.p, Q.s).y, ram = Q.s / L > .06 && Q.s / L < .30, h = ram ? 1.7 : Math.sqrt(Math.max(2.2, (4.35 - y) * 7)), ist = Q.s / L > .955; Q.v += ((ist ? 1.1 : h) - Q.v) * Math.min(1, dt * (ist ? 5 : 3)); Q.s += Q.v * dt; if (Q.s >= L) { Q.s -= L; Q.dur = 4; Q.v = .6; } }
    const M = new THREE.Matrix4(); for (const [i, v] of Q.vg.entries()) { const s = Q.s + 1.9 - i * .84, p = P(TREN.p, s), f = P(TREN.p, s + .25).sub(P(TREN.p, s - .25)).normalize(), u = P(TREN.u, s); u.addScaledVector(f, -u.dot(f)).normalize(); M.makeBasis(u.clone().cross(f), u, f); M.setPosition(p.x + 4.8, p.y + YG, p.z + 6.1); v.matrix.copy(M); v.matrixWorldNeedsUpdate = true; }
  },
  // adada gezen köylüler ve otel misafirleri
  tatilHalk(Q) { const e = this.eco; for (const z of Q.K) Q.g.remove(z.m); Q.K = []; Q.mis = e.otelMisafir(); const n = (Q.l ? (this.hafif ? 2 : ORTA ? 5 : 8) : 0) + Math.min(this.hafif ? 1 : 3, Q.o ? Q.mis : 0), Y = [...(Q.l ? LUNA : []), ...(Q.o ? ['otel', 'e'] : [])]; for (let i = 0; i < n; i++) { const m = new THREE.Group(), y = Y[(i * 3 + 1) % Y.length]; m.add(Q.M[(i * 3 + 1) % 5].clone()); const boy = i % 4 === 3 ? .6 : .85; Q.g.add(m); Q.K.push({ m, boy, Y, y, x: D[y][0] + rnd(-.5, .5), z: D[y][1] + rnd(-.4, .4), bek: rnd(1, 7), f: rnd(0, 6), yaw: rnd(0, 6), h: rnd(1.1, 1.5), s: i % 2 ? .3 : -.3 }); } },
  tatilYuru(z, dt) {
    const m = z.m, t = this.time; if (!z.L) { m.position.set(z.x, YG, z.z); m.rotation.set(0, z.yaw + Math.sin(t * .8 + z.f) * .3, 0); m.scale.set(z.boy, z.boy * (1 + Math.sin(t * 2.2 + z.f) * .014), z.boy); if ((z.bek -= dt) > 0) return; const h = z.Y[Math.floor(Math.random() * z.Y.length)]; if (h === z.y) { z.bek = 2; return; } z.L = agYol(z.y, h); z.i = 1; z.y = h; return; }
    const h = D[z.L[z.i]], o = D[z.L[z.i - 1]], a = Math.atan2(h[0] - o[0], h[1] - o[1]), k = z.i === z.L.length - 1 ? 0 : z.s, dx = h[0] + Math.cos(a) * k - z.x, dz = h[1] - Math.sin(a) * k - z.z, d = hy(dx, dz), v = z.h * dt; if (d < Math.max(.25, v)) { if (++z.i >= z.L.length) { z.L = null; z.bek = rnd(4, 10); z.yaw = z.y === 'top' ? Math.PI : a; z.x += rnd(-.4, .4); } return; }
    z.x += dx / d * v; z.z += dz / d * v; const f = Math.atan2(dx, dz) - z.yaw; z.yaw += Math.atan2(Math.sin(f), Math.cos(f)) * Math.min(1, dt * 7); const q = t * 9 + z.f; m.position.set(z.x, YG + Math.abs(Math.sin(q)) * .06, z.z); m.rotation.set(0, z.yaw, Math.sin(q) * .06); m.scale.setScalar(z.boy);
  },
  tatilGit(id) { this.setZoom?.(id ? 1.7 : 2.3); const [x, z] = id ? dun(...(id === 'otel' ? [6.5, -3] : [-3, 3])) : ADA_C; this.focus(x, z); },
  tatilIc(p) { return !!this._tt?.g && hy(p.x - ADA_C[0], p.z - ADA_C[1]) < RA; },
  tatilTopla(id) { const n = this.eco.ttTopla(id); if (!n) return 0; const [x, z] = dun(...(id === 'otel' ? [6.5, -3] : [-4, 2])); this.floaters.spawn(`+${say(n)}`, V(x, 3, z), 'gain', { life: 1.6, rise: 50 }); this.sfx.play('collect'); this.ui.save?.(); this.hud(true); return n; },
  tatilBalon() {
    const Q = this._tt, e = this.eco, E = (this._ttEl ??= {}), sv = this.raid?.state === 'raid'; for (const id of ['luna', 'otel']) {
      let s = ''; const M = TATIL[id]; if (Q?.g && !sv) { if (!e.ttVar(id)) s = e.w.castle >= M.kale ? `<b><img src="img/i-insa.png" alt=""> ${M.ad} kur</b>` : ''; else { const n = e.ttKasa(id); if (n >= kasaMin(e, id)) s = `<b><img src="img/konserve.png" alt=""> ${n >= 1e4 ? Math.floor(n / 1000) + ' bin' : say(n)}</b>`; } }
      let el = E[id]; if (!s) { if (el) el.style.display = 'none'; continue; } if (!el) { el = E[id] = document.createElement('div'); this.layer.appendChild(el); el.className = 'bb hazir akv-bb'; el.onpointerdown = (ev) => { ev.stopPropagation(); this.sfx.unlock(); if (this.eco.ttVar(id)) this.tatilTopla(id); else this.ui.panel?.('tatil'); }; } if (el._h !== s) { el._h = s; el._en = 0; el.innerHTML = s; }
      const [x, z] = dun(...(id === 'otel' ? [6.5, -5.7] : e.ttVar('luna') ? [-7.5, -5.5] : [-4.6, 3.4])), p = this.project(V(x, e.ttVar(id) ? (id === 'otel' ? 9.6 : 8.6) : 2, z)), g = p.vis && p.x > -40 && p.x < this.W + 40 && p.y > -40 && p.y < this.H + 40; el.style.display = g ? '' : 'none'; if (g) el.style.transform = `translate3d(${p.x + yanKay(p.x, p.y, el._en ||= el.offsetWidth, this.W)}px,${p.y}px,0)`;
    }
  },
};
export const TatilSayfa = {
  vTatil() {
    const e = this.eco, now = Date.now(); if (!e.turistAcik()) return ['Tatil Adası', '<div class="tr-kapak ta"></div><div class="sec"><p class="desc">Turist gemisi gelmeye başlayınca açılır: 6. kale ve Pazar gerekir.</p></div>'];
    const kart = (id) => { const M = TATIL[id], var_ = e.ttVar(id), n = var_ ? e.ttKasa(id, now) : 0, mis = e.otelMisafir(now); return `<div class="sec ta-kart"><div class="ta-ust"><img src="${M.img}" alt=""><div><b>${M.ad}</b><small>${!var_ ? (id === 'luna' ? 'Dönme dolap, hız treni, korsan gemisi ve atlıkarınca' : `${ODA} oda, havuz ve deniz manzarası`) : id === 'luna' ? `Saatte ${say(e.lunaSaat())} konserve, ${TT_KAP} saatte dolar. Gemi gelince turistler de bilet alır.` : mis ? `${mis}/${ODA} oda dolu, ${fmtTime((e.ttl.otel.b - now) / 1000)} daha kalacaklar. Saatte ${say(e.otelSaat(mis))} konserve.` : 'Odalar boş. Gemi kalkarken bazı turistler otelde kalır.'}</small></div></div>${var_ ? `<div class="ta-kasa"><b><img src="img/konserve.png" alt=""> ${say(n)}</b><button class="btn" data-act="ta-topla" data-arg="${id}" ${n ? '' : 'disabled'}>Topla</button></div>` : e.w.castle < M.kale ? `<button class="btn buyuk" disabled>${M.kale}. kalede açılır</button>` : `<div class="costs">${this.cost(M.cost)}</div><button class="btn buyuk" data-act="ta-kur" data-arg="${id}" ${e.canAfford(M.cost) ? '' : 'disabled'}>${M.ad} kur</button>`}</div>`; };
    return ['Tatil Adası', `<div class="tr-kapak ta"><div><b>Tatil Adası</b><small>Turistler gezsin, eğlensin, para bıraksın</small></div></div>${e.ttVar('luna') ? `<div class="sec lb-kutu"><b>Lunaparkta bin</b><small>Koltuğa otur, köyü kedinin gözünden gör</small><div class="lb-sec">${Object.entries(BINIS).map(([k, b]) => `<button data-act="ta-bin" data-arg="${k}"><img src="${b.img}" alt=""><span>${b.ad}</span></button>`).join('')}</div></div>` : ''}${kart('luna')}${kart('otel')}<button class="btn ikincil buyuk" data-act="ta-git">Adayı göster</button>`];
  },
  tatilEylem(a, id) { const g = this.g; if (a === 'ta-bin') { this.close(); g.binAc(id); return; } if (a === 'ta-git') { this.close(); g.tatilGit(); return; } if (a === 'ta-topla') { g.tatilTopla(id); return; } const r = this.eco.ttKur(id); if (!r.ok) return r.why && g.ui.toast(r.why); this.close(); g.tatilGit(id); this.sfx.play('win'); if (g._tt) g._tt.h = 0; g.ui.toast(`${TATIL[id].ad} açıldı!`, id === 'otel' ? 'Sıradaki gemiden misafirler kalacak' : 'Kediler eğlenmeye başladı', TATIL[id].img); g.ui.save?.(); g.hud(true); },
};
