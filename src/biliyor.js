// v191: "Bunu biliyor muydun?" Oyunu bilmeyene tam ekran, tek konuluk kısa anlatım; düğmesi anlatılan yere götürür.
// Yalnız işine yarayacak olan çıkar (örneğin hamalı tutmuş olana hamal anlatılmaz), her konu bir kez, günde en çok 2, arada en az 45 dakika oyun.
import { sim } from './simge.js?v=198';
import { KALFA_KALE } from './kalfa.js?v=198';
const var_ = (e, t) => e.done(t).length > 0, k = (e) => e.w.castle || 1;
export const GUNLUK = 2, ARA = 45 * 60, ILKI = 5 * 60; // günde kaç kart, iki kart arası ve açılıştan sonra ilk kart (oyun saniyesi)
// [kimlik, resim, başlık, yazı, koşul, hedef, düğme]. Hedef: yer:sayfa · bina:tür (yoksa inşa) · araba · dukkan · '' (yalnız bilgi)
export const BILIYOR = [
  ['topla', 'img/b-oduncu.jpg', 'Odun için dolaşma', 'Ağaç ağaç gezmene gerek yok. Oduncunun üstünde çıkan baloncuğa dokun, bütün odun depoya gider. Öteki binalar da böyle.', (e) => var_(e, 'oduncu'), 'bina:oduncu', 'Oduncuya git'],
  ['araba', 'img/b-pazar.jpg', 'Fazla ürününü araba satsın', 'Pazar’daki at arabası fazla ürünü kendi yükler, satar, parasını getirir. Otomatik yük açık olsun yeter.', (e) => k(e) >= 2 && var_(e, 'pazar'), 'araba', 'At arabasına bak'],
  ['hamal', 'img/hamal.jpg', 'Sen yokken Hamal Kedi toplar', 'Oyunu kapatınca dolan binalar durur. Hamal Kedi 6 saat boyunca ürünleri depoya taşır, üretim hiç durmaz.', (e) => k(e) >= 3 && !e.hamalAktif(), 'yer:hamal', 'Hamal Kedi’ye git'],
  ['takim', 'img/h-kral.jpg', 'Takımında boş yer var', 'Takıma koyduğun kahraman gücünün %150’sini verir, kenarda kalan yarısını. Boş yeri doldur, gücün hemen artsın.', (e) => (e.team?.sav || []).filter(Boolean).length < 3 && k(e) >= 3, 'yer:karakter', 'Takımı kur'],
  ['anahtar', 'img/sahne-cagirma.jpg', 'Anahtarların bekliyor', 'Altın Anahtar, Kahraman Sandığı’nı açar. Çıkan parçalar kahramanını güçlendirir ya da yenisini açar.', (e) => e.item('anahtar') > 0, 'yer:karakter', 'Sandığı aç'],
  ['arastir', 'img/b-akademi.jpg', 'Akademi boş durmasın', 'Akademi’deki her araştırma kalıcıdır: üretim hızlanır, askerler güçlenir. Biri bitince yenisini başlat.', (e) => var_(e, 'akademi') && !e.w.research, 'bina:akademi', 'Akademi’ye git'],
  ['ordu', 'img/b-kisla.jpg', 'Ordunda yer var', 'Gücünü en çabuk asker artırır. Kışla’da asker eğit, sınıra gelince Kışla’yı yükselt.', (e) => var_(e, 'kisla') && e.armyCount() < e.armyCap * .8, 'bina:kisla', 'Asker eğit'],
  ['kalfa', 'img/kisi/kalfa-sahne.webp', 'Ürünü kendisi yapan kalfa', 'Kalfa Kedi’ye bir ürün seç, malzemesi oldukça durmadan yapar. Tek tek basmaktan kurtulursun.', (e) => k(e) >= KALFA_KALE && !e.kalfaSay(), 'yer:kalfa', 'Kalfa tut'],
  ['proje', 'img/ev-insaat.jpg', 'Hepsini birden yükselt', 'Kedi evlerini tek tek yükseltme. Toplu yükseltmede kumbara dolunca hepsi aynı anda bir seviye atlar, hem de %10 ucuza.', (e) => k(e) >= 3, 'yer:proje', 'Projelere bak'],
  ['depo', 'img/b-depo.jpg', 'Depo dolunca üretim durur', 'Depon kaleden geri kaldıysa ürünler sığmaz ve binalar durur. Önce depoyu yükseltmek hep kazandırır.', (e) => !!e.depoDurum().uyar, 'bina:depo', 'Depoya git'],
  ['raf', 'img/b-carsi.jpg', 'Çarşı rafların da satar', 'Rafa koyduğun ürünü müşteri kedi alır, raf depodan kendiliğinden dolar. Boş raf bırakma.', (e) => var_(e, 'pazar') && k(e) >= 4, 'dukkan', 'Raflara bak'],
  ['karakol', 'img/m3/karakol.webp', 'Savaşı erteleyebilirsin', 'İleri Karakol’dan gönderdiğin birlik saldırıyı 20 dakika ve üstü geciktirir. Hazırlanmak için zaman kazanırsın.', (e) => k(e) >= 4 && !e.krLv(), 'bina:karakol', 'Karakolu kur'],
  ['turist', 'img/y/tr-kapak.webp', 'Turistler ne arıyor?', 'Gemi gelmeden aradıkları üç ürünü rafa koy, iki kat fiyata alsınlar. Üç yıldızda bahşiş de bırakırlar.', (e) => e.turistAcik() && !!e.w.trs, 'yer:turist', 'Ürünlere bak'],
  ['tatil', 'img/y/ta-kapak.webp', 'Kendi lunaparkın olsun', 'Tatil Adası’ndaki lunapark her saat konserve kazandırır. Kasasına dokunup toplaman yeter.', (e) => e.turistAcik() && k(e) >= 8 && !e.ttVar('luna'), 'yer:tatil', 'Adaya git'],
  ['akvaryum', 'img/akv/kapak.webp', 'Akvaryum inci kazandırır', 'Her gün yem ver, camı sil, kumu ve suyu temizle. Hepsi bitince fazladan inci gelir, inciyle hızlandırma ve anahtar alırsın.', (e) => !!e.akv || e.akvAcik?.(), 'yer:akvaryum', 'Akvaryuma git'],
  ['ejder', 'img/y/gy-kapak.webp', 'Yuvada bir yumurta var', 'Ejder yumurtasını yuvaya koy, dokunarak ısıt. Çıkan yavruyu besle, büyüdükçe bütün ordun güçlensin.', (e) => e.ejAcik() && !e.w.ej?.s, 'yer:ejder', 'Yuvaya git'],
  ['run', 'img/y/gy-kapak.webp', 'Aynı rünleri birleştir', 'Üç eş rün taşı bir üst seviye taş olur. Taşı askerine tak, gücü hemen artsın.', (e) => k(e) >= 6 && e.runTop() >= 6, 'yer:run', 'Rünlere bak'],
  ['kervan', 'img/m-seyyah.jpg', 'Uzak şehir daha çok öder', 'Kervan malını pazarın 1,3 ile 1,85 katına satar. Yanına asker verirsen haydut riski azalır.', (e) => k(e) >= 6 && !e.w.kervan, 'yer:kervan', 'Kervan gönder'],
  ['esir', 'img/bg-zindan.jpg', 'Zindandaki esir para eder', 'Yakaladığın patrondan fidye iste ya da onu askere al. Beklettikçe sana bir şey kazandırmaz.', (e) => (e.w.prison || []).length > 0, 'yer:esir', 'Zindana gir'],
  ['album', 'img/kr-efsane-4.jpg', 'Bedava kart paketi', 'Albüme 6 saatte bir bedava paket gelir, en çok 3 tane birikir. Seri tamamlanınca üretimin kalıcı artar.', (e) => k(e) >= 3, 'yer:album', 'Albüme bak'],
  ['hazine', 'img/h-pirlanta.jpg', 'Sığmayan konserve kaybolmaz', 'Kasaya sığmayan konserve Kraliyet Hazinesi’ne akar, krallığına kalıcı güç verir.', (e) => k(e) >= 5, 'yer:hazine', 'Hazineye bak'],
  ['plan', 'img/b-surlar.jpg', 'Askerleri doğru kapıya yığ', 'Saldırı uyarısı gelince Savunma planından kapı seç. Düşman oradan gelirse ordun %20 güçlenir.', (e) => k(e) >= 4, 'yer:plan', 'Plana bak'],
  ['yetenek', 'img/savas-carpisma.jpg', 'Savaşta düğmelere bas', 'Saldırı sırasında sağda çıkan yuvarlak düğmeler kahraman güçleridir. Altın halka dolunca bas: ok yağdırır, dondurur, iyileştirir.', (e) => k(e) >= 3, '', ''],
  ['kazi', 'img/bg-muze.jpg', 'Kazıdan müzeye', '15 dakikada bir kazma gelir. Bulduğun eserler müzende sergilenir, gelen ziyaretçi konserve bırakır.', (e) => k(e) >= 5, 'yer:kazi', 'Kazıya git'],
];
const gunu = (now) => Math.floor((now + 3 * 3600e3) / 864e5);
// sıradaki uygun kart; kapalıysa, günlük sınır dolduysa ya da konu kalmadıysa null
export function biliyorSec(e, now = Date.now()) { const B = (e.w.bil ??= { g: {}, d: 0, n: 0 }), d = gunu(now); if (B.d !== d) { B.d = d; B.n = 0; } if (B.k || B.n >= GUNLUK || (B.t <= now && now - B.t < ARA * 1000)) return null; return BILIYOR.find((c) => { if (B.g[c[0]]) return false; try { return !!c[4](e); } catch { return false; } }) || null; }
export function biliyorGordu(e, id, now = Date.now()) { const B = e.w.bil; B.g[id] = 1; B.n++; B.t = now; }
export const BiliyorOyun = {
  ipucuTick(dt) {
    this._ipT = (this._ipT ?? ILKI) - dt; if (this._ipT > 0) return; this._ipT = 20; const e = this.eco, c = document.body.classList; if (!e || document.hidden || this.paused || this.joy || this.pan || this.placing || this.alan || this.mini || this.avm?.acik || this.over) return;
    if (this.raid?.state === 'raid' || this.raid?.warned || (e.w.raid.next - Date.now() < 60e3 && !this.barisVar?.()) || ['panel-acik', 'vk-acik', 'gelis-acik', 'alan-acik'].some((k_) => c.contains(k_)) || !document.getElementById('modal').classList.contains('hidden') || document.querySelector('.th, .ss, .akv, .mo, .bkart') || window.pkDers?.()) return;
    const K = biliyorSec(e); if (!K) { this._ipT = 300; return; } this._ipT = ARA; biliyorGordu(e, K[0]); this.biliyorAc(K);
  },
  biliyorAc([id, resim, baslik, yazi, , hedef, dugme]) {
    document.querySelector('.bkart')?.remove(); const o = document.createElement('div'); o.className = 'bkart'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', baslik); const n = Object.keys(this.eco.w.bil?.g || {}).length;
    o.innerHTML = `<img class="bkart-ar" src="${resim}" alt=""><div class="bkart-ic"><span class="bkart-ust">Bunu biliyor muydun?</span><div class="bkart-res"><img src="${resim}" alt=""></div><h2>${sim(baslik)}</h2><p>${sim(yazi)}</p>${hedef ? `<button class="btn buyuk" data-b="git">${dugme}</button><button class="btn ikincil buyuk" data-b="kapat">Sonra bakarım</button>` : '<button class="btn buyuk" data-b="kapat">Anladım</button>'}<button class="bkart-sus" data-b="sus">Bunları bir daha gösterme</button></div>`;
    const dur = this.paused; this.paused = true; this.sfx.play('pop'); const kapat = () => { o.classList.add('git'); setTimeout(() => o.remove(), 260); this.paused = dur; this.last = performance.now(); this.ui.save?.(); };
    o.onclick = (ev) => { const b = ev.target.closest('[data-b]')?.dataset.b; if (!b) return; kapat(); if (b === 'sus') { this.eco.w.bil.k = 1; this.ui.toast('Bilgi kartları kapandı', 'Ayarlardan yeniden açabilirsin', 'img/i-gunluk.png'); } else if (b === 'git') this.biliyorGit(hedef); };
    document.body.appendChild(o); return n;
  },
  biliyorGit(h) {
    const e = this.eco, [t, a] = h.split(':'), P = window.__panels; if (t === 'yer') return this.ui.panel?.(a); const tur = t === 'bina' ? a : 'pazar', b = e.done(tur)[0]; if (!b) return this.ui.panel?.('insa', tur); if (t === 'araba' && P) { P.pzTab = 'pazar'; P.pzAlt = 'araba'; } if (t === 'dukkan' && P) P.pzTab = 'dukkan'; const p = this.slotPos(b); this.focus(p.x, p.z); this.ui.panel?.('bina', b.id);
  },
};
