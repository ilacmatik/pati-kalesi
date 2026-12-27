// v169: Krallığı devretme sayfası: Devret, Nasıl olur, Bonuslar. Devredince eski krallık 7 gün saklanır, istenirse geri dönülür.
import { PRESTIGE } from './data.js?v=178';
import { DIYAR } from './diyar.js?v=178';
import { newWorld } from './economy.js?v=178';
import { castleName } from './levels.js?v=178';
import { Save, DEVIR_GUN } from './save.js?v=178';
const kalan = (ms) => { const s = Math.max(0, ms) / 36e5; return s >= 24 ? `${Math.floor(s / 24)} gün ${Math.floor(s % 24)} saat` : s >= 1 ? `${Math.floor(s)} saat` : `${Math.max(1, Math.round(s * 60))} dakika`; };
const KALIR = [['img/i-kahraman.png', 'Kahramanlar, yıldızları ve aksesuarları'], ['img/i-anahtar.png', 'Çantadaki eşyalar ve anahtarlar'], ['img/m3/eser-ambar.webp', 'Kraliyet Ambarı, eserleri ve nişanlar'], ['img/ocak/altin.webp', 'Kraliyet altını, Ocak güçleri ve kalfalar'], ['img/i-kostum.png', 'Özel kostümler'], ['img/i-altinpati.png', 'Altın Pati ve kalıcı bonuslar']];
const GIDER = [['img/i-kale.png', 'Kale 1. seviyeye iner'], ['img/m3/oduncu.webp', 'Bütün binalar ve surlar'], ['img/konserve.png', 'Konserve, odun, taş ve ürünler'], ['img/i-ordu.png', 'Ordu ve araştırmalar'], ['img/i-harita.png', 'Bölgeler ve fetihler'], ['img/i-gunluk.png', 'Krallık seviyesi, hikâye ve sezon kartı']];
export const DevirSayfa = {
  // şu anki krallığın geri dönülebilecek eskisi
  devirEski() { const D = Save.devirBak(); return D && D.reign === (this.eco.w.reign || 1) - 1 ? D : null; },
  vKrallik() {
    const e = this.eco, now = Date.now(), P = e.prestige, c = e.canPrestige(), S = this.diyarSec || 'ova', gain = e.prestigeGain(), E = this.devirEski();
    const [ks, kt] = this.icSek('krallik', [['devir', E ? '⏳ Deneme' : '👑 Devret'], ['nasil', '📖 Nasıl olur?'], ['bonus', '🐾 Bonuslar']]);
    let h = `${kt}<div class="altin-pati"><img src="img/i-altinpati.png" alt=""><b>${P.pts}</b><span>Altın Pati</span><small>${P.n ? `${P.n + 1}. krallığın` : 'İlk krallığın'} · ${DIYAR[e.diyar].ikon} ${DIYAR[e.diyar].ad}</small></div>`;
    if (ks === 'devir' && E) h += `<div class="sec dv-deneme"><b>⏳ Deneme süresi</b><div class="dv-kalan"><b>${kalan(E.until - now)}</b><small>kaldı</small></div><div class="pbar"><i style="width:${Math.max(2, (E.until - now) / (DEVIR_GUN * 864e3))}%"></i></div>
      <div class="dv-eski"><img src="img/i-kale.png" alt=""><span><small>Eski krallığın saklanıyor</small><b>${castleName(E.castle)} · Seviye ${E.lvl}</b></span></div>
      <button class="btn buyuk" data-act="devir-don">↩ Eski krallığıma dön</button><button class="btn ikincil genis-btn" data-act="devir-kal">Burada kalıyorum</button>
      <small>Dönersen eski krallığın bıraktığın gibi açılır. Bu krallıkta kazandıkların ve devirden gelen Altın Pati geri gider. Süre bitince burası kalıcı olur.</small></div>`;
    else if (ks === 'devir') h += `<div class="sec"><div class="dv-kazan"><span>Şimdi devredersen</span><b>+${gain} <img src="img/i-altinpati.png" alt="Altın Pati"></b></div><p class="dv-guven"><img src="img/ocak/kilit.webp" alt="">${DEVIR_GUN} gün deneme hakkın var. Beğenmezsen eski krallığına kaldığı yerden dönersin.</p>${this.diyarKart()}
      <button class="btn buyuk ${c.ok ? '' : 'ikincil'}" data-act="krallik-devret" ${c.ok ? '' : 'disabled'}>👑 ${c.ok ? `Devret ve başla: ${DIYAR[S].ad}` : c.why}</button></div>`;
    else if (ks === 'nasil') { const w = e.w, k = w.castle * 4, l = Math.floor((w.lvl || 1) / 2), t = Math.floor((w.tower?.best || 0) / 4), D = DIYAR[e.diyar]; let sv = e.perkLv('bereket'), p = P.pts + (E ? 0 : gain), n0 = sv; while (sv < PRESTIGE.perks.bereket.max && p >= PRESTIGE.cost(sv)) { p -= PRESTIGE.cost(sv); sv++; } const liste = (L) => L.map(([img, ad]) => `<li><img src="${img}" alt="">${ad}</li>`).join('');
      h += `<div class="sec dv-adim"><div><i>1</i><b>Devret</b><small>Krallığını prense bırak, yeni diyarını seç</small></div><div><i>2</i><b>Altın Pati al</b><small>Kalıcı bonuslara harca</small></div><div><i>3</i><b>Hızlı büyü</b><small>Bonuslar her krallıkta sürer</small></div></div>
      <div class="dv-iki"><div class="sec kalir"><b>Sende kalır</b><ul>${liste(KALIR)}</ul></div><div class="sec gider"><b>Sıfırlanır</b><ul>${liste(GIDER)}</ul></div></div>
      <div class="sec"><b>🐾 Altın Pati hesabı</b><div class="dv-hesap"><span>Kale (${w.castle} × 4)</span><b>+${k}</b><span>Krallık seviyesi (${w.lvl || 1} ÷ 2)</span><b>+${l}</b><span>Sonsuz Kule rekoru (${w.tower?.best || 0} ÷ 4)</span><b>+${t}</b><span>Başlangıç payı</span><b>−6</b>${D.pati > 1 ? `<span>${D.ad} bonusu</span><b>×${String(D.pati).replace('.', ',')}</b>` : ''}<span><b>Toplam</b></span><b class="iyi">${gain}</b></div>${sv > n0 ? `<small>Örnek: hepsini Bereket'e verirsen ${sv}. seviye olur, bütün üretimin <b>%${sv * 5} artar</b>.</small>` : ''}</div>
      <div class="sec"><b>⏳ ${DEVIR_GUN} günlük deneme</b><small>Eski krallığın hesabında saklanır, başka telefondan girsen de durur. Bu sayfadan istediğin an dönersin. Dönünce oyunu o kadar gün kapatmışsın gibi açılır: inşaatlar biter, üretim yokluk sınırına kadar birikir. Denemede kazandıkların geri gelmez. Süre bitince ya da "Burada kalıyorum" deyince eski krallık silinir.</small></div>`; }
    else { h += `<div class="sec"><div class="perkler">`; for (const [id, Pk] of Object.entries(PRESTIGE.perks)) { const lv = e.perkLv(id), cost = PRESTIGE.cost(lv), max = lv >= Pk.max; h += `<div class="perk"><span class="ico">${Pk.ico}</span><span><b>${Pk.ad} <small>${lv}/${Pk.max}</small></b><small>${Pk.desc}</small></span><button class="btn kucuk2" data-act="perk" data-arg="${id}" ${max || P.pts < cost ? 'disabled' : ''}>${max ? 'Tam' : `${cost} 🐾`}</button></div>`; } h += '</div></div>'; }
    return ['Yeni Krallık', h];
  },
  devirEylem(a) {
    const e = this.eco, g = this.g, git = () => { g.paused = true; setTimeout(() => location.reload(), 1900); };
    if (a === 'krallik-devret') {
      const S = this.diyarSec || 'ova', gain = e.prestigeGain(); if (this.devirEski()) return g.ui.toast('Deneme sürüyor', 'Önce eski krallığına dön ya da burada kalmayı seç');
      g.ui.modal({ title: 'Krallığı devret?', img: `img/diyar-${S}.jpg`, text: `+${gain} Altın Pati kazanacaksın. Yeni yurdun: ${DIYAR[S].ad}. Binaların, kaynakların, ordun ve kalen sıfırdan başlar. Kahramanların, eşyaların, eserlerin ve bonusların kalır. ${DEVIR_GUN} gün içinde istersen eski krallığına dönersin.`, btn: 'Vazgeç', btn2: '👑 Devret', onBtn2: () => {
        const c = e.canPrestige(); if (!c.ok) return g.ui.toast(c.why); // önce sakla: saklanamazsa devredilmez
        if (!Save.devirYaz(g.saveData(), Date.now())) return g.ui.toast('Eski krallık saklanamadı', 'Telefonda yer aç, sonra tekrar dene. Krallığın aynen duruyor');
        const r = e.doPrestige(Date.now(), newWorld, S); if (!r.ok) { Save.devirSil(); return g.ui.toast(r.why); }
        g.ui.save?.(); g.ui.toast('Yeni krallık kuruluyor…', `+${r.gain} Altın Pati${r.hat ? ` · ${DIYAR[r.hat].hatira.ad} senin` : ''}. ${DEVIR_GUN} gün denemen başladı`, 'img/i-altinpati.png'); git(); } });
    } else if (a === 'devir-don') { const E = this.devirEski(); if (!E) return;
      g.ui.modal({ title: '↩ Eski krallığına dön?', img: 'img/cevrimdisi.jpg', text: `${castleName(E.castle)}, Seviye ${E.lvl} krallığın bıraktığın gibi açılır. Bu yeni krallıkta kazandıkların ve devirden gelen Altın Pati gider.`, btn: 'Vazgeç', btn2: '↩ Geri dön', onBtn2: () => { if (!Save.devirDon()) return g.ui.toast('Geri dönülemedi', 'Tekrar dene, eski krallığın hâlâ saklı'); g.ui.toast('Eski krallığın açılıyor…', 'Kaldığın yerden devam', 'img/i-kale.png'); git(); } });
    } else g.ui.modal({ title: 'Burada kalıyor musun?', img: `img/diyar-${e.diyar}.jpg`, text: 'Deneme biter, eski krallığın silinir. Bundan sonra geri dönülemez.', btn: 'Vazgeç', btn2: 'Burada kal', onBtn2: () => { Save.devirSil(); this.sfx.play('levelup'); g.ui.toast('Yeni krallığın kalıcı oldu', 'Hayırlı olsun!', 'img/i-altinpati.png'); this.render(); } });
  },
};
