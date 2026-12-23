// v113: Savaş sahnesi. Sonsuz Kule, sefer, canavar avı ve düello sonuçları artık düz bir yazı değil:
// 1) karşılaşma (iki taraf, güç çubukları) 2) çarpışma (vuruşlar, sarsıntı) 3) sonuç (zafer/yenilgi, ganimet, yaralı, kaçan).
// vid/ klasöründe video varsa resim yerine sessiz döngü oynar; yoksa resim kullanılır. Kan ve vahşet yok.
const VID = { carpisma: 'vid/savas-carpisma.mp4', zafer: 'vid/savas-zafer.mp4', yenilgi: 'vid/savas-yenilgi.mp4' };
const IMG = { carpisma: 'img/savas-carpisma.jpg', zafer: 'img/zafer.jpg', yenilgi: 'img/yenilgi.jpg', yedek: 'img/ev-istila.jpg' };
const medya = (k) => `<img class="ss-bg" src="${IMG[k]}" onerror="this.onerror=null;this.src='${IMG.yedek}'" alt=""><video class="ss-bg ss-vid" muted playsinline ${k === 'carpisma' ? 'loop' : ''} autoplay preload="auto" src="${VID[k]}?v=113" onloadeddata="this.classList.add('var')" onerror="this.remove()"></video>`;

export function savasSahne(o) {
  // o: { baslik, biz: {ad, img, guc, yuzler[]}, onlar: {ad, img, guc}, win, ganimet: [{img, n, ad}], yarali, kayip, not, sfx, onClose }
  document.querySelector('.ss')?.remove();
  const el = document.createElement('div'); el.className = 'ss faz1';
  const B = o.biz, O = o.onlar, max = Math.max(B.guc || 1, O.guc || 1);
  el.innerHTML = `<div class="ss-sahne">${medya('carpisma')}<div class="ss-karart"></div>
    <div class="ss-bas">${o.baslik}</div>
    <div class="ss-taraf biz"><div class="ss-yuz">${(B.yuzler || [B.img]).slice(0, 3).map((s, i) => `<img class="y${i}" src="${s}" alt="">`).join('')}</div><b>${B.ad}</b><div class="ss-guc"><i style="--g:${(B.guc / max * 100).toFixed(0)}%"></i></div><small>⚔ ${Math.round(B.guc).toLocaleString('tr-TR')}</small></div>
    <div class="ss-vs">VS</div>
    <div class="ss-taraf onlar"><div class="ss-yuz"><img class="y0" src="${O.img}" alt=""></div><b>${O.ad}</b><div class="ss-guc"><i style="--g:${(O.guc / max * 100).toFixed(0)}%"></i></div><small>⚔ ${Math.round(O.guc).toLocaleString('tr-TR')}</small></div>
    <div class="ss-vurus">${['💥', '⚔️', '✨', '💫', '🛡️', '💥'].map((e, i) => `<span class="v${i}">${e}</span>`).join('')}</div>
    <button class="ss-gec" aria-label="Geç">Geç ›</button></div>
    <div class="ss-sonuc"><div class="ss-kart ${o.win ? 'zafer' : 'yenilgi'}"><div class="ss-medya">${medya(o.win ? 'zafer' : 'yenilgi')}<div class="ss-serit">${o.win ? '🏆 ZAFER!' : o.serit || '🏳️ Geri çekildik'}</div></div>
      <div class="ss-govde"><b class="ss-alt">${o.alt || ''}</b>
      ${o.ganimet?.length ? `<div class="ss-blok"><small>🎁 Ganimet</small><div class="ss-ganimet">${o.ganimet.map((g) => `<span><img src="${g.img}" alt="">+${g.n}<em>${g.ad}</em></span>`).join('')}</div></div>` : ''}
      <div class="ss-blok ss-durum"><span>🩹 Yaralı <b>${o.yarali || 0}</b><em>Revirde iyileşir</em></span><span>🏃 Kaçan <b>${o.kayip || 0}</b><em>${o.kayip ? 'Takviye yeniden eğitir' : 'Kimse kaybolmadı'}</em></span></div>
      ${o.not ? `<p class="ss-not">${o.not}</p>` : ''}</div>
      <button class="big-btn small ss-tamam">Tamam</button></div></div>`;
  document.body.appendChild(el);
  const zaman = []; if (o.yalnizSonuc) setTimeout(() => sonuc(), 0);
  const sonuc = () => { zaman.forEach(clearTimeout); el.className = 'ss faz3'; o.sfx?.(o.win ? 'win' : 'lose'); };
  if (!o.yalnizSonuc) zaman.push(setTimeout(() => { el.className = 'ss faz2'; o.sfx?.('hit'); }, 1500));
  if (!o.yalnizSonuc) zaman.push(setTimeout(() => { el.classList.add(o.win ? 'biz-kazan' : 'onlar-kazan'); }, 2600));
  if (!o.yalnizSonuc) zaman.push(setTimeout(sonuc, 3900));
  el.querySelector('.ss-gec').onclick = sonuc;
  el.querySelector('.ss-tamam').onclick = () => { el.classList.add('kapan'); setTimeout(() => el.remove(), 250); o.onClose?.(); };
  return el;
}
