// v167: kale yükselirken inşaat sahnesi. Kalenin çevresi tahta iskeleyle sarılır, 5 işçi kedi çalışır (2 usta, 2 taşıyıcı, 1 arabacı).
// At arabası sırayla tuğla ve taş getirir; taşıyıcılar depodan odun ve demir taşır. Hepsi yalnız görüntüdür, süreyi ve kaynağı etkilemez.
import * as THREE from 'three';
import * as M from './models.js?v=171';
import { merge, P, S, C, B, mesh, vcMat } from './models.js?v=171';
import { KEEP } from './data.js?v=171';
import { buildCart, buildWorker } from './buildings3d.js?v=171';
import { PATIKA } from './yerlesim.js?v=171';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), MAT = vcMat(), PI = Math.PI;
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), don = (a, b, k, dt) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * (1 - Math.exp(-k * dt));
const HIZ = 3, ARA = 18, BEKLE = 5; // araba hızı, iki sefer arası, boşaltma süresi (sn)

// w: iskelenin yarı eni, H: kalenin boyu
function iskele(w, H) {
  const p = [], T = [0xd6a35f, 0xc08a50, 0xcb9857, 0xb57f45], h1 = Math.min(1.5, H * .32), k1 = h1 + .12, katN = Math.max(1, Math.min(3, Math.round((H * .66 - k1) / 1.35) + 1)), KAT = Array.from({ length: Math.max(2, katN) }, (_, i) => k1 + i * (katN > 1 ? 1.35 : 1.1)), k2 = KAT[1], ust = KAT[KAT.length - 1] + .75, son = ust - .75, dis = w + .42;
  const kenar = (f) => { for (let q = 0; q < 4; q++) { const a = q * PI / 2, c = Math.cos(a), s = Math.sin(a); f((x, y, z, g, r = [0, 0, 0], renk = T[1]) => p.push(P(B(...g), renk, [x * c + z * s, y, z * c - x * s], [r[0], a, r[2]])), q); } };
  kenar((e, q) => {
    const n = Math.round(w * 2 / .34); for (let i = 0; i < n; i++) { const x = -w + (i + .5) * (w * 2 / n); if (q === 0 && Math.abs(x) < .62) continue; const b = h1 + ((i * 7) % 5 - 2) * .05; e(x, b / 2, w, [w * 2 / n - .035, b, .07], [0, 0, ((i * 3) % 3 - 1) * .02], T[i % 4]); } // alttaki tahta perde
    e(0, h1 * .8, w + .06, [w * 2, .1, .05], undefined, T[3]);
    for (const x of [-w, 0, w]) e(x, ust / 2, dis, [.11, ust, .11], undefined, T[1]); // direkler
    for (const y of KAT) { e(0, y, w + .2, [w * 2 + .9, .07, .52], undefined, T[0]); e(0, y + .42, dis, [w * 2 + .9, .07, .06], undefined, T[2]); } // yürüme katı ve korkuluk
    for (let i = 1; i < KAT.length; i++) { const a0 = KAT[i - 1], b0 = KAT[i], L = Math.hypot(w, b0 - a0), a = Math.atan2(b0 - a0, w) * (i % 2 ? 1 : -1); e(-w / 2, (a0 + b0) / 2, dis + .05, [L, .07, .05], [0, 0, a], T[3]); e(w / 2, (a0 + b0) / 2, dis + .05, [L, .07, .05], [0, 0, -a], T[3]); } // çaprazlar
  });
  // merdiven ve branda
  for (const x of [-w * .62 - .17, -w * .62 + .17]) p.push(P(B(.06, k2 + .5, .06), T[3], [x, (k2 + .3) / 2, w + .72], [-.16, 0, 0])); for (let y = .3; y < k2 + .1; y += .3) p.push(P(B(.34, .05, .05), T[0], [-w * .62, y, w + .72 + (y - (k2 + .3) / 2) * -.16]));
  p.push(P(B(w * .82, k2 - k1 - .5, .03), 0x3f74c9, [w * .5, (k1 + k2) / 2 + .32, dis + .09]), P(B(w * .82, .1, .04), 0xf2e3c0, [w * .5, k2 - .02, dis + .1]), P(B(.03, k2 - k1 - .55, w * .8), 0xe9dcc0, [dis + .09, (k1 + k2) / 2 + .32, -w * .45]));
  // makara kolu
  p.push(P(B(.13, 1.5, .13), T[3], [w + .3, son + .75, w + .3]), P(B(.11, .11, 1.5), T[3], [w + .3, son + 1.42, w + .75]), P(C(.13, .13, .08, 10), 0x5f6570, [w + .3, son + 1.32, w + 1.38], [0, 0, PI / 2]));
  const m = mesh(merge(p), MAT); m.castShadow = true; m.receiveShadow = true; return { m, k1, k2, makara: V(w + .3, son + 1.3, w + 1.38) };
}
const tugla = (x, y, z, n = 3) => { const L = []; for (let k = 0; k < n; k++) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) L.push(P(B(.2, .11, .3), (i + j + k) % 3 ? 0xc4552f : 0xa8431f, [x + (i - 1) * .22, y + .06 + k * .12, z + (j - .5) * .33])); return L; };
const tas = (x, y, z) => [[-.2, .13, -.1, .2], [.16, .14, -.16, .21], [0, .12, .2, .2], [.28, .1, .16, .16], [-.02, .33, 0, .18]].map(([a, b, c, r], i) => P(S(r, 6, 4), [0x9a9ca3, 0xb0b2b8, 0x8e909a][i % 3], [x + a, y + b, z + c]));
const odun = (x, y, z, n = 3) => [[0, 0], [.2, 0], [.1, .17]].slice(0, n).flatMap(([a, b]) => [P(C(.09, .09, .95, 7), 0x9a6234, [x, y + .1 + b, z + a], [0, 0, PI / 2]), P(C(.07, .07, .97, 7), 0xe2b877, [x, y + .1 + b, z + a], [0, 0, PI / 2])]);
const demir = (x, y, z, n = 3) => [[0, 0], [.17, 0], [.085, .12]].slice(0, n).map(([a, b]) => P(B(.62, .1, .14), b ? 0xb9c2cf : 0x8b95a5, [x, y + .06 + b, z + a]));

export const KaleInsaat = {
  kiKur() {
    this.kiSil(); const kutu = new THREE.Box3().setFromObject(this.keep), H = Math.max(2.6, kutu.max.y), buyuk = this.eco.w.castle >= 4, w = Math.min(buyuk ? 2.7 : 2.2, Math.max(1.75, Math.max(kutu.max.x - kutu.min.x, kutu.max.z - kutu.min.z) / 2 * .86)), I = iskele(w, H), g = new THREE.Group(); g.position.set(KEEP.x, 0, KEEP.z); g.add(I.m);
    const kova = mesh(merge([P(C(.012, .012, 1, 4), 0x4a3a28, [0, .6, 0]), P(C(.17, .13, .24, 10), 0x8a5a35, [0, 0, 0]), ...tugla(0, .02, 0, 1).map((q) => ({ ...q, scl: [.6, .6, .6], pos: q.pos.map((v, i) => (i === 1 ? .13 : v * .5)) }))]), MAT); kova.position.copy(I.makara); g.add(kova);
    // malzeme yığını: gelenle büyür, işlendikçe küçülür
    const y0 = V(buyuk ? w * .62 + .35 : -2.35, 0, w + (buyuk ? 1.5 : 1.15)), yigin = {}; [['tugla', tugla(0, 0, 0)], ['tas', tas(0, 0, 0)], ['odun', odun(0, 0, 0)], ['demir', demir(0, 0, 0)]].forEach(([k, L], i) => { const m = mesh(merge(L), MAT); m.position.set(y0.x + (i % 2) * 1.15, 0, y0.z + (i >> 1) * .95); m.userData.k = .6; g.add(m); yigin[k] = m; });
    this.scene.add(g); if (this._keepCol) this._keepCol.r = Math.min(2.6, w + .1);
    const kisi = (tur, x, y, z, yon, ek) => { const c = buildWorker(tur); c.walk = Math.random() * 6; c.phase = Math.random() * 6; c.root.position.set(x, y, z); c.root.rotation.y = yon; this.scene.add(c.root); return { c, ...ek }; };
    const usta = [kisi('madenci', KEEP.x - w * .3, I.k2 + .04, KEEP.z + w + .22, PI, { x0: KEEP.x - w * .85, x1: KEEP.x + w * .5, kat: I.k2 + .04 })];
    if (!this.hafif) usta.push(kisi('oduncu', KEEP.x + w + .22, I.k2 + .04, KEEP.z, -PI / 2, { z0: KEEP.z - w * .7, z1: KEEP.z + w * .7, kat: I.k2 + .04 }));
    const cart = buildCart(); while (cart.userData.load.children.length) { const o = cart.userData.load.children[0]; cart.userData.load.remove(o); M.copeAt(o); } const yuk = { tugla: mesh(merge([...tugla(0, .8, -.2), ...tugla(0, .8, .3, 2)]), MAT), tas: mesh(merge([...tas(0, .78, -.22), ...tas(.02, .78, .26)]), MAT) }; for (const m of Object.values(yuk)) cart.userData.load.add(m);
    this.scene.add(cart); const surucu = kisi('ciftci', 0, 0, 0, 0); this.scene.remove(surucu.c.root); surucu.c.root.position.set(0, .72, .42); surucu.c.legs.forEach((l) => { l.rotation.x = -1.35; }); surucu.c.arms.forEach((a) => { a.rotation.x = -1; }); cart.add(surucu.c.root);
    // araba yolu: pazar yolu, güney patikası, güney kapısı, kalenin önü
    const yol = [...[...(this.world.roadPts || [])].reverse().slice(0, -1).map(([x, z]) => [x, z - .95]), [4, 20.9], ...[...PATIKA].reverse().slice(1), [.5, 6], [KEEP.x - .35, KEEP.z + w + 2.1]], uz = [0]; for (let i = 1; i < yol.length; i++) uz.push(uz[i - 1] + Math.hypot(yol[i][0] - yol[i - 1][0], yol[i][1] - yol[i - 1][1]));
    this.ki = { g, w, I, kova, yigin, usta, cart, yuk, surucu, yol, uz, boy: uz[uz.length - 1], s: uz[uz.length - 1] * .5, dur: 'gel', bek: 0, tur: 'tugla', kapi: false, tasi: [], imza: null, lv: this.keepLv, hafif: this.hafif, y0 };
    yuk.tas.visible = false; for (const [k, tur] of this.hafif ? [['odun', 'yardimci']] : [['odun', 'yardimci'], ['demir', 'sutcu']]) { const t = kisi(tur, 0, 0, 0, 0, { k, dolu: true }); const m = mesh(merge(k === 'odun' ? odun(0, 0, -.1, 3) : demir(0, 0, -.08, 3)), MAT); m.position.set(0, .8, .42); t.c.root.add(m); t.m = m; this.ki.tasi.push(t); }
    this.kiYol();
  },
  kiSil() {
    const q = this.ki; if (!q) return; this.ki = null; this.sil(q.g); this.sil(q.cart); for (const u of [...q.usta, ...q.tasi]) this.sil(u.c.root); if (this._keepCol) this._keepCol.r = 2.2;
  },
  // taşıyıcıların depo ile yığın arasındaki yolu: binaların çevresinden dolanır; yol yoksa arabanın yanından taşırlar
  kiYol() {
    const q = this.ki, b = this.eco.done('depo')[0], hedef = V(KEEP.x + q.y0.x + .4, 0, KEEP.z + q.y0.z + 1.85); q.imza = this.yerImza() + this.world.level; let L = null; if (b) L = this.dolanYol(this.slotPos(b), hedef, 2.4, -.6); if (!L || L.length < 2) L = [V(KEEP.x + .6, 0, KEEP.z + q.w + 2.6), hedef];
    q.ty = L; q.tu = [0]; for (let i = 1; i < L.length; i++) q.tu.push(q.tu[i - 1] + L[i].distanceTo(L[i - 1])); q.tb = q.tu[q.tu.length - 1]; q.tasi.forEach((t, i) => { t.s = q.tb * (i ? .15 : .6); t.yon = 1; t.dolu = true; t.bek = 0; });
  },
  kiNokta(L, U, s) { let i = 0; while (i < U.length - 2 && U[i + 1] < s) i++; const a = L[i], b = L[i + 1], k = Math.max(0, Math.min(1, (s - U[i]) / Math.max(.001, U[i + 1] - U[i]))), X = (p) => (p.isVector3 ? [p.x, p.z] : p), [ax, az] = X(a), [bx, bz] = X(b); return [ax + (bx - ax) * k, az + (bz - az) * k, Math.atan2(bx - ax, bz - az)]; },
  kaleInsaat(dt) {
    const U = this.eco.w.castleUp || this.eco.w.kaleH?.on; if (!U) { if (this.ki) { const q = this.ki; for (let i = 0; i < 6; i++) this.dust(V(KEEP.x + (Math.random() - .5) * 2 * q.w, .4 + Math.random() * 2, KEEP.z + (Math.random() - .5) * 2 * q.w), 4, .7); this.kiSil(); } return; }
    if (!this.keep) return; if (!this.ki || this.ki.lv !== this.keepLv || this.ki.hafif !== this.hafif) this.kiKur();
    const q = this.ki, t = this.time, bitti = !!U.bitti || U.until <= Date.now(), savas = this.raid?.state === 'raid' || !!this.breach, yakin = this.nearCam(KEEP, 15) && !savas;
    q.kapi = false; if (q.imza !== this.yerImza() + this.world.level && !savas) this.kiYol();
    for (const u of q.usta) { const R = u.c.root; R.visible = yakin; if (yakin) this.kiUsta(u, dt, bitti); }
    q.kova.position.y = q.I.makara.y - .75 - (bitti ? 0 : (.5 - .5 * Math.cos(t * .55)) * (q.I.makara.y - 1.1));
    for (const k in q.yigin) { const m = q.yigin[k]; m.userData.k = Math.max(.35, m.userData.k - dt * .006); const s = damp(m.scale.x, m.userData.k * 1.3, 4, dt); m.scale.setScalar(s); }
    this.kiAraba(dt, bitti, savas); for (const c of q.tasi) this.kiTasi(c, dt, bitti, yakin || (!savas && this.nearCam(c.c.root.position, 13)));
  },
  kiUsta(u, dt, bitti) { // biraz çekiç vurur, sonra iskelede yer değiştirir
    const c = u.c, R = c.root, x = u.z0 === undefined, e = x ? 'x' : 'z';
    if (bitti) { this.animWorker(c, dt, false, 'kale'); R.position.y = u.kat + Math.abs(Math.sin(this.time * 5 + c.walk)) * .16; c.arms.forEach((a) => { a.rotation.x = -2.7; }); return; }
    u.is = (u.is ?? 4) - dt; const a = x ? u.x0 : u.z0, b = x ? u.x1 : u.z1; if (u.is <= 0 && u.git === undefined) u.git = a + Math.random() * (b - a);
    if (u.git !== undefined) { const d = u.git - R.position[e]; if (Math.abs(d) < .05) { u.git = undefined; u.is = 4 + Math.random() * 4; } else { R.position[e] += Math.sign(d) * Math.min(Math.abs(d), dt * .8); R.rotation.y = don(R.rotation.y, x ? Math.sign(d) * PI / 2 : d > 0 ? 0 : PI, 8, dt); this.animCat(c, dt, .35); } return; }
    c.legs.forEach((l) => { l.rotation.x = 0; }); R.rotation.y = don(R.rotation.y, x ? PI : -PI / 2, 8, dt); this.animWorker(c, dt, true, 'kale');
  },
  kiTasi(c, dt, bitti, gor) {
    const q = this.ki, R = c.c.root, L = q.ty; R.visible = gor; let yuru = false;
    if (c.bek > 0) c.bek -= dt; else if (!bitti || c.dolu) { yuru = true; c.s += (c.dolu ? 1 : -1) * dt * 1.5;
      if (c.s >= q.tb) { c.s = q.tb; c.dolu = false; c.bek = 1.2; q.yigin[c.k].userData.k = Math.min(1.15, q.yigin[c.k].userData.k + .22); if (gor) this.dust(V(R.position.x, .2, R.position.z), 2, .3); } else if (c.s <= 0) { c.s = 0; c.dolu = true; c.bek = 1.6 + Math.random() * 2; } }
    if (!gor) return; const [x, z, y] = this.kiNokta(L, q.tu, c.s), yon = c.dolu ? y : y + PI, yan = c.dolu ? .24 : -.24; // gidenle dönen çarpışmaz
    R.position.set(x + Math.cos(y) * yan, 0, z - Math.sin(y) * yan); R.rotation.y = don(R.rotation.y, yon, 9, dt); this.animCat(c.c, dt, yuru ? .55 : 0); c.m.visible = c.dolu; if (c.dolu) c.c.arms.forEach((a) => { a.rotation.x = -1.35; });
  },
  kiAraba(dt, bitti, savas) {
    const q = this.ki, c = q.cart, u = c.userData; let yuru = false;
    if (q.dur === 'ara') { q.bek -= dt; if (q.bek <= 0 && !bitti && !savas) { q.dur = 'gel'; q.s = 0; q.tur = q.tur === 'tugla' ? 'tas' : 'tugla'; for (const k in q.yuk) q.yuk[k].visible = k === q.tur; q.yeni = true; } }
    else if (q.dur === 'gel') { yuru = true; q.s += dt * HIZ; if (q.s >= q.boy) { q.s = q.boy; q.dur = 'bosalt'; q.bek = BEKLE; } }
    else if (q.dur === 'bosalt') { q.bek -= dt; if (q.bek < BEKLE * .5 && !q.indi) { q.indi = true; q.yigin[q.tur].userData.k = 1.15; if (this.nearCam(c.position, 14)) this.dust(V(c.position.x + .8, .3, c.position.z), 4, .5); } if (q.bek <= 0) { q.indi = false; q.dur = 'git'; } }
    else { yuru = true; q.s -= dt * HIZ; if (q.s <= 0) { q.dur = 'ara'; q.bek = ARA; } }
    const [x, z, y] = this.kiNokta(q.yol, q.uz, q.s), git = q.dur === 'git', gor = q.dur !== 'ara' && !savas && this.nearCam({ x, z }, 17); c.visible = gor; q.kapi = !savas && q.dur !== 'ara' && Math.hypot(x - .5, z - 7) < 2.6;
    const hedef = git ? y + PI : y; if (q.yeni || !q.kuruldu) { c.rotation.y = hedef; q.yeni = false; q.kuruldu = true; } c.position.set(x, 0, z); if (!gor) return;
    c.rotation.y = don(c.rotation.y, hedef, git && q.s > q.boy - 3 ? 3.2 : 5, dt); c.scale.setScalar(Math.max(.01, Math.min(1, q.s / 2.5))); u.load.visible = !git && !(q.dur === 'bosalt' && q.indi);
    const a = this.time * 9; u.legs.forEach((l, i) => { l.rotation.x = yuru ? Math.sin(a + (i % 2) * PI) * .5 : 0; }); if (yuru) u.wheels.forEach((w) => { w.rotation.x += dt * 6; }); u.horse.position.y = yuru ? Math.abs(Math.sin(a)) * .04 : 0; q.surucu.c.body.rotation.z = yuru ? Math.sin(a * .5) * .05 : 0;
  },
};
