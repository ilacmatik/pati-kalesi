// v154: savaş uyarılarının ortak sahnesi: uçan düşman penceresi ve saldırı başı kartı.
// Her sahnenin bir resmi var; Flow'dan videosu gelince adı VIDEO listesine eklenir, resmin yerinde o oynar (vid/<ad>.mp4 ve vid/<ad>.jpg).
import { B, ENEMY, UNITS } from './data.js?v=159';
import { TUR } from './saldiriTur.js?v=159';
import { vidAcik, vidResim, vidYol } from './vidKart.js?v=159';
import { sim } from './simge.js?v=159';

export const VIDEO = ['ucan', 'kaptan', 'kopekler', 'tur-sis', 'tur-kusat', 'tur-simsek', 'tur-soygun', 'tur-dev', 'ejder', 'kurtkral', 'fareler', 'gece', 'mamut', 'firtina'];
const PATRON = ['firtina', 'ejder', 'mamut', 'kurtkral', 'kralbuldok', 'ayi', 'kaptan'], KOPEK = ['kralbuldok'], FARE = ['kilicli', 'mizrakci', 'sapanci', 'davulcu', 'koc', 'mancinik'];
const kes = (k) => `<img src="img/g-${k}.webp?v=158" onerror="this.onerror=null;this.src='${ENEMY[k].img}'" alt="">`;
// saldırının sahnesi: { ad, img, vid, on: önde duran düşman }
export function sahne(tur, kinds, gece) {
  const top = kinds.reduce((a, q) => a + q.n, 0), fare = kinds.reduce((a, q) => a + (FARE.includes(q.k) ? q.n : 0), 0) * 2 >= top; // ordunun yarısı fareyse fare ordusu sahnesi
  const p = kinds.find((q) => PATRON.includes(q.k))?.k, ad = tur === 'gok' ? 'ucan' : tur ? `tur-${tur}` : KOPEK.includes(p) && !VIDEO.includes(p) ? 'kopekler' : p === 'ayi' ? 'tur-dev' : p || (gece ? 'gece' : fare ? 'fareler' : 'dusman'), v = VIDEO.includes(ad);
  return { ad, img: v ? vidResim(ad) : tur ? TUR[tur].img : vidResim('dusman'), vid: v && vidAcik() ? vidYol(ad) : null, on: v || tur ? null : p || kinds[0]?.k };
}
// plandan sahne videosunun adı (uyarı kartı için); videosu yoksa genel sahne
export const planVid = (P) => { const c = {}; for (const q of P.list) c[q.kind] = (c[q.kind] || 0) + 1; const S = sahne(P.tur, Object.entries(c).map(([k, n]) => ({ k, n })), P.gece); return VIDEO.includes(S.ad) ? S.ad : 'dusman'; };
// saldırı başı kartı
export function gelisKart(el, title, list, tip, o = {}) {
  const S = sahne(o.tur, list, o.gece), top = list.reduce((a, q) => a + q.n, 0), ilk = [...list].sort((a, b) => (PATRON.includes(b.k) - PATRON.includes(a.k)) || b.n - a.n).slice(0, 4), kalan = top - ilk.reduce((a, q) => a + q.n, 0);
  el.innerHTML = `<div class="gl-sahne"><img class="gl-arka ${S.on ? 'los' : ''}" src="${S.img}" alt="">${S.vid ? '<video muted playsinline></video>' : ''}${S.on ? `<div class="gl-on">${kes(S.on)}</div>` : ''}<div class="gl-yazi"><b>${sim(title)}</b><small>${top} düşman${o.ordu ? ` · ${o.ordu}` : ''}</small></div></div>
    <div class="gl-liste">${ilk.map((q) => `<span>${kes(q.k)}<b>${q.n}</b></span>`).join('')}${kalan ? `<em>+${kalan}</em>` : ''}</div>${tip ? `<p class="gl-ipucu"><img src="${UNITS[tip].img}" alt=""><b>${UNITS[tip].ad}</b> iyi gelir</p>` : ''}`;
  const v = el.querySelector('video'); if (v) { v.muted = true; v.src = S.vid; v.onplaying = () => v.classList.add('var'); v.play().catch(() => {}); }
}
// uçan düşman penceresinin içi: kim geliyor, kim vurur, kim yetişemez
export function ucanIcerik(say, ordu, kuleSay) {
  const L = Object.keys(UNITS).filter((k) => ordu[k] > 0), uz = L.filter((k) => UNITS[k].range > 2), yak = L.filter((k) => UNITS[k].range <= 2);
  const as = (k) => `<span><img src="${UNITS[k].img}" alt="${UNITS[k].ad}"><b>${ordu[k]}</b></span>`;
  return `<div class="uc-kim">${Object.entries(say).map(([k, n]) => `<span>${kes(k)}<b>${n}</b><small>${ENEMY[k].ad}</small></span>`).join('')}</div>
    <div class="uc-sat iyi"><p>✓ Vurabilir</p><div>${uz.map(as).join('')}${kuleSay ? `<span><img src="${B.kule.img}" alt="Kule"><b>${kuleSay}</b></span>` : ''}${!uz.length ? '<em>Okçun yok, uçanlar depodan ürün çalar</em>' : ''}</div></div>
    ${yak.length ? `<div class="uc-sat kotu"><p>✕ Yetişemez</p><div>${yak.map(as).join('')}</div></div>` : ''}`;
}
export const ucanSahne = () => VIDEO.includes('ucan') ? { vid: 'ucan' } : { img: 'img/tur-gok.jpg', kapla: true };
