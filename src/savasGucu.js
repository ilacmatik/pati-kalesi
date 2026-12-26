// v146: Savaş gücü: bizim gücümüz ile gelen dalganın gücü aynı ölçekte hesaplanır.
// Dalganın canı bu kıyasa göre ayarlanır; uyarı süresinde iki taraf yan yana gösterilir.
import { UNITS, ENEMY, RES } from './data.js?v=169';
import { TUR } from './saldiriTur.js?v=169';
import { sim } from './simge.js?v=169';

const puan = (hp, dmg) => (hp * .25 + dmg * 3) / 10;
const EN_COK = 28;       // army.js MAX_RIGS: figür başına düşen asker canı toplar, vuruşu karekökle artar
export const OLCEK = 1;  // düşman puanının bizim puana çevrilme katsayısı (deneme savaşlarıyla ayarlandı)

const GUCLU = [.75, 1.15]; // güçlü akın (6. kaleden sonra): şiddeti değişir, hazırlanmazsan yaklaşık yarısında kapı kırılır

export const GucEco = {
  // asker + kule + kral + komutan + kapı
  bizGuc(kapiCan = 0, kmt = null) {
    const top = this.armyCount(), rep = Math.max(1, top / EN_COK); let a = 0;
    for (const [k, n] of Object.entries(this.army)) if (n > 0 && UNITS[k]) { const s = this.unitStats(k); a += n * puan(s.hp, s.dmg / Math.sqrt(rep) * (k === 'topcu' ? 1.6 : 1)); }
    const kule = this.done('kule').length * 9 * (1 + this.tech('kule') + this.kingGear('muhur'));
    const kral = puan(120 + (this.w.lvl || 1) * 8, 40 * (1 + this.tech('kral') + this.kingGear('kilic')));
    const kom = kmt ? puan(kmt.hp, kmt.dmg * 2) : 0;
    return { asker: Math.round(a), kule: Math.round(kule), kral: Math.round(kral + kom), kapi: Math.round(kapiCan * .04), top: Math.max(1, Math.round(a + kule + kral + kom + kapiCan * .04)) };
  },
  // düşman canı çarpanı (zorluk hariç): saldırı sayısı ve kale seviyesi
  dalgaCarpan(n) { return (1 + Math.min(n || 0, 20) * .04) * (1 + .12 * Math.max(0, this.w.castle - 3)); },
  // v156: düşmanın vuruşu da kaleyle büyür. Eskiden sabitti: kapı ve asker canı arttıkça yenilmek imkânsızlaşıyordu
  dalgaVurus(guclu) { const c = this.w.castle; return (1 + .045 * Math.max(0, c - 5)) * (guclu && c >= 6 ? 1.15 : 1); },
  dalgaGuc(list, n, zor, vur = this.dalgaVurus(false)) {
    const c = this.dalgaCarpan(n) * zor;
    return list.reduce((t, q) => { const E = ENEMY[q.kind]; return t + puan((q.boss ? 1000 : E.hp) * c, (E.dmg || 0) * vur); }, 0) * OLCEK;
  },
  // güçlü akın: her beş saldırıda bir; son saldırıda kapı kırıldıysa gelmez
  gucluMu(n) { return n >= 6 && n % 5 === 2 && this.w.castle >= 2 && !this.w.raid.kirildi; },
  // oyuncunun gücüne göre can çarpanı. 48 deneme savaşında düşman/biz oranı: .5 rahat, .8 dengeli, 1.1 ucu ucuna, 1.5 kapı kırılır.
  // Öğrenilen zorluk bu aralığın neresinde olacağımızı söyler; bir seferde en çok %60 sertleşir.
  dalgaZor(list, n, biz, guclu) {
    const V = this.orduVurus(guclu), buyuk = this.w.castle >= 6, z = this.zor, r0 = Math.max(.01, this.dalgaGuc(list, n, z, V) / Math.max(1, biz)), [alt, ust] = this.w.raid.kirildi ? [.4, .7] : n < 8 ? [.3, .8] : [.6, .85];
    let r = Math.min(Math.max(alt, Math.min(ust, r0)), r0 * 1.6); if (guclu) r = buyuk ? GUCLU[0] + Math.random() * (GUCLU[1] - GUCLU[0]) : Math.max(.98, Math.min(1.18, r * 1.3));
    // v169: zorluk tavanı 6 idi: 20. kalede düşman gücümüzün en çok %28'i, 30. kalede %13'ü oluyordu. Rahat kazanan kalede akın gücümüzün %80'ine doğru tırmanır
    if (buyuk && !guclu) r += this.sert * Math.max(0, (this.w.raid.kirildi ? .55 : .8) - r);
    // ordusunu boşaltana kolay akın gelmez: son zamanlardaki en yüksek gücün %60'ı temel alınır
    if (buyuk) r *= Math.max(1, Math.min(4, (this.w.raid.tepe || 0) * .6 / Math.max(1, biz)));
    // güç = can payı × çarpan + vuruş payı; çarpan yalnız can payını değiştirir
    const sabit = this.dalgaGuc(list, n, 0, V) / Math.max(1, biz); return Math.round(Math.max(z * .3, .3, z * (r - sabit) / Math.max(.001, r0 - sabit)) * 1000) / 1000;
  },
};

export const ETIKET = (oran) => oran >= 1.6 ? ['kolay', 'Rahat savaş'] : oran >= 1.17 ? ['denge', 'Dengeli savaş'] : oran >= .92 ? ['zor', 'Zorlu savaş'] : ['tehlike', 'Tehlikeli!'];
const s = (n) => Math.round(n).toLocaleString('tr-TR');

export const GucOyun = {
  gucBiz() { const id = this.komutanId?.(); return this.eco.bizGuc(this.gateHpMax(), id ? this.komutanGucu(id) : null); },
  // dalga listesi hazırken çağrılır: çarpanı ve karşılaştırmayı plana yazar
  gucEkle(P, n) {
    const e = this.eco, B = this.gucBiz(); P.guclu = e.gucluMu(n) && !(P.tur && e.w.castle < 6); P.vur = e.orduVurus(P.guclu); P.vurK = e.kapiVurus(P.guclu, this.gateHpMax()); P.ihm = e.ihmal(); this.patronEkle(P);
     e.tepeYaz(B.top); P.zor = e.dalgaZor(P.list, n, B.top, P.guclu);
    P.biz = B; P.dus = Math.max(1, Math.round(e.dalgaGuc(P.list, n, P.zor, P.vur))); return this.kusatHazir(P);
  },
  gucKart(P) {
    let el = document.getElementById('gk-kart'); if (!P) { el?.remove(); document.body.classList.remove('gk-tehlike'); return; }
    if (!el) { el = document.createElement('div'); el.id = 'gk-kart'; document.getElementById('hud').appendChild(el); }
    const o = P.biz.top / P.dus, [k, ad] = ETIKET(o), mx = Math.max(P.biz.top, P.dus);
    el.className = 'gk-kart ' + k; document.body.classList.toggle('gk-tehlike', o < 1.04);
    el.innerHTML = sim(`<button class="gk-x" data-gk="x" aria-label="Kapat">✕</button><b class="gk-bas">${P.guclu ? '⚠️ Güçlü akın geliyor!' : ad}</b>
      <div class="gk-sat biz"><span>Biz</span><div><i style="width:${(P.biz.top / mx * 100).toFixed(0)}%"></i></div><b>${s(P.biz.top)}</b></div>
      <div class="gk-sat dus"><span>Düşman</span><div><i style="width:${(P.dus / mx * 100).toFixed(0)}%"></i></div><b>${s(P.dus)}</b></div>
      ${P.tur ? `<p class="gk-tur"><img src="${TUR[P.tur].img}" alt=""><span><b>${TUR[P.tur].ikon} ${TUR[P.tur].ad}</b>${TUR[P.tur].yazi}. ${UNITS[P.tip].ad} iyi gelir.</span></p>` : ''}<small>${P.ihm > .25 ? `<img class="gk-hirsiz" src="img/ocak/hirsiz.webp" alt="">Ordun ve kalen bakımsız: hırsızlar %${Math.round(P.ihm * 200)} fazla taşır. Asker eğit, kaleyi onar.` : P.kusat ? 'Patron kapıyı kırıp kaleyi yakabilir! Kralını kalenin yanında tut, birlikte devirin.' : P.guclu ? `${ad.replace('!', '')}. Kapı kırılırsa değerli malların çalınır, kazanırsan ödül büyük.` : o >= 1.6 ? 'Ordun üstün, yine de kapıda ol.' : o >= 1.17 ? 'Kapıda dur, birlikte tutarsınız.' : 'Hazırlan: iksir iç, kapını seç, kahramanlarını güçlendir.'}</small>
      <div class="gk-tus"><button data-gk="iksir">🧪 İksir</button><button data-gk="plan">🛡 Plan</button><button data-gk="karakter">🦸 Kahraman</button></div>`);
    el.onclick = (ev) => { const a = ev.target.closest('[data-gk]')?.dataset.gk; if (!a) return; if (a === 'x') return this.gucKart(null);
      if (a === 'iksir') { const b = this.eco.done('iksir')[0]; if (b) this.ui.panel?.('bina', b.id); else this.ui.toast('İksirhane yok', 'Kurunca kalkan iksiri içebilirsin', 'img/m3/iksir.webp'); } else this.ui.panel?.(a, ''); };
  },
};

// ---------- hırsızların gözü: çaya, tuğlaya, demire, çeliğe ve pişmiş yiyeceklere ----------
export const HAM = new Set(['havuc', 'marul', 'bugday', 'misir', 'odun', 'tas', 'uzum', 'elma', 'cilek', 'yumurta', 'sut', 'balik']);
const GOZDE = { cay: 3, tugla: 3, demir: 3, celik: 3, peynir: 2.5, kalas: 2 };
// aday listesinden seç: değerli ürün varsa ham sebzeye bakılmaz; aynı ürünü üst üste almaz
export function calinacak(keys, son, rast = Math.random) {
  const iyi = keys.filter((k) => !HAM.has(k)), L = iyi.length ? iyi : keys; if (!L.length) return null;
  const ag = L.map((k) => (GOZDE[k] || 1.4) * (k === son && L.length > 1 ? .15 : 1)); let r = rast() * ag.reduce((a, b) => a + b, 0);
  for (let i = 0; i < L.length; i++) { r -= ag[i]; if (r <= 0) return L[i]; } return L[L.length - 1];
}
export const degerli = (k) => !!RES[k] && !HAM.has(k);
