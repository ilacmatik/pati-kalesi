// v153: 11-25 arası yenilikler: Cam Ocağı, Kuyumcu ve Kraliyet Nişanları, üçüncü inşaat ustası, çifte at. Ayrıca "sırada ne açılıyor" listesi.
import { RES, B, UNITS, CAMPS, HEROES, ENEMY } from './data.js?v=163';
import { ESER } from './eserler.js?v=163';
import { BOLGE } from './fetih.js?v=163';
import { TUR } from './saldiriTur.js?v=163';

export const NISAN_MAX = 20;
export const NISAN = {
  aslan: { ad: 'Aslan Nişanı', ikon: '🦁', yazi: 'asker vuruşu', per: .04, tech: ['saldiri'] },
  kalkan: { ad: 'Kalkan Nişanı', ikon: '🛡', yazi: 'asker canı', per: .04, tech: ['zirh'] },
  yumak: { ad: 'Yumak Nişanı', ikon: '🧶', yazi: 'kule vuruşu', per: .05, tech: ['kule'] },
  basak: { ad: 'Başak Nişanı', ikon: '🌾', yazi: 'üretim', per: .03, tech: ['orman', 'maden', 'tarim'] },
  terazi: { ad: 'Terazi Nişanı', ikon: '⚖', yazi: 'satış geliri', per: .03, tech: ['ticaret'] },
  sandik: { ad: 'Sandık Nişanı', ikon: '📦', yazi: 'depo yeri', per: .04, tech: ['depo'] },
};
export const USTA3 = 22, CIFTE = 24, USTA4 = 33, UCLU = 40; // kale seviyeleri
export const NisanEko = {
  nisan(id) { return this.w.nisan?.[id] || 0; },
  nisanUcret(id) { const l = this.nisan(id); return { mucevher: 3 + 2 * l, cam: 6 + 4 * l, konserve: Math.round(40000 * Math.pow(1.22, l) / 1000) * 1000 }; },
  canNisan(id) {
    const l = this.nisan(id), k = this.lvOf('kuyumcu'); if (!k) return { ok: false, why: 'Önce Kuyumcu kur' }; if (l >= NISAN_MAX) return { ok: false, why: 'En yüksek nişan' };
    if (l >= k) return { ok: false, why: `Kuyumcu ${l + 1}. seviye olmalı` }; const c = this.nisanUcret(id); return this.canAfford(c) ? { ok: true, cost: c } : { ok: false, why: 'Malzeme yetmiyor', cost: true };
  },
  upNisan(id) { const c = this.canNisan(id); if (!c.ok) return c; this.pay(c.cost, NISAN[id].ad); (this.w.nisan ??= {})[id] = this.nisan(id) + 1; this.gainXp(40); return { ok: true, lv: this.w.nisan[id] }; },
  nisanTech(t) { if (!this.w.nisan) return 0; let v = 0; for (const [id, N] of Object.entries(NISAN)) if (N.tech.includes(t)) v += this.nisan(id) * N.per; return v; },
  get ustaSayi() { return this.w.castle >= USTA4 ? 4 : this.w.castle >= USTA3 ? 3 : 2; },
  // önümüzdeki kalelerde açılacaklar: { kale: [{ ad, img?, ikon?, yazi }] }
  siradakiler(kac = 3) {
    const o = {}, c = this.w.castle, ekle = (k, x) => { if (k > c) (o[k] ??= []).push(x); };
    for (const t in B) if (B[t].castle && B[t].lv) ekle(B[t].castle, { ad: B[t].ad, img: B[t].img, yazi: 'Yeni bina' });
    for (const [k, C] of Object.entries(B.tarla.crops)) ekle(C.castle || 1, { ad: RES[k].ad, img: RES[k].img, yazi: 'Yeni ürün' });
    for (const k in UNITS) ekle(UNITS[k].castle || 1, { ad: UNITS[k].ad, img: UNITS[k].img, yazi: 'Yeni asker' });
    for (const k in CAMPS) ekle(CAMPS[k].castle || 1, { ad: CAMPS[k].ad, img: CAMPS[k].img, yazi: 'Yeni sefer' });
    for (const [k, E] of Object.entries(ESER)) ekle(E.kale, { ad: E.ad, img: `img/m3/eser-${k}.webp`, yazi: E.kisa });
    for (const T of Object.values(TUR)) ekle(T.kale, { ad: T.ad, img: T.img, yazi: 'Yeni saldırı türü' });
    ekle(USTA3, { ad: 'Üçüncü inşaat ustası', img: 'img/i-insa.png', yazi: 'Aynı anda 3 inşaat' }); ekle(CIFTE, { ad: 'Çifte at', img: 'img/m3/kervansaray.webp', yazi: 'At arabası iki kat yük taşır' });
    ekle(USTA4, { ad: 'Dördüncü inşaat ustası', img: 'img/i-insa.png', yazi: 'Aynı anda 4 inşaat' }); ekle(UCLU, { ad: 'Üçlü at', img: 'img/m3/kervansaray.webp', yazi: 'At arabası üç kat yük taşır' });
    for (const H of Object.values(HEROES)) if (H.castle) ekle(H.castle, { ad: H.ad, img: H.img, yazi: 'Yeni kahraman, 10 parçası hediye' });
    ekle(30, { ad: ENEMY.mamut.ad, img: ENEMY.mamut.img, yazi: 'Yeni patron' }); ekle(36, { ad: ENEMY.firtina.ad, img: ENEMY.firtina.img, yazi: 'Yeni patron' });
    for (const R of BOLGE) ekle(R.kale, { ad: R.ad, img: 'img/i-harita.png', yazi: 'Yeni fetih bölgesi' });
    return Object.keys(o).map(Number).sort((a, b) => a - b).slice(0, kac).map((k) => ({ kale: k, L: o[k] }));
  },
};
