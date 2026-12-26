// v169: Kraliyet Ocağı sayfası: Erit, Güçler, Sur. Hepsi tek ekrana sığar.
import { RES } from './data.js?v=169';
import { OCAK_GUC, OCAK_KALE } from './ocak.js?v=169';
const say = (n) => Math.floor(n).toLocaleString('tr-TR'), kisa = (v) => v >= 1e6 ? (v / 1e6).toFixed(1).replace('.0', '').replace('.', ',') + 'M' : v >= 1e4 ? Math.round(v / 1000) + 'B' : say(v);
export const OcakSayfa = {
  ocMal(c) { const e = this.eco; return `<div class="oc-mal">${Object.entries(c).map(([k, v]) => { const n = e.varTop(k), ok = n >= v; return `<div class="${ok ? '' : 'az'}"><img src="${RES[k].img}" alt="${RES[k].ad}"><b>${kisa(v)}</b><small>Elinde ${kisa(n)}</small></div>`; }).join('')}</div>`; },
  vOcak() {
    const e = this.eco, now = Date.now(); if (!e.ocakAcik()) return ['Kraliyet Ocağı', `<div class="sec"><b>${OCAK_KALE}. kalede açılır</b><small>Fazla odun, taş ve konserveyi kraliyet altınına çevirir.</small></div>`];
    const [s, t] = this.icSek('ocak', [['er', '🔥 Erit'], ['gu', '💪 Güçler'], ['su', '🧱 Sur']]), al = `<div class="oc-altin"><img src="img/sim/para.webp" alt=""><b>${say(e.ocak.al)}</b><span>kraliyet altını</span></div>`; let h = t;
    if (s === 'er') { const n = e.ocakSay(now), v = e.ocakVerim(now), c = e.ocakBedel(now), ok = e.yeterTop(c);
      h += `${al}<div class="sec oc-kart"><div class="oc-ates"><img src="img/sim/alev.webp" alt=""><em>›</em><span><img src="img/sim/para.webp" alt=""><b>+${v}</b></span></div>${this.ocMal(c)}<button class="btn buyuk" data-act="ocak-erit" ${ok ? '' : 'disabled'}>${ok ? `Erit, ${v} altın al` : 'Kaynak yetmiyor'}</button><small>Bugün ${n} kez erittin. Her eritmede bedel artar, gece yarısı yeniden ucuzlar. Depon yetmezse kervan ambarından alınır.</small></div>`; }
    else if (s === 'gu') h += `${al}<div class="oc-guc">${Object.entries(OCAK_GUC).map(([id, G]) => { const l = e.ocakLv(id), son = l >= G.son, b = e.gucBedel(id); return `<div class="sec"><img src="img/sim/${G.img}.webp" alt=""><b>${G.ad}<i>${l}/${G.son}</i></b><small>${l ? G.yazi(l) : 'Henüz yok'}${son ? '' : `<br>Sonra: ${G.yazi(l + 1)}`}</small>${son ? '<em>Tamam</em>' : `<button class="btn" data-act="ocak-guc" data-arg="${id}" ${e.ocak.al >= b ? '' : 'disabled'}><img src="img/sim/para.webp" alt="">${b}</button>`}</div>`; }).join('')}</div>`;
    else { const k = e.surK, son = e.surSon(), dolu = k >= son, T = e.surOr(true), b = e.surBedel();
      h += `<div class="sec oc-kart"><div class="oc-sur"><img src="img/sim/kapi.webp" alt=""><div><b>${k}. kademe</b><small>Kapı canı +%${k}</small><div class="pbar"><i style="width:${k / son * 100}%"></i></div><small>${dolu ? 'Kaleyi büyütünce 5 kademe daha açılır' : `Bu kalede en çok ${son}`}</small></div></div>${dolu ? '' : `${this.ocMal(b)}<div class="oc-iki"><button class="btn" data-act="ocak-sur" data-arg="1" ${e.yeterTop(b) ? '' : 'disabled'}>1 kademe</button><button class="btn" data-act="ocak-sur" data-arg="cok" ${T.n > 1 ? '' : 'disabled'}>${T.n > 1 ? `${T.n} kademe` : 'Hepsi'}</button></div>`}<small>Usta beklemez, hemen biter. Kale büyüdükçe düşman da sertleşir; sağlam sur seni önde tutar.</small></div>`; }
    return ['Kraliyet Ocağı', h];
  },
  ocakEylem(a, arg) {
    const e = this.eco, g = this.g; let r;
    if (a === 'ocak-erit') { r = e.ocakErit(); if (r.ok) { this.sfx.play('levelup'); g.ui.toast(`+${r.n} kraliyet altını`, 'Güçler sekmesinde kullan', 'img/sim/para.webp'); } }
    else if (a === 'ocak-guc') { r = e.gucAl(arg); if (r.ok) { this.sfx.play('levelup'); g.ui.toast(`${OCAK_GUC[arg].ad} ${r.lv}. seviye`, OCAK_GUC[arg].yazi(r.lv), `img/sim/${OCAK_GUC[arg].img}.webp`); } }
    else { r = e.surYap(arg === 'cok'); if (r.ok) { this.sfx.play('levelup'); g.refreshGate?.(); g.ui.toast(`Sur ${e.surK}. kademe`, `Kapı canı +%${e.surK}`, 'img/sim/kapi.webp'); } }
    if (!r.ok) return r.why && g.ui.toast(r.why); g.hud?.(true); g.ui.save?.();
  },
};
