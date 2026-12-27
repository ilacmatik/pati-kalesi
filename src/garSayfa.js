// v175: Tren Garı sayfası (Panels'e karışır; kurallar: gar.js)
import { RES } from './data.js?v=175';
import { GAR_LV, GAR_KALE } from './gar.js?v=175';
const say = (n) => Math.floor(n).toLocaleString('tr-TR'), saat = (t) => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }), sure = (ms) => { const d = Math.max(0, Math.ceil(ms / 60e3)); return d >= 60 ? `${Math.floor(d / 60)} sa ${d % 60} dk` : `${d} dk`; };
export const GarSayfa = {
  vGar() {
    const e = this.eco, now = Date.now(), lv = e.garLv(), S = e.garSonraki(), T = e.tren(now), G = e.w.gar;
    if (!lv) return ['🚂 Tren Garı', `<div class="gr-tan"><img src="img/gar-kapak.webp" alt=""></div><div class="sec gr-sef"><img src="img/gar-sef.webp" alt="İstasyon şefi"><div><b>Trenle ürün sat</b><small>Tren her gün 4 saatte bir gelir, 1 saat bekler. Her vagon bir ürün ister ve pazardan iki kattan fazla öder. Haydut yok, ceza yok.</small></div></div>
      ${e.garAcik() ? `<div class="sec"><b>Bedeli</b><div class="costs">${this.cost(S.L.cost)}</div></div><button class="btn buyuk" data-act="gar-yap" ${S.ok ? '' : 'disabled'}>${S.ok ? 'Garı kur' : S.why}</button>` : `<div class="sec"><b>🔒 ${GAR_KALE}. kalede açılır</b></div>`}`];
    let h = `<div class="gr-ust ${T ? 'var' : ''}"><img src="img/gar-tren.webp" alt=""><div><small>${T ? 'Tren garda' : 'Sıradaki tren'}</small><b>${T ? T.tam ? 'Kalkıyor' : `${sure(T.bit - now)} kaldı` : saat(e.trenSonra(now))}</b><small>${T ? `${T.V.filter((v) => v.ok).length}/${T.V.length} vagon dolu` : `${sure(e.trenSonra(now) - now)} sonra`}</small></div></div>`;
    if (T) {
      const var_ = T.V.some((v) => !v.ok && e.elde(v.k) >= 1);
      h += `<div class="gr-vag">${T.V.map((v, i) => { const el = e.elde(v.k), ek = v.n - v.y, tam = el >= ek; return `<div class="gr-v ${v.ok ? 'dolu' : tam ? 'hazir' : ''}"><img src="${RES[v.k].img}" alt=""><b>${RES[v.k].ad}</b><small>${v.ok ? 'Vagon dolu' : `${say(v.y + Math.min(el, ek))} / ${say(v.n)}`}</small><em>+${say(v.p || e.trenFiyat(v.k, v.n))}</em>${v.ok ? '<i class="gr-ok">✓</i>' : `<button class="btn" data-act="vagon" data-arg="${i}" ${el >= 1 ? '' : 'disabled'}>${tam ? 'Yükle' : el >= 1 ? 'Olanı yükle' : 'Mal yok'}</button>`}</div>`; }).join('')}</div>
        ${var_ && T.V.filter((v) => !v.ok).length > 1 ? '<button class="btn buyuk" data-act="vagon-hep">Hepsini yükle</button>' : ''}
        <div class="sec gr-odul"><b>🎁 ${T.tam ? 'Bütün vagonlar doldu, ödülün' : 'Bütün vagonlar dolarsa'}</b><div class="costs">${this.odul(e.trenTamOdul(T.no))}</div></div>`;
    }
    if (G.s) h += `<div class="sec">${T ? `<b>Sonraki tren, ${saat(e.trenSonra(now))}</b>` : '<div class="gr-sef"><img src="img/gar-sef.webp" alt="İstasyon şefi"><div><b>Gelecek trenin istekleri</b><small>Yeşil olanlar deponda hazır. Ötekileri tren gelene kadar üretebilirsin.</small></div></div>'}<div class="gr-son">${G.s.V.map((v) => `<span class="${e.elde(v.k) >= v.n ? 'var' : ''}"><img src="${RES[v.k].img}" alt="${RES[v.k].ad}">${say(v.n)}</span>`).join('')}</div></div>`;
    h += S ? `<div class="sec"><div class="row"><b>Gar ${lv}. seviye, ${GAR_LV[lv - 1].vagon} vagon</b></div><small>Sonraki seviyede ${S.L.vagon} vagon gelir.</small>${S.kilit ? `<small>🔒 ${S.why}</small>` : `<div class="costs">${this.cost(S.L.cost)}</div><button class="btn" data-act="gar-yap" ${S.ok ? '' : 'disabled'}>${S.ok ? 'Garı büyüt' : S.why}</button>`}</div>` : `<div class="sec"><b>Gar son seviyede, ${GAR_LV[lv - 1].vagon} vagon</b></div>`;
    return ['🚂 Tren Garı', h];
  },
  garEylem(a, arg) {
    const e = this.eco, g = this.g, now = Date.now();
    if (a === 'gar-yap') { const r = e.garYap(now); if (!r.ok) return g.ui.toast(r.why); g.ui.save?.(); if (r.ilk) { this.close(); g.garCiz(); g.garGit(); setTimeout(() => g.ui.modal({ title: '🚂 Tren Garı kuruldu!', vid: 'tren', tek: true, text: 'İlk tren geldi bile. Vagonların istediği ürünleri yükle, parası hemen gelir. Tren 1 saat bekler.', btn: 'Vagonlara bak', btn2: 'Sonra', onBtn: () => this.open('gar') }), 1800); return; } this.sfx.play('levelup'); g.garCiz(); g.ui.toast(`Gar ${r.n}. seviye!`, `Artık ${GAR_LV[r.n - 1].vagon} vagon gelir`, 'img/m3/gar.webp'); return; }
    const T = e.tren(now); if (!T) return g.ui.toast('Tren garda değil'); let p = 0, n = 0, tam = null;
    for (const i of a === 'vagon-hep' ? T.V.map((_, i) => i) : [+arg]) { const r = e.vagonYukle(i, now); if (!r.ok) { if (a === 'vagon') return r.why && g.ui.toast(r.why); continue; } n++; p += r.dolu || 0; tam ??= r.tam; g.garAraba?.(i); }
    if (!n) return; this.sfx.play(p ? 'coin' : 'pop'); g.hud?.(true); g.ui.save?.(); if (tam) { this.sfx.play('win'); g.ui.toast('🚂 Tren tam yükle kalkıyor!', this.odulYazi(tam), 'img/gar-sef.webp'); } else if (p) g.ui.toast(`+${say(p)} konserve`, 'Araba yükü gara götürüyor', 'img/gar-sef.webp'); else g.ui.toast('Vagon yarım doldu', 'Kalanı getirince parası gelir', 'img/gar-sef.webp');
  },
};
