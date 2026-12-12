// Pati Kalesi — ara sıra gelen ziyaretçiler:
// Gelir Uzmanı kedi vergi toplar (ödeyince 10 dk üretim +%10),
// polis kediler işçiler hiç dinlenmeden çalışınca uyarı cezası keser.
import * as THREE from 'three';
import { buildCat, P, S, C, B, K, T, merge, vcMat, mesh } from './models.js?v=40';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (a, b) => a + Math.random() * (b - a);
const TAX_EVERY = [45 * 60, 80 * 60];   // oyun açıkken 45–80 dk'da bir
const OVERWORK = 20 * 60;               // 20 dk boyunca boşta işçi yoksa polis gelir

export const VISITOR = {
  vergi: { ad: 'Gelir Uzmanı Kedi', img: 'img/z-gelir.jpg', sahne: 'img/z-vergi-sahne.jpg' },
  polis: { ad: 'Polis Kediler', img: 'img/z-polis.jpg', sahne: 'img/z-polis-sahne.jpg' },
};

function hat(col, band) { return [P(C(.25, .27, .14, 16), col, [0, 1.36, -.02]), P(C(.3, .3, .03, 16, false, 0, Math.PI), 0x1b1f2e, [0, 1.3, .05], [0, Math.PI / 2, 0]), P(C(.26, .26, .04, 16), band, [0, 1.31, -.02]), P(S(.045, 8, 6), 0xf2c14e, [0, 1.38, .24])]; }

export function buildVisitor(kind) {
  let c, extra = [];
  if (kind === 'vergi') {
    c = buildCat({ fur: 0xf4efe8, furD: 0xd9d2c8, belly: 0xffffff, eye: 0x49b04a, vest: 0x3a2a4f, scale: .95 });
    // siyah saç (kâkül + topuz), şık ceket yakası, inci kolye
    extra.push(P(S(.3, 14, 10), 0x16141a, [0, 1.13, -.06], [0, 0, 0], [1.15, .55, 1.05]), P(S(.14, 10, 8), 0x16141a, [0, 1.12, -.36]), P(S(.11, 10, 8), 0x16141a, [.16, 1.06, .2], [0, 0, 0], [1, .6, .8]), P(S(.11, 10, 8), 0x16141a, [-.16, 1.06, .2], [0, 0, 0], [1, .6, .8]));
    extra.push(P(T(.2, .02, 5, 16), 0xf4efe8, [0, .78, .02], [Math.PI / 2, 0, 0]), P(K(.08, .14, 3), 0xd94a7a, [0, .72, .27], [Math.PI, 0, 0]));
  } else {
    const fem = kind === 'polis-k';
    c = buildCat(fem ? { fur: 0xfbe6c8, belly: 0xffffff, vest: 0x2b55a8, scale: .95 } : { fur: 0x8e909a, furD: 0x666a73, belly: 0xe6e6ea, stripes: true, vest: 0x2b55a8, scale: .95 });
    extra.push(...hat(0x1d2f5e, 0x111111));
    if (fem) extra.push(P(S(.13, 10, 8), 0xf08a2c, [0, 1.05, -.34]), P(S(.1, 8, 6), 0xf08a2c, [0, .88, -.36]), P(S(.12, 8, 6), 0xf08a2c, [.2, 1.12, .12], [0, 0, 0], [.8, .6, .8]), P(S(.12, 8, 6), 0xf08a2c, [-.2, 1.12, .12], [0, 0, 0], [.8, .6, .8]));
    else extra.push(P(S(.12, 8, 6), 0x16141a, [.18, 1.12, .14], [0, 0, 0], [.8, .45, .8]), P(S(.12, 8, 6), 0x16141a, [-.18, 1.12, .14], [0, 0, 0], [.8, .45, .8]));
    extra.push(P(B(.08, .1, .02), 0xf2c14e, [.12, .62, .27]), P(B(.4, .05, .3), 0x111111, [0, .37, 0]));
  }
  const m = mesh(merge(extra), vcMat()); c.body.add(m);
  const hand = c.arms[0].userData.hand;
  if (kind === 'vergi') hand.add(mesh(merge([P(B(.32, .24, .08), 0x5a3a20, [0, -.22, 0]), P(B(.12, .05, .03), 0xc9922a, [0, -.08, 0])]), vcMat()));
  else hand.add(mesh(merge([P(B(.18, .26, .02), 0xf6f6f2, [0, -.2, 0]), P(B(.2, .02, .03), 0x7a4e2a, [0, -.08, 0])]), vcMat()));
  return c;
}

export const Visitors = {
  initVisitors() { this.visitors = []; this.visitBusy = false; },
  updateVisitors(dt) {
    if (!dt || !this.eco) return;
    const w = this.eco.w, v = (w.visit ??= {});
    const busy = this.raid?.state === 'raid' || this.visitBusy || this.placing;
    // ilk ziyaret (eski kayıtlar dahil) birkaç dakika içinde olsun, sonra 45–80 dk'da bir
    v.taxIn ??= rnd(180, 360);
    if (!busy && w.castle >= 2) { v.taxIn -= dt; if (v.taxIn <= 0) { v.taxIn = rnd(...TAX_EVERY); this.callVisitor('vergi'); } }
    // işçiler hiç dinlenmiyorsa yorgunluk birikir
    // dinlenen işçi yok denecek kadar azsa (nüfusun %10'undan az) yorgunluk birikir
    const tired = w.castle >= 2 && this.eco.pop >= 4 && this.eco.free < Math.max(1, Math.round(this.eco.pop * .1));
    v.work = Math.max(0, (v.work || 0) + (tired ? dt : -dt * 3));
    if (!busy && v.work > (v.polisMet ? OVERWORK : 300)) { v.work = 0; v.polisMet = true; this.callVisitor('polis'); }
    for (const g of this.visitors) this.walkVisitor(g, dt);
    this.visitors = this.visitors.filter((g) => !g.gone);
  },
  callVisitor(kind) {
    this.visitBusy = true;
    // yoldan gelir: pazar yolunun doğu ucu → patika → güney kapısı → kalenin önü
    const gs = this.world.gates.find((q) => q.side === 's'), road = [...(this.world.roadPts || [])].reverse();
    const pat = [[-1.4, 20.2], [-2.8, 16.4], [-3.2, 13.2], [-2.6, 10.2], [-.4, 8.8]];
    const route = [...road.map(([x, z]) => V(x, 0, z)), ...pat.map(([x, z]) => V(x, 0, z))];
    if (gs) route.push(V(gs.cx, 0, gs.cz + 1.4), V(gs.cx, 0, gs.cz - 1.8));
    route.push(V(1.2 + rnd(-.4, .4), 0, 1.6));
    const start = route.shift();
    const kinds = kind === 'polis' ? ['polis-e', 'polis-k'] : ['vergi'];
    const group = { kind, members: [] };
    kinds.forEach((k, i) => {
      const r = buildVisitor(k); r.root.position.set(start.x + i * .8, 0, start.z + i * .6); this.scene.add(r.root);
      group.members.push(Object.assign(r, { start: V(start.x + i * .8, 0, start.z + i * .6), pos: r.root.position, route: route.map((p) => V(p.x + i * .7, 0, p.z + i * .2)), ri: 0, yaw: Math.PI, walk: 0 }));
    });
    group.state = 'in'; this.visitors.push(group);
    this.ui.banner(kind === 'vergi' ? 'Gelir Uzmanı geliyor!' : 'Polis geliyor!', kind === 'vergi' ? 'Vergi zamanı' : 'İşçiler çok yoruldu', VISITOR[kind].img, true);
  },
  walkVisitor(g, dt) {
    let arrived = true;
    for (const m of g.members) {
      const t = m.route[m.ri];
      if (!t) { this.animCat(m, dt, 0); continue; }
      arrived = false;
      const dx = t.x - m.pos.x, dz = t.z - m.pos.z, d = Math.hypot(dx, dz), sp = Math.min(3.4, d / dt);
      if (d < .2) { m.ri++; continue; }
      m.pos.x += dx / d * sp * dt; m.pos.z += dz / d * sp * dt; m.yaw = Math.atan2(dx, dz); m.root.rotation.y = m.yaw;
      this.animCat(m, dt, sp / 2.6);
    }
    if (!arrived) return;
    if (g.state === 'in') { g.state = 'talk'; for (const m of g.members) { m.yaw = Math.atan2(this.king.pos.x - m.pos.x, this.king.pos.z - m.pos.z); m.root.rotation.y = m.yaw; } this.visitTalk(g); }
    else if (g.state === 'out') { for (const m of g.members) this.scene.remove(m.root); g.gone = true; this.visitBusy = false; }
  },
  visitLeave(g) {
    g.state = 'out';
    for (const m of g.members) { m.route = [...m.route].reverse().slice(1).concat([m.start]); m.ri = 0; }
  },
  visitTalk(g) {
    const e = this.eco;
    if (g.kind === 'vergi') {
      const n = e.taxAmount();
      this.ui.modal({ title: 'Vergi zamanı!', img: VISITOR.vergi.sahne, text: `Gelir Uzmanı kedi krallığın hesaplarını inceledi. Bu dönemin vergisi ${n} konserve. Vergisini zamanında ödeyen krallığa teşvik var: 10 dakika boyunca tüm üretim %10 hızlı!`,
        btn: `Öde (${n} konserve)`, onBtn: () => { const p = e.payTax(Date.now()); this.sfx.play('pay'); this.floaters.spawn(`-${p} konserve`, V(this.king.pos.x, 1.8, this.king.pos.z), 'crit', { life: 1.4 }); this.ui.banner('Vergi ödendi', 'Teşvik: 10 dk üretim +%10'); this.hud(true); this.visitLeave(g); this.ui.save?.(); },
        btn2: 'İtiraz et 😼', onBtn2: () => { const p = Math.min(e.res.konserve, Math.round(e.taxAmount() * 1.5)); e.res.konserve -= p; this.sfx.play('lose'); this.ui.banner('İtiraz reddedildi!', `Gecikme cezasıyla ${p} konserve alındı`); this.hud(true); this.visitLeave(g); this.ui.save?.(); } });
    } else {
      const n = e.fineAmount();
      this.ui.modal({ title: 'Polis uyarısı!', img: VISITOR.polis.sahne, text: `Kral Tekir, işçilerin uzun zamandır hiç dinlenmeden çalışıyor! Bu seferlik uyarı cezası ${n} konserve. İşçilerine mola ver: işçilerin en az %10'u boşta dinlensin (Kedi Evi kur ya da yükselt, bazı binalardan işçi çek).`,
        btn: `Cezayı öde (${n})`, onBtn: () => { const p = e.payFine(); this.sfx.play('pay'); this.floaters.spawn(`-${p} konserve`, V(this.king.pos.x, 1.8, this.king.pos.z), 'crit', { life: 1.4 }); this.hud(true); this.visitLeave(g); this.ui.save?.(); } });
    }
  },
};
