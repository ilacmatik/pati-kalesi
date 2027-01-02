// Pati Kalesi — oyun kılavuzu: konu konu "ne işe yarar", ilk kez kazanılan eşyaların açıklaması, panel → konu eşlemesi.
import { RES, B, UNITS, ENEMY, ITEMS } from './data.js?v=199';

// ilk kez kazanınca söylenen: [açıklama, gidilecek yer]
export const ILK = {
  anahtar: ['Altın Anahtar, Kahraman Sandığı\'nı açar: kahraman parçaları çıkar, yeterince toplayınca yeni kahraman açılır ya da yıldızı artar.', 'karakter'],
  parca: ['Kahraman parçası: aynı kahramandan yeterince toplayınca o kahraman açılır ya da yıldızı yükselir.', 'karakter'],
  h5: ['5 dakikalık hızlandırma: inşaat, eğitim ya da araştırmada ⚡ Hızlandır\'a bas.', 'canta'],
  h60: ['1 saatlik hızlandırma: uzun inşaatlarda kullan. Bina sayfasında ⚡ Hızlandır.', 'canta'],
  ib: ['Bereket İksiri: içince yarım saat bütün üretim iki katı. Çanta › Eşya\'dan iç.', 'canta'],
  ic: ['Çeviklik İksiri: yarım saat asker eğitimi iki kat hızlı. Çanta › Eşya.', 'canta'],
  ik: ['Kalkan İksiri: yarım saat kale kapısının canı %50 fazla. Saldırı öncesi iç!', 'canta'],
  kristal: ['Kristal: Saray çağından sonra kale yükseltmelerinde ve değerli alışverişte gerekir.', 'kale'],
  yildiz: ['Yıldız tozu: en yüksek kale ve bina seviyeleri bunu ister.', 'kale'],
  demir: ['Demir: asker, zırh ve yüksek seviye binalarda gerekir. Demir Madeni\'nden gelir.', ''],
};

const ozet = (t) => `<p class="kl-p">${t}</p>`;
const git = (hedef, yazi = 'Göster ›') => `<button class="btn kucuk2" data-act="yen-git" data-arg="${hedef}">${yazi}</button>`;

// kılavuz konuları: [id, ikon, başlık, içerik(e)]
export const KONULAR = [
  ['baslangic', '🐾', 'İlk adımlar', () => ozet('Sen Kral Tekir\'sin! <b>Kılçıkları topla</b>, kalenin önündeki <b>tezgaha</b> götür: yavru kediler alır, karşılığında <b>konserve</b> bırakır. Konserveyle bina kurar, asker eğitirsin.') +
    ozet('<b>Krala dokun</b>, sonra gideceği yere dokun: oraya yürür. Kral seçiliyken solda yürüme tuşu da çıkar. Binaya dokununca sayfası açılır. Üstteki şeritte kaynakların, kale seviyen ve bir sonraki saldırıya kalan süre var.') +
    ozet('Alt menü: <b>Ordu</b> (asker, sefer), <b>Kahraman</b>, <b>İnşa</b> (yeni bina, yükseltme), <b>Kale</b> (kaleyi büyüt), <b>Depo</b>, <b>Menü</b> (her şey).')],
  ['kaynak', '📦', 'Kaynaklar ne işe yarar?', () => `<div class="kl-liste">${Object.entries(RES).map(([k, r]) => `<div class="kl-row"><img src="${r.img}" alt=""><div><b>${r.ad}</b><small>${r.use || ''}</small></div></div>`).join('')}</div>`],
  ['bina', '🏠', 'Binalar', () => `<div class="kl-liste">${Object.entries(B).filter(([, d]) => d.desc).map(([t, d]) => `<div class="kl-row"><img src="${d.img}" alt=""><div><b>${d.ad}${d.castle > 1 ? ` <i>kale ${d.castle}</i>` : ''}</b><small>${d.desc}</small></div></div>`).join('')}</div>`],
  ['depo', '🏚', 'Depo ve kasa', () => ozet('Her ürün depoya sığdığı kadar birikir; depo dolarsa binalar da dolar, <b>üretim durur</b>. Depoyu kale seviyene yakın tut: geri kalırsa sağda "Depo dolu" uyarısı çıkar.') +
    ozet('<b>Konserve</b> de bir <b>kasaya</b> sığdığı kadar birikir. Kasa kale büyüdükçe ve her <b>Banka</b> seviyesiyle büyür. Sığmayan konserve kaybolmaz: <b>Kraliyet Hazinesi</b>\'ne akar ve kalıcı güç verir.') + git('yer:hazine', 'Hazineye bak ›')],
  ['ordu', '⚔', 'Ordu ve askerler', () => ozet('Askerleri <b>Kışla, Okçu Evi ve Topçu</b>da eğitirsin; her biri yemek ve konserve ister. Saldırıda askerler kapılara koşar, yaralılar <b>Revir</b>\'de iyileşir. Ordu sınırını kışla seviyeleri belirler; sınırı aşan askerler saatlik maaş ister.') +
    `<div class="kl-liste">${Object.values(UNITS).map((u) => `<div class="kl-row"><img src="${u.img}" alt=""><div><b>${u.ad}</b><small>${u.desc || ''}</small></div></div>`).join('')}</div>`],
  ['savas', '🛡', 'Saldırılar ve savunma', () => ozet('<b>Savaşı ertele:</b> 4. kalede <b>İleri Karakol</b>u kur, erzak bağışlayıp birlik hazırla. Saldırı sayacının altındaki düğmeyle birliği gönder, saldırı 20 dakikadan başlayan bir süre ertelenir. Günde 6 kez.') + ozet('Belli aralıklarla fareler, köpekler ve çeteler saldırır. Önce üstte uyarı çıkar: hangi düşmana hangi asker iyi gelir yazar. Kuleler yumak atar, askerler ve kral savaşır. Kapı kırılırsa düşman depodan ürün kaçırır.') +
    ozet('<b>Savunma planı</b>: orduyu tek kapıya yığ, doğru kapıysa +%20 güç. <b>Kahraman yetenekleri</b>: saldırıda sağ alttaki butonlar. <b>Gece baskını</b>: zor ama ödül +%50. 3 zafer üst üste: <b>huzur zamanı</b>, sonraki saldırı geç gelir.') +
    ozet('<b>Patron</b> gelince sağ altta 🎯 komut çıkar: topçuları ya da herkesi patrona gönder. Patronu yenersen zindana atılır; fidye iste ya da askere al.') + git('yer:plan', 'Savunma planı ›')],
  ['dusman', '🐭', 'Düşmanlar', () => `<div class="kl-liste">${Object.values(ENEMY).filter((d) => d.desc).map((d) => `<div class="kl-row"><img src="${d.img}" alt=""><div><b>${d.ad}</b><small>${d.desc}</small></div></div>`).join('')}</div>`],
  ['kahraman', '🦸', 'Kahramanlar ve anahtar', () => ozet('<b>Altın Anahtar</b> ile Karakterler sayfasındaki <b>Kahraman Sandığı</b>\'nı açarsın: kahraman parçaları çıkar. Bir kahramanın parçalarını toplayınca o kahraman açılır, sonra yıldızı yükselir.') +
    ozet('Anahtar nereden gelir? Şans çarkı, günlük görevler, başarımlar, festival sandığı, hazine kazısı, tüccar gemisi, ittifak savaşı. Anahtarın yoksa sandığı günde 3 kez konserveyle de açabilirsin.') +
    ozet('Kahramanları <b>takıma</b> koy: takımdakiler %150, yedektekiler %50 güç verir. Aksesuar takıp yükselt. <b>Kral Sofrası</b> ikram edince 1 saat %20 güçlenirler.') + git('yer:karakter', 'Kahramanlara git ›')],
  ['uretim', '🍳', 'Üretim, tarifler ve ustalık', () => ozet('Ham madde binaları (oduncu, taş ocağı, tarla, ahır…) işçiyle çalışır. <b>Fırın ve Süthane</b> ham maddeden değerli ürün yapar: kek, börek, peynir, lokum, Kral Sofrası…') +
    ozet('Bir binada uzun çalışan kediler <b>usta</b> olur (+%20 hız). Bir ürünü çok üretince <b>ürün ustalığı</b> kazanırsın (her seviye +%5 hız). Ürünler bazen ⭐ <b>kaliteli</b> çıkar: +1 bedava.') + git('yer:ustalik', 'Ustalığa bak ›')],
  ['pazar', '⚖️', 'Pazar, ticaret ve para', () => ozet('<b>Pazar</b>\'da ürün alıp satarsın; fiyatlar her gün değişir (▲ pahalı: sat, ▼ ucuz: al). <b>At arabası</b> fazla ürünü kendiliğinden satar. <b>Siparişler</b> ve <b>toptancı sözleşmesi</b> iyi para verir.') +
    ozet('<b>Kervan</b>: malını uzak şehirlere götürüp pazarın 1,3–1,85 katına satar; yolda haydut riskine karşı muhafız ver. <b>Vergi</b>: yüksek vergi çok para ama düşük moral. <b>Aile pazarı</b>: ailene ürün sat.') + git('yer:kervan', 'Kervana git ›')],
  ['kale', '🏰', 'Kale, unvan ve ilerleme', () => ozet('<b>Kale</b> sayfasından kaleyi büyütürsün: yeni binalar, yeni bölgeler, daha geniş kale. Şartları: belli binaların seviyesi, kale 5\'ten sonra <b>bütün binaların belli bir seviyede</b> olması ve kaynak.') +
    ozet('Krallık seviyen arttıkça <b>unvan</b> alırsın (Çırak, Ağa, Paşa… Ebedi Hükümdar): her unvan +%1 üretim ve ordu gücü. Kalıcı güç için ayrıca <b>Kraliyet Hazinesi</b> var.') + git('yer:kostum', 'Unvanlara bak ›')],
  ['gunluk', '🎁', 'Ödüller ve etkinlikler', () => ozet('<b>Günlük görevler</b>, <b>şans çarkı</b> (günde 1 bedava, en geç 10 çevirmede büyük ödül), <b>giriş takvimi</b>, haftalık <b>etkinlik</b>, <b>başarımlar</b> (rozet), <b>festival</b> (ayın 1-3\'ü), <b>tüccar gemisi</b> (limana gelir), <b>hazine haritası</b> (4 parça → X\'i kaz), <b>mini oyunlar</b>.') +
    ozet('Sağ sütunda bir simge parlıyorsa orada alınacak bir şey var. Menü tuşundaki kırmızı sayı bekleyen ödülleri gösterir.')],
  ['aile', '👨‍👩‍👧', 'Aile', () => ozet('<b>Aile sıralaması</b>: krallıkların puanı. İsme dokun, krallığını <b>ziyaret</b> et. Her gün herkese 1 <b>hediye</b> gönderebilirsin; inşaatlara <b>yardım</b> edebilirsin.') +
    ozet('<b>Dostluk düellosu</b>: günde 3 kez, kimse asker kaybetmez. <b>Aile canavarı</b>: haftalık ortak düşman, 4 saatte bir vur. <b>İttifak savaşı</b>: hafta sonu ailece Kurt Ordusu\'na saldırın. <b>Aile pazarı</b>: birbirinize ürün satın.') + git('yer:aile', 'Aileye git ›')],
  ['turist', '⛵', 'Turist gemisi ve Tatil Adası', () => ozet('<b>Turist gemisi</b>: 6. kalede, Pazar kuruluysa 3 saatte bir gelir. Turistler iskeleden çarşına yürüyüp yaklaşık 8 dakika alışveriş yapar. Aradıkları <b>üç ürün</b> raftaysa iki kat fiyata alırlar: gemi gelmeden sayfasından <b>Hepsini rafa koy</b>a bas.') +
    ozet('Memnuniyet üç yıldız olursa %20 bahşiş, 1 saat hızlandırma ve anahtar bırakırlar. Yıldız topladıkça sonraki gemiler kalabalıklaşır.') +
    ozet('<b>Turist barışı</b>: gemi limandayken saldırı sayacı durur, gemi kalkınca kaldığı yerden sürer.') + git('yer:turist', 'Gemiye bak ›') +
    ozet('<b>Tatil Adası</b>: iskelenin yanındaki köprüyle gidilir. <b>Lunapark</b> (8. kale) her saat konserve kazandırır, kasası 8 saatte dolar, turistlerden bilet alır. <b>Hilal Otel</b> (10. kale) gemi kalkınca kalan turistlerden 3 saat oda parası alır. İkisi de bir kez kurulur. Üstlerinde çıkan baloncuğa dokun, parayı topla.') + git('yer:tatil', 'Adaya bak ›')],
  ['guc', '🐉', 'Güç Yolu: ejder, rün, yıldız, lig', () => ozet('<b>Savaş Ejderi</b>: 12. kalede yuvaya bir yumurta koy. 10 dakikada çatlar, dokunup ısıttıkça süre kısalır. Yem verdikçe büyür: 10. seviyede genç, 25’te yetişkin, 40’ta efsane olur. Canının çektiği yem daha çok büyütür. Her seviye <b>bütün ordunu</b> güçlendirir, saldırıda da düşmana dalıp nefesini püskürtür.') + git('yer:ejder', 'Yuvaya git ›') +
    ozet('<b>Rün Atölyesi</b>: saldırı, sefer, Sonsuz Kule, av ve Kayıp Zindan rün taşı düşürür. Aynı resimli ve aynı numaralı üç taş birleşip bir üst numara olur. Taşları Kışla, Okçu ve Topçu askerlerine tak: Kılıç vuruşu, Kalkan canı, Pati ve Yıldız ikisini de artırır. Atölyenin yeri: <b>Menü, Savaş, Rün Atölyesi</b>; Kışla, Okçu ve Topçu sayfalarından da açılır.') + git('yer:run', 'Rünlere bak ›') +
    ozet('<b>Yıldız Haritası</b>: 12. kalede açılır. Her yıldız kalıcı güç verir, seçtiğin yolun yıldızları bir buçuk kat etkilidir. Yolunu günde bir kez değiştirebilirsin. Ejderin, rünlerin ve yıldızların <b>üst sınırı kalenle birlikte</b> yükselir.') + git('yer:yildizh', 'Haritayı aç ›') +
    ozet('<b>Haftalık Güç Ligi</b>: bu hafta ne kadar güçlendiğin <b>kale seviyene göre</b> puana çevrilir, küçük krallık da birinci olabilir. Hedefleri geçtikçe ödül al. Hafta pazartesi biter, ilk üç ödül kazanır, birinci o hafta taç takar.') + git('yer:gucyolu', 'Lige bak ›')],
  ['eglence', '🎉', 'Eğlence ve koleksiyon', () => ozet('<b>Kart albümü</b>: 6 saatte bir bedava paket gelir, 3 paket birikir. Seri tamamlayınca büyük ödül ve kalıcı %1 üretim. Fazla kartını ailene gönder ya da yıldıza çevir, yıldızla eksik kart al.') +
    ozet('<b>Kayıp Zindan</b>: günde 2 hak. Kralı sen yürütür, sen vurursun; yer kızarınca taklayla kaç. Her odadan sonra üç güçten birini seç, 5. ve 10. odada reis var. Yarıda çıkarsan kaldığın yerden sürer. <b>Kazı</b>: 15 dakikada bir kazma gelir. Aynı eserden çok bulunca yıldızı artar, müze daha çok kazandırır.') +
    ozet('<b>Minik yavru</b>: günde birkaç kez besle, yıka, oyna, uyut; başını okşa. Dört ihtiyacı da iyiyken hediye getirir, bir haftada büyür. <b>Aile Adası</b>: kayıkla git, parmağını sürükleyerek gez. Günlük üç görev katkı verir, hafta sonu iki kat. Binaların gücü bütün aileye işler.') +
    ozet('<b>Tombala</b>: her gün torbadan 12 sayı çıkar, kartında kendin yakala, iki günde bir joker gelir. <b>Podyum</b>: temaya uygun fotoğraf hazırla, ailene yıldız ver. <b>Haftanın kuralı</b>: her pazartesi değişir, Menü’nün Bugün sayfasında yazar.')],
  ['diger', '✨', 'Diğer sistemler', () => ozet('<b>Hamal Kedi</b>: sen yokken dolan binaları boşaltır (6 saat). <b>Yavru kediler</b>: kedi evlerinde doğar, büyüyünce işçi ya da asker olur. <b>Devriye kedileri</b> çevrede gezer. <b>Mevsim ve hava</b>: sol üstteki çip, her birinin küçük etkisi var. <b>Kral dolabı</b>: kostümler.') +
    ozet('<b>Sonsuz Kule</b>: kat kat düşman, en yüksek katın sıralamada sayılır. <b>Canavar avı ve seferler</b>: ordunu kamplara gönder, ganimet getir.')],
];

// açık paneldeki "?" düğmesi hangi konuyu açsın
export function panelKonu(kind, b) {
  if (kind === 'bina' && b) { const t = b.t; if (['kisla', 'okcu', 'topcu', 'revir', 'kule', 'salon', 'zindan'].includes(t)) return 'ordu'; if (t === 'depo' || t === 'banka') return 'depo'; if (t === 'pazar' || t === 'liman') return 'pazar'; if (['firin', 'suthane', 'tarla', 'ahir', 'kasap', 'arici', 'bag'].includes(t)) return 'uretim'; return 'bina'; }
  return { ejder: 'guc', run: 'guc', yildizh: 'guc', gucyolu: 'guc', turist: 'turist', tatil: 'turist', karakter: 'kahraman', insa: 'bina', kale: 'kale', depo: 'depo', canta: 'kaynak', sefer: 'ordu', aile: 'aile', siralama: 'aile', duello: 'aile', ziyaret: 'aile', ittifak: 'aile', apazar: 'aile', plan: 'savas', hazine: 'depo', butce: 'pazar', kervan: 'pazar', ustalik: 'uretim', kostum: 'kale', gunluk: 'gunluk', cark: 'gunluk', etkinlik: 'gunluk', basarim: 'gunluk', koy: 'diger', hamal: 'diger', album: 'eglence', kayipzindan: 'eglence', kazi: 'eglence', minik: 'eglence', tombala: 'eglence', podyum: 'eglence', ada: 'eglence' }[kind] || 'baslangic';
}
export const ilkAd = (k) => (ITEMS[k] || RES[k])?.ad || k;
export const ilkImg = (k) => (ITEMS[k] || RES[k])?.img || 'img/i-gunluk.png';
