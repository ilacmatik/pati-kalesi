// v161: kahraman güçlerinin savaş alanındaki görüntüsü (Game'e karışır). Güç, en kalabalık düşman grubuna kendiliğinden gider; ne yaptığı sağ altta yazar.
import { sim } from './simge.js?v=196';
import * as THREE from 'three';
import { merge, P, C, K, mesh, vcMat, yarnGeo, yumakB } from './models.js?v=196';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S3 = V(), SIFIR = new THREE.Matrix4().makeScale(0, 0, 0);
const say = (n) => Math.round(n).toLocaleString('tr-TR');
const OKN = 44, BUZN = 40;

export const YetGor = {
  yetKur() { // bir kez kurulur, sonra hep aynı parçalar kullanılır
    if (this._yg) return this._yg; const G = this._yg = { is: [] };
    const sayi = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; for (let i = 0; i < n; i++) m.setMatrixAt(i, SIFIR); m.visible = false; this.scene.add(m); return m; };
    G.ok = sayi(merge([P(C(.045, .045, 1.5, 5), 0x8a5a2c, [0, .75, 0]), P(K(.12, .34, 5), 0xd9dde6, [0, -.1, 0], [Math.PI, 0, 0]), P(K(.16, .4, 4), 0xe0392b, [0, 1.45, 0])]), vcMat(), OKN);
    G.buz = sayi(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0xaeeaff, emissive: 0x3fb4ff, emissiveIntensity: .35, roughness: .15, transparent: true, opacity: .5, depthWrite: false }), BUZN);
    const g = new THREE.CircleGeometry(1, 40); g.rotateX(-Math.PI / 2); G.alan = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0 })); G.alan.position.y = .05; G.alan.renderOrder = 3; G.alan.visible = false; this.scene.add(G.alan);
    G.yumak = yumakB(mesh(yarnGeo(1.1), vcMat()), 1.1); G.yumak.visible = false; this.scene.add(G.yumak); return G;
  },
  // en kalabalık grubun ortası (gizli köstebek sayılmaz); eşitlikte krala yakın olan
  yetMerkez(r) {
    const L = this.mice.filter((m) => !m.dead && !m.hidden); if (!L.length) return null; let en = null, ep = -1;
    for (const m of L) { const n = L.filter((o) => uz(o.pos, m.pos) < r), p = n.length + (m.boss ? 3 : 0) - uz(m.pos, this.king.pos) * .01; if (p > ep) { ep = p; const c = V(); for (const o of n) c.add(o.pos); en = c.multiplyScalar(1 / n.length); en.y = 0; } }
    return en;
  },
  yetBak(p) { const s = this.project(V(p.x, .5, p.z)); if (!s.vis || s.x < 40 || s.x > this.W - 40 || s.y < 150 || s.y > this.H - 190) this.focus(p.x, p.z); },
  yetAlan(p, r, renk, op, sure) { const A = this.yetKur().alan; A.material.color.set(renk); A.position.set(p.x, .05, p.z); A.visible = true; const no = A._no = (A._no || 0) + 1; this.yetIs(sure, (k) => { if (A._no !== no) return; A.scale.setScalar(r * Math.min(1, k * 7)); A.material.opacity = op * Math.min(1, (1 - k) * 4); }, () => { if (A._no === no) A.visible = false; }); },
  yetIs(sure, f, son) { this.yetKur().is.push({ t: 0, sure, f, son }); },
  yetGorTick(dt) {
    const L = this._yg?.is; if (!L?.length || !dt) return;
    for (const q of [...L]) { q.t += dt; q.f(Math.min(1, q.t / q.sure), q.t); if (q.t >= q.sure) { L.splice(L.indexOf(q), 1); q.son?.(); } }
  },
  // sağ altta sonuç: "6 düşman dondu"
  yetYaz(Y, D, yazi) {
    let el = document.getElementById('yet-yazi'); if (!el) { el = document.createElement('div'); el.id = 'yet-yazi'; el.setAttribute('role', 'status'); document.getElementById('hud').appendChild(el); }
    el.innerHTML = `<img src="${Y.img}" alt=""><span><b>${D.ad}</b><small>${sim(yazi)}</small></span>`; el.classList.remove('ac'); void el.offsetWidth; el.classList.add('ac'); clearTimeout(this._yyT); this._yyT = setTimeout(() => el.classList.remove('ac'), 3000);
  },

  yetKukreme(Y, D) {
    const p = this.yetMerkez(6), G = this.yetKur(), L = this.mice.filter((m) => !m.dead && !m.hidden && uz(m.pos, p) < 7).slice(0, BUZN); this.yetBak(p);
    [0, .16, .32].forEach((t) => this.yetIs(t + .01, () => {}, () => this.rings.spawn(p, 0xffd84a, 7.5, .6))); this.yetAlan(p, 7, 0xbfeaff, .42, 3.2); this.shake = Math.max(this.shake, .45); this.sfx.play('lose', .1); this.sfx.play('crit');
    for (const m of L) { m.stunT = 3; m.buz = 1; m.mat.emissive?.setHex(0x2f9dff); this.sparks.emit(V(m.pos.x, .7, m.pos.z), { count: 5, color: 0xbfeaff, speed: 3, life: .5, size: .18, gravity: 3, up: 1 }); }
    G.buz.visible = true; const no = G.buz._no = (G.buz._no || 0) + 1;
    this.yetIs(3.1, (k, t) => { if (G.buz._no !== no) return;
      L.forEach((m, i) => { const acik = !m.dead && m.stunT > 0; if (!acik && m.buz) this.yetCoz(m); const o = acik ? (m.s0 || 1) * .85 * Math.min(1, t * 6) : 0; M4.compose(S3.set(m.pos.x, .6 * (m.s0 || 1), m.pos.z), Q.setFromEuler(E.set(.2, i * 1.7, .1)), V(o, o * 1.15, o)); G.buz.setMatrixAt(i, M4); }); G.buz.instanceMatrix.needsUpdate = true; },
    () => { for (const m of L) if (m.buz) this.yetCoz(m); if (G.buz._no !== no) return; for (let i = 0; i < BUZN; i++) G.buz.setMatrixAt(i, SIFIR); G.buz.instanceMatrix.needsUpdate = true; G.buz.visible = false; });
    this.yetYaz(Y, D, `❄️ ${L.length} düşman 3 saniye dondu`);
  },
  yetCoz(m) { m.buz = 0; if (m.mat?.emissive) { m.mat.emissive.setHex(0xffffff); m.mat.emissiveIntensity = 0; } if (!m.dead) this.sparks.emit(V(m.pos.x, .6, m.pos.z), { count: 6, color: 0xd6f4ff, speed: 4, life: .4, size: .16, gravity: 7, up: .8 }); },

  yetOk(Y, D, hasar) {
    const p = this.yetMerkez(5), G = this.yetKur(), R = 5.8, A = [], vur = new Set(); let top = 0, dal = 0; this.yetBak(p); this.yetAlan(p, R, 0xff5a3c, .3, 2.1); this.rings.spawn(p, 0xff5a3c, R, .5);
    for (let i = 0; i < OKN; i++) { const a = rnd(0, 6.28), r = Math.sqrt(Math.random()) * R; A.push({ x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r, t: .1 + (i / OKN) * 1.1, e: rnd(-.14, .14), y: rnd(0, 6), v: 0 }); }
    G.ok.visible = true; const no = G.ok._no = (G.ok._no || 0) + 1;
    this.yetIs(2.2, (k, t) => {
      if (dal < 3 && t > .42 + dal * .4) { dal++; this.sfx.play('hit'); this.shake = Math.max(this.shake, .16); for (const m of [...this.mice]) if (!m.dead && !m.hidden && uz(m.pos, p) < R + .5) { const h = Math.round(hasar / 3); vur.add(m); top += Math.min(h, Math.max(0, m.hp)); this.hurt(m, h, p, dal === 3, .15, true); } if (dal === 3) this.yetYaz(Y, D, `🏹 ${vur.size} düşman vuruldu · ${say(top)} hasar`); }
      if (G.ok._no !== no) return;
      A.forEach((o, i) => { const q = Math.min(1, Math.max(0, (t - o.t) / .28)); if (q >= 1 && !o.v) { o.v = 1; if (i % 3 === 0) this.dust(V(o.x, .1, o.z), 2, .35); } const h = (1 - q) * 11, s = t < o.t ? 0 : k > .85 ? (1 - k) / .15 : 1; M4.compose(S3.set(o.x + (1 - q) * 2.2, h, o.z - (1 - q) * 2.2), Q.setFromEuler(E.set(-.2 + o.e, o.y, -.2 + o.e)), V(s, s, s)); G.ok.setMatrixAt(i, M4); }); G.ok.instanceMatrix.needsUpdate = true;
    }, () => { if (G.ok._no === no) G.ok.visible = false; });
    this.sfx.play('throw'); this.yetYaz(Y, D, '🏹 Oklar yağıyor…');
  },

  yetBomba(Y, D, buyuk, kucuk) {
    const b = this.bossM && !this.bossM.dead && !this.bossM.hidden ? this.bossM : null, p = b ? b.pos.clone().setY(0) : this.yetMerkez(3), G = this.yetKur(), B = G.yumak; this.yetBak(p);
    this.yetAlan(p, 3.2, 0x201008, .45, .95); this.sfx.play('throw'); B.visible = true; let indi = 0, son = 0, yer = p.clone(); const no = B._no = (B._no || 0) + 1; this.yetYaz(Y, D, '💣 Dev yumak düşüyor…');
    this.yetIs(1.35, (k, t) => {
      if (!indi && t < .6) { const h = b && !b.dead ? b.pos : (son - t < -.12 ? (son = t, yer = this.yetMerkez(3) || yer) : yer); p.x += (h.x - p.x) * .25; p.z += (h.z - p.z) * .25; G.alan.position.set(p.x, .05, p.z); }
      const q = Math.min(1, t / .7); if (B._no === no) { if (!indi) { B.position.set(p.x + (1 - q) * 5, 1 + (1 - q * q) * 13, p.z - (1 - q) * 5); B.rotation.set(t * 9, t * 5, 0); B.scale.setScalar(1); } else { const s = Math.max(0, 1 - (t - .7) / .5); B.position.y = 1 + Math.sin(Math.min(1, (t - .7) / .5) * Math.PI) * 1.2; B.rotation.x += .1; B.scale.setScalar(Math.max(.001, s)); } }
      if (q >= 1 && !indi) { indi = 1; let n = 0, top = 0;
        for (const m of [...this.mice]) if (!m.dead && !m.hidden && uz(m.pos, p) < 3.4) { const h = m === b || (!b && uz(m.pos, p) < .8) ? buyuk : kucuk; n++; top += Math.min(h, Math.max(0, m.hp)); this.hurt(m, h, p, true, 1.4, true); }
        this.shake = Math.max(this.shake, .6); this.freeze = Math.max(this.freeze || 0, .05); this.sfx.play('gate'); this.sfx.play('crit'); this.rings.spawn(p, 0xffb14a, 4.4, .5); this.rings.spawn(p, 0xffffff, 3, .35); this.dust(V(p.x, .3, p.z), 18, 1); this.fx?.('gulle', V(p.x, .2, p.z), { genis: 3.6, tekrar: 1, fps: 18, cy: .15 });
        this.sparks.emit(V(p.x, .7, p.z), { count: 34, color: 0xff8a3a, speed: 9, life: .6, size: .26, gravity: 7, up: 1.1 }); this.yetYaz(Y, D, `💥 ${n} düşmana isabet · ${say(top)} hasar`); }
    }, () => { if (B._no === no) B.visible = false; });
  },

  yetSifa(Y, D) {
    const Kg = this.king, p = Kg.pos.clone(); if (Kg.hpMax) { Kg.hp = Kg.hpMax; Kg.down = 0; } const h0 = this.hp; this.hp = Math.min(this.hpMax, this.hp + this.hpMax * .15); let n = 0;
    const L = (this.soldiers || []).filter((s) => !s.dead); for (const s of L) if (s.hp < s.maxHp) { s.hp = Math.min(s.maxHp, s.hp + s.maxHp * .4); n++; }
    const hed = [p, ...L.filter((s) => s.kmt || uz(s.pos, p) < 14).slice(0, 7).map((s) => s.pos)], orta = this.kmt && !this.kmt.dead ? this.kmt.pos : p; if (uz(orta, p) < 9) this.yetBak(p); else this.yetBak(orta);
    this.yetAlan(orta, 5, 0x7dff8a, .34, 1.6); this.sfx.play('happy'); this.sfx.play('levelup'); for (const t of [0, .25, .5]) this.yetIs(t + .01, () => {}, () => this.rings.spawn(orta, 0x7dff8a, 5, .6));
    hed.forEach((q) => { this.fx?.('kalp', V(q.x, .9, q.z), { genis: 1.3, tekrar: 1, fps: 14, cy: .1 }); this.parts.emit(V(q.x, .4, q.z), { count: 7, color: 0x7dff8a, speed: 1.4, life: 1, size: .2, gravity: -3, up: 1.4 }); });
    for (const g of this.world.gates) if (this.paths?.[g.side]) this.parts.emit(V(g.cx, .8, g.cz), { count: 14, color: 0x9dffa0, speed: 2.4, life: .9, size: .2, gravity: -2, up: 1.2 });
    this.floaters.spawn('+Can', V(p.x, 2, p.z), 'gain', { life: 1.2 }); const kp = Math.round((this.hp - h0) / this.hpMax * 100);
    this.yetYaz(Y, D, `💚 Kral iyileşti${n ? ` · ${n} asker toparlandı` : ''}${kp ? ` · kapı +%${kp}` : ''}`);
  },
};
