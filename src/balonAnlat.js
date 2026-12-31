// v161: yenilikleri yerinde gösteren küçük baloncuklar. Her biri oyuncuya bir kez çıkar, teker teker gelir, dokununca ya da 8 sn sonra gider.
import { ESER_YERI } from './data.js?v=188';
import * as THREE from 'three';
import { sim } from './simge.js?v=188';
const $ = (id) => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z);
const kutu = (id) => { const e = $(id); if (!e?.offsetWidth) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top - 2 }; };
const ekranda = (g, p) => { const s = g.project(p); return s.vis && s.x > 30 && s.x < g.W - 30 && s.y > 230 && s.y < g.H - 130 ? { x: s.x, y: s.y } : null; };
const ANLAT = [
  { k: 'kral', yazi: '👑 <b>Bana dokun</b>, sonra gideceğim yere dokun. Oraya yürürüm!', sakin: 1, nerede: (g) => ekranda(g, V(g.king.pos.x, 1.7, g.king.pos.z)) || kutu('kral-bul'), bitti: (g) => g.kralSec || (g.eco.w.kralIpucu || 0) > 1 },
  // v168: depoya sığmayan ilk mal gelince: kervansaray ekrandaysa üstünde, değilse Depo düğmesinde
  { k: 'ambar', yazi: (g) => `<b>Depon doldu, malın kaybolmadı.</b> Fazlası ${g.eco.yedekAmbar ? 'Kraliyet Ambarı\'nda' : 'kervansarayda'} bekler, harcadıkça gelir.`, sakin: 1, nerede: (g) => { if (!Object.values(g.eco.w.emanet || {}).some((n) => n >= 1)) return null; if (g.eco.yedekAmbar) return ekranda(g, V(ESER_YERI.ambar[0], 4, ESER_YERI.ambar[1])) || kutu('a-depo'); const r = [...g.bm.values()].find((q) => q.t === 'kervansaray' && q.lv >= 1 && q.pos); return (r && ekranda(g, V(r.pos.x, 3, r.pos.z))) || kutu('a-depo'); } },
  { k: 'ocak', yazi: '👑 <b>Odunun taştı mı?</b> Menü, Krallık, Kraliyet Ocağı: fazla malı altına çevir, ordunu ve surunu güçlendir.', sakin: 1, nerede: (g) => g.eco.ocakAcik() && g.eco.varTop('odun') >= g.eco.capOf('odun') ? kutu('btn-anamenu') : null, bitti: (g) => (g.eco.w.ocak?.g || 0) > 0 },
  { k: 'arma', yazi: '🛡 Rakam binanın seviyesi. <b>Altın ok</b> varsa yükseltebilirsin.', sakin: 1, nerede: (g, o) => { const L = o.r ? [o.r] : [...g.bm.values()].filter((r) => r.lv >= 1 && r.t !== 'kule' && !r.site && r.pos && g._upSet?.has(r.id)); for (const r of L) { const s = ekranda(g, V(r.pos.x + 1, 1.5, r.pos.z + 1)); if (s) { o.r = r; return s; } } return null; } },
  { k: 'guc', yazi: '⚡ <b>Güce bas:</b> en kalabalık düşman grubuna kendisi gider, sonucu burada yazar.', savas: 1, nerede: () => kutu('yetenek') },
];
export const BalonAnlat = {
  balonAnlatTick(dt) {
    const w = this.eco?.w; if (!w || !dt) return; const B = this._ba ??= { bek: 7, o: null };
    if (B.o) { const o = B.o, s = !this.baMesgul(o.A) && !(o.t > 1.5 && o.A.bitti?.(this)) && o.t < 8 ? o.A.nerede(this, o) : null; o.t += dt; if (!s) return this.baKapat(); this.baKoy(s); return; }
    if ((B.bek -= dt) > 0) return; B.bek = 1; const G = (w.baGor ??= {});
    for (const A of ANLAT) {
      if (G[A.k]) continue; if (A.bitti?.(this)) { G[A.k] = 1; continue; } if (this.baMesgul(A)) continue;
      const o = { A, t: 0 }, s = A.nerede(this, o); if (!s) continue; G[A.k] = 1; B.o = o; this.ui.save?.();
      let el = $('ba-balon'); if (!el) { el = document.createElement('button'); el.id = 'ba-balon'; el.onclick = () => this.baKapat(); $('hud').appendChild(el); }
      el.innerHTML = `<span>${sim(typeof A.yazi === 'function' ? A.yazi(this) : A.yazi)}</span><i></i>`; el.classList.add('ac'); this.baKoy(s); this.sfx.play('pop'); return;
    }
  },
  baMesgul(A) { const c = document.body.classList, sv = this.raid?.state === 'raid'; return !!(A.savas ? !sv || !this.eco.w.yetAnlat : sv || this.raid?.warned) || c.contains('gelis-acik') || c.contains('vk-acik') || c.contains('panel-acik') || c.contains('alan-acik') || !!this.avm?.acik || !!this.placing || !$('modal').classList.contains('hidden') || !$('anlatici').classList.contains('hidden') || !$('banner').classList.contains('hidden'); },
  baKoy(s) { const el = $('ba-balon'), g = el._g ||= 230, x = Math.max(8, Math.min(this.W - g - 8, s.x - g / 2)); el.style.transform = `translate3d(${x}px,${s.y - 8}px,0) translateY(-100%)`; el.lastChild.style.left = Math.max(16, Math.min(g - 16, s.x - x)) + 'px'; },
  baKapat() { $('ba-balon')?.classList.remove('ac'); this._ba.o = null; this._ba.bek = 25; },
};
