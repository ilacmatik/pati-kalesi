// Pati Kalesi — savaşçı kediler: saldırıda kapıdan çıkıp kendi kendilerine savaşırlar
import * as THREE from 'three';
import { isaret } from './blender3d.js?v=183';
import { merge, P, C, S, B as BX, K, T, vcMat, mesh, buildCat, ortak, yumakB } from './models.js?v=183';
import { UNITS, ENEMY } from './data.js?v=183';
import { cubuk } from './grafik.js?v=183';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (a, b) => a + Math.random() * (b - a);
const angDamp = (a, b, l, dt) => { const d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * (1 - Math.exp(-l * dt)); };
const MAT = vcMat();
const MAX_RIGS = 28;

const LOOK = {
  kilicli: { fur: 0x9c6a3c, furD: 0x6e4325, stripes: true, vest: 0x3b5fae },
  kalkanli: { fur: 0x2c2a2e, furD: 0x1c1a1e, belly: 0xffffff, eye: 0xe8c542, vest: 0x8e909a },
  okcu: { fur: 0x9a9ca3, furD: 0x6a6c74, belly: 0xe8e8ea, stripes: true, vest: 0x2f7a3a },
  topcu: { fur: 0xf08a2c, furD: 0xb9591a, stripes: true, vest: 0x7a4e2a },
  kazmaci: { fur: 0x8a6a48, furD: 0x5a4028, stripes: true, vest: 0xb8862a },
  mizrakli: { fur: 0xd9d4cc, furD: 0x9a948a, belly: 0xffffff, vest: 0x8a1e2a },
  akinci: { fur: 0xf2efe8, furD: 0xb8b2a8, belly: 0xffffff, eye: 0x4a90d9, vest: 0xb02a2a },
  buyucu: { fur: 0x5a5c78, furD: 0x3a3c55, belly: 0xc8c8dc, eye: 0xb06aff, vest: 0x5a2f9a },
  sovalye: { fur: 0xc9a27a, furD: 0x8a6a48, stripes: true, vest: 0xb8c0cc },
  yildizok: { fur: 0xe6e2f4, furD: 0xb0a8d0, belly: 0xffffff, eye: 0x6a7aff, vest: 0x2a3a8a },
  avci: { fur: 0x6b4a2a, furD: 0x3a2a1a, stripes: true, vest: 0x4a6a2a },
};
export function buildSoldier(k) {
  const c = buildCat({ ...LOOK[k], scale: .92 }), hand = c.arms[0].userData.hand, p = [];
  if (k === 'kilicli') p.push(P(BX(.06, .5, .025), 0xd8dce2, [0, -.32, 0]), P(BX(.2, .04, .06), 0x7a4e2a, [0, -.06, 0]));
  if (k === 'kalkanli') { const sh = mesh(ortak('asker' + k + 1, () => merge([P(C(.32, .32, .06, 16), 0x8a5a35, [0, 0, 0], [Math.PI / 2, 0, 0]), P(C(.1, .1, .07, 10), 0xf2c14e, [0, 0, .02], [Math.PI / 2, 0, 0])])), MAT); sh.position.set(-.3, .6, .25); isaret(sh, 'ks_kalkanli'); c.body.add(sh); p.push(P(BX(.05, .32, .02), 0xd8dce2, [0, -.22, 0])); }
  if (k === 'akinci') p.push(P(BX(.05, .46, .025), 0xe8ecf2, [0, -.3, 0], [.12, 0, 0]), P(BX(.18, .04, .06), 0xf2c14e, [0, -.06, 0]), P(BX(.04, .2, .024), 0xe8ecf2, [0, -.58, .07], [.55, 0, 0]));
  if (k === 'buyucu') p.push(P(C(.025, .03, 1.1, 6), 0x7a4e2a, [0, -.2, 0]), P(new THREE.OctahedronGeometry(.11, 0), 0x8fe0ff, [0, -.82, 0]), P(T(.13, .02, 5, 12), 0xf2c14e, [0, -.82, 0]));
  if (k === 'kazmaci') p.push(P(BX(.04, .5, .04), 0x7a4e2a, [0, -.25, 0]), P(BX(.28, .06, .06), 0x9298a2, [0, -.5, 0]), P(K(.04, .1, 4), 0x9298a2, [.15, -.5, 0], [0, 0, -Math.PI / 2]));
  if (k === 'mizrakli') p.push(P(C(.022, .022, 1.3, 6), 0x7a4e2a, [0, -.3, 0]), P(K(.05, .2, 6), 0xd8dce2, [0, -1.0, 0], [Math.PI, 0, 0]));
  if (k === 'sovalye') { const sh = mesh(ortak('asker' + k + 1, () => merge([P(BX(.46, .5, .06), 0x2a4a9a, [0, .06, 0]), P(K(.325, .26, 4), 0x2a4a9a, [0, -.31, 0], [Math.PI, Math.PI / 4, 0], [1, 1, .14]), P(BX(.07, .62, .08), 0xf2c14e, [0, 0, 0]), P(BX(.46, .07, .08), 0xf2c14e, [0, .1, 0])])), MAT); sh.position.set(-.3, .6, .27); isaret(sh, 'ks_sovalye'); c.body.add(sh); p.push(P(BX(.075, .66, .03), 0xe8ecf2, [0, -.42, 0]), P(BX(.26, .05, .07), 0xf2c14e, [0, -.08, 0]), P(S(.045, 8, 6), 0xd8262e, [0, .02, 0])); }
  if (k === 'okcu' || k === 'avci' || k === 'yildizok') { const bow = mesh(ortak('asker' + k + 2, () => merge([P(new THREE.TorusGeometry(k === 'yildizok' ? .4 : .32, k === 'yildizok' ? .034 : .025, 5, 14, Math.PI), k === 'yildizok' ? 0xf2c14e : 0x8a5a35, [0, 0, 0], [0, Math.PI / 2, Math.PI / 2])])), MAT); bow.position.set(0, -.25, .05); isaret(bow, k === 'yildizok' ? 'el_yildizok' : 'el_okcu'); hand.add(bow); c.bow = bow; }
  if (k === 'topcu') { const cat = mesh(ortak('asker' + k + 3, () => merge([P(BX(.6, .12, .4), 0x8a5a35, [0, .12, 0]), P(C(.09, .09, .45, 8), 0x5a3a20, [0, .1, .2], [0, 0, Math.PI / 2]), P(BX(.06, .5, .06), 0x7a4e2a, [0, .35, -.1], [-.6, 0, 0]), P(S(.13, 8, 6), 0x3c5daa, [0, .58, -.28])])), MAT); cat.position.set(.55, 0, .1); isaret(cat, 'topcu_mancinik'); c.root.add(cat); c.cat = cat; }
  if (p.length) hand.add(isaret(mesh(ortak('asker' + k + 4, () => merge(p)), MAT), 'el_' + k));
  if (k === 'akinci') c.body.add(isaret(mesh(ortak('asker' + k + 7, () => merge([P(BX(.5, .62, .04), 0xb02a2a, [0, .42, -.3], [.22, 0, 0]), P(S(.05, 6, 4), 0xf2c14e, [.17, .72, -.2]), P(S(.05, 6, 4), 0xf2c14e, [-.17, .72, -.2])])), MAT), 'bos'));
  // asker başlığı
  c.body.add(isaret(mesh(ortak('asker' + k + 5, () => merge(k === 'buyucu' ? [P(C(.42, .44, .04, 18), 0x5a2f9a, [0, 1.24, 0]), P(K(.29, .62, 14), 0x6a3ab4, [0, 1.55, 0], [-.12, 0, 0]), P(T(.29, .03, 5, 16), 0xf2c14e, [0, 1.29, 0], [Math.PI / 2, 0, 0]), P(S(.06, 6, 5), 0xffe27a, [0, 1.86, -.04])] : [P(new THREE.SphereGeometry(.3, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), k === 'akinci' ? 0xb02a2a : k === 'sovalye' ? 0xc4ccd8 : k === 'yildizok' ? 0x2a3a8a : k === 'okcu' ? 0x2f7a3a : k === 'avci' ? 0x5a3a1a : k === 'kazmaci' ? 0xd9a62a : k === 'mizrakli' ? 0xb8862a : 0x9298a2, [0, 1.18, 0], [0, 0, 0], [1.1, .8, 1.1])])), MAT), 'as_' + k));
  if (k === 'sovalye') c.body.add(isaret(mesh(ortak('asker' + k + 8, () => merge([P(K(.07, .42, 7), 0xd8262e, [0, 1.6, -.06], [-.3, 0, 0]), P(T(.31, .035, 5, 18), 0xf2c14e, [0, 1.2, 0], [Math.PI / 2, 0, 0]), P(C(.3, .33, .34, 14), 0xb8c0cc, [0, .5, 0])])), MAT), 'bos'));
  if (k === 'yildizok') c.body.add(isaret(mesh(ortak('asker' + k + 8, () => merge([P(new THREE.OctahedronGeometry(.1, 0), 0xffe27a, [0, 1.5, .02]), P(BX(.5, .6, .04), 0x2a3a8a, [0, .42, -.3], [.2, 0, 0]), P(new THREE.OctahedronGeometry(.07, 0), 0xffe27a, [0, .5, -.36])])), MAT), 'bos'));
  // v100: zırh: omuzluklar, kemer ve tokası, göğüste pati arması
  const zr = k === 'okcu' ? 0x3f8a4a : k === 'avci' ? 0x6a4a2a : 0xa8adb6, zp = [];
  for (const sx of [1, -1]) zp.push(P(new THREE.SphereGeometry(.13, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), zr, [.26 * sx, .7, 0], [0, 0, -.5 * sx], [1, .7, 1.1]), P(T(.13, .015, 4, 12), 0xf2c14e, [.26 * sx, .7, 0], [Math.PI / 2, -.5 * sx, 0]));
  zp.push(P(T(.29, .035, 6, 20), 0x6e4325, [0, .4, 0], [Math.PI / 2, 0, 0], [1, .92, 1]), P(BX(.1, .08, .04), 0xf2c14e, [0, .4, .28]));
  zp.push(P(C(.075, .075, .02, 12), 0xf2c14e, [0, .58, .27], [Math.PI / 2 - .2, 0, 0]), P(S(.022, 6, 4), 0xd8262e, [0, .585, .285]));
  c.body.add(isaret(mesh(ortak('asker' + k + 6, () => merge(zp)), MAT), 'bos'));
  c.arms[0].rotation.order = 'YXZ';
  return c;
}

let _arrow;
export const Army = {
  initArmy() { this.soldiers = []; this.arrows = []; },
  // saldırı başlarken ordu kapılara çıkar
  deploySoldiers(sidesCount) {
    const em = this.emir; this.recallSoldiers(true); if (em === 'ucan') this.emir = em;
    const eco = this.eco, army = eco.army, total = eco.armyCount();
    if (!total) return;
    const rigs = Math.min(MAX_RIGS, total), rep = total / rigs;
    const sides = Object.keys(sidesCount).filter((s) => sidesCount[s] > 0); if (!sides.length) return;
    const all = Object.values(sidesCount).reduce((a, b) => a + b, 0);
    const list = []; for (const [k, n] of Object.entries(army)) { let c = Math.round(n / rep); while (c-- > 0) list.push(k); }
    list.sort((a, b) => (UNITS[a].tank ? -1 : 0) - (UNITS[b].tank ? -1 : 0));
    let si = 0, acc = 0;
    list.forEach((k, i) => {
      const side = sides[si]; acc++; if (acc >= list.length * sidesCount[side] / all && si < sides.length - 1) { si++; acc = 0; }
      const g = this.gate(side), st = eco.unitStats(k), ranged = UNITS[k].range > 2;
      const rig = buildSoldier(k), off = ((i % 5) - 2) * .55;
      // v100: kapıda sıkışmasınlar: yakın dövüşçüler kapının 7 adım ilerisinde, okçular 3,5 adım önünde bekler
      const post = ranged ? V(g.cx + g.nx * 3.5 + g.tx * off * 1.5, 0, g.cz + g.nz * 3.5 + g.tz * off * 1.5) : V(g.cx + g.nx * 7 + g.tx * off * 1.6, 0, g.cz + g.nz * 7 + g.tz * off * 1.6);
      rig.root.position.set(1.2 + rnd(-1, 1), 0, -1.2 + rnd(-1, 1)); this.scene.add(rig.root);
      const rp = Math.max(1, Math.round(rep));
      this.soldiers.push(Object.assign(rig, { k, st, rep: rp, hp: st.hp * rp, maxHp: st.hp * rp, pos: rig.root.position, post, gate: g, route: [V(g.cx - g.nx * 1.5 + g.tx * off * .8, 0, g.cz - g.nz * 1.5 + g.tz * off * .8), V(g.cx + g.tx * off * .5, 0, g.cz + g.tz * off * .5), post], ri: 0, cd: rnd(0, .5), yaw: 0, atk: 0, dead: false, hpEl: null, bekle: i * .09 }));
    });
    this.komutanCikar(sidesCount);
    this._orduYazi = `${total} askerin kapıda`; // saldırı kartında yazar
  },
  // duvarın içinden geçmesinler: kapıdan geç ya da surun köşesinden dolan
  segHitsBox(a, b, F) {
    let t0 = 0, t1 = 1; const dx = b.x - a.x, dz = b.z - a.z;
    for (const [p, q] of [[-dx, a.x - F.x0], [dx, F.x1 - a.x], [-dz, a.z - F.z0], [dz, F.z1 - a.z]]) {
      if (Math.abs(p) < 1e-9) { if (q < 0) return false; continue; }
      const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
    }
    return t0 < t1;
  },
  routeTo(from, to, g) {
    const F0 = this.world.F, F = { x0: F0.x0 + .3, x1: F0.x1 - .3, z0: F0.z0 + .3, z1: F0.z1 - .3 }, m = 1.8;
    const inside = (p) => p.x > F0.x0 && p.x < F0.x1 && p.z > F0.z0 && p.z < F0.z1, lat = () => rnd(-.9, .9);
    const gIn = V(g.cx - g.nx * 1.6 + g.tx * lat(), 0, g.cz - g.nz * 1.6 + g.tz * lat()), gC = V(g.cx + g.tx * lat() * .6, 0, g.cz + g.tz * lat() * .6), gOut = V(g.cx + g.nx * 2.2 + g.tx * lat(), 0, g.cz + g.nz * 2.2 + g.tz * lat());
    if (inside(from) && inside(to)) return [to];
    if (inside(from)) return [gIn, gC, gOut, ...this.routeTo(gOut, to, g)];
    if (inside(to)) return [...this.routeTo(from, gOut, g), gC, gIn, to];
    // ikisi de dışarıda: gerekirse surun köşelerinden dolan
    if (!this.segHitsBox(from, to, F)) return [to];
    const C = [[F0.x0 - m, F0.z0 - m], [F0.x1 + m, F0.z0 - m], [F0.x1 + m, F0.z1 + m], [F0.x0 - m, F0.z1 + m]].map(([x, z]) => V(x, 0, z));
    let best = null, bl = 1e9; const len = (P) => P.reduce((s, p, i) => s + (i ? Math.hypot(p.x - P[i - 1].x, p.z - P[i - 1].z) : 0), 0);
    for (const c of C) if (!this.segHitsBox(from, c, F) && !this.segHitsBox(c, to, F)) { const L = len([from, c, to]); if (L < bl) { bl = L; best = [c, to]; } }
    if (!best) for (let i = 0; i < 4; i++) { const c1 = C[i], c2 = C[(i + 1) % 4], c3 = C[(i + 3) % 4];
      for (const c of [c2, c3]) if (!this.segHitsBox(from, c1, F) && !this.segHitsBox(c, to, F)) { const L = len([from, c1, c, to]); if (L < bl) { bl = L; best = [c1, c, to]; } } }
    return best || [to];
  },
  homeOf(k) { const b = this.eco.done(this.eco.unitHome(k))[0]; if (!b) return V(1.2, 0, -1.2); const p = this.slotPos(b); return V(p.x + rnd(-.8, .8), 0, p.z + 1.6); },
  recallSoldiers(instant) {
    for (const s of this.soldiers || []) { if (instant || s.dead) { this.sil(s.root); s.hpEl?.remove(); } else if (s.kmt && !s.back) { s.back = true; s.route = this.routeTo(s.pos, V(1.2, 0, 2), s.gate); s.ri = 0; } else if (!s.back) { s.back = true; s.route = this.routeTo(s.pos, this.homeOf(s.k), s.gate); s.ri = 0; } }
    if (instant) { this.soldiers = []; this.kmt = null; }
    this.emirH = null; this.emir = null; this.ui.komut?.(false);
  },
  soldierHurt(s, dmg) {
    s.hp -= dmg; s.flash = .1;
    if (s.kmt) { // komutan ölmez: ağır yaralanınca kaleye çekilir
      if (!s.back && s.hp < s.maxHp * .15) { s.back = true; s.ri = 0; s.hp = Math.max(1, s.hp); s.route = this.routeTo(s.pos, V(1.2, 0, 2), s.gate); this.emirH = null; this.ui.toast(`${s.U.ad} yaralandı`, 'Kaleye çekiliyor, askerler kapıya dönüyor', 'img/i-kahraman.png'); }
      if (s.hp <= 0) s.hp = 1; return;
    }
    // ağır yaralı asker ölmeden önce kaleye çekilir: ordu tek baskında erimesin
    if (!s.back && s.hp > 0 && s.hp < s.maxHp * .3) {
      const e = this.eco, rv = e.done('revir')[0], room = rv ? e.revirCap - e.armyCount(e.wounded) : 0;
      s.back = true; s.ri = 0;
      if (room >= 1) { const p = this.slotPos(rv); s.route = this.routeTo(s.pos, V(p.x, 0, p.z + 1.4), s.gate); s.toRevir = true; this.floaters.spawn('Revire gidiyor', V(s.pos.x, 1.4, s.pos.z), '', { life: 1 }); }
      else { s.route = this.routeTo(s.pos, this.homeOf(s.k), s.gate); this.floaters.spawn(rv ? 'Revir dolu!' : 'Geri çekiliyor', V(s.pos.x, 1.4, s.pos.z), rv ? 'crit' : '', { life: 1.2 }); if (rv) this._revirDolu = Date.now(); }
      return;
    }
    if (s.hp <= 0 && !s.dead) {
      s.dead = true; let w = 0, l = 0;
      let kc = 0; for (let i = 0; i < s.rep; i++) { let r = this.eco.hurtUnit(s.k); if (r !== 'yarali' && r !== 'kacti' && this.eco.pinarKurtar()) { this.eco.wounded[s.k] = (this.eco.wounded[s.k] || 0) + 1; r = 'yarali'; } if (r === 'yarali') w++; else if (r === 'kacti') kc++; else l++; }
      const Bl = this.raid?.bil; if (Bl) { if (w) Bl.yarali[s.k] = (Bl.yarali[s.k] || 0) + w; if (l) Bl.kayip[s.k] = (Bl.kayip[s.k] || 0) + l; Bl.kacti += kc; }
      this.floaters.spawn(w ? 'Yaralandı → Revir' : kc ? 'Kaçıp kurtuldu' : 'Asker düştü', V(s.pos.x, 1.4, s.pos.z), w || kc ? 'gain' : 'crit', { life: 1.2 }); if (!w && this.eco.done('revir').length) this._revirDolu = Date.now();
      this.dust(V(s.pos.x, .3, s.pos.z), 10, .6); this.sil(s.root); s.hpEl?.remove(); this.hud();
    }
  },
  // fare askere yakınsa onunla dövüşür (kapıya gitmeden)
  mouseFight(m, dt) {
    m.slowF = 1; if (m.koru && m.state === 'atk') return false; // kapıdaki patron askere bakmaz, kapıyı kırar
    if (!this.soldiers?.length) return false;
    let best = null, bd = 1e9;
    for (const s of this.soldiers) { if (s.dead || s.back) continue; const d = Math.hypot(s.pos.x - m.pos.x, s.pos.z - m.pos.z) - ((s.U || UNITS[s.k]).tank ? -.6 : 0); if (d < bd) { bd = d; best = s; } }
    if (!best || bd > 1.0 + m.r) return false;
    if (m.boss) { const dx = best.pos.x - m.pos.x, dz = best.pos.z - m.pos.z, d = Math.hypot(dx, dz) || 1; if (d < m.r + .5) { best.pos.x += dx / d * (m.r + .5 - d); best.pos.z += dz / d * (m.r + .5 - d); } }
    m.yaw = angDamp(m.yaw, Math.atan2(best.pos.x - m.pos.x, best.pos.z - m.pos.z), 10, dt); m.root.rotation.y = m.yaw;
    m.atkT -= dt;
    if (m.atkT <= 0) { m.atkT = m.st.cd * rnd(.85, 1.15); m.poke = .25; this.soldierHurt(best, Math.round(m.st.dmg * (this.raid?.vur || 1) * (m.tavir === 'avci' ? 1.4 : 1))); this.sfx.play('hit', .12); }
    // vura vura yürür: askerler onu durduramaz, sadece biraz yavaşlatır
    m.slowF = m.boss || m.s0 > 1.3 ? 1 : .55; if (m.pi < this.paths[m.side]?.length || m.state !== 'atk') return false;
    m.poke = Math.max(0, m.poke - dt); const pk = m.poke > 0 ? Math.sin((1 - m.poke / .25) * Math.PI) : 0; m.armR.position.z = .05 + pk * .3;
    m.flash = Math.max(0, m.flash - dt); m.mat.emissiveIntensity = m.flash > 0 ? .45 * Math.min(1, m.flash / .05) : 0;
    m.squash = Math.max(0, m.squash - dt); const q = m.squash / .18; m.root.scale.set(m.s0 * (1 + q * .25), m.s0 * (1 - q * .22), m.s0 * (1 + q * .25));
    m.legs[0].rotation.x = m.legs[1].rotation.x = 0;
    return true;
  },
  updateSoldiers(dt) {
    if (!dt || !this.soldiers?.length) return;
    this.savasPlani(dt); const E = this.emirH, sisK = this.menzilCarpan();
    for (const s of this.soldiers) {
      if (s.dead) continue;
      let U = s.U || UNITS[s.k]; if (sisK < 1 && U.range > 2) U = (this._sisU ??= {})[s.k + (s.kmt ? 'k' : '')] ??= { ...U, range: U.range * sisK };
      let target = null, td = 1e9;
      const melee = U.range < 2 || s.k === 'topcu';
      const bz = this.bossM && !this.bossM.dead ? this.bossM : null;
      const birlikte = E && !s.back && s.ri >= s.route.length && (s.kmt || s.birlik != null);
      if (s.av) { target = s.av; td = Math.hypot(target.pos.x - s.pos.x, target.pos.z - s.pos.z); if (!this.canHit(target, melee, U.digger ? 'kazmaci' : '')) td += 50; }
      else if (birlikte) {
        if (s.kmt) { if (E.m && this.canHit(E.m, melee, 'kazmaci')) { target = E.m; td = Math.hypot(E.m.pos.x - s.pos.x, E.m.pos.z - s.pos.z); } }
        else for (const m of this.mice) { if (!this.canHit(m, melee, U.digger ? 'kazmaci' : '')) continue; let d = Math.hypot(m.pos.x - s.pos.x, m.pos.z - s.pos.z); const kd = Math.hypot(m.pos.x - this.kmt.pos.x, m.pos.z - this.kmt.pos.z); if (kd > U.range + 4.5) continue; if (m === E.m) d *= .6; if (d < td) { td = d; target = m; } }
        if (target) td = Math.hypot(target.pos.x - s.pos.x, target.pos.z - s.pos.z);
      }
      const ucan = !target && !birlikte && this.emir === 'ucan' && !s.back && !s.toRevir && U.range >= 2 ? this.mice.filter((m) => !m.dead && m.st.fly).sort((a, b) => Math.hypot(a.pos.x - s.pos.x, a.pos.z - s.pos.z) - Math.hypot(b.pos.x - s.pos.x, b.pos.z - s.pos.z))[0] : null;
      if (ucan) { target = ucan; td = Math.hypot(ucan.pos.x - s.pos.x, ucan.pos.z - s.pos.z) * .6; }
      else if (!target && !birlikte && !s.back && bz && (this.emir === 'hepsi' || (this.emir === 'topcu' && s.k === 'topcu'))) { target = bz; td = Math.hypot(bz.pos.x - s.pos.x, bz.pos.z - s.pos.z); }
      else if (!target && !birlikte && !s.toRevir) for (const m of this.mice) { if (s.back && Math.hypot(m.pos.x - s.pos.x, m.pos.z - s.pos.z) > U.range + 1.5) continue; if (!this.canHit(m, melee, U.digger ? 'kazmaci' : '')) continue; const d = Math.hypot(m.pos.x - s.post.x, m.pos.z - s.post.z); const ds = Math.hypot(m.pos.x - s.pos.x, m.pos.z - s.pos.z), sky = m.st.fly && !melee ? ds * .6 : ds; if ((d < 9 || (m.st.fly && !melee && ds < U.range + 8)) && sky < td) { td = sky; target = m; } }
      let goal = null, sp = 0;
      if (s.bekle > 0) { s.bekle -= dt; this.animCat(s, dt, 0); continue; }
      if (s.ri < s.route.length) { goal = s.route[s.ri]; if (Math.hypot(goal.x - s.pos.x, goal.z - s.pos.z) < .4) { s.ri++; if (s.back && s.ri >= s.route.length) { if (s.toRevir) { let n = 0; for (let i = 0; i < s.rep; i++) if (this.eco.army[s.k] > 0 && this.eco.armyCount(this.eco.wounded) < this.eco.revirCap) { this.eco.army[s.k]--; this.eco.wounded[s.k]++; n++; } if (n < s.rep) this._revirDolu = Date.now(); } s.dead = true; this.sil(s.root); s.hpEl?.remove(); continue; } } }
      else if (s.av && td > U.range * .9 + target.r) goal = this.yoldan(s, this.kesmeNoktasi(s.av));
      else if (birlikte && !target) { const q = s.kmt ? (E.m ? E.m.pos : E.p) : this.birlikYeri(s); if (Math.hypot(q.x - s.pos.x, q.z - s.pos.z) > (s.kmt ? .4 : .5)) goal = this.yoldan(s, q); }
      else if (target && !s.back && td > U.range * .9 + target.r) goal = this.yoldan(s, target.pos);
      else if (!target && Math.hypot(s.post.x - s.pos.x, s.post.z - s.pos.z) > .4) goal = this.yoldan(s, s.post);
      if (goal) {
        const dx = goal.x - s.pos.x, dz = goal.z - s.pos.z, d = Math.hypot(dx, dz) || 1; sp = Math.min(U.speed * (s.kmt && birlikte ? .8 : s.av ? 1.5 : birlikte && !s.kmt ? 1.35 : 1), d / dt);
        s.pos.x += dx / d * sp * dt; s.pos.z += dz / d * sp * dt; s.yaw = angDamp(s.yaw, Math.atan2(dx, dz), 10, dt);
      }
      // askerler birbirinin içine girmesin
      const kapida = Math.hypot(s.pos.x - s.gate.cx, s.pos.z - s.gate.cz) < 2.8;
      if (!kapida) for (const o of this.soldiers) { if (o === s || o.dead || o.bekle > 0) continue; const ox = s.pos.x - o.pos.x, oz = s.pos.z - o.pos.z, od = Math.hypot(ox, oz); if (od < .55 && od > 1e-4) { s.pos.x += ox / od * (.55 - od) * .5; s.pos.z += oz / od * (.55 - od) * .5; } }
      s.cd -= dt;
      if (target && td <= U.range + target.r) {
        if (target.thief && !target.boss) target.tutT = this.time + .35; // yakalanan hırsız yavaşlar
        if (!goal) s.yaw = angDamp(s.yaw, Math.atan2(target.pos.x - s.pos.x, target.pos.z - s.pos.z), 14, dt);
        if (s.cd <= 0) {
          s.cd = U.cd * rnd(.9, 1.1); s.atk = .3;
          const dmg = Math.max(1, Math.round(s.st.dmg * (U.vs[target.kind] || 1) * Math.sqrt(s.rep) * (this.planBonus || 1)));
          if (U.range > 2) this.shoot(s, target, dmg); else { this.hurt(target, dmg, s.pos, Math.random() < .12, 1, !!s.kmt); this.sfx.play('hit', .1); if (target.st.thorns) this.soldierHurt(s, target.st.thorns); }
        }
      }
      s.atk = Math.max(0, s.atk - dt);
      const a = s.arms[0];
      a.rotation.x = s.atk > 0 ? (U.range > 2 ? -1.5 : -1.6 + (1 - s.atk / .3) * 2.2) : angDamp(a.rotation.x, -.5, 8, dt);
      if (s.sword) s.sword.rotation.x = s.atk > 0 ? 0 : -1.4;
      s.root.rotation.y = s.yaw;
      this.animCat(s, dt, sp / U.speed);
      s.flash = Math.max(0, (s.flash || 0) - dt);
      // can çubuğu
      if (s.hp !== s._hpS) { if (s.hp < (s._hpS ?? s.maxHp)) s.hpT = this.time; s._hpS = s.hp; }
      if (s.hpEl) s.hpEl.style.display = s.hp < s.maxHp && this.time - (s.hpT || 0) < 2.5 ? '' : 'none';
      if (s.hp < s.maxHp && this.time - (s.hpT || 0) < 2.5) {
        if (!s.hpEl) { s.hpEl = document.createElement('div'); s.hpEl.className = 'hpbar mini dost'; s.hpEl.innerHTML = '<i></i>'; this.layer.appendChild(s.hpEl); }
        const p = this.project(V(s.pos.x, 1.3, s.pos.z)); s.hpEl.style.transform = `translate3d(${p.x}px,${p.y}px,0)`; cubuk(s.hpEl.firstChild, s.hp / s.maxHp);
      }
    }
    this.soldiers = this.soldiers.filter((s) => !s.dead);
    this.updateArrows(dt);
  },
  shoot(s, m, dmg) {
    const topcu = s.k === 'topcu';
    _arrow ??= merge([P(C(.015, .015, .5, 4), 0x8a5a35, [0, 0, 0], [Math.PI / 2, 0, 0]), P(K(.04, .1, 4), 0x9298a2, [0, 0, .28], [Math.PI / 2, 0, 0])]);
    const mesh0 = topcu ? yumakB(new THREE.Mesh(this.geo.yarn, this.mat.vc), .15) : isaret(new THREE.Mesh(_arrow, MAT), 'ok');
    if (topcu) mesh0.scale.setScalar(2.2);
    const from = V(s.pos.x, 1.0, s.pos.z), to = V(m.pos.x, .4, m.pos.z), d = from.distanceTo(to);
    mesh0.position.copy(from); this.scene.add(mesh0);
    this.arrows.push({ mesh: mesh0, from, to, t: 0, dur: topcu ? .9 : Math.max(.15, d / 18), h: topcu ? 2.5 + d * .15 : .4 + d * .05, dmg, target: m, splash: UNITS[s.k]?.splash, k: s.k, benim: !!s.kmt });
    this.sfx.play(topcu ? 'throw' : 'swing', .08);
  },
  updateArrows(dt) {
    for (let i = this.arrows.length - 1; i >= 0; i--) {
      const a = this.arrows[i]; a.t += dt; const k = Math.min(1, a.t / a.dur);
      if (!a.splash && a.target && !a.target.dead) a.to.set(a.target.pos.x, .4, a.target.pos.z);
      const prev = a.mesh.position.clone();
      a.mesh.position.lerpVectors(a.from, a.to, k); a.mesh.position.y += Math.sin(k * Math.PI) * a.h;
      if (a.splash) a.mesh.rotation.x += dt * 10; else a.mesh.lookAt(a.mesh.position.clone().multiplyScalar(2).sub(prev));
      if (k >= 1) {
        this.scene.remove(a.mesh); this.arrows.splice(i, 1);
        if (a.splash) {
          this.parts.emit(a.to, { count: 18, color: 0x4a6cc0, speed: 5, life: .5, size: .18, gravity: 7, up: 1.5 }); this.rings.spawn(a.to, 0x8fb2ff, a.splash * 2, .35); this.shake = Math.max(this.shake, .2);
          for (const m of this.mice) if (this.canHit(m, true) && Math.hypot(m.pos.x - a.to.x, m.pos.z - a.to.z) < a.splash + m.r) this.hurt(m, Math.round(a.dmg * (UNITS.topcu.vs[m.kind] || 1)), a.to, false, 1);
        } else if (a.target && !a.target.dead) this.hurt(a.target, a.dmg, a.from, false, .3, a.benim);
      }
    }
  },
};
