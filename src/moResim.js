// v145: mini oyun resimleri (img/mo, kaynakları Flow). Bir kez yüklenir; gelmediyse çizim kendi eski biçimine döner.
const H = {};
export const res = (ad) => { let i = H[ad]; if (!i) { i = H[ad] = new Image(); i.src = `img/mo/${ad}.webp`; } return i.complete && i.naturalWidth ? i : null; };
export const onYukle = (L) => L.forEach(res);
export const yildizlar = (n) => [0, 1, 2].map((i) => `<img src="img/mo/i-yildiz${i < n ? '' : 'bos'}.webp" alt="">`).join('');
// ekranı kaplayan arka plan; ufuk: resimdeki yatay çizgi (0-1), hedefY: ekranda geleceği yer
export function kapla(x, i, W, H0, ufuk = 0, hedefY = 0) { const w = i.naturalWidth, h = i.naturalHeight, k = Math.max(W / w, hedefY / (ufuk * h || 1), (H0 - hedefY) / (h * (1 - ufuk))); x.drawImage(i, (W - w * k) / 2, hedefY - ufuk * h * k, w * k, h * k); }
// dokuz parça çerçeve: köşeler bozulmadan kenarlar uzar
export function dokuz(x, i, a, b, w, h, s, d) { const X = [0, s, i.naturalWidth - s, i.naturalWidth], Y = [0, s, i.naturalHeight - s, i.naturalHeight], P = [a, a + d, a + w - d, a + w], Q = [b, b + d, b + h - d, b + h]; for (let m = 0; m < 3; m++) for (let n = 0; n < 3; n++) x.drawImage(i, X[m], Y[n], X[m + 1] - X[m], Y[n + 1] - Y[n], P[m], Q[n], P[m + 1] - P[m] + .5, Q[n + 1] - Q[n] + .5); }
