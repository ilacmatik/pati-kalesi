// Pati Kalesi — kalıcı krallık: binalar, işçiler, ara saldırılar, kamera kaydırma/zoom.
// Game sınıfına karıştırılır (Object.assign(Game.prototype, Kingdom)).
import { KILIC } from './kilic.js?v=201';
import { BALIK_TUR } from './akvaryum.js?v=201';
import { kalfaKilik } from './kalfa.js?v=201';
import { solDizi, balonDizi } from './dizi.js?v=201';
import { sim } from './simge.js?v=201';
import * as THREE from 'three';
import * as M from './models.js?v=201';
import { TUR } from './saldiriTur.js?v=201';
import { vidHazirla } from './vidKart.js?v=201';
import { planVid, ucanIcerik, ucanSahne } from './uyari.js?v=201';
import { ESER } from './eserler.js?v=201';
import { yerXZ } from './yerlesim.js?v=201';
import { HARITA, B, SLOTS, KEEP, OYUN_YERI, ESER_YERI, keepAyarla, RES, RAID, ENEMY, REGIONS, UNITS, RESEARCH, CAMPS, HUNT, HEROES, ITEMS, GOODS, POTIONS, ISLANDS } from './data.js?v=201';
import { LV, castleName, castleImg, era } from './levels.js?v=201';
import { ERAS } from './data.js?v=201';
import { BOLGE } from './fetih.js?v=201';
import { Economy, newWorld, fmtTime } from './economy.js?v=201';
import { buildingMesh, scaffold, keepMesh, cropField, cropAnim, buildWorker, buildCow, buildCart, BUILD_SIZE, depoKutu, groundPatch, SPRITES, spriteMesh } from './buildings3d.js?v=201';
import { meraIc } from './mera.js?v=201';
import { isaret } from './blender3d.js?v=201';
import { PAL, LEVELS, GATE_HALF } from './world.js?v=201';
import { ILK, ilkAd, ilkImg } from './kilavuz.js?v=201';
import { SavasAlani } from './savasAlani.js?v=201';
import { savasSahne } from './savasSahne.js?v=201';
const kisa = (n) => { n = Math.floor(n); if (n < 10000) return String(n); if (n < 999500) return (n / 1000).toFixed(n < 1e5 ? 1 : 0).replace('.', ',') + 'B'; return (n / 1e6).toFixed(n < 1e7 ? 2 : 1).replace('.', ',') + 'M'; };

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const damp = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt));
const elastic = (k) => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
const $ = (id) => document.getElementById(id);
const DEPOSIT = V(-2.75, 0, 4.4);
// seviye rozetleri: tek doku atlası + tek birleşik mesh (tek çizim çağrısı)
let LV_ATLAS = null;
// seviye rozetleri: 1–40 normal (altın) + 1–40 yükseltilebilir (yeşil ▲). Keskin olsun diye büyük atlas.
const LV_MAX = 40, LV_COLS = 10, LV_CELL = 204;
function lvAtlas() {
  if (LV_ATLAS) return LV_ATLAS;
  const c = document.createElement('canvas'); c.width = c.height = 2048; const x = c.getContext('2d');
  x.textAlign = 'center'; x.textBaseline = 'middle';
  // v161: altın çerçeveli arma + sağ üstte "yükseltilebilir" parası; rakamı kod yazar
  const al = (src) => new Promise((r) => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = src; });
  Promise.all([al('img/ui/kalkan.webp'), al('img/ui/yuksel.webp')]).then(([K, Y]) => {
    for (let v = 0; v < 2; v++) for (let n = 1; n <= LV_MAX; n++) {
      const i = v * LV_MAX + n - 1, cx = (i % LV_COLS) * LV_CELL + LV_CELL / 2 - 10, cy = Math.floor(i / LV_COLS) * LV_CELL + LV_CELL / 2;
      if (K) x.drawImage(K, cx - 75, cy - 94, 150, 190); else { x.beginPath(); x.arc(cx, cy, 78, 0, Math.PI * 2); x.fillStyle = '#f4ead6'; x.fill(); }
      x.font = `900 ${n >= 10 ? 82 : 96}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`; x.fillStyle = '#14235c'; x.fillText(String(n), cx, cy + 2, 96);
      if (v && Y) x.drawImage(Y, cx + 32, cy - 98, 76, 76);
    }
    t.needsUpdate = true;
  });
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  // her zaman önde: binanın arkasında kalmasın
  return (LV_ATLAS = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false }));
}
const ELEV = 1.29; // ekranın dikey pikseli zeminde daha uzun (kamera eğimi)

// işçilerin binaya göre duruş yerleri (binanın yerel koordinatı)
const WSPOT = {
  oduncu: [[1.0, 1.2], [-.6, 1.3], [1.8, .2]], tasocagi: [[.4, .9], [-.8, .7], [1.0, -.4]], balikci: [[.3, 2.0], [-.3, 1.7]],
  tarla: [[-1.0, 1.6], [1.0, 1.6]], ahir: [[1.6, 1.8], [1.0, 2.0]], suthane: [[1.2, 1.2]],
};

export const Kingdom = {
  // ======================================================== kurulum
  initKingdom() {
    this.bm = new Map(); this.helpers = []; this.zoom = 1; this.camFree = false;
    this.raid = { state: 'calm', warned: false, n: 0, stolen: 0, total: 1, killed: 0 };
    this.breach = null; this.holdRaids = false; this._ecoT = 0; this._fullMsgT = 0;
    this.keep = null; this.keepLv = 0;
    this.groundPlane = new THREE.Plane(V(0, 1, 0), 0); this.ray = new THREE.Raycaster();
  },
  loadWorld(data) {
    const now = Date.now();
    for (const [, r] of this.bm) this.dropRec(r);
    this.bm.clear(); this.kiSil(); this.yanginSil(); this.cevreSil(); this.ahaliSil();
    for (const h of this.helpers) this.sil(h.root); this.helpers = [];
    this.eco = new Economy(data && data.v ? data : newWorld(now), now);
    this.eco.tick(now, true);
    this.eco.events.length = 0;
    const w = this.eco.w;
    // bir seferlik seviye hediyesi: oyuncu düğmeye basınca bütün binalar kalenin istediği seviyeye çıkar
    clearTimeout(this._hediyeT); this._hediyeT = setTimeout(() => this.hediyeSor(), 3500);
    // v96: oyuna girer girmez saldırı gelmesin; önce 3 dakika rahat
    if (w.raid.next < now + 180e3) w.raid.next = now + 180e3;
    this.raidSeen = now;
    this.setCastle(w.castle, true);
    for (const id of w.regions || []) this.world.setRegionOpen(id, false);
    this.eco.ensureDaily(now);
    for (const s of this.eco.raidPlan().sides) this.activateSide(s, true);
    this.syncKingdom(true);
    this.hud();
    this.warmUp();
    return this.eco.away;
  },
  // düşman modelleri ve efektler ilk görünüşte takılmasın diye önceden hazırlanır
  warmUp() {
    const tmp = [];
    for (const k of Object.keys(ENEMY)) { const E = ENEMY[k], r = E.siege ? M.buildSiege(k) : E.model ? M.buildDog(k) : E.fly ? M.buildCrow(k) : E.dig ? M.buildMole() : E.dog ? M.buildDog(k) : M.buildMouse(k); r.root.position.set(this.camTarget.x, 0, this.camTarget.z); this.scene.add(r.root); tmp.push(r.root); }
    try { this.goster(); } catch (e) { /* önemsiz */ }
    for (const o of tmp) this.scene.remove(o);
  },
  // çağ süsleri: sur bayrakları, kale meydanı, meşaleler, altın heykeller
  eraDecor(lv) {
    const ei = ERAS.indexOf(era(lv));
    if (this._eraI === ei && this._eraF === this.world.level) return;
    this._eraI = ei; this._eraF = this.world.level;
    if (this.decor) this.sil(this.decor);
    const P = M.P, parts = [], F = this.world.F, col = [0xc49a6c, 0xc4322c, 0x3b5fae, 0x2f7a3a, 0x7b3fb0, 0xf2c14e, 0x7fe3ff, 0xffe27a, 0x8fd0ff, 0xd94a2a, 0xfff3c2][ei] ?? 0xf2c14e;
    let pts0 = []; if (ei >= 1) {
      const pts = pts0 = [[F.x0, F.z0], [F.x1, F.z0], [F.x0, F.z1], [F.x1, F.z1]];
      if (ei >= 3) for (let x = F.x0 + 4; x < F.x1 - 2; x += 6) { pts.push([x, F.z0]); }
      for (const [x, z] of pts) parts.push(P(M.C(.05, .05, 2.6, 6), 0x7a4e2a, [x, 2.4, z]), P(M.B(.04, .55, .8), col, [x, 3.3, z + .42]), P(M.S(.08, 6, 4), 0xf2c14e, [x, 3.75, z]));
    }
    if (ei >= 3) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; parts.push(P(M.B(.7, .06, .5), i % 2 ? 0xb9b2a6 : 0xa39c90, [KEEP.x + Math.cos(a) * 2.6, .03, KEEP.z + Math.sin(a) * 2.6], [0, -a, 0])); }
    if (ei >= 4) for (const [dx, dz] of [[2.2, 2.2], [-2.2, 2.2], [2.2, -2.2], [-2.2, -2.2]]) parts.push(P(M.C(.12, .18, 1.1, 8), 0x5f6570, [KEEP.x + dx, .55, KEEP.z + dz]), P(M.C(.22, .14, .2, 8), 0x3a3a3a, [KEEP.x + dx, 1.2, KEEP.z + dz]), P(M.K(.16, .4, 7), 0xff9a2c, [KEEP.x + dx, 1.45, KEEP.z + dz]));
    if (ei >= 5) for (const dx of [-3.4, 3.4]) parts.push(P(M.B(.7, .6, .7), 0xe8dcc6, [KEEP.x + dx, .3, KEEP.z + 3]), P(M.Cap(.22, .35), 0xf2c14e, [KEEP.x + dx, 1.05, KEEP.z + 3]), P(M.S(.2, 10, 8), 0xf2c14e, [KEEP.x + dx, 1.5, KEEP.z + 3]), P(M.K(.12, .2, 5), 0xf2c14e, [KEEP.x + dx, 1.75, KEEP.z + 3]));
    if (!parts.length) { this.decor = null; return; }
    this.decor = new THREE.Mesh(M.merge(parts), this.mat.vc); this.decor.castShadow = true;
    { const Y = []; for (const [x, z] of pts0) Y.push(['surbayrak', x, z]); if (ei >= 4) for (const [dx, dz] of [[2.2, 2.2], [-2.2, 2.2], [2.2, -2.2], [-2.2, -2.2]]) Y.push(['mesale', KEEP.x + dx, KEEP.z + dz]); if (ei >= 5) for (const dx of [-3.4, 3.4]) Y.push(['heykel', KEEP.x + dx, KEEP.z + 3]); const u = this.decor.userData; u.b3yer = Y; u.b3c = { f: col }; isaret(this.decor, 'cagsus'); } this.scene.add(this.decor);
  },
  setCastle(lv, instant) {
    const L = clamp(lv - 1, 0, LEVELS.length - 1), era = Math.max(0, ERAS.reduce((a, e, i) => (lv >= e.from ? i : a), 0) - 2);
    const eraChanged = this.world.era !== era; if (eraChanged) this.world.setEra(era);
    if (this.world.level !== L || !this.keep || eraChanged) {
      if (this.world.level !== L || eraChanged) {
        this.world.buildFence(L, !instant);
        // saldırı sürerken kale büyürse kırık kapı ve hırsız yolları yeni kapıya taşınır
        if (this.breach) { this.breach = null; for (const m of this.mice) { if (!m.thief || m.raider) continue; m.thief = null; m.state = 'walk'; m.inside = false; m.pi = this.paths[m.side]?.length || 0; } }
      }
      this.hpMax = this.gateHpMax(); this.hp = this.hpMax;
      this.refreshPaths(); for (const g of this.world.gates) g.hitT = -9;
    }
    // v112: Büyük Kale'de kale ortaya taşınır; binalar ve süsler yeni düzene geçer
    { const ox = KEEP.x, oz = KEEP.z; keepAyarla(lv);
      if (ox !== KEEP.x || oz !== KEEP.z) { this.keepLv = null; this._eraI = null; this.keepGround?.position.set(KEEP.x, 0, KEEP.z); if (this._keepCol) { this._keepCol.x = KEEP.x; this._keepCol.z = KEEP.z; }
        if (this.bm?.size) { for (const r of this.bm.values()) this.dropRec(r); this.bm.clear(); setTimeout(() => this.syncKingdom?.(true), 0); }
        this.susKur?.(true); } }
    if (this.keepLv !== lv) {
      if (this.keep) { this.sil(this.keep); }
      // v103: kale daha iri (iç model büyütülür, dış grup büyüme animasyonu için)
      { const km = keepMesh(lv, PAL[era]); km.scale.setScalar((this.eco?.w.castle || 1) >= 4 ? 1.55 : 1.3); km.userData.b3c = PAL[era]; isaret(km, 'kale' + (lv < 3 ? lv : lv < 6 ? 3 : lv < 10 ? 4 : lv < 15 ? 5 : 6)); this.keep = new THREE.Group(); this.keep.add(km); }
      this.keep.position.set(KEEP.x, 0, KEEP.z); this.keep.rotation.y = Math.PI / 4; this.scene.add(this.keep);
      if (!this.keepGround) { this.keepGround = groundPatch('suthane', 1.7); this.keepGround.position.set(KEEP.x, 0, KEEP.z); this.scene.add(this.keepGround); }
      if (!this._keepCol) { this._keepCol = { x: KEEP.x, z: KEEP.z, r: 2.2 }; this.world.colliders.push(this._keepCol); }
      this.keepLv = lv; if (!this.raid || this.raid.state !== 'raid') { this.hpMax = this.gateHpMax(); this.hp = this.hpMax; }
      if (!instant) { this.keep.scale.set(1, .01, 1); this.grow(this.keep, .6); }
      this.eraDecor(lv);
    }
  },
  refreshGate() { const m = this.gateHpMax(), k = this.hp / Math.max(1, this.hpMax || m); this.hpMax = m; this.hp = Math.round(k * m); },
  gateHpMax() { const L = this.eco.w.castle, base = LEVELS[Math.min(L, 3) - 1].hp; return Math.round(base * (1 + .18 * Math.max(0, L - 3)) * (1 + this.eco.tech('kapi') + this.eco.hero('pasa') * .5 + (this.eco.surBonus?.() || 0) + this.eco.bekciKapi() + this.eco.surK * .01) * (1 - this.eco.kapiHasar())); },
  grow(obj, delay = 0, dur = .55) { (this.growers ??= []).push({ obj, t: -delay, dur }); },
  updateGrowers(dt) {
    if (!this.growers) return;
    for (let i = this.growers.length - 1; i >= 0; i--) {
      const g = this.growers[i]; g.t += dt; if (g.t < 0) continue;
      const k = Math.min(1, g.t / g.dur), e = elastic(k);
      g.obj.scale.set(1 + (1 - k) * .15, Math.max(.01, e), 1 + (1 - k) * .15);
      if (k >= 1) { g.obj.scale.set(1, 1, 1); this.growers.splice(i, 1); }
    }
  },

  // ======================================================== binalar (3D)
  slotPos(b) { const [x, z] = yerXZ(this.eco?.w, b.t, b.slot); return { x, z }; },
  syncKingdom(instant = false) {
    const seen = new Set();
    for (const b of this.eco.w.bld) {
      seen.add(b.id);
      let r = this.bm.get(b.id);
      const site = !!b.until;
      if (r && r.lv === b.lv && r.site === site) continue;
      const fresh = !r;
      if (!r) { r = { id: b.id, t: b.t, workers: [], cows: [] }; this.bm.set(b.id, r); }
      this.buildRec(r, b, instant || (!fresh && !site && false));
      if (!instant && !site && !fresh) this.celebrate(r);
    }
    for (const [id, r] of this.bm) if (!seen.has(id)) { this.dropRec(r); this.bm.delete(id); }
    this.checkUpgradable(); this.oyunEviCiz(); this.akvEvCiz(); this.eserCiz();
    if (this._lvDirty) this.buildLvTags();
  },
  buildRec(r, b, instant) {
    const { x, z } = this.slotPos(b), t = b.t;
    r.pos = V(x, 0, z); r.lv = b.lv; r.site = !!b.until;
    if (r.group) this.sil(r.group);
    const g = r.group = new THREE.Group(); g.position.set(x, 0, z); this.scene.add(g);
    const spr = b.lv >= 1 && SPRITES[t];
    if (!spr && t !== 'gozlem' && t !== 'liman') g.add(groundPatch(t, BUILD_SIZE[t] || 1.2));
    if (t === 'balikci') { const G = this.world.lakeC; g.rotation.y = z > 30 ? Math.atan2((G.x - x) / G.rx ** 2, (G.z - z) / G.rz ** 2) : Math.atan2(4 - x, 14 - z); } // v176: iskele kendi gölüne bakar
    if (t === 'kule') {
      if (b.lv >= 1 && !r.tower) { r.tower = this.buildTower([x, z], instant); }
      if (b.lv < 1) { const sc = scaffold(.8); g.add(sc); r.scaf = sc; if (!instant) { sc.scale.set(1, .01, 1); this.grow(sc); } }
    } else {
      if (b.lv >= 1) {
        const m = (spr && spriteMesh(t, b.lv)) || buildingMesh(t, b.lv, this.eco.w.castle); g.add(m); r.mesh = m;
        if (!spr && !['kedievi', 'kule', 'tarla', 'liman', 'balikci'].includes(t)) this.tabelaEkle(m, t);
        if (!instant) { m.scale.set(1, .01, 1); this.grow(m, .05); }
      }
      if (b.until) { const sc = scaffold(BUILD_SIZE[t] || 1.2); g.add(sc); r.scaf = sc; if (!instant) { sc.scale.set(1, .01, 1); this.grow(sc); } }
      if (t === 'tarla' && b.lv >= 1) { r.crop = null; }
      if (!r.col && t !== 'tarla') { const dk = t === 'depo' && depoKutu(this.eco.w.castle) || t === 'liman' && [5.8, 2.2]; r.col = dk ? { x, z, r: 9, box: [x - dk[0], z - dk[1], x + dk[0], z + dk[1] - .3] } : { x, z, r: (BUILD_SIZE[t] || 1) * .95 }; this.world.colliders.push(r.col); }
    }
    if (!instant) { this.dust(V(x, .3, z), 14, .7); this.rings.spawn(V(x, 0, z), 0xffe27a, 2.4, .5); }
    this._lvDirty = true;
  },
  // binaların önünde, zeminde seviye rozetleri
  // binanın kameraya bakan köşesinde, kameraya dönük rozet
  // v103: binanın önüne ahşap isim tabelası (tür başına bir doku, paylaşılır)
  tabelaEkle(m, t, isim) {
    const T = (this._tabelaDoku ??= {});
    if (!T[t]) { const c = document.createElement('canvas'); c.width = 512; c.height = 112; const x = c.getContext('2d'), ad = isim || B[t].ad;
      const yol = (r) => { x.beginPath(); x.moveTo(r, 6); x.arcTo(506, 6, 506, 106, r); x.arcTo(506, 106, 6, 106, r); x.arcTo(6, 106, 6, 6, r); x.arcTo(6, 6, 506, 6, r); x.closePath(); };
      const gr = x.createLinearGradient(0, 0, 0, 112); gr.addColorStop(0, '#b47a42'); gr.addColorStop(1, '#7a4a22'); yol(22); x.fillStyle = gr; x.fill(); x.lineWidth = 8; x.strokeStyle = '#4a2a10'; x.stroke();
      x.strokeStyle = 'rgba(255,230,180,.18)'; x.lineWidth = 2; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(20, 30 + i * 18); x.bezierCurveTo(180, 24 + i * 18, 330, 38 + i * 18, 492, 30 + i * 18); x.stroke(); }
      x.fillStyle = '#e8c070'; for (const px of [28, 484]) { x.beginPath(); x.arc(px, 56, 7, 0, 6.28); x.fill(); }
      let fs = 54; x.font = `900 ${fs}px Poppins, Arial, sans-serif`; while (x.measureText(ad).width > 410 && fs > 28) { fs -= 2; x.font = `900 ${fs}px Poppins, Arial, sans-serif`; }
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 8; x.strokeStyle = '#3a1e08'; x.strokeText(ad, 256, 60); x.fillStyle = '#fff3cf'; x.fillText(ad, 256, 60);
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; T[t] = tx; }
    m.parent.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(m, true); if (t === 'gozlem') { const q = m.parent.position; bb.min.set(q.x - 1.4, 0, q.z - 1.4); bb.max.set(q.x + 1.4, 4.7, q.z + 1.4); } const s = BUILD_SIZE[t] || 1.2, w = Math.min(2.4, 1.5 * s), h = w * 112 / 512;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: T[t], transparent: true, toneMapped: false }));
    // v104: tabela çatının kameradan görünen yüzüne yaslanır, tam kameraya bakar (kamera yönü sabit)
    const cd = this.camDir.clone().normalize(), yatay = V(cd.x, 0, cd.z).normalize(), gx = m.parent.position.x, gz = m.parent.position.z;
    const cx = (bb.min.x + bb.max.x) / 2 - gx, cz = (bb.min.z + bb.max.z) / 2 - gz, yar = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2, tepe = bb.max.y;
    // v105: çatıya gömülüp yarım kalmasın: tabela çatının tepesinin hemen önünde, kameraya doğru öne alınmış durur
    p.position.set(cx, tepe + h * .15, cz).addScaledVector(cd, yar * .9 + .4);
    p.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(cd, V(0, 0, 0), V(0, 1, 0))); p.renderOrder = 3; p.material.depthTest = true; m.add(p);
  },
  buildLvTags() {
    this._lvDirty = false;
    if (this.lvTags) { this.scene.remove(this.lvTags); this.lvTags.geometry.dispose(); this.lvTags = null; }
    // v103: kalabalık olmasın: seviye rozeti sadece yükseltilebilir binalarda çıkar
    const list = [...this.bm.values()].filter((r) => r.lv >= 1 && r.t !== 'kule' && r.pos && !r.site && this._upSet?.has(r.id));
    if (!list.length) return;
    const f = this.camDir.clone().normalize().negate(), R = f.clone().cross(V(0, 1, 0)).normalize(), U = R.clone().cross(f).normalize(), h = .74;
    const pos = [], uv = [], idx = [];
    list.forEach((r, i) => {
      const n = Math.min(LV_MAX, r.lv), up = this._upSet?.has(r.id) ? 1 : 0, k = up * LV_MAX + n - 1;
      const s = (BUILD_SIZE[r.t] || 1.2) * .78, c = V(r.pos.x + s, h * .8, r.pos.z + s);
      const u0 = (k % LV_COLS) * LV_CELL / 2048, u1 = u0 + LV_CELL / 2048, v1 = 1 - Math.floor(k / LV_COLS) * LV_CELL / 2048, v0 = v1 - LV_CELL / 2048;
      for (const [a, b2] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = c.clone().addScaledVector(R, a * h).addScaledVector(U, b2 * h); pos.push(p.x, p.y, p.z); }
      uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
      const o = i * 4; idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    this.lvTags = new THREE.Mesh(g, lvAtlas()); this.lvTags.renderOrder = 50; this.lvTags.frustumCulled = false; this.scene.add(this.lvTags);
  },
  // hangi binalar şu an yükseltilebilir? değişince rozetler yeniden çizilir
  checkUpgradable() {
    const e = this.eco; if (!e) return;
    const set = new Set(); for (const b of e.w.bld) if (b.lv >= 1 && !b.until && b.t !== 'kule' && e.canUpgrade(b).ok) set.add(b.id);
    const sig = [...set].join(','); if (sig !== this._upSig) { this._upSig = sig; this._upSet = set; this._lvDirty = true; }
    // butonlar: saniyede bir
    const t = performance.now(); if (t - (this._upBtnT || 0) < 1000) return; this._upBtnT = t;
    const tg = (id, on) => { const el = document.getElementById(id); if (el && el.classList.contains('yukselt') !== on) el.classList.toggle('yukselt', on); };
    tg('a-kale', e.canAgeUp().ok); tg('btn-kahraman', e.anyCharUp() || e.item('anahtar') > 0); tg('btn-ordu', e.anyRankUp());
    // bir mal depoda yeni dolduysa bir kez haber ver
    const full = new Set(['odun', 'tas', 'demir', ...GOODS].filter((k) => (e.res[k] || 0) >= e.capOf(k)));
    if (this._fullSet) for (const k of full) if (!this._fullSet.has(k)) this.ui.toast(`${RES[k].ad} deposu doldu`, 'Üretim durur · dokun, Pazar\'da sat', RES[k].img, () => this.openSell(k));
    this._fullSet = full;
  },
  dropRec(r) {
    if (r.group) this.sil(r.group);
    this._lvDirty = true;
    for (const w of r.workers) this.sil(w.root);
    for (const c of r.cows) this.sil(c);
    if (r.tower) { const t = r.tower, i = this.towers.indexOf(t), c = this.world.colliders.findIndex((q) => q.x === t.pos.x && q.z === t.pos.z && q.r === .72); this.sil(t.tree); this.sil(t.cat.root); if (i >= 0) { this.towers.splice(i, 1); this.built--; } if (c >= 0) this.world.colliders.splice(c, 1); r.tower = null; }
    if (r.cart) this.sil(r.cart);
    if (r.badge) r.badge.remove();
    if (r.col) { const i = this.world.colliders.indexOf(r.col); if (i >= 0) this.world.colliders.splice(i, 1); }
  },
  celebrate(r) {
    const p = r.pos;
    this.sparks.emit(V(p.x, 1.5, p.z), { count: 26, color: 0xffe27a, speed: 6, life: .8, size: .24, gravity: 3, up: 2 });
    this.rings.spawn(p, 0xffffff, 3, .5); this.sfx.play('build'); this.shake = Math.max(this.shake, .3);
  },

  // her kare: işçiler, tarla, at arabası, baloncuklar
  // v113: savaş sahnesi yardımcıları
  ssGanimet(got) { return Object.entries(got || {}).filter(([, v]) => v).map(([k, v]) => k.startsWith('p:') ? { img: HEROES[k.slice(2)]?.img, n: v, ad: 'parça' } : { img: (ITEMS[k] || RES[k])?.img, n: v, ad: (ITEMS[k] || RES[k])?.ad || k }); },
  ssBiz(guc) { const T = this.eco.team; return { ad: 'Senin ordun', guc, yuzler: ['img/h-kral.jpg', ...T.sav.map((id) => HEROES[id]?.img)].filter(Boolean) }; },
  // sefer raporunu savaş alanında oynatır, ardından sonuç kartını gösterir
  // bekleyen savaş varsa solda düğme
  savasGirCiz() {
    const av = this.eco?.w.avRep?.yeni ? this.eco.w.avRep : null, r = this.eco?.w.reports?.find((q) => q.yeni) || av, D = r && (r === av ? HUNT[r.id] : CAMPS[r.id]); let b = document.getElementById('btn-savas');
    if (!r) { b?.remove(); return; } if (!b) { b = document.createElement('button'); b.id = 'btn-savas'; b.className = 'savas-gir'; document.getElementById('hud').appendChild(b); }
    if (b._r === r) return; b._r = r; b.setAttribute('aria-label', `Savaşa gir: ${D.ad}`); b.innerHTML = `<span><img src="${D.img}" alt=""><img class="sg-k" src="img/mn/ordu.webp" alt=""></span><em>Savaşa gir</em>`; b.onclick = () => { this.sfx.play('pop'); if (r === av) this.avIzle(r); else this.seferIzle(r); };
  },
  seferIzle(r) {
    const top = (o) => Object.values(o || {}).reduce((a, b) => a + b, 0); let son = (yalniz) => this.savasGoster({ yalnizSonuc: yalniz, baslik: `⚔ Sefer: ${CAMPS[r.id].ad} ${r.lvl}`, biz: this.ssBiz(r.ap), onlar: { ad: `${CAMPS[r.id].ad} ${r.lvl}`, img: CAMPS[r.id].img, guc: r.cp }, win: r.win, ganimet: r.win ? this.ssGanimet(r.got) : [], yarali: top(r.hurt), kayip: top(r.lost),
      alt: r.win ? `${CAMPS[r.id].ad} ${r.lvl} yenildi! Ordu ganimetle dönüyor.` : 'Düşman bu sefer güçlüydü. Ordu kaleye dönüyor.', not: r.win ? `Sonraki kamp seviye ${r.lvl + 1}.${r.card ? ' Bonus: 1 hızlandırma kartı!' : ''}${Object.keys(r.got || {}).some((k) => this.eco.w.emanet?.[k] >= 1) ? ` Depoya sığmayanlar ${this.eco.yedekAmbar ? 'Kraliyet Ambarı\'nda' : 'kervansarayda'} bekliyor.` : ''}` : 'Daha çok asker eğit, Akademi\'de ordu araştır ya da kahramanlarını güçlendir.' });
    if (this.alan) return;
    if (r.yeni) { r.yeni = 0; this.savasGirCiz(); this.ui.save?.(); const son0 = son; son = (y) => { son0(y); if (r.win) for (const [k, v] of Object.entries(r.got || {})) if (v && RES[k]) this.flyIcons(k, V(this.king.pos.x, 1.5, this.king.pos.z), v); }; }
    this.panels?.close?.(); this.alanAc(r, son);
  },
  avIzle(r) {
    if (this.alan) return; const H = HUNT[r.id], top = (o) => Object.values(o || {}).reduce((a, b) => a + b, 0), ilk = r.yeni; r.yeni = 0; this.savasGirCiz(); this.ui.save?.(); this.panels?.close?.();
    this.alanAc({ ...r, tur: 'av', win: !!r.kill, ap: r.guc || r.dealt, cp: r.hp0, ad: H.ad, img: H.img }, (yalniz) => { this.savasGoster({ yalnizSonuc: yalniz, baslik: `🏹 Canavar avı: ${H.ad}`, biz: this.ssBiz(r.guc || r.dealt), onlar: { ad: H.ad, img: H.img, guc: r.dealt * (r.kill ? .9 : 1.6) }, win: !!r.kill, serit: r.kill ? '' : `${H.ad} yaralandı`, ganimet: this.ssGanimet(r.got), yarali: top(r.hurt), kayip: top(r.lost),
      alt: r.kill ? `${H.ad} yenildi! Askerlerin ${r.dealt.toLocaleString('tr-TR')} hasar verdi.` : `${H.ad} yaralanıp kaçtı. Askerlerin ${r.dealt.toLocaleString('tr-TR')} hasar verdi, ganimet yine geldi.`, not: r.kill ? `Seviye ${r.lv + 1} ${H.ad} ortaya çıktı.` : 'Tekrar saldır, canı kaldığı yerden devam eder.' });
      if (ilk) for (const [k, v] of Object.entries(r.got || {})) if (v && RES[k]) this.flyIcons(k, V(this.king.pos.x, 1.5, this.king.pos.z), v); });
  },
  // savaş alanını açar; açılamazsa (saldırı, çarşı, eski raporda eksik bilgi) eski sahneye düşer
  alanAc(rep, son) {
    const eksik = !Object.values(rep.back || {}).some((n) => n > 0) || (rep.tur === 'av' && rep.max == null);
    if (eksik || this.alan || this.mini || this.avm?.acik || this.raid?.state === 'raid') return son(false);
    try { new SavasAlani(this, rep, () => son(true)); } catch (e) { window.pkHata?.(e, 'savaş alanı'); this.alan?.kapat?.(); if (!document.querySelector('.ss')) son(false); }
  },
  savasGoster(o) { savasSahne({ ...o, sfx: (n) => this.sfx.play(n) }); },
  // v132: toplu yükseltme bitiş kutlaması: her binanın üstünde sırayla konfeti ve "+1" yazısı, ortada büyük afiş
  projeKutla(e) {
    const ids = e.ids || [], ad = { ev: 'Kedi Evleri', uretim: 'Üretim Yerleri', savas: 'Savaş Yerleri', krallik: 'Krallık Binaları' }[e.cat] || 'Binalar';
    this.sfx.play('levelup'); setTimeout(() => this.sfx.play('win'), 500);
    this.ui.banner?.(`🎉 ${ad} yükseldi!`, `${ids.length} bina birlikte bir seviye atladı`);
    ids.forEach((id, i) => setTimeout(() => {
      const r = this.bm?.get(id), b = this.eco.byId(id); if (!r || !b) return; const p = r.pos || r.group?.position; if (!p) return;
      this.fx?.('konfeti', new THREE.Vector3(p.x, 2.6, p.z), { genis: 2.6, tekrar: 1, fps: 14, cy: .5 });
      this.floaters.spawn(`⬆ Sv ${b.lv}`, new THREE.Vector3(p.x, 2.2, p.z), 'gain', { life: 1.8, rise: 70 });
      if (i % 3 === 0) this.sfx.play('pop');
    }, 400 + i * 160));
    setTimeout(() => this.fx?.('konfeti', new THREE.Vector3(KEEP.x, 4.5, KEEP.z), { genis: 7, tekrar: 2, fps: 12, cy: .5 }), 300);
    this.shake = Math.max(this.shake || 0, .25);
    this.eco.gunlukYaz?.('🏗', `${ad}: ${ids.length} bina birlikte yükseldi`);
  },
  // v112: uçan düşman (kuzgun, kartal, yarasa) gelecekse önceden söyle ve seçenek sun
  ucanUyari() {
    const L = (this._plan?.list || []).filter((q) => ENEMY[q.kind]?.fly); if (!L.length) return;
    const say = {}; for (const q of L) say[q.kind] = (say[q.kind] || 0) + 1;
    const e = this.eco, uzak = Object.keys(UNITS).reduce((a, k) => a + (UNITS[k].range > 2 ? e.army[k] || 0 : 0), 0);
    setTimeout(() => this.ui.modal({ title: '🦅 Uçan düşman geliyor!', ...ucanSahne(), html: ucanIcerik(say, e.army, e.done('kule').length),
      btn: uzak ? '🏹 Önce uçanları vur' : 'Tamam', onBtn: uzak ? () => { this.emir = 'ucan'; this.ui.toast('🏹 Emir verildi', 'Okçu ve topçular önce uçanları vuracak', 'img/u-okcu.jpg'); } : null,
      btn2: uzak ? 'Normal savun' : (e.done('okcu')[0] ? 'Okçu eğit' : 'Okçu Menzili kur'), onBtn2: uzak ? () => { this.emir = null; } : () => { const b = e.done('okcu')[0]; b ? this.ui.panel?.('bina', b.id) : this.ui.panel?.('insa', 'okcu'); } }), 2600);
  },
  updateKingdom(dt) {
    const eco = this.eco; if (!eco) return;
    const now = Date.now();
    this.fxGuncelle?.(dt);
    this._ecoT -= dt;
    if (this._ecoT <= 0) { this._ecoT = .25; eco.tick(now); eco.ordersTick(now); eco.contractTick(now); this.handleEvents(); this.syncKingdom(); }
    const K = this.king;
    for (const b of eco.w.bld) {
      const r = this.bm.get(b.id); if (!r) continue;
      const d = B[b.t];
      // işçi kediler
      const want = d.worker && b.lv >= 1 ? this.gorunenIsci(b) : 0;
      while (r.workers.length < want) {
        const kind = d.worker, rig = buildWorker(kind), spots = WSPOT[b.t] || [[1, 1]], sp = spots[r.workers.length % spots.length];
        const lp = V(sp[0], 0, sp[1]).applyAxisAngle(V(0, 1, 0), r.group.rotation.y);
        rig.root.position.set(r.pos.x + lp.x, b.t === 'balikci' ? .36 : 0, r.pos.z + lp.z);
        rig.root.rotation.y = Math.atan2(r.pos.x - rig.root.position.x, r.pos.z - rig.root.position.z) + (b.t === 'balikci' ? Math.PI : 0);
        rig.phase = rnd(0, 6); this.scene.add(rig.root); r.workers.push(rig);
        rig.root.scale.setScalar(.01); this.grow(rig.root, 0, .4);
      }
      while (r.workers.length > want) this.sil(r.workers.pop().root);
      const full = eco.stock(b) >= eco.bufCap(b) - .01 && eco.bufCap(b) > 0;
      for (const w of r.workers) this.workerAI(w, b, r, dt, !full);
      // ahırda inekler
      if (b.t === 'ahir') {
        const cows = b.lv >= 3 ? 2 : b.lv >= 1 ? 1 : 0; // v175: ahır başına en çok 2 inek
        if (this.meraYakin(r.pos)) { // otlak yakınsa inekler orada otlar, ara sıra ahıra girip çıkar
          while (r.cows.length > cows) this.sil(r.cows.pop());
          while (r.cows.length < cows) { const c = buildCow(), [x, z] = meraIc(.7); c.position.set(x, 0, z); c.rotation.y = rnd(-3, 3); c.userData.ph = rnd(0, 6); this.scene.add(c); r.cows.push(c); }
          if (r.id === this._inekI || !this._inekI || !this.bm.has(this._inekI)) { this._inekI = r.id; this._inek = [...this.bm.values()].flatMap((q) => (q.t === 'ahir' ? q.cows : [])); }
          for (const c of r.cows) this.inekAdim(c, r, dt);
        } else {
        // v136: mera, ahırın çevresinde diğer binalardan (tarlalardan) en uzak boş çayıra kurulur
        if (!r.mera || r.meraN !== this.bm.size) { r.meraN = this.bm.size; let en = null, enS = -1;
          for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = r.pos.x + Math.cos(a) * 3.4, z = r.pos.z + Math.sin(a) * 3.4; let sk = 9;
            for (const o of this.bm.values()) { if (o === r || !o.pos) continue; sk = Math.min(sk, Math.hypot(o.pos.x - x, o.pos.z - z) - 1.7 * (BUILD_SIZE[o.t] || 1)); }
            if (sk > enS + .05) { enS = sk; en = { x, z }; } }
          r.mera = en || { x: r.pos.x + 3, z: r.pos.z + 2.2 }; for (const c of r.cows) { c.userData.mera = r.mera; c.userData.t = 0; } }
        while (r.cows.length > cows) this.sil(r.cows.pop());
        while (r.cows.length < cows) { const c = buildCow(), i = r.cows.length, aa = i * 2.1; c.position.set(r.mera.x + Math.cos(aa) * 1.2, 0, r.mera.z + Math.sin(aa) * .9); c.rotation.y = rnd(-1, 1); c.userData.ph = rnd(0, 6); this.scene.add(c); r.cows.push(c); }
        // v100: inekler ahırın önündeki çayırda ayrı ayrı dolaşıp otlar
        for (const c of r.cows) { const u = c.userData, M0 = (u.mera ??= { x: r.pos.x + 3, z: r.pos.z + 2.2 });
          u.t = (u.t ?? rnd(0, 3)) - dt;
          if (u.t <= 0) { if (u.durum === 'yuru' || Math.random() < .35) { u.durum = 'otla'; u.t = rnd(4, 9); } else { u.durum = 'yuru'; const a = rnd(0, 6.28), rr = rnd(.3, 1.4); u.hx = M0.x + Math.cos(a) * rr; u.hz = M0.z + Math.sin(a) * rr * .8; u.t = 8; } }
          let yur = 0;
          if (u.durum === 'yuru') { const dx = u.hx - c.position.x, dz = u.hz - c.position.z, d = Math.hypot(dx, dz);
            if (d < .1) { u.durum = 'otla'; u.t = rnd(4, 9); } else { const hedefY = Math.atan2(dx, dz); let fark = hedefY - c.rotation.y; fark = Math.atan2(Math.sin(fark), Math.cos(fark)); c.rotation.y += fark * Math.min(1, dt * 2.5);
              if (Math.abs(fark) < .5) { const v = Math.min(.35, d) * dt; c.position.x += Math.sin(c.rotation.y) * v; c.position.z += Math.cos(c.rotation.y) * v; yur = 1; } } }
          const h = u.head; if (h) { const hx = u.durum === 'otla' ? .75 + Math.sin(this.time * 3 + u.ph) * .06 : Math.sin(this.time * .7 + u.ph) * .08; h.rotation.x += (hx - h.rotation.x) * Math.min(1, dt * 3); }
          if (u.tail) u.tail.rotation.z = Math.sin(this.time * 2.2 + u.ph) * .35;
          if (u.body) u.body.position.y = yur ? Math.abs(Math.sin(this.time * 6 + u.ph)) * .03 : 0;
          for (const o of this.bm.values()) { if (o === r || !o.pos) continue; const ox = c.position.x - o.pos.x, oz = c.position.z - o.pos.z, od = Math.hypot(ox, oz), rr = 1.7 * (BUILD_SIZE[o.t] || 1); if (od < rr && od > 1e-3) { c.position.x += ox / od * (rr - od); c.position.z += oz / od * (rr - od); if (u.durum === 'yuru') { u.hx = M0.x; u.hz = M0.z; } } }
          for (const o of r.cows) { if (o === c) continue; const ox = c.position.x - o.position.x, oz = c.position.z - o.position.z, od = Math.hypot(ox, oz); if (od < 1.05 && od > 1e-3) { c.position.x += ox / od * (1.05 - od) * .5; c.position.z += oz / od * (1.05 - od) * .5; } } }
        }
      }
      // tarla ürünleri
      if (b.t === 'tarla' && b.lv >= 1) {
        const k = b.crop?.k;
        if (r.cropKind !== k + b.lv) { if (r.crop) r.group.remove(r.crop); r.crop = k ? cropField(k, b.lv) : null; if (r.crop) r.group.add(r.crop); r.cropKind = k + b.lv; }
        if (r.crop) { r._ct = (r._ct || 0) - dt; if (r._ct <= 0) { r._ct = this.hafif ? .25 : .05; cropAnim(r.crop, eco.cropProgress(b, now), this.time); } }
      }
      // at arabası
      if (b.t === 'pazar' && b.lv >= 1) {
        if (!r.cart) { r.cart = buildCart(); this.scene.add(r.cart); }
        this.animCart(r, b, now, dt);
      }
      // bacadan duman
      if (b.t === 'kedievi' && b.lv >= 1 && !b.until && Math.random() < dt * 2.2) this.parts.emit(V(r.pos.x + .5, 2.2 + b.lv * .15, r.pos.z - .2), { count: 1, color: 0xeeeeee, speed: .25, life: 2.4, size: .32, grow: 2.2, gravity: -.7, drag: 1.2, up: .5, jitter: .1 });
      if (b.t === 'ahir' && r.cows.length && Math.random() < dt * .05 && this.nearCam(r.pos, 12)) this.sfx.play('moo', 3);
      // iskele (inşaat sürerken sallanma ve toz)
      if (r.scaf && b.until) { r.scaf.rotation.y = Math.sin(this.time * 9) * .01; if (Math.random() < dt * 2) this.dust(V(r.pos.x + rnd(-1, 1), .3, r.pos.z + rnd(-1, 1)), 2, .4); }
      // kral yakınsa stoğu kendiliğinden toplar
      const near = Math.hypot(K.pos.x - r.pos.x, K.pos.z - r.pos.z) < (BUILD_SIZE[b.t] || 1) + 1.4;
      if (near && b.lv >= 1 && eco.stock(b) >= 1) { r.autoT = (r.autoT ?? 0) - dt; if (r.autoT <= 0) { r.autoT = .35; eco.collectAny(b); this.handleEvents(); } }
      if (near && b.t === 'tarla' && !(b.w > 0) && eco.cropReady(b, now)) { eco.harvest(b, now); this.handleEvents(); }
    }
    // kale binası tepe bayrağı
    if (this.keep) this.keep.rotation.y = Math.PI / 4 + Math.sin(this.time * .6) * .01;
    this.kaleInsaat(dt); this.akvEvTick(dt); this.kaleYanginTick(dt); this.cevreTick(); this.meydanTick(); this.yolcuTick(dt); this.garTickCiz(dt); this.turistCizTick(dt); this.tatilTick(dt); this.gucTick(dt); this.ejKoyTick(dt); this.mahalleTick(dt); this.limanTick(dt); this.b3Tick(dt); this.ahaliTick(dt);
    if ((eco.w.castleUp && !eco.w.castleUp.bitti || eco.w.kaleH?.on) && Math.random() < dt * 1.5) this.dust(V(KEEP.x + rnd(-1.5, 1.5), rnd(.3, 2.5), KEEP.z + rnd(-1.5, 1.5)), 2, .5);
    this.updateHelpers(dt);
    this.updateBadges(true);
    this.updatePlace(dt);
  },
  // v143: tarlada tek çiftçi görünür (iş gücü aynı); diğer binalarda en çok 3 kedi
  gorunenIsci(b) { const n = b.w || 0; return n <= 0 ? 0 : b.t === 'tarla' ? 1 : Math.min(n, 3); },
  animWorker(w, dt, busy, t) {
    w.phase += dt * (busy ? 1 : .2);
    const a = w.arms[0], ph = w.phase * 5;
    if (busy && t !== 'balikci') {
      const s = Math.sin(ph); a.rotation.x = -1.2 - s * 1.0; w.body.rotation.x = Math.max(0, s) * .15;
      if (t !== 'tarla' && Math.sin(ph - .2) < -.97 && Math.random() < .5 && this.nearCam(w.root.position, 9)) this.sfx.play('chop', .3);
      if (t !== 'tarla' && Math.sin(ph - .2) < -.97 && Math.random() < .5) this.parts.emit(V(w.root.position.x + Math.sin(w.root.rotation.y) * .5, .3, w.root.position.z + Math.cos(w.root.rotation.y) * .5), { count: 2, color: t === 'oduncu' ? 0xd6a35f : ({ tasocagi: 0xb0b2b8, demir: 0x8a93a6, kmaden: 0x8fe0ff }[t] || 0xffffff), speed: 2, life: .4, size: .1, gravity: 8, up: 1 });
    } else if (t === 'balikci') { a.rotation.x = -1.0 + Math.sin(w.phase * 2) * .1; }
    else { a.rotation.x = damp(a.rotation.x, -.3, 6, dt); w.body.rotation.x = 0; }
    w.tail.rotation.y = Math.sin(this.time * 2.5 + w.phase) * .35;
    w.body.position.y = Math.abs(Math.sin(this.time * 2 + w.phase)) * .015;
  },
  animCart(r, b, now, dt) {
    const c = r.cart, road = this.world.roadPts, U = c.userData;
    let x, z, yaw, moving = false;
    if (b.cart) {
      const k = clamp((now - b.cart.at) / (b.cart.until - b.cart.at), 0, 1), out = k < .5, u = out ? k * 2 : 2 - k * 2;
      const f = u * (road.length - 1), i = Math.min(road.length - 2, Math.floor(f)), q = f - i;
      const [ax, az] = road[i], [bx, bz] = road[i + 1];
      x = ax + (bx - ax) * q; z = az + (bz - az) * q + 1.2; yaw = Math.atan2(bx - ax, bz - az) + (out ? 0 : Math.PI);
      moving = u > .02 && u < .98; U.load.visible = out;
      c.visible = u < .985;
    } else { x = r.pos.x + 2.3; z = r.pos.z + .8; yaw = Math.PI * .5; U.load.visible = this.eco.cartLoad()?.value > 0; c.visible = true; }
    c.position.x = damp(c.position.x || x, x, 6, dt); c.position.z = damp(c.position.z || z, z, 6, dt);
    c.rotation.y = yaw;
    const t = this.time * (moving ? 9 : 0);
    U.legs.forEach((l, i) => { l.rotation.x = moving ? Math.sin(t + (i % 2) * Math.PI) * .5 : 0; });
    U.wheels.forEach((w) => { w.rotation.x += moving ? dt * 4 : 0; });
    U.horse.position.y = moving ? Math.abs(Math.sin(t)) * .04 : 0;
  },

  nearCam(p, d) { return Math.hypot(p.x - this.camTarget.x, p.z - this.camTarget.z) < d * (this.zoom || 1); },
  // toplanan ürünlerin ikonları uçarak üstteki sayaca girer
  // v161: resimler yeniden kullanılır, aynı anda en çok 12 ürün uçar, hareket ekran kartında yürür (birçok bina birden toplanınca donmasın)
  flyIcons(k, wp, n) {
    const id = k === 'konserve' ? 'konserve' : (k === 'odun' || k === 'tas' ? 'r-' + k : 'a-depo'), tgt = document.getElementById(id);
    if (!tgt || !RES[k]) return;
    const U = this._uc ??= { n: 0, bos: {}, yer: {} }, simdi = performance.now();
    let Y = U.yer[id];
    if (!Y || simdi - Y.t > 1500) { const tr = tgt.getBoundingClientRect(); Y = U.yer[id] = { t: simdi, x: tr.left + tr.width / 2, y: tr.top + tr.height / 2, c: tgt.closest('.counter, .act-btn, .tab'), b: Y?.b || 0 }; }
    const s = this.project(wp), cnt = Math.min(5, Math.max(1, Math.ceil(n / 3)), Math.max(U.n < 14 ? 1 : 0, 12 - U.n));
    for (let i = 0; i < cnt; i++) {
      const havuz = U.bos[k] ??= [], x = s.x + (Math.random() - .5) * 50, y = s.y + (Math.random() - .5) * 30;
      let el = havuz.pop();
      if (!el) { el = document.createElement('img'); el.src = RES[k].img; el.className = 'ucan'; }
      this.layer.appendChild(el); U.n++;
      const a = el.animate([{ transform: `translate3d(${x}px,${y}px,0) scale(.6)`, easing: 'cubic-bezier(.5,-0.3,.7,1)' }, { transform: `translate3d(${Y.x}px,${Y.y}px,0) scale(.9)` }], { duration: 550, delay: 30 + i * 75, fill: 'both' });
      a.onfinish = () => {
        a.cancel(); el.remove(); U.n--; if (havuz.length < 6) havuz.push(el);
        const t = performance.now(); if (t < Y.b) return; // art arda gelenler tek zıplama sayılır
        Y.b = t + 340; this.sfx.play('coin', .06);
        if (Y.c) { Y.c.classList.add('bump'); setTimeout(() => Y.c.classList.remove('bump'), 310); }
      };
    }
  },

  // ======================================================== olaylar
  handleEvents() {
    const ev = this.eco.events; if (!ev.length) return; this._balonT = -9; // baloncuklar hemen yenilensin
    for (const e of ev) {
      const r = e.b && this.bm.get(e.b.id), p = r ? V(r.pos.x, 2.2, r.pos.z) : V(this.king.pos.x, 2.4, this.king.pos.z);
      this.fxOlay?.(e, p);
      if (e.type === 'done' && e.proje) { this.syncKingdom(); continue; }
      if (e.type === 'done') { this.syncKingdom(); this.floaters.spawn(`${B[e.b.t].ad} hazır!`, p, 'gain', { life: 1.6, rise: 50 }); this.sfx.play('win'); this.insaatToast('bitti', `${B[e.b.t].ad} ${e.b.lv > 1 ? e.b.lv + '. seviye oldu' : 'kuruldu'}`, B[e.b.t].img, () => { const q = this.slotPos(e.b); this.focus(q.x, q.z); this.ui.panel?.('bina', e.b.id); }); this.ui.onBuilt?.(e.b); }
      else if (e.type === 'collect') { this.floaters.spawn(`+${e.n} ${RES[e.k].ad.toLowerCase()}`, p, 'gain', { life: 1 }); this.sfx.play('collect'); this.flyIcons(e.k, p, e.n); }
      else if (e.type === 'full') { if (this.time - this._fullMsgT > 3) { this._fullMsgT = this.time; this.floaters.spawn('Depo dolu! Depoyu yükselt', V(this.king.pos.x, 2.4, this.king.pos.z), 'gain', { life: 1.6 }); this.sfx.play('full'); } }
      else if (e.type === 'level') { { const i = KILIC.findIndex((q) => q[0] === e.lvl); if (i > 0) { this.kostumUygula?.(); this.eco.gunlukYaz('⚔', `Yeni kılıç: ${KILIC[i][1]}`); this.ui.modal({ title: `Yeni kılıç: ${KILIC[i][1]}!`, img: `img/y/kl-${i}.webp`, text: `Kral Tekir ${e.lvl}. seviyenin kılıcını kuşandı. Saldırısı artık %${i * 3} daha güçlü.`, btn: 'Harika!' }); } } this.eco.gunlukYaz('👑', `Krallık ${e.lvl}. seviyeye ulaştı`); if (this.eco.eyHazir() && (e.lvl - 250) % 25 === 0) this.ui.toast('👑 Efsane Yolu ödülü!', `${e.lvl}. seviye ödülün hazır`, `img/y/arma-${this.eco.eyArma() || 1}.webp`, () => this.ui.panel?.('efsaneyolu')); this.ui.banner(`Seviye ${e.lvl}!`, `+${e.bonus.toLocaleString('tr-TR')} konserve${e.ek?.h60 ? ', 1 saat hızlandırma' : ''}${e.ek?.anahtar ? ', 1 anahtar' : ''}`, 'img/seviye.png'); this.sfx.play('levelup'); this.flyIcons('konserve', V(this.king.pos.x, 1.5, this.king.pos.z), e.bonus); this.sparks.emit(V(this.king.pos.x, 1.6, this.king.pos.z), { count: 30, color: 0xffe27a, speed: 6, life: 1, size: .25, gravity: 3, up: 2 }); }
      else if (e.type === 'age') this.onAge(e.castle);
      else if (e.type === 'insaatBitti') { this.sfx.play('win'); const ad = e.kale ? castleName(e.kale) : e.proje ? `${e.n} binalık proje` : B[e.b.t].ad; this.insaatToast('bekler', ad, e.kale ? castleImg(e.kale) : e.b ? B[e.b.t].img : 'img/i-insa.png', () => this.ui.panel?.('proje')); }
      else if (e.type === 'acildi') { this.sfx.play('levelup'); const L = e.L; this.ui.toast(`🔓 ${L.length > 1 ? `${L.length} yeni ürün açıldı` : `${RES[L[0]].ad} açıldı`}!`, L.slice(0, 4).map((k) => RES[k].ad).join(', ') + ' artık üretilebilir', RES[L[0]].img, () => this.ui.panel?.('koy')); this.eco.gunlukYaz('🔓', `Yeni ürün: ${L.map((k) => RES[k].ad).join(', ')}`); }
      else if (e.type === 'ageStart') { this.sfx.play('build'); this.ui.banner('Kale yükseliyor!', 'İşçiler çalışıyor…', 'img/i-kale.png'); }
      else if (e.type === 'cartGo') { this.sfx.play('cart'); }
      else if (e.type === 'akv') { const n = BALIK_TUR[e.f.t].ad; this.ui.toast(e.k === 'hasta' ? `${n} hastalandı` : `${e.n} yavru ${n} doğdu`, e.k === 'hasta' ? 'Akvaryuma gir, ilaç ver' : e.nadir ? 'Aralarında nadir renk var!' : 'Akvaryuma bak', `img/akv/${e.f.t}.webp`, () => this.ui.panel?.('akvaryum')); }
      else if (e.type === 'kalfa') { this.ui.toast('Kalfa listesini bitirdi', `${B[e.b.t].ad}: yeni ürün yaz ya da baştan başlat`, kalfaKilik(e.b.t)[0], () => this.ui.panel?.('bina', e.b.id)); }
      else if (e.type === 'hamalBitti') { this.ui.toast('🎒 Hamal Kedi işini bitirdi', `${e.n} ürün taşıdı · askerler döndü. Menü › Hamal Kedi`, 'img/i-hamal.png', () => this.ui.panel?.('hamal')); }
      else if (e.type === 'cartBack') { this.floaters.spawn(`+${e.value} konserve`, p, 'gain', { life: 1.6, rise: 60 }); this.sfx.play('cart'); this.flyIcons('konserve', p, e.value); this.ui.toast('At arabası döndü', `+${e.value} konserve getirdi`, 'img/konserve.png'); }
      else if (e.type === 'crafted') { /* sessiz */ }
      else if (e.type === 'musteri') {
        if (e.uzgun) { this.floaters.spawn('😿 aradığı yoktu', p, '', { life: 1.2 }); continue; }
        this.floaters.spawn(`🛍 +${e.para}`, p, 'gain', { life: 1.2, rise: 40 }); this.sfx.play('coin');
        if (e.bahsis || e.id === 'mirmir' || e.id === 'kontes') this.ui.toast(e.id === 'kontes' ? '👑 Kontes Pamukpati çarşıda!' : e.id === 'mirmir' ? '🎩 Mırmır Bey çarşıda!' : 'Bahşiş!', `${e.adet} ${RES[e.k].ad.toLowerCase()} aldı · +${e.para} konserve${e.bahsis ? ' · ' + e.bahsis : ''}`, `img/m-${e.id}.jpg`, () => { const b = this.eco.done('pazar')[0]; if (b) this.ui.panel?.('bina', b.id); });
      }
      else if (e.type === 'yakala') { this.ui.toast(`⬆ ${B[e.b.t].ad} ${e.lv}. seviyeden başladı`, 'Yeni binalar diğerlerinden geride kalmaz', B[e.b.t].img); }
      else if (e.type === 'proje') { if (e.bitti) this.projeKutla(e); }
      else if (e.type === 'takviye') { this.floaters.spawn(`🔁 Takviye +${e.n} ${UNITS[e.k].ad}`, p, '', { life: 1.6 }); }
      else if (e.type === 'trained') { this.floaters.spawn(`+${e.n} ${UNITS[e.k].ad}`, p, 'gain', { life: 1.4 }); this.sfx.play('happy'); this.ui.toast('Eğitim bitti', `+${e.n} ${UNITS[e.k].ad} orduya katıldı`, UNITS[e.k].img); }
      else if (e.type === 'tech') { this.ui.toast('Araştırma tamam!', `${RESEARCH[e.id].ad} ${e.lv}. seviye · dokun, Akademi'yi aç`, RESEARCH[e.id].img || 'img/m3/akademi.webp', () => { const a = this.eco.done('akademi')[0]; if (a) this.ui.panel?.('bina', a.id); }); this.sfx.play('levelup'); this.hpMax = this.gateHpMax(); }
      else if (e.type === 'seri') this.ui.toast('🔁 Seri sefer', e.neden, 'img/i-ordu.png', () => this.ui.panel?.('sefer'));
      else if (e.type === 'march') {
        // v148: savaş kendiliğinden açılmaz ve sonucu söylenmez: solda "Savaşa gir" düğmesi bekler
        const r = e.rep; for (const q of this.eco.w.reports) q.yeni = q === r ? 1 : 0;
        this.sfx.play('wave'); this.ui.toast('⚔ Ordun kampa vardı!', 'Savaşa gir, sonucu gör', CAMPS[r.id].img, () => this.seferIzle(r)); this.savasGirCiz();
      }
      else if (e.type === 'hunt') {
        const r = e.rep, H = HUNT[r.id]; this.sfx.play('wave');
        this.ui.toast(`🏹 Avcılar ${H.ad} ile karşılaştı!`, 'Savaşa gir, sonucu gör', H.img, () => this.avIzle(r)); this.savasGirCiz();
      }
      else if (e.type === 'brewed') { this.sfx.play('levelup'); this.ui.toast('İksir hazır!', `${POTIONS[e.id].ad} çantanda · İksirhane'den iç`, POTIONS[e.id].img, () => { const b = this.eco.done('iksir')[0]; if (b) this.ui.panel?.('bina', b.id); }); }
      else if (e.type === 'shipBack') { this.sfx.play('win'); const txt = Object.entries(e.got).filter(([, v]) => v).map(([k, v]) => k.startsWith('p:') ? `${v} parça` : `${v} ${(ITEMS[k] || RES[k]).ad.toLowerCase()}`).join(', '); this.ui.toast(`Gemi döndü: ${ISLANDS[e.id].ad}`, txt, ISLANDS[e.id].img); }
      else if (e.type === 'huntBack') this.ui.toast('Av ordusu döndü', 'Askerler kalede, yeni ava hazır', 'img/i-av.png');
      else if (e.type === 'caravan') { this.sfx.play('coin'); this.ui.toast('Gezgin tüccar geldi!', 'Pazar\'da 10 dakika kalacak · dokun, takaslara bak', 'img/tuccar.jpg', () => this.ui.panel?.('tuccar')); this.ui.caravan?.(true); }
      else if (e.type === 'capture') { this.sfx.play('levelup'); this.eco.gunlukYaz('🔒', `${ENEMY[e.kind]?.ad} yakalandı, zindana atıldı`); }
      else if (e.type === 'ilk') { const I = ILK[e.k], d = I?.[0] || RES[e.k]?.use; if (d) this.ui.toast(`✨ Yeni: ${ilkAd(e.k)}!`, d, ilkImg(e.k), I?.[1] ? () => this.ui.panel?.(I[1]) : () => this.ui.panel?.('kilavuz', 'kaynak')); }
      else if (e.type === 'esitlendi_eski') { this.syncKingdom(true); setTimeout(() => this.ui.modal({ title: '🎁 Krallığa hediye!', img: 'img/i-buyuk-sandik.png', text: `Yeni binalar geldiği için bir seferlik hediye: ${e.n} binan kalenin istediği seviyeye (sv. ${e.h}) çıkarıldı. Yeni binaları kurunca onlar da doğrudan bu seviyede açılacak.`, btn: 'Harika!' }), 2500); }
      else if (e.type === 'yeniSeviye') { this.syncKingdom(true); this.ui.toast(`${B[e.b.t].ad} hazır`, `Doğrudan ${e.m}. seviyede açıldı 🎁`, B[e.b.t].img); }
      else if (e.type === 'hazineKuruldu') { this.ui.modal({ title: '💰 Kraliyet Hazinesi kuruldu!', img: 'img/i-hazine.png', text: `Konserve artık kasaya sığdığı kadar birikiyor (kasan: ${kisa(this.eco.konserveCap())}). Fazlası olan ${kisa(e.n)} konserve kaybolmadı: Kraliyet Hazinesi'ne aktarıldı ve hazinen ${e.lv}. seviyeye çıktı. Bu kalıcı olarak üretimini ve ordunu %${(e.lv * .5).toFixed(1)} güçlendiriyor. Kasa, kalen ve Banka büyüdükçe genişler.`, btn: 'Harika!' }); this.eco.gunlukYaz('💰', `Kraliyet Hazinesi kuruldu: ${e.lv}. seviye`); }
      else if (e.type === 'eser') { const E = ESER[e.id]; this.eserCiz(); this.sfx.play('win'); this.eco.gunlukYaz('🏛', `${E.ad} ${e.lv}. aşamaya ulaştı`); this.ui.modal({ title: `${E.ikon} ${E.ad}: ${e.lv}. aşama!`, img: `img/m3/eser-${e.id}.webp`, text: `${E.etki(e.lv)}.`, btn: 'Harika!', btn2: 'Haritada gör', onBtn2: () => { this.ui.panelKapat?.(); this.focus(...ESER_YERI.ambar); } }); this.ui.save?.(); }
      else if (e.type === 'hazineSeviye') { this.ui.toast(`💰 Hazine ${e.lv}. seviye!`, `Kasaya sığmayan konserve hazineye aktı · kalıcı +%${(e.lv * .5).toFixed(1)} güç`, 'img/i-hazine.png', () => this.ui.panel?.('hazine')); this.eco.gunlukYaz('💰', `Kraliyet Hazinesi ${e.lv}. seviyeye çıktı`); }
      else if (e.type === 'maas') this.ui.toast('😿 Bir asker ayrıldı', 'Ordu sınırın üstünde ve maaş ödenemedi. Kışlayı yükselt ya da konserve biriktir', UNITS[e.k]?.img);
      else if (e.type === 'kahGel') { const H = HEROES[e.id]; this.sfx.play('win'); this.ui.modal({ title: `🌟 ${H.ad} geldi!`, img: H.img, text: `${H.desc} 10 parçası hediye: hemen krallığına katabilirsin.`, btn2: 'Tanış', onBtn2: () => this.ui.panel('karakter', e.id), btn: 'Sonra' }); }
      else if (e.type === 'bedava') this.floaters.spawn('Malzeme gitmedi!', p, 'gain', { life: 1.4 });
      else if (e.type === 'fetihAkin') { this.sfx.play('wave'); this.ui.toast(`⚠️ ${BOLGE[e.i].ad} saldırıya uğrayacak`, '2 saat sonra. Muhafız eklemek için dokun', 'img/i-harita.png', () => this.ui.panel('fetih', '')); }
      else if (e.type === 'fetih') this.fetihHaber(e);
      else if (e.type === 'ustalik') { this.ui.toast(`⭐ ${RES[e.k]?.ad} ustalığı: ${['Acemi', 'Çırak', 'Kalfa', 'Usta', 'Üstat', 'Efsane'][e.s]}!`, `${RES[e.k]?.ad} artık %${e.s * 5} hızlı ve daha kaliteli çıkıyor`, RES[e.k]?.img, () => this.ui.panel?.('ustalik')); this.eco.gunlukYaz('⭐', `${RES[e.k]?.ad} ustalığında ${['Acemi', 'Çırak', 'Kalfa', 'Usta', 'Üstat', 'Efsane'][e.s]} oldun`); }
      else if (e.type === 'kaleOnarildi') { this.refreshGate(); this.sfx.play('levelup'); this.ui.toast('🏰 Kale onarıldı', 'Kapı yine tam gücünde', 'img/kale-saray.jpg'); this.ui.save?.(); }
      else if (e.type.startsWith('trs')) this.trsHaber(e);
      else if (e.type === 'run') this.runHaber(e); else if (e.type === 'ejder') this.ejderHaber(e);
      else if (e.type === 'trenGeldi' || e.type === 'trenGitti') this.garHaber(e);
      else if (e.type === 'kervan') { this.kervanGeldi(e); this.eco.gunlukYaz('🐫', e.haydut ? `Kervan haydutlara yakalandı, ${kisa(e.kaz)} konserveyle döndü` : `Kervan ${kisa(e.kaz)} konserveyle döndü`); }
      else if (e.type === 'unvan') { this.eco.gunlukYaz('📜', `Yeni unvan: ${e.ad}`); this.sfx.play('levelup'); this.ui.modal({ title: `📜 Yeni unvan: ${e.ad}!`, vid: 'unvan', tek: true, text: `Halkın sana artık "${e.ad}" diyor. Üretim ve ordu gücün kalıcı olarak %${e.i} arttı. Hediye: ${Object.entries(e.got).filter(([, v]) => v).map(([k, v]) => `${v} ${(ITEMS[k] || RES[k])?.ad?.toLowerCase() || k}`).join(', ')}.`, btn: 'Yaşasın!' }); }
      else if (e.type === 'yavru') this.ui.toast(`🐱 Yavru doğdu: ${e.ad}!`, 'Kedi evinin önünde oynuyor · 12 saatte büyür', 'img/i-yavru.png', () => this.ui.panel?.('koy'));
      else if (e.type === 'yavruBuyudu') this.eco.gunlukYaz('🐱', `${e.ad} büyüdü, ${e.asker ? 'asker' : 'işçi'} oldu`), this.ui.toast(`${e.ad} büyüdü!`, e.asker ? 'Kılıçlı Kedi olarak orduna katıldı ⚔' : 'Krallığına kalıcı +1 işçi oldu 🔨', 'img/i-yavru.png');
      else if (e.type === 'kalite') { if (this.time - (this._kalT ?? -99) > 25) { this._kalT = this.time; this.ui.toast(`⭐ Kaliteli ${RES[e.k]?.ad?.toLowerCase()}!`, 'Usta eller: +1 bedava ürün', RES[e.k]?.img); } }
      else if (e.type === 'usta') this.ui.toast(`⭐ ${B[e.b.t].ad} ustalaştı!`, 'Bu binada üretim kalıcı %20 hızlı', B[e.b.t].img);
      else if (e.type === 'tgemi') this.ui.toast('⛵ Tüccar gemisi limanda!', '3 saat boyunca nadir mallar satıyor · dokun', 'img/i-gemi-tuccar.png', () => this.ui.panel?.('tgemi'));
      else if (e.type === 'harita') this.ui.toast(`🗺 Hazine haritası parçası (${e.n}/4)`, e.n >= 4 ? 'Harita tamam!' : '4 parça toplayınca hazine yeri belli olur', 'img/i-harita.png', () => this.ui.panel?.('harita'));
      else if (e.type === 'haritaTamam') this.eco.gunlukYaz('🗺', 'Hazine haritası tamamlandı'), this.ui.toast('🗺 Harita tamamlandı!', 'Haritadaki kırmızı X\'e git, üstünde durup kaz', 'img/i-harita.png', () => { this.focus?.(e.x, e.z); });
      else if (e.type === 'region') {
        const R = REGIONS[e.id]; this.world.setRegionOpen(e.id, true); this.sfx.play('levelup'); this.shake = .4;
        this.focus((R.box[0] + R.box[2]) / 2, (R.box[1] + R.box[3]) / 2); this.setZoom(1.8);
        setTimeout(() => this.ui.modal({ title: `${R.ad} açıldı!`, img: R.img, text: R.desc, btn: 'Keşfet!', pause: true }), 1600);
      }
    }
    ev.length = 0; this.hud(true);
  },
  onAge(lv) {
    this.setCastle(lv, false);
    this.sfx.play('build'); this.shake = .5;
    for (const s of this.eco.raidPlan().sides) this.activateSide(s, true);
    this.hpMax = this.gateHpMax(); this.hp = this.hpMax;
    setTimeout(() => { this.sfx.play('win'); this.ui.modal({ title: `${castleName(lv)}!`, vid: 'zafer', text: `Kale büyüdü! İçeride yeni alanlar açıldı, daha çok kule ve yeni binalar kurabilirsin. Kale canı ${this.hpMax}.`, btn: 'Harika!', pause: true }); }, 2200);
    this.ui.save?.();
  },

  // ======================================================== binaların üstündeki baloncuklar
  // hizli: içerik saniyede 5 kez yenilenir, aradaki karelerde baloncuklar yalnızca kamerayı izler
  updateBadges(hizli) {
    const eco = this.eco, now = Date.now();
    this.regionBadges ??= {}; this.oyunEviBalon(); this.akvEvBalon(); this.garBalonCiz(); this.turistBalon(); this.tatilBalon(); this.eserBalon(); this.kaleBalon(); this.savasGirCiz(); this.kervanDugme();
    for (const [id, R] of Object.entries(REGIONS)) {
      let el = this.regionBadges[id];
      if (eco.regionOpen(id)) { if (el) { el.remove(); delete this.regionBadges[id]; } continue; }
      if (!el) { el = this.regionBadges[id] = document.createElement('div'); el.className = 'bb bolge'; el.innerHTML = `${sim('<b>🔒 ' + R.ad + '</b>')}${R.castle > this.eco.w.castle ? `<small>${castleName(R.castle)} gerekli</small>` : ''}`; el.onpointerdown = (e) => { e.stopPropagation(); this.ui.panel?.('bolge', id); }; this.layer.appendChild(el); }
      const s = this.project(V(R.sign[0], 2.4, R.sign[1])), vis = s.vis && s.x > -60 && s.x < this.W + 60 && s.y > -40 && s.y < this.H + 40;
      el.style.display = vis ? '' : 'none'; if (vis) el.style.transform = `translate3d(${s.x}px,${s.y}px,0)`;
    }
    // görev hedef oku: binanın üstünde zıplayan ok
    {
      const H = this._hedef, r = H && this.time < H.until && this.bm.get(H.id);
      let el = this._hedefEl;
      if (!el) { el = this._hedefEl = document.createElement('div'); el.className = 'hedef-ok'; el.innerHTML = '<span>▼</span>'; this.layer.appendChild(el); }
      if (r) { const s = this.project(V(r.pos.x, 3.4, r.pos.z)); el.style.display = s.vis ? '' : 'none'; if (s.vis) el.style.transform = `translate3d(${s.x}px,${s.y}px,0)`; }
      else if (el.style.display !== 'none') { el.style.display = 'none'; if (H) this._hedef = null; }
    }
    if (hizli && this._balon && this.time - this._balonT < .2 && this.time >= this._balonT) {
      for (const q of this._balon) { const s = this.project(q.p); q.el.style.transform = `translate3d(${s.x + q.dx}px,${s.y + q.dy}px,0)`; }
      return;
    }
    this._balonT = this.time; solDizi();
    const balon = [];
    for (const b of eco.w.bld) {
      const r = this.bm.get(b.id); if (!r) continue;
      let html = null, cls = '';
      if (b.bitti) { html = `<b>${b.lv ? '⬆ Seviyeyi al' : '✅ Tamamla'}</b>`; cls = 'hazir'; }
      else if (b.lv >= 1) {
        const st = eco.stock(b), d = B[b.t];
        if (b.t === 'revir' && eco.revirCap && eco.armyCount(eco.wounded) >= eco.revirCap) { html = '<b>🩹 Revir dolu</b>'; cls = 'uyari depodolu'; }
        else if (d.farm && !(b.w > 0) && eco.cropReady(b, now)) { const full = eco.res[b.crop.k] >= eco.capOf(b.crop.k); html = `<img src="${RES[b.crop.k].img}"><b>${full ? 'Dolu' : 'Hasat'}</b>`; cls = full ? 'uyari depodolu' : 'hazir'; }
        else if (st >= 1) {
          const k = b.bag ? Object.keys(b.bag).find((q) => b.bag[q] >= 1) : d.prod?.res;
          if (eco.res[k] >= eco.capOf(k)) { html = `<img src="${RES[k].img}"><b>Dolu</b>`; cls = 'uyari depodolu'; }
          // v101: hammadde binalarında baloncuk sadece ambar dolunca; v103: işleme binalarında (süthane, fırın…) 1 ürün bile hazırsa
          else if (d.craft || st >= eco.bufCap(b)) { html = `<img src="${RES[k].img}"><b>${st}</b>`; cls = st >= eco.bufCap(b) ? 'hazir dolu' : 'hazir'; }
        }
        else if ((html = eco.binaIsi(b, now))) cls = 'hazir';
        else if (d.craft && !(b.q && b.q.length) && b.w > 0) { const is = eco.kalfaOf(b.id) && eco.kalfaIs(b, eco.kalfaOf(b.id)); html = is?.eksik ? `<img src="${RES[is.eksik[0]].img}"><b>Bekliyor</b>` : '<b>💤</b><span>Üretim yok</span>'; cls = 'bosta'; } else if (d.worker && !(b.w > 0)) { html = '<img src="img/i-isci.png"><b>İşçi yok</b>'; cls = 'uyari'; }
        else if (d.market && b.cart) { html = `<img src="img/r-saat.png"><span>${fmtTime((b.cart.until - now) / 1000)}</span>`; }
        else if (d.market && eco.cartLoad()?.value) { html = '<b>🐴 Gönder</b>'; cls = 'hazir'; }
      }
      if (!html) { if (r.badge) r.badge.style.display = 'none'; continue; }
      if (!r.badge) { r.badge = document.createElement('div'); r.badge.className = 'bb'; this.layer.appendChild(r.badge); r.badge.onpointerdown = (e) => { e.stopPropagation(); this.tapBuilding(b.id, true); }; }
      if (r._html !== html) { r.badge.innerHTML = sim(html); if (r._html?.length !== html.length) r._en = 0; r._html = html; }
      if (r._cls !== cls) { r._cls = cls; r.badge.className = 'bb ' + cls; }
      const p = V(r.pos.x, b.t === 'tarla' ? 1.2 : 2.6 + (b.t === 'depo' ? .4 : 0), r.pos.z), s = this.project(p);
      const vis = s.vis && s.x > -70 && s.x < this.W + 70 && s.y > -50 && s.y < this.H + 70;
      if (!vis) { r.badge.style.display = 'none'; continue; }
      balon.push({ r, el: r.badge, p, s, uyari: cls.includes('uyari'), d: Math.hypot(s.x - this.W / 2, s.y - this.H / 2) });
    }
    // ekran kalabalık olmasın: en çok 4 uyarı balonu ve toplam 9 balon (merkeze en yakınlar)
    balon.sort((a, b) => a.d - b.d); let nU = 0, nT = 0; this._balon = [];
    for (const q of balon) { const goster = nT < 9 && (!q.uyari || nU < 4); if (goster) { this._balon.push(q); nT++; if (q.uyari) nU++; q.el.style.display = ''; } else q.el.style.display = 'none'; }
    for (const q of this._balon) q.en = q.r._en ||= q.el.offsetWidth || 70;
    balonDizi(this._balon, this.W);
    for (const q of this._balon) q.el.style.transform = `translate3d(${q.s.x + q.dx}px,${q.s.y + q.dy}px,0)`;
  },
  // dokunma: baloncuk → hızlı işlem; bina → panel
  // depo dolu bir mal için: Pazar varsa aç, yoksa Depo
  openSell(k) {
    const eco = this.eco, p = eco.done('pazar')[0];
    if (p) { this.ui.panel?.('bina', p.id); this.ui.toast(`${RES[k].ad} deposu dolu`, 'Fazlasını sat ya da at arabasıyla gönder; Depo\'yu yükseltirsen sınır artar', RES[k].img); }
    else { const d = eco.done('depo')[0]; if (d) this.ui.panel?.('bina', d.id); this.ui.toast(`${RES[k].ad} deposu dolu`, 'Pazar kurup fazlasını satabilir ya da Depo\'yu yükseltebilirsin', RES[k].img); }
  },
  tapBuilding(id, quick) {
    const eco = this.eco, b = eco.byId(id), now = Date.now(); if (!b) return;
    this.sfx.unlock();
    if (quick && b.bitti) { if (b.proje ? eco.onaylaProje(b.proje, now) : eco.onaylaBina(b, now)) { this.handleEvents(); this.hud(true); this.ui.save?.(); } return; }
    if (quick && b.lv >= 1) {
      if (B[b.t].farm && !(b.w > 0) && eco.cropReady(b, now)) { if (eco.res[b.crop.k] >= eco.capOf(b.crop.k)) { this.openSell(b.crop.k); return; } eco.harvest(b, now); this.handleEvents(); return; }
      if (eco.stock(b) >= 1) {
        const k = b.bag ? Object.keys(b.bag).find((q) => b.bag[q] >= 1) : B[b.t].prod?.res;
        if (k && eco.res[k] >= eco.capOf(k)) { this.openSell(k); return; } // depo dolu: toplamak işe yaramaz, satmaya yönlendir
        eco.collectAny(b); this.handleEvents(); return;
      }
      if (B[b.t].market && !b.cart && eco.cartLoad()?.value) { eco.sendCart(now); this.handleEvents(); this.ui.toast('Araba yola çıktı!', `${eco.done('pazar')[0].cart.value} konserve getirecek`); return; }
    }
    this.ui.panel?.('bina', id);
  },
  tap(x, y, joy) {
    const v = new THREE.Vector2(x / this.W * 2 - 1, -(y / this.H) * 2 + 1);
    this.ray.setFromCamera(v, this.camera);
    const p = this.ray.ray.intersectPlane(this.groundPlane, V()); if (!p) return;
    if (!joy && !this.placing && this.kralDokun(x, y)) return;
    if (this.savasDokun(x, y, p, joy)) return;
    if (joy) return;
    if (this.placing) return this.placing.tasi ? this.tasiDokun(p) : this.placeTap(p);
    let best = null, bd = 1e9;
    for (const b of this.eco.w.bld) {
      const r = this.bm.get(b.id); if (!r) continue;
      const dk = b.t === 'depo' && depoKutu(this.eco.w.castle), d = dk ? Math.max(Math.abs(p.x - r.pos.x) - dk[0], Math.abs(p.z - r.pos.z) - dk[1]) - .4 : Math.hypot(p.x - r.pos.x, p.z - r.pos.z) - ((BUILD_SIZE[b.t] || 1) + .6);
      if (d < 0 && d < bd) { bd = d; best = b; }
    }
    if (Math.hypot(p.x - KEEP.x, p.z - KEEP.z) < 2.2) return this.ui.panel?.('kale');
    for (const [id, R] of Object.entries(REGIONS)) if (!this.eco.regionOpen(id) && ((p.x > R.box[0] && p.x < R.box[2] && p.z > R.box[1] && p.z < R.box[3]) || Math.hypot(p.x - R.sign[0], p.z - R.sign[1]) < 1.5)) return this.ui.panel?.('bolge', id);
    if (Math.hypot(p.x - OYUN_YERI[0], p.z - OYUN_YERI[1]) < 2.1) return this.oyunEviDokun();
    if (this._ae?.hal && Math.hypot(p.x - this._ae.x, p.z - this._ae.z) < 2.1) return this.akvEvDokun();
    if (!best && this.yilIc(p)) return this.yilDokun();
    if (!best && this.garIc(p)) return this.garDokun();
    if (this._bin) return; if (!best && this.tatilIc(p)) { this.sfx.unlock(); return this.ui.panel?.('tatil'); }
    if (!best && this.turistIc(p)) { this.sfx.unlock(); return this.ui.panel?.('turist'); }
    if (!best) best = this.limanIc(p);
    if (this.eserDokun(p)) return;
    if (best) return this.tapBuilding(best.id, false);
    if (Math.hypot(p.x + 4.2, p.z - 4.4) < 1.4) return this.ui.panel?.('tezgah');
    this.kralBos(p);
  },

  // ======================================================== yardımcı kediler (kılçık toplar)
  updateHelpers(dt) {
    const y = this.eco.done('yardimci')[0], want = y && !y.until ? Math.min(this.eco.w.castle >= 8 ? 3 : 8, LV.helpers(y.lv)) : 0;
    while (this.helpers.length > want) { const h = this.helpers.pop(); this.sil(h.root); for (const m of h.load || []) this.scene.remove(m); }
    while (this.helpers.length < want) {
      const r = this.bm.get(y.id), rig = buildWorker('yardimci');
      rig.root.position.set(r.pos.x + 1.2, 0, r.pos.z + 1.2); this.scene.add(rig.root);
      this.helpers.push(Object.assign(rig, { pos: rig.root.position, home: V(r.pos.x + rnd(-1, 1.5), 0, r.pos.z + 1.6), load: [], tgt: null, yaw: 0, state: 'idle', via: null }));
    }
    const F = this.world.F, inside = (p) => p.x > F.x0 && p.x < F.x1 && p.z > F.z0 && p.z < F.z1;
    for (const h of this.helpers) {
      let dest = null;
      if (h.state === 'idle' || h.state === 'seek') {
        h.seekT = (h.state === 'seek' ? (h.seekT || 0) + dt : 0);
        if (h.seekT > 30 && h.tgt) { h.tgt.noHelp = true; h.tgt.claim = null; h.tgt = null; h.seekT = 0; }
        if (!h.tgt || !this.drops.includes(h.tgt) || h.tgt.state !== 'rest') {
          h.tgt = null; let bd = 1e9;
          for (const d of this.drops) { if (d.state !== 'rest' || d.claim || d.noHelp) continue; const dd = Math.hypot(d.mesh.position.x - h.pos.x, d.mesh.position.z - h.pos.z); if (dd < bd) { bd = dd; h.tgt = d; } }
          if (h.tgt) h.tgt.claim = h;
        }
        // vazgeçilen kılçıklar bir süre sonra yeniden denenir
        if (!h.tgt && !h.load.length && (this._noHelpT = (this._noHelpT || 0) + dt) > 20) { this._noHelpT = 0; for (const d of this.drops) d.noHelp = false; }
        h.state = h.tgt ? 'seek' : (h.load.length ? 'deliver' : 'idle');
      }
      if (h.state === 'seek') dest = h.tgt.mesh.position;
      else if (h.state === 'deliver') dest = DEPOSIT;
      else dest = h.home;
      // kale duvarını kapıdan geç: kapının önüne gel, sonra kapıdan karşıya kadar hiç durmadan yürü
      const din = inside(dest), hin = inside(h.pos);
      let goal = dest;
      if (h.cross) {
        goal = h.cross.p;
        h.cross.t += dt;
        if (Math.hypot(goal.x - h.pos.x, goal.z - h.pos.z) < .3 || h.cross.t > 4) h.cross = null;
      } else if (din !== hin) {
        let bg = null, bgd = 1e9;
        for (const g of this.world.gates) { if (this.breach === g) continue; const d = Math.hypot(g.cx - h.pos.x, g.cz - h.pos.z) + Math.hypot(g.cx - dest.x, g.cz - dest.z); if (d < bgd) { bgd = d; bg = g; } }
        if (bg) {
          const side = hin ? -1 : 1; // önce bulunduğu taraftaki kapı ağzı
          const a = V(bg.cx + bg.nx * 1.6 * side, 0, bg.cz + bg.nz * 1.6 * side);
          if (Math.hypot(a.x - h.pos.x, a.z - h.pos.z) > .4) goal = a;
          else { h.cross = { p: V(bg.cx - bg.nx * 2.0 * side, 0, bg.cz - bg.nz * 2.0 * side), t: 0 }; goal = h.cross.p; }
        }
      }
      const dx = goal.x - h.pos.x, dz = goal.z - h.pos.z, d = Math.hypot(dx, dz), ox = h.pos.x, oz = h.pos.z;
      let sp = 0;
      if (d > .15) { sp = Math.min(3.2, d / dt); h.pos.x += dx / d * sp * dt; h.pos.z += dz / d * sp * dt; h.yaw = Math.atan2(dx, dz); }
      if (!h.cross && din === hin) this.collide(h.pos, .25);
      // yine de takılırsa (bir yere sıkışıp ilerleyemezse) o kılçıktan vazgeçip başka işe geçer
      const real = Math.hypot(h.pos.x - ox, h.pos.z - oz) / Math.max(dt, 1e-4);
      h.stuckT = real < .4 && d > .5 ? (h.stuckT || 0) + dt : 0;
      if (h.stuckT > 2.5) { h.stuckT = 0; h.cross = null; if (h.tgt) { h.tgt.noHelp = true; h.tgt.claim = null; h.tgt = null; } h.state = h.load.length ? 'deliver' : 'idle'; }
      h.root.rotation.y = h.yaw;
      this.animCat(h, dt, sp / 3.2);
      if (h.state === 'seek' && Math.hypot(dest.x - h.pos.x, dest.z - h.pos.z) < .5) {
        const i = this.drops.indexOf(h.tgt); if (i >= 0) { this.drops.splice(i, 1); h.load.push(h.tgt.mesh); h.tgt.mesh.scale.setScalar(1.0); this.sfx.play('pickup', .05); }
        h.tgt = null; h.state = h.load.length >= 12 ? 'deliver' : 'seek'; // v103: yardımcılar sırtında 12 kılçık taşır
      }
      if (h.state === 'deliver' && Math.hypot(DEPOSIT.x - h.pos.x, DEPOSIT.z - h.pos.z) < .8) {
        let k = 0;
        while (h.load.length) { const m = h.load.pop(), to = V(-4.2 + rnd(-.15, .15), .95, 4.4 + rnd(-.3, .3));
          this.fly(m, m.position.clone(), to, .2 + k * .03, .7, () => { this.scene.remove(m); this.eco.add('kilcik', 1); this.sfx.play('drop', .05); this.hud(); }, 'pile'); k++; this.delivered++; }
        h.state = 'idle';
      }
      h.load.forEach((m, i) => { m.position.set(h.pos.x - Math.sin(h.yaw) * .25, .55 + i * .08, h.pos.z - Math.cos(h.yaw) * .25); m.rotation.y = h.yaw + Math.PI / 2; });
    }
  },

  // ======================================================== saldırılar (ara ara gelir)
  updateRaids(dt) {
    if (!dt || !this.eco) return;
    const now = Date.now(), R = this.raid, w = this.eco.w;
    // oyun durdurulduysa (menü, arka plan) geri sayım da durur
    if (this.raidSeen && now - this.raidSeen > 1500) w.raid.next += now - this.raidSeen;
    // turist barışı: gemi limandayken saldırı sayacı durur, gemi kalkınca kaldığı yerden sürer (en az 90 sn)
    if (this.barisVar()) { if (this.raidSeen && now - this.raidSeen <= 1500) w.raid.next += now - this.raidSeen; this._baris = 1; } else if (this._baris) { this._baris = 0; if (R.state === 'calm' && !R.warned) w.raid.next = Math.max(w.raid.next, now + 90e3); }
    this.raidSeen = now;
    if (R.state === 'calm') {
      if (this.holdRaids && w.raid.next - now < (RAID.warn + 8) * 1000) w.raid.next = now + (RAID.warn + 8) * 1000;
      // v96: uygulama arka plandayken süre dolduysa dönüşte hemen saldırma, 2 dakika ver
      if (w.raid.next < now - 10e3) w.raid.next = now + 120e3;
      const left = (w.raid.next - now) / 1000;
      if (left <= RAID.warn && !R.warned) {
        R.warned = true; const plan = this.eco.raidPlan(); this._plan = this.buildRaid(plan); this._plan.gece = this.geceMi(plan.n, this._plan); setTimeout(() => { if (this._plan && this.raid.state === 'calm') this.gucKart(this._plan); }, 3500);
        R.sides = plan.sides; if (this.eco.w.plan && this.eco.w.plan !== 'oto') setTimeout(() => this.ui.toast('🛡 Savunma planın: ' + ({ n: 'Kuzey', e: 'Doğu', w: 'Batı' })[this.eco.w.plan] + ' kapı', `Düşman ${plan.sides.map((q) => ({ n: 'kuzeyden', e: 'doğudan', w: 'batıdan' })[q]).join(', ')} geliyor · değiştirmek için dokun`, 'img/i-ordu.png', () => this.ui.panel?.('plan')), 2600);
        if (this.eco.lvOf('gozcu')) { const say = {}; for (const q of this._plan.list) say[q.kind] = (say[q.kind] || 0) + 1; setTimeout(() => this.ui.toast(`🔭 Gözcü: ${this._plan.list.length} düşman geliyor`, Object.entries(say).sort((x, y) => y[1] - x[1]).slice(0, 4).map(([k, n]) => `${n} ${ENEMY[k]?.ad || k}`).join(', '), 'img/m3/gozcu.webp'), 5200); }
        this.ucanUyari();
        for (const s of plan.sides) { this.activateSide(s, true); this.alertFlash[s] = 5; } // yön kısa süre gösterilir, sonra kaybolur
        const tipTxt = `İpucu: ${UNITS[this._plan.tip].ad} iyi gelir`;
        vidHazirla([planVid(this._plan)]); this.ui.vidKart(planVid(this._plan), this._plan.tur ? `${TUR[this._plan.tur].ikon} ${TUR[this._plan.tur].ad} geliyor!` : this._plan.guclu ? '⚠️ Güçlü akın geliyor!' : this._plan.gece ? '🌙 Gece baskını geliyor!' : this._plan.gang ? `${this._plan.gang.ad} geliyor!` : RAID.kingBoss(plan.n, this.eco.w.castle) ? 'Köpekler geliyor!' : 'Düşman geliyor!', this._plan.tur ? TUR[this._plan.tur].yazi : this._plan.gang ? tipTxt : RAID.kingBoss(plan.n, this.eco.w.castle) ? 'Kral Buldok da aralarında!' : (plan.boss ? 'Fare Kaptan da aralarında!' : tipTxt), { sinif: this._plan.guclu ? 'guclu' : '' });
        this.sfx.play('wave');
      }
      // patron varsa saldırıdan 5 sn önce: kim, neye karşı iyi
      if (left <= 5 && R.warned && !R.bossWarned && this._plan) {
        R.bossWarned = true; const bk = this._plan.list.find((q) => ['firtina', 'ejder', 'mamut', 'kurtkral', 'kralbuldok', 'ayi', 'kaptan'].includes(q.kind))?.kind;
        if (bk) { const c = RAID.counter[bk], u = [c, 'topcu', 'mizrakli'].filter((x, i, a) => x && UNITS[x] && a.indexOf(x) === i).slice(0, 2).map((x) => UNITS[x].ad).join(' ve ');
          this.ui.banner(`${ENEMY[bk].ad} geliyor!`, `${u} gönder · gelince sağ alttan 🎯 komut ver`, ENEMY[bk].img, true); this.sfx.play('wave'); }
      }
      if (left <= 0) this.startRaid();
      if (this.hp < this.hpMax) this.hp = Math.min(this.hpMax, this.hp + this.hpMax * .02 * dt);
    } else if (R.state === 'raid') {
      this.spawnT -= dt;
      if (this.toSpawn.length && this.spawnT <= 0) { const s = this.toSpawn.shift(); this.spawnMouse(s.kind, s.side, s.boss); this.spawnT = this.interval * rnd(.7, 1.3); }
      if (!this.toSpawn.length && !this.mice.length) this.endRaid();
    }
  },
  // saldırı listesi: normal karışım + yeni düşmanlar + ara sıra çete. Uyarıda hesaplanır, saldırıda aynısı gelir.
  buildRaid(plan) {
    const n = plan.n, c = this.eco.w.castle, list = [], zor = this.eco.zor;
    const e = this.eco, ordu = e.done('kisla').length ? Math.min(1, (e.armyCount() + e.armyCount(e.wounded) * .5) / Math.max(1, e.armyCap)) : 1;
    const size = Math.round(plan.size * Math.min(1.8, .85 + zor * .15) * (.7 + .3 * ordu)); // ordu zayıfsa dalga küçülür
    for (let i = 0; i < size; i++) {
      const side = plan.sides[i % plan.sides.length];
      let kind = 'mizrakci';
      if (n >= ENEMY.kilicli.from && i % 3 === 2) kind = 'kilicli';
      for (const [k, off] of [['kopek', 4], ['buldok', 6], ['kuzgun', 3], ['kostebek', 5], ['sapanci', 1], ['rakun', 7], ['tilki', 1], ['davulcu', 8], ['kartal', 2], ['kirpi', 9], ['yarasa', 5], ['kaplumbaga', 10]])
        if (n >= ENEMY[k].from && c >= (k === 'kirpi' || k === 'sapanci' || k === 'davulcu' ? 3 : k === 'yarasa' || k === 'kaplumbaga' ? 6 : 1) && i % ENEMY[k].every === off % ENEMY[k].every) kind = k;
      list.push({ kind, side });
    }
    let gang = null;
    const G = Object.entries(RAID.gangs).filter(([, g]) => c >= g.castle);
    if (G.length && n % 3 === 1) {
      const [gid, g] = G[(n + Math.floor(n / 3)) % G.length]; gang = { id: gid, ...g };
      const mul = Math.min(2.5, Math.sqrt(zor)), side = plan.sides[n % plan.sides.length];
      for (const [k, cnt] of Object.entries(g.list)) for (let j = 0; j < Math.max(1, Math.round(cnt * (k === 'ayi' ? 1 : mul))); j++) list.push({ kind: k, side, boss: false });
    }
    const T = this.turListe(plan, list); if (T) { const tur = TUR[T.id], oner = c >= (UNITS[tur.oner].castle || 1) ? tur.oner : tur.yedek || 'kilicli'; if (plan.boss) T.list.push({ kind: 'kaptan', side: 'n', boss: true }); return this.gucEkle({ list: T.list, tur: T.id, gang: null, tip: oner }, n); }
    if (n >= 6 && n % 3 === 0) list.push({ kind: 'kaptan', side: plan.sides[1] || 'n' });
    const pt = RAID.patron(n, c); if (pt) list.push({ kind: pt, side: 'n' });
    else if (plan.boss) list.push({ kind: 'kaptan', side: 'n', boss: true });
    return this.gucEkle({ list, gang, tip: this.raidTip(list, gang) }, n);
  },
  // en çok işe yarayacak asker: düşmanların can toplamına göre
  raidTip(list, gang) {
    if (gang) return gang.tip;
    const w = {}; for (const q of list) { const t = RAID.counter[q.kind]; if (t) w[t] = (w[t] || 0) + ENEMY[q.kind].hp; }
    return Object.entries(w).sort((a, b) => b[1] - a[1])[0]?.[0] || 'kilicli';
  },
  // fetih ve bölge savunması sonucu
  fetihHaber(e) {
    const R = BOLGE[e.i], f = e.tur === 'fetih', y = `${e.yarali} yaralı${e.kayip ? `, ${e.kayip} kayıp` : ''}`, o = e.odul ? ` Ödül: ${Object.entries(e.odul).filter(([k, v]) => v && !k.startsWith('p:')).map(([k, v]) => `${v.toLocaleString('tr-TR')} ${(RES[k] || ITEMS[k])?.ad.toLowerCase() || k}`).join(', ')}.` : '';
    this.sfx.play(e.win ? 'win' : 'pop'); this.eco.gunlukYaz?.('🚩', f ? `${R.ad} ${e.win ? 'alındı' : 'alınamadı'}` : `${R.ad} ${e.win ? 'savunuldu' : 'kaybedildi'}`);
    if (f && e.win && this.raid?.state !== 'raid') return this.ui.modal({ title: `🚩 ${R.ad} senin!`, vid: 'fetih', tek: true, text: `Artık sana kendiliğinden ${RES[R.mal].ad.toLowerCase()} gönderecek. ${y}.${o}`, btn2: 'Haritayı aç', onBtn2: () => this.ui.panel('fetih', ''), btn: 'Tamam' });
    this.ui.toast(f ? (e.win ? `🚩 ${R.ad} senin!` : `${R.ad} alınamadı`) : e.win ? `🛡 ${R.ad} savunuldu` : `${R.ad} kaybedildi`, `${y}.${o}${!f && !e.win ? ' Geri almak daha kolay' : ''}`, 'img/i-harita.png', () => this.ui.panel('fetih', ''));
  },
  geceMi(n, P) { return !P.tur && this.eco.w.castle >= 3 && n % 7 === 3; },
  startRaid(bonus) {
    const R = this.raid, plan = this.eco.raidPlan(), n = plan.n;
    R.state = 'raid'; R.n = n; R.stolen = 0; R.killed = 0; if (!bonus || !R.bil) R.bil = { kayip: {}, yarali: {}, kacti: 0, calinan: {}, kurtarilan: {}, kral: 0, kirik: false }; R.bossWarned = false; R.bonus = !!bonus; R.hp0 = this.hp;
    for (const s of plan.sides) this.activateSide(s, true);
    const P = bonus || this._plan || this.buildRaid(plan); this._plan = null; this.gucKart(null); R.tur = P.tur || null; if (!bonus) { R.zor = P.zor; R.guclu = !!P.guclu; R.vur = P.vur || 1; R.vurK = P.vurK || R.vur; R.oran = P.oran || 0; R.kusat = !!P.kusat; R.patron = null; R.yandi = R.yakti = R.icT = R.kaleciN = R.cekildi = 0; } // ek dalga aynı çarpanla gelir
    const list = P.list, c0 = this.eco.w.castle;
    R.gece = !bonus && this.geceMi(n, P); this.eco.w.raid.gece = R.gece;
    if (R.gece) for (let i = 0; i < Math.min(8, 2 + c0); i++) list.push({ kind: c0 >= 6 ? 'yarasa' : 'kuzgun', side: plan.sides[i % plan.sides.length] });
    this.toSpawn = list; this.spawnT = 0; R.total = list.length;
    const per = {}; for (const q of list) per[q.side] = (per[q.side] || 0) + 1; if (!bonus) this.deploySoldiers(this.planUygula ? this.planUygula(per) : per);
    this.interval = Math.max(.35, 1.1 - n * .05);
    const cnt = {}; for (const q of list) cnt[q.kind] = (cnt[q.kind] || 0) + 1;
    const RANK = ['firtina', 'ejder', 'mamut', 'kurtkral', 'kralbuldok', 'ayi', 'kaptan', 'kaplumbaga', 'kartal', 'yarasa', 'kirpi', 'buldok', 'rakun', 'tilki', 'davulcu', 'kostebek', 'sapanci', 'kuzgun', 'kopek', 'kilicli', 'mizrakci'];
    const kinds = Object.entries(cnt).map(([k, n]) => ({ k, n })).sort((a, b) => RANK.indexOf(a.k) - RANK.indexOf(b.k));
    this.ui.showcase(bonus ? 'Bir dalga daha!' : P.tur ? `${TUR[P.tur].ikon} ${TUR[P.tur].ad}!` : R.gece ? '🌙 Gece baskını! Ödül +%50' : P.gang ? `${P.gang.ad} geliyor!` : `${ENEMY[kinds[0].k].ad} geliyor!`, kinds, P.tip, { tur: P.tur, gece: R.gece, ordu: bonus ? '' : this._orduYazi }); this._orduYazi = '';
    this.sfx.play('wave');
  },
  // savaş sonu bilançosu: kayıp, yaralı, çalınan ya da kurtarılan varsa küçük rapor kartı
  hediyeSor() {
    const e = this.eco; if (!e?.esitleBekliyor?.()) return;
    if (document.querySelector('#modal:not(.hidden)') || this.raid?.state === 'raid') { this._hediyeT = setTimeout(() => this.hediyeSor(), 4000); return; }
    const h = e.hedefLv(), az = e.w.bld.filter((b) => b.lv >= 1 && b.lv < Math.min(h, e.maxLv(b.t))).length;
    this.ui.modal({ title: '🎁 Krallığa hediye!', img: 'img/i-buyuk-sandik.png',
      text: `Yeni binalar geldi! Bir seferlik hediye: bütün binaların kalenin istediği seviyeye (sv. ${h}) çıkıyor${az ? ` — ${az} bina yükselecek` : ''}. Yeni binaları kurunca onlar da doğrudan ${h}. seviyede açılır.`,
      btn: '🎁 Hediyeyi al', onBtn: () => { const n = e.esitleBir(); this.syncKingdom(true); this.hud?.(true); this.ui.save?.(); this.sfx?.play?.('win'); this.ui.banner('🎁 Hediye alındı!', n ? `${n} bina ${h}. seviyeye çıktı` : `Binaların zaten ${h}. seviyede`); } });
  },
  // v143: kayıptan sonra ne yapmalı: iksirhane, surlar/kale, uygun asker
  yenilgiRehberi(Bl, cal) {
    const e = this.eco, L = [['🦸', 'Kahraman gücünü artır', 'Seviye ve ekipman bütün orduyu güçlendirir', 'karakter:']], ik = e.done('iksir')[0], sur = e.done('surlar')[0], ks = e.done('kisla')[0], rv = e.done('revir')[0];
    L.push(ik ? ['🧪', 'İksirhane', e.item('ik') > 0 ? `${e.item('ik')} Kalkan iksirin var: saldırıdan önce iç` : 'Kalkan iksiri demle: kapı canı +%50', `bina:${ik.id}`] : ['🧪', 'İksirhane kur', 'Kalkan iksiri kapıyı %50 sağlamlaştırır', 'insa:iksir']);
    if (Bl.kirik) L.push(sur ? ['🏰', 'Surları yükselt', `Kapı canı şu an +%${Math.round(e.surBonus() * 100)}`, `bina:${sur.id}`] : ['🏰', 'Kaleyi güçlendir', 'Kapı canı ve tuzaklar kaleyle büyür', 'kale:']);
    else if (cal) { const d = e.done('depo')[0]; if (d) L.push(['📦', 'Depoyu yükselt', 'Kasada korunan pay artar', `bina:${d.id}`]); }
    if (e.armyCount() < e.armyCap * .8 && ks) L.push(['⚔', 'Asker eğit', `Ordu ${e.armyCount()}/${e.armyCap}`, `bina:${ks.id}`]); else if (rv && e.armyCount(e.wounded) > 0) L.push(['🩹', 'Yaralıları iyileştir', `${e.armyCount(e.wounded)} asker Revir'de`, `bina:${rv.id}`]);
    return `<div class="bl-rehber"><b>Bir dahaki sefere</b>${L.slice(0, 3).map(([i, t, a, g]) => `<button data-git="${g}"><span>${i}</span><div><b>${t}</b><small>${a}</small></div><em>›</em></button>`).join('')}</div>`;
  },
  bilanco(R, reward, extra) {
    const Bl = R.bil, top = (o) => Object.values(o).reduce((a, b) => a + b, 0), kayip = top(Bl.kayip), yarali = top(Bl.yarali), cal = top(Bl.calinan), kur = top(Bl.kurtarilan);
    if (!kayip && !yarali && !cal && !Bl.kirik && !Bl.kral && !Bl.yangin) return;
    const cip = (o, sinif) => Object.entries(o).filter(([, n]) => n > 0).map(([k, n]) => `<span class="bl-cip ${sinif}"><img src="${(UNITS[k] || RES[k])?.img}" alt="">${n}</span>`).join('');
    const satir = (ikon, ad, deger, ic = '') => `<div class="bl-satir"><span>${ikon}</span><b>${ad}</b><em>${deger}</em>${ic ? `<div class="bl-cipler">${ic}</div>` : ''}</div>`;
    const el = document.getElementById('bilanco'); if (!el) return; if (el.parentElement !== document.body) document.body.appendChild(el); // HUD'un içinde kalınca açık paneller üstüne biniyordu
    el.innerHTML = sim(`<div class="bl-kart"><div class="bl-bas ${Bl.kirik ? 'kotu' : 'iyi'}">${Bl.kirik ? '😿 Yenildik, kapı kırıldı' : Bl.yangin ? '🔥 Kale yandı ama patronu yendik!' : '🛡 Saldırı püskürtüldü'}<small>${R.n + 1}. saldırı · ${R.killed} düşman yenildi</small></div>
      ${reward ? satir('🪙', 'Kazanç', `+${reward}${extra?.konserve ? ' +' + extra.konserve : ''} konserve`) : ''}
      ${Bl.kirik && cal ? '<p class="bl-geri">Sıradaki saldırıyı püskürt, çalınanların yarısını geri al!</p>' : ''}
      ${Bl.yangin ? satir('🔥', 'Kale hasarı', `%${Bl.yangin}`) : ''}
      ${kayip ? satir('💀', 'Kayıp asker', kayip, cip(Bl.kayip, 'kotu')) : ''}
      ${yarali ? satir('🩹', 'Yaralı (Revir\'de)', yarali, cip(Bl.yarali, '')) : ''}
      ${Bl.kacti ? satir('🏃', 'Revir dolu, kaçıp kurtulan', Bl.kacti) : ''}
      ${cal ? satir('🐀', 'Çalınan', cal, cip(Bl.calinan, 'kotu')) : ''}
      ${kur ? satir('✅', 'Geri alınan', kur, cip(Bl.kurtarilan, 'iyi')) : ''}
      ${Bl.kral ? satir('😵', 'Kral bayıldı', `${Bl.kral} kez`) : ''}
      <small class="bl-not">${kayip ? 'Kayıpları azaltmak için: Revir\'i yükselt, doğru askerleri eğit, kahraman yeteneklerini kullan.' : yarali ? 'Yaralılar Revir\'de iyileşip orduya döner.' : cal ? 'Hırsızları kaçmadan yakalarsan ürünler geri gelir.' : ''}</small>
      ${Bl.kirik || cal > 0 || kayip > 3 ? this.yenilgiRehberi(Bl, cal) : ''}
      <div class="bl-tus">${kayip ? '<button class="btn ikincil" data-bl="egit">⚔ Kayıpları yeniden eğit</button>' : ''}${Bl.yangin ? '<button class="btn" data-bl="onar">🔨 Kaleyi onar</button>' : ''}<button class="btn ${Bl.yangin ? 'ikincil' : ''}" data-bl="tamam">Tamam</button></div></div>`);
    el.classList.remove('hidden'); clearTimeout(this._blT);
    el.querySelectorAll('[data-git]').forEach((b) => { b.onclick = () => { el.classList.add('hidden'); const [k, a] = b.dataset.git.split(':'); this.ui.panel?.(k, k === 'bina' ? +a : a); }; });
    const kapat = () => el.classList.add('hidden'); el.querySelector('[data-bl=tamam]').onclick = kapat; this._blT = setTimeout(kapat, 30000);
    const on = el.querySelector('[data-bl=onar]'); if (on) on.onclick = () => { kapat(); this.ui.panel?.('kale'); };
    const eg = el.querySelector('[data-bl=egit]'); if (eg) eg.onclick = () => { const now = Date.now(); let n = 0, eksik = 0; for (const [k, c] of Object.entries(Bl.kayip)) { const t = this.eco.unitHome(k), b = this.eco.done(t)[0]; if (!b) { eksik += c; continue; } const r = this.eco.train(b, k, c, now); if (r.ok) n += c; else eksik += c; } this.ui.toast(n ? `⚔ ${n} asker eğitime girdi` : 'Eğitilemedi', eksik ? `${eksik} asker için kaynak ya da yer yetmedi` : 'Kışlalarda sıraya girdiler', 'img/i-ordu.png'); kapat(); this.hud(true); };
  },
  endRaid() {
    const R = this.raid, now = Date.now();
    // kolay kazandıysan bir dalga daha gelir (zorluk 1.15'ten sonra, %55 ihtimal)
    const hpR = this.hp / this.hpMax, c = this.eco.w.castle;
    if (!R.bonus && !R.tur && !this.breach && hpR > .75 && this.eco.zor >= 1.3 && c >= 4 && Math.random() < .25) {
      const G = Object.values(RAID.gangs).filter((g) => c >= g.castle), g = G[Math.floor(Math.random() * G.length)];
      if (g) {
        const plan = this.eco.raidPlan(), list = [], mul = Math.min(2.5, Math.sqrt(this.eco.zor));
        for (const [k, cnt] of Object.entries(g.list)) for (let j = 0; j < Math.max(1, Math.round(cnt * (k === 'ayi' ? 1 : mul))); j++) list.push({ kind: k, side: plan.sides[j % plan.sides.length] });
        this.eco.zorAfter(hpR, false, false); R.bonusWon = true;
        this.startRaid({ list, gang: g, tip: g.tip }); return;
      }
    }
    const kirik = this.kaleYenildiMi(), kusat = R.kusat && !!this.breach; R.state = 'calm'; R.warned = false; this.hpMax = this.gateHpMax(); this.recallSoldiers(false); this._ucanKomut = false;
    if (!R.bonusWon || R.bonus) this.eco.sertSonra(kusat && !kirik ? .5 : hpR, kirik);
    if (!R.bonusWon || R.bonus) this.eco.zorAfter(kusat && !kirik ? .5 : hpR, kirik, R.bonus);
    const extra = R.bonus ? this.eco.bonusLoot() : null; R.bonusWon = false;
    if (R.guclu && !kirik) { const c1 = this.eco.w.castle, od = { konserve: 60 * c1, parca: 3, anahtar: 1 }; this.eco.give(od); setTimeout(() => this.ui.toast('🏆 Güçlü akını durdurdun!', `Ödül: ${od.konserve} konserve, 3 parça, 1 anahtar`, 'img/i-buyuk-sandik.png'), 2200); }
    if (kirik) this.eco.w.raid.seri = 0;
    const gece0 = this.eco.w.raid.gece, n0 = this.eco.w.raid.n;
    const geri = kirik ? null : this.eco.ganimetAl(); if (kirik) this.eco.ganimetYaz(R.bil?.calinan || {});
    const reward = this.eco.raidDone(now, !kirik || this.eco.w.castle < 6);
    if (geri) setTimeout(() => this.ui.toast('💪 Malını geri aldın!', Object.entries(geri).slice(0, 4).map(([k, n]) => `${n} ${RES[k].ad.toLowerCase()}`).join(', '), RES[Object.keys(geri)[0]].img), 4200);
    this.eco.gunlukYaz(kirik || R.yandi ? '🔥' : gece0 ? '🌙' : '🛡', R.yandi && !kirik ? `${n0 + 1}. saldırı: patron kaleyi yaktı ama yenildi, +${reward} konserve` : kirik ? `${n0 + 1}. saldırıda yenildik: kapı kırıldı, ${R.stolen || 0} ürün çalındı` : `${gece0 ? 'Gece baskını' : `${n0 + 1}. saldırı`} püskürtüldü: +${reward} konserve`);
    if (this.eco.w.raid.huzur === now) setTimeout(() => this.ui.toast('🕊 Huzur zamanı', '3 zafer üst üste! Düşman toparlanıyor, sonraki saldırı geç gelecek', 'img/i-iksir-kalkan.png'), 3200);
    if (extra) setTimeout(() => this.ui.toast('Ek dalga da püskürtüldü! 🏆', 'Ödül: ' + Object.entries(extra).map(([k, v]) => `${v} ${(ITEMS[k] || RES[k])?.ad?.toLowerCase() || k}`).join(', '), 'img/i-buyuk-sandik.png'), 1600);
    this.turOdul(R, reward, kirik);
    this.handleEvents();
    let kutla = false; // zafer kartı bitince bilanço açılır
    if (this.breach) {
      this.breach = null;
      this.world.buildFence(this.world.level, true); this.updateWalls();
      this.refreshPaths(); if (kirik) this.ui.banner('Kapı onarıldı', R.stolen ? `Fareler ${R.stolen} ürün kaçırdı` : 'Çalınanlar geri alındı!');
    } if (!kirik) kutla = true;
    if (R.bil) { R.bil.kirik = R.bil.kirik || (!!this._kirikOldu && (kirik || !kusat)); R.bil.yangin = Math.round(R.yakti || 0); const B1 = { ...R }, ac = () => this.bilanco(B1, reward, extra); if (kutla) this.ui.vidKart('zafer', 'Saldırı püskürtüldü!', `+${reward} konserve kazandın`, { son: ac }); else ac(); } else if (kutla) this.ui.vidKart('zafer', 'Saldırı püskürtüldü!', `+${reward} konserve kazandın`); this._kirikOldu = false;
    this.hp = this.hpMax; this.sfx.play(kirik ? 'hit' : 'win');
    this.ui.save?.();
  },
  // kapı kırıldı: oyun bitmez, fareler depoya koşar
  breachGate(g) {
    this._kirikOldu = true;
    if (this.breach) return;
    this.breach = g; g.broken = true; this.hp = 0; const K = this.raid?.kusat; if (!K) this.eco.moral.kirik = Date.now();
    g.leaves.forEach((h) => { this.debris.push({ m: h, v: V(rnd(-2, 2) - g.nx * 3, 6, rnd(-2, 2) - g.nz * 3), spin: V(rnd(-6, 6), rnd(-3, 3), rnd(-6, 6)), t: 0, life: 2.5 }); });
    this.dust(V(g.cx, .5, g.cz), 30, 1, 0xcbb89a); this.shake = .9; this.freeze = .12;
    this.sfx.play('lose');
    this.ui.vidKart('kapi', 'Kapı kırıldı!', K ? `${this.raid.patron?.st.ad || 'Patron'} kaleye yürüyor, durdur!` : 'Fareler depoya koşuyor, yakala!', { sinif: 'savas guclu', sure: 3100 });
    for (const m of this.mice) if (!m.dead) this.makeThief(m);
    if (K) this.kaleyiSavun();
  },
  // kuzgun ve köstebek kapıya uğramaz: doğrudan depoya
  makeRaider(m) {
    const depo = this.bm.get(this.eco.list('depo')[0]?.id), dp = depo ? depo.pos : V(4.2, 0, 4.4);
    m.raider = true; m.thief = 'in'; m.state = 'thief'; m.inside = false; m.depoPos = dp;
    m.home = V(m.pos.x, 0, m.pos.z); m.route = [V(dp.x + rnd(-.8, .8), 0, dp.z + 1.6)]; m.ri = 0;
    if (m.st.dig) { m.hidden = true; m.pos.y = -.5 * m.s0; }
    if (m.st.fly) { m.pos.y = 2.2; this.ucusYolu(m, dp); m.home = V(m.pos.x, 0, m.pos.z); }
  },
  // kapı tuzakları: yağ kazanı ara ara kapı önüne döker
  updateTraps(dt) {
    if (!dt || !this.eco || this.raid?.state !== 'raid') return;
    const T = this.eco.trapPower(); if (!T.oil) return;
    this.oilT = (this.oilT ?? T.oilCd) - dt; if (this.oilT > 0) return;
    this.oilT = T.oilCd;
    for (const g of this.world.gates) {
      if (g.broken) continue;
      const fx = g.cx + g.nx * 1.6, fz = g.cz + g.nz * 1.6, hits = this.mice.filter((m) => this.canHit(m, false) && !m.thief && Math.hypot(m.pos.x - fx, m.pos.z - fz) < 2.6);
      if (!hits.length) continue;
      const p = V(fx, .2, fz);
      this.sparks.emit(V(g.cx, 2.2, g.cz), { count: 18, color: 0x3a2a10, speed: 3, life: .5, size: .22, gravity: 9, up: .2, dir: { x: g.nx * 1.5, z: g.nz * 1.5, y: 0 } });
      this.rings.spawn(p, 0xffa63a, 2.6, .35); this.dust(p, 10, .6, 0x6a4a20); this.sfx.play('hit', .2);
      for (const m of hits) this.hurt(m, T.oil, V(g.cx, 0, g.cz), false, .2);
    }
  },
  makeThief(m) {
    if (m.thief) return; if (this.raid?.kusat && !this.raid.cekildi) return this.kaleciYap(m);
    const g = this.breach, depo = this.bm.get(this.eco.list('depo')[0]?.id);
    const dp = depo ? depo.pos : V(4.2, 0, 4.4);
    m.thief = 'in'; m.state = 'thief'; m.inside = false;
    m.depoPos = dp; m.route = [V(g.cx + g.nx * 1.6, 0, g.cz + g.nz * 1.6), V(g.cx, 0, g.cz), V(g.cx - g.nx * 1.6, 0, g.cz - g.nz * 1.6), V(dp.x + rnd(-.6, .6), 0, dp.z + 1.6)];
    m.ri = 0;
  },
  // fare hırsızı her kare (updateMice içinden)
  thiefStep(m, dt) {
    if (m.kaleci) return this.kaleciAdim(m, dt);
    const tgt = m.route[m.ri];
    if (!tgt) return;
    const dx = tgt.x - m.pos.x, dz = tgt.z - m.pos.z, d = Math.hypot(dx, dz) || 1, sp = m.st.speed * (m.st.fly ? (m.thief === 'out' ? .95 : m.ri > 0 && m.ri < (m.turSon || 0) ? .72 : 1) : m.thief === 'out' ? 1.15 : 1.1);
    let vx = dx / d * sp, vz = dz / d * sp;
    const atDepo = m.thief === 'in' && m.ri === m.route.length - 1 && m.depoPos && Math.hypot(m.pos.x - m.depoPos.x, m.pos.z - m.depoPos.z) < 2.6;
    if (d < (m.st.fly && m.ri < (m.turSon || 0) ? 1.2 : .5) || atDepo) {
      m.ri = atDepo ? m.route.length : m.ri + 1;
      if (m.thief === 'in' && m.ri >= m.route.length) {
        const got = m.raider || this.eco.w.castle < 6 ? this.eco.steal(m.raider ? .02 : .05) : this.eco.steal(.1, 5);
        if (got && got.n) {
          m.loot = got; this.floaters.spawn(`-${got.n} ${RES[got.k].ad.toLowerCase()}`, V(m.pos.x, 1.6, m.pos.z), 'crit', { life: 1.2 });
          const sack = new THREE.Mesh(M.merge([M.P(M.S(.22, 8, 6), 0xd9c08a, [0, 0, 0], [0, 0, 0], [1, .85, 1]), M.P(M.C(.06, .08, .1, 6), 0xd9c08a, [0, .2, 0])]), this.mat.vc); isaret(sack, 'cuval');
          sack.position.set(0, 1.1, -.1); m.root.add(sack); m.sack = sack; this.sfx.play('squeak'); this.hud();
        }
        const g = this.breach || this.gate(m.side), pts = this.paths[m.side];
        m.thief = 'out'; m.ri = 0;
        if (m.raider) m.route = [m.home];
        else m.route = [V(g.cx - g.nx * 1.6, 0, g.cz - g.nz * 1.6), V(g.cx, 0, g.cz), V(g.cx + g.nx * 2, 0, g.cz + g.nz * 2), ...[...pts].reverse().filter((_, i) => i % 3 === 0)];
      } else if (m.thief === 'out') {
        if (m.ri >= m.route.length) { m.dead = true; m.escaped = true; if (m.loot) { this.raid.stolen += m.loot.n; const Bl = this.raid.bil; if (Bl) Bl.calinan[m.loot.k] = (Bl.calinan[m.loot.k] || 0) + m.loot.n; } }
      }
    }
    if (!m.raider) m.inside = m.thief === 'in' ? m.ri >= 1 : m.ri < 3;
    return { vx, vz };
  },

  // ======================================================== giriş: joystick solda, sürükle = kaydır, iki parmak = zoom, dokun = seç
  setupInput() {
    this.input = { x: 0, y: 0 }; this.joy = null; this.keys = {}; this.ptrs = new Map(); this.pan = null; this.pinch = null;
    const joyEl = $('joy'), knob = joyEl.firstElementChild, R = 55;
    // sadece joystick dairesinin içine (kenar çizgisi dahil) dokununca yönlendirir
    const inJoyZone = (x, y) => { if (!joyEl.offsetWidth) return false; const r = joyEl.getBoundingClientRect(); return Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)) <= r.width / 2 + 4; };
    // joystick sol altta sabit durur, dokununca yerinden oynamaz
    const home = () => { joyEl.style.left = ''; joyEl.style.top = ''; };
    const center = () => { const r = joyEl.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    this._joyHome = home;
    const yuz = $('kral-bul');
    const down = (e) => {
      const onJoy = joyEl.contains(e.target), onYuz = !!yuz?.contains(e.target);
      if (e.target !== this.canvas && !onJoy && !onYuz) return;
      if (onJoy) e.preventDefault();
      if (this.avm?.acik && !onJoy && !inJoyZone(e.clientX, e.clientY)) return; // çarşıda köye dokunma/kaydırma yok
      this.sfx.unlock();
      this.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), yuz: onYuz });
      if (this.ptrs.size === 1 && !this.joy && inJoyZone(e.clientX, e.clientY)) {
        const c = center(); this.joy = { id: e.pointerId, bx: c.x, by: c.y, t: performance.now(), x: e.clientX, y: e.clientY, yol: 0 };
        joyEl.classList.remove('idle'); knob.style.transform = '';
        return;
      }
      const free = [...this.ptrs.keys()].filter((id) => !this.joy || id !== this.joy.id);
      if (free.length === 2) {
        const [a, b] = free.map((id) => this.ptrs.get(id));
        this.pinch = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, z0: this.zoom }; this.pan = null; this.tasiBirak();
      } else if (free.length === 1) this.pan = { id: e.pointerId, moved: false, tasi: this.tasiTut(e.clientX, e.clientY) };
    };
    const move = (e) => {
      const p = this.ptrs.get(e.pointerId); if (!p) return;
      const px = p.x, py = p.y; p.x = e.clientX; p.y = e.clientY;
      const j = this.joy;
      if (j && e.pointerId === j.id) {
        let dx = e.clientX - j.bx, dy = e.clientY - j.by; const l = Math.hypot(dx, dy);
        j.yol = Math.max(j.yol, Math.hypot(e.clientX - j.x, e.clientY - j.y));
        const ll = Math.hypot(dx, dy), s = ll > R ? R / ll : 1;
        knob.style.transform = `translate(${dx * s}px,${dy * s}px)`;
        const m = Math.min(1, ll / R); this.input.x = ll > 4 ? dx / ll * m : 0; this.input.y = ll > 4 ? dy / ll * m : 0;
        if (ll > 12) this.ui.movedOnce();
        return;
      }
      if (this.pinch) {
        const free = [...this.ptrs.keys()].filter((id) => !this.joy || id !== this.joy.id).map((id) => this.ptrs.get(id));
        if (free.length >= 2) { const d = Math.hypot(free[0].x - free[1].x, free[0].y - free[1].y) || 1; this.setZoom(this.pinch.z0 * this.pinch.d0 / d); }
        return;
      }
      if (this.pan && e.pointerId === this.pan.id) {
        if (!this.pan.moved && Math.hypot(p.x - p.sx, p.y - p.sy) > 9) { this.pan.moved = true; this.ui.panned?.(); if (!this.joy) this.kralSecim(false); }
        if (this.pan.moved && this.pan.tasi) this.tasiSurukle(p.x, p.y); else if (this.pan.moved) this.panBy(p.x - px, p.y - py);
      }
    };
    const up = (e) => {
      const p = this.ptrs.get(e.pointerId); this.ptrs.delete(e.pointerId);
      if (this.joy && e.pointerId === this.joy.id) { const j = this.joy; if (j.yol < 8 && performance.now() - j.t < 260 && e.type === 'pointerup' && this.raid?.state === 'raid' && !this.paused) this.tap(j.x, j.y, true); this.joy = null; this.input.x = this.input.y = 0; joyEl.classList.add('idle'); knob.style.transform = ''; home(); return; }
      if (this.pinch && this.ptrs.size < 2) { this.pinch = null; this.pan = null; return; }
      if (this.pan && e.pointerId === this.pan.id) {
        const surdu = this.pan.tasi; this.tasiBirak(); if (!surdu && !this.pan.moved && p && performance.now() - p.t < 450 && e.type === 'pointerup' && !this.paused) { if (p.yuz) this.kralSecim(true); else this.tap(p.x, p.y); }
        this.pan = null;
      }
    };
    addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    addEventListener('touchmove', (e) => { if (e.target === this.canvas || joyEl.contains(e.target)) e.preventDefault(); }, { passive: false });
    this.canvas.addEventListener('wheel', (e) => { e.preventDefault(); this.setZoom(this.zoom * Math.exp(e.deltaY * .0012)); }, { passive: false });
    addEventListener('keydown', (e) => { this.keys[e.code] = true; if (e.key === '+') this.setZoom(this.zoom / 1.2); if (e.key === '-') this.setZoom(this.zoom * 1.2); });
    addEventListener('keyup', (e) => { this.keys[e.code] = false; });
    home();
  },
  setZoom(z) {
    this.zoom = clamp(z, .55, 2.2);
    const s = 22 * Math.max(1, this.zoom), c = this.sun.shadow.camera;
    if (c.right !== s) { c.left = -s; c.right = s; c.top = s; c.bottom = -s; c.far = 75 * Math.max(1, this.zoom); c.updateProjectionMatrix(); }
    this.scene.fog.near = 50 * this.zoom; this.scene.fog.far = 105 * this.zoom;
  },
  panBy(dx, dy) {
    const t = Math.tan(THREE.MathUtils.degToRad(16)) * 2, wpp = this.camDist * this.zoom * t / this.H;
    const rx = -dx * wpp, ry = -dy * wpp * ELEV;
    this.camTarget.x += (rx + ry) * Math.SQRT1_2; this.camTarget.z += (-rx + ry) * Math.SQRT1_2;
    this.camTarget.x = clamp(this.camTarget.x, -HARITA.x, HARITA.x); this.camTarget.z = clamp(this.camTarget.z, HARITA.z0, HARITA.z1);
    this.camFree = true;
  },
  focus(x, z) { this.camTarget.set(clamp(x, -HARITA.x, HARITA.x), 0, clamp(z, HARITA.z0, HARITA.z1)); this.camFree = true; this._focusT = .6; },
  recenter() { this.camFree = false; },
  updateCamera(dt) {
    if (this._bin) return this.binKamera(dt);
    const k = this.king.pos;
    if (Math.hypot(this.input?.x || 0, this.input?.y || 0) > .1 || this.readKeysAny?.()) this.camFree = false;
    if (!this.camFree) {
      const tx = clamp(k.x, -HARITA.x, HARITA.x), tz = clamp(k.z, HARITA.z0, 62);
      if (dt === 0) this.camTarget.set(tx, 0, tz); else { this.camTarget.x = damp(this.camTarget.x, tx, 5, dt); this.camTarget.z = damp(this.camTarget.z, tz, 5, dt); }
    }
    this.shake = Math.max(0, this.shake - dt * 2.2);
    const s = (localStorage.getItem('pk_sars') === '0' ? 0 : this.shake * this.shake * .9), dist = this.camDist * (this.zoom || 1);
    this._cz = damp(this._cz ?? dist, dist, 10, dt || 1);
    this.camera.position.copy(this.camTarget).addScaledVector(this.camDir, this._cz).add(V(rnd(-s, s), rnd(-s, s), rnd(-s, s)));
    this.camera.lookAt(this.camTarget);
    // yakın sınır uzaklıkla büyür: kum, su, yol gibi birbirine çok yakın katmanlar uzaktan titremez
    const yk = this._ejk?.d === 'bak' ? Math.min(4, Math.max(.5, (this._cz - 14) * .5)) : Math.max(.5, (this._cz - 14) * .5); /* ejder ekrana gelirken yakın kesme düzlemi açılır */ if (Math.abs(yk - this.camera.near) > this.camera.near * .03) { this.camera.near = yk; this.camera.updateProjectionMatrix(); }
    // gölge kamerası 2 birimlik adımlarla kayar: titreme olmaz, gölge haritası her karede yeniden çizilmez
    const gx = Math.round(this.camTarget.x / 2) * 2, gz = Math.round(this.camTarget.z / 2) * 2;
    this.sun.position.set(gx - 15, 15, gz + 6); this.sun.target.position.set(gx, 0, gz); this.golgeAlan();
  },
  // gölge yalnız ekranda görünen alan kadar hesaplanır (uzaklaşınca büyür)
  golgeAlan() {
    const an = Math.round(this._cz) + '|' + this.camera.aspect.toFixed(2); if (an === this._gAn) return; this._gAn = an;
    this.camera.updateMatrixWorld(); let r = 0; for (const [x, y] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const d = V(x, y, .5).unproject(this.camera).sub(this.camera.position), t = -this.camera.position.y / d.y, p = d.multiplyScalar(t).add(this.camera.position); r = Math.max(r, t > 0 ? Math.hypot(p.x - this.camTarget.x, p.z - this.camTarget.z) : 22); }
    r = Math.min(22, Math.max(10, Math.ceil(r + 3))); const c = this.sun.shadow.camera; if (c.right === r) return; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); this.renderer.shadowMap.needsUpdate = true;
  },
  readKeysAny() { const k = this.keys; return k && (k.KeyA || k.KeyD || k.KeyW || k.KeyS || k.ArrowLeft || k.ArrowRight || k.ArrowUp || k.ArrowDown); },

  // kayıt: kral sırtındaki/tezgahtaki kılçıklar ve yerdeki konserveler de sayılır
  saveData() {
    const w = JSON.parse(JSON.stringify(this.eco.w));
    w.res.konserve = Math.floor(w.res.konserve + this.coinPile.length + this.flyingTo('tcoin') + this.stack.length + this.pile.length);
    w.last = Date.now();
    return w;
  },
};
