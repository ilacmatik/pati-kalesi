// v184: aileden birinin köyünü gezmek. Köy, profildeki kısa özetten (profil.koy) ayrı bir sahnede yeniden kurulur; kendi köyümüze ve kayda hiç dokunulmaz.
// Çizimi oyunun kendi işlevleri yapar: M, oyunun işlevlerini kullanan ama kendi dünyası, kendi ekonomisi olan bir "misafir" nesnesidir.
import { Sahne3, V, aciFark } from './sahne3.js?v=196';
import { World } from './world.js?v=196';
import { Economy } from './economy.js?v=196';
import { koyDunya } from './koyOzet.js?v=196';
import { B, keepAyarla } from './data.js?v=196';
import { castleName } from './levels.js?v=196';
import { kilicOf } from './kilic.js?v=196';
import { sendGift, giftSentToday } from './online.js?v=196';
import { KAR, PARLAK } from './grafik.js?v=196';
const H = Math.hypot;
const bos = () => new Proxy(function () {}, { get: (o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : bos()), apply: () => undefined, set: () => true });
export class KoyGezi extends Sahne3 {
  constructor(g, p, bitti) {
    super(g, { arka: 0xa9d48a, sis0: 50, sis1: 105, gok: PARLAK ? 0xbfd8ff : 0xfff0d6, yer: PARLAK ? 0x7d9a4a : 0x5f8a48, gunes: PARLAK ? 0xffdca8 : 0xffd9a0, gunesG: 1.09, gunesY: [-15, 15, 6], golge: 16, ortam: .42, sinif: 'kg3', fov: 32 });
    this.yanBolum = true; this.p = p; this.eco = g.eco; this.bittiCb = bitti; KAR.value = this.kar0; this.sc.fog.color.copy(g.scene.fog.color); this.sc.background.copy(g.scene.fog.color); this.gunes.shadow.intensity = .74; this.karart(true, null, 0); this.bekle(`${String(p.ad || 'Kedi').slice(0, 14)} köyüne gidiliyor…`, () => this.son()); this.bek(() => this.kur(), 60);
  }
  async kur() {
    const g = this.g, p = this.p; try {
      this.kale0 = g.eco.w.castle; this.era0 = g.world.era; const e = this.E = new Economy(koyDunya(p)), W = new World(this.sc); this.W3 = W;
      const M = this.M = Object.create(Object.getPrototypeOf(g)); Object.assign(M, { scene: this.sc, world: W, eco: e, camDir: g.camDir, camTarget: V(), mat: g.mat, geo: g.geo, bm: new Map(), towers: [], mice: [], kittens: [], paths: {}, time: 100, built: 0, hafif: g.hafif, kalite: g.kalite, renderer: g.renderer, layer: document.createElement('div'), ui: bos(), sfx: bos(), parts: bos(), sparks: bos(), rings: bos(), floaters: bos(), slashes: bos(), W: g.W, H: g.H, hpMax: 1, hp: 1, _tabelaDoku: g._tabelaDoku ??= {}, king: { pos: V(0, 0, 9) }, checkUpgradable() {}, buildLvTags() {}, nearCam: (q, r) => H(q.x - this.k.pos.x, q.z - this.k.pos.z) < r });
      const ara = () => new Promise((r) => { this.bek(r, 1); }); for (const y of ['n', 'e', 'w']) { M.paths[y] = W.pathPts(y); W.setPath(y, true); } for (const r of e.w.regions) W.setRegionOpen(r, false); M.setCastle(e.w.castle, true); await ara(); if (this.bitti) return;
      M.syncKingdom(true); for (const r of M.bm.values()) if (r.t === 'tarla') { const b = e.byId(r.id); if (b?.crop) { try { const { cropField, cropAnim } = await import('./buildings3d.js?v=196'); r.crop = cropField(b.crop.k, b.lv); r.group.add(r.crop); cropAnim(r.crop, 1, 1); } catch { /* ekinsiz tarla */ } } } await ara(); if (this.bitti) return;
      M.susKur(true); M.garCiz(); M.updateWalls(); for (const q of W.gates) q.leaves?.forEach((l, i) => { l.rotation.y = (i ? 1 : -1) * 1.45; }); M.cevreKur(); await ara(); if (this.bitti) return; this.giy = 0; M.b3Tick(5); M._ahT = 0; const k = this.k = this.kral(this.eco.kostum().id, 1.16, this.eco.kilicNo()); k.v = 0; k.pos.set(.6, 0, e.w.castle >= 4 ? 12 : 11); k.yaw = Math.PI; k.root.scale.y *= 1.12; M.king = k;
      const h = this.ev = this.kral(p.kostum, 1.16, p.kl ?? kilicOf(p.lvl)); h.root.scale.y *= 1.12; h.v = 0; h.el = 0; h.pos.set(2.6, 0, 9.4); M.collide(h.pos, .4); h.yaw = 0; h.ad = String(p.ad || 'Kedi').slice(0, 14); h.bk = 6; this.zh = this.z0 = 0; this.cam.far = 220; this.arayuz(); this.karart(false); this.g.sfx.play('duduk'); this.bek(() => { h.el = 1.6; this.g.sfx.play('happy'); this.mesaj(`${h.ad}: Köyüme hoş geldin!`, 'iyi', 2600); }, 500);
    } catch (x) { window.pkHata?.(x, 'koyGezi'); if (!this.bitti) { this.kapat(); this.bittiCb?.(true); } }
  }
  arayuz() {
    const p = this.p; this.ui.innerHTML = '<div class="mn3-alan"></div><div class="a3-ust"><button class="z3-cik" aria-label="Eve dön">✕</button><div class="a3-ad"><b></b><small></small></div><button class="a3-dg a3-uz"><img src="img/tam-harita.webp" alt=""><b>Uzaktan</b></button></div><div class="a3-kart hidden"></div>'; const q = (s) => this.ui.querySelector(s); this.dq = { kart: q('.a3-kart'), uz: q('.a3-uz') }; q('.a3-ad b').textContent = `${p.ad || 'Kedi'} köyü`; q('.a3-ad small').textContent = `${castleName(this.E.w.castle)}, seviye ${this.E.w.lvl}`; q('.a3-uz img').onerror = (v) => { v.target.src = 'img/tam-harita.webp'; };
    q('.z3-cik').onclick = () => this.son(); this.dq.uz.onclick = () => { this.zh = this.zh ? 0 : 1; this.dq.uz.lastChild.textContent = this.zh ? 'Yakından' : 'Uzaktan'; this.g.sfx.play('pop'); }; this.cubukKur(q('.mn3-alan')); if (!this.eco.w.kgGor) { this.eco.w.kgGor = 1; this.bek(() => this.mesaj('Parmağını sürükle, köyü gez', 'iyi', 3200), 3400); }
  }
  son() { if (this.kapanis) return; this.kapanis = 1; this.karart(true, () => { const b = this.bittiCb; this.kapat(); this.g.ui.save?.(); this.g.hud?.(true); b?.(); }, 240); }
  // kralın yanındaki şey: ev sahibi ya da bina
  kart() {
    const p = this.k.pos, d = this.dq.kart, h = this.ev; let s = '', yap = null; if (H(h.pos.x - p.x, h.pos.z - p.z) < 2.6) { const g = giftSentToday(this.p.uid); s = `<img src="img/ks-${/^[a-z]+$/.test(this.p.kostum || '') ? this.p.kostum : 'klasik'}.jpg" alt="" class="yuv"><div><b></b><small>${g ? 'Bugün hediyeni bıraktın' : 'Kapısına bir hediye bırak'}</small></div><button class="btn" data-k="${g ? 'el' : 'hediye'}">${g ? 'El salla' : 'Hediye ver'}</button>`; yap = 1; }
    else { let en = null, m = 1.5; for (const r of this.M.bm.values()) { const u = H(r.pos.x - p.x, r.pos.z - p.z) - (r.col?.r > 5 ? 3.4 : r.col?.r || 1.3); if (u < m && r.t !== 'kule') { m = u; en = r; } } if (en) s = `<img src="${B[en.t].img}" alt="" class="yuv"><div><b>${B[en.t].ad}</b><small>${en.lv}. seviye${this.kendi(en.t, en.lv)}</small></div>`; }
    d.classList.toggle('hidden', !s); if (s === this._k) return; this._k = s; d.innerHTML = s; if (yap) { d.querySelector('b').textContent = h.ad; d.querySelector('.btn').onclick = (v) => this.selam(v.currentTarget); }
  }
  kendi(t, lv) { const L = this.eco.w.bld.filter((b) => b.t === t && b.lv > 0); if (!L.length) return ', sende yok'; const n = Math.max(...L.map((b) => b.lv)); return n === lv ? ', seninkiyle aynı' : `, seninki ${n}. seviye`; }
  async selam(b) {
    const h = this.ev, k = this.k; h.el = 1.6; k.el = 1.3; const dx = h.pos.x - k.pos.x, dz = h.pos.z - k.pos.z; k.yaw = Math.atan2(dx, dz); h.yaw = Math.atan2(-dx, -dz); this.kiv.emit(V(h.pos.x, 2, h.pos.z), { count: 14, color: 0xff7aa8, speed: 1.8, up: 1.6, life: 1, size: .26, gravity: -.6 }); if (b.dataset.k === 'el') return this.g.sfx.play('happy'); b.disabled = true; let r; try { r = await sendGift(this.p.uid); } catch { r = { ok: false, why: 'Gönderilemedi' }; } if (this.bitti) return; this._k = ''; if (r.ok) { this.g.sfx.play('coin'); this.mesaj('Hediyen kapısında!', 'iyi', 2000); } else this.mesaj(r.why || 'Gönderilemedi', '', 2000);
  }
  tik(dt) {
    const k = this.k, M = this.M; if (!k || !this.dq) return; const J = this.J, m = Math.min(1, H(J.x, J.y)); k.v += ((m > .08 ? 6.4 * m : 0) - k.v) * Math.min(1, dt * 11); if (m > .08) k.yaw += aciFark(Math.atan2(J.x + J.y, J.y - J.x), k.yaw) * Math.min(1, dt * 12); // kamera çaprazdan bakar: çubuk 45 derece döner
    if (k.v > .05) { k.pos.x += Math.sin(k.yaw) * k.v * dt; k.pos.z += Math.cos(k.yaw) * k.v * dt; M.collide(k.pos, .38); if ((k.iz = (k.iz || 0) - dt * k.v) < 0) { k.iz = 1.6; this.g.sfx.play('step'); } } k.el = Math.max(0, (k.el || 0) - dt); this.kralTik(k, dt, k.v, k.el > 0 ? (k.el % .45) * .6 : -1);
    const h = this.ev, dx = k.pos.x - h.pos.x, dz = k.pos.z - h.pos.z, u = H(dx, dz); let hz = 0; h.el = Math.max(0, h.el - dt); if (u > 3.4 && u < 30 && (h.bk -= dt) < 0) { hz = Math.min(5.6, 1.6 + u * .6); h.yaw += aciFark(Math.atan2(dx, dz), h.yaw) * Math.min(1, dt * 6); h.pos.x += dx / u * hz * dt; h.pos.z += dz / u * hz * dt; M.collide(h.pos, .38); } else { if (u < 3.4) h.bk = Math.max(h.bk, 1.2); h.yaw += aciFark(Math.atan2(dx, dz), h.yaw) * Math.min(1, dt * 3); } h.v += (hz - h.v) * Math.min(1, dt * 8); this.kralTik(h, dt, h.v, h.el > 0 ? (h.el % .45) * .6 : -1); // ev sahibi köyünü gezdirir
    M.time += dt; this.W3.update(dt, () => {}); M.ahaliTick?.(dt); if (M._b3k) M._b3k.rotation.z -= dt * .55; if (M._ae?.b) M._ae.b.rotation.y += dt * .55; if ((this.giy = (this.giy ?? 0) - dt) < 0) { this.giy = 1; M.b3Tick(2); }
    if ((this._s = (this._s || 0) - dt) <= 0) { this._s = .25; this.kart(); } this.z0 += (this.zh - this.z0) * Math.min(1, dt * 4); const z = this.z0, uz = this.g.camDist * (1 + z * 1.35); this.sc.fog.near = 50 + z * 75; this.sc.fog.far = 105 + z * 150; const a = this.cam; a.near = Math.max(.5, (uz - 14) * .5); a.updateProjectionMatrix(); this.kamKoy(V(k.pos.x, 0, k.pos.z), uz, this.g.camDir, dt); const x = Math.round(k.pos.x / 2) * 2, y = Math.round(k.pos.z / 2) * 2; this.gunes.position.set(x - 15, 15, y + 6); this.gunes.target.position.set(x, 0, y); const S = this.gunes.shadow.camera, gl = z > .3 ? 24 : 16; if (S.right !== gl) { S.left = S.bottom = -gl; S.right = S.top = gl; S.updateProjectionMatrix(); }
  }
  yaz(x) { if (!this.ev || !this.dq) return; const [a, c, on] = this.ekran(this.ev.pos, 2.6); if (!on || c < 60) return; this._dolu = true; x.textAlign = 'center'; x.font = '800 16px system-ui'; x.lineWidth = 4; x.lineJoin = 'round'; x.strokeStyle = 'rgba(30,20,50,.8)'; x.strokeText(this.ev.ad, a, c); x.fillStyle = '#fff'; x.fillText(this.ev.ad, a, c); }
  birak() { // paylaşılan ayarlar kendi köyümüze döner
    if (this.era0 != null) { this.g.world.setEra(this.era0); keepAyarla(this.kale0); } // kendi köyümüzde kullanılmayan her şey ekran belleğinden çıkar (önbellekteki parçalar gerekirse kendiliğinden yeniden yüklenir)
    const doku = (m, S) => { for (const v of [...Object.values(m), ...Object.values(m.uniforms || {}).map((u) => u?.value)]) if (v?.isTexture) S.add(v); }, bizim = new Set(), T0 = new Set(), M0 = new Set(); this.g.scene.traverse((o) => { if (o.geometry) bizim.add(o.geometry); for (const m of [].concat(o.material || [])) { M0.add(m); doku(m, T0); } }); for (const t of Object.values(this.g._tabelaDoku || {})) T0.add(t); const T = new Set(), MM = new Set();
    this.sc.traverse((o) => { for (const q of [o.geometry, o.userData?.esk?.[0]]) if (q?.dispose && !bizim.has(q)) q.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.isSkinnedMesh) o.skeleton?.dispose(); for (const m of [].concat(o.material || [])) if (!M0.has(m)) { MM.add(m); doku(m, T); } }); for (const t of T) if (!T0.has(t)) t.dispose(); for (const m of MM) m.dispose();
  }
}
