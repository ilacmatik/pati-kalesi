// v158: Bina yolları. Üretim, atölye ve asker binaları 10, 20 ve 30. seviyede iki yoldan birini seçer. Seçim o türün bütün binalarına işler.
import { B, RES } from './data.js?v=201';
export const YOL_LV = [10, 20, 30];
const BEDEL = [20000, 80000, 250000];
// [ikon, ad, etki yazısı, { etki }]
export const YOL = {
  ham: [[['⚡', 'Çevik eller', '%15 hızlı üretir', { hiz: .15 }], ['📦', 'Geniş ambar', 'Bina deposu iki katı', { ambar: 1 }]],
    [['👷', 'Kalabalık ekip', '3 işçi yeri daha', { yer: 3 }], ['🏷', 'Seçme ürün', 'Ürünü %12 pahalı satılır', { sat: .12 }]],
    [['🚀', 'Büyük üretim', '%30 hızlı üretir', { hiz: .3 }], ['👑', 'Saray malı', 'Ürünü %25 pahalı satılır', { sat: .25 }]]],
  usta: [[['⚡', 'Hızlı tezgâh', '%20 hızlı üretir', { hiz: .2 }], ['🏷', 'İnce işçilik', 'Ürünü %15 pahalı satılır', { sat: .15 }]],
    [['♻', 'Tutumlu usta', 'Her 6 işten birinde malzeme harcamaz', { bedava: 1 / 6 }], ['🎁', 'Bereketli usta', 'Her 7 işten birinde iki ürün çıkar', { cift: 1 / 7 }]],
    [['🚀', 'Büyük atölye', '%35 hızlı üretir', { hiz: .35 }], ['👑', 'Saray ustası', 'Ürünü %30 pahalı satılır', { sat: .3 }]]],
  asker: [[['⚔', 'Sert talim', 'Askerleri %8 sert vurur', { vur: .08 }], ['🛡', 'Kalın zırh', 'Askerleri %8 dayanıklı', { can: .08 }]],
    [['⏱', 'Hızlı kışla', 'Eğitim %30 kısa', { egit: .3 }], ['💰', 'Ucuz kışla', 'Eğitim %25 ucuz', { ucuz: .25 }]],
    [['🗡', 'Saldırı ustaları', 'Askerleri %14 sert vurur', { vur: .14 }], ['🏰', 'Savunma ustaları', 'Askerleri %14 dayanıklı', { can: .14 }]]],
};
export const yolSinif = (t) => { const d = B[t]; return !d ? null : d.army ? 'asker' : d.craft ? 'usta' : (d.prod || d.farm) && t !== 'kedievi' ? 'ham' : null; };
const URETEN = {}; for (const t in B) { const d = B[t], L = d.craft ? Object.keys(d.craft) : d.farm ? Object.keys(d.crops) : d.prod ? [d.prod.res] : []; for (const k of L) (URETEN[k] ??= []).push(t); }

export const YolEko = {
  yolSec(t, n) { return this.w.yol?.[t]?.[n]; }, // 0, 1 ya da undefined
  yolE(t, k) { const Y = this.w.yol?.[t]; if (!Y) return 0; const S = YOL[yolSinif(t)]; if (!S) return 0; let v = 0; for (let n = 0; n < 3; n++) if (Y[n] === 0 || Y[n] === 1) v += S[n][Y[n]][3][k] || 0; return v; },
  yolSat(k) { let v = 0; if (this.w.yol) for (const t of URETEN[k] || []) v = Math.max(v, this.yolE(t, 'sat')); return (1 + v + (this.adaB?.('meydan') || 0)) * (this.kuralMi?.('pazar') ? 1.15 : 1); },
  yolBekleyen() { const o = []; for (const t in B) { if (!yolSinif(t)) continue; const l = this.lvOf(t); for (let n = 0; n < 3; n++) if (l >= YOL_LV[n] && this.yolSec(t, n) == null) o.push([t, n]); } return o; },
  yolBedel(t, n) { return this.yolSec(t, n) == null ? 0 : BEDEL[n]; },
  yolYap(t, n, s) {
    const S = YOL[yolSinif(t)]; if (!S?.[n]?.[s]) return { ok: false }; if (this.lvOf(t) < YOL_LV[n]) return { ok: false, why: `${YOL_LV[n]}. seviyede açılır` }; if (this.yolSec(t, n) === s) return { ok: false, why: 'Zaten bu yoldasın' };
    const c = this.yolBedel(t, n); if (this.res.konserve < c) return { ok: false, why: `Yol değiştirmek ${c.toLocaleString('tr-TR')} konserve` }; if (c) this.pay({ konserve: c }, 'Yol değiştirme'); ((this.w.yol ??= {})[t] ??= {})[n] = s; return { ok: true, ad: S[n][s][1] };
  },
};
