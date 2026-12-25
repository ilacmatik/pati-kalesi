// v108: Flow'dan çıkan hareketli efektler (16 karelik şeritler). Sprite olarak sahneye konur:
// derinlik testi açık (önündeki bina/ağaç onu doğal olarak örter), derinliğe yazmaz (arkadakini bozmaz).
import * as THREE from 'three';
import { B, KEEP } from './data.js?v=160';

const N = 16, ORAN = 80 / 144;
const yk = new THREE.TextureLoader(), dokular = {}, bosta = {};
// v161: biten efektin dokusu saklanıp yeniden kullanılır. needsUpdate kaynağı da eskitir ve aynı resmi her hasatta ekran kartına yeniden yüklerdi; sürüm elle verilir
function doku(ad) {
  const eski = bosta[ad]?.pop(); if (eski) return eski;
  if (!dokular[ad]) { const t = yk.load('img/fx/' + ad + '.webp'); t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1 / N, 1); dokular[ad] = t; }
  const t = dokular[ad].clone(); t.repeat.set(1 / N, 1); t.version = 1; return t;
}
function birak(f) { const L = bosta[f.ad] ??= []; f.s.material.map.offset.x = 0; if (L.length < 6) L.push(f.s.material.map); else f.s.material.map.dispose(); f.s.material.dispose(); }
// sürekli efekt alan binalar: [efekt, genişlik, yan kayma, olasılık]
const SUREKLI = { firin: [['duman', 1.6, .25]], demirci: [['duman', 1.5, .3], ['kivilcim', 1.1, -.45, 0, .5]], tugla: [['duman', 1.7, .2]], hamam: [['buhar', 1.6, 0]], suthane: [['buhar', 1.2, .2]], cay: [['buhar', 1, .2]], iksir: [['buyu', 1.2, 0]], kedievi: [['duman', 1.1, .2, .34]] };

export const Efekt = {
  fx(ad, pos, o = {}) {
    if (!this._fx) this._fx = [];
    if (this._fx.length > 60) return null; // telefonu yormasın
    const mat = new THREE.SpriteMaterial({ map: doku(ad), transparent: true, depthWrite: false, depthTest: true, opacity: o.op ?? 1, fog: false });
    const s = new THREE.Sprite(mat), g = (o.genis || 1.6) * 2.2; s.scale.set(g, g * ORAN, 1); s.center.set(.5, o.cy ?? .25); s.renderOrder = 8;
    s.position.copy(pos); (o.ebeveyn || this.scene).add(s);
    const f = { ad, s, t: Math.random() * (o.tekrar ? 0 : 1.5), fps: o.fps || 10, tekrar: o.tekrar || 0, ebeveyn: o.ebeveyn || this.scene };
    this._fx.push(f); return f;
  },
  fxGuncelle(dt) {
    const L = this._fx; if (!L) return;
    for (let i = L.length - 1; i >= 0; i--) {
      const f = L[i]; f.t += dt; let k = Math.floor(f.t * f.fps);
      if (!f.s.parent) { birak(f); L.splice(i, 1); continue; } // bina kaldırıldı
      if (k >= N) { if (f.tekrar && --f.tekrar <= 0) { f.s.parent.remove(f.s); birak(f); L.splice(i, 1); continue; } f.t = 0; k = 0; }
      f.s.material.map.offset.x = k / N;
    }
    // binaların bacası: bina büyüme animasyonu bitince bir kez eklenir
    this._fxT = (this._fxT || 0) - dt; if (this._fxT > 0 || !this.bm) return; this._fxT = 1.5;
    for (const r of this.bm.values()) {
      const tan = SUREKLI[r.t]; if (!tan || !r.mesh || r.site || r.fxGrp === r.group || r.mesh.scale.y < .98) continue;
      r.fxGrp = r.group; r.mesh.updateMatrixWorld(true);
      const kutu = new THREE.Box3().setFromObject(r.mesh), ust = kutu.max.y - r.group.position.y;
      for (const [ad, g, yan, olas, cy] of tan) { if (olas && ((r.id * 37) % 100) / 100 > olas) continue;
        this.fx(ad, new THREE.Vector3(yan, ad === 'kivilcim' ? .5 : ust * .92, -yan * .5), { genis: g, ebeveyn: r.group, fps: ad === 'kivilcim' ? 12 : 8, op: ad === 'buyu' ? .9 : .85, cy: cy ?? .15 }); }
    }
  },
  // tek seferlik olay efektleri
  fxOlay(e, p) {
    const V3 = (x, y, z) => new THREE.Vector3(x, y, z), r = e.b && this.bm?.get(e.b.id), x = r ? r.pos.x : p.x, z = r ? r.pos.z : p.z;
    if (e.type === 'done') this.fx('yukselt', V3(x, .1, z), { genis: 3.4, tekrar: 2, fps: 12, cy: .1 });
    else if (e.type === 'collect' && e.b?.t === 'tarla') this.fx('hasat', V3(x, .3, z), { genis: 2.2, tekrar: 1, fps: 12 });
    else if (e.type === 'cartBack' || e.type === 'kervan' || e.type === 'caravan') this.fx('para', V3(p.x, 1.2, p.z), { genis: 1.8, tekrar: 1, fps: 12 });
    else if (e.type === 'age') this.fx('konfeti', V3(KEEP.x, 4, KEEP.z), { genis: 6, tekrar: 2, fps: 12, cy: .5 });
    else if (e.type === 'level' && this.king) this.fx('konfeti', V3(this.king.pos.x, 1.8, this.king.pos.z), { genis: 3.2, tekrar: 1, fps: 12, cy: .5 });
    else if (e.type === 'capture') this.fx('yildiz', V3(p.x, 1, p.z), { genis: 1.8, tekrar: 1, fps: 12 });
  },
  fxOlum(m) { if (m?.pos) this.fx(m.boss ? 'vurus' : 'toz', new THREE.Vector3(m.pos.x, .1, m.pos.z), { genis: m.boss ? 2.6 : 1.3, tekrar: 1, fps: 14, cy: .1 }); },
};
