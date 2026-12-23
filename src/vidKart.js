// v149: kısa sahne videoları (sessiz, 3 sn). Pencerede resmin yerine, savaşta üstte küçük kart olarak oynar.
// Telefon düşük kalitedeyse, veri tasarrufu açıksa ya da hareket azaltma istenmişse aynı sahnenin resmi görünür.
import { sim } from './simge.js?v=152';

const V = '?v=149', hazir = new Map(); // ad → blob adresi (tekrar tekrar indirilmesin)
export const vidAcik = () => !(['endusuk', 'dusuk'].includes(localStorage.getItem('pk_kalite')) || navigator.connection?.saveData || matchMedia('(prefers-reduced-motion: reduce)').matches);
export const vidResim = (ad) => `vid/${ad}.jpg`;
export const vidYol = (ad) => hazir.get(ad) || `vid/${ad}.mp4${V}`;
// oyun açıldıktan sonra sırayla sessizce indirilir; uyarı geldiğinde beklemeden oynar
export async function vidHazirla(L) {
  if (!vidAcik()) return;
  for (const ad of L) if (!hazir.has(ad)) try { const r = await fetch(`vid/${ad}.mp4${V}`); if (r.ok) hazir.set(ad, URL.createObjectURL(await r.blob())); } catch { return; }
}
let zaman = 0;
export function vidKapat() { clearTimeout(zaman); const e = document.getElementById('vk'); if (!e) return; const v = e.querySelector('video'); v?.pause(); v?.removeAttribute('src'); e.remove(); document.body.classList.remove('vk-acik'); e._son?.(); }
// savaş kartı: kendiliğinden gider, dokununca kapanır, oyunu durdurmaz
export function vidKart(ad, baslik, alt, o = {}) {
  vidKapat(); const e = document.createElement('button'); e.id = 'vk'; e.className = `vk ${o.sinif || ''}`; e._son = o.son; e.setAttribute('aria-label', `${baslik}. Kapat`);
  e.innerHTML = `<img src="${vidResim(ad)}" alt="">${vidAcik() ? '<video muted playsinline preload="auto"></video>' : ''}<span><b>${sim(baslik)}</b>${alt ? `<small>${sim(alt)}</small>` : ''}</span>`;
  const v = e.querySelector('video'); if (v) { v.muted = true; v.src = vidYol(ad); v.onplaying = () => v.classList.add('var'); v.play().catch(() => {}); }
  e.onclick = vidKapat; document.getElementById('hud').appendChild(e); document.body.classList.add('vk-acik'); zaman = setTimeout(vidKapat, o.sure || 3300);
}
