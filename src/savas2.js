// Pati Kalesi — savaş ve ana ekran yenilikleri (Game'e karışır): kahraman aktif yetenekleri, kuşatma makineleri,
// savunma planı, "Bunu biliyor muydun?" ipuçları, kralın günlüğü kayıtları, mini oyunlar.
import { sim } from './simge.js?v=153';
import * as THREE from 'three';
import { merge, P, S, C, B as BX, mesh, vcMat } from './models.js?v=153';
import { HEROES, RES, ENEMY } from './data.js?v=153';
import { fmtTime } from './economy.js?v=153';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const MAT = vcMat();
const $ = (id) => document.getElementById(id);

// yetenekler: kahramanın rolüne göre
export const YETENEK = {
  kukreme: { ad: 'Kükreme', ikon: '🦁', cd: 45, yazi: 'Kralın çevresindeki düşmanlar 3 sn donar' },
  okyagmuru: { ad: 'Ok yağmuru', ikon: '🏹', cd: 40, yazi: 'Kralın çevresine ok yağar' },
  bomba: { ad: 'Yumak bombası', ikon: '💣', cd: 55, yazi: 'Patrona ya da en kalabalık gruba büyük hasar' },
  sifa: { ad: 'Şifa', ikon: '💚', cd: 60, yazi: 'Kral iyileşir, kapı onarılır' },
};
const rolYetenek = (id) => { const H = HEROES[id]; if (!H?.units) return 'sifa'; if (H.units.includes('topcu')) return 'bomba'; if (H.units.includes('okcu') || H.units.includes('avci')) return 'okyagmuru'; return 'kukreme'; };

export const IPUCU = [
  ['🍯', 'Arıcı bal yapar; bal ve sütten Süthane\'de Ballı Lokum çıkar, çok pahalı satılır.', 'bina:arici'],
  ['🍽', 'Kral Sofrası ikram edince kahramanlar 1 saat %20 güçlenir. Kahramanlar sayfasında.', 'yer:karakter'],
  ['⛵', 'Tüccar gemisi limana gelince sağda simgesi çıkar; nadir mallar satar.', ''],
  ['🗺', '4 harita parçası topla: haritada kırmızı X çıkar, kral üstünde durup kazar.', 'yer:harita'],
  ['🏅', 'Başarımlardan rozet ve ödül alabilirsin: Menü › Başarımlar.', 'yer:basarim'],
  ['🎒', 'Hamal Kedi sen yokken dolan binaları boşaltır.', 'yer:hamal'],
  ['⭐', 'Bir ürünü çok üretince ustalaşırsın: o ürün daha hızlı ve kaliteli çıkar.', 'yer:ustalik'],
  ['🐫', 'Fazla ürünü kervanla şehirlere gönder; yanına asker verirsen haydutlar saldıramaz.', 'yer:kervan'],
  ['💰', 'Kasaya sığmayan konserve Kraliyet Hazinesi\'ne akar ve kalıcı güç verir.', 'yer:hazine'],
  ['⚖️', 'Vergiyi yükseltirsen satıştan çok kazanırsın ama kediler huysuzlanır.', 'yer:butce'],
  ['🛡', 'Saldırı uyarısı gelince Savunma planı ile askerleri tek kapıya yığabilirsin: doğru kapıysa +%20 güç!', 'yer:plan'],
  ['⚡', 'Saldırıda sağ alttaki kahraman yeteneklerine bas: donma, ok yağmuru, bomba, şifa.', ''],
  ['🎣', 'Menü › Mini oyunlar: balık tut ya da yumak eşleştir, ödül kazan.', 'yer:oyunlar'],
  ['📖', 'Kralın günlüğünde krallığında olan her önemli olay yazıyor.', 'yer:kgunluk'],
  ['🐱', 'Kedi evlerinde yavrular doğar, 12 saatte işçi ya da asker olur.', 'yer:koy'],
  ['🌙', 'Gece baskınları zor ama ödülü %50 fazla.', ''],
  ['🏰', 'Kaleyi yükseltmek için bütün binaların belli bir seviyeye gelmesi gerekir.', 'yer:kale'],
  ['🔒', 'Patronu yakalarsan zindana atılır; fidye isteyebilir ya da askere alabilirsin.', ''],
  ['🎪', 'Her ayın ilk 3 günü festival: pazar kârlı, her gün bedava sandık.', ''],
  ['📦', 'Depo kaleden geri kalırsa ürünler dolar, üretim durur. Depoyu yükselt!', 'bina:depo'],
];

export const Savas2 = {
  initSavas2() { this._ipT = 240; this._ipI = Math.floor(Math.random() * IPUCU.length); this.yetCd = {}; this.planBonus = 1; },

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
    this.yetCd[i] = now + D.cd; const K = this.king.pos, c = Math.max(1, this.eco.w.castle), guc = (1 + (this.eco.hero?.(Y.id) || 0));
    const yakin = (r) => this.mice.filter((m) => !m.dead && Math.hypot(m.pos.x - K.x, m.pos.z - K.z) < r);
    if (Y.y === 'kukreme') { for (const m of yakin(7)) m.stunT = 3; this.shake = .3; this.parts.emit(V(K.x, .5, K.z), { count: 30, color: 0xffd84a, speed: 9, life: .5, size: .2, gravity: 0, up: .2 }); }
    if (Y.y === 'okyagmuru') { for (const m of yakin(6.5)) this.hurt(m, Math.round(40 * c * guc), K, false, .2); for (let j = 0; j < 14; j++) this.parts.emit(V(K.x + (Math.random() - .5) * 10, 4, K.z + (Math.random() - .5) * 10), { count: 2, color: 0x8a5a35, speed: 2, life: .5, size: .12, gravity: 30, up: 0 }); }
    if (Y.y === 'bomba') {
      const hedef = this.bossM && !this.bossM.dead ? this.bossM : this.mice.filter((m) => !m.dead).sort((a, b) => this.mice.filter((o) => Math.hypot(o.pos.x - b.pos.x, o.pos.z - b.pos.z) < 3).length - this.mice.filter((o) => Math.hypot(o.pos.x - a.pos.x, o.pos.z - a.pos.z) < 3).length)[0];
      if (hedef) { const p = hedef.pos.clone(); for (const m of this.mice) if (!m.dead && Math.hypot(m.pos.x - p.x, m.pos.z - p.z) < 3) this.hurt(m, Math.round((m === hedef ? 160 : 70) * c * guc), p, true, 1, m === hedef); this.shake = .5; this.sparks?.emit(V(p.x, .6, p.z), { count: 40, color: 0xff8a3a, speed: 8, life: .6, size: .25, gravity: 6, up: 1 }); }
    }
    if (Y.y === 'sifa') { const Kg = this.king; if (Kg.hpMax) { Kg.hp = Kg.hpMax; Kg.down = 0; } this.hp = Math.min(this.hpMax, this.hp + this.hpMax * .15); this.parts.emit(V(K.x, 1, K.z), { count: 24, color: 0x6fe06f, speed: 3, life: .8, size: .2, gravity: -2, up: 1 }); }
    this.sfx.play('levelup'); this.ui.banner?.(`${D.ikon} ${D.ad}!`, Y.ad, Y.img, true); this.yetenekCiz(true);
  },
  yetenekCiz(zorla) {
    const el = $('yetenek'); if (!el) return; const on = this.raid?.state === 'raid' && !this.over;
    el.classList.toggle('hidden', !on); if (!on) return;
    if (!this.eco.w.yetAnlat && !this._yetAnlatT) { this._yetAnlatT = 1; setTimeout(() => { this.eco.w.yetAnlat = 1; const L = this.yetenekler(); this.ui.modal({ title: '⚡ Kahraman yetenekleri', img: L[0].img, text: 'Sağdaki yuvarlak düğmeler savaşa seçtiğin kahramanların özel güçleri. Sadece saldırı sırasında çıkar. Altın halka dolunca bas: ' + L.map((Y) => `${YETENEK[Y.y].ikon} ${YETENEK[Y.y].ad}: ${YETENEK[Y.y].yazi.toLowerCase()}`).join(' · ') + '. Kullanınca halka boşalır, dolunca yine basabilirsin. Kral düşmanların ortasındayken basmak en etkilisi. Hangi kahramanların geleceğini alttaki Kahraman düğmesinden, Kahraman takımı bölümünde seçersin.', btn: 'Anladım' }); }, 1200); }
    const L = this.yetenekler(), now = this.time;
    const html = L.map((Y, i) => { const kal = Math.max(0, (this.yetCd[i] || 0) - now), D = YETENEK[Y.y]; return `<button class="yet ${kal ? 'bekle' : 'hazir'}" data-i="${i}" style="--k:${kal ? (1 - kal / D.cd) * 360 : 360}deg" aria-label="${D.ad}"><img src="${Y.img}" alt=""><i>${D.ikon}</i>${kal ? `<b>${Math.ceil(kal)}</b>` : ''}<em class="yet-ad">${kal ? D.ad : 'BAS!'}</em></button>`; }).join('');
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
  // ---------- ipuçları: ara sıra, sakin zamanda ----------
  ipucuTick(dt) {
    this._ipT -= dt; if (this._ipT > 0) return; this._ipT = 420 + Math.random() * 240;
    if (this.raid?.state === 'raid' || this.raid?.warned || document.body.classList.contains('panel-acik') || !$('modal').classList.contains('hidden')) { this._ipT = 60; return; }
    const [ikon, yazi, hedef] = IPUCU[this._ipI++ % IPUCU.length];
    this.ui.toast(`${ikon} Bunu biliyor muydun?`, yazi, 'img/i-gunluk.png', hedef ? () => { const [t, a] = hedef.split(':'); if (t === 'bina') { const b = this.eco.done(a)[0]; b ? this.ui.panel?.('bina', b.id) : this.ui.panel?.('insa', a); } else this.ui.panel?.(a); } : undefined);
  },
  // ---------- kuşatma makinesi görünümü ----------
  kusatmaGiydir(m) {
    if (!m.st.siege) return;
    const p = m.kind === 'koc'
      ? [P(BX(.9, .5, 1.8), 0x7a4e2a, [0, .55, 0]), P(C(.18, .2, 2.4, 8), 0x5a3a1e, [0, .7, .6], [Math.PI / 2, 0, 0]), P(S(.24, 8, 6), 0x8e909a, [0, .7, 1.8]), P(C(.28, .28, .12, 10), 0x3a2a1a, [-.5, .3, -.5], [0, 0, Math.PI / 2]), P(C(.28, .28, .12, 10), 0x3a2a1a, [.5, .3, -.5], [0, 0, Math.PI / 2]), P(C(.28, .28, .12, 10), 0x3a2a1a, [-.5, .3, .5], [0, 0, Math.PI / 2]), P(C(.28, .28, .12, 10), 0x3a2a1a, [.5, .3, .5], [0, 0, Math.PI / 2]), P(BX(1.0, .08, 1.9), 0x9a6a3a, [0, .95, 0])]
      : [P(BX(.9, .3, 1.4), 0x7a4e2a, [0, .4, 0]), P(BX(.1, 1.1, .1), 0x5a3a1e, [-.35, .95, 0]), P(BX(.1, 1.1, .1), 0x5a3a1e, [.35, .95, 0]), P(BX(.1, .1, 1.8), 0x6e4325, [0, 1.5, .2], [-.6, 0, 0]), P(S(.22, 8, 6), 0x8a867e, [0, 1.9, -.5]), P(C(.25, .25, .1, 10), 0x3a2a1a, [-.5, .25, -.4], [0, 0, Math.PI / 2]), P(C(.25, .25, .1, 10), 0x3a2a1a, [.5, .25, -.4], [0, 0, Math.PI / 2])];
    const ek = mesh(merge(p), MAT); ek.castShadow = true; ek.position.z = .6; ek.scale.setScalar(1 / (m.s0 || 1)); m.root.add(ek);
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
  savas2Tick(dt) { this.ipucuTick(dt); this.yetenekCiz(false); this._sagT = (this._sagT || 0) - dt; if (this._sagT <= 0) { this._sagT = 1; this.sagSutun(); }
    // tamamlanan görev 20 sn alınmazsa kendiliğinden alınır
    const q = this.eco?.quest; if (q?.done) { this._gorevT = (this._gorevT || 0) + dt; if (this._gorevT > 20) { this._gorevT = 0; const r = this.eco.claimQuest(); if (r) { this.ui.toast('✅ Görev tamamlandı', `${r.ad || r.t || 'Görev'} · ödül depoya eklendi`, 'img/i-gunluk.png'); this.hud(true); } } } else this._gorevT = 0;
  },
};
