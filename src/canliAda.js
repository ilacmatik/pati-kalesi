// v184: Aile Adası'nda canlı buluşma. Adada olan her oyuncunun küçük bir belgesi vardır: aile/canli-<uid>.
// Ucuz çalışsın diye konum her karede gitmez: yön ve hız gönderilir, karşı taraf yürüyüşü kendisi sürdürür; yalnız yön değişince, durunca ya da tahmin şaşınca yazılır.
// Adada tek başınaysan 45 saniyede bir "buradayım" yazısı dışında hiçbir şey gitmez. Günde on beş dakika birlikte gezilir (yalnız geçen süre sayılmaz). Sınır dolunca canlı buluşma o gün kapanır, oyunun kaydına pay kalır.
import * as Bulut from './cloud.js?v=187';
import { onlineOn, kimim } from './online.js?v=187';
export const SINIR = { yaz: 700, oku: 3500, sure: 900 }, KALP = 45, OLU = 100, IFADE = { el: ['img/y/is-pati.webp', 'El salla'], kalp: ['img/akv/i-kalp.webp', 'Kalp gönder'], mutlu: ['img/portre-mutlu.jpg', 'Gül'], saskin: ['img/portre-saskin.jpg', 'Şaşır'] };
const H = Math.hypot, sayi = (v, a, b) => (Number.isFinite(+v) ? Math.max(a, Math.min(b, +v)) : 0), yuv = (v) => Math.round(v * 100) / 100, gun = () => Math.floor((Date.now() + 3 * 3600e3) / 864e5);
export const sayac = { oku() { try { const s = JSON.parse(localStorage.getItem('pk_canli') || '{}'); return s.g === gun() ? { t: 0, ...s } : { g: gun(), y: 0, o: 0, t: 0 }; } catch { return { g: gun(), y: 0, o: 0, t: 0 }; } }, ekle(y, o, t = 0) { const s = this.oku(); s.y += y; s.o += o; s.t += t; try { localStorage.setItem('pk_canli', JSON.stringify(s)); } catch { /* yok */ } return s; }, dolu() { const s = this.oku(); return s.y >= SINIR.yaz || s.o >= SINIR.oku || s.t >= SINIR.sure; } };
// gelen belge: yalnız beklenen alanlar, sınırlar içinde
export const temizle = (d) => (!d || typeof d.uid !== 'string' ? null : { uid: d.uid, ad: String(d.ad || 'Kedi').slice(0, 14), kos: String(d.kos || 'klasik').slice(0, 14), x: sayi(d.x, -30, 30), z: sayi(d.z, -30, 34), kl: sayi(d.kl, 0, 11) | 0, vx: sayi(d.vx, -7, 7), vz: sayi(d.vz, -7, 7), yon: sayi(d.yon, -9, 9), e: IFADE[d.e] ? d.e : '', en: sayi(d.en, 0, 1e9), canli: sayi(d.canli, 0, 1e14) });
// yazılmalı mı: s son gönderilen, p şimdiki hâl, gec geçen saniye
export function yazMi(s, p, gec, yalniz) { if (!s) return true; if (p.en !== s.en) return gec > .25; if (yalniz) return gec > KALP; if (gec > KALP) return true; if (gec < .7) return false; const dur = H(p.vx, p.vz) < .1, dur0 = H(s.vx, s.vz) < .1; if (dur !== dur0) return true; const t = Math.min(gec, 6); return H(s.x + s.vx * t - p.x, s.z + s.vz * t - p.z) > (gec > 1.6 ? .9 : 1.7); }
export class CanliAda {
  constructor(ada) { this.a = ada; this.L = new Map(); this.en = 0; this.e = ''; this.t = 0; this.st = 0; this.bas(); }
  async bas() {
    if (!onlineOn() || !Bulut.cloudCanli || sayac.dolu()) return; let b = null; try { b = await Bulut.cloudCanli((D, n) => this.geldi(D, n), () => this.kapat()); } catch { /* bağlantı yok: ada tek başına gezilir */ } if (!b) return; if (this.bitti) return b.kapat(); this.b = b;
    this._g = () => { if (document.hidden) { this.uyku = 1; b.ayril?.(); this.s = null; } else this.uyku = 0; }; document.addEventListener('visibilitychange', this._g); this._p = () => b.ayril?.(); addEventListener('pagehide', this._p);
  }
  geldi(D, n) {
    if (this.bitti) return; sayac.ekle(0, Math.max(1, n || 0)); const a = this.a, gor = new Set();
    for (const h of D) { const d = temizle(h); if (!d || d.uid === this.b?.uid || a.bitti) continue; gor.add(d.uid); const o = this.L.get(d.uid); if (o && o.d.canli === d.canli && o.d.en === d.en) continue; if (!o && Date.now() - d.canli > 150e3) continue; /* kapanmadan kalmış eski belge */
      if (!o) { this.L.set(d.uid, { d, t: this.t, enG: d.en }); a.canliGeldi(d); } else { if (d.en !== o.d.en && d.e) a.canliIfade(d.uid, d.e); o.d = d; o.t = this.t; } }
    for (const u of [...this.L.keys()]) if (!gor.has(u)) this.gitti(u); a.canliSayi(this.L.size);
  }
  gitti(u) { this.L.delete(u); this.a.canliGitti(u); this.a.canliSayi(this.L.size); }
  ifade(e) { this.e = e; this.en++; }
  // nerede olmalı: son bilinen yerden aynı hızla yürümeye devam
  hedef(u) { const o = this.L.get(u); if (!o) return null; const g = Math.min(this.t - o.t, 6), d = o.d; return { x: d.x + d.vx * g, z: d.z + d.vz * g, v: H(d.vx, d.vz), yon: d.yon }; }
  tik(dt) {
    this.t += dt; this.st += dt; if (!this.b || this.uyku) return; for (const [u, o] of this.L) if (this.t - o.t > OLU) this.gitti(u);
    if (this.L.size && (this.sr = (this.sr || 0) + dt) >= 5) { const s = sayac.ekle(0, 0, this.sr); this.sr = 0; const k = SINIR.sure - s.t; if (k <= 0) { this.kapat(); return this.a.canliBitti?.(); } if (k <= 60 && !this.uy) { this.uy = 1; this.a.canliAz?.(); } }
    const k = this.a.k, p = { x: k.pos.x, z: k.pos.z, vx: Math.sin(k.yaw) * k.v, vz: Math.cos(k.yaw) * k.v, en: this.en }; if (this.a.gel != null || k.v < .15) p.vx = p.vz = 0; if (this.a.gel != null) return; if (!yazMi(this.s, p, this.st, !this.L.size)) return; if (sayac.dolu()) return this.kapat();
    this.s = p; this.st = 0; sayac.ekle(1, 0); const m = kimim(); this.b.yaz({ ad: m.ad, kos: this.a.eco.kostum().id, kl: this.a.eco.kilicNo?.() || 0, x: yuv(p.x), z: yuv(p.z), vx: yuv(p.vx), vz: yuv(p.vz), yon: yuv(k.yaw % 6.2832), e: this.e, en: this.en });
  }
  kapat() { if (this.bitti) return; this.bitti = true; document.removeEventListener('visibilitychange', this._g); removeEventListener('pagehide', this._p); this.b?.kapat(); for (const u of [...this.L.keys()]) if (!this.a.bitti) this.gitti(u); this.L.clear(); }
}
