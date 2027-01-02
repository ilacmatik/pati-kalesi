// v145: düşman tavırları (kule bozan, asker avcısı, toparlanan) ve kapı bekçilerinin ağ atması. Game'e karışır.
import { sim } from './simge.js?v=201';
import * as THREE from 'three';
import { P, S, merge, mesh, vcMat, ortak } from './models.js?v=201';
import { buildSoldier } from './army.js?v=201';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), MAT = vcMat();
const AG_MAT = new THREE.MeshBasicMaterial({ color: 0xf4ead0, wireframe: true, transparent: true, opacity: .9 });
const topGeo = () => ortak('ag-top', () => new THREE.SphereGeometry(.24, 6, 5)), agGeo = () => ortak('ag', () => new THREE.SphereGeometry(.62, 9, 6, 0, 6.3, 0, 1.75)), tasGeo = () => ortak('kule-tas', () => merge([P(S(.16, 7, 5), 0x8a867e)]));

export const TAVIR = {
  kule: { kale: 4, ikon: '🪨', ad: 'Kule bozan', yazi: 'Kuleye taş atar; isabet eden kule 5 saniye susar. Kralla ya da askerle önce onu durdur!' },
  avci: { kale: 5, ikon: '🎯', ad: 'Asker avcısı', yazi: 'Kapıyı bırakıp askerlerinin üstüne koşar, daha sert vurur. Kalkanlılar iyi gelir!' },
  topla: { kale: 6, ikon: '↩️', ad: 'Toparlanan', yazi: 'Canı azalınca geri çekilir, iyileşip arkadaşlarıyla döner. Kaçarken bitir!' },
};
const PAY = .3; // uygun düşmanların en çok %30'u tavırlıdır

export const Zeka = {
  tavirVer(m) {
    const c = this.eco?.w.castle || 1, st = m.st;
    if (m.boss || st.fly || st.dig || st.siege || st.aura || st.reach || m.raider || Math.random() > PAY) return;
    const L = Object.keys(TAVIR).filter((k) => c >= TAVIR[k].kale && (k !== 'avci' || this.soldiers?.length)); if (!L.length) return;
    m.tavir = L[Math.floor(Math.random() * L.length)];
    const G = (this.eco.w.tavirGordu ??= {}), T = TAVIR[m.tavir]; if (!G[m.tavir]) { G[m.tavir] = 1; this.ui.toast(`${T.ikon} Yeni düşman huyu: ${T.ad}`, T.yazi, st.img); }
  },
  // hareket hedefi: {x,z} ya da null (normal yol). m.zh: hız çarpanı
  tavirYol(m, dt, pts) {
    m.zh = 1; if (!m.tavir || this.over) return null;
    if (m.tavir === 'kule') {
      if (m.hedefKule && !this.towers.includes(m.hedefKule)) m.hedefKule = null;
      if (!m.hedefKule && (m.tasN || 0) < 4) m.hedefKule = this.towers.find((t) => Math.hypot(t.pos.x - m.pos.x, t.pos.z - m.pos.z) < 6 && !(t.susT > this.time)) || null;
      const t = m.hedefKule; if (!t) return null;
      if (Math.hypot(t.pos.x - m.pos.x, t.pos.z - m.pos.z) > 7.5) { m.hedefKule = null; return null; }
      m.tasT = (m.tasT ?? .8) - dt;
      if (m.tasT <= 0) { m.tasT = 2.4; m.tasN = (m.tasN || 0) + 1; m.poke = .25; this.tasAt(m, t); if (m.tasN >= 4 || t.susT > this.time) m.hedefKule = null; }
      m.yaw = Math.atan2(t.pos.x - m.pos.x, t.pos.z - m.pos.z); return m.pos;
    }
    if (m.tavir === 'avci' && (m.avT ?? 14) > 0) {
      let b = null, bd = 6.5; for (const s of this.soldiers || []) { if (s.dead || s.back || this.insideWalls(s.pos)) continue; const d = Math.hypot(s.pos.x - m.pos.x, s.pos.z - m.pos.z); if (d < bd) { bd = d; b = s; } }
      if (!b) return null; m.avT = (m.avT ?? 14) - dt; m.zh = 1.35; return bd < .9 ? m.pos : b.pos;
    }
    if (m.tavir === 'topla') {
      if (!m.cekildi && m.hp < m.maxHp * .55) { m.cekildi = 1; m.cekT = 4.5; m.pi = Math.max(1, Math.min(pts.length - 1, m.pi - 4)); m.state = 'walk'; this.floaters.spawn('Geri çekiliyor!', V(m.pos.x, 1.5, m.pos.z), '', { life: 1 }); }
      if (m.cekT > 0) {
        m.cekT -= dt; m.zh = 1.5; m.hp = Math.min(m.maxHp * .75, m.hp + m.maxHp * .07 * dt);
        if (m.cekT <= 0) { m.pi = Math.max(1, m.pi); this.floaters.spawn('Döndü!', V(m.pos.x, 1.5, m.pos.z), 'crit', { life: .9 }); }
        const p = pts[m.pi] || pts[0]; return Math.hypot(p.x - m.pos.x, p.z - m.pos.z) < .8 ? m.pos : p;
      }
      if (m.cekildi) m.zh = 1.2;
    }
    return null;
  },
  ucur(geo, mat, from, to, sure, vur) { const o = new THREE.Mesh(geo, mat); o.position.copy(from); this.scene.add(o); (this._ucus ??= []).push({ o, from, to, sure, t: 0, vur }); },
  tasAt(m, t) {
    this.ucur(tasGeo(), MAT, V(m.pos.x, .9, m.pos.z), V(t.pos.x, 2.9, t.pos.z), .7, () => {
      if (!this.towers.includes(t)) return; t.susT = this.time + 5; this.dust(V(t.pos.x, 2.6, t.pos.z), 8, .5); this.floaters.spawn('💫 Kule sersemledi', V(t.pos.x, 3.4, t.pos.z), 'crit', { life: 1.2 }); this.sfx.play('hit', .1);
    });
  },
  // ---------- kapı bekçileri: ganimet peşindeki hırsıza ağ atar ----------
  bekciKur() {
    const var1 = (this.eco?.w.castle || 1) >= 3, G = var1 ? this.world.gates : [], an = G.map((g) => [g.side, g.cx.toFixed(1), g.cz.toFixed(1)]).join('|'); if (an === this._bekAn) return; this._bekAn = an;
    for (const b of this.bekciler || []) this.sil(b.root);
    this.bekciler = G.map((g) => { const c = buildSoldier('mizrakli'); c.gate = g; c.root.position.set(g.cx - g.nx * 1.5 + g.tx * 1.9, 0, g.cz - g.nz * 1.5 + g.tz * 1.9); c.yaw = Math.atan2(g.nx, g.nz); c.cd = 2; this.scene.add(c.root); return c; });
  },
  agBekle() { return Math.max(4.5, 9 - (this.eco.w.castle || 1) * .15) * (this.eco.uzman?.('kale') ? .7 : 1); },
  bekciTick(dt) {
    this._bekT = (this._bekT || 0) - dt; if (this._bekT <= 0) { this._bekT = 1; this.bekciKur(); }
    for (const b of this.bekciler || []) {
      b.cd -= dt; b.atk = Math.max(0, (b.atk || 0) - dt); const p = b.root.position; let h = null, bd = 7;
      if (b.cd <= 0) for (const m of this.mice) { if (m.dead || !m.thief || m.boss || m.hidden || m.agT > 0 || m.pos.y > 1.2) continue; const d = Math.hypot(m.pos.x - p.x, m.pos.z - p.z) - (m.thief === 'out' ? 2 : 0); if (d < bd) { bd = d; h = m; } }
      if (h) { b.cd = this.agBekle(); b.atk = .4; b.yaw = Math.atan2(h.pos.x - p.x, h.pos.z - p.z); this.ucur(topGeo(), AG_MAT, V(p.x, 1.1, p.z), h.pos, .35, () => this.agVur(h)); this.sfx.play('hit', .1); }
      else if (b.atk <= 0) b.yaw = Math.atan2(b.gate.nx, b.gate.nz);
      b.root.rotation.y = b.yaw; b.arms[0].rotation.x = b.atk > 0 ? -1.6 + (1 - b.atk / .4) * 2 : -.5; this.animCat(b, dt, 0);
    }
  },
  agVur(m) {
    if (m.dead) return; m.agT = 3.2; if (!m.ag) { m.ag = new THREE.Mesh(agGeo(), AG_MAT); m.ag.position.y = .1; m.root.add(m.ag); } m.ag.visible = true;
    this.floaters.spawn('🕸 Ağa takıldı!', V(m.pos.x, 1.5, m.pos.z), 'gain', { life: 1.2 });
  },
  zekaTick(dt) {
    if (!dt || !this.eco) return; this.bekciTick(dt);
    for (let i = (this._ucus?.length || 0) - 1; i >= 0; i--) { const u = this._ucus[i]; u.t += dt; const k = Math.min(1, u.t / u.sure); u.o.position.lerpVectors(u.from, u.to, k); u.o.position.y += Math.sin(k * Math.PI) * 1.2; u.o.rotation.x += dt * 9; if (k >= 1) { this.scene.remove(u.o); this._ucus.splice(i, 1); u.vur(); } }
    for (const m of this.mice) {
      if (m.agT > 0) { m.agT -= dt; if (m.agT <= 0 && m.ag) m.ag.visible = false; }
      if (!m.tavir || m.dead) continue;
      if (!m.tavEl) { m.tavEl = document.createElement('div'); m.tavEl.className = 'tavir'; m.tavEl.innerHTML = sim(TAVIR[m.tavir].ikon); this.layer.appendChild(m.tavEl); }
      const s = this.project(V(m.pos.x, 1.75 * m.s0, m.pos.z)); m.tavEl.style.display = s.vis && !m.thief && !m.resimYok ? '' : 'none'; m.tavEl.style.transform = `translate3d(${s.x}px,${s.y}px,0)`;
    }
  },
  // ---------- biten inşaatlar tek bildirimde ----------
  insaatToast(tur, ad, img, tik) {
    const Q = (this._insQ ??= {}), q = (Q[tur] ??= []); q.push({ ad, img, tik }); if (q.t) return;
    q.t = setTimeout(() => { delete Q[tur]; const n = q.length, bekler = tur === 'bekler'; if (n === 1) { this.ui.toast(bekler ? `🎉 ${ad} hazır!` : `${ad}!`, bekler ? 'Dokun, tamamla' : 'İnşaat bitti · dokun, binaya git', img, tik); return; }
      const say = {}; for (const x of q) say[x.ad] = (say[x.ad] || 0) + 1; const L = Object.entries(say).map(([a, k]) => (k > 1 ? `${k} ${a}` : a)); this.ui.toast(bekler ? `🎉 ${n} inşaat hazır!` : `✅ ${n} inşaat bitti!`, L.slice(0, 4).join(', ') + (L.length > 4 ? ` +${L.length - 4}` : ''), q[0].img, bekler ? tik : () => this.ui.panel?.('insa')); }, 1200);
  },
};
