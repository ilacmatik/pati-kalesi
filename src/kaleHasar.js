// v167: kale hasarı, onarım bedeli ve süresi (saf hesap; görüntüsü kaleYangin.js'te)
// w.kaleH: { h: hasar 0-100, on: { start, until, h0 } | null }
import { RES } from './data.js?v=168';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const KaleHasarEko = {
  kaleHasar(now = Date.now()) { const H = this.w.kaleH; if (!H) return 0; if (!H.on) return H.h; const k = clamp((now - H.on.start) / Math.max(1, H.on.until - H.on.start), 0, 1); return H.on.h0 * (1 - k); },
  kaleYak(n, tavan = 90, now = Date.now()) { const h0 = this.kaleHasar(now), H = (this.w.kaleH ??= { h: 0, on: null }); H.h = Math.max(h0, Math.min(tavan, h0 + n)); H.on = null; return H.h - h0; },
  kapiHasar() { return this.kaleHasar() * .003; }, // hasarlı kale: kapı canı en çok %27 düşer
  onarimBedel(now = Date.now()) {
    const h = Math.ceil(this.kaleHasar(now)), c = Math.max(1, this.w.castle), y = (n, k) => Math.min(Math.ceil(n), k === 'konserve' ? 1e9 : Math.floor(this.capOf(k) * .3)), b = { konserve: Math.ceil(h * c * 6), odun: y(h * (3 + c * .9), 'odun'), tas: y(h * (2 + c * .7), 'tas') }; if (h > 25 && c >= 6) b.demir = y((h - 20) * c * .12, 'demir');
    return { h, ver: b, sn: Math.round(clamp(h * (6 + c * 1.6), 45, 2700)) };
  },
  onarBasla(now = Date.now()) {
    const H = this.w.kaleH, h = this.kaleHasar(now); if (!H || h <= 0) return { ok: false, why: 'Kale sağlam' }; if (H.on) return { ok: false, why: 'Onarım sürüyor' };
    const B = this.onarimBedel(now); if (!this.canAfford(B.ver)) return { ok: false, why: 'Malzeme yetmiyor', cost: true }; this.pay(B.ver, 'Kale onarımı'); H.on = { start: now, until: now + B.sn * 1000, h0: h }; return { ok: true, sn: B.sn };
  },
  onarHizlandir(now = Date.now()) { const O = this.w.kaleH?.on; if (!O || this.item('h5') < 1) return { ok: false }; this.w.items.h5--; O.start -= 3e5; O.until -= 3e5; this.onarTick(now); return { ok: true }; },
  onarTick(now = Date.now()) { const O = this.w.kaleH?.on; if (O && now >= O.until) { delete this.w.kaleH; this.emit('kaleOnarildi'); } },
};

// kale sayfasındaki kart
export function onarKart(e, now, fmtTime) {
  const h = e.kaleHasar(now), O = e.w.kaleH?.on; if (h <= 0) return ''; const B = O ? null : e.onarimBedel(now), y = Math.round(100 - h);
  if (O) return `<div class="sec onar-kart"><div class="onar-ust"><span>🔨</span><div><b>Kale onarılıyor</b><small>İşçi kediler tadilatta · ${fmtTime((O.until - now) / 1000)} kaldı</small></div><em>%${y}</em></div><div class="pbar"><i style="width:${y}%"></i></div>${e.item('h5') > 0 ? `<button class="btn kucuk2 ikincil" data-act="kale-onar" data-arg="hiz">5 dk hızlandır (${e.item('h5')} kart)</button>` : ''}</div>`;
  const ok = e.canAfford(B.ver); return `<div class="sec onar-kart kotu"><div class="onar-ust"><img src="img/kale-hasarli.jpg" alt=""><div><b>Kale hasar aldı</b><small>Onarılana kadar kapı canı −%${Math.max(1, Math.round(e.kapiHasar() * 100))}</small></div><em>%${y}</em></div><div class="pbar"><i style="width:${y}%"></i></div>
    <div class="costs">${Object.entries(B.ver).filter(([, n]) => n > 0).map(([k, n]) => `<span class="cost ${(e.res[k] || 0) < n ? 'eksik' : ''}"><img src="${RES[k].img}" alt="">${n.toLocaleString('tr-TR')}</span>`).join('')}<span class="cost">⏱ ${fmtTime(B.sn)}</span></div><button class="btn buyuk" data-act="kale-onar" ${ok ? '' : 'disabled'}>${ok ? '🔨 Onarımı başlat' : 'Malzeme yetmiyor'}</button></div>`;
}
