// v175: Tren Garı sayfası (Panels'e karışır; kurallar: gar.js)
import { RES } from './data.js?v=193';
import { GAR_LV, GAR_KALE } from './gar.js?v=193';
const kisa = (n) => { n = Math.floor(n); return n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M`.replace('.', ',') : n >= 1e4 ? `${Math.round(n / 1e3)}B` : n.toLocaleString('tr-TR'); };
const say = (n) => Math.floor(n).toLocaleString('tr-TR'), saat = (t) => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }), sure = (ms) => { const d = Math.max(0, Math.ceil(ms / 60e3)); return d >= 60 ? `${Math.floor(d / 60)} sa ${d % 60} dk` : `${d} dk`; };
export const GarSayfa = {
  vGar() {
    const e = this.eco, now = Date.now(), lv = e.garLv(), S = e.garSonraki(), T = e.tren(now), G = e.w.gar;
    if (!lv) return ['🚂 Tren Garı', `<div class="gr-tan"><img src="img/gar-kapak.webp" alt=""></div><div class="sec gr-sef"><img src="img/gar-sef.webp" alt="İstasyon şefi"><div><b>Trenle ürün sat</b><small>Tren her gün 4 saatte bir gelir, 1 saat bekler. Vagonlara istediğin ürünü, istediğin kadar koyarsın. Tren pazardan iki kattan fazla öder. Haydut yok, ceza yok.</small></div></div>
      ${e.garAcik() ? `<div class="sec"><b>Bedeli</b><div class="costs">${this.cost(S.L.cost)}</div></div><button class="btn buyuk" data-act="gar-yap" ${S.ok ? '' : 'disabled'}>${S.ok ? 'Garı kur' : S.why}</button>` : `<div class="sec"><b>🔒 ${GAR_KALE}. kalede açılır</b></div>`}`];
    let h = `<div class="gr-ust ${T ? 'var' : ''}"><img src="img/gar-tren.webp" alt=""><div><small>${T ? 'Tren garda' : 'Sıradaki tren'}</small><b>${T ? T.tam ? 'Kalkıyor' : `${sure(T.bit - now)} kaldı` : saat(e.trenSonra(now))}</b><small>${T ? `${T.V.filter((v) => v.ok).length}/${T.V.length} vagon dolu` : `${sure(e.trenSonra(now) - now)} sonra`}</small></div></div>`;
    if (!T || T.tam) this.grS = null; if (this.grS) return this.vVagon(T);
    if (T) {
      const son = (G.son || []).filter((o) => e.elde(o.k) >= 1).slice(0, T.V.filter((v) => !v.y).length);
      h += `<div class="gr-vag">${T.V.map((v, i) => { if (!v.y) return `<button class="gr-v gr-bos" data-act="vagon-sec" data-arg="${i}"><i>+</i><b>Ürün seç</b><small>${i + 1}. vagon boş</small></button>`; const el = e.elde(v.k); return `<div class="gr-v ${v.ok ? 'dolu' : ''}"><img src="${RES[v.k].img}" alt=""><b>${RES[v.k].ad}</b><small>${v.ok ? `${say(v.y)} adet` : `${say(v.y)} / ${say(v.n)}`}</small><em>+${say(v.p)}</em>${v.ok ? '<i class="gr-ok">✓</i>' : `<button class="btn" data-act="vagon-sec" data-arg="${i}" ${el >= 1 && !T.tam ? '' : 'disabled'}>${el >= 1 ? 'Ekle' : 'Mal yok'}</button>`}</div>`; }).join('')}</div>
        ${son.length ? `<button class="btn buyuk ikincil gr-ayni" data-act="vagon-ayni">Geçen seferkini yükle<span>${son.map((o) => `<img src="${RES[o.k].img}" alt="${RES[o.k].ad}">`).join('')}</span></button>` : ''}
        <div class="sec gr-odul"><b>🎁 ${T.tam ? 'Bütün vagonlar doldu, ödülün' : 'Bütün vagonları ağzına kadar doldurursan'}</b><div class="costs">${this.odul(e.trenTamOdul(T.no))}</div></div>`;
    } else h += '<div class="sec gr-sef"><img src="img/gar-sef.webp" alt="İstasyon şefi"><div><b>Ne göndereceğin sana kalmış</b><small>Tren gelince vagonlara istediğin üründen, istediğin kadar koyarsın. Parası yükler yüklemez gelir.</small></div></div>';
    h += S ? `<div class="sec"><div class="row"><b>Gar ${lv}. seviye, ${GAR_LV[lv - 1].vagon} vagon</b></div><small>Sonraki seviyede ${S.L.vagon} vagon gelir.</small>${S.kilit ? `<small>🔒 ${S.why}</small>` : `<div class="costs">${this.cost(S.L.cost)}</div><button class="btn" data-act="gar-yap" ${S.ok ? '' : 'disabled'}>${S.ok ? 'Garı büyüt' : S.why}</button>`}</div>` : `<div class="sec"><b>Gar son seviyede, ${GAR_LV[lv - 1].vagon} vagon</b></div>`;
    return ['🚂 Tren Garı', h];
  },
  // vagon sayfası: üstte depodaki ürünler, altta miktar
  vVagon(T) {
    const e = this.eco, G = this.grS, v = T.V[G.i], kal = (k) => (v.y ? v.n - v.y : e.trenAdet(k)), en = (k) => Math.floor(Math.min(e.elde(k), kal(k))), L = v.y ? [v.k] : e.trenMal().filter((k) => e.elde(k) >= 1).map((k) => [k, e.trenFiyat(k, en(k))]).sort((a, b) => b[1] - a[1]).map((q) => q[0]);
    if (!L.length) return [`${G.i + 1}. vagon`, '<div class="sec"><b>Depoda trene konacak ürün yok</b></div><button class="btn buyuk ikincil" data-act="vagon-sec" data-arg="-1">Vagonlara dön</button>'];
    if (!L.includes(G.k)) { G.k = L[0]; G.n = null; } const k = G.k, mx = Math.max(1, en(k)); G.mx = mx; G.n = Math.min(mx, Math.max(1, G.n ?? mx));
    return [`${G.i + 1}. vagon`, `${v.y ? '' : `<div class="gr-mal">${L.map((q) => `<button class="${q === k ? 'secili' : ''}" data-act="vagon-mal" data-arg="${q}" aria-label="${RES[q].ad}"><img src="${RES[q].img}" alt=""><b>${kisa(e.elde(q))}</b></button>`).join('')}</div>`}
      <div class="gr-mik"><div class="gr-mb"><img src="${RES[k].img}" alt=""><div><b>${RES[k].ad}</b><small>Depoda ${kisa(e.elde(k))}, vagona ${v.y ? `${say(kal(k))} daha` : `en çok ${say(kal(k))}`} sığar</small></div><strong id="gr-n">${say(G.n)}</strong></div>
      <input class="kay" type="range" min="1" max="${mx}" value="${G.n}" data-gr="1" aria-label="Miktar" style="--d:${G.n / mx * 100}%"><div class="gr-hiz">${[[.25, 'Çeyrek'], [.5, 'Yarı'], [1, 'Hepsi']].map(([o, ad]) => `<button data-act="vagon-oran" data-arg="${o}">${ad}</button>`).join('')}</div>
      <div class="gr-dug"><button class="btn ikincil" data-act="vagon-sec" data-arg="-1">Geri</button><button class="btn" data-act="vagon"><span id="gr-p">Yükle +${say(this.grPara())}</span></button></div></div>`];
  },
  grPara() { const G = this.grS, v = this.eco.tren()?.V[G.i]; return v ? Math.max(0, this.eco.trenFiyat(G.k, G.n + (v.y || 0)) - (v.p || 0)) : 0; },
  grKay(t) { const G = this.grS; if (!G) return; G.n = +t.value; t.style.setProperty('--d', t.value / t.max * 100 + '%'); const n = document.getElementById('gr-n'), p = document.getElementById('gr-p'); if (n) n.textContent = say(G.n); if (p) p.textContent = `Yükle +${say(this.grPara())}`; },
  garEylem(a, arg) {
    const e = this.eco, g = this.g, now = Date.now();
    if (a === 'gar-yap') { const r = e.garYap(now); if (!r.ok) return g.ui.toast(r.why); g.ui.save?.(); if (r.ilk) { this.close(); g.garCiz(); g.garGit(); setTimeout(() => g.ui.modal({ title: '🚂 Tren Garı kuruldu!', vid: 'tren', tek: true, text: 'İlk tren geldi bile. Vagonlara istediğin ürünü yükle, parası hemen gelir. Tren 1 saat bekler.', btn: 'Vagonlara bak', btn2: 'Sonra', onBtn: () => this.open('gar') }), 1800); return; } this.sfx.play('levelup'); g.garCiz(); g.ui.toast(`Gar ${r.n}. seviye!`, `Artık ${GAR_LV[r.n - 1].vagon} vagon gelir`, 'img/m3/gar.webp'); return; }
    if (a === 'vagon-sec') { this.grS = +arg >= 0 ? { i: +arg } : null; this.body.scrollTop = 0; return; } if (a === 'vagon-mal') { this.grS = { i: this.grS.i, k: arg, n: null }; return; } if (a === 'vagon-oran') { const G = this.grS; G.n = Math.max(1, Math.round(G.mx * +arg)); return; }
    const T = e.tren(now); if (!T) { this.grS = null; return g.ui.toast('Tren kalktı', 'Sıradaki trene yüklersin'); } let R = [];
    if (a === 'vagon-ayni') { R = e.trenAyni(now); if (!R.length) return g.ui.toast('Yüklenecek mal yok'); } else { const G = this.grS, r = e.vagonYukle(G.i, G.k, G.n, now); if (!r.ok) return r.why && g.ui.toast(r.why); R = [{ i: G.i, ...r }]; this.grS = null; this.body.scrollTop = 0; }
    const p = R.reduce((q, r) => q + r.p, 0), tam = R.find((r) => r.tam)?.tam; R.forEach((r) => g.garAraba?.(r.i)); this.sfx.play('coin'); g.hud?.(true); g.ui.save?.(); if (tam) { this.sfx.play('win'); g.ui.toast('🚂 Tren tam yükle kalkıyor!', this.odulYazi(tam), 'img/gar-sef.webp'); } else g.ui.toast(`+${say(p)} konserve`, 'Araba yükü gara götürüyor', 'img/gar-sef.webp');
  },
};
