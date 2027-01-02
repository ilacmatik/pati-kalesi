// Pati Kalesi — savaş ve ana ekran yenilikleri (Game'e karışır): kahraman aktif yetenekleri, kuşatma makineleri,
// savunma planı, "Bunu biliyor muydun?" ipuçları, kralın günlüğü kayıtları, mini oyunlar.
import { sim } from './simge.js?v=198';
import * as THREE from 'three';
import { isaret } from './blender3d.js?v=198';
import { merge, P, S, C, B as BX, mesh, vcMat } from './models.js?v=198';
import { HEROES, RES, ENEMY } from './data.js?v=198';
import { fmtTime } from './economy.js?v=198';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const MAT = vcMat();
const $ = (id) => document.getElementById(id);

// yetenekler: kahramanın rolüne göre
export const YETENEK = {
  kukreme: { ad: 'Kükreme', ikon: '🦁', cd: 45, yazi: 'En kalabalık düşman grubu 3 sn donar' },
  okyagmuru: { ad: 'Ok yağmuru', kisa: 'Oklar', ikon: '🏹', cd: 40, yazi: 'En kalabalık düşman grubuna ok yağar' },
  bomba: { ad: 'Yumak bombası', kisa: 'Bomba', ikon: '💣', cd: 55, yazi: 'Patrona ya da en kalabalık gruba büyük hasar' },
  sifa: { ad: 'Şifa', ikon: '💚', cd: 60, yazi: 'Kral ve askerler iyileşir, kapı onarılır' },
};
const rolYetenek = (id) => { const H = HEROES[id]; if (!H?.units) return 'sifa'; if (H.units.includes('topcu')) return 'bomba'; if (H.units.includes('okcu') || H.units.includes('avci')) return 'okyagmuru'; return 'kukreme'; };


export const Savas2 = {
  initSavas2() { this.yetCd = {}; this.planBonus = 1; },

  // ---------- kahraman yetenekleri ----------
  yetenekler() {
    const sav = (this.eco?.team?.sav || []).filter((id) => HEROES[id]).slice(0, 3);
    const L = sav.map((id) => ({ id, y: rolYetenek(id), ad: HEROES[id].ad, img: HEROES[id].img }));
    if (!L.length) L.push({ id: 'kral', y: 'kukreme', ad: 'Kral Tekir', img: 'img/h-kral.jpg' });
    return L;
  },
  yetenekKullan(i) {
    const Y = this.yetenekler()[i]; if (!Y || this.raid?.state !== 'raid') return;
    const D = YETENEK[Y.y], now = this.time; if ((this.yetCd[i] || 0) > now) return;
    if (Y.y !== 'sifa' && !this.yetMerkez(5)) { this.ui.toast(`${D.ikon} Düşman henüz yok`, 'Düşman görününce bas, güç boşa gitmesin', Y.img); return; }
    this.yetCd[i] = now + D.cd; const c = Math.max(1, this.eco.w.castle), guc = 1 + (HEROES[Y.id] ? this.eco.hero?.(Y.id) || 0 : 0);
    if (Y.y === 'kukreme') this.yetKukreme(Y, D); else if (Y.y === 'okyagmuru') this.yetOk(Y, D, 40 * c * guc); else if (Y.y === 'bomba') this.yetBomba(Y, D, Math.round(160 * c * guc), Math.round(70 * c * guc)); else this.yetSifa(Y, D);
    this.yetenekCiz(true);
  },
  yetenekCiz(zorla) {
    const el = $('yetenek'); if (!el) return; const on = this.raid?.state === 'raid' && !this.over;
    el.classList.toggle('hidden', !on); if (!on) return;
    if (!this.eco.w.yetAnlat && !this._yetAnlatT) { this._yetAnlatT = 1; setTimeout(() => { this.eco.w.yetAnlat = 1; const L = this.yetenekler(); this.ui.modal({ title: '⚡ Kahraman yetenekleri', img: L[0].img, text: 'Sağdaki yuvarlak düğmeler savaşa seçtiğin kahramanların özel güçleri. Sadece saldırı sırasında çıkar. Altın halka dolunca bas: ' + L.map((Y) => `${YETENEK[Y.y].ikon} ${YETENEK[Y.y].ad}: ${YETENEK[Y.y].yazi.toLowerCase()}`).join(' · ') + '. Kullanınca halka boşalır, dolunca yine basabilirsin. Güç, en kalabalık düşman grubuna kendiliğinden gider. Hangi kahramanların geleceğini alttaki Kahraman düğmesinden, Kahraman takımı bölümünde seçersin.', btn: 'Anladım' }); }, 1200); }
    const L = this.yetenekler(), now = this.time;
    const html = L.map((Y, i) => { const kal = Math.max(0, (this.yetCd[i] || 0) - now), D = YETENEK[Y.y]; return `<button class="yet ${kal ? 'bekle' : 'hazir'}" data-i="${i}" style="--k:${kal ? (1 - kal / D.cd) * 360 : 360}deg" aria-label="${D.ad}"><img src="${Y.img}" alt=""><i>${D.ikon}</i>${kal ? `<b>${Math.ceil(kal)}</b>` : ''}<em class="yet-ad">${D.kisa || D.ad}</em></button>`; }).join('');
    if (zorla || el._h !== html) { el._h = html; el.innerHTML = sim(html); }
  },
  // ---------- savunma planı: askerleri tek kapıya yığ ----------
  planUygula(per) {
    const p = this.eco.w.plan; this.planBonus = 1; if (!p || p === 'oto' || !per) return per;
    const top = Object.values(per).reduce((a, b) => a + b, 0), cok = Object.entries(per).sort((a, b) => b[1] - a[1])[0]?.[0];
    if (p === cok && per[p] >= top * .5) { const gb = this.eco.gozcuBonus?.() || 0; this.planBonus = 1.2 + gb; setTimeout(() => this.ui.toast('🛡 Doğru kapı!', `Askerler hazırlıklı: +%${Math.round((.2 + gb) * 100)} güç`, 'img/i-ordu.png'), 1500); }
    else setTimeout(() => this.ui.toast('⚠ Düşman başka kapıdan da geliyor!', 'Askerler koşacak; planı Ordu sayfasından değiştir', 'img/i-ordu.png'), 1500);
    return { [p]: 1 };
  },
  // ---------- kuşatma makinesi görünümü ----------
  kusatmaGiydir(m) {
    if (!m.st.siege) return;
    const p = m.kind === 'koc'
      ? [P(BX(.9, .5, 1.8), 0x7a4e2a, [0, .55, 0]), P(C(.18, .2, 2.4, 8), 0x5a3a1e, [0, .7, .6], [Math.PI / 2, 0, 0]), P(S(.24, 8, 6), 0x8e909a, [0, .7, 1.8]), P(C(.28, .28, .12, 10), 0x3a2a1a, [-.5, .3, -.5], [0, 0, Math.PI / 2]), P(C(.28, .28, .12, 10), 0x3a2a1a, [.5, .3, -.5], [0, 0, Math.PI / 2]), P(C(.28, .28, .12, 10), 0x3a2a1a, [-.5, .3, .5], [0, 0, Math.PI / 2]), P(C(.28, .28, .12, 10), 0x3a2a1a, [.5, .3, .5], [0, 0, Math.PI / 2]), P(BX(1.0, .08, 1.9), 0x9a6a3a, [0, .95, 0])]
      : [P(BX(.9, .3, 1.4), 0x7a4e2a, [0, .4, 0]), P(BX(.1, 1.1, .1), 0x5a3a1e, [-.35, .95, 0]), P(BX(.1, 1.1, .1), 0x5a3a1e, [.35, .95, 0]), P(BX(.1, .1, 1.8), 0x6e4325, [0, 1.5, .2], [-.6, 0, 0]), P(S(.22, 8, 6), 0x8a867e, [0, 1.9, -.5]), P(C(.25, .25, .1, 10), 0x3a2a1a, [-.5, .25, -.4], [0, 0, Math.PI / 2]), P(C(.25, .25, .1, 10), 0x3a2a1a, [.5, .25, -.4], [0, 0, Math.PI / 2])];
    const ek = isaret(mesh(merge(p), MAT), 'bos'); ek.castShadow = true; ek.position.z = .6; ek.scale.setScalar(1 / (m.s0 || 1)); m.root.add(ek);
  },
  // sağ sütun: en çok 4 bildirim simgesi, fazlası "+N" düğmesinde
  sagSutun() {
    const D = $('btn-daha'); if (!D) return; const col = D.parentElement;
    const L = [...col.querySelectorAll('.round-btn.gunluk')].filter((b) => b !== D && !b.classList.contains('hidden'));
    L.forEach((b) => b.classList.remove('tasan')); const acik = getComputedStyle; const gor = L.filter((b) => acik(b).display !== 'none');
    const fazla = this._sagAcik ? 0 : Math.max(0, gor.length - 4);
    gor.slice(4).forEach((b) => fazla && b.classList.add('tasan'));
    D.classList.toggle('hidden', !fazla && !this._sagAcik); $('daha-n').textContent = this._sagAcik ? '−' : '+' + fazla;
  },
  savas2Tick(dt) { this.yetGorTick(dt); this.kralTick(dt); this.balonAnlatTick(dt); this.ipucuTick(dt); this.yetenekCiz(false); this._sagT = (this._sagT || 0) - dt; if (this._sagT <= 0) { this._sagT = 1; this.sagSutun(); }
    // tamamlanan görev 20 sn alınmazsa kendiliğinden alınır
    const q = this.eco?.quest; if (q?.done) { this._gorevT = (this._gorevT || 0) + dt; if (this._gorevT > 20) { this._gorevT = 0; const r = this.eco.claimQuest(); if (r) { this.ui.toast('✅ Görev tamamlandı', `${r.ad || r.t || 'Görev'} · ödül depoya eklendi`, 'img/i-gunluk.png'); this.hud(true); } } } else this._gorevT = 0;
  },
};
