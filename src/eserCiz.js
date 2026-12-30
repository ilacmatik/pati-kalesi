// v153: Büyük Eserler'in haritadaki görünümü ve üstlerindeki balon (Game'e karışır)
import { yanKay } from './dizi.js?v=184';
import * as THREE from 'three';
import { ESER_YERI, ESER_BOY } from './data.js?v=184';
import { ESER, ESER_MAX } from './eserler.js?v=184';
import { isaret, ekIsaret } from './blender3d.js?v=184';
import { eserMesh, eserArsaMesh } from './eserMesh.js?v=184';
import { groundPatch } from './buildings3d.js?v=184';
import { sim } from './simge.js?v=184';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const EserCiz = {
  // tek bina: içindeki eserlerden biri bile yapıldıysa ayakta durur, toplam aşama arttıkça büyür
  eserCiz() {
    const e = this.eco; if (!e) return; const id = 'ambar', [x, z] = ESER_YERI[id], lv = e.eserBina, an = e.eserVar() ? `${lv}` : '', once = this._es; if (once?.an === an || (!once && !an)) return;
    if (once) this.sil(once.g); if (!an) { this._es = null; return; }
    const g = new THREE.Group(), by = ESER_BOY[id] / 1.8, r = (this._es = { g, an, col: once?.col }); g.position.set(x, 0, z); this.scene.add(g);
    g.add(groundPatch('anit', 1.7)); const m = lv ? eserMesh(id, lv) : eserArsaMesh(); if (lv >= 5) isaret(m, lv >= 7 ? 'ambar7' : 'ambar5'); else ekIsaret(m, 'insaat', 'ambar' + lv); g.add(m); if (lv) this.tabelaEkle(m, 'eser_' + id, ESER[id].ad);
    if (!r.col) { r.col = { x, z, r: 1.8 * by }; this.world.colliders.push(r.col); }
    g.scale.setScalar(by); if (once) { m.scale.set(1, .01, 1); this.grow(m, .05); this.dust(V(x, .3, z), 24, 1); this.rings.spawn(V(x, 0, z), 0xffe27a, 4, .8); }
  },
  eserDokun(p) { const [x, z] = ESER_YERI.ambar; if (!this._es || Math.hypot(p.x - x, p.z - z) >= ESER_BOY.ambar + .6) return false; this.sfx.unlock(); this.ui.panel?.('eser', ''); return true; },
  // tek balon: fazlan en çok hangi esere yarıyorsa onu söyler, dokununca o sekme açılır
  eserBalon() {
    const e = this.eco, now = Date.now(); if ((this._esB || 0) < now) {
      this._esB = now + 3000; let en = null, eo = -1; if (this._es) for (const id of Object.keys(ESER)) { const E = e.w.eser?.[id]; if (!e.eserAcik(id) || e.eserLv(id) >= ESER_MAX || !E?.need) continue; const o = e.eserOran(id); if (o > eo && Object.keys(E.need).some((k) => k !== 'konserve' && e.eserVerilir(id, k) > 0 && e.eserVerilir(id, k) >= (E.need[k] - (E.ver[k] || 0)) * .25)) { en = id; eo = o; } }
      this._esId = en || 'ambar'; this._esH = en ? `<b>${ESER[en].ikon} ${ESER[en].kis} %${Math.floor(eo * 100)} · fazlayı ver</b>` : this._es && !e.eserBina && !Object.values(e.w.eser || {}).some((q) => q.need) ? '<b>🏛 Kraliyet Ambarını kur</b>' : '';
    }
    const html = this._es && this.raid?.state !== 'raid' ? this._esH : ''; let el = this._esEl; if (!html) { if (el) el.style.display = 'none'; return; }
    if (!el) { el = this._esEl = document.createElement('div'); el.className = 'bb hazir'; this.layer.appendChild(el); el.onpointerdown = (ev) => { ev.stopPropagation(); this.sfx.unlock(); this.ui.panel?.('eser', this._esId); }; }
    if (el._h !== html) { el._h = html; el._en = 0; el.innerHTML = sim(html); }
    const [x, z] = ESER_YERI.ambar, p = this.project(e.eserBina ? V(x + 1.6, 1.6, z + 2.9) : V(x, 2.7, z)), g = p.vis && p.x > -40 && p.x < this.W + 40 && p.y > -40 && p.y < this.H + 40;
    el.style.display = g ? '' : 'none'; if (g) el.style.transform = `translate3d(${p.x + yanKay(p.x, p.y, el._en ||= el.offsetWidth, this.W)}px,${p.y}px,0)`;
  },
};
