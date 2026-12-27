// v156: kervan kafilesi. Kervan yola çıkınca ve dönünce haritada görünür: yüklü at arabaları ve develer kuzey yolundan peş peşe geçer.
// Sadece görüntü; kazanç ve süre ekonomi2.js'te. Dönünce solda yuvarlak "Kervan geldi" düğmesi çıkar, bakınca gider.
import * as THREE from 'three';
import { isaret } from './blender3d.js?v=178';
import { disDevam } from './yolag.js?v=178';
import { merge, mesh, vcMat, P, S, C, B, K, Cap } from './models.js?v=178';
import { buildCart } from './buildings3d.js?v=178';
import { KERVAN } from './ekonomi2.js?v=178';

const MAT = vcMat(), grp = (x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); return g; }, $ = (id) => document.getElementById(id);
const ARA = 3.1, HIZ = 2.3, say = (n) => Math.round(n).toLocaleString('tr-TR');
// tek hörgüçlü deve: iki yanında heybe, sırtında kilim ve sandık
function buildDeve(kilim) {
  const g = grp(), T1 = 0xd3a262, T2 = 0xb98548, bas = grp(); g.add(bas);
  const dm = mesh(merge([
    P(Cap(.31, .72), T1, [0, 1.12, 0], [Math.PI / 2, 0, 0]), P(S(.3, 10, 8), T1, [0, 1.46, -.04], [0, 0, 0], [.8, .95, 1.05]), P(S(.15, 8, 6), T2, [0, 1.68, -.04], [0, 0, 0], [.8, .8, 1]),
    P(Cap(.12, .42), T1, [0, 1.24, .7], [.95, 0, 0]), P(Cap(.11, .42), T1, [0, 1.62, .92], [.12, 0, 0]), P(S(.16, 8, 6), T1, [0, 1.94, 1.02], [0, 0, 0], [.85, .85, 1.35]), P(S(.1, 8, 6), 0xe6c08a, [0, 1.89, 1.2], [0, 0, 0], [.95, .75, .9]),
    P(K(.05, .13, 5), T2, [.1, 2.09, .92], [-.3, 0, -.4]), P(K(.05, .13, 5), T2, [-.1, 2.09, .92], [-.3, 0, .4]), P(S(.04, 6, 4), 0x1b1717, [.12, 1.98, 1.12]), P(S(.04, 6, 4), 0x1b1717, [-.12, 1.98, 1.12]),
    P(C(.035, .02, .5, 5), T2, [0, 1.0, -.62], [.45, 0, 0]), P(S(.06, 6, 4), 0x6b4522, [0, .76, -.74]),
    P(B(.74, .05, .62), kilim, [0, 1.42, -.04]), P(B(.05, .5, .62), kilim, [.36, 1.18, -.04]), P(B(.05, .5, .62), kilim, [-.36, 1.18, -.04]), P(B(.06, .06, .62), 0xf2c14e, [.37, .95, -.04]), P(B(.06, .06, .62), 0xf2c14e, [-.37, .95, -.04]),
    P(S(.24, 8, 6), 0xd9c08a, [.5, 1.08, -.04], [0, 0, 0], [.72, 1, .95]), P(S(.24, 8, 6), 0xcbae72, [-.5, 1.08, -.04], [0, 0, 0], [.72, 1, .95]), P(B(.44, .3, .4), 0x8a5a35, [0, 1.86, -.06]), P(B(.46, .05, .42), 0xf2c14e, [0, 1.9, -.06]),
    P(C(.13, .13, .06, 10), 0xc4322c, [0, 1.46, .84], [.35, 0, 0]), P(S(.045, 6, 4), 0xf2c14e, [0, 1.34, .98]),
  ]), MAT); dm.userData.b3c = { x: kilim }; bas.add(isaret(dm, 'deve'));
  const legs = []; for (const [x, z] of [[.17, .38], [-.17, .38], [.17, -.38], [-.17, -.38]]) { const l = grp(x, .92, z); l.add(isaret(mesh(merge([P(C(.075, .05, .5, 7), T1, [0, -.22, 0]), P(S(.065, 6, 4), T2, [0, -.46, 0]), P(C(.05, .045, .42, 7), T1, [0, -.66, 0]), P(S(.09, 6, 4), T2, [0, -.87, .03], [0, 0, 0], [1, .5, 1.3])]), MAT), 'deve_bacak')); g.add(l); legs.push(l); }
  g.userData = { legs, bas }; return g;
}

export const Kafile = {
  kafileKur() {
    if (this._kf) return this._kf; const az = this.hafif, L = (az ? 'ada' : 'adaada').split('').map((t, i) => { const o = t === 'a' ? buildCart() : buildDeve([0xb8322a, 0x2f6aa8][i % 4 === 1 ? 0 : 1]); if (t === 'a') o.userData.load.visible = true; o.scale.setScalar(t === 'a' ? 1.12 : 1.02); o.visible = false; this.scene.add(o); return { t, o }; });
    return (this._kf = { L, yon: 0, s: 0 });
  },
  kafileYol() { // kapının içinden başlar, düşmanın da geldiği kuzey yolunu izler
    const g = this.gate('n'), P = [...this.paths.n].reverse().map((p) => [p.x, p.z]); return [[g.cx, g.cz + 4.5], [g.cx, g.cz], ...P, ...disDevam('n', 26).slice(1)];
  },
  kafileBasla(yon, bak) {
    if (!this.paths?.n || document.hidden) return; const F = this.kafileKur(), Y = this.kafileYol(); let u = 0; F.yol = Y.map((p, i) => { if (i) u += Math.hypot(p[0] - Y[i - 1][0], p[1] - Y[i - 1][1]); return [p[0], p[1], u]; }); F.boy = u; F.yon = yon; F.s = 0;
    this.sfx?.play?.('cart'); this.kafileIzle(bak);
  },
  // kamera kafileyi takip eder; oyuncu ekrana dokununca ya da sayfa açınca bırakır, bitince eski yerine döner
  kafileIzle(zorla) {
    const F = this._kf; if (!F?.yon) return; const mesgul = document.body.classList.contains('panel-acik') || !$('modal').classList.contains('hidden') || this.raid?.state === 'raid' || this.raid?.warned || this.placing || this.alan || this.mini || this.avm?.acik || this.paused || this.joy || this.pan;
    if (mesgul && !zorla) return; F.izle = { t: 0, x: this.camTarget.x, z: this.camTarget.z, serbest: this.camFree, z0: this.zoom, elle: !!zorla };
  },
  updateKafile(dt) {
    const w = this.eco?.w; if (!w || !dt) return; const K = w.kervan;
    // yeni gönderilen kervanı fark et (elle ya da otomatik); oyun yüklenince yoldaki kervan için çıkış oynamaz
    const no = K ? K.id + K.yuk0 : null; if (this._kfNo === undefined) this._kfNo = no; if (no !== this._kfNo) { this._kfNo = no; if (K && !this._kf?.yon) this.kafileBasla(1, false); }
    const F = this._kf; if (!F?.yon) return; F.s += dt * HIZ; let var_ = false;
    F.L.forEach(({ t, o }, i) => {
      const d = F.s - i * ARA, u = F.yon > 0 ? d : F.boy - d; if (d < F.boy) var_ = true; if (!(o.visible = d > 0 && d < F.boy)) return;
      let j = o._j || 0; const Y = F.yol; if (Y[j]?.[2] > u || Y[j] === undefined) j = 0; while (j < Y.length - 2 && Y[j + 1][2] < u) j++; o._j = j; const a = Y[j], b = Y[j + 1], q = (u - a[2]) / Math.max(.001, b[2] - a[2]);
      o.position.set(a[0] + (b[0] - a[0]) * q, 0, a[1] + (b[1] - a[1]) * q); const yaw = Math.atan2(b[0] - a[0], b[1] - a[1]) + (F.yon > 0 ? 0 : Math.PI), fark = Math.atan2(Math.sin(yaw - (o._yaw ?? yaw)), Math.cos(yaw - (o._yaw ?? yaw))); o._yaw = (o._yaw ?? yaw) + fark * Math.min(1, dt * 5); o.rotation.y = o._yaw;
      const U = o.userData, p = this.time * (t === 'a' ? 8.5 : 5.5) + i; U.legs.forEach((l, k) => { l.rotation.x = Math.sin(p + (t === 'a' ? (k % 2) * Math.PI : (k === 1 || k === 2 ? Math.PI : 0))) * (t === 'a' ? .48 : .36); });
      if (t === 'a') { U.wheels.forEach((c) => { c.rotation.x += dt * 5; }); U.horse.position.y = Math.abs(Math.sin(p)) * .04; } else { U.bas.position.y = Math.abs(Math.sin(p)) * .05; U.bas.rotation.z = Math.sin(p) * .025; }
      if (Math.random() < dt * 1.6) this.dust?.(new THREE.Vector3(o.position.x, .1, o.position.z), 1, .35);
    });
    this.kafileKamera(dt); if (!var_) { F.yon = 0; F.L.forEach(({ o }) => { o.visible = false; o._yaw = undefined; o._j = 0; }); }
  },
  kafileKamera(dt) {
    const F = this._kf, I = F?.izle; if (!I) return; I.t += dt; const birak = this.joy || this.pan || this.pinch || this.placing || this.raid?.state === 'raid' || (I.t > .5 && document.body.classList.contains('panel-acik')) || Math.hypot(this.input?.x || 0, this.input?.y || 0) > .1; if (birak) { F.izle = null; return; }
    // çıkışta kapıdan ayrılana, dönüşte kapıya varana dek bakar
    const orta = Math.min(F.s, (F.L.length - 1) * ARA) / 2, bas = F.yon > 0 ? F.s - orta : F.boy - F.s + orta, son = F.yon > 0 ? F.s > Math.min(F.boy * .75, 22) : F.s > F.boy + 5; if (son) { F.izle = null; if (I.serbest) this.focus(I.x, I.z); else this.camFree = false; return; }
    const Y = F.yol, u = Math.max(0, Math.min(F.boy, bas)); let j = 0; while (j < Y.length - 2 && Y[j + 1][2] < u) j++; const a = Y[j], b = Y[j + 1], q = Math.max(0, Math.min(1, (u - a[2]) / Math.max(.001, b[2] - a[2]))), k = 1 - Math.exp(-2.6 * dt), C = this.camTarget, zz = Math.max(-70, a[1] + (b[1] - a[1]) * q);
    this.camFree = true; C.x += (a[0] + (b[0] - a[0]) * q - C.x) * k; C.z += (zz - C.z) * k;
  },
  // dönüş: kafile gelir, sonuç düğmede bekler. Birkaç sefer üst üste dönerse toplanır
  kervanGeldi(e) { const w = this.eco.w, D = (w.kvGeldi ??= { n: 0, kaz: 0, haydut: 0 }); D.n++; D.kaz += e.kaz; D.haydut += e.haydut ? 1 : 0; if (this.time > 3) this.kafileBasla(-1, false); this.kervanDugme(); },
  kervanDugme() {
    const b = $('btn-kervan'), D = this.eco?.w.kvGeldi, K0 = this.eco?.w.kervan, gecis = !!this._kf?.yon; if (!b) return; const yolda = !D && (!!K0 || gecis); b.classList.toggle('hidden', !D && !yolda); b.classList.toggle('yolda', yolda); if (!D && !yolda) return; $('kervan-n').classList.toggle('hidden', !(D?.n >= 2)); if (D) $('kervan-n').textContent = D.n;
    const kal = K0 ? Math.max(0, Math.ceil((K0.until - Date.now()) / 60e3)) : 0, y = D ? 'Kervan geldi' : gecis && this._kf.yon > 0 ? 'Yola çıktı' : K0 ? (kal >= 60 ? `${Math.floor(kal / 60)} sa ${kal % 60} dk` : `${kal} dk`) : 'Kervan'; if (b.lastElementChild.textContent !== y) { b.lastElementChild.textContent = y; b.setAttribute('aria-label', yolda ? `Kervan yolda, ${y}` : y); }
    if (yolda) { b.onclick = () => { this.sfx.play('pop'); if (this._kf?.yon) this.kafileIzle(true); else this.ui.panel?.('kervan'); }; return; }
    b.onclick = () => { const Q = this.eco.w.kvGeldi; if (!Q) return; delete this.eco.w.kvGeldi; this.kervanDugme(); this.sfx.play('coin'); this.ui.save?.(); const K = this.eco.w.kervan, T = K && KERVAN.find((x) => x.id === K.id);
      this.ui.modal({ title: Q.haydut === Q.n ? '🐫 Kervana haydut saldırdı' : '🐫 Kervan geldi!', img: 'img/i-kervan.png', text: `${Q.n > 1 ? `${Q.n} sefer döndü. ` : ''}Kazanç: +${say(Q.kaz)} konserve.${this.eco.w.emanet?.konserve >= 1 ? ` Kasaya sığmayan ${say(this.eco.w.emanet.konserve)} konserve ${this.eco.yedekAmbar ? 'Kraliyet Ambarı\'nda' : 'kervansarayda'}, harcadıkça gelir.` : ''}${Q.haydut ? ` ${Q.n > 1 ? `${Q.haydut} seferde` : 'Yolda'} haydutlar malın bir kısmını aldı, daha çok muhafız ver.` : ''}${T ? ` Yeni kervan ${T.ad} yolunda.` : ''}`, btn: 'Harika!', btn2: K ? '' : 'Yeni kervan gönder', onBtn2: () => this.ui.panel?.('kervan') }); };
  },
};
