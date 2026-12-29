// v169: Kraliyet Ocağı sayfası: Erit, Güçler, Sur. Hepsi tek ekrana sığar.
import { vidAcik, vidYol } from './vidKart.js?v=180';
import { RES } from './data.js?v=180';
import { OCAK_GUC, OCAK_KALE, ERIT } from './ocak.js?v=180';
const say = (n) => Math.floor(n).toLocaleString('tr-TR'), kisa = (v) => v >= 1e6 ? (v / 1e6).toFixed(1).replace('.0', '').replace('.', ',') + 'M' : v >= 1e4 ? Math.round(v / 1000) + 'B' : say(v);
export const OcakSayfa = {
  // malzeme başına bir satır: elindeki, bu eritmenin bedeli ve vereceği altın
  ocSatir(k, now) { const e = this.eco, b = e.ocakBedel(k, now), v = e.ocakVerim(k, now), n = e.varTop(k), ok = n >= b; return `<div class="oc-er"><img src="${RES[k].img}" alt=""><div><b>${kisa(b)} ${RES[k].ad.toLowerCase()}</b><small class="${ok ? '' : 'az'}">Elinde ${kisa(n)}</small></div><button class="btn" data-act="ocak-erit" data-arg="${k}" ${ok ? '' : 'disabled'} aria-label="${RES[k].ad} erit, ${v} kraliyet altını al">Erit <img src="img/ocak/altin.webp" alt="">${v}</button></div>`; },
  vOcak() {
    const e = this.eco, now = Date.now(); if (!e.ocakAcik()) return ['Kraliyet Ocağı', `<div class="sec"><b>${OCAK_KALE}. kalede açılır</b><small>Fazla odun, taş, demir ve konserveyi kraliyet altınına çevirir.</small></div>`];
    const [s, t] = this.icSek('ocak', [['er', '🔥 Erit'], ['gu', '💪 Güçler'], ['su', '🧱 Sur ve silah']]), al = `<div class="oc-altin"><img src="img/ocak/altin.webp" alt=""><b>${say(e.ocak.al)}</b><span>kraliyet altını</span></div>`; let h = t;
    if (s === 'er') h += `<div class="oc-sahne"><img src="img/ocak/sahne.webp" alt="Kediler ocakta altın döküyor">${vidAcik() ? `<video id="oc-vid" class="${(this._ocV || 0) > now ? 'var' : ''}" muted playsinline preload="none"></video>` : ''}<span class="oc-kasa"><img src="img/ocak/altin.webp" alt=""><b>${say(e.ocak.al)}</b> kraliyet altını</span></div><div class="sec oc-kart">${Object.keys(ERIT).map((k) => this.ocSatir(k, now)).join('')}<small>Hangisi çoksa onu erit. Her eritmede yalnız o malzemenin bedeli artar, gece yarısı yeniden ucuzlar. Depon yetmezse kervan ambarından alınır.</small></div>`;
    else if (s === 'gu') h += `${al}<div class="oc-guc">${Object.entries(OCAK_GUC).map(([id, G]) => { const l = e.ocakLv(id), son = l >= G.son, b = e.gucBedel(id); return `<div class="sec"><img src="img/ocak/${G.img}.webp" alt=""><b>${G.ad}<i>${l}/${G.son}</i></b><small>${l ? G.yazi(l) : 'Henüz yok'}${son ? '' : `<br>Sonra: ${G.yazi(l + 1)}`}</small>${son ? '<em>Tamam</em>' : `<button class="btn" data-act="ocak-guc" data-arg="${id}" ${e.ocak.al >= b ? '' : 'disabled'}><img src="img/ocak/altin.webp" alt="">${b}</button>`}</div>`; }).join('')}</div>`;
    else h += this.kademeKart('sur', 'Sur', `Kapı canı +%${e.surK}`, 'img/ocak/sur.webp', e.surK, e.surBedel(), e.surOr(true).n) + this.kademeKart('silah', 'Silahlar', `Asker hasarı +%${String(e.silahK / 2).replace('.', ',')}`, 'img/sim/kilic.webp', e.silahK, e.silahBedel(), e.silahOr(true).n) + '<small class="oc-not">Usta beklemez, hemen biter. Depo yetmezse kervan ambarından alınır.</small>';
    return ['Kraliyet Ocağı', h];
  },
  kademeKart(id, ad, etki, img, k, b, n) {
    const e = this.eco, son = e.surSon(), dolu = k >= son;
    return `<div class="sec oc-kad"><div class="oc-sur"><img src="${img}" alt=""><div><b>${ad} <i>${k}/${son}</i></b><small>${etki}</small><div class="pbar"><i style="width:${k / son * 100}%"></i></div></div></div>${dolu ? '<small>Kaleyi büyütünce 5 kademe daha açılır.</small>' : `<div class="oc-alt"><div>${Object.entries(b).map(([q, v]) => `<span class="${e.varTop(q) >= v ? '' : 'az'}"><img src="${RES[q].img}" alt="${RES[q].ad}">${kisa(v)}<small>/ ${kisa(e.varTop(q))}</small></span>`).join('')}</div><button class="btn" data-act="ocak-${id}" data-arg="1" ${e.yeterTop(b) ? '' : 'disabled'}>+1</button><button class="btn" data-act="ocak-${id}" data-arg="cok" ${n > 1 ? '' : 'disabled'}>${n > 1 ? `+${n}` : 'Hepsi'}</button></div>`}</div>`;
  },
  // dolu hammaddeyi harcanacağı yere götüren tek düğme
  ocGit(k) { const e = this.eco; if (!e.ocakAcik() || e.varTop(k) < e.capOf(k) * .9) return ''; const s = k === 'demir' ? ['su', 'silah döv', 'img/sim/kilic.webp'] : ['er', 'ocakta kullan', 'img/ocak/yigin.webp']; return `<button class="btn oc-git" data-act="ocak-ac" data-arg="${s[0]}"><img src="${s[2]}" alt="">${kisa(e.varTop(k))} ${RES[k].ad.toLowerCase()} birikti, ${s[1]}</button>`; },
  // eritince sahne bir kez oynar, bitince resme döner
  ocakOynat() { if (!vidAcik()) return; this._ocV = Date.now() + 3100; setTimeout(() => { const v = document.getElementById('oc-vid'); if (!v) return; v.muted = true; if (!v.src) v.src = vidYol('ocak'); v.currentTime = 0; v.play().catch(() => { this._ocV = 0; }); clearTimeout(this._ocT); this._ocT = setTimeout(() => { this._ocV = 0; document.getElementById('oc-vid')?.classList.remove('var'); }, 3000); }, 0); },
  ocakEylem(a, arg) {
    if (a === 'ocak-ac') { (this._ic ??= {}).ocak = arg; return this.open('ocak'); }
    const e = this.eco, g = this.g; let r;
    if (a === 'ocak-erit') { r = e.ocakErit(arg); if (r.ok) { this.ocakOynat(); this.sfx.play('levelup'); g.ui.toast(`+${r.n} kraliyet altını`, 'Güçler sekmesinde kullan', 'img/ocak/altin.webp'); } }
    else if (a === 'ocak-guc') { r = e.gucAl(arg); if (r.ok) { this.sfx.play('levelup'); g.ui.toast(`${OCAK_GUC[arg].ad} ${r.lv}. seviye`, OCAK_GUC[arg].yazi(r.lv), `img/ocak/${OCAK_GUC[arg].img}.webp`); } }
    else if (a === 'ocak-silah') { r = e.silahYap(arg === 'cok'); if (r.ok) { this.sfx.play('levelup'); g.ui.toast(`Silahlar ${e.silahK}. kademe`, `Asker hasarı +%${String(e.silahK / 2).replace('.', ',')}`, 'img/sim/kilic.webp'); } }
    else { r = e.surYap(arg === 'cok'); if (r.ok) { this.sfx.play('levelup'); g.refreshGate?.(); g.ui.toast(`Sur ${e.surK}. kademe`, `Kapı canı +%${e.surK}`, 'img/ocak/sur.webp'); } }
    if (!r.ok) return r.why && g.ui.toast(r.why); g.hud?.(true); g.ui.save?.();
  },
};
