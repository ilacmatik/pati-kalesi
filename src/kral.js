// v161: kralı yürütme. Yürüme tuşu gizlidir; krala dokununca çıkar. Kral seçiliyken boş yere dokununca oraya yürür.
// Harita kaydırılınca ya da bir süre kullanılmayınca tuş yine gizlenir: gezerken yanlışlıkla basılmaz.
import * as THREE from 'three';
import { HARITA } from './data.js?v=174';
const $ = (id) => document.getElementById(id), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const BEKLE = 14;

export const Kral = {
  kralSecim(on) {
    on = !!on && !this.over; if (this.kralSec === on) return; this.kralSec = on; this._ksT = this.time; $('joy')?.classList.toggle('uyku', !on); document.body.classList.toggle('kral-secili', on);
    if (!on) { if (this.joy) { this.joy = null; this.input.x = this.input.y = 0; $('joy').classList.add('idle'); } return; }
    this.sfx.play('pop'); this.camFree = false; this.rings.spawn(this.king.pos, 0xffd23c, 1.7, .4); this.kralYuz();
    const w = this.eco?.w; if (w && (w.kralIpucu || 0) < 2) { w.kralIpucu = 2; this.ui.toast('👑 Kral seçildi', 'Boş bir yere dokun, oraya yürür. Soldaki tuşla da sürebilirsin', 'img/portre-kararli.jpg'); this.ui.save?.(); }
  },
  // ekranda krala dokunuldu mu?
  kralDokun(x, y) {
    const s = this.project(V(this.king.pos.x, .7, this.king.pos.z)); if (!s.vis || Math.hypot(s.x - x, s.y - y) > 36) return false;
    if (this.raid?.state === 'raid' && this.dusmanSec(x, y)) return false; // savaşta düşman önce
    this.kralSecim(!this.kralSec); return true;
  },
  // boş yere dokunuldu
  kralBos(p) {
    if (this.kralSec) { this.kralGit(p); return; }
    const w = this.eco?.w; if (w && !w.kralIpucu) this.kralAnlat();
  },
  kralAnlat() { const w = this.eco?.w; if (!w || w.kralIpucu) return; w.kralIpucu = 1; this.ui.toast('👑 Kralı yürütmek için', 'Önce krala dokun, sonra gideceği yere dokun', 'img/portre-mutlu.jpg', () => this.kralSecim(true)); this.ui.save?.(); },
  kralGit(p) {
    const K = this.king; if (K.down > 0) return; const h = V(Math.max(-HARITA.x, Math.min(HARITA.x, p.x)), 0, Math.max(HARITA.z0, Math.min(HARITA.z1, p.z))); this._ksT = this.time;
    K.yol = this.yolBul(K.pos, h); K.yolT = 0; K.yolN = 0; K.yolP = K.pos.clone(); this.camFree = false; this.ui.movedOnce?.(); if (K.yol) { const s = K.yol[K.yol.length - 1]; h.set(s.x, 0, s.z); }
    this.rings.spawn(V(h.x, .06, h.z), 0xffd23c, 1.3, .5); this.sfx.play('pickup');
  },
  // ızgarada en kısa yol: duvar, bina, ağaç ve su aşılmaz. Dokunulan yere gidilemiyorsa en yakın noktaya kadar yürür
  yolBul(a, b, sinir = 2400) {
    const H = .75, dolu = new Map(), q = V(), N = 260, key = (i, j) => i * N + j, ix = (v) => Math.round(v / H) + 130;
    const kapali = (i, j) => { const k = key(i, j); let d = dolu.get(k); if (d === undefined) { const x = (i - 130) * H, z = (j - 130) * H; q.set(x, 0, z); this.collide(q, .36); d = Math.hypot(q.x - x, q.z - z) > .03 || x < -HARITA.x - .5 || x > HARITA.x + .5 || z < HARITA.z0 - .5 || z > HARITA.z1 + .5; dolu.set(k, d); } return d; };
    const si = ix(a.x), sj = ix(a.z), ei = ix(b.x), ej = ix(b.z), h = (i, j) => { const x = Math.abs(i - ei), y = Math.abs(j - ej); return Math.max(x, y) + .414 * Math.min(x, y); };
    const G = new Map([[key(si, sj), 0]]), geldi = new Map(), kapandi = new Set(), O = [[h(si, sj), si, sj]]; let en = [si, sj], eh = h(si, sj), n = 0;
    const koy = (d) => { let i = O.push(d) - 1; while (i) { const u = (i - 1) >> 1; if (O[u][0] <= d[0]) break; O[i] = O[u]; i = u; } O[i] = d; };
    const al = () => { const t = O[0], s = O.pop(); if (O.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= O.length) break; if (c + 1 < O.length && O[c + 1][0] < O[c][0]) c++; if (O[c][0] >= s[0]) break; O[i] = O[c]; i = c; } O[i] = s; } return t; };
    while (O.length && n++ < sinir) {
      const [, i, j] = al(), k = key(i, j); if (kapandi.has(k)) continue; kapandi.add(k); const hh = h(i, j); if (hh < eh) { eh = hh; en = [i, j]; } if (i === ei && j === ej) break;
      for (let di = -1; di < 2; di++) for (let dj = -1; dj < 2; dj++) { if (!di && !dj) continue; const u = i + di, v = j + dj; if (kapali(u, v) || (di && dj && (kapali(u, j) || kapali(i, v)))) continue; const g = G.get(k) + (di && dj ? 1.414 : 1), kk = key(u, v); if (g < (G.get(kk) ?? 1e9)) { G.set(kk, g); geldi.set(kk, [i, j]); koy([g + h(u, v), u, v]); } }
    }
    const P = []; let c = en; while (c && !(c[0] === si && c[1] === sj)) { P.push(V((c[0] - 130) * H, 0, (c[1] - 130) * H)); c = geldi.get(key(c[0], c[1])); } P.reverse(); if (!P.length) return null;
    if (en[0] === ei && en[1] === ej) P[P.length - 1].set(b.x, 0, b.z);
    // gereksiz kırıkları at: arası açık noktalar düz birleşir
    const acik = (p, r) => { const d = uz(p, r), m = Math.ceil(d / .35); for (let t = 1; t < m; t++) if (kapali(ix(p.x + (r.x - p.x) * t / m), ix(p.z + (r.z - p.z) * t / m))) return false; return true; };
    const L = []; let o = a, i = 0; while (i < P.length) { let j = P.length - 1; while (j > i && !acik(o, P[j])) j--; L.push(P[j]); o = P[j]; i = j + 1; }
    return L;
  },
  // her kare: yürünecek yön (dünya ekseninde) ya da null
  kralYolu(dt) {
    const K = this.king, L = K.yol; if (!L?.length) return null; this._ksT = this.time;
    const h = L[0], d = uz(h, K.pos); if (d < (L.length > 1 ? .5 : .25)) { L.shift(); K.yolT = 0; K.yolP.copy(K.pos); if (!L.length) { K.yol = null; return null; } return this.kralYolu(dt); }
    // bir şeye takılırsa yanından dolanır, olmazsa durur
    K.yolT += dt; if (K.yolT > .45) { if (uz(K.pos, K.yolP) < .55) { if (++K.yolN > 4) { K.yol = null; return null; } if (d < 1.6 && L.length === 1) { K.yol = null; return null; }
      const y = K.yolN % 2 ? 1 : -1, b = 1.1 + K.yolN * .35, nx = (h.x - K.pos.x) / d, nz = (h.z - K.pos.z) / d; L.unshift(V(K.pos.x - nz * y * b + nx * .3, 0, K.pos.z + nx * y * b + nz * .3)); } K.yolT = 0; K.yolP.copy(K.pos); return this.kralYolu(0); }
    return { x: (h.x - K.pos.x) / d, z: (h.z - K.pos.z) / d };
  },
  // kral ekranda değilse solda küçük yüzü çıkar: dokununca kamera ona gider ve seçilir (üstünden kaydırınca harita kayar)
  kralYuz() {
    const b = $('kral-bul'); if (!b) return; const s = this.project(V(this.king.pos.x, .7, this.king.pos.z)), gor = !this.kralSec && !this.avm?.acik && !(s.vis && s.x > 8 && s.x < this.W - 8 && s.y > 100 && s.y < this.H - 70);
    if (b.classList.contains('hidden') === gor) b.classList.toggle('hidden', !gor);
  },
  kralTick(dt) {
    if ((this._kyT = (this._kyT || 0) - dt) <= 0) { this._kyT = .25; this.kralYuz(); }
    if (!this.kralSec) return; if (this.joy || this.readKeysAny?.()) this._ksT = this.time;
    if (this.raid?.state !== 'raid' && this.time - this._ksT > BEKLE) this.kralSecim(false);
  },
};
