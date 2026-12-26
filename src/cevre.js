// v168: bina aralarına taş patika, çiçek ve yeşillik. Binaların o anki yerine göre çizilir, bina taşınınca yeniden kurulur.
// Hepsi iki parça halinde birleşir (yol ve bitki), her karede iş yapmaz.
import * as THREE from 'three';
import { merge, P, B, C, mesh, vcMat } from './models.js?v=170';
import { BOY, grup, yolUzak, KALE_ALAN, kimlik } from './yerlesim.js?v=170';
import { REGIONS, ESER_YERI, OYUN_YERI } from './data.js?v=170';
const MAT = vcMat(), CICEK = [0xffffff, 0xffd84a, 0xff7fae, 0xb58cff, 0xff6a5a, 0x7fc8ff];
const S = (r, a = 6, b = 4) => new THREE.SphereGeometry(r, a, b), K = (r, h) => new THREE.ConeGeometry(r, h, 3, 1, true);
const uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), parca = (x, z, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, k = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a.x - dx * k, z - a.z - dz * k); };

// hangi iki bina arasında yol olacak: herkes en yakınına bağlanır, çok yakın olanlar da kendi aralarında
export function patikaAglari(L, kapali) {
  const E = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], d = uz(a, b), ara = d - a.r - b.r; if (ara > 6.5) continue; if (L.some((o) => o !== a && o !== b && parca(o.x, o.z, a, b) < o.r + .45) || kapali(a, b)) continue; E.push({ a, b, ara }); }
  E.sort((x, y) => x.ara - y.ara); const kok = new Map(L.map((o) => [o, o])), bul = (o) => { while (kok.get(o) !== o) o = kok.get(o); return o; }, D = new Map(L.map((o) => [o, 0])), out = [];
  for (const q of E) { const x = bul(q.a), y = bul(q.b); if (x !== y) kok.set(x, y); else if (q.ara > 3.6 || D.get(q.a) > 2 || D.get(q.b) > 2) continue; D.set(q.a, D.get(q.a) + 1); D.set(q.b, D.get(q.b) + 1); out.push(q); } return out;
}

export const Cevre = {
  cevreTick() {
    if (this.time < (this._cvT || 0) || this.raid?.state === 'raid' || this.placing) return; this._cvT = this.time + 1.5; const w = this.eco.w, k = `${this.yerImza()}|${w.bld.filter((b) => b.lv > 0).length}|${w.castle}|${(w.regions || []).length}|${this.hafif}`; if (k === this._cvK) return; this._cvK = k; this.cevreKur();
  },
  cevreSil() { for (const m of this._cv || []) { this.scene.remove(m); m.geometry.dispose(); } this._cv = null; this._cvK = null; },
  cevreKur() {
    const k0 = this._cvK; this.cevreSil(); this._cvK = k0; const e = this.eco, w = e.w, F = KALE_ALAN[3];
    let s = 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const L = w.bld.filter((b) => b.lv > 0 && !['kale', 'kule'].includes(grup(b.t)) && !['depo', 'liman', 'balikci', 'gozlem'].includes(b.t)).map((b) => { const p = this.slotPos(b); return { x: p.x, z: p.z, r: BOY[b.t] || 1.3, t: b.t, id: kimlik(b) }; });
    const bolge = (x, z) => Object.keys(REGIONS).some((id) => { const q = REGIONS[id].box; return !e.regionOpen(id) && x > q[0] && x < q[2] && z > q[1] && z < q[3]; }), su = (x, z, p = 0) => ((x - 4) / (6.3 + p)) ** 2 + ((z - 14) / (4.7 + p)) ** 2 < 1 || ((x - 1) / (12.5 + p)) ** 2 + ((z - 43.5) / (7.6 + p)) ** 2 < 1 || z > 47;
    const olmaz = (x, z) => (x > F.x0 - .9 && x < F.x1 + .9 && z > F.z0 - .9 && z < F.z1 + .9) || su(x, z) || Math.hypot(x - 14, z - 15) < 5.4 || bolge(x, z), yapi = [...Object.values(ESER_YERI), OYUN_YERI];
    const N = patikaAglari(L, (a, b) => { for (let t = .1; t < 1; t += .1) if (olmaz(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t)) return true; return false; }), T = [], G = [], nok = [];
    // kervansaraydan kuzey yoluna geniş yol
    const kv = L.find((o) => o.t === 'kervansaray'), Y = N.map(({ a, b }) => { const d = uz(a, b), ux = (b.x - a.x) / d, uz_ = (b.z - a.z) / d, e1 = (R() - .5) * .9; return { P: [[a.x + ux * a.r * .9, a.z + uz_ * a.r * .9], [(a.x + b.x) / 2 - uz_ * e1, (a.z + b.z) / 2 + ux * e1], [b.x - ux * b.r * .9, b.z - uz_ * b.r * .9]], g: 1, uc: [a, b] }; });
    if (kv) { let en = null, ed = 13; for (let i = 0; i < 48; i++) for (let q = 1; q < 11; q += .5) { const a = i / 48 * 6.283, x = kv.x + Math.sin(a) * (kv.r + q), z = kv.z + Math.cos(a) * (kv.r + q); if (yolUzak(x, z, 0) < .8 && q + (Math.cos(a) < .2 ? 2 : 0) < ed && !L.some((o) => o !== kv && parca(o.x, o.z, kv, { x, z }) < o.r + .8)) { ed = q + (Math.cos(a) < .2 ? 2 : 0); en = { x, z }; } } if (en) { const d = uz(kv, en), ux = (en.x - kv.x) / d, uz_ = (en.z - kv.z) / d; Y.push({ P: [[kv.x + ux * kv.r, kv.z + uz_ * kv.r], [(kv.x + en.x) / 2, (kv.z + en.z) / 2 + .4], [en.x, en.z]], g: 2, uc: [kv] }); } }
    const RENK = [0xcfc3a8, 0xbfb296, 0xd8cdb4, 0xb3a78d], engel = this.world.colliders.filter((c) => !c.box && c.r < 1.6), dolu = (x, z, p) => engel.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + p);
    for (const { P: [a, m, b], g, uc } of Y) {
      const boy = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(boy / .58));
      for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, x = u * u * a[0] + 2 * u * t * m[0] + t * t * b[0], z = u * u * a[1] + 2 * u * t * m[1] + t * t * b[1], dx = 2 * u * (m[0] - a[0]) + 2 * t * (b[0] - m[0]), dz = 2 * u * (m[1] - a[1]) + 2 * t * (b[1] - m[1]), h = Math.hypot(dx, dz) || 1, nx = -dz / h, nz = dx / h, yon = Math.atan2(dx, dz); nok.push([x, z]);
        const sira = g === 2 ? [-.72, -.24, .24, .72] : [-.27, .27]; for (const o of sira) { const px = x + nx * o + (R() - .5) * .07, pz = z + nz * o + (R() - .5) * .07 + (o > 0 ? .12 : 0) * dz / h; if (yolUzak(px, pz, 0) < 1.15 || olmaz(px, pz) || dolu(px, pz, .1)) continue; T.push(P(B(.45 + R() * .06, .05, .47 + R() * .07), RENK[Math.floor(R() * 4)], [px, .022 + R() * .008, pz], [0, yon + (R() - .5) * .22, 0])); }
        // iki yana çiçek öbeği, çalı, ot
        if (this.hafif && i % 3) continue; if (R() > (g === 2 ? .8 : .62)) continue; const y = R() < .5 ? -1 : 1, o = (g === 2 ? 1.25 : .78) + R() * .35, px = x + nx * o * y, pz = z + nz * o * y; if (yolUzak(px, pz, 0) < 1.7 || olmaz(px, pz) || dolu(px, pz, .25) || uc.some((q) => Math.hypot(q.x - px, q.z - pz) < q.r + .15) || L.some((q) => Math.hypot(q.x - px, q.z - pz) < q.r + .1) || yapi.some((q) => Math.hypot(q[0] - px, q[1] - pz) < 2.1)) continue;
        this.cevreBitki(G, px, pz, R); }
    }
    // büyük kervansarayın çevresine çit ve ağaççık
    if (kv) for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, x = kv.x + Math.sin(a) * (kv.r + .55), z = kv.z + Math.cos(a) * (kv.r + .55); if (Math.cos(a) > .93 || olmaz(x, z) || yolUzak(x, z, 0) < 1.7 || nok.some((q) => Math.hypot(q[0] - x, q[1] - z) < .95) || L.some((q) => q !== kv && Math.hypot(q.x - x, q.z - z) < q.r + .35)) continue; if (i % 4 === 0) G.push(P(C(.05, .07, .5, 6), 0x7a5230, [x, .25, z]), P(S(.33, 7, 5), 0x4f9a35, [x, .72, z], [0, 0, 0], [1, 1.15, 1]), P(S(.2, 7, 5), 0x66b545, [x + .1, .95, z + .08])); else this.cevreBitki(G, x, z, R, i % 2); }
    // haritanın dört köşesi ayrı parça: ekranda görünmeyen köşe çizilmez
    this._cv = []; const kos = new Map(); for (const g of [...T, ...G]) { const k = `${g.pos[0] > 4}${g.pos[2] > 0}`; if (!kos.has(k)) kos.set(k, []); kos.get(k).push(g); }
    for (const L4 of kos.values()) { const m = mesh(merge(L4), MAT, false); m.receiveShadow = true; this.scene.add(m); this._cv.push(m); }
    this._cvSay = { yol: Y.length, tas: T.length, bitki: G.length };
  },
  cevreBitki(G, x, z, R, tur = R() < .3 ? 1 : 0) {
    if (tur) { const r = .2 + R() * .12; G.push(P(S(r, 7, 4), 0x4c9433, [x, r * .7, z], [0, 0, 0], [1.15, .9, 1]), P(S(r * .7, 6, 3), 0x62ad42, [x + r * .55, r * .75, z + r * .4])); const c = CICEK[Math.floor(R() * 6)]; for (let i = 0; i < 3; i++) G.push(P(S(.05, 4, 2), c, [x + (R() - .5) * r * 1.5, r * 1.35 + R() * .06, z + (R() - .2) * r])); return; }
    const c = CICEK[Math.floor(R() * 6)], n = 3 + Math.floor(R() * 3); for (let i = 0; i < n; i++) { const a = R() * 6.28, d = R() * .24, h = .15 + R() * .14, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; G.push(P(K(.035, h, 4), 0x5fa038, [px, h / 2, pz]), P(S(.075, 5, 2), c, [px, h + .02, pz], [0, R() * 3, 0], [1, .6, 1]), P(S(.035, 4, 2), c === 0xffd84a ? 0xb8651c : 0xffcf3a, [px, h + .06, pz])); }
  },
};
