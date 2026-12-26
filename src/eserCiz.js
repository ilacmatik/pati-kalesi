// v153: Büyük Eserler'in haritadaki görünümü ve üstlerindeki balon (Game'e karışır)
import { yanKay } from './dizi.js?v=171';
import * as THREE from 'three';
import { ESER_YERI, ESER_BOY } from './data.js?v=171';
import { ESER, ESER_MAX } from './eserler.js?v=171';
import { eserMesh, eserArsaMesh } from './eserMesh.js?v=171';
import { groundPatch } from './buildings3d.js?v=171';
import { sim } from './simge.js?v=171';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const EserCiz = {
  eserCiz() {
    const e = this.eco; if (!e) return; this._es ??= {};
    for (const [id, [x, z]] of Object.entries(ESER_YERI)) {
      const lv = e.eserLv(id), an = e.eserAcik(id) ? `${lv}` : ''; let r = this._es[id]; if (r?.an === an) continue;
      const once = r; if (r) { this.sil(r.g); } if (!an) { delete this._es[id]; continue; }
      const g = new THREE.Group(); g.position.set(x, 0, z); this.scene.add(g); r = this._es[id] = { g, an, col: once?.col };
      const by = (ESER_BOY[id] || 1.8) / 1.8; g.add(groundPatch('anit', 1.7)); const m = lv ? eserMesh(id, lv) : eserArsaMesh(); g.add(m); if (lv) this.tabelaEkle(m, 'eser_' + id, ESER[id].ad);
      if (!r.col) { r.col = { x, z, r: 1.8 * by }; this.world.colliders.push(r.col); }
      g.scale.setScalar(by); if (once) { m.scale.set(1, .01, 1); this.grow(m, .05); this.dust(V(x, .3, z), 24, 1); this.rings.spawn(V(x, 0, z), 0xffe27a, 4, .8); }
    }
  },
  eserDokun(p) { for (const [id, [x, z]] of Object.entries(ESER_YERI)) if (this._es?.[id] && Math.hypot(p.x - x, p.z - z) < (ESER_BOY[id] || 1.8) + .6) { this.sfx.unlock(); this.ui.panel?.('eser', id); return true; } return false; },
  // yapılmakta olan eserin üstünde dolan halka; verecek fazlan varsa görünür
  eserBalon() {
    const e = this.eco, savas = this.raid?.state === 'raid', now = Date.now(); if ((this._esB || 0) < now) { this._esB = now + 3000; this._esH = {}; for (const id of Object.keys(this._es || {})) { if (e.eserLv(id) >= ESER_MAX) continue; const yeni = !e.w.eser?.[id]?.need && !e.eserLv(id), E = e.w.eser?.[id]; if (yeni) this._esH[id] = `<b>${ESER[id].ikon} Esere başla</b>`; else if (E?.need && Object.keys(E.need).some((k) => k !== 'konserve' && e.eserVerilir(id, k) >= (E.need[k] - (E.ver[k] || 0)) * .25 && e.eserVerilir(id, k) > 0)) this._esH[id] = `<b>${ESER[id].ikon} ${Math.floor(e.eserOran(id) * 100)}% · fazlayı ver</b>`; } }
    for (const [id, [x, z]] of Object.entries(ESER_YERI)) {
      const r = this._es?.[id], html = r && !savas ? this._esH?.[id] : ''; let el = (this._esEl ??= {})[id]; if (!html) { if (el) el.style.display = 'none'; continue; }
      if (!el) { el = this._esEl[id] = document.createElement('div'); el.className = 'bb hazir'; this.layer.appendChild(el); el.onpointerdown = (ev) => { ev.stopPropagation(); this.sfx.unlock(); this.ui.panel?.('eser', id); }; }
      if (el._h !== html) { el._h = html; el.innerHTML = sim(html); }
      const p = this.project(V(x, (e.eserLv(id) ? 4.6 : 1.7) * (ESER_BOY[id] || 1.8) / 1.8, z)), g = p.vis && p.x > -40 && p.x < this.W + 40 && p.y > -40 && p.y < this.H + 40;
      el.style.display = g ? '' : 'none'; if (g) el.style.transform = `translate3d(${p.x + yanKay(p.x, p.y, el._en ||= el.offsetWidth, this.W)}px,${p.y}px,0)`;
    }
  },
};
