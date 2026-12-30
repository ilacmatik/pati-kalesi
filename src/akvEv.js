// v173: Akvaryum binası. Yükseltilmez, işçi istemez; dokununca akvaryum açılır. Üstündeki balon balığın ihtiyacını söyler, karşılanınca kalkar.
import { yanKay } from './dizi.js?v=186';
import * as THREE from 'three';
import { akvYeri } from './yerlesim.js?v=186';
import { AKV_KALE } from './akvaryum.js?v=186';
import { akvaryumMesh, akvArsaMesh, groundPatch } from './buildings3d.js?v=186';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const AkvEv = {
  akvEvCiz() {
    const e = this.eco; if (!e) return; const hal = e.akv ? 'ev' : e.w.castle >= AKV_KALE ? 'arsa' : '', q = akvYeri(e.w), im = hal + q; if (this._ae?.im === im) return; const onceki = this._ae; if (onceki?.g) this.sil(onceki.g);
    this._ae = { im, hal, x: q[0], z: q[1] }; if (!hal) return; const g = (this._ae.g = new THREE.Group()); g.position.set(q[0], 0, q[1]); this.scene.add(g);
    if (hal === 'arsa') { g.add(akvArsaMesh()); return; }
    g.add(groundPatch('anit', 1.5)); const m = this._ae.m = akvaryumMesh(); g.add(m); this._ae.b = m.userData.balik; this.tabelaEkle(m, 'akvaryum', 'Akvaryum'); m.children.at(-1).position.set(1.05, .42, 1.85); // tabela önde, istiridye görünsün
    if (!this._aeCol) { this._aeCol = { x: q[0], z: q[1], r: 1.6 }; this.world.colliders.push(this._aeCol); }
    if (onceki?.hal === 'arsa') { m.scale.set(1, .01, 1); this.grow(m, .05); this.dust(V(q[0], .3, q[1]), 18, .8); this.rings.spawn(V(q[0], 0, q[1]), 0x7fe0ff, 3, .6); }
  },
  akvEvTick(dt) { if (this._ae?.b) this._ae.b.rotation.y += dt * .55; },
  akvEvDokun() { this.sfx.unlock(); this.ui.panel?.('akvaryum'); },
  akvEvGit() { const a = this._ae; if (a?.hal) this.focus(a.x, a.z); },
  akvEvBalon() {
    const a = this._ae; let el = this._aeEl; const s = this.raid?.state === 'raid' || !a?.hal ? '' : a.hal === 'arsa' ? 'Akvaryum kur' : this.eco.akvBalon();
    if (!s) { if (el) el.style.display = 'none'; return; }
    if (!el) { el = this._aeEl = document.createElement('div'); this.layer.appendChild(el); el.className = 'bb hazir akv-bb'; el.onpointerdown = (ev) => { ev.stopPropagation(); this.akvEvDokun(); }; }
    if (el._h !== s) { el._h = s; el._en = 0; el.innerHTML = `<b><img src="img/akv/${/inci/.test(s) ? 'i-inci' : /ilaç/i.test(s) ? 'i-ilac' : /temizle/.test(s) ? 'i-sunger' : /besle/.test(s) ? 'i-yem' : 'japon'}.webp" alt=""> ${s}</b>`; }
    const p = this.project(V(a.x, a.hal === 'ev' ? 3.3 : 1.7, a.z)), g = p.vis && p.x > -40 && p.x < this.W + 40 && p.y > -40 && p.y < this.H + 40;
    el.style.display = g ? '' : 'none'; if (g) el.style.transform = `translate3d(${p.x + yanKay(p.x, p.y, el._en ||= el.offsetWidth, this.W)}px,${p.y}px,0)`;
  },
};
