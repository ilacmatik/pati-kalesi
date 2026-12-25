// v164: hesabı kalıcı silme penceresi (ana ekran ve Ayarlar açar). Şifre sorulur: hem onay, hem Firebase'in istediği taze giriş.
import { Save } from './save.js?v=165';
import { castleName } from './levels.js?v=165';
import { sim } from './simge.js?v=165';
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function hesapSilAc({ onAc, onKapat, onBitti }) {
  const u = Save.user; if (!u || document.querySelector('.hsl')) return; const w = u.world, d = document.createElement('div'); d.className = 'hsl'; onAc?.();
  const kurucu = !!w?.kurucu;
  d.innerHTML = `<form class="hsl-k" role="dialog" aria-modal="true" aria-labelledby="hsl-b"><h3 id="hsl-b">Hesabı sil</h3><div class="hsl-ic"><div class="hsl-kim"><img src="img/portre-uzgun.jpg" alt=""><div><b>${esc(u.name)}</b><small>${w ? `Seviye ${w.lvl} · ${castleName(w.castle || 1)}` : 'Yeni krallık'}</small></div></div>
    ${kurucu ? '<p>Bu, oyunu kuran hesap. Silinirse yönetim yetkisi geri gelmez, o yüzden buradan silinemez.</p>' : `<p>Bu krallık <b>kalıcı olarak silinir</b>, geri getirilemez. Aile sıralamasından da çıkar.</p><input type="text" name="username" autocomplete="username" value="${esc(u.name).replace(/"/g, '&quot;')}" hidden readonly><label for="hsl-s">Bu hesabın şifresi</label><input id="hsl-s" type="password" autocomplete="current-password" maxlength="32" placeholder="Şifre"><p class="hsl-h" role="alert"></p><button class="hsl-sil" type="submit">Kalıcı olarak sil</button>${u.uid ? '<button class="hsl-tel" type="button">Silme, yalnız bu telefondan kaldır</button><small class="hsl-not">Şifreni bilmiyorsan bunu seç. Krallık bulutta kalır, sonra şifreyle yine girilebilir.</small>' : ''}`}
    <button class="hsl-v" type="button">Vazgeç</button></div></form>`;
  d.innerHTML = sim(d.innerHTML); document.body.append(d);
  const $ = (q) => d.querySelector(q), hata = (t) => { $('.hsl-h').textContent = t; }; let mesgul = false;
  const kapat = () => { if (mesgul) return; d.remove(); onKapat?.(); };
  const yap = async (dugme, yazi, is, tur) => { if (mesgul) return; mesgul = true; hata(''); const t = dugme.textContent; for (const b of d.querySelectorAll('button')) b.disabled = true; dugme.textContent = yazi; let h; try { h = await is(); } catch (e) { console.warn(e); h = 'Bir sorun oldu, tekrar dene'; }
    mesgul = false; if (h) { for (const b of d.querySelectorAll('button')) b.disabled = false; dugme.textContent = t; hata(h); return; } d.remove(); onBitti(tur); };
  $('.hsl-v').onclick = kapat; d.onclick = (e) => { if (e.target === d) kapat(); }; d.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Escape') kapat(); };
  $('form').onsubmit = (e) => { e.preventDefault(); if (kurucu) return; const s = $('#hsl-s').value; if (!s) { hata('Önce şifreyi yaz'); $('#hsl-s').focus(); return; } yap($('.hsl-sil'), 'Siliniyor…', () => Save.hesapSil(s), 'silindi'); };
  if ($('.hsl-tel')) $('.hsl-tel').onclick = () => yap($('.hsl-tel'), 'Kaldırılıyor…', () => Save.telefondanKaldir(), 'kaldirildi');
}
