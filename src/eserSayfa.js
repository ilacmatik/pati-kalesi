// v153: Büyük Eserler sayfası (Panels'e karışır)
import { RES, B } from './data.js?v=182';
import { uretenBina } from './denge.js?v=182';
import { ESER, ESER_MAX, GOSTERI } from './eserler.js?v=182';

const say = (n) => Math.floor(n).toLocaleString('tr-TR'), kisa = (v) => v >= 1e6 ? (v / 1e6).toFixed(1).replace('.0', '').replace('.', ',') + 'M' : v >= 1e4 ? Math.round(v / 1000) + 'B' : say(v);
export const EserSayfa = {
  // v174: beş eser tek binada; üstteki sekmelerden seçilir
  vEser(id) {
    const e = this.eco; if (id && ESER[id] && this._esArg !== id) { this._esT = id; this._esArg = id; } const S = ESER[this._esT] ? this._esT : 'ambar';
    const T = `<div class="es-sek" role="tablist">${Object.entries(ESER).map(([k, E]) => { const lv = e.eserLv(k), ac = e.eserAcik(k), N = e.w.eser?.[k]?.need, ver = ac && N && k !== S && Object.keys(N).some((q) => q !== 'konserve' && e.eserVerilir(k, q) >= (N[q] - (e.w.eser[k].ver[q] || 0)) * .25 && e.eserVerilir(k, q) > 0); return `<button role="tab" aria-selected="${k === S}" class="${k === S ? 'secili' : ''} ${ac ? '' : 'kilitli'}" data-act="es-tab" data-arg="${k}"><img src="img/m3/eser-${k}.webp" alt=""><b>${E.kis}</b><small>${ac ? `${lv}/${ESER_MAX}` : `${E.kale}. kale`}</small>${ver ? '<i></i>' : ''}</button>`; }).join('')}</div>`;
    return ['🏛 Kraliyet Ambarı', `<div class="es-yan">${T}${this.vEserTek(S)[1]}</div>`];
  },
  vEserTek(id) {
    const e = this.eco, E = ESER[id], lv = e.eserLv(id), ac = e.eserAcik(id);
    let h = `<div class="es-ust"><div><b>${E.ad}${lv ? `, ${lv}. aşama` : ''}</b><small>${E.kisa}</small><div class="es-nk">${Array.from({ length: ESER_MAX }, (_, i) => `<i class="${i < lv ? 'dolu' : ''}"></i>`).join('')}</div></div></div>`;
    if (!ac) return [`${E.ikon} ${E.ad}`, h + `<div class="sec"><b>🔒 ${E.kale}. kalede açılır</b><small>Tamamlanınca: ${E.etki(1)}.</small></div>`];
    h += `<div class="sec es-etki">${lv ? `<div><small>Şimdi</small><b>${E.etki(lv)}</b></div>` : ''}${lv < ESER_MAX ? `<div class="sonra"><small>${lv ? 'Sonraki aşama' : 'İlk aşama bitince'}</small><b>${E.etki(lv + 1)}</b></div>` : ''}</div>`;
    if (lv) h += this.eserOzel(id);
    const N = e.eserIhtiyac(id); if (!N) return [`${E.ikon} ${E.ad}`, h + '<div class="sec"><b>👑 Eser tamamlandı</b><small>Altın süsleriyle krallığının gururu.</small></div>'];
    // v170: malzemeler küçük kutularda; dokununca altta o ürünün düğmeleri açılır, sayfa tek ekrana sığar
    const top = Object.keys(N.need).some((k) => e.eserVerilir(id, k) > 0), L = Object.entries(N.need), bitik = (k) => (N.ver[k] || 0) >= N.need[k], S = N.need[this._esM] ? this._esM : null, v = S && N.need[S], g = S && Math.min(v, N.ver[S] || 0), verir = S && e.eserVerilir(id, S, true), ur = S && this.uretenAd(S);
    h += `<div class="sec es-malz"><b>${lv + 1}. aşamanın malzemesi</b><div class="es-izg">${L.map(([k, n]) => { const o = Math.min(1, (N.ver[k] || 0) / n), t = bitik(k); return `<button class="${t ? 'tam' : ''} ${k === S ? 'secili' : ''}" data-act="es-mal" data-arg="${k}" aria-pressed="${k === S}" aria-label="${RES[k].ad}"><img src="${RES[k].img}" alt=""><b>${t ? '✓ Tamam' : `${kisa(n - (N.ver[k] || 0))} kaldı`}</b><i class="pbar"><i style="width:${o * 100}%"></i></i></button>`; }).join('')}</div>
      ${S ? `<div class="es-sec"><span><b>${RES[S].ad}</b><small>${kisa(g)} / ${kisa(v)} verildi · elinde ${kisa(e.res[S] || 0)}</small></span>${bitik(S) ? '<em>✓ Tamam</em>' : `<div>${ur ? `<button class="btn ikincil" data-act="kaynak-git" data-arg="${S}">${ur}</button>` : ''}${e.done('pazar').length ? `<button class="btn ikincil" data-act="pz-mal" data-arg="${S}">Pazar</button>` : ''}<button class="btn" data-act="eser-ver" data-arg="${id}:${S}" ${verir > 0 ? '' : 'disabled'}>Ver ${kisa(verir)}</button></div>${!['konserve', 'odun', 'tas', 'demir'].includes(S) && !N.degis ? `<button class="es-degis" data-act="eser-degis" data-arg="${id}:${S}">Başka ürünle değiştir</button>` : ''}`}</div>` : '<small class="es-ip">Ürüne dokun: üretim yerine git, pazardan al ya da ver.</small>'}
      ${S && !bitik(S) ? '' : `<button class="btn buyuk" data-act="eser-ver" data-arg="${id}" ${top ? '' : 'disabled'}>${top ? '📦 Fazla olanların hepsini ver' : 'Şu an fazlan yok'}</button>`}
      <button class="es-oto ${e.w.eserOto === id ? 'acik' : ''}" data-act="eser-oto" data-arg="${id}" aria-pressed="${e.w.eserOto === id}"><i></i><span><b>Taşan ürün kendiliğinden gelsin</b><small>Sipariş payın ve konservenin yarısı sende kalır</small></span></button></div>`;
    return [E.ad, h];
  },
  uretenAd(k) { const t = uretenBina(k); return t ? B[t].ad.replace(/ (Kampı|Atölyesi|Ocağı|Madeni|Kulübesi)$/, '') : ''; },
  // eserin kendi düğmeleri
  eserOzel(id) {
    const e = this.eco, now = Date.now(), l = e.eserLv(id);
    if (id === 'ambar') { const A = e.w.ambarSat, k = !e.w.ambarKapali; return `<div class="sec amb-ic">${this.ambarKart('ambar')}<button class="es-oto ${k ? 'acik' : ''}" data-act="ambar-ac" aria-pressed="${k}"><i></i><span><b>Taşan ürünü sat</b><small>${k ? `Ürünün yedeği de satılır; odun, taş, demir satılmaz${A?.n ? `. Bugün ${kisa(A.n)} konserve` : ''}` : 'Kapalı: ürünler yedekte bekler'}</small></span></button></div>`; }
    if (id === 'fener') { const L = e.gelecekSaldiri?.(1 + Math.ceil(l / 2)) || [], hak = e.ertelemeHak(now); return `<div class="sec"><b>Ufuktaki saldırılar</b><div class="es-ufuk">${L.map((x, i) => `<div><i>${i ? `${i + 1}.` : 'Sıradaki'}</i>${x.img ? `<img src="${x.img}" alt="">` : ''}<b>${x.ad}</b><small>${x.not}</small></div>`).join('')}</div><button class="btn" data-act="saldiri-ertele" ${hak > 0 ? '' : 'disabled'}>⏳ ${hak > 0 ? `Saldırıyı ${10 + 2 * l} dk ertele (${hak} hak)` : 'Bugünkü hakkın bitti'}</button></div>`; }
    if (id === 'tiyatro') { const g = e.gosteri(now), y = Math.round((.1 + .02 * l) * 100); return `<div class="sec"><b>${g ? 'Bugünün gösterisi' : 'Bugünün gösterisini seç'}</b><div class="es-gos">${Object.entries(GOSTERI).map(([k, G]) => `<button class="${g === k ? 'secili' : ''}" data-act="gosteri" data-arg="${k}" ${g ? 'disabled' : ''}><span>${G.ikon}</span><b>${G.ad}</b><small>%${y} ${G.yazi}</small></button>`).join('')}</div><small>${g ? 'Yarın yeniden seçersin.' : 'Gece yarısına kadar sürer.'}</small></div>`; }
    return '';
  },
};
