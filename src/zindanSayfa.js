// v181: Kayıp Zindan'ın tanıtım sayfası; oyunun kendisi zindanOyun.js'te
import { ZIN_KALE, ZIN_ODA, zinDusman, zinOdaOdul } from './zindan.js?v=196';
import { ZindanOyun } from './zindanOyun.js?v=196';
import { vidAcik, vidYol } from './vidKart.js?v=196';
export const ZindanSayfa = {
  vKayipZindan() {
    const e = this.eco; if (!e.zinAcik()) return ['Kayıp Zindan', `<div class="sec">Kayıp Zindan ${ZIN_KALE}. kalede açılır.</div>`]; const Z = e.zin, h = e.zinHak(), r = Z.r, D = zinDusman(Z.sv, ZIN_ODA), T = e.zinTemel();
    return ['Kayıp Zindan', `<div class="zn-kapak"><div><small>Zindan seviyesi</small><b>${Z.sv}</b></div><div><small>Geçtiğin oda</small><b>${Z.oda}</b></div><div><small>Bugünkü hak</small><b>${Math.max(0, h)}</b></div></div>
      <div class="zn-reis"><img src="img/d-${D.id}.jpg" alt=""><div><b>Son odada: ${D.ad}</b><small>On odayı geç, reisi yen, ${Z.sv + 1}. zindan açılsın.</small></div></div>
      <button class="btn buyuk" data-act="zn-gir" ${r || h > 0 ? '' : 'disabled'}>${r ? `Devam et: ${r.oda}. oda` : h > 0 ? 'Zindana gir' : 'Yarın yeni hakkın gelir'}</button>
      <div class="sec zn-odul"><b>Yolun sonundaki ödül</b><div class="ok-satir">${this.odulKare(Object.fromEntries(Object.entries(zinOdaOdul(Z.sv, ZIN_ODA, Math.max(1, e.w.castle))).filter(([k]) => k !== 'kart')))}<span class="ok-kare mor"><img src="img/y/al-paket.webp" alt="kart paketi"><i>1</i></span></div></div>
      <div class="sec zn-kural"><p><img src="img/y/gu-yumruk.webp" alt=""><span>Kralı <b>sen yürüt, sen vur</b>. Yer kızarınca taklayla kaç. Her odadan sonra üç güçten birini seç.</span></p><p><img src="img/y/gu-can.webp" alt=""><span>4. ve 8. odada istersen güç yerine <b>dinlenip</b> canını doldur. Reis kapısında canın kendiliğinden dolar.</span></p><p><img src="img/ks-${e.kostum().id}.jpg" alt=""><span>Canın <b>${T.can}</b>, vuruşun <b>${Math.round(T.vur)}</b>. Kahraman yıldızların ikisini de artırır. Askerlerin zarar görmez.</span></p></div>`];
  },
  znEylem(a) {
    if (a !== 'zn-gir') return; const r = this.eco.zinGir(); if (!r.ok) return this.g.ui.toast(r.why); this.g.ui.save?.();
    const ac = () => { this.close(); try { new ZindanOyun(this.g, () => this.open('kayipzindan')); } catch (e) { window.pkHata?.(e, 'zindan'); this.g.alan?.kapat?.(); this.g.ui.toast('Zindan açılamadı', 'Bir daha dene'); } }; if (r.devam || !vidAcik()) return ac();
    const o = document.createElement('div'); o.className = 'zn-vid'; o.style.backgroundImage = 'url(vid/zindan.jpg)'; o.innerHTML = '<video muted playsinline></video><small>Geçmek için dokun</small>'; document.body.appendChild(o); const v = o.firstChild; let bitti = false; const gec = () => { if (bitti) return; bitti = true; v.pause(); v.removeAttribute('src'); ac(); setTimeout(() => o.remove(), 60); }; v.muted = true; v.src = vidYol('zindan'); v.onended = v.onerror = o.onclick = gec; setTimeout(gec, 4500); v.play().catch(gec);
  },
};
