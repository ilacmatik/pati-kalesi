// v180: yılbaşı: güney kapısının önünde süslü çam, köyde kar, her gün ağacın altında bir hediye, yeni yılda büyük paket.
import * as THREE from 'three';
import { yanKay } from './dizi.js?v=179';
import { P, merge, mesh } from './models.js?v=179';
import { isaret } from './blender3d.js?v=179';
import { zemin, yerXZ } from './yerlesim.js?v=179';
import { yilbasi, yilSira } from './yilEko.js?v=179';
import { sim } from './simge.js?v=179';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const YIL_KUTU = ['corap', 'cikolata', 'kardan', 'yesil', 'can', 'kurabiye', 'eldiven', 'kure', 'kizak', 'top'], GUN_AD = ['29 Ara', '30 Ara', '31 Ara', '1 Oca', '2 Oca', '3 Oca', '4 Oca', '5 Oca', '6 Oca', '7 Oca'];
// ilk uygun boşluk: oyuncu oraya bina koyduysa sıradaki
const YER = [[5.6, 11.6], [9, 11.5], [12.4, 12], [3, 12.5], [-9, 19], [-7, 16], [22, 11]];
const uygun = (w, [x, z]) => !zemin({ ...w, castle: Math.max(4, w.castle || 1) }, 'kervansaray', x, z, false) && (w.bld || []).every((b) => { const [a, c] = yerXZ(w, b.t, b.slot); return Math.hypot(a - x, c - z) > 4; });
function camKod() { // hafif ayarda ve model inene kadar görünen sade ağaç
  const C = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), p = [P(C(2.2, 2.3, .2, 18), 0xf2f7fb, [0, .1, 0]), P(C(.6, .55, .5), 0x8a5a30, [0, .4, 0])];
  [[1.8, 1.2], [1.45, 2.1], [1.1, 2.95], [.75, 3.7]].forEach(([r, y], i) => { p.push(P(C(.05, r, 1.4, 12), i % 2 ? 0x3d8a4a : 0x2f7a40, [0, y + .3, 0])); for (let k = 0; k < 6; k++) { const a = k * 1.047 + i * .5; p.push(P(new THREE.SphereGeometry(.13, 7, 5), [0xe0323a, 0xffc93c, 0x3f86ea][(k + i) % 3], [Math.sin(a) * r * .84, y - .15, Math.cos(a) * r * .84])); } });
  p.push(P(new THREE.OctahedronGeometry(.36), 0xffd23c, [0, 4.85, 0]), P(new THREE.BoxGeometry(.55, .45, .55), 0xd8323c, [1.2, .4, 1]), P(new THREE.BoxGeometry(.5, .4, .5), 0x2f7fdf, [-1.2, .4, 1.1])); return mesh(merge(p), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }));
}
export const YilSahne = {
  // iki saniyede bir çağrılır: dönem başlayınca ağacı kurar, bitince kaldırır
  yilKur(now = Date.now()) {
    const e = this.eco, y = yilbasi(now); let A = this._yil;
    if (A && (!y || (!A.sabit && !uygun(e.w, A.yer)))) { this.scene.remove(A.m); this.world.colliders.splice(this.world.colliders.indexOf(A.col), 1); A.el?.remove(); this._yil = A = null; }
    if (!y || A) return; const yer = YER.find((q) => uygun(e.w, q)); if (!yer) return;
    const m = isaret(camKod(), 'ycam'); m.position.set(yer[0], 0, yer[1]); m.rotation.y = .5; m.castShadow = m.receiveShadow = true; this.scene.add(m);
    const col = { x: yer[0], z: yer[1], r: 2.2 }; this.world.colliders.push(col); this._yil = { m, yer, col };
    if (!this._yilAc && e.yilHediye(now) === 'paket') this._yilAc = setTimeout(() => this.yilPaketAc(), 6000);
  },
  yilPaketAc() { // yeni yılın ilk girişinde kendiliğinden bir kez; savaşta ya da pencere açıkken bekler
    if (this.eco?.yilHediye() !== 'paket') return; if (this.paused || this.raid?.state === 'raid' || document.querySelector('#modal:not(.hidden),#panel:not(.hidden)')) { this._yilAc = setTimeout(() => this.yilPaketAc(), 4000); return; }
    this._yil && this.focus(...this._yil.yer); const y = yilbasi(); this.ui.modal({ title: `🎉 Hoş geldin ${y}!`, img: 'img/sahne-yilbasi.jpg', text: 'Yeni yılın krallığına sağlık, neşe ve bol balık getirsin! Ağacın altında sana büyük bir yeni yıl paketi var.', btn: '🎁 Paketi aç', btn2: 'Sonra', onBtn: () => this.yilAlGoster() });
  },
  yilDokun() { // ağaca ya da baloncuğa dokununca hediye takvimi açılır
    if (!this._yil) return false; this.sfx.unlock?.(); if (!this.eco.yilHediye()) this.havaiFisek(3); this.focus(...this._yil.yer); this.panels?.open('yilbasi'); return true;
  },
  yilAlGoster(i) {
    const e = this.eco, r = e.yilAl(Date.now(), i); if (!r.ok) { this.ui.toast('🎄 Mutlu yıllar!', r.why, 'img/y/yb-cam.webp'); return r; }
    const AD = { konserve: 'konserve', kristal: 'kristal', anahtar: 'anahtar', parca: 'kahraman parçası' }, yazi = Object.entries(r.got).filter(([, v]) => v).map(([k, v]) => `${v.toLocaleString('tr-TR')} ${AD[k] || k}`).join(', ');
    this.sfx.play('win'); this.havaiFisek(r.h === 'paket' ? 9 : 4); this.ui.save?.(); this.hud?.(true);
    if (r.h === 'paket') { this.panels?.close(); this.ui.modal({ title: '👑 Yılbaşı Kralı', img: 'img/ks-yilbasi.jpg', text: `Mutlu yıllar! Kırmızı kürklü kostüm artık senin. Paketten ayrıca ${yazi} çıktı.`, btn: 'Hemen giy', btn2: 'Sonra', onBtn: () => { if (e.kostumSec('yilbasi').ok) { this.kostumUygula(); this.sfx.play('pop'); this.ui.save?.(); } } }); }
    else this.ui.toast('🎁 Hediyen açıldı!', yazi, `img/y/yb-${YIL_KUTU[r.i]}.webp`); return r;
  },
  yilIc(p) { const A = this._yil; return !!A && Math.hypot(p.x - A.yer[0], p.z - A.yer[1]) < 2.3; },
  havaiFisek(n) { const F = (this._hf ??= { L: [], bek: 0, t: 0 }); F.bek = Math.min(12, F.bek + n); },
  updateYil(dt) {
    const A = this._yil, F = this._hf;
    if (F && (F.bek || F.L.length)) {
      F.t -= dt; if (F.bek && F.t <= 0 && F.L.length < 4 && A) { F.t = .28; F.bek--; const N = this.hafif ? 30 : 64, g = new THREE.BufferGeometry(), a = new Float32Array(N * 3), hz = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const u = Math.random() * 6.283, c = Math.random() * 2 - 1, s = Math.sqrt(1 - c * c), k = 3 + Math.random() * 1.2; hz.set([Math.cos(u) * s * k, c * k, Math.sin(u) * s * k], i * 3); }
        g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: [0xff5a4a, 0xffd34a, 0x5ac8ff, 0x7ee06a, 0xff8ad0][Math.floor(Math.random() * 5)], size: .34, transparent: true, depthWrite: false, fog: false })); m.position.set(A.yer[0] + (Math.random() - .5) * 8, 6.5 + Math.random() * 3, A.yer[1] + (Math.random() - .5) * 5); m.frustumCulled = false; m.renderOrder = 9; this.scene.add(m); F.L.push({ m, hz, t: 0 }); }
      for (let j = F.L.length - 1; j >= 0; j--) { const o = F.L[j], a = o.m.geometry.attributes.position, S = Math.exp(-1.6 * dt); o.t += dt; for (let i = 0; i < a.count * 3; i++) { o.hz[i] *= S; if (i % 3 === 1) o.hz[i] -= 1.5 * dt; a.array[i] += o.hz[i] * dt; } a.needsUpdate = true; o.m.material.opacity = Math.max(0, 1 - o.t / 1.6); if (o.t > 1.6) { this.scene.remove(o.m); o.m.geometry.dispose(); o.m.material.dispose(); F.L.splice(j, 1); } }
    }
    if (!A) return; const on = this.raid?.state !== 'raid' && !!this.eco.yilHediye(); if (!on) { if (A.el) A.el.style.display = 'none'; return; }
    if (!A.el) { const el = A.el = document.createElement('div'); el.className = 'bb hazir'; el.innerHTML = sim('<b>🎁 Hediyen var</b>'); el.onpointerdown = (ev) => { ev.stopPropagation(); this.yilDokun(); }; this.layer.appendChild(el); }
    const p = this.project(V(A.yer[0], 5.6, A.yer[1])), g = p.vis && p.x > -40 && p.x < this.W + 40 && p.y > -40 && p.y < this.H + 40; A.el.style.display = g ? '' : 'none'; if (g) A.el.style.transform = `translate3d(${p.x + yanKay(p.x, p.y, A.el._en ||= A.el.offsetWidth, this.W)}px,${p.y}px,0)`;
  },
};
// hediye takvimi sayfası (panels.js açar)
export const YilSayfa = {
  vYilbasi() {
    const e = this.eco, now = Date.now(), y = yilbasi(now); if (!y) return ['🎄 Yılbaşı', '<div class="bos">Yılbaşı kutlaması 29 Aralık ile 7 Ocak arasında olur. Seneye görüşürüz!</div>'];
    const Y = e.w.yil?.y === y ? e.w.yil : {}, D = Y.d || [], b = yilSira(now), h = e.yilHediye(now), gun = e.yilKutu(now) < 0;
    const paket = Y.p ? '<div class="yb-paket alindi"><img src="img/y/yb-kirmizi.webp" alt=""><div><b>Yeni yıl paketi</b><small>Paketini aldın. Mutlu yıllar!</small></div></div>'
      : `<div class="yb-paket"><img src="img/ks-yilbasi.jpg" class="kr" alt=""><div><b>Yeni yıl paketi</b><small>Yılbaşı Kralı kostümü, bol konserve, 50 kristal, 3 anahtar, 6 kahraman parçası</small></div>${h === 'paket' ? '<button class="btn" data-act="yil-al">Aç</button>' : '<em>1 Ocak’ta</em>'}</div>`;
    return ['🎄 Yılbaşı', `<img class="yb-sahne" src="img/sahne-yilbasi.jpg" alt="Karlı kale meydanında yılbaşı kutlaması">${paket}<div class="yb-takvim">${YIL_KUTU.map((k, i) => { const al = D.includes(i), bu = i <= b && !al && h !== 'paket'; return `<${bu ? `button data-act="yil-al" data-arg="${i}"` : 'div'} class="yb-kutu ${al ? 'alindi' : bu ? 'bugun' : ''}"><img src="img/y/yb-${k}.webp" alt=""><b>${GUN_AD[i]}</b><small>${al ? '✓ Alındı' : bu ? 'Aç' : i <= b ? 'Hazır' : ''}</small></${bu ? 'button' : 'div'}>`; }).join('')}</div><p class="desc">${gun ? 'Açılan bütün kutuları aldın, yarın yenisi gelir.' : 'Her gün bir kutu açılır. Kaçırdığın kutu 7 Ocak’a kadar seni bekler.'}</p>`];
  },
};
