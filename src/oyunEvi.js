// v146: Oyun Evi: mini oyunların binası. Yükseltilmez, işçi istemez, kendi boş parselinde durur.
// Ekonomideki bina listesine girmez; tek kaydı w.oyunEvi (kurulduğu an).
import { yanKay } from './dizi.js?v=203';
import * as THREE from 'three';
import { OYUN_YERI } from './data.js?v=203';
import { oyunEviMesh, oyunArsaMesh, groundPatch, BUILD_SIZE } from './buildings3d.js?v=203';
import { sim } from './simge.js?v=203';

const [OX, OZ] = OYUN_YERI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const OyunEvi = {
  oyunEviCiz(canli) {
    const e = this.eco; if (!e) return; const kur = !!e.w.oyunEvi;
    if (this._oe && this._oe.kur === kur) return; if (this._oe) this.sil(this._oe.g);
    const g = new THREE.Group(); g.position.set(OX, 0, OZ); this.scene.add(g); this._oe = { g, kur };
    if (kur) {
      g.add(groundPatch('oyunevi', BUILD_SIZE.oyunevi)); const m = this._oe.m = oyunEviMesh(); g.add(m); this.tabelaEkle(m, 'oyunevi', 'Oyun Evi');
      if (!this._oeCol) { this._oeCol = { x: OX, z: OZ, r: 1.55 }; this.world.colliders.push(this._oeCol); }
      if (canli) { m.scale.set(1, .01, 1); this.grow(m, .05); this.dust(V(OX, .3, OZ), 18, .8); this.rings.spawn(V(OX, 0, OZ), 0xffe27a, 3, .6); }
    } else g.add(oyunArsaMesh());
  },
  oyunEviKur() {
    const e = this.eco; if (e.w.oyunEvi) return this.ui.panel?.('oyunlar'); e.w.oyunEvi = Date.now();
    this.focus(OX, OZ); this.oyunEviCiz(true); this.sfx.play('build'); setTimeout(() => this.sfx.play('win'), 500);
    this.ui.banner('🎪 Oyun Evi kuruldu!', 'Binaya dokun, oyununu seç'); this.ui.save?.();
  },
  oyunEviDokun() { this.sfx.unlock(); if (this.eco.w.oyunEvi) this._oeH = { bas: Date.now() + 30 * 60e3 }; if (this.eco.w.oyunEvi) this.ui.panel?.('oyunlar'); else this.oyunEviSor(); },
  oyunEviSor() {
    this.focus(OX, OZ);
    this.ui.modal({ title: '🎪 Oyun Evi', img: 'img/m3/oyunevi.webp', text: 'Mini oyunların artık kendi binası var! Güney kapısının önündeki boş arsaya kur, sonra binaya dokunup balık tut, yumak patlat ya da aşçı kedi ol. Kurması bedava, yükseltme istemez.', btn: '🎪 Kur', btn2: 'Sonra', onBtn: () => this.oyunEviKur() });
  },
  // binanın üstündeki balon: kurulmadıysa çağırır, ödüllü oyun hazırsa söyler
  oyunEviBalon() {
    if (!this._oe) return; const e = this.eco, now = Date.now(), savas = this.raid?.state === 'raid', kur = !!e.w.oyunEvi, n = kur ? ['balik', 'yumak', 'yemek'].filter((k) => e.miniHazir(k, now)).length : 0;
    // hazır oyun hatırlatması: beş dakikada bir 10 sn görünür; dokununca yarım saat susar
    const h = (this._oeH ??= { bas: now + 8e3 }); if (now > h.bas + 10e3) h.bas = now + 5 * 60e3;
    const html = savas ? '' : !kur ? '<b>🎪 Oyun Evi kur</b>' : n && now >= h.bas ? `<b>🎮 ${n} oyun hazır</b>` : ''; let el = this._oeEl;
    if (!html) { if (el) el.style.display = 'none'; return; }
    if (!el) { el = this._oeEl = document.createElement('div'); this.layer.appendChild(el); el.className = 'bb hazir'; el.onpointerdown = (ev) => { ev.stopPropagation(); this.oyunEviDokun(); }; }
    if (el._h !== html) { el._h = html; el.innerHTML = sim(html); }
    const p = this.project(V(OX, kur ? 3.5 : 1.7, OZ)), g = p.vis && p.x > -40 && p.x < this.W + 40 && p.y > -40 && p.y < this.H + 40;
    el.style.display = g ? '' : 'none'; if (g) el.style.transform = `translate3d(${p.x + yanKay(p.x, p.y, el._en ||= el.offsetWidth, this.W)}px,${p.y}px,0)`;
  },
};
