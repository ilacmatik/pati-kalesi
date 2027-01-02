// v181: Efsane Yolu sayfası: seviye, yana kayan ödül yolu ve dostlar tek ekranda
import { EY, EY_N, ARMA_AD, DOST, EY_KOSTUM, eyLv, eyOdul } from './efsaneYolu.js?v=203';
const say = (n) => Math.floor(n).toLocaleString('tr-TR'), kisa = (v) => v >= 1e6 ? (v / 1e6).toFixed(1).replace('.0', '').replace('.', ',') + 'M' : v >= 1e4 ? Math.round(v / 1000) + 'B' : say(v);
const yuz = (O) => O.arma ? [`img/y/arma-${O.arma}.webp`, ARMA_AD[O.arma - 1], 'Üretim ve ordu +%1'] : O.dost ? [`img/y/dost-${O.dost}.webp`, DOST[O.dost].ad, 'Kralla gezer'] : O.kostum ? [`img/ks-${O.kostum}.jpg`, EY_KOSTUM[O.kostum], 'Kral kostümü'] : ['img/i-sandik-altin.png', 'Efsane hazinesi', 'Bol ödül'];
export const EfsaneSayfa = {
  vEfsaneYolu() {
    const e = this.eco, l = e.w.lvl || 1, u = e.eyUlas(), h = e.eyHazir(), k = e.eyArma(), c = Math.max(1, e.w.castle), son = Math.min(EY_N - 1, u), hed = eyLv(son), bas = u ? eyLv(u - 1) : 1, yz = u >= EY_N ? 100 : (l - bas) / (hed - bas) * 100;
    const ust = `<div class="ey-ust"><img src="img/y/arma-${k || 1}.webp" class="${k ? '' : 'yok'}" alt=""><div><b>${k ? ARMA_AD[k - 1] : u ? 'Ödüllerin seni bekliyor' : `${EY.ilk}. seviyede başlar`}</b><span class="pbar"><i style="width:${yz}%"></i></span><small>Seviye ${l}${u >= EY_N ? ', yolun sonuna geldin!' : `, sonraki ödül ${hed}. seviyede`}${k ? `. Armaların: üretim ve ordu +%${Math.round(e.eyBonus() * 100)}` : ''}</small></div></div>`;
    const yol = Array.from({ length: EY_N }, (_, i) => { const O = eyOdul(i, c), [im, ad, alt] = yuz(O), al = e.eyAlindi(i), hz = i < u && !al; return `<div class="ey-kart ${al ? 'alindi' : hz ? 'hazir' : i === u ? 'sirada' : ''}" data-i="${i}"><em>Seviye ${eyLv(i)}</em><img src="${im}" alt=""><b>${ad}</b><small>${alt}</small><div class="ey-ek"><span><img src="img/i-hizlan.png" alt="saat hızlandırma">${O.mal.h60}</span><span><img src="img/i-parca.png" alt="kahraman parçası">${O.mal.parca}</span><span><img src="img/ocak/altin.webp" alt="kraliyet altını">${O.altin}</span><span><img src="img/i-anahtar.png" alt="anahtar">${O.mal.anahtar}</span></div>${al ? '<u>✓ Alındı</u>' : hz ? `<button class="btn" data-act="ey-al" data-arg="${i}">Al</button>` : '<u>🔒</u>'}</div>`; }).join('');
    const dost = Object.entries(DOST).map(([id, D]) => { const v = e.dostVar(id), s = e.w.eyol?.dost === id; return `<button class="${s ? 'secili' : ''} ${v ? '' : 'yok'}" data-act="ey-dost" data-arg="${id}" ${v ? '' : 'disabled'} aria-pressed="${s}"><img src="img/y/dost-${id}.webp" alt=""><small>${D.kisa}</small></button>`; }).join('');
    return ['👑 Efsane Yolu', `${ust}${h > 1 ? `<button class="btn buyuk" data-act="ey-hepsi">🎁 ${h} ödülün hepsini al</button>` : ''}<div class="ey-yol" tabindex="0" aria-label="Ödül yolu, yana kaydır">${yol}</div><div class="sec ey-dost"><b>Yanında kim gezsin?</b><div>${dost}</div></div>`];
  },
  // sayfa açılınca yol, sıradaki ödüle kayar
  eyKay() { const y = this.body.querySelector('.ey-yol'); if (!y) return; const e = this.eco; let i = 0; while (i < e.eyUlas() && e.eyAlindi(i)) i++; const k = y.children[Math.min(i, EY_N - 1)]; if (k) y.scrollLeft = k.offsetLeft - y.offsetLeft - (y.clientWidth - k.offsetWidth) / 2; },
  eyEylem(a, arg) {
    const e = this.eco, g = this.g;
    if (a === 'ey-dost') { const r = e.dostSec(arg); if (!r.ok) return g.ui.toast(r.why); g.dostKur?.(); this.sfx.play('pop'); g.ui.save?.(); return; }
    const L = []; if (a === 'ey-hepsi') { for (let i = 0; i < EY_N; i++) { const r = e.eyAl(i); if (r.ok) L.push(r); } } else { const r = e.eyAl(+arg); if (!r.ok) return g.ui.toast(r.why); L.push(r); } if (!L.length) return;
    this.sfx.play('win'); g.dostKur?.(); g.hud?.(true); g.ui.save?.(); const T = L.reduce((t, r) => { for (const [k, v] of Object.entries(r.got)) t[k] = (t[k] || 0) + v; t.altin = (t.altin || 0) + r.O.altin; return t; }, {}), ad = L.map((r) => yuz(r.O)[1]);
    g.ui.toast(L.length > 1 ? `👑 ${L.length} ödül alındı!` : `👑 ${ad[0]}`, `${T.h60} saat hızlandırma, ${T.altin} kraliyet altını, ${T.anahtar || 0} anahtar`, yuz(L[L.length - 1].O)[0]);
    const K = L.filter((r) => r.O.kostum).pop()?.O.kostum; if (K) g.ui.modal({ title: `👑 ${EY_KOSTUM[K]}`, img: `img/ks-${K}.jpg`, text: 'Efsane kostümün hazır! Kral dolabından istediğin zaman değiştirebilirsin.', btn: 'Hemen giy', btn2: 'Sonra', onBtn: () => { if (e.kostumSec(K).ok) { g.kostumUygula(); this.sfx.play('pop'); g.ui.save?.(); } } });
  },
};
