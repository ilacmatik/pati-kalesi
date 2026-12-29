// v181: Zindan sayfası ve tam ekran macera: güç seçimi, savaş oynatma, kamp ateşi, sonuç
import { GUC, ZIN_KALE, ZIN_ODA, zinCan, zinDusman, zinKamp, zinReis, zinOdaOdul } from './zindan.js?v=181';
import { vidAcik, vidYol } from './vidKart.js?v=181';
export const ZindanSayfa = {
  vKayipZindan() {
    const e = this.eco; if (!e.zinAcik()) return ['Kayıp Zindan', `<div class="sec">Kayıp Zindan ${ZIN_KALE}. kalede açılır.</div>`]; const Z = e.zin, h = e.zinHak(), r = Z.r, D = zinDusman(Z.sv, ZIN_ODA), T = e.zinTemel();
    return ['Kayıp Zindan', `<div class="zn-kapak"><div><small>Zindan seviyesi</small><b>${Z.sv}</b></div><div><small>Geçtiğin oda</small><b>${Z.oda}</b></div><div><small>Bugünkü hak</small><b>${Math.max(0, h)}</b></div></div>
      <div class="zn-reis"><img src="img/d-${D.id}.jpg" alt=""><div><b>Son odada: ${D.ad}</b><small>On odayı geç, reisi yen, ${Z.sv + 1}. zindan açılsın.</small></div></div>
      <button class="btn buyuk" data-act="zn-gir" ${r || h > 0 ? '' : 'disabled'}>${r ? `Devam et: ${r.oda}. oda` : h > 0 ? 'Zindana gir' : 'Yarın yeni hakkın gelir'}</button>
      <div class="sec zn-odul"><b>Yolun sonundaki ödül</b><div class="ok-satir">${this.odulKare(Object.fromEntries(Object.entries(zinOdaOdul(Z.sv, ZIN_ODA, Math.max(1, e.w.castle))).filter(([k]) => k !== 'kart')))}<span class="ok-kare mor"><img src="img/y/al-paket.webp" alt="kart paketi"><i>1</i></span></div></div>
      <div class="sec zn-kural"><p><img src="img/y/gu-yumruk.webp" alt=""><span>Her odadan sonra <b>üç güçten birini</b> seç. Doğru güçler birbirini katlar.</span></p><p><img src="img/y/gu-can.webp" alt=""><span>4. ve 8. odada istersen güç yerine <b>dinlenip</b> canını doldur.</span></p><p><img src="img/ks-${e.kostum().id}.jpg" alt=""><span>Canın <b>${T.can}</b>, vuruşun <b>${Math.round(T.vur)}</b>. Kahraman yıldızların ikisini de artırır. Askerlerin zarar görmez.</span></p></div>`];
  },
  znEylem(a) { if (a !== 'zn-gir') return; const r = this.eco.zinGir(); if (!r.ok) return this.g.ui.toast(r.why); this.g.ui.save?.(); this.zindanEkran(!r.devam); },
  zindanEkran(yeni) {
    const e = this.eco, g = this.g, sfx = this.sfx, ov = document.createElement('div'); ov.className = 'zn'; document.body.appendChild(ov); g.paused = true; g.mini = true; let zam = [], kapali = false;
    const bek = (f, ms) => zam.push(setTimeout(f, ms)), temiz = () => { zam.forEach(clearTimeout); zam = []; }, cik = () => { kapali = true; temiz(); ov.remove(); g.paused = false; g.mini = false; g.last = performance.now(); g.hud?.(true); g.ui.save?.(); if (this.cur?.kind === 'kayipzindan') this.render(); };
    const kral = `img/ks-${e.kostum().id}.jpg`, oda = (n) => `<div class="zn-ust"><button data-z="cik" aria-label="Çık, sonra devam et">✕</button><div class="zn-yol">${Array.from({ length: ZIN_ODA }, (_, i) => `<i class="${i + 1 < n ? 'gecti' : i + 1 === n ? 'simdi' : ''} ${zinReis(i + 1) ? 'reis' : ''}"></i>`).join('')}</div><b>${n}. oda</b></div>`;
    const guclar = (G) => { const s = {}; for (const x of G) s[x] = (s[x] || 0) + 1; return `<div class="zn-gucler">${Object.entries(s).map(([k, n]) => `<span><img src="img/y/gu-${k}.webp" alt="${GUC[k].ad}">${n > 1 ? `<i>${n}</i>` : ''}</span>`).join('')}</div>`; };
    const canB = (c, tc, k) => `<div class="zn-can ${k}"><i style="width:${Math.max(0, c / tc * 100)}%"></i><b>${Math.max(0, c)}</b></div>`, bagla = () => { const b = ov.querySelector('[data-z=cik]'); if (b) b.onclick = cik; };
    const secim = () => {
      const r = e.zin.r; if (!r) return cik(); if (!r.s) return savas(); const tc = zinCan(r), kamp = zinKamp(r.oda), D = zinDusman(e.zin.sv, r.oda, r.to);
      ov.innerHTML = `${oda(r.oda)}<div class="zn-sec"><h3>${r.oda === 1 ? 'Yola çıkmadan bir güç seç' : 'Bir güç seç'}</h3>${r.s.map((k, i) => `<button data-g="${i}"><img src="img/y/gu-${k}.webp" alt=""><span><b>${GUC[k].ad}</b><small>${GUC[k].yazi}</small></span>${r.g.includes(k) ? `<i>${r.g.filter((x) => x === k).length + 1}. kez</i>` : ''}</button>`).join('')}
        ${kamp ? `<button class="kamp" data-z="dinlen"><img src="img/y/gu-can.webp" alt=""><span><b>Kamp ateşinde dinlen</b><small>Güç yerine canının yarısını doldur</small></span></button>` : ''}${r.g.includes('kure') && !r.y ? '<button class="yenile" data-z="yenile">Küreyle güçleri yenile</button>' : ''}</div>
        <div class="zn-alt"><img src="${kral}" alt=""><div>${canB(r.can, tc, 'ben')}<small>Sırada: <b>${D.ad}</b>${D.reis ? ', reis!' : ''}</small></div><img src="img/d-${D.id}.jpg" alt=""></div>${guclar(r.g)}`; bagla();
      ov.querySelectorAll('[data-g]').forEach((b) => { b.onclick = () => { if (e.zinSec(+b.dataset.g).ok) { sfx.play('levelup'); b.classList.add('alindi'); ov.querySelectorAll('.zn-sec button').forEach((x) => { x.onclick = null; }); bek(savas, 380); } }; });
      const d = ov.querySelector('[data-z=dinlen]'); if (d) d.onclick = () => { if (e.zinDinlen()) { sfx.play('win'); savas(); } }; const y = ov.querySelector('[data-z=yenile]'); if (y) y.onclick = () => { if (e.zinYenile()) { sfx.play('pop'); secim(); } };
    };
    const savas = () => {
      const G = [...e.zin.r.g], S = e.zinVur(); if (!S) return cik(); g.ui.save?.(); const hiz = Math.max(1, S.sure / 7); let i = 0;
      ov.innerHTML = `${oda(S.oda)}<div class="zn-ring"><div class="zn-kart dus ${S.D.reis ? 'reis' : ''}"><b>${S.D.ad}</b><img src="img/d-${S.D.id}.jpg" alt="">${canB(S.D.can, S.D.can, 'dus')}</div><div class="zn-kart ben"><img src="${kral}" alt="">${G.includes('yumurta') ? '<img class="yavru" src="img/y/dost-ejder.webp" alt="">' : ''}${canB(S.can0, S.tc, 'ben')}</div></div>${guclar(G)}<button class="zn-gec" data-z="gec">Geç ›</button>`; bagla();
      const K = { ben: ov.querySelector('.zn-kart.ben'), dus: ov.querySelector('.zn-kart.dus') }, tc = { ben: S.tc, dus: S.D.can };
      const can = (k, v) => { const c = K[k].querySelector('.zn-can'); c.firstChild.style.width = Math.max(0, v / tc[k] * 100) + '%'; c.lastChild.textContent = Math.max(0, v); };
      const son = () => { temiz(); if (kapali) return; const s = S.O.filter((x) => x[1] === 'dus').pop(), b = S.O.filter((x) => x[1] === 'ben').pop(); if (s) can('dus', S.kazandi ? 0 : s[4]); if (b) can('ben', S.kazandi ? S.can : 0); K[S.kazandi ? 'dus' : 'ben'].classList.add('oldu'); sfx.play(S.kazandi ? 'win' : 'lose'); ov.querySelector('.zn-gec')?.remove(); bek(() => sonuc(S), 750); };
      for (const o of S.O) bek(() => { const [, kim, tur, h, kalan] = o, el = K[kim], oteki = K[kim === 'ben' ? 'dus' : 'ben']; can(kim, kalan); if (['vur', 'krit', 'simsek'].includes(tur)) { oteki.classList.remove('vurdu'); void oteki.offsetWidth; oteki.classList.add('vurdu'); if (++i % 2) sfx.play('hit'); } if (h || tur === 'tuy' || tur === 'kacti') { const s = document.createElement('em'); s.className = tur; s.textContent = tur === 'kacti' ? 'Kaçtı!' : tur === 'tuy' ? 'Anka tüyü!' : h; s.style.left = 30 + Math.random() * 40 + '%'; el.appendChild(s); setTimeout(() => s.remove(), 800); } }, 350 + o[0] * 1000 / hiz);
      bek(son, 650 + S.sure * 1000 / hiz); ov.querySelector('[data-z=gec]').onclick = son;
    };
    const od = (R) => { const { kart, ...x } = R || {}; return `<div class="ok-satir">${this.odulKare(x)}${kart ? `<span class="ok-kare mor"><img src="img/y/al-paket.webp" alt="kart paketi"><i>${kart}</i></span>` : ''}</div>`; };
    const sonuc = (S) => {
      if (!S.bitti) { ov.innerHTML = `${oda(S.oda)}<div class="zn-son"><h3>${S.oda}. oda temiz!</h3>${od(S.R)}<button class="btn buyuk" data-z="ileri">İlerle</button></div>`; bagla(); ov.querySelector('[data-z=ileri]').onclick = secim; return; }
      ov.innerHTML = `<div class="zn-son buyuk"><img src="${S.zafer ? 'img/zafer.jpg' : 'img/yenilgi.jpg'}" alt=""><h3>${S.zafer ? `${S.sv}. zindan temizlendi!` : `${S.oda}. odada durdun`}</h3><p>${S.zafer ? `Artık ${S.sv + 1}. zindan seni bekliyor. Her zindan seni biraz daha güçlendirir.` : S.oda > 1 ? 'Topladıkların senin. Başka güçlerle yine dene.' : 'Bir daha dene, bu sefer başka güç seç.'}</p>${Object.keys(S.od).length ? `<small>Bu macerada topladıkların</small>${od(S.od)}` : ''}<button class="btn buyuk" data-z="cik">Tamam</button></div>`; bagla();
    };
    const basla = () => { if (!kapali) secim(); };
    if (yeni && vidAcik()) { ov.innerHTML = '<div class="zn-vid" style="background-image:url(vid/zindan.jpg)"><video muted playsinline></video><small>Geçmek için dokun</small></div>'; const v = ov.querySelector('video'); let bitti = false; const gec = () => { if (bitti) return; bitti = true; v.pause(); v.removeAttribute('src'); basla(); }; v.muted = true; v.src = vidYol('zindan'); v.onended = v.onerror = ov.firstChild.onclick = gec; bek(gec, 4500); v.play().catch(gec); } else basla();
  },
};
