// Pati Kalesi — ara sıra gelen ziyaretçiler:
// Gelir Uzmanı kedi vergi toplar (ödeyince 10 dk üretim +%10),
// polis kediler işçiler hiç dinlenmeden çalışınca uyarı cezası keser.
import * as THREE from 'three';
import { isaret } from './blender3d.js?v=198';
import { PATIKA } from './yerlesim.js?v=198';
import { buildCat, P, S, C, B, K, T, merge, vcMat, mesh } from './models.js?v=198';
import { RES } from './data.js?v=198';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (a, b) => a + Math.random() * (b - a);
const TAX_EVERY = [45 * 60, 80 * 60];   // oyun açıkken 45–80 dk'da bir
const OVERWORK = 20 * 60;               // 20 dk boyunca boşta işçi yoksa polis gelir

export const VISITOR = {
  vergi: { ad: 'Gelir Uzmanı Kedi', img: 'img/z-gelir.jpg', sahne: 'img/z-vergi-sahne.jpg' },
  polis: { ad: 'Polis Kediler', img: 'img/z-polis.jpg', sahne: 'img/z-polis-sahne.jpg' },
  posta: { ad: 'Postacı Pamukçuk', img: 'img/z-posta.jpg', sahne: 'img/z-posta-sahne.jpg' },
  ozan: { ad: 'Gezgin Ozan Mırnav', img: 'img/z-ozan.jpg', sahne: 'img/z-ozan-sahne.jpg' },
};

function hat(col, band) { return [P(C(.25, .27, .14, 16), col, [0, 1.36, -.02]), P(C(.3, .3, .03, 16, false, 0, Math.PI), 0x1b1f2e, [0, 1.3, .05], [0, Math.PI / 2, 0]), P(C(.26, .26, .04, 16), band, [0, 1.31, -.02]), P(S(.045, 8, 6), 0xf2c14e, [0, 1.38, .24])]; }

export function buildVisitor(kind) {
  let c, extra = [];
  if (kind === 'vergi') {
    c = buildCat({ fur: 0xf4efe8, furD: 0xd9d2c8, belly: 0xffffff, eye: 0x49b04a, vest: 0x3a2a4f, scale: .95 });
    // siyah saç (kâkül + topuz), şık ceket yakası, inci kolye
    extra.push(P(S(.3, 14, 10), 0x16141a, [0, 1.13, -.06], [0, 0, 0], [1.15, .55, 1.05]), P(S(.14, 10, 8), 0x16141a, [0, 1.12, -.36]), P(S(.11, 10, 8), 0x16141a, [.16, 1.06, .2], [0, 0, 0], [1, .6, .8]), P(S(.11, 10, 8), 0x16141a, [-.16, 1.06, .2], [0, 0, 0], [1, .6, .8]));
    extra.push(P(T(.2, .02, 5, 16), 0xf4efe8, [0, .78, .02], [Math.PI / 2, 0, 0]), P(K(.08, .14, 3), 0xd94a7a, [0, .72, .27], [Math.PI, 0, 0]));
  } else if (kind === 'posta') {
    c = buildCat({ fur: 0xc9c9cf, furD: 0x8e909a, belly: 0xffffff, vest: 0x2f7a3a, scale: .9 });
    // postacı şapkası, çanta, omzunda güvercin
    extra.push(...hat(0x2f7a3a, 0xf2c14e), P(B(.34, .3, .14), 0x8a5a35, [.28, .45, .05], [0, 0, -.2]), P(B(.36, .06, .16), 0x6e4325, [.28, .6, .05], [0, 0, -.2]), P(T(.33, .02, 4, 14), 0x6e4325, [0, .72, 0], [Math.PI / 2, .5, 0]));
    extra.push(P(S(.11, 10, 8), 0xd9dbe2, [-.24, 1.1, 0], [0, 0, 0], [1, .9, 1.3]), P(S(.07, 8, 6), 0x9fa6b8, [-.24, 1.2, .08]), P(K(.025, .06, 5), 0xf2a23c, [-.24, 1.19, .16], [Math.PI / 2, 0, 0]), P(B(.03, .06, .12), 0x7a8296, [-.24, 1.12, -.12], [.4, 0, 0]));
  } else if (kind === 'ozan') {
    c = buildCat({ fur: 0x5a3a20, furD: 0x3a2412, belly: 0xe8c79a, vest: 0x8a1e3a, stripes: true, scale: .92 });
    // keçe külah, uzun atkı
    extra.push(P(K(.22, .42, 12), 0x8a5a35, [0, 1.45, -.02]), P(C(.26, .26, .05, 14), 0x6e4325, [0, 1.25, -.02]), P(B(.12, .5, .04), 0xd94a2a, [.16, .6, .22], [0, 0, .15]));
  } else {
    const fem = kind === 'polis-k';
    c = buildCat(fem ? { fur: 0xfbe6c8, belly: 0xffffff, vest: 0x2b55a8, scale: .95 } : { fur: 0x8e909a, furD: 0x666a73, belly: 0xe6e6ea, stripes: true, vest: 0x2b55a8, scale: .95 });
    extra.push(...hat(0x1d2f5e, 0x111111));
    if (fem) extra.push(P(S(.13, 10, 8), 0xf08a2c, [0, 1.05, -.34]), P(S(.1, 8, 6), 0xf08a2c, [0, .88, -.36]), P(S(.12, 8, 6), 0xf08a2c, [.2, 1.12, .12], [0, 0, 0], [.8, .6, .8]), P(S(.12, 8, 6), 0xf08a2c, [-.2, 1.12, .12], [0, 0, 0], [.8, .6, .8]));
    else extra.push(P(S(.12, 8, 6), 0x16141a, [.18, 1.12, .14], [0, 0, 0], [.8, .45, .8]), P(S(.12, 8, 6), 0x16141a, [-.18, 1.12, .14], [0, 0, 0], [.8, .45, .8]));
    extra.push(P(B(.08, .1, .02), 0xf2c14e, [.12, .62, .27]), P(B(.4, .05, .3), 0x111111, [0, .37, 0]));
  }
  const m = isaret(mesh(merge(extra), vcMat()), 'zi_' + kind); c.body.add(m);
  const hand = c.arms[0].userData.hand;
  if (kind === 'vergi') hand.add(isaret(mesh(merge([P(B(.32, .24, .08), 0x5a3a20, [0, -.22, 0]), P(B(.12, .05, .03), 0xc9922a, [0, -.08, 0])]), vcMat()), 'ze_vergi'));
  else if (kind === 'posta') hand.add(isaret(mesh(merge([P(B(.22, .15, .02), 0xfff6e0, [0, -.2, 0]), P(C(.03, .03, .02, 8), 0xd9343c, [0, -.2, .02], [Math.PI / 2, 0, 0])]), vcMat()), 'ze_posta'));
  else if (kind === 'ozan') hand.add(isaret(mesh(merge([P(S(.13, 10, 8), 0xb5773a, [0, -.22, .05], [0, 0, 0], [1, 1.25, .55]), P(B(.04, .55, .03), 0x6e4325, [0, .1, .05]), P(C(.03, .03, .02, 8), 0x2a1a10, [0, -.2, .12], [Math.PI / 2, 0, 0])]), vcMat()), 'ze_ozan'));
  else hand.add(isaret(mesh(merge([P(B(.18, .26, .02), 0xf6f6f2, [0, -.2, 0]), P(B(.2, .02, .03), 0x7a4e2a, [0, -.08, 0])]), vcMat()), 'ze_polis'));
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
    // Postacı (kraliyet mektubu) ve Gezgin Ozan
    v.postIn ??= rnd(600, 1200); v.ozanIn ??= rnd(900, 1800);
    if (!busy && w.castle >= 3 && !w.mektup) { v.postIn -= dt; if (v.postIn <= 0) { v.postIn = rnd(40 * 60, 70 * 60); this.callVisitor('posta'); } }
    else if (!busy && w.castle >= 2) { v.ozanIn -= dt; if (v.ozanIn <= 0) { v.ozanIn = rnd(30 * 60, 60 * 60); this.callVisitor('ozan'); } }
    for (const g of this.visitors) this.walkVisitor(g, dt);
    this.visitors = this.visitors.filter((g) => !g.gone);
  },
  callVisitor(kind) {
    this.visitBusy = true;
    // yoldan gelir: pazar yolunun doğu ucu → patika → güney kapısı → kalenin önü
    const gs = this.world.gates.find((q) => q.side === 's'), road = [...(this.world.roadPts || [])].reverse().slice(4);
    const pat = [...PATIKA].reverse().slice(1, -1);
    const route = [...road.map(([x, z]) => V(x, 0, z)), ...pat.map(([x, z]) => V(x, 0, z))];
    if (gs) route.push(V(gs.cx, 0, gs.cz + 1.4), V(gs.cx, 0, gs.cz - 1.8));
    route.push(V(1.2 + rnd(-.4, .4), 0, 1.6));
    const start = route.shift();
    const kinds = kind === 'polis' ? ['polis-e', 'polis-k'] : [kind];
    const group = { kind, members: [] };
    kinds.forEach((k, i) => {
      const r = buildVisitor(k); r.root.position.set(start.x + i * .8, 0, start.z + i * .6); this.scene.add(r.root);
      group.members.push(Object.assign(r, { start: V(start.x + i * .8, 0, start.z + i * .6), pos: r.root.position, route: route.map((p) => V(p.x + i * .7, 0, p.z + i * .2)), ri: 0, yaw: Math.PI, walk: 0 }));
    });
    group.state = 'in'; this.visitors.push(group);
    const T = { vergi: ['Gelir Uzmanı geliyor!', 'Vergi zamanı'], polis: ['Polis geliyor!', 'İşçiler çok yoruldu'], posta: ['Postacı geliyor!', 'Saraydan bir mektup var'], ozan: ['Gezgin Ozan geldi!', 'Meydanda türkü çalacak'] }[kind];
    this.ui.toast(T[0], T[1], VISITOR[kind].img);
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
    else if (g.state === 'out') { for (const m of g.members) this.sil(m.root); g.gone = true; this.visitBusy = false; }
  },
  visitLeave(g) {
    g.state = 'out';
    for (const m of g.members) { m.route = [...m.route].reverse().slice(1).concat([m.start]); m.ri = 0; }
  },
  visitTalk(g) {
    const e = this.eco;
    if (g.kind === 'vergi') {
      const n = e.taxAmount();
      this.ui.modal({ title: 'Vergi zamanı!', vid: 'vergi', tek: true, text: `Gelir Uzmanı kedi krallığın hesaplarını inceledi. Bu dönemin vergisi ${n} konserve. Vergisini zamanında ödeyen krallığa teşvik var: 10 dakika boyunca tüm üretim %10 hızlı!`,
        btn: `Öde (${n} konserve)`, onBtn: () => { const p = e.payTax(Date.now()); this.sfx.play('pay'); this.floaters.spawn(`-${p} konserve`, V(this.king.pos.x, 1.8, this.king.pos.z), 'crit', { life: 1.4 }); this.ui.banner('Vergi ödendi', 'Teşvik: 10 dk üretim +%10'); this.hud(true); this.visitLeave(g); this.ui.save?.(); },
        btn2: 'İtiraz et 😼', onBtn2: () => { const p = Math.min(e.res.konserve, Math.round(e.taxAmount() * 1.5)); e.res.konserve -= p; e.yaz('konserve', p, 'Ceza'); this.sfx.play('lose'); this.ui.banner('İtiraz reddedildi!', `Gecikme cezasıyla ${p} konserve alındı`); this.hud(true); this.visitLeave(g); this.ui.save?.(); } });
    } else if (g.kind === 'posta') {
      const L = e.newLetter(Date.now()), list = Object.entries(L.items).map(([k, n]) => `${n} ${RES[k].ad.toLowerCase()}`).join(', ');
      this.ui.modal({ title: 'Kraliyet mektubu!', vid: 'posta', tek: true, text: `Komşu krallığın sarayı acil sipariş veriyor: ${list}. 2 saatin var! Ödül: ${L.r.konserve} konserve, 2 altın anahtar, 4 kahraman parçası ve 1 saatlik hızlandırma. Sipariş panosunda en üstte durur.`,
        btn: 'Kabul et', onBtn: () => { e.w.mektup = L; this.sfx.play('levelup'); this.ui.toast('Mektup kabul edildi', 'Sipariş panosunun en üstünde · 2 saat', VISITOR.posta.img, () => this.ui.panel?.('siparis')); this.visitLeave(g); this.ui.save?.(); },
        btn2: 'Şimdi olmaz', onBtn2: () => this.visitLeave(g) });
    } else if (g.kind === 'ozan') {
      const tip = 50 * Math.max(1, e.w.castle);
      this.sfx.play('happy');
      this.ui.modal({ title: 'Gezgin Ozan Mırnav', vid: 'ozan', text: `Ozan bağlamasını akort etti: "Krallığın şanına bir türkü çalayım mı?" Bahşiş verirsen türkü bütün krallığa yayılır: işçiler 10 dakika boyunca %25 daha hızlı çalışır!`,
        btn: `Bahşiş ver (${tip} konserve)`, onBtn: () => { if (e.res.konserve < tip) { this.ui.toast('Konserve yetmiyor'); this.visitLeave(g); return; } e.res.konserve -= tip; e.yaz('konserve', tip, 'Ozana bahşiş'); (e.w.buffs ??= {}).ozan = Date.now() + 10 * 60e3; this.sfx.play('win'); this.ui.toast('Türkü başladı! 🎶', '10 dakika boyunca üretim +%25', VISITOR.ozan.img); this.hud(true); this.visitLeave(g); this.ui.save?.(); },
        btn2: 'Teşekkürler', onBtn2: () => this.visitLeave(g) });
    } else {
      const n = e.fineAmount();
      this.ui.modal({ title: 'Polis uyarısı!', vid: 'polis', text: `Kral Tekir, işçilerin uzun zamandır hiç dinlenmeden çalışıyor! Bu seferlik uyarı cezası ${n} konserve. İşçilerine mola ver: işçilerin en az %10'u boşta dinlensin (Kedi Evi kur ya da yükselt, bazı binalardan işçi çek).`,
        btn: `Cezayı öde (${n})`, onBtn: () => { const p = e.payFine(); this.sfx.play('pay'); this.floaters.spawn(`-${p} konserve`, V(this.king.pos.x, 1.8, this.king.pos.z), 'crit', { life: 1.4 }); this.hud(true); this.visitLeave(g); this.ui.save?.(); } });
    }
  },
};
