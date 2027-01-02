// v194: Güç Yolu sayfaları: toplam güç ve lig, Rün Atölyesi, Yıldız Haritası (kurallar gucYolu.js'te)
import { EJDER, EJ_KALE, EJ_SON, EJ_EVRE, ejEvre, RUN, RUN_B, RUN_SON, RUN_YER, RUN_YUVA, TAKIM, YIL_KALE, YIL_N, YIL_SON, YIL_PAY, YIL_TAM, YOL_KAT, LIG_HEDEF, LIG_ODUL, ligYuzde } from './gucYolu.js?v=199';
import { hafta } from './aileHedef.js?v=199';
import { fmtTime } from './economy.js?v=199';
import { onlineOn, loadBoard } from './online.js?v=199';
import { EjderOyun } from './ejderOyun.js?v=199';
const say = (n) => Math.round(n).toLocaleString('tr-TR'), yz = (n, b = 1) => (Math.round(n * 10 ** b) / 10 ** b).toString().replace('.', ','), esc = (s) => String(s ?? '').replace(/[<&"]/g, ''), rImg = (t) => `img/y/run-${t}.webp`;
const rk = (l) => ['gri', 'gri', 'gri', 'yesil', 'yesil', 'mavi', 'mavi', 'mor', 'mor', 'altin', 'altin', 'atesli', 'atesli'][l];
export const runTas = (a, n = 0, ek = '') => { const [t, l] = a.split(':'); return `<span class="rt ${rk(+l)} ${ek}"><img src="${rImg(t)}" alt="${RUN[t].ad} ${l}. seviye"><b>${l}</b>${n > 1 ? `<i>×${n}</i>` : ''}</span>`; };
// takımyıldızların çizimi: 12 yıldızın yeri ve aralarındaki çizgiler (0-100)
const GOK = {
  aslan: { P: [[14, 74], [27, 79], [33, 64], [22, 55], [42, 55], [56, 58], [72, 62], [80, 78], [84, 50], [70, 38], [56, 28], [72, 17]], C: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [5, 6], [6, 7], [6, 8], [8, 9], [9, 10], [10, 11], [9, 11]] },
  kabuk: { P: [[13, 60], [26, 54], [34, 38], [50, 30], [66, 38], [74, 54], [88, 47], [70, 68], [76, 82], [50, 74], [30, 68], [24, 82]], C: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [5, 7], [7, 8], [7, 9], [9, 10], [10, 11], [10, 1]] },
  tac: { P: [[20, 78], [14, 56], [10, 32], [30, 50], [38, 32], [50, 16], [62, 32], [70, 50], [90, 32], [86, 56], [80, 78], [50, 72]], C: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 0]] },
};
export const GucSayfa = {
  // ---------- ejder yuvası: 3D; kapalıyken ya da açılamazsa Güç Yolu sayfası
  ejAc() {
    const e = this.eco, c = this.cur && this.cur.kind !== 'ejder' ? { ...this.cur } : null, g = this.g; if (!e.ejAcik()) return this.open('gucyolu'); this.close();
    try { new EjderOyun(g, (hata) => (hata ? this.open('gucyolu') : c && this.open(c.kind, c.arg))); } catch (h) { window.pkHata?.(h, 'ejder'); g.alan?.kapat?.(); this.open('gucyolu'); }
  },
  vGucYolu() {
    const e = this.eco, T = (this.gyTab ??= 'yol'), ej = e.ej, D = EJDER[ej.s], hz = e.ligHazir(), now = Date.now(); let h = `<div class="gy-top"><small>Ordu gücün</small><b>${say(e.towerMyPower(true))}</b></div><div class="sekme alt-sekme"><button class="${T === 'yol' ? 'secili' : ''}" data-act="gy-tab" data-arg="yol">Güçlen</button><button class="${T === 'lig' ? 'secili' : ''}" data-act="gy-tab" data-arg="lig">Haftalık Lig${hz ? `<i class="nokta">${hz}</i>` : ''}</button></div>`;
    if (T === 'lig') return ['Güç Yolu', h + this.ligHtml()];
    const kart = (ac, img, ad, alt, pay, kilit, rz) => `<button class="gy-kart ${kilit ? 'kilitli' : ''}" data-act="ac" data-arg="${ac}" ${kilit ? 'disabled' : ''}><img src="${img}" alt=""><span><b>${ad}</b><small>${alt}</small></span><em>${kilit ? '' : pay}</em>${rz ? `<i class="nokta">${rz}</i>` : ''}</button>`, [rv, rc] = Object.keys(RUN_YER).reduce((a, y) => { const q = e.runToplam(y); return [a[0] + q[0] / 3, a[1] + q[1] / 3]; }, [0, 0]), Y = e.yil, bir = this.runBirAd(), yh = e.yilAcik() && Object.keys(TAKIM).some((k) => !e.yilDolu(k) && e.yeterTop(e.yilBedel(k)));
    h += kart('ejder', ej.yum || !D ? `img/y/ej-yum-${ej.yum?.t || 'ates'}.webp` : `img/y/ej-${ej.s}.webp`, 'Ejder Yuvası', !e.ejAcik() ? `${EJ_KALE}. kalede açılır` : ej.yum ? (ej.yum.b > now ? `Yumurta ${fmtTime((ej.yum.b - now) / 1000)} sonra çatlayacak` : 'Yumurta çatlamaya hazır!') : D ? `${D.ad}, ${e.ejLv(ej.s)}. seviye ${EJ_EVRE[ejEvre(e.ejLv(ej.s))][1].toLowerCase()}` : 'Bir yumurta seni bekliyor', `+%${yz(e.ejPayi() * 100)}`, !e.ejAcik(), e.ejAcik() && (ej.yum ? ej.yum.b <= now : !D) ? '!' : '')
      + kart('run', rImg('kilic'), 'Rün Atölyesi', bir ? `${bir} birleştirme hazır` : e.runTop() ? `${e.runTop()} taşın var` : 'Savaş kazan, rün taşı düşsün', `+%${yz((rv * .6 + rc * .4) * 100)}`, e.w.castle < 6, bir || '')
      + kart('yildizh', 'img/y/yildiz-harita.webp', 'Yıldız Haritası', !e.yilAcik() ? `${YIL_KALE}. kalede açılır` : e.yilTop() ? `${e.yilTop()} yıldız yandı${Y.yol ? `, yolun ${TAKIM[Y.yol].ad}` : ''}` : 'Gökyüzündeki ilk yıldızını yak', `+%${yz((e.yilPay('aslan') + e.yilPay('kabuk') + e.yilPay('tac')) / 3 * 100)}`, !e.yilAcik(), yh ? '!' : '');
    const g = e.gyGeri(); return ['Güç Yolu', h + (g > .01 ? `<div class="sec gy-geri"><b>Arayı kapat!</b><small>Ailedeki en güçlü krallığın gerisindesin. Ejderin %${Math.round(g * 100)} hızlı büyür, rünler o kadar çok düşer.</small></div>` : '') + '<small class="gy-not">Saldırı, sefer, Sonsuz Kule, av ve Kayıp Zindan rün taşı düşürür; ejderini de tecrübelendirir. Yüzdeler ordunun gücüne eklenir.</small>'];
  },
  ligHtml() {
    const e = this.eco, L = e.ligTick(), y = e.ligY(), now = Date.now(), h = hafta(now), kal = ((h + 1) * 7 * 864e5 + 4 * 864e5 - 3 * 3600e3 - now) / 1000, son = LIG_HEDEF[LIG_HEDEF.length - 1][0]; if (!L) return '<div class="sec">Önce bir ordu kur.</div>';
    const B = this._ligB; if (!B && onlineOn()) { this._ligB = { bek: 1 }; loadBoard().then((r) => { this._ligB = r; if (this.cur?.kind === 'gucyolu') this.render(); }).catch(() => { this._ligB = { error: 1 }; }); }
    const S = (B?.list || []).filter((p) => p.lig).map((p) => ({ ...p, y: p.uid === B.me ? y : ligYuzde(p.lig, h) })).sort((a, b) => b.y - a.y);
    return `<div class="sec lg-ust"><img src="img/y/lig-kupa.webp" alt=""><div><small>Bu hafta</small><b>${yz(y)} puan</b><small>Ordun %${yz(e.ligHam())} güçlendi. ${fmtTime(kal)} kaldı</small></div>${L.kupa ? `<span><b>${L.kupa}</b><small>kupa</small></span>` : ''}</div>
      <div class="sec"><b>Hafta hedefleri</b>${LIG_HEDEF.map(([s, o], i) => { const al = L.al.includes(i), hz = y >= s; return `<div class="lg-hd ${al ? 'bitti' : hz ? 'hazir' : ''}"><b>${s} puan</b><span class="ok-satir">${this.gyOdul(o)}</span>${al ? '<img class="tr-ok" src="img/sim/tamam.webp" alt="Alındı">' : `<button class="btn kucuk2" data-act="lig-al" data-arg="${i}" ${hz ? '' : 'disabled'}>Al</button>`}</div>`; }).join('')}</div>
      <div class="sec"><b>Aile yarışı</b><small>Puan, bu hafta ne kadar güçlendiğini <b>kale seviyene göre</b> ölçer: küçük krallıkla büyük krallık eşit yarışır. Birinci taç takar.</small>${!onlineOn() ? '<small>Yarış için internete bağlı hesapla giriş yap.</small>' : !B || B.bek ? '<small>Krallıklar yükleniyor…</small>' : B.error ? '<small>Sıralama açılamadı, sonra tekrar dene.</small>' : S.map((p, i) => `<div class="lg-sr ${p.uid === B.me ? 'ben' : ''}"><em>${i + 1}</em><span><b>${esc(p.ad)}${p.lig.t && p.lig.h === h ? ' <img src="img/y/lig-tac.webp" alt="Geçen haftanın birincisi">' : ''}</b><small>${say(Math.max(p.guc || 0, p.gucR || 0))} güç</small></span><b>${yz(p.y)} puan</b></div>`).join('')}
      <div class="lg-od">${LIG_ODUL.map((o, i) => `<div><b>${i + 1}.</b><span class="ok-satir">${this.gyOdul(o)}</span></div>`).join('')}</div></div>`;
  },
  gyOdul(o) { const { run, ...d } = o; return this.odulKare(d) + (run ? `<span class="ok-kare mor"><img src="${rImg('kilic')}" alt="Rün taşı"><i>${typeof run === 'number' ? run : Object.values(run).reduce((a, b) => a + b, 0)}</i></span>` : ''); },
  runSerit(t) { const e = this.eco; if (!RUN_YER[t] || (e.w.castle || 1) < 6) return ''; const T = e.run.t, [v, c] = e.runToplam(t), bir = this.runBirAd(), bos = Array.from({ length: RUN_YUVA }, (_, i) => T[`${t}:${i}`]).filter((a) => !a).length; return `<button class="ra-serit" data-act="ac" data-arg="run"><span>${Array.from({ length: RUN_YUVA }, (_, i) => (T[`${t}:${i}`] ? runTas(T[`${t}:${i}`]) : '<span class="rt bos">+</span>')).join('')}</span><div><b>Rün taşları</b><small>${v || c ? [v ? `Vuruş +%${yz(v * 100)}` : '', c ? `can +%${yz(c * 100)}` : ''].filter(Boolean).join(', ') : 'Taş tak, bu askerler güçlensin'}</small></div>${bos && e.runTop() ? '<em>Takılacak taş var</em>' : bir ? `<em>${bir} birleşme hazır</em>` : ''}<i>›</i></button>`; },
  runBirAd() { let n = 0; const C = this.eco.run.c; for (const a in C) if (+a.split(':')[1] < this.eco.runTavan()) n += Math.floor(C[a] / 3); return n; },
  // ==================== rün atölyesi
  // nasıl çalışır: nereden düşer, nasıl birleşir, neye yarar; ilk kez gelene açık, sonra başlığa dokununca
  runAnlat(acik) {
    const e = this.eco, c = e.w.castle || 1, N = [['saldırı', 'img/zafer.jpg', 'Saldırı', 3, ''], ['sefer', 'img/savas-carpisma.jpg', 'Sefer', 2, 'sefer'], ['kule', 'img/sahne-kule.jpg', 'Sonsuz Kule', 2, 'kule'], ['av', 'img/av-harita.jpg', 'Canavar avı', 3, 'av'], ['zindan', 'img/bg-zindan.jpg', 'Kayıp Zindan', '1-4', 'kayipzindan']], l = e.runTaban(), t = (n) => `<div class="ra-birles">${runTas(`kilic:${n}`)}${runTas(`kilic:${n}`)}${runTas(`kilic:${n}`)}<i>›</i>${runTas(`kilic:${n + 1}`)}</div>`;
    return `<details class="sec ra-nasil" ${acik ? 'open' : ''}><summary><b>Rün taşı nedir, nasıl çalışır?</b></summary>
      <p><em>1</em><span><b>Topla</b>Her zaferden taş düşer. Birine dokun, oraya git:</span></p><div class="ra-yer">${N.map(([, im, ad, n, git]) => `<button ${git ? `data-act="ac" data-arg="${git}"` : 'disabled'}><img src="${im}" alt=""><b>${ad}</b><small>${n} taş</small></button>`).join('')}</div>
      <p><em>2</em><span><b>Birleştir</b>Aynı resimli ve aynı numaralı üç taş, bir üst numara olur.</span></p>${t(l)}
      <p><em>3</em><span><b>Tak</b>Taşı seç, sonra askerinin yuvasına dokun. Uğraşmak istemezsen “En iyileri tak” hepsini kendi yapar.</span></p>
      <p><em>4</em><span><b>Güçlen</b>Kılıç vuruşu, Kalkan canı artırır. Pati ve Yıldız ikisini birden artırır, Yıldız en değerlisidir. Taktığın taş kaybolmaz, istediğin an değiştirirsin.</span></p>
      <small>Bu sayfa: Menü, Savaş, Rün Atölyesi. Kalen büyüdükçe daha yüksek numaralar açılır (şimdi en çok ${e.runTavan()}).</small></details>`;
  },
  vRun() {
    const e = this.eco, R = e.run, sec = this.runS && R.c[this.runS] ? this.runS : (this.runS = null), L = Object.entries(R.c).sort(([a], [b]) => b.split(':')[1] - a.split(':')[1] || a.localeCompare(b)), bir = this.runBirAd(), [st, sl] = sec ? sec.split(':') : [], tek = (v, c) => [v ? `vuruş +%${yz(v * 100)}` : '', c ? `can +%${yz(c * 100)}` : ''].filter(Boolean).join(', ');
    return ['Rün Atölyesi', `<div class="ra-yuva">${Object.entries(RUN_YER).map(([y, ad]) => { const [v, c] = e.runToplam(y); return `<div><b>${ad}</b><span>${Array.from({ length: RUN_YUVA }, (_, i) => { const a = R.t[`${y}:${i}`]; return `<button class="${sec ? 'acik' : ''}" data-act="run-yuva" data-arg="${y}:${i}" aria-label="${ad} ${i + 1}. yuva">${a ? runTas(a) : '<span class="rt bos">+</span>'}</button>`; }).join('')}</span><small>${tek(v, c) || 'Boş'}</small></div>`; }).join('')}</div>
      <div class="ra-dug"><button class="btn" data-act="run-oto" ${L.length ? '' : 'disabled'}>En iyileri tak</button><button class="btn buyuk" data-act="run-hep" ${bir ? '' : 'disabled'}>${bir ? `Hepsini birleştir (${bir})` : 'Birleşecek üçlü yok'}</button></div>
      ${L.length ? `<div class="ra-tas">${L.map(([a, n]) => `<button class="${a === sec ? 'sec' : ''} ${n >= 3 && +a.split(':')[1] < e.runTavan() ? 'uclu' : ''}" data-act="run-sec" data-arg="${a}">${runTas(a, n)}</button>`).join('')}</div>` : '<div class="sec ra-bos"><b>Henüz rün taşın yok</b></div>'}
      ${sec ? `<div class="ra-alt"><div>${runTas(sec)}<span><b>${RUN[st].ad} ${sl}</b><small>${tek(...e.runDeger(sec))}. Takmak için bir yuvaya dokun.</small></span></div>${+sl < RUN_SON && +sl >= e.runTavan() ? `<small>${+sl + 1}. seviye ${e.runTavanKale(+sl + 1)}. kalede açılır.</small>` : +sl < RUN_SON ? `<button class="btn buyuk" data-act="run-bir" data-arg="${sec}" ${R.c[sec] >= 3 ? '' : 'disabled'}>${R.c[sec] >= 3 ? `Üçünü birleştir: ${+sl + 1}. seviye` : `${3 - R.c[sec]} taş daha gerek`}</button>` : ''}</div>` : L.length ? '<small class="gy-not">Aynı üç taş birleşip bir üst seviyeye çıkar. Işıldayan taşa dokun, birleştir.</small>' : ''}${this.runAnlat(!Object.keys(R.t).length)}`];
  },
  // ==================== yıldız haritası
  vYildizH() {
    const e = this.eco, Y = e.yil, k = TAKIM[this.yhK] ? this.yhK : (this.yhK = Y.yol || 'aslan'), G = GOK[k], n = Y[k] || 0, tur = Math.floor(n / YIL_N), i0 = n % YIL_N, c = e.yilBedel(k), dolu = e.yilDolu(k), ok = !dolu && e.yeterTop(c), P = G.P, yan = (i) => i < i0 || tur > 0;
    return ['Yıldız Haritası', `<div class="sekme alt-sekme">${Object.entries(TAKIM).map(([q, T]) => `<button class="${q === k ? 'secili' : ''}" data-act="yh-tab" data-arg="${q}">${T.ad}</button>`).join('')}</div>
      <div class="yh-gok"><svg viewBox="0 0 100 92" aria-hidden="true">${G.C.map(([a, b]) => `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" class="${yan(a) && yan(b) ? 'on' : ''} ${a < i0 && b < i0 && tur ? 'tur' : ''}"/>`).join('')}${P.map(([x, y], i) => `<g transform="translate(${x} ${y})" class="yz ${yan(i) ? 'on' : ''} ${i < i0 && tur ? 'tur' : ''} ${i === i0 ? 'sira' : ''} ${this._yhYeni === i ? 'yeni' : ''}"><circle r="${yan(i) ? 5.5 : 3.4}" class="hl"/><path d="M0-3.6 .9-.9 3.6 0 .9 .9 0 3.6-.9 .9-3.6 0-.9-.9Z"/></g>`).join('')}</svg>
        <div class="yh-ad"><b>${TAKIM[k].ad}${tur ? ` <span>${tur + 1}. parlaklık</span>` : ''}</b><small>${i0}/${YIL_N} yıldız</small></div></div>
      <div class="sec yh-kart"><div class="yh-et"><span><small>${TAKIM[k].yazi}</small><b>+%${yz(e.yilPay(k) * 100)}</b></span>${Y.yol === k ? `<em>Yolun bu: etkisi ×${yz(YOL_KAT)}</em>` : n ? `<button class="btn kucuk2 ikincil" data-act="yh-yol" data-arg="${k}">Yolum olsun</button>` : ''}</div>${dolu ? '' : `<div class="costs">${this.cost(c)}</div>`}<button class="btn buyuk" data-act="yh-ac" data-arg="${k}" ${ok ? '' : 'disabled'}>${ok ? `${i0 + 1}. yıldızı yak` : dolu ? (n >= YIL_SON ? 'Tam parlaklıkta' : `Yeni yıldız ${e.yilTavanKale(k)}. kalede`) : 'Kaynak yetmiyor'}</button><small>Her yıldız +%${yz(YIL_PAY * 100)}, 12 yıldız tamamlanınca fazladan +%${yz(YIL_TAM * 100)} verir. Kalen büyüdükçe yeni yıldızlar açılır. Yolunu günde bir kez değiştirebilirsin.</small></div>`];
  },
  // ==================== dokunuşlar
  gucEylem(a, arg) {
    const e = this.eco, g = this.g, bitir = () => { g.ui.save?.(); g.hud(true); };
    if (a === 'gy-tab') this.gyTab = arg; else if (a === 'yh-tab') { this.yhK = arg; this._yhYeni = null; }
    else if (a === 'lig-al') { const r = e.ligAl(+arg); if (!r.ok) return; this.sfx.play('win'); g.ui.toast('Hafta ödülü alındı', `${LIG_HEDEF[+arg][0]} puanı geçtin`, 'img/y/lig-kupa.webp'); bitir(); }
    else if (a === 'run-sec') { this.runS = this.runS === arg ? null : arg; this.sfx.play('pop'); }
    else if (a === 'run-bir' || a === 'run-hep') { let en; if (a === 'run-bir') { const [t, l] = arg.split(':'), r = e.runBirles(t, +l); if (!r.ok) return r.why && g.ui.toast(r.why); en = `${t}:${r.l}`; } else { const r = e.runHepsi(); if (!r.n) return; en = `${r.en.t}:${r.en.l}`; } this.runS = a === 'run-bir' ? en : null; this.sfx.play('levelup'); navigator.vibrate?.(25); bitir(); this.render(); return this.runPatla(en); }
    else if (a === 'run-yuva') { const [y, i] = arg.split(':'); if (this.runS) { e.runTak(y, +i, this.runS); this.runS = null; this.sfx.play('levelup'); } else if (e.run.t[arg]) { e.runTak(y, +i, null); this.sfx.play('pop'); } else return g.ui.toast('Önce bir taş seç', 'Sonra yuvaya dokun', rImg('kilic')); bitir(); }
    else if (a === 'run-oto') { const p0 = e.towerMyPower(true); e.runOto(); this.runS = null; const f = e.towerMyPower(true) - p0; this.sfx.play('win'); g.ui.toast('En iyi rünler takıldı', f > 0 ? `Ordu gücün ${say(f)} arttı` : 'Zaten en iyileri takılıydı', rImg('yildiz')); bitir(); }
    else if (a === 'yh-ac') { const p0 = e.towerMyPower(true), r = e.yilAc(arg); if (!r.ok) return g.ui.toast(r.why); const f = e.towerMyPower(true) - p0; this._yhYeni = (r.n - 1) % YIL_N; this.sfx.play(r.tam ? 'win' : 'levelup'); navigator.vibrate?.(r.tam ? 60 : 20); g.ui.toast(r.tam ? `${TAKIM[arg].ad} tamamlandı!` : 'Bir yıldız daha yandı', `Ordu gücün ${say(f)} arttı`, 'img/r-yildiz.png'); bitir(); }
    else if (a === 'yh-yol') { const r = e.yilYol(arg); if (!r.ok) return g.ui.toast(r.why); this.sfx.play('levelup'); g.ui.toast(`Yolun artık ${TAKIM[arg].ad}`, `Etkisi ${yz(YOL_KAT)} katına çıktı`, 'img/r-yildiz.png'); bitir(); }
    this.render();
  },
  runPatla(a) { const b = [...this.body.querySelectorAll('.ra-tas button')].find((q) => q.dataset.arg === a), k = b || this.body.querySelector('.ra-dug'); if (!k) return; k.classList.add('patla'); setTimeout(() => k.classList.remove('patla'), 700); },
};
// oyun içi olaylar: düşen rün, ejder haberi; aralıklı lig kontrolü
export const GucOyunu = {
  runHaber(e) { const g0 = (this.eco.w.bilgi ??= {}); if (!g0.run1) this._runIlk = 1; const n = Object.values(e.o).reduce((a, b) => a + b, 0), a = Object.keys(e.o).sort((x, y) => y.split(':')[1] - x.split(':')[1])[0]; this._runB = (this._runB || 0) + n; clearTimeout(this._runT); this._runT = setTimeout(() => { const m = this._runB; this._runB = 0; this.ui.toast?.(`${m} rün taşı düştü`, 'Birleştir, askerlerine tak', rImg(a.split(':')[0]), () => this.ui.panel?.('run')); }, 2600); },
  ejderHaber(e) { const D = EJDER[e.id]; if (e.t === 'dogdu' || this.alan) return; this.ui.toast?.(e.t === 'evre' ? `${D.ad} büyüdü!` : `${D.ad} ${e.l}. seviye`, e.t === 'evre' ? `Artık ${EJ_EVRE[ejEvre(e.l)][1].toLowerCase()} bir ejder` : 'Ordu gücün arttı', `img/y/ej-${e.id}.webp`, () => this.ui.panel?.('ejder')); },
  ligBak() { // liderin gücü ve biten haftanın sonucu
    if (!onlineOn() || this._ligBk) return; this._ligBk = 1; loadBoard().then((r) => { if (!r?.list) return; const e = this.eco; e._gyLider = Math.max(0, ...r.list.filter((p) => p.uid !== r.me).map((p) => Math.max(p.guc || 0, p.gucR || 0))); const s = e.ligSonuc(r.list, r.me); if (s) this._ligSon = s; this.ui.save?.(); }).catch(() => {}).finally(() => { this._ligBk = 0; });
  },
  runIlk() { // ilk rün taşı düştüğünde bir kez anlatır
    if (!this._runIlk || this.alan || this.paused || this.raid?.state === 'raid' || document.body.classList.contains('panel-acik') || !document.querySelector('#modal')?.classList.contains('hidden') || window.pkDers?.()) return; this._runIlk = 0; this.eco.w.bilgi.run1 = 1; const t = (a) => runTas(a);
    this.ui.modal?.({ title: 'İlk rün taşların düştü', html: `<div class="ra-birles buyuk">${t('kilic:1')}${t('kilic:1')}${t('kilic:1')}<i>›</i>${t('kilic:2')}</div><p>Rün taşı askerlerini <b>kalıcı</b> güçlendirir. Her zaferden düşer.</p><p>Aynı üç taşı <b>birleştir</b>, güçlenen taşı askerine <b>tak</b>.</p><p>Atölye her zaman burada: <b>Menü, Savaş, Rün Atölyesi</b>. Kışla sayfasından da açılır.</p>`, btn: 'Atölyeye git', onBtn: () => this.ui.panel?.('run'), btn2: 'Sonra' });
  },
  gucTick(dt) {
    if (this._runIlk) this.runIlk();
    if ((this._gyT = (this._gyT ?? 8) - dt) <= 0) { this._gyT = 60; this.eco.ligTick(); if ((this._gyN = (this._gyN || 0) + 1) % 15 === 1) this.ligBak(); }
    const s = this._ligSon; if (!s || this.alan || this.paused || this.raid?.state === 'raid' || document.body.classList.contains('panel-acik') || !document.querySelector('#modal')?.classList.contains('hidden') || window.pkDers?.()) return; this._ligSon = null;
    this.ui.modal?.({ title: s.sira === 1 ? 'Haftanın birincisi sensin!' : `Geçen hafta ${s.sira}. oldun`, img: 'img/y/lig-kupa.webp', html: `<div class="lg-son">${s.S.slice(0, 5).map((p, i) => `<p><b>${i + 1}.</b><span>${esc(p.ad)}</span><b>${yz(p.y)} puan</b></p>`).join('')}</div>${s.O && this.panels ? `<div class="ok-satir lg-so">${this.panels.gyOdul(s.O)}</div>` : ''}${s.sira === 1 ? '<p>Tacın bu hafta adının yanında parlayacak.</p>' : ''}`, btn: 'Harika', btn2: 'Yeni haftaya bak', onBtn2: () => { if (this.panels) this.panels.gyTab = 'lig'; this.ui.panel?.('gucyolu'); } }); this.sfx.play('win');
  },
};
