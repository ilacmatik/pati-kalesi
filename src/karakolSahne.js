// v186: İleri Karakol'un sayfası, saldırı sayacının altındaki düğmesi ve yola çıkan birliğin yürüyüşü
import * as THREE from 'three';
import { RES } from './data.js?v=192';
import { KR_DKSON, KR_STOK, KR_URUN } from './karakol.js?v=192';
import { buildSoldier } from './army.js?v=192';
const kisa = (v) => (v >= 1e6 ? (v / 1e6).toFixed(1).replace('.0', '').replace('.', ',') + 'M' : v >= 1e4 ? Math.round(v / 1000) + 'B' : Math.floor(v).toLocaleString('tr-TR')), sure = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, V = (x, z) => new THREE.Vector3(x, 0, z), IK = 'img/y/kr-birlik.webp';
export const KarakolSayfa = {
  karakolKart(now) {
    const e = this.eco, K = e.krHal(now), y = e.krYolda(), hak = e.krKalanHak(now), dolu = K.n >= KR_STOK, dk = e.krDk();
    return `<div class="sec krk-ust"><div class="krk-stok">${Array.from({ length: KR_STOK }, (_, i) => `<img class="${i < K.n ? '' : 'bos'}" src="${IK}" alt="">`).join('')}<div><b>${y ? `Birlik yolda ${sure(e.krKalan(now))}` : `${K.n} birlik hazır`}</b><small>Saldırıyı <b>${dk} dakika</b> erteler${dk < KR_DKSON ? ', her 3 seviye 1 dakika uzatır' : ''}</small></div></div>
      <button class="btn buyuk" data-act="krk-gonder" ${!y && K.n && hak ? '' : 'disabled'}>${y ? 'Birlik yolda' : !hak ? 'Yarın yine gönder' : 'İleri birlik gönder'}</button><small>Bugün ${hak} kez daha gönderebilirsin. Birlik dönerken küçük bir ganimet getirir, ertelenen saldırı sonra aynı güçte gelir.</small></div>
      <div class="sec oc-kart"><b>Erzak bağışla</b>${Object.keys(KR_URUN).map((k) => { const n = e.krBedel(k, now), v = e.varTop(k), ok = v >= n; return `<div class="oc-er"><img src="${RES[k].img}" alt=""><div><b>${kisa(n)} ${RES[k].ad.toLowerCase()}</b><small class="${ok ? '' : 'az'}">Elinde ${kisa(v)}</small></div><button class="btn" data-act="krk-bagis" data-arg="${k}" ${ok && !dolu ? '' : 'disabled'} aria-label="${RES[k].ad} bağışla, 1 birlik hazırla">Bağışla <img src="${IK}" alt="">1</button></div>`; }).join('')}<small>${dolu ? 'Karakol dolu: yeni bağış için önce bir birlik gönder.' : 'Birini vermen yeter, hangisi çoksa onu ver. Aynı ürün gün içinde pahalanır, gece yarısı ucuzlar.'}</small></div>`;
  },
  karakolBagis(k) { const g = this.g, r = this.eco.krBagis(k); if (!r.ok) return r.why && g.ui.toast(r.why, '', IK); this.sfx.play('levelup'); g.ui.toast('Bir birlik hazır!', 'Saldırı sayacının altındaki düğmeden gönder', IK); g.hud(true); g.ui.save?.(); },
  karakolYolla() { this.g.karakolGonder(); },
};
export const KarakolOyun = {
  karakolHud() {
    const el = this._krEl ??= document.getElementById('birlik'), e = this.eco; if (!el || !e) return; if (!el.onclick) el.onclick = () => this.karakolBas(); const now = Date.now(), l = e.krLv(), y = l && e.krYolda(), K = l ? e.krHal(now) : null, sakin = this.raid.state === 'calm' && !this.raid.warned, gor = l && (y || (sakin && e.krKalanHak(now) > 0));
    const yz = !gor ? '' : y ? `Birlik yolda ${sure(e.krKalan(now))}` : K.n ? 'İleri birlik gönder' : 'İleri birlik hazırla', h = yz + (K?.n || 0) + y; if (h === this._krH) return; this._krH = h; el.classList.toggle('hidden', !gor); if (!gor) return; el.children[1].textContent = yz; el.children[2].textContent = K.n; el.classList.toggle('yolda', !!y); el.classList.toggle('yok', !y && !K.n);
  },
  karakolBas() { const e = this.eco, b = e.done('karakol')[0]; if (!b) return; if (!e.krYolda() && e.krHal().n > 0) this.karakolGonder(); else this.ui.panel?.('bina', b.id); },
  karakolGonder() {
    const e = this.eco; if (this.raid.state !== 'calm' || this.raid.warned) return this.ui.toast('Düşman kapıda, artık geç', '', IK); const r = e.krGonder(); if (!r.ok) return r.why && this.ui.toast(r.why, '', IK);
    this.sfx.play('duduk'); this.ui.toast('İleri birlik yola çıktı!', `Saldırı ${r.dk} dakika ertelendi`, IK); this.krYuru(false); this._krH = null; this.hud?.(true); this.ui.save?.();
  },
  // dört asker: gidişte karakoldan kuzey yoluna, dönüşte tersine yürür
  krYuru(geri) {
    this.krSil(); const b = this.eco.done('karakol')[0]; if (!b || this.hafif) return; const p = this.slotPos(b), kapi = V(p.x + .1, p.z + 2.5), yol = V(3.2, -31.4), ara = this.dolanYol?.(kapi, yol, -.6, -.6); const Y = [kapi, ...(ara?.length ? ara.map((q) => V(q.x, q.z)) : [V((kapi.x + yol.x) / 2, kapi.z - .4), yol]), V(7.4, -37.6), V(5, -46), V(2.4, -54), V(7.6, -63)]; if (geri) Y.reverse();
    const L = ['mizrakli', 'kilicli', 'okcu', 'kilicli'].map((k, i) => { const c = buildSoldier(k), d = (i >> 1) * 1.1, s = (i % 2 ? .45 : -.45), a = Math.atan2(Y[1].x - Y[0].x, Y[1].z - Y[0].z); c.kr = { i: 1, s, bek: d / 2.6 }; c.yaw = a; c.root.position.set(Y[0].x + Math.cos(a) * s, 0, Y[0].z - Math.sin(a) * s); c.root.rotation.y = a; c.root.visible = !d; this.scene.add(c.root); return c; }); this._krL = { L, Y };
  },
  krSil() { for (const c of this._krL?.L || []) this.sil(c.root); this._krL = null; },
  karakolTick(dt) {
    const e = this.eco; if (!e || !dt) return; const D = e.krYolda() && this.raid.state === 'calm' ? e.krDon() : null;
    if (D) { this.krYuru(true); this.ui.toast('İleri birlik döndü', `+${D.r.konserve} konserve, 1 kahraman parçası`, IK); this._krH = null; this.hud?.(true); this.ui.save?.(); }
    const K = this._krL; if (!K) return; let var_ = 0; for (const c of K.L) { const q = c.kr; if (q.bit) continue; var_ = 1; if ((q.bek -= dt) > 0) continue; c.root.visible = true; const p = c.root.position, h = K.Y[q.i], o = K.Y[q.i - 1], a = Math.atan2(h.x - o.x, h.z - o.z), hx = h.x + Math.cos(a) * q.s, hz = h.z - Math.sin(a) * q.s, dx = hx - p.x, dz = hz - p.z, d = Math.hypot(dx, dz); if (d < .25) { if (++q.i >= K.Y.length) { q.bit = 1; c.root.visible = false; } continue; } const sp = Math.min(2.6, d / dt); p.x += dx / d * sp * dt; p.z += dz / d * sp * dt; let f = Math.atan2(dx, dz) - c.yaw; f = Math.atan2(Math.sin(f), Math.cos(f)); c.yaw += f * Math.min(1, dt * 8); c.root.rotation.y = c.yaw; this.animCat(c, dt, sp / 2); } if (!var_) this.krSil();
  },
};
