// v181: Minik yavru sayfası
import { MinikOyun } from './minikOyun.js?v=194';
import { BAKIM, MN_AD, MN_BUYU, MN_EVRE, MN_KALE, MN_ENCOK } from './minik.js?v=194';
const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const MinikSayfa = {
  vMinik() {
    const e = this.eco; if (!e.mnAcik()) return ['Minik Yavru', `<div class="sec">${MN_KALE}. kalede kapına bir sepet bırakılacak.</div>`]; const M = e.minik, now = Date.now(), n = M.b.length;
    if (!M.ad) return ['Minik Yavru', `<div class="mn-oda"><img src="img/y/yavru-1.webp" alt="Sepette uyuyan yavru kedi"></div><div class="mn-ad"><b>${n ? 'Kapıda yeni bir sepet var!' : 'Kapıda bir sepet buldun!'}</b><p>İçinde minicik bir yavru uyuyor. Ona bir ad ver, bak, büyüt.</p><input id="mn-ad" maxlength="14" placeholder="Yavrunun adı" autocomplete="off" aria-label="Yavrunun adı"><button class="btn buyuk" data-act="mn-ad">Sahiplen</button></div>`];
    const ev = e.mnEvre(), buyu = e.mnBuyur(), hed = ev < 3 ? MN_EVRE[ev + 1] : MN_BUYU, bas = MN_EVRE[ev], bk = e.mnBekleyen(now), hv = e.mnHediyeVar(now);
    return ['Minik Yavru', `<div class="mn-oda ${bk.length ? '' : 'mutlu'}"><img class="mn-kedi" src="img/y/yavru-${ev + 1}.webp" alt="${esc(M.ad)}">${bk.length ? `<span class="mn-bal">${BAKIM[bk[0]][2]}</span>` : ''}${hv ? '<button class="mn-hed" data-act="mn-hediye" aria-label="Hediyeyi al"><img src="img/y/ye-kese.webp" alt=""><b>Hediye</b></button>' : ''}</div>
      <div class="mn-ust"><div><b>${esc(M.ad)}</b><small>${MN_AD[ev]}</small></div><span class="pbar"><i style="width:${Math.min(100, (M.s - bas) / (hed - bas) * 100)}%"></i></span><small>${buyu ? 'Büyümeye hazır!' : `${Math.max(0, hed - M.s)} sevgi sonra ${ev < 3 ? MN_AD[ev + 1].toLowerCase() : 'büyüyecek'}`}</small></div>
      ${buyu ? `<button class="btn buyuk" data-act="mn-buyut">${esc(M.ad)} artık büyüdü!</button>` : ''}
      <div class="mn-bak">${Object.entries(BAKIM).map(([k, B]) => { const d = Math.round(e.mnDolu(k, now)); return `<button class="${d < 45 ? 'ister' : d >= 80 ? 'dolu' : ''}" data-act="mn-bak" data-arg="${k}"><img src="img/y/ye-${B[1][ev]}.webp" alt=""><b>${B[0]}</b><span class="pbar"><i style="width:${d}%"></i></span></button>`; }).join('')}</div>
      <small class="kr-not">${hv ? 'Dört ihtiyacı da iyi, sana bir hediye getirdi!' : M.g != null && !hv && bk.length === 0 ? 'Keyfi yerinde. Her gün bir hediye getirir.' : 'Dört ihtiyacı da yarının üstündeyken günde bir hediye getirir.'}${n ? ` Büyüttüğün ${n} yavru üretimi %${Math.min(MN_ENCOK, n)} artırıyor.` : ' Büyüyen her yavru üretimi kalıcı %1 artırır.'}</small>`];
  },
  // 3D bahçe; açılamazsa düz sayfa ('duz') devreye girer
  mnAc() {
    const c = this.cur && this.cur.kind !== 'minik' ? { ...this.cur } : null, g = this.g; (this.eco.w.mnGor ??= {}).minik = 1; this.close(); const duz = () => { g.alan?.kapat?.(); this.open('minik', 'duz'); };
    try { new MinikOyun(g, (hata) => (hata ? this.open('minik', 'duz') : c && this.open(c.kind, c.arg))); } catch (e) { window.pkHata?.(e, 'minik'); duz(); }
  },
  mkEylem(a, arg) {
    const e = this.eco, g = this.g;
    if (a === 'mn-ad') { const r = e.mnAdla(this.body.querySelector('#mn-ad')?.value); if (!r.ok) return g.ui.toast(r.why); this.sfx.play('win'); g.ui.toast(`Hoş geldin ${e.minik.ad}!`, 'Önce karnını doyur', 'img/y/yavru-1.webp'); g.ui.save?.(); }
    else if (a === 'mn-bak') { const r = e.mnBak(arg); if (!r.ok) return g.ui.toast(r.why, '', 'img/y/yavru-' + (e.mnEvre() + 1) + '.webp'); this.sfx.play(arg === 'uyku' ? 'pop' : 'coin'); setTimeout(() => { const o = this.body.querySelector('.mn-oda'); if (!o) return; const x = document.createElement('div'); x.className = 'mn-efekt ' + arg; x.innerHTML = `<img src="img/y/ye-${r.esya}.webp" alt=""><i></i><i></i><i></i><b>+${r.x} sevgi</b>`; o.appendChild(x); setTimeout(() => x.remove(), 1400); }, 0); if (r.evre) { this.sfx.play('levelup'); g.ui.modal({ title: `${e.minik.ad} büyüyor!`, html: `<div class="kz-son"><span><img src="img/y/yavru-${r.evre + 1}.webp" alt=""></span></div><p>Artık bir <b>${MN_AD[r.evre].toLowerCase()}</b>. Günlük hediyesi de büyüdü.</p>`, btn: 'Ne tatlı!' }); } g.ui.save?.(); }
    else if (a === 'mn-hediye') { const r = e.mnHediye(); if (!r.ok) return g.ui.toast(r.why); this.sfx.play('win'); g.ui.toast(`${e.minik.ad} hediye getirdi!`, this.odulYazi(r.R) + (r.kart ? ', kart paketi' : ''), 'img/y/ye-kese.webp'); g.hud?.(true); g.ui.save?.(); }
    else if (a === 'mn-buyut') { const r = e.mnBuyut(); if (!r.ok) return g.ui.toast(r.why); this.sfx.play('levelup'); g.hud?.(true); g.ui.save?.(); e.gunlukYaz?.('🐱', `${r.ad} büyüdü, krallığa katıldı`); g.ui.modal({ title: `${esc(r.ad)} büyüdü!`, html: `<div class="kz-son"><span><img src="img/y/yavru-4.webp" alt=""></span></div><p>Pelerinini taktı, krallığına katıldı. Üretimin kalıcı <b>%1</b> arttı.</p><p>${this.odulYazi(r.R)} ve 2 kart paketi kazandın. Kapıda yeni bir sepet var!</p>`, btn: 'Seninle gurur duyuyorum' }); }
  },
};
