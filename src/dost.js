// v181: kralın yanında gezen efsane dost. Model (img/3d/dost.glb) yalnız dostu olan oyuncuda iner; inene kadar ve hafif ayarda resmi görünür.
import * as THREE from 'three';
import { ekModel } from './blender3d.js?v=201';
import { DOST } from './efsaneYolu.js?v=201';
const TX = new Map(), doku = (id) => { if (!TX.has(id)) { const t = new THREE.TextureLoader().load(`img/y/dost-${id}.webp`); t.colorSpace = THREE.SRGBColorSpace; TX.set(id, t); } return TX.get(id); };
export const DostSahne = {
  dostKur() {
    const id = this.eco?.w.eyol?.dost || ''; if ((this._dost?.id || '') === id) return; if (this._dost) { this.scene.remove(this._dost.g); this._dost.sp.material.dispose(); this._dost = null; } if (!id || !DOST[id]) return;
    const g = new THREE.Group(), ic = new THREE.Group(), sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: doku(id), transparent: true, depthWrite: false })), k = this.king.pos; sp.scale.setScalar(.8); sp.position.y = .38; ic.add(sp); g.add(ic); g.position.set(k.x - 1.2, 0, k.z + .8); this.scene.add(g); const D = this._dost = { id, g, ic, sp, t: 0, hz: 0, neseli: 2 };
    if (this.kalite !== 'endusuk') ekModel('dost', 'dost_' + id).then((m) => { if (this._dost !== D || !m) return; m.scale.setScalar(.72); ic.add(m); sp.visible = false; }).catch(() => {});
  },
  updateDost(dt) {
    const D = this._dost; if (!D) return; const T = DOST[D.id], k = this.king, p = D.g.position, a = k.root.rotation.y; D.t += dt;
    // hedef: kralın sol arkası
    const hx = k.pos.x - Math.sin(a) * .45 - Math.cos(a) * 1.05, hz = k.pos.z - Math.cos(a) * .45 + Math.sin(a) * 1.05, dx = hx - p.x, dz = hz - p.z, d = Math.hypot(dx, dz);
    if (d > 16) { p.set(hx, 0, hz); D.hz = 0; } else { const ist = d > .55 || (D.hz > .2 && d > .2) ? Math.min(7.5, d * 2.6) : 0; D.hz += (ist - D.hz) * Math.min(1, dt * 8); if (d > .01) { const s = Math.min(d, D.hz * dt); p.x += dx / d * s; p.z += dz / d * s; } }
    const yon = D.hz > .35 ? Math.atan2(dx, dz) : a; let f = yon - D.g.rotation.y; f = Math.atan2(Math.sin(f), Math.cos(f)); D.g.rotation.y += f * Math.min(1, dt * 7);
    const g = Math.min(1, D.hz / 2.5), ic = D.ic; if (D.neseli > 0) D.neseli -= dt; const nes = D.neseli > 0 && g < .2;
    if (T.ucar) { ic.position.y = T.ucar * (.35 + .65 * Math.max(g, .55)) + Math.sin(D.t * 2.6) * .07; ic.rotation.x = g * .28; ic.rotation.z = Math.sin(D.t * 2.1) * .06; ic.scale.set(1 + Math.sin(D.t * 11) * .025 * (1 + g), 1, 1); }
    else { const w = D.t * (nes ? 9 : 10.5 * T.hiz), h = Math.abs(Math.sin(w)); ic.position.y = nes ? h * .2 : h * .1 * g; ic.rotation.x = Math.cos(w * 2) * .07 * g; ic.rotation.z = Math.sin(w) * .06 * g; const n = Math.sin(D.t * 2.2) * .014 * (1 - g); ic.scale.set(1 - n, 1 + n * 1.4 - (1 - h) * .05 * g, 1 - n); }
    if (!nes && g < .1 && Math.random() < dt * .06) D.neseli = 1.05;
  },
};
