// v158: Fetih haritası sayfası ve bina yolu kartları (Panels'e karışır)
import { BOLGE, YURT, BOLGE_MAX, FETIH_KALE } from './fetih.js?v=167';
import { B, RES, ENEMY } from './data.js?v=167';
import { YOL, YOL_LV, yolSinif } from './yol.js?v=167';
import { TIPLER, tipi, KADEME, kademeOdul, doluluk, EN_AZ } from './aileHedef.js?v=167';
import { fmtTime } from './economy.js?v=167';
const say = (n) => Math.round(n).toLocaleString('tr-TR'), kisa = (v) => v >= 1e6 ? (v / 1e6).toFixed(1).replace('.0', '').replace('.', ',') + 'M' : v >= 1e4 ? Math.round(v / 1000) + 'B' : say(v);
const ARAZI = { cayir: ['#9ccb62', '#7fb04a'], orman: ['#5f9a4c', '#477c39'], dag: ['#b3a893', '#8d826d'], col: ['#ecca7e', '#d0a653'], kar: ['#e6f0f7', '#b9cfde'], kristal: ['#a99be0', '#7f6fc4'] };
// arazi süsü: [şekil, dx, dy]
const SUS = { cayir: 'M-6 3.4q.8-2 1.6 0M5 4.4q.8-2 1.6 0M-7-3q.8-2 1.6 0', orman: 'M-8 5l1.7-4 1.7 4zM5 5.6l1.9-4.5L8.8 5.6zM-8.500-2.500l1.500-3.600 1.500 3.600z', dag: 'M-9 5.500l3-6 3 6zM4 6l2.600-5L9.200 6z', col: 'M-9 4q2.500-3 5 0M4 5.500q2.500-3 5 0M4-4q2-2 4 0', kar: 'M-9 5.500l3-6 3 6zM4.500 5.500l2.400-5 2.400 5z', kristal: 'M-7 5l-1.300-3L-7-1l1.300 3zM6.500 6L5 2.500 6.500-1 8 2.500z' };

export const FetihSayfa = {
  fetihHarita(sec) {
    const e = this.eco, F = e.w.fetih, yol = F?.yol, sal = F?.sal;
    const alan = BOLGE.map((R, i) => { const d = e.bolgeDurum(i), [a, k] = ARAZI[R.arazi]; return `<path class="ft-al ${d}" d="${R.d}" fill="${a}" stroke="${k}"/><path class="ft-sus ${d}" d="${SUS[R.arazi]}" transform="translate(${R.x} ${R.y})" fill="${R.arazi === 'cayir' || R.arazi === 'col' ? 'none' : k}" stroke="${k}"/>`; }).join('');
    const biz = BOLGE.map((R, i) => e.bolgem(i) ? `<path class="ft-biz ${sal?.i === i ? 'alarm' : ''}" d="${R.d}"/>` : '').join('');
    const dug = BOLGE.map((R, i) => { const d = e.bolgeDurum(i), x = e.bolgem(i);
      return `<button class="ft-n ${d} ${i === sec ? 'secili' : ''} ${sal?.i === i ? 'alarm' : ''}" style="left:${R.x}%;top:${R.y / 1.28}%" data-act="ft-sec" data-arg="${i}" aria-pressed="${i === sec}" aria-label="${R.ad}, ${{ bizim: 'senin', acik: 'alınabilir', kilit: `${R.kale}. kalede açılır`, uzak: 'uzakta' }[d]}"><img src="${d === 'acik' ? ENEMY[R.dus].img : RES[R.mal].img}" alt="">${d === 'bizim' ? `<i>${x.lv}</i>` : d === 'acik' ? '<i class="kl">⚔</i>' : d === 'kilit' ? `<i class="kk">${R.kale}</i>` : ''}</button>`; }).join('');
    let yl = ''; if (yol) { const R = BOLGE[yol.i], k = R.kom.find((j) => j < 20 && e.bolgem(j)), P = k != null ? BOLGE[k] : YURT; yl = `<path class="ft-yol" d="M${P.x} ${P.y}Q${(P.x + R.x) / 2 + 4} ${(P.y + R.y) / 2} ${R.x} ${R.y}"/>`; }
    return `<div class="ft-harita"><svg viewBox="0 0 100 128" preserveAspectRatio="none" aria-hidden="true"><path class="ft-yurt" d="${YURT.d}"/>${alan}${biz}${i2(sec)}${yl}</svg><div class="ft-kale" style="left:${YURT.x}%;top:${YURT.y / 1.28 - 1}%"><img src="img/i-kale.png" alt="Kalen"></div>${dug}</div>`;
    function i2(s) { return s != null ? `<path class="ft-secili" d="${BOLGE[s].d}"/>` : ''; }
  },
  vFetih(arg) {
    const e = this.eco, now = Date.now(); if (e.w.castle < FETIH_KALE && !e.bolgeSay) return ['🚩 Fetih haritası', `<div class="sec"><b>${FETIH_KALE}. kalede açılır</b><small>Kalenin dışında 20 bölge var. Ordunu yolla, bölgeyi al, sana kendiliğinden ürün göndersin.</small></div>`];
    const F = e.fetih; if (this._ftS == null) this._ftS = F.sal?.i ?? F.yol?.i ?? BOLGE.findIndex((_, i) => e.bolgeDurum(i) === 'acik'); if (this._ftS < 0) this._ftS = 0;
    const i = this._ftS, R = BOLGE[i], d = e.bolgeDurum(i), x = e.bolgem(i), M = RES[R.mal]; let h = '';
    if (!F.bildi) h += `<div class="ft-ders"><p><b>1</b> Kırmızı işaretli bir bölgeye dokun.</p><p><b>2</b> Ordunu yolla. Alınca bir kısmı muhafız kalır, gerisi döner.</p><p><b>3</b> Bölge deponu kendiliğinden doldurur.</p><button class="btn kucuk2" data-act="ft-bildim">Anladım</button></div>`;
    h += `<div class="ft-ust"><span><b>${e.bolgeSay}</b> / 20 bölge</span><span>Ordu yeri <b>+${5 * e.bolgeSay}</b></span></div>`;
    if (F.sal) h += `<button class="ft-uyari" data-act="ft-sec" data-arg="${F.sal.i}">⚠️ <span><b>${BOLGE[F.sal.i].ad} saldırı altında</b><small>${fmtTime((F.sal.until - now) / 1000)} sonra. Düşman ${kisa(F.sal.guc)}, savunman ${kisa(e.bolgeSav(F.sal.i))}</small></span></button>`;
    h += this.fetihHarita(i);
    h += `<div class="ft-kart"><div class="ft-bas"><img src="${d === 'bizim' ? M.img : ENEMY[R.dus].img}" alt=""><div><b>${R.ad}</b><small>Saatte <strong>${say(Math.max(1, e.bolgeGelir(i)))}</strong> ${M.ad.toLowerCase()} gönderir</small></div>${x ? `<em>Sv ${x.lv}</em>` : ''}</div>`;
    if (x) {
      const sin = e.bolgeSinir(i), sav = e.bolgeSav(i), teh = e.akinGuc(i) * 1.3, ol = sav >= teh;
      h += `<div class="ft-muh"><button class="btn kucuk" data-act="ft-muh" data-arg="${i}:-1" aria-label="Muhafız azalt" ${e.armyCount(x.gar) ? '' : 'disabled'}>−</button><div><b>${e.armyCount(x.gar)} muhafız</b><small class="${!sin ? 'iyi' : ol ? 'iyi' : 'kotu'}">${!sin ? 'İç bölge, saldırılmaz: askerini geri çekebilirsin' : ol ? `Savunma ${kisa(sav)}, güvende` : `Savunma ${kisa(sav)}, en az ${kisa(teh)} olsun`}</small></div><button class="btn kucuk" data-act="ft-muh" data-arg="${i}:1" aria-label="Muhafız ekle" ${e.armyCount() ? '' : 'disabled'}>+</button></div>`;
      if (x.lv < BOLGE_MAX) { const c = e.bolgeUcret(i), kil = c.cini && !e.acikMi('cini'); h += `<div class="ft-yuk"><div class="costs">${this.cost(c)}</div><button class="btn" data-act="ft-yuk" data-arg="${i}" ${e.canAfford(c) && !kil ? '' : 'disabled'}>⬆ Güçlendir: saatte ${say(e.bolgeGelir(i, x.lv + 1))}</button>${kil ? '<small class="why">Çini gerekir. Çini Atölyesi 28. kalede açılır.</small>' : ''}</div>`; }
      else h += '<small class="iyi">✓ En yüksek seviye</small>';
    } else if (F.yol) h += F.yol.i === i ? `<b>⚔ Ordun yolda: ${fmtTime((F.yol.until - now) / 1000)}</b><div class="pbar"><i style="width:${Math.min(100, (now - F.yol.at) / (F.yol.until - F.yol.at) * 100)}%"></i></div><button class="btn ikincil" data-act="ft-geri">↩ Geri çağır</button>` : `<small>Ordun şu an ${BOLGE[F.yol.i].ad} yolunda. Dönünce buraya gönderebilirsin.</small>`;
    else if (d === 'acik') {
      const on = e.fetihOneri(i), pay = this._ftP ?? on, U = e.orduPay(pay / 100), n = e.armyCount(U), s = e.fetihSans(U, i);
      h += `<div class="ft-vs"><span>Biz <b>${kisa(e.fetihGuc(U))}</b></span><em class="${s >= .95 ? 'iyi' : s > .3 ? 'orta' : 'kotu'}">${!n ? 'Asker yok' : s >= .95 ? 'Kesin zafer' : s > .02 ? `Şans %${Math.round(s * 100)}` : 'Güç yetmiyor'}</em><span>Onlar <b>${kisa(e.bolgeGuc(i))}</b></span></div>
        <div class="ft-pay">${[...new Set([on, 25, 50, 75, 100])].sort((a, b) => a - b).map((p) => `<button class="${p === pay ? 'secili' : ''}" data-act="ft-pay" data-arg="${p}">%${p}${p === on && e.fetihSans(e.orduPay(on / 100), i) >= 1 ? '<small>yeter</small>' : ''}</button>`).join('')}</div>
        <button class="btn buyuk" data-act="ft-git" data-arg="${i}:${pay}" ${n ? '' : 'disabled'}>⚔ ${n} asker gönder · ${fmtTime(e.fetihSure(i) / 1000)}</button>`;
    } else h += `<small>${d === 'uzak' ? `Buraya ulaşmak için önce komşusunu al: ${R.kom.filter((j) => j < 20).map((j) => BOLGE[j].ad).join(', ')}.` : `Bu bölge ${R.kale}. kalede açılır.`}</small>`;
    h += '</div>';
    h += `<details class="nasil"><summary>Nasıl çalışır?</summary><small>Bir bölgeyi alınca ordunun bir kısmı orada muhafız kalır, gerisi eve döner. Ürün depona kendiliğinden gelir. Düşman birkaç saatte bir, yalnızca sınırdaki bölgelere saldırır ve iki saat önceden haber verir. Bölgeyi kaybedersen seviyesi durur, geri almak daha kolay olur.</small></details>`;
    return ['🚩 Fetih haritası', h];
  },
  // ---------- bina yolu ----------
  yolKart(t, hepsi) {
    const e = this.eco, S = YOL[yolSinif(t)], lv = e.lvOf(t); if (!S || lv < YOL_LV[0] - 2) return '';
    return `<div class="sec yol-kart"><b>${hepsi ? `<img src="${B[t].img}" alt="">${B[t].ad}` : '🔀 Binanın yolu'}</b>${S.map((A, n) => { const sec = e.yolSec(t, n), ac = lv >= YOL_LV[n]; if (hepsi && (!ac || sec != null)) return ''; if (!ac) return n === S.findIndex((_, q) => lv < YOL_LV[q]) ? `<small class="yol-kil">🔒 ${YOL_LV[n]}. seviyede: ${A[0][1]} ya da ${A[1][1]}</small>` : '';
      return `<div class="yol-sat ${sec == null ? 'bos' : ''}">${A.map(([ik, ad, yazi], s) => `<button class="${sec === s ? 'secili' : ''}" data-act="yol" data-arg="${t}:${n}:${s}" aria-pressed="${sec === s}"><i>${ik}</i><b>${ad}</b><small>${yazi}</small></button>`).join('')}</div>`; }).join('')}</div>`;
  },
  vYollar() {
    const e = this.eco, L = [...new Set(e.yolBekleyen().map(([t]) => t))];
    return ['🔀 Bina yolları', L.length ? `<p class="desc">Binaların 10, 20 ve 30. seviyede iki yoldan birini seçer. Sonra bina sayfasından konserveyle değiştirebilirsin.</p>${L.map((t) => this.yolKart(t, true)).join('')}` : '<div class="sec"><b>✓ Bekleyen seçim yok</b><small>Bir üretim, atölye ya da asker binan 10, 20 veya 30. seviyeye gelince burada görünür. Seçimlerini bina sayfasında bulursun.</small></div>'];
  },
  yolEylem(arg) {
    const [t, n, s] = arg.split(':'), e = this.eco, g = this.g, c = e.yolBedel(t, +n), yap = () => { const r = e.yolYap(t, +n, +s); if (r.ok) { this.sfx.play('levelup'); g.ui.toast(`🔀 ${B[t].ad}: ${r.ad}`, YOL[yolSinif(t)][+n][+s][2], B[t].img); g.ui.save?.(); } else if (r.why) g.ui.toast(r.why); this._last = null; if (this.cur) this.render(); };
    if (!c || e.yolSec(t, +n) === +s) return yap(); g.ui.modal({ title: 'Yolu değiştir', img: B[t].img, text: `${B[t].ad} için yeni yol: ${YOL[yolSinif(t)][+n][+s][1]}. Bedeli ${say(c)} konserve.`, btn2: 'Değiştir', btn: 'Vazgeç', onBtn2: yap });
  },
  // ---------- haftalık aile hedefi (Aile sayfasının başında) ----------
  hedefKart(D, me) {
    const e = this.eco, H = e.hedefHafta(), T = tipi(H.wk), K = D?.week === H.wk ? D : null, d = doluluk(K), pay = e.hedefPay(), hz = e.hedefHazir(D, me), uy = Object.entries({ ...(K?.kat || {}), [me]: Math.max(pay, K?.kat?.[me] || 0) }).sort((a, b) => b[1] - a[1]);
    const gun = Math.max(1, Math.ceil(((H.wk + 1) * 7 * 86400e3 + 4 * 86400e3 - 3 * 3600e3 - Date.now()) / 86400e3));
    return `<div class="sec hd-kart"><div class="hd-ust"><img src="${T.img}" alt=""><div><b>Haftanın hedefi: ${T.ad}</b><small>${T.yazi} · ${gun} gün kaldı</small></div></div>
      <div class="hd-bar"><div class="pbar"><i style="width:${d * 100}%"></i></div>${KADEME.map((x, i) => `<span class="${d >= x - 1e-9 ? 'ol' : ''} ${H.al.includes(i) ? 'al' : ''}" style="left:${x * 100}%"><img src="img/i-sandik-${['bronz', 'gumus', 'altin'][i]}.png" alt="${i + 1}. sandık"></span>`).join('')}</div>
      <div class="hd-ben"><span>Senin payın: ${say(Math.min(H.n, H.h * 1.5))} / ${say(H.h)} ${T.birim}</span><b>%${pay}</b></div>
      <div class="hd-uy">${uy.map(([u, p]) => `<span class="${u === me ? 'ben' : ''}"><i style="height:${Math.min(100, p / 1.5)}%"></i><b>%${p}</b><small>${u === me ? 'Sen' : (K?.names?.[u] || 'Kedi')}</small></span>`).join('')}</div>
      ${hz.length ? `<button class="btn buyuk" data-act="hd-al">🎁 ${hz.length} sandık aç</button>` : `<small>Pay herkesin krallığına göre ayrılır, küçük kale de büyük kale kadar katkı yapar. Sandık için payının en az %${EN_AZ}'unu yap. Son sandık: ${this.odulYazi(kademeOdul(2, e.w.castle, Math.max(60, pay)))}.</small>`}</div>`;
  },
};
