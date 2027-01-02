// Pati Kalesi — alt panel (İnşa, bina, kale, depo). Oyun durmaz, zaman akar.
import { sim, simYaz } from './simge.js?v=203';
import { newWorld, CITY_HEROES, CAPM, PROJELER } from './economy.js?v=203';
import { BASARIM, BAS_KADEME, KOSTUM, MEVSIM, HAVA, UNVAN } from './yenilik.js?v=203';
import { SEZON, sezonOdul, HIKAYE, hikayeGuc, hikayeOdul, SUS, SUS_YER, susYer } from './sezon.js?v=203';
import { duelHakki, duelOnizle, duello, onlineOn, loadBoard, sendGift, giftSentToday, sendHelp, helpsLeft, loadBoss, hitBoss, claimBoss, esikHazir, esikAl, weekNo, BOSS_CD, bossReward, ittifakAktif, loadIttifak, hitIttifak, claimIttifak, hedefEsitle, ITT_CD } from './online.js?v=203';
import { HAZINE, VERGI, KERVAN, USTALIK, UST_AD } from './ekonomi2.js?v=203';
import { YETENEK } from './savas2.js?v=203';
import { DIYAR, HATIRA_KALE } from './diyar.js?v=203';
import { NISAN, NISAN_MAX } from './nisan.js?v=203';
import { GUNLER, DAMGA, KISA_GUN } from './haftaGun.js?v=203';
import { DevirSayfa } from './devirSayfa.js?v=203';
import { akvaryumAc } from './akvaryumSahne.js?v=203';
import { KILIC } from './kilic.js?v=203';
import { KoyGezi } from './koyGezi.js?v=203';
import { akvGez } from './akvGez.js?v=203';
import { AKV_KALE } from './akvaryum.js?v=203';
import { KalfaSayfa } from './kalfa.js?v=203';
import { CanavarOyun } from './canavarOyun.js?v=203';
import { canavarOf, canavarImg, canavarCan, zayifOf, zayifAd, zayifVar, seriSonra, seriKat, ESIK, esikAcik } from './canavar.js?v=203';
import { vidAcik, vidYol, vidHazirla } from './vidKart.js?v=203';
import { EfsaneSayfa } from './efsaneSayfa.js?v=203';
import { KartSayfa } from './kartSayfa.js?v=203';
import { ZindanSayfa } from './zindanSayfa.js?v=203';
import { KaziSayfa } from './kaziSayfa.js?v=203';
import { MinikSayfa } from './minikSayfa.js?v=203';
import { AdaSayfa } from './adaSayfa.js?v=203';
import { HaftalikSayfa } from './haftalikSayfa.js?v=203';
import { KART_N, KART_KALE } from './kart.js?v=203';
import { ZIN_KALE } from './zindan.js?v=203';
import { KZ_KALE } from './kazi.js?v=203';
import { MN_KALE } from './minik.js?v=203';
import { ADA_KALE } from './ada.js?v=203';
import { ARMA_AD } from './efsaneYolu.js?v=203';
import { YilSayfa } from './yilbasi.js?v=203';
import { yilbasi } from './yilEko.js?v=203';
import { KarakolSayfa } from './karakolSahne.js?v=203';
import { TuristSayfa } from './turistSahne.js?v=203';
import { EksikSayfa } from './eksik.js?v=203';
import { EJ_KALE } from './gucYolu.js?v=203';
import { GucSayfa } from './gucSayfa.js?v=203';
import { TatilSayfa } from './tatilSahne.js?v=203';
import { TR_KALE } from './turist.js?v=203';
import { OcakSayfa } from './ocakSayfa.js?v=203';
import { EserSayfa } from './eserSayfa.js?v=203';
import { haritaAc } from './mahalle.js?v=203';
import { GarSayfa } from './garSayfa.js?v=203';
import { GAR_KALE } from './gar.js?v=203';
import { ESER } from './eserler.js?v=203';
import { EFS, PARCA_TAKAS } from './efsane.js?v=203';
import { MenuSayfa, YENI_MENU } from './menuSayfa.js?v=203';
import { tasinirMi } from './tasi.js?v=203';
import { onarKart } from './kaleHasar.js?v=203';
import { YonetimSayfa } from './yonetim.js?v=203';
import { FetihSayfa } from './fetihSayfa.js?v=203';
import { BOLGE } from './fetih.js?v=203';
import { SeferSayfa } from './seferSayfa.js?v=203';
import { BALIK, OLTA, oltaUcret, OYUNLAR } from './oyunlar.js?v=203';
import { UNIFORMA } from './islev.js?v=203';
import { DALLAR, ON_LV, UZ_LV } from './arastirma.js?v=203';
import { uretenBina } from './denge.js?v=203';
import { MUSTERI, KAT, katOfRes, CARSI_MAX, carsiAcik } from './carsi.js?v=203';
import { KONULAR, panelKonu } from './kilavuz.js?v=203';
import { CARK_HAK, CARK_RENK } from './cark.js?v=203';
import { YALNIZ_SAT, KEEP, FEASTS, CONTRACT, HAMAL, POTIONS, BANK, ISLANDS, TOWER, PRESTIGE, CUSTOMERS, ORDERS, ITEMS, GACHA, STAR_NEED, RANKS, HUNT, HUNT_HOME, EVENTS, KING_GEAR, HERO_GEAR, GEAR_PER, HEROES, TRAPS, SPEEDUP, ENEMY, TRADE, MKT, B, RES, GOODS, xpNeed, WHAT, REGIONS, WEEKLY, UNITS, RESEARCH, CAMPS } from './data.js?v=203';
import { Save } from './save.js?v=203';
import { LV, CRAFT_K, castleName, castleImg } from './levels.js?v=203';
import { fmtTime } from './economy.js?v=203';

const $ = (id) => document.getElementById(id);
// dar kartlar için tek satıra sığan süreler
const kisaSure = (t) => { const d = Math.max(1, Math.ceil(t / 60)); return d >= 60 ? `${Math.floor(d / 60)} sa${d % 60 ? ` ${d % 60} dk` : ''}` : `${d} dk`; };
const ekinSure = (t) => { t = Math.round(t); return t < 60 ? `${t} sn` : t % 60 ? `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')} dk` : `${t / 60} dk`; };
const SAHNELI = new Set(['esir', 'cark', 'podyum', 'ada', 'tombala', 'kazi', 'minik', 'akvaryum', 'tamharita', 'sohbet', 'ejder']); // sayfası değil kendi ekranı olanlar: open() ile açılır
const ORDER = ['oduncu', 'kedievi', 'kule', 'tarla', 'balikci', 'tasocagi', 'pazar', 'kisla', 'okcu', 'revir', 'ahir', 'suthane', 'yardimci', 'akademi', 'topcu', 'demir', 'salon', 'zindan', 'firin', 'kasap', 'iksir', 'banka', 'anit', 'liman', 'kmaden', 'gozlem', 'arici', 'bag', 'postane', 'kumes', 'kereste', 'surlar', 'vergid', 'degirmen', 'demirci', 'talimhane', 'hamam', 'tugla', 'cay', 'gozcu', 'kervansaray', 'meyve', 'kusatma', 'terzi'];
// oyuna girince 2 kez gösterilen yenilik listesi: [ikon, başlık, açıklama, hedef]
const BINA_KISI = { akademi: 'hoca', revir: 'doktor', surlar: 'tasci', banka: 'banker', iksir: 'iksirci' }; // v171: binanın görevlisi
const ISCI_YUZ = { oduncu: 'oduncu', kereste: 'oduncu', tasocagi: 'madenci', demir: 'madenci', kmaden: 'madenci', tugla: 'madenci', cam: 'madenci', kuyumcu: 'madenci', cini: 'madenci', tarla: 'ciftci', bag: 'ciftci', cay: 'ciftci', meyve: 'ciftci', degirmen: 'ciftci', kumes: 'ciftci', arici: 'ciftci', balikci: 'balikci', ahir: 'sutcu', suthane: 'sutcu', kule: 'yumakci' };
// kahramanın kısa adı: kendi kısa adı varsa o, yoksa son sözcük
const kisaAd = (ad) => Object.values(HEROES).find((h) => h.ad === ad)?.kisa || ad.split(' ').pop();
export const YENILIK = { id: 'v203', ad: 'v203', list: [
  ['<img src="img/mo/f-corba.webp" alt="">', 'Aşçı Kedi artık acele ettirmiyor', 'Tarif tezgâhta duruyor, malzemeler tek ekranda. Müşteriler daha sabırlı, yemekler hemen yanmıyor.', 'yer:oyunlar'],
  ['<img src="img/sim/kar.webp" alt="">', 'Kar hafifledi', 'Haritadaki kar yarıya indi, çimenler ve yollar yeniden görünüyor.', ''],
  ['<img src="img/y/lb-tren.webp" alt="">', 'Lunaparkta bin', 'Dönme dolap, hız treni, korsan gemisi ve atlıkarınca: koltuğa otur, köyü kedinin gözünden gör.', 'yer:tatil'],
  ['<img src="img/y/ta-otel.webp" alt="">', 'Otel ve lunapark daha çok kazandırıyor', 'Oda ve bilet paraları iki katına çıktı.', 'yer:tatil'],
  ['<img src="img/sim/cekic.webp" alt="">', 'İnşa sayfası sadeleşti', 'Kurabileceklerin en üstte, kale için gerekenler önce. Aradığın bina hemen karşında.', 'yer:insa'],
  ['<img src="img/mn/kale.webp" alt="">', 'Kale sayfası yenilendi', 'Eksik şartların yanında seni oraya götüren bir düğme var.', 'yer:kale'],
  ['<img src="img/mn/gunluk.webp" alt="">', 'Menü yenilendi', 'Bölümler solda, her şey sağda düzenli bir listede. Aradığını daha çabuk bulursun.', 'yer:menu'],
  ['<img src="img/sim/hedef.webp" alt="">', 'Şimdi sırada', 'En acil işin menünün en üstünde, tek düğmeyle hazır.', 'yer:menu'],
  ['<img src="img/sim/altin.webp" alt="">', 'Ödülünü menüden al', 'Güç Yolu, sezon ve rozet ödüllerini sayfaya girmeden topla. Rünlerini de menüden birleştir.', 'yer:menu'],
  ['<img src="img/sim/kalp.webp" alt="">', 'Sık açtıkların', 'Oyun en çok girdiğin sayfaları öğrenir, menünün üstüne koyar.', 'yer:menu'],
  ['<img src="img/y/ej-alev.webp" alt="">', 'Ejderin sana geliyor', 'Köyde gezerken bir bakmışsın ejderin ekrana süzülmüş, göz göze gelip nefesini püskürtüyor!', 'yer:ejder'],
  ['<img src="img/y/run-yildiz.webp" alt="">', 'Rün taşları artık kolay', 'Nereden düşer, nasıl birleşir, neye yarar: hepsi Rün Atölyesi’nde. Menü, Savaş bölümünde ve Kışla sayfasında.', 'yer:run'],
  ['<img src="img/y/ej-ates.webp" alt="">', 'Ejderler daha görkemli', 'Dik duran kanatlar, kabartmalı pullar, parlak zırh ve alev alev kuyruk. Yuvaya gidip yakından bak.', 'yer:ejder'],
  ['<img src="img/sim/tamam.webp" alt="">', 'Düğmeler daha belirgin', 'Basabileceğin düğmeler dolu bal renginde, üretimdeki +5 de öyle. Basılamayanlar geri planda. Siparişte ürün eksikse “Eksiği al” ile pazardan tamamla.', 'yer:siparis'],
  ['<img src="img/y/lig-tac.webp" alt="">', 'Yarış artık daha adil', 'Haftalık Lig puanı kale seviyene göre hesaplanır. Ejder, rün ve yıldızların sınırı da kalenle birlikte yükselir.', 'yer:gucyolu'],
  ['<img src="img/y/ej-ates.webp" alt="">', 'Savaş Ejderi geldi', 'Yumurtayı ısıt, çatlat, yavruyu besle. Büyüdükçe bütün ordun güçlenir, saldırıda senin için uçar. 12. kalede açılır.', 'yer:ejder'],
  ['<img src="img/y/lig-kupa.webp" alt="">', 'Haftalık Güç Ligi', 'Toplam güç değil, hafta içinde en çok güçlenen kazanır. Hedefleri geç, ödülleri al.', 'yer:gucyolu'],
  ['<img src="img/y/run-kilic.webp" alt="">', 'Rün taşları', 'Savaşlardan taş düşer. Üç eş taşı birleştir, askerine tak.', 'yer:run'],
  ['<img src="img/y/yildiz-harita.webp" alt="">', 'Yıldız Haritası', 'Gökyüzünde yıldızlarını yak, her biri kalıcı güç versin. 12. kalede açılır.', 'yer:yildizh'],
  ['<img src="img/y/tr-gemi.webp" alt="">', 'Turist gemisi haber veriyor', 'Turistlerin aradığı ürün rafta yoksa kart çıkar. Tek dokunuşla rafa koy ya da pazardan al.', 'yer:turist'],
  ['<img src="img/y/gu-alev.webp" alt="">', 'Kayıp Zindan sana göre', 'Düşmanlar artık kralının gücüne göre gelir. Reis kapısında canın dolar, reiste bir kez yeniden kalkarsın.', 'yer:kayipzindan'],
  ['<img src="img/mn/sus.webp" alt="">', 'Düğmeler yenilendi', 'Kaba yeşil ve mavi düğmeler gitti. Bütün sayfalarda altın renkli, ince kenarlı, sade düğmeler var.', ''],
  ['<img src="img/akv/ahtapot.webp" alt="">', 'Akvaryuma 6 yeni canlı', 'Aksolotl, su kaplumbağası, vatoz, denizanası, ahtapot ve manta. Her birinin kendi yüzüşü var.', 'yer:akvaryum'],
  ['<img src="img/akv/i-inci.webp" alt="">', 'Bakım yapana inci', 'Besle, camı sil, dibi çek, suyu değiştir: her iş günde bir kez 3 inci. Dördü bitince ek ödül var.', 'yer:akvaryum'],
  ['<img src="img/akv/i-kabuk.webp" alt="">', 'İnci toplamak kolaylaştı', 'Tek düğmeyle hepsini topla. Alttaki araçlar küçüldü ve gizlenebiliyor. İnci de daha çok çıkıyor.', 'yer:akvaryum'],
  ['<img src="img/konserve.png" alt="">', 'Eksikleri pazardan al', 'Bir işe ürünün yetmiyorsa kırmızı ürüne bas, eksik kalanı konserveyle oracıkta tamamla.', ''],
  ['<img src="img/mn/kilavuz.webp" alt="">', 'Bunu biliyor muydun?', 'Oyunun kolaylıklarını anlatan kısa kartlar. Günde en çok iki tane çıkar, Ayarlar’dan kapatılır.', ''],
  ['<img src="img/y/tr-gemi.webp" alt="">', 'Turist gemisi', '6. kaleden sonra 3 saatte bir gelir. Turistler çarşına yürür, aradıkları ürünler raftaysa iki kat fiyata alır.', 'yer:turist'],
  ['<img src="img/y/ta-otel.webp" alt="">', 'Hilal Otel', 'Tatil Adası’nda lüks bir otel. Gemi kalkınca bazı turistler kalır, oda parası bırakır.', 'yer:tatil'],
  ['<img src="img/y/ta-luna.webp" alt="">', 'Lunapark', 'Dönme dolap, hız treni, korsan gemisi ve atlıkarınca. Hem köylüler hem turistler eğlenir.', 'yer:tatil'],
  ['<img src="img/y/tr-kedi.webp" alt="">', 'Turist barışı', 'Gemi limandayken saldırı sayacı durur, gemi kalkınca kaldığı yerden sürer.', ''],
  ['<img src="img/bg-muze.jpg" alt="">', 'Yeni müze salonu', 'Yuvarlak, altın ışıklı galeri. Bir vitrine dokun, kral yanına yürüsün.', 'yer:kazi'],
  ['<img src="img/b-zindan.jpg" alt="">', 'Zindan düğmesi düzeldi', 'Zindan binasındaki "Zindana gir" düğmesi artık her seferinde açıyor.', ''],
  ['<img src="img/d-kurtkral.jpg" alt="">', 'Zindanın içine gir', 'Yakaladığın patron parmaklık arkasında. Fidyesini al sal ya da kendi yanına al. Fidyeler de arttı.', 'yer:esir'],
  ['<img src="img/i-ordu.png" alt="">', 'Kaybolan kutular geri geldi', 'Fidye, kahraman yükseltme, kapı tuzakları ve av yeniden görünüyor.', ''],
  ['<img src="img/mn/duello.webp" alt="">', 'Savaşlar canlandı', 'Vuruşlar ışık saçıyor, toplar patlıyor, yenilen düşman savrulup düşüyor. Ekran da sadeleşti.', ''],
  ['<img src="img/m3/firin.webp" alt="">', 'Binalar daha dolgun', 'Kiremit, taş ve ahşap artık kabartmalı. Yaklaşınca belli olur.', ''],
  ['<img src="img/y/kr-birlik.webp" alt="">', 'Savaşı ertele: İleri Karakol', '4. kalede kur, erzak bağışla, birlik hazırla. Saldırı sayacının altındaki düğmeyle gönder, savaş en az 20 dakika ertelensin.', 'yer:insa'],
  ['<img src="img/i-kale.png" alt="">', 'Ziyaret kolaylaştı', 'Birini ziyaret edince “Köyü gez”, “Akvaryum”, “Hediye” ve “Düello” düğmeleri artık en üstte.', 'yer:siralama'],
  ['<img src="img/i-cark.png" alt="">', 'Şans çarkı yenilendi', 'Çarkı parmağınla savur. Ödüller artık hızlandırma, altın, anahtar ve kart; en geç 10 çevirmede büyük ödül kesin. Yazıları da netleşti.', 'yer:cark'],
  ['<img src="img/y/kl-9.webp" alt="">', 'Kral Tekir’in kılıçları', 'Seviye atladıkça yeni kılıç açılır, 175. seviyeden sonra parlamaya başlar. Dolabından seçebilirsin.', 'yer:kostum'],
  ['<img src="img/tam-harita.webp" alt="">', 'Birbirinizin köyünü gezin', 'Sıralamada birini ziyaret et, “Köyü gez” düğmesine bas, köyünde yürü.', 'yer:siralama'],
  ['<img src="img/y/is-ada.webp" alt="">', 'Adada canlı buluşma', 'Aile Adası’nda aynı anda gezen birbirini görür. Günde 15 dakika birlikte dolaşın.', 'yer:ada'],
  ['<img src="img/y/cv-golem.webp" alt="">', 'Aile canavarıyla dövüş', 'Canavarın karşısına kendin çık, vur ve kaç. İyi dövüşürsen vuruşun büyür.', 'yer:aile'],
  ['<img src="img/y/is-kursu.webp" alt="">', 'Podyum, kazı ve akvaryum canlandı', 'Podyumda sahneye çık, toprağı kendin kaz, tuzlu su akvaryumunu süsle.', 'yer:podyum'],
  ['<img src="img/y/is-ada.webp" alt="">', 'Adaya uzaktan bak', 'İki parmakla yaklaştır, uzaklaştır. “Tüm ada” düğmesi adanın hepsini gösterir.', 'yer:ada'],
  ['<img src="img/mn/siralama.webp" alt="">', 'Sıralama düzeldi', 'Üçüncü sıradaki krallık artık ekranı kaplamıyor. Çatılardaki kar da azaldı.', 'yer:siralama'],
  ['<img src="img/y/yavru-1.webp" alt="">', 'Minik yavru canlandı', 'Kendi yuvası ve bahçesi var. Biberonla besle, kabını doldur, köpürt, top at, uyut.', 'yer:minik'],
  ['<img src="img/y/is-ada.webp" alt="">', 'Aile Adası’na yelken aç', 'Kayığa bin, adada yürü. Binaları ailece büyütün, denizkabuklarını topla, birbirinize el sallayın.', 'yer:ada'],
  ['<img src="img/y/gu-alev.webp" alt="">', 'Kayıp Zindan’da sen savaşıyorsun', 'Kralı kendin yürüt, vur, taklayla kaç, özel gücünü kullan. On oda, iki reis.', 'yer:kayipzindan'],
  ['<img src="img/mn/gunluk.webp" alt="">', 'Tombala masası kuruldu', 'Torbayı salla, çıkan sayıyı kartında kendin yakala. Yakaladıkça ödül kazan.', 'yer:tombala'],
  ['<img src="img/v-ayi.jpg" alt="">', 'Canavar avı büyüdü', 'Üç dev canavar yepyeni, inlerinin önünde bekliyor. Ödülleri de arttı.', 'yer:av'],
  ['<img src="img/i-hizlan.png" alt="">', 'Ödüller bollaştı', 'Efsane Yolu, akvaryum incileri, zindan ve ada artık çok daha fazla hızlandırma ve parça veriyor. Efsane Yolu’nda aradaki fark sana verildi.', 'yer:efsaneyolu'],
  ['<img src="img/i-ordu.png" alt="">', 'Fidye düğmesi düzeldi', 'Zindan binasından tutsakların fidyesini yine alabilirsin.', ''],
  ['<img src="img/i-hizlan.png" alt="">', '“Hemen bitir” düğmesi', 'Gereken hızlandırma kartlarını kendisi seçip kullanır.', 'yer:canta'],
  ['<img src="img/m3/kuyumcu.webp" alt="">', 'Büyük binalar ucuzladı', 'Kristal Madeni, Cam Ocağı, Kuyumcu ve Çini Atölyesi’nin yüksek seviyeleri çok daha ucuz.', 'yer:insa'],
  ['<img src="img/y/al-album.webp" alt="">', 'Kart Albümü', 'Her 6 saatte bedava paket aç, 84 kartı topla. Fazla kartını ailene gönder, eksiğini onlardan iste.', 'yer:album'],
  ['<img src="img/y/mu-maske.webp" alt="">', 'Kazı ve müze', 'Toprağı kaz, eski eserleri bul, müzende sergile. Ziyaretçiler konserve bıraksın.', 'yer:kazi'],
  ['<img src="img/y/is-kursu.webp" alt="">', 'Her hafta yeni eğlence', 'Kostüm podyumu ve her hafta değişen bir kural seni bekliyor.', 'yer:podyum'],
  ['🎁', 'Yılbaşı geldi!', 'Güney kapısındaki çam ağacına 7 Ocak’a kadar her gün dokun, hediyeni al. 1 Ocak’ta büyük paket var!', 'yer:yilbasi'],
  ['👑', 'Efsane Yolu', '250. seviyeden sonra her 25 seviyede arma, kostüm ya da yanında gezen bir dost kazan. Geçtiğin seviyelerin ödülleri hazır!', 'yer:efsaneyolu'],
  ['👹', 'Yeni aile canavarları', 'Her hafta başka bir canavar geliyor. Hep birlikte vurun, canı azaldıkça sandıklar açılsın.', 'yer:aile'],
  ['🔥', 'Ocakta tek tek erit', 'Odun, taş, demir ya da konserve: hangisi çoksa onu kraliyet altınına çevir.', 'yer:ocak'],
  ['👨‍🍳', 'Kalfa tutmak kolaylaştı', 'Her kalfa 5 kraliyet altını, fiyatı artık artmıyor.', 'yer:kalfa'],
  ['💎', 'Kristal satılıyor', 'Fazla kristalini Pazar’da, Yapı bölümünden sat.', 'yer:pazar'],
  ['🌿', 'Köy daha aydınlık', 'Çimen açıldı, gölgeler yumuşadı. Binalar ve kediler artık daha kolay seçiliyor.', 'yer:tamharita'],
  ['🎨', 'Bütün krallık baştan çizildi', 'Mahalleler, binalar, deniz, göl, ağaçlar, kale ve surlar yeni görünümüne kavuştu. İlk açılışta yeni modeller iner, birkaç saniye sürebilir.', 'yer:tamharita'],
  ['🐱', 'Karakterler de yenilendi', 'İşçiler, askerler, nöbetçiler, esnaf, çiftlik hayvanları ve bütün düşmanlar artık yeni hâlleriyle dolaşıyor.', 'yer:tamharita'],
  ['👑', 'Kral Tekir yenilendi', 'Yeni kral köyde dolaşıyor. Eskisini istersen Ayarlar’dan geri seçebilirsin.', 'yer:ayarlar'],
  ['🚂', 'Trene istediğini yükle', 'Vagonlar artık boş geliyor. Ürünü ve miktarını sen seçiyorsun, parası hemen geliyor.', 'yer:gar'],
  ['🗺', 'Harita yarı yarıya büyüdü', 'Her mahallenin ortasında kendine özgü bir ana bina ve kendi adı var. Tam haritayı Menü, Krallık sayfasından açabilirsin. Binaların yeni yerlerine kendiliğinden taşındı, hiçbir şey kaybolmadı.', 'yer:tamharita'],
  ['🚂', 'Tren Garı açıldı', '8. kalede kurulur. Tren 4 saatte bir gelir, 1 saat bekler. Vagonlara istediğin ürünü koy, pazardan iki kattan fazla kazan.', 'yer:gar'],
  ['🏡', 'Kedi evleri birleşti', 'On yedi ev yerine surların içinde altı ev var. İşçi sayın aynı kaldı.', ''],
  ['🏛', 'Beş eser tek binada', 'Fener, saat kulesi, pınar ve tiyatro artık Kraliyet Ambarı\'nın içinde birer sekme. Aşamaların ve verdiğin mallar aynen duruyor, doğudaki arsalar kalktı.', 'yer:eser'],
  ['🏛', 'İki ambar birleşti', 'Kraliyet Ambarı kurulunca Kervansaray\'daki yedek mallar oraya geçer. Yükseltme ve inşaat, depo yetmezse yedekten de harcar.', 'yer:eser'],
  ['👨‍🍳', 'Kalfa tek satıra indi', 'Bina sayfasında üretim yine yukarıda. Kalfanın listesi dokununca açılır.', 'yer:kalfa'],
  ['🐠', 'Akvaryum geldi', 'Akademi’nin yanındaki arsaya kur ya da soldaki Akvaryum düğmesine bas. Balık besle, camı parmağınla sil, çiftleri eşleştirip yavru büyüt. Mutlu balığın incisiyle değerli ödüller alınır.', 'yer:akvaryum'],
  ['🗺', 'Bölge güçlendirmek kolaylaştı', 'Bölgeler artık çini yerine çelik ve cam ister. Çini yalnız 28. kalede açılan bölgelerden başlayarak istenir.', 'yer:fetih'],
  ['👨‍🍳', 'Kalfalar işine göre giyindi', 'Fırında aşçı, demirci ve kerestede zanaatkâr, çinide ressam. Öğretmen, doktor ve esnaf da kendi binasının sayfasında.', 'yer:kalfa'],
  ['🗝', 'Bildirimin yeri belli', 'Kahramanlar sayfasında hangi sekmede yükseltme ya da açılacak sandık varsa üstünde işaret çıkar.', 'yer:karakter:'],
  ['👨‍🍳', 'Kalfa Kedi geldi', 'Bir üretim binasına yerleşir, yazdığın listeyi kendisi yapar: 15 kek, 5 simit, 8 Kral Sofrası gibi. Adedi kutuya kendin yazabilirsin. Sen yokken de çalışır, bitenleri depoya taşır.', 'yer:kalfa'],
  ['🐔', 'Krallık canlandı', 'Kümeste tavuk ve tavşanlar, ahırda koyun, keçi ve kuzu geziyor. Kışlada askerler, Akademi\'de öğretmen, Revir\'de doktor, çarşıda esnaf seni bekliyor.', ''],
  ['🏛', 'Kraliyet Ambarı taşındı', 'Göl kıyısına geçti, büyüdü ve kapısına iki nöbetçi kondu. Bütün binalar taş yollarla birbirine bağlandı.', ''],
  ['⚔', 'Demirden silah', 'Kraliyet Ocağı\'nda biriken demirle askerlerinin silahlarını yükselt. Her kademe asker hasarını artırır, usta beklemez.', 'yer:ocak'],
  ['🎓', 'Akademi büyüdü', 'Kubbeli, gözlem kuleli büyük bir bina oldu ve surdan uzağa, batı çayırına taşındı.', ''],
  ['👑', 'Kraliyet Ocağı', 'Fazla odun, taş ve konserveyi kraliyet altınına çevir. Altınla ordunu, ustalarını ve kilitlerini güçlendir, odun ve taşla suru yükselt.', 'yer:ocak'],
  ['⚔', 'Düşman da güçleniyor', 'Kalen büyüdükçe düşmanın vuruşu da artar. Ordunu boş, kaleni hasarlı bırakırsan hırsızlar daha çok mal taşır.', ''],
  ['🗺', 'Sefer ödülleri değişti', 'Yüksek kamplarda odun, taş ve konserve azaldı, yerine kahraman parçası ve hızlandırma geldi.', 'yer:sefer'],
  ['↩', 'Devrettiğin krallığa dönebilirsin', 'Krallığını devredince eskisi 7 gün saklanır. Beğenmezsen kaldığın yerden devam edersin. Neyin kalıp neyin sıfırlandığı da açıkça yazıyor.', 'yer:krallik'],
  ['📦', 'Kervan ambarı', 'Savaş ganimetinin depoya sığmayanı ve kervanın kazancı burada bekler. Sen harcadıkça depon kendiliğinden dolar.', 'yer:kervan'],
  ['🌷', 'Kervansaray büyüdü', 'Avlulu, kuleli büyük bir han oldu. Binaların arasına taş yollar, çiçekler ve çalılar geldi.', ''],
  ['🔥', 'Patron kaleye giriyor', 'Gücü sana yakın ya da fazla olan akında patron kapıyı kırıp kaleyi yakabilir. Patronu yen, sonra kaleyi onar.', 'yer:kale'],
  ['🏰', 'Kale inşaatı canlandı', 'Kaleyi yükseltirken çevresine iskele kurulur. İşçi kediler çalışır, at arabası tuğla ve taş getirir.', ''],
  ['🐫', 'Kervanı izle', 'Kervan çıkarken ve dönerken kamera onu gösterir. Yoldayken solda yuvarlak düğmesi durur. "Dönünce yine gönder" düzeldi.', 'yer:kervan'],
  ['🔨', 'Binaların yerini değiştir', 'Binaya dokun, Taşı\'ya bas. Parmağınla sürükle ya da oklarla kare kare kaydır. Yeşil kareler uygun yerlerdir. Ücretsiz.', ''],
  ['👑', 'Kralı dokunarak yürüt', 'Krala dokun, sonra gideceği yere dokun: duvarı ve binaları dolanıp gider. Yürüme tuşu yalnız kral seçiliyken çıkar, haritada gezerken yanlışlıkla basılmaz.', ''],
  ['⚡', 'Kahraman güçleri canlandı', 'Savaşta düşmanlar buzla donuyor, gökten ok ve dev yumak yağıyor. Güç en kalabalık gruba kendisi gider, sonucu ekranda yazar.', 'yer:karakter'],
  ['🚩', 'Fetih haritası', '8. kaleden sonra ordunu dışarıdaki 20 bölgeye yolla. Aldığın her bölge sana kendiliğinden ürün gönderir, ordunu büyütür. Sınırdakileri düşmandan koru.', 'yer:fetih'],
  ['🤝', 'Haftalık aile hedefi', 'Her hafta ailece bir hedef. Pay herkesin krallığına göre ayrılır, küçük kale de büyük kale kadar katkı yapar. Üç sandık açılır.', 'yer:aile'],
  ['🔀', 'Binalarda yol seçimi', '10, 20 ve 30. seviyede her bina iki yoldan birini seçer: hızlı mı üretsin, pahalı mı satsın?', 'yer:yollar'],
  ['🌟', '25. kaleden sonrası doldu', 'Şövalye Kedi, Çini Atölyesi, Buz Mamutu, Kar Prensi, dördüncü inşaat ustası, Yıldız Okçusu, Fırtına Ejderi, Yıldız Kraliçesi ve üçlü at. 30. kaleden sonra bekleme de kısaldı.', 'yer:kale'],
  ['👷', 'Boş kedi kalmadı: ekipler', 'Binalarda yer bulamayan kediler dört ekipte çalışır: inşaatı hızlandırır, kapıyı korur, eksik ürünü toplar, konserve kazanır. Kimin nereye gideceğini sen seç.', 'yer:koy'],
  ['⚠', 'Güçlü akınlar artık tehlikeli', 'Ara sıra gerçekten güçlü bir ordu gelir. Hazırlanmazsan kapı kırılır, değerli malların çalınır. Sıradaki saldırıyı püskürtürsen yarısını geri alırsın.', 'yer:plan'],
  ['🐫', 'Kervan yenilendi', 'Tek ekranda yükle, şehrin aradığı üründen fazla kazan. Kafileyi yolda gör, istersen kendiliğinden yeniden çıksın.', 'yer:kervan'],
  ['⚔', 'Kahraman gücü tek hesap', 'Kart, kahraman sayfası ve sıralama artık aynı sayıyı gösteriyor. Kahramana dokun, gücün nasıl çıktığını gör.', 'yer:karakter'],
  ['📋', 'Menüde yeni yerler', 'Büyük Eserler, Yeni Krallık ve diyarlar, Nişanlar ve Projeler artık Menü\'nün Krallık sekmesinde.', 'yer:menu'],
  ['🦴', 'Balıktan kılçık çıkıyor', 'Balıkçı İskelesi artık depoya kılçık da yollar, balıklı yemekler pişerken kılçık verir. Kahraman güçlendirmenin kılçık bedeli de çok düştü.', 'bina:balikci'],
  ['🏪', 'Aile pazarı yenilendi', 'Vitrin baştan yapıldı. Sat, takas et ya da eksiğini iste; istersen ilanı tek kişiye özel ver.', 'yer:apazar'],
  ['💬', 'Aile sohbeti', 'Ailenle oyun içinde yazış, kedi çıkartması gönder, inşaatına yardım iste. Ortak oda ve kişiye özel odalar var.', 'yer:sohbet'],
  ['🎬', 'Savaş uyarıları canlandı', 'Saldırı kartı artık kısa bir sahneyle geliyor: kim geliyor, kaç kişi, hangi asker iyi gelir. Uçan düşmanda kimin vurabileceği resimlerle görünür.', ''],
  ['🏛', 'Büyük Eserler', '10. kaleden sonra biriken ürün ve konservenle beş dev eser yap. Her biri krallığının bir kuralını değiştirir.', 'yer:eser'],
  ['📅', 'Her günün bir konusu var', 'İnşaat, kahraman, ticaret, savaş, hasat, mutfak ve oyun günü. Beş gün damgası büyük sandığı açar.', 'yer:gunluk'],
  ['🦅', 'Saldırılar çeşitlendi', 'Gökten akın, sisli akın, kuşatma, soygun ve devler. Her birinin kuralı ve ödülü ayrı.', ''],
  ['💎', 'Cam Ocağı, Kuyumcu ve nişanlar', '11. ve 15. kalede açılır. Mücevherle altı Kraliyet Nişanı tak, bonusu hep kalsın.', 'yer:nisan'],
  ['🐾', 'Akıncı ve Büyücü Kedi', 'İki yeni asker, yeni sefer Kurt İni, üçüncü inşaat ustası. Kale sayfasında önünde ne var gör.', 'yer:kale'],
] };
// yönetici: sürüm yazısına 7 kez dokunarak açılır (sadece o telefonda)
const kisaS = (v) => { v = Math.floor(v || 0); return v >= 1e6 ? (v / 1e6).toFixed(1).replace('.0', '') + 'M' : v >= 1e4 ? Math.round(v / 1000) + 'B' : String(v); };
const KATLAR = [
  { id: 'hammadde', ad: 'Hammadde', ikon: '🪵', alt: 'Odun, taş, demir, kristal', img: 'img/m3/oduncu.webp', renk: '#7a9a3a', list: ['oduncu', 'tasocagi', 'demir', 'kereste', 'tugla', 'demirci', 'cam', 'kuyumcu', 'cini', 'kmaden', 'gozlem'] },
  { id: 'gida', ad: 'Gıda & Mutfak', ikon: '🥕', alt: 'Tarla, ahır, fırın, süthane', img: 'img/b-tarla.jpg', renk: '#d8862a', list: ['tarla', 'balikci', 'ahir', 'kumes', 'kasap', 'arici', 'bag', 'cay', 'meyve', 'degirmen', 'suthane', 'firin'] },
  { id: 'savas', ad: 'Savaş', ikon: '⚔️', alt: 'Kule, kışla, okçu, topçu', img: 'img/m3/kisla.webp', renk: '#c2412b', list: ['kule', 'kisla', 'okcu', 'topcu', 'revir', 'surlar', 'talimhane', 'karakol', 'gozcu', 'kusatma', 'salon', 'zindan'] },
  { id: 'koy', ad: 'Köy & Ticaret', ikon: '🏘️', alt: 'Kedi evi, pazar, banka, liman', img: 'img/m3/kedievi.webp', renk: '#3d8fd8', list: ['kedievi', 'yardimci', 'pazar', 'postane', 'vergid', 'hamam', 'banka', 'kervansaray', 'liman', 'akademi', 'iksir', 'terzi', 'anit'] },
];
const katOf = (t) => KATLAR.find((k) => k.list.includes(t))?.id;
// listede unutulan bina olmasın: B'de olup burada olmayanlar sona eklenir
for (const t of Object.keys(B)) if (!ORDER.includes(t) && !['keep', 'depo'].includes(t) && B[t].lv) ORDER.push(t);

function patch(a, b) {
  const an = a.childNodes, bn = b.childNodes;
  for (let i = 0; i < bn.length; i++) {
    const x = an[i], y = bn[i];
    if (!x) { a.appendChild(y.cloneNode(true)); continue; }
    if (x.nodeType !== y.nodeType || x.nodeName !== y.nodeName) { a.replaceChild(y.cloneNode(true), x); continue; }
    if (x.nodeType === 3) { if (x.nodeValue !== y.nodeValue) x.nodeValue = y.nodeValue; continue; }
    if (x.nodeType !== 1) continue;
    for (const at of [...x.attributes]) if (!y.hasAttribute(at.name)) x.removeAttribute(at.name);
    for (const at of [...y.attributes]) if (x.getAttribute(at.name) !== at.value) x.setAttribute(at.name, at.value);
    if ('disabled' in x) x.disabled = y.hasAttribute('disabled');
    patch(x, y);
  }
  while (an.length > bn.length) a.removeChild(a.lastChild);
}

import { EKIP } from './ekip.js?v=203';
import { CARSI_PANEL } from './aileCarsi.js?v=203';
import { sohbetAc, sohbetYeni } from './sohbet.js?v=203';
import { cloudUyeler, cloudUyeYaz } from './cloud.js?v=203';
export class Panels {
  constructor(game, sfx) {
    this.g = game; this.sfx = sfx; this.cur = null;
    this.el = $('sheet'); this.body = $('sh-body');
    $('sh-x').onclick = () => { this._mnGit = 0; this.close(); }; $('sh-back').onclick = () => this.back();
    $('sh-info').onclick = () => { const c = this.cur; if (!c || c.kind === 'kilavuz') return; this.open('kilavuz', panelKonu(c.kind, c.kind === 'bina' ? this.eco.byId(+c.arg) : null), true); };
    this.body.addEventListener('click', (e) => { let b = e.target.closest('[data-act]'); const dis = b?.parentElement?.closest('button[data-act]'); if (b?.dataset.act === 'kaynak' && dis) b = dis; if (b && !b.disabled) this.act(b.dataset.act, b.dataset.arg); });
    // elle miktar kutuları (pazar ve at arabası)
    this.body.addEventListener('input', (e) => {
      const t = e.target;
      if (t.id === 'yn-bas' || t.id === 'yn-msj') this._yg[t.id === 'yn-bas' ? 'bas' : 'msj'] = t.value;
      else if (t.id === 'mq-in') { const v = Math.floor(+t.value / MKT.lot) * MKT.lot; if (v >= MKT.lot) { this.mq = v; this.render(); } }
      else if (t.classList.contains('kay') && t.dataset.k) { const S = this.seferElle(); S[t.dataset.k] = +t.value; const sa = document.getElementById('or-alt'); if (sa) sa.innerHTML = sim(this.seferAlt(S)); t.style.setProperty('--d', t.value / t.max * 100 + '%'); const el = document.getElementById('as-n-' + t.dataset.k); if (el) { el.textContent = t.value; el.parentElement.classList.toggle('var', +t.value > 0); } }
      else if (t.dataset.kv) { const k = t.dataset.kv; (this.kvYuk ??= {})[k] = +t.value; t.style.setProperty('--d', t.value / t.max * 100 + '%'); const n = document.getElementById('kv-n-' + k), al = document.getElementById('kv-alt'); const kk = document.getElementById('kv-k-' + k); if (kk) { kk.textContent = kisaS(+t.value); kk.parentElement.style.setProperty('--d', t.value / t.max * 100 + '%'); } if (n) n.textContent = `${(+t.value).toLocaleString('tr-TR')} / ${Math.floor(this.eco.res[k]).toLocaleString('tr-TR')}`; if (al) al.innerHTML = sim(this.kvAlt()); }
      else if (t.dataset.gr) this.grKay(t);
      else if (t.id === 'ses-vol') { this.sfx.setVol(+t.value); }
      else if (t.classList.contains('yk-in')) { const cur = { ...(this.eco.cartLoadOf(this.cartSel)?.load || {}) }; cur[t.dataset.k] = Math.max(0, Math.floor(+t.value || 0)); this.cartSel = cur; }
    });
    this.body.addEventListener('change', (e) => { if (e.target.classList.contains('kf-say')) { const [b, i] = e.target.dataset.i.split(':'); if (this.eco.kalfaYaz(+b, +i, e.target.value)) { this.sfx.play('pop'); this.g.ui.save?.(); } const q = this.eco.kalfaOf(+b)?.L[+i]; if (q) e.target.value = q.n; } if (e.target.classList.contains('yk-in') || e.target.classList.contains('kay')) { this._typing = false; this.render(); } });
    this.body.addEventListener('toggle', (e) => { if (e.target.classList?.contains('nasil')) this._nasil = e.target.open; }, true);
    this.body.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.classList?.contains('kf-say')) e.target.blur(); });
    this.body.addEventListener('focusin', (e) => { if (e.target.classList?.contains('kf-say')) e.target.select(); if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) this._typing = true; });
    this.body.addEventListener('focusout', (e) => { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) { this._typing = false; this.render(); } });
    setInterval(() => { if (this.cur && !this._typing && !this.el.classList.contains('hidden')) this.render(); }, 500);
  }
  get eco() { return this.g.eco; }
  open(kind, arg, back) { if (this.g?.alan?.yanBolum && (kind !== 'ada' || arg !== 'duz')) this.g.alan.kapat(); if (kind === 'ada' && arg !== 'duz' && this.eco.adaAcik()) return this.adAc(); if (kind === 'tombala' && arg !== 'duz' && this.eco.tombAcik()) return this.tbAc(); if (kind === 'podyum' && arg !== 'duz') return this.pdAc(); if (kind === 'cark' && arg !== 'duz') return this.ckAc(); if (kind === 'esir') return this.esAc(); if (kind === 'ejder') return this.ejAc(); if (kind === 'gucyolu') this._ligB = null; if (kind === 'kazi' && arg !== 'duz' && this.eco.kaziAcik()) return this.kzAc(); if (kind === 'minik' && arg !== 'duz' && this.eco.mnAcik()) return this.mnAc(); if (kind === 'gar') this.grS = null; if (kind === 'tamharita') { (this.eco.w.mnGor ??= {}).tamharita = 1; const mnu = this.cur?.kind === 'menu'; this.close(); return haritaAc(this.g, { bitince: (git) => mnu && !git && this.open('menu') }); } if (kind === 'akvaryum' && this.eco.akv) { (this.eco.w.mnGor ??= {}).akvaryum = 1; const mnu = this.cur?.kind === 'menu'; this.close(); return akvaryumAc(this.g && { game: this.g, sfx: this.sfx, ui: this.g.ui, bitince: () => mnu && this.open('menu') }); } if (YENI_MENU.includes(kind) && !this.eco.w.mnGor?.[kind]) (this.eco.w.mnGor ??= {})[kind] = 1; if (kind === 'sohbet') return sohbetAc(arg); if (kind === 'apazar') { this._apz = null; this.pz = null; } this.tkSira = null; this._esArg = null; if (kind === 'aile') this._aile = null; if (kind === 'album') { this.krSeri = null; this._krA = null; } if (kind === 'ada') this._ad = null; if (kind === 'podyum') { this._pd = null; this._pdF = null; this.pdDuz = 0; } if (kind === 'siralama' && arg) this.siraTab = arg; if (kind === 'duello') this._duelSonuc = null; if (!back) { if (this.cur && this.cur.kind !== kind) (this.stack ??= []).push(this.cur); else if (!this.cur) this.stack = []; } if (kind === 'siralama' && !back) this._board = null; if (kind === 'menu') { if (!back && !this._mnGit) this.mnKay = 0; this._mnGit = 0; } if (kind === 'insa') { this.insaTab = arg === 'yuksel' ? 'yuksel' : 'yeni'; this.insaKat = arg && arg !== 'yuksel' ? katOf(arg) || null : null; this.insaKilit = false; } this.cur = { kind, arg }; document.body.classList.add('panel-acik'); this.el.classList.remove('hidden'); this.el.classList.remove('in'); void this.el.offsetWidth; this.el.classList.add('in'); this.body.scrollTop = 0; this.render(); this.sfx.play('pop');
    if (kind === 'insa' && arg) setTimeout(() => document.getElementById('ins-' + arg)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 280); }
  back() { const p = this.stack?.pop(); if (p) this.open(p.kind, p.arg, true); else this.close(); }
  vAkvaryum() {
    const e = this.eco, c = e.akvBedel(), ac = e.akvAcik(); return ['Akvaryum', `<div class="oc-sahne aq-tani"><img src="img/akv/zemin.webp" alt=""><img class="b1" src="img/akv/japon.webp" alt=""><img class="b2" src="img/akv/lepistes.webp" alt=""><img class="b3" src="img/akv/melek.webp" alt=""></div><div class="sec"><b>Kendi akvaryumun olsun</b><p class="desc">Balıkları besle, camını sil, yavrularını büyüt. Mutlu balık inci biriktirir. İnciyle anahtar, kahraman parçası, hızlandırma ve kraliyet altını alırsın.</p><div class="costs">${this.cost(c)}</div><button class="btn buyuk" data-act="akv-kur" ${ac && e.canAfford(c) ? '' : 'disabled'}>${ac ? 'Akvaryumu kur' : `${AKV_KALE}. kalede açılır`}</button></div>`];
  }
  close() { this.cur = null; this.stack = []; document.body.classList.remove('panel-acik'); this.el.classList.add('hidden'); }
  cost(c, mult = 1) {
    // v127: istenen miktar depo sınırını aşıyorsa uyarır (yoksa oyuncu hiç ulaşamayacağı sayıyı bekler)
    const asan = Object.entries(c).filter(([k, v]) => k !== 'konserve' && RES[k] && Math.ceil(v * mult) > this.eco.capOf(k) && this.eco.elde(k) < Math.ceil(v * mult)).map(([k]) => `${this.eco.capOf(k).toLocaleString('tr-TR')} ${RES[k].ad.toLowerCase()}`);
    const ekA = this.ekArg(c, mult); return (Object.entries(c).map(([k, v]) => { const n = Math.ceil(v * mult), ok = this.eco.elde(k) >= n, al = !ok && ekA && k !== 'konserve'; return `<span class="cost ${ok ? '' : 'eksik'}" data-act="${al ? 'eksik' : 'kaynak'}" data-arg="${al ? ekA : k}" role="button"><img src="${RES[k].img}">${n}</span>`; }).join('') || '<span class="cost">Bedava</span>')
      + (asan.length ? `<small class="depo-uyari" data-act="ac" data-arg="depo" role="button">⚠ Depon en çok ${asan.join(', ')} alıyor; bu kadarını biriktirmek için önce Depoyu yükselt ›</small>` : '');
  }
  odulYazi(r) { return Object.entries(r || {}).filter(([, v]) => v).map(([k, v]) => k === 'anahtar' ? `${v} 🗝 anahtar (Karakterler'de sandık açar)` : k === 'parca' ? `${v} kahraman parçası` : `${v} ${/^\d/.test(ITEMS[k]?.ad || '') ? 'adet ' : ''}${(ITEMS[k] || RES[k])?.ad?.toLowerCase() || k}`).join(', '); }
  odul(r) {
    return Object.entries(r).map(([k, v]) => {
      if (k.startsWith('p:')) { const H = HEROES[k.slice(2)]; return `<span class="cost"><img class="yuv" src="${H.img}">${v} parça</span>`; }
      const I = ITEMS[k] || RES[k]; return `<span class="cost"><img src="${I.img}">${v}${ITEMS[k] && k !== 'h5' && k !== 'h60' ? '' : ''}</span>`;
    }).join('');
  }
  render() {
    const c = this.cur; if (!c) return;
    let title = '', html = ''; this.el.classList.toggle('mn-tam', ['menu', 'insa', 'kale', 'canta'].includes(c.kind));
    if (c.kind === 'insa') [title, html] = this.vInsa();
    else if (c.kind === 'kale') [title, html] = this.vKale();
    else if (c.kind === 'proje') [title, html] = ['İnşaat ve projeler', this.vProjeler(true)];
    else if (c.kind === 'depo') [title, html] = this.vBina(this.eco.list('depo')[0].id);
    else if (c.kind === 'tezgah') [title, html] = ['Tezgah', '<p class="desc">Farelerden düşen kılçıkları yeşil kareye bırak. Yavru kediler alır, karşılığında konserve öder. Yardımcı Kedi Evi kurarsan kılçıkları onlar da toplar.</p>'];
    else if (c.kind === 'bolge') [title, html] = this.vBolge(c.arg);
    else if (c.kind === 'gunluk') [title, html] = this.vGunluk();
    else if (c.kind === 'sefer') [title, html] = this.vSefer();
    else if (c.kind === 'tuccar') [title, html] = this.vTuccar();
    else if (c.kind === 'giris') [title, html] = this.vGiris();
    else if (c.kind === 'av') [title, html] = this.vAv(c.arg);
    else if (c.kind === 'etkinlik') [title, html] = this.vEtkinlik();
    else if (c.kind === 'siparis') [title, html] = this.vSiparis();
    else if (c.kind === 'menu') [title, html] = this.vMenu();
    else if (c.kind === 'kule') [title, html] = this.vKule();
    else if (c.kind === 'siralama') [title, html] = this.vSiralama();
    else if (c.kind === 'krallik') [title, html] = this.vKrallik();
    else if (c.kind === 'cark') [title, html] = this.vCark();
    else if (c.kind === 'ziyafet') [title, html] = this.vZiyafet();
    else if (c.kind === 'koy') [title, html] = this.vKoy();
    else if (c.kind === 'ziyaret') [title, html] = this.vZiyaret(c.arg);
    else if (c.kind === 'duello') [title, html] = this.vDuello(c.arg);
    else if (c.kind === 'canta') [title, html] = this.vCanta();
    else if (c.kind === 'hamal') [title, html] = this.vHamal();
    else if (c.kind === 'tgemi') [title, html] = this.vTgemi();
    else if (c.kind === 'hazine') [title, html] = this.vHazine();
    else if (c.kind === 'sezon') [title, html] = this.vSezon();
    else if (c.kind === 'seviye') [title, html] = this.vSeviye();
    else if (c.kind === 'admin') [title, html] = this.vAdmin();
    else if (c.kind === 'terhis') [title, html] = this.vTerhis();
    else if (c.kind === 'hikaye') [title, html] = this.vHikaye();
    else if (c.kind === 'sus') [title, html] = this.vSus(c.arg);
    else if (c.kind === 'kilavuz') [title, html] = this.vKilavuz(c.arg);
    else if (c.kind === 'butce') [title, html] = this.vButce();
    else if (c.kind === 'kervan') [title, html] = this.vKervan();
    else if (c.kind === 'ustalik') [title, html] = this.vUstalik();
    else if (c.kind === 'oyunlar') [title, html] = this.vOyunlar();
    else if (c.kind === 'nisan') [title, html] = ['🎖 Kraliyet Nişanları', this.nisanKart() + (this.eco.lvOf('kuyumcu') ? '' : `<div class="sec"><small>Nişan yapmak için Kuyumcu binası gerekir. Kuyumcu 15. kalede açılır, mücevheri de orada işlenir.</small></div>`)];
    else if (c.kind === 'efsaneyolu') { [title, html] = this.vEfsaneYolu(); setTimeout(() => this.eyKay(), 0); }
    else if (c.kind === 'album') [title, html] = this.vAlbum();
    else if (c.kind === 'kayipzindan') [title, html] = this.vKayipZindan();
    else if (c.kind === 'kazi') [title, html] = this.vKazi();
    else if (c.kind === 'minik') [title, html] = this.vMinik();
    else if (c.kind === 'ada') [title, html] = this.vAda();
    else if (c.kind === 'tombala') [title, html] = this.vTombala();
    else if (c.kind === 'podyum') [title, html] = this.vPodyum();
    else if (c.kind === 'yilbasi') [title, html] = this.vYilbasi();
    else if (c.kind === 'kalfa') [title, html] = this.vKalfa();
    else if (c.kind === 'akvaryum') [title, html] = this.vAkvaryum();
    else if (c.kind === 'gar') [title, html] = this.vGar();
    else if (c.kind === 'turist') [title, html] = this.vTurist();
    else if (c.kind === 'tatil') [title, html] = this.vTatil();
    else if (c.kind === 'gucyolu') [title, html] = this.vGucYolu();
    else if (c.kind === 'run') [title, html] = this.vRun();
    else if (c.kind === 'yildizh') [title, html] = this.vYildizH();
    else if (c.kind === 'ocak') [title, html] = this.vOcak();
    else if (c.kind === 'eser') [title, html] = this.vEser(c.arg);
    else if (c.kind === 'kgunluk') [title, html] = this.vKgunluk();
    else if (c.kind === 'fetih') [title, html] = this.vFetih();
    else if (c.kind === 'yollar') [title, html] = this.vYollar();
    else if (c.kind === 'plan') [title, html] = this.vPlan();
    else if (c.kind === 'ittifak') [title, html] = this.vIttifak();
    else if (c.kind === 'apazar') [title, html] = this.vApazar();
    else if (c.kind === 'yenilik') [title, html] = this.vYenilik();
    else if (c.kind === 'basarim') [title, html] = this.vBasarim();
    else if (c.kind === 'harita') [title, html] = this.vHarita();
    else if (c.kind === 'kostum') [title, html] = this.vKostum();
    else if (c.kind === 'festival') [title, html] = this.vFestival();
    else if (c.kind === 'ayarlar') [title, html] = this.vAyarlar();
    else if (c.kind === 'aile') [title, html] = this.vAile();
    else if (c.kind === 'karakter') [title, html] = c.arg ? this.vKarakter(c.arg) : this.vKarakterler();
    else if (c.kind === 'bina') { const b = this.eco.byId(+c.arg); if (!b) return this.close(); [title, html] = this.vBina(b.id); }
    simYaz($('sh-title'), title); html = this.ekDugme(sim(html)); $('sh-back').classList.toggle('hidden', !this.stack?.length); $('sh-info').classList.toggle('hidden', c.kind === 'kilavuz');
    if (html !== this._last) {
      // aynı paneldeyken sadece değişen yazı/özellikleri güncelle: görseller yeniden yüklenmez, ekran yanıp sönmez
      const same = this._key === c.kind + ':' + c.arg;
      if (same && this.body.firstChild) { const t = document.createElement('div'); t.innerHTML = html; patch(this.body, t); }
      else this.body.innerHTML = html;
      for (const t of this.body.querySelectorAll('.kf-say')) { const v = t.getAttribute('value'); if (t.value !== v && t !== document.activeElement) t.value = v; }
      for (const t of this.body.querySelectorAll('input[data-kv]')) { const v = t.getAttribute('value'); if (t.value !== v && !t.matches(':active')) t.value = v; } // kaydırıcının topuzu sayıyla aynı yerde dursun
      this._last = html; this._key = c.kind + ':' + c.arg; if (c.kind === 'menu') this.mnYerles(!same);
      this.ynKutu();
    }
  }

  // ---------------- İnşa menüsü
  yanUst() { this.body.scrollTop = 0; const l = this.body.querySelector('.mn-l'); if (l) l.scrollTop = 0; }
  // v201: menüyle aynı düzen: solda bölümler, sağda satırlar
  yanSayfa(L, icerik) { return `<nav class="mn-yan" aria-label="Bölümler">${L.map((x) => x === '-' ? '<hr>' : `<button class="${x.sec ? 'secili' : ''}" data-act="${x.act}" data-arg="${x.arg}"><img src="${x.img}" alt=""><span>${x.ad}</span><i class="${x.n ? 'nokta' : x.iyi ? 'nokta yeni' : 'yok'}">${x.n || ''}</i></button>`).join('')}</nav><div class="mn-l">${icerik}</div>`; }
  vInsa() {
    const e = this.eco, now = Date.now(), need = new Set((e.ageReq()?.rows || []).filter((x) => !x.ok).map((x) => x.t)), kur = (k, f) => k.list.filter((t) => e.canBuild(t).ok && (!f || need.has(t))).length;
    if (!KATLAR.some((k) => k.id === this.insaKat)) this.insaKat = (KATLAR.find((k) => kur(k, 1)) || KATLAR.find((k) => kur(k)) || KATLAR[0]).id;
    const kat = KATLAR.find((k) => k.id === this.insaKat), yeni = (this.insaTab || 'yeni') === 'yeni', kaleSet = new Set((e.ageReq()?.rows || []).find((x) => x.hepsi)?.eksik || []);
    // yükseltilebilir binalar: önce şimdi yükseltilebilenler, sonra en yakın olanlar
    const ups = e.w.bld.filter((b) => b.lv >= 1).map((b) => ({ b, c: e.canUpgrade(b), L: b.lv < e.maxLv(b.t) ? LV.info(b.t, b.lv + 1) : null })).filter((x) => x.L || x.b.until).sort((x, y) => (y.c.ok - x.c.ok) || (kaleSet.has(y.b.id) - kaleSet.has(x.b.id)) || (x.b.lv - y.b.lv)), nOk = ups.filter((x) => x.c.ok && !x.b.until).length;
    const ust = `<div class="in-ozet"><span>Boş işçi <b>${Math.max(0, e.pop - e.used)}</b></span><span>Kale <b>${castleName(e.w.castle)}</b></span></div>`, rozet = '<i class="in-kale">Kale için</i>'; let h = ust;
    if (yeni) {
      const kart = (t) => { const d = B[t], ok = e.canBuild(t), n = e.list(t).length, hl = this.cur?.arg === t; return `<div class="mn-s in-s ${hl ? 'vurgu' : ''} ${ok.ok ? '' : 'yok'}" id="ins-${t}"><img src="${d.img}" alt=""><div><b>${d.ad}${n ? ` <em>×${n}</em>` : ''}${need.has(t) ? rozet : ''}</b><small>${WHAT[t]}${t === 'kedievi' ? ` (+${d.pop[0]} işçi)` : ''}</small></div>${ok.ok ? `<button class="btn kucuk2 mn-yap" data-act="kur" data-arg="${t}">Kur</button>` : ''}<div class="in-b"><div class="costs">${this.cost(e.buildCost(t))}<span class="cost"><img src="img/r-saat.png">${fmtTime(d.lv[0].time)}</span></div>${ok.ok ? '' : `<small class="why">${ok.why}</small>`}</div></div>`; };
      const acik = kat.list.filter((t) => !(B[t].castle > e.w.castle)), kilit = kat.list.filter((t) => B[t].castle > e.w.castle).sort((x, y) => B[x].castle - B[y].castle), ok = acik.filter((t) => e.canBuild(t).ok).sort((x, y) => need.has(y) - need.has(x)), dolu = (t) => e.list(t).length && /^(Zaten var|En çok)/.test(e.canBuild(t).why || ''), var1 = acik.filter(dolu), yok = acik.filter((t) => !e.canBuild(t).ok && !dolu(t)).sort((x, y) => need.has(y) - need.has(x));
      // kurulmuş olanlar: bedel yazmaz, dokununca binaya gider
      const hazir = (t) => { const L = e.list(t), n = L.length, mx = Math.max(...L.map((b) => b.lv)); return `<div class="mn-s ${this.cur?.arg === t ? 'vurgu' : ''}" id="ins-${t}"><button data-act="git-bina" data-arg="${L[0].id}"><img class="in-kucuk" src="${B[t].img}" alt=""><span><b>${B[t].ad}</b><small>${n > 1 ? `${n} tane, en yükseği ${mx}. seviye` : mx ? `${mx}. seviye` : 'Yapılıyor'}</small></span><em>›</em></button></div>`; };
      const ac = this.insaKilit || kilit.includes(this.cur?.arg);
      h += (ok.length ? `<h4>Şimdi kurabilirsin</h4><section>${ok.map(kart).join('')}</section>` : '') + (yok.length ? `<h4>Şimdilik kurulamaz</h4><section>${yok.map(kart).join('')}</section>` : '') + (var1.length ? `<h4>Kurdukların</h4><section>${var1.map(hazir).join('')}</section>` : '') + (kilit.length ? `<button class="mn-kilit" data-act="insa-kilit" aria-expanded="${!!ac}"><span>Yakında açılacak</span><b>${kilit.length}</b><em>${ac ? '⌃' : '⌄'}</em></button>${ac ? `<section>${kilit.map(kart).join('')}</section>` : ''}` : '');
    } else {
      // aynı binalar aynı seviyedeyse tek satırda toplanır; düğme sıradakini yükseltir
      const G = []; for (const x of ups) { const k = x.b.until ? 'u' + x.b.id : `${x.b.t}:${x.b.lv}:${x.c.ok}:${kaleSet.has(x.b.id)}`, v = G.find((q) => q.k === k); if (v) v.n++; else G.push({ ...x, k, n: 1 }); }
      const satir = ({ b, c, L, n }) => `<div class="mn-s in-s ${c.ok || b.until ? '' : 'yok'}"><img src="${B[b.t].img}" alt="" data-act="bina-goster" data-arg="${b.id}" role="button" aria-label="Haritada göster"><div data-act="git-bina" data-arg="${b.id}" role="button"><b>${B[b.t].ad}${n > 1 ? ` <em>×${n}</em>` : ''}</b>${b.until ? `<small>${b.bitti ? 'Bitti, dokunup tamamla' : `Seviye ${b.lv + 1} yapılıyor, ${fmtTime((b.until - now) / 1000)} kaldı`}</small>` : `<small>Seviye ${b.lv} → ${b.lv + 1}</small>`}</div>${c.ok && !b.until ? `<button class="btn kucuk2 mn-yap" data-act="yukselt" data-arg="${b.id}">Yükselt</button>` : '<em class="in-ok">›</em>'}${b.until ? '' : `<div class="in-b"><div class="costs">${this.cost(L.cost)}<span class="cost"><img src="img/r-saat.png">${fmtTime(L.time)}</span></div>${c.ok ? '' : `<small class="why">${c.why}</small>`}</div>`}</div>`;
      const bol = (ad, f) => { const Q = G.filter(f); return Q.length ? `<h4>${ad}</h4><section>${Q.map(satir).join('')}</section>` : ''; };
      h += bol('Sürüyor', (x) => x.b.until) + bol('Önce bunlar: kale için gerekli', (x) => x.c.ok && !x.b.until && kaleSet.has(x.b.id)) + bol('Şimdi yükseltebilirsin', (x) => x.c.ok && !x.b.until && !kaleSet.has(x.b.id)) + bol('Bekleyenler', (x) => !x.c.ok && !x.b.until) + (G.length ? '' : '<section><p class="in-bos">Henüz yükseltilecek bina yok.</p></section>') + '<button class="btn ikincil" data-act="ac-menu" data-arg="proje">Hepsini birlikte yükselt</button>';
    }
    const IK = { hammadde: 'img/y/is-odun.webp', gida: 'img/gn-hasat.png', savas: 'img/mn/ordu.webp', koy: 'img/sim/evcik.webp' };
    return ['İnşa et', this.yanSayfa([...KATLAR.map((k) => ({ act: 'insa-kat', arg: k.id, img: IK[k.id], ad: k.ad.replace(' & ', '<br>').replace('Hammadde', 'Ham<br>madde'), sec: yeni && kat.id === k.id, n: kur(k) })), '-', { act: 'insa-tab', arg: 'yuksel', img: 'img/sim/cekic.webp', ad: 'Yükselt', sec: !yeni, n: nOk }], h)];
  }

  vHamal() {
    const e = this.eco, h = e.w.hamal, now = Date.now(), K = e.hamalKosul(), on = e.hamalAktif(now);
    const got = h && Object.entries(h.got || {}).filter(([, n]) => n > 0);
    let x = `<div class="hamal-kart ${on ? 'on' : ''}"><img src="img/hamal.jpg" alt=""><div><b>Hamal Kedi</b><small>${on ? `🎒 Çalışıyor · <b>${fmtTime((h.until - now) / 1000)}</b> kaldı` : 'Sırtında koca çantası, yanında iki muhafız'}</small></div></div>
      <p class="desc">Sen oyunda <b>yokken</b> binalar dolunca gelir, ürünleri toplayıp <b>depoya</b> taşır. Böylece üretim durmaz. ${HAMAL.saat} saat çalışır, sonra yorulup gider; yeniden çağırman gerekir. Depo doluysa taşıyamaz.</p>`;
    if (on) {
      x += `<div class="sec"><b>Muhafızlar</b><div class="hamal-esc">${Object.entries(h.escort).map(([k, n]) => `<span><img src="${UNITS[k].img}">${n} ${UNITS[k].ad}</span>`).join('')}</div><small>İş bitince orduna geri dönerler.</small></div>
        <div class="sec"><b>Şimdiye kadar taşıdı: ${h.n} ürün</b>${got.length ? `<div class="costs">${got.map(([k, n]) => `<span class="cost"><img src="${RES[k].img}">${n}</span>`).join('')}</div>` : '<small>Henüz bir şey dolmadı. Oyundan çıkınca çalışmaya başlar.</small>'}</div>`;
      return ['Hamal Kedi', x];
    }
    if (!K.kale) return ['Hamal Kedi', x + `<div class="sec"><small class="why">🔒 Kale ${HAMAL.castle}. seviyede gelir. Kaleni yükselt!</small></div>`];
    x += `<div class="sec"><b>Pazar yolundan gelmesi için lazım</b><div class="hamal-sart">${K.rows.map((r) => `<div class="hs ${r.ok ? 'var' : 'eksik'}" ${r.ok ? '' : `data-act="kaynak-git" data-arg="${r.k}"`}><img src="${RES[r.k].img}"><span>${RES[r.k].ad}</span><b>${Math.min(r.have, r.n)}/${r.n}</b>${r.ok ? '✅' : '<i>Üret ›</i>'}</div>`).join('')}
      <div class="hs ${K.esc.ok ? 'var' : 'eksik'}" ${K.esc.ok ? '' : 'data-act="ac-menu" data-arg="sefer"'}><img src="img/i-ordu.png"><span>Muhafız asker</span><b>${Math.min(K.esc.have, K.esc.n)}/${K.esc.n}</b>${K.esc.ok ? '✅' : '<i>Eğit ›</i>'}</div></div>
      <button class="btn hamal-btn" data-act="hamal-kirala" ${K.ok ? '' : 'disabled'}>🎒 Hamalı çağır · ${HAMAL.saat} saat</button>
      ${h?.kez ? `<small>Daha önce ${h.kez} kez çağırdın. Son seferde ${h.n} ürün taşıdı.</small>` : ''}</div>`;
    return ['Hamal Kedi', x];
  }

  vKilavuz(acik) {
    return ['📘 Oyun kılavuzu', `<p class="desc">Bir konuya dokun, aç. Her sayfanın üstündeki <b>?</b> düğmesi de seni ilgili konuya getirir.</p>${KONULAR.map(([id, ikon, ad, f]) => `<details class="kl" ${id === acik ? 'open' : ''} data-k="${id}"><summary><span>${ikon}</span>${ad}</summary><div class="kl-ic">${f(this.eco)}</div></details>`).join('')}`];
  }
  vHazine() {
    const e = this.eco, H = e.hzn, cap = e.konserveCap(), k = Math.min(1, (e.res.konserve || 0) / cap), sonraki = e.hazineMaliyet(H.lv);
    return ['💰 Hazine ve bütçe', `<div class="hazine-kart"><img src="img/i-hazine.png" alt=""><div><small>Kraliyet Hazinesi</small><b>${H.lv}. seviye</b><span>Kalıcı +%${(H.lv * HAZINE.bonus * 100).toFixed(1)} üretim ve ordu gücü</span></div></div>
      <div class="sec"><b>🪙 Kasa</b><div class="pbar ${k > .97 ? 'kirmizi' : ''}"><i style="width:${k * 100}%"></i></div><small>${Math.floor(e.res.konserve).toLocaleString('tr-TR')} / ${cap.toLocaleString('tr-TR')} konserve. ${e.w.kasaMuh > Date.now() ? `<b>Fazlasını harcamak için ${fmtTime((e.w.kasaMuh - Date.now()) / 1000)} süren var.</b> ` : ''}Kasaya sığmayan konserve kaybolmaz, Kraliyet Hazinesi'ne akar. Kasa; kale büyüdükçe ve her Banka seviyesiyle (+%10) genişler.</small></div>
      <div class="sec"><b>Sonraki hazine seviyesi</b><div class="pbar"><i style="width:${H.lv >= HAZINE.max ? 100 : Math.min(100, H.fon / sonraki * 100)}%"></i></div><small>${H.lv >= HAZINE.max ? 'Hazine dolu: en yüksek seviye!' : `${Math.floor(H.fon).toLocaleString('tr-TR')} / ${sonraki.toLocaleString('tr-TR')} konserve`} · bugüne kadar ${kisaS(H.top)} aktı</small>
        ${(e.res.konserve || 0) >= 1000 && H.lv < HAZINE.max ? `<button class="btn ikincil" data-act="hazine-bagis">🪙 Kasadan %25 bağışla (${kisaS(e.res.konserve * .25)})</button>` : ''}</div>
      <button class="btn" data-act="ac-menu" data-arg="butce">⚖️ Bütçe ve vergi</button>`];
  }
  vButce() {
    const e = this.eco, B0 = e.butce, O = e.w.butceOnce, V0 = e.w.vergi || 'orta', K = e.karliBinalar(), m = e.maasSaatlik();
    let h = `<div class="sec"><b>📊 Bu hafta</b><div class="butce-izgara"><div><small>Gelir</small><b class="iyi">+${kisaS(B0.gelir)}</b></div><div><small>Gider</small><b class="kotu">−${kisaS(B0.gider)}</b></div><div><small>Hazineye</small><b>${kisaS(B0.hazine || 0)}</b></div></div>
      ${O ? `<small>Geçen hafta: +${kisaS(O.gelir)} gelir, −${kisaS(O.gider)} gider</small>` : ''}${m ? `<small class="kotu">⚠ Fazla asker maaşı: saatte ${m} konserve</small>` : ''}</div>
      <div class="sec"><b>⚖️ Vergi oranı</b><div class="vergi-sec">${Object.entries(VERGI).map(([k, v]) => `<button class="${V0 === k ? 'secili' : ''}" data-act="vergi" data-arg="${k}"><span>${v.ikon}</span><b>${v.ad}</b><small>${v.yazi}</small></button>`).join('')}</div></div>
      <div class="sec"><b>🏆 En kârlı binalar</b>${K.length ? K.map(([t, v]) => `<div class="kar-row"><img src="${B[t].img}" alt=""><span>${B[t].ad}</span><b>≈ ${Math.round(v)} konserve/dk</b></div>`).join('') : '<small>İşçisi olan üretim binası yok.</small>'}<small>Ürünlerin pazar değeri üzerinden hesaplanır.</small></div>`;
    return ['⚖️ Krallık bütçesi', h];
  }
  vOyunlar() {
    const e = this.eco, now = Date.now(), R = e.w.miniRekor || {};
    return ['🎮 Mini oyunlar', `<p class="desc">Oyununu seç. Ödül yarım saatte bir verilir, arada antrenman yapabilirsin.</p>` + Object.entries(OYUNLAR).map(([id, O]) => { const h = e.miniHazir(id, now), kal = e.miniAra(now) - (now - ((e.w.mini || {})[id] || 0));
      return `<div class="mo-kart mo-${id}"><div><b>${O.ad}</b><small>${O.yazi}</small><small class="mo-rek">${(id === 'yemek' ? e.w.sef?.rekor : R[id]) ? `Rekorun ${id === 'yemek' ? e.w.sef.rekor : R[id]} · ` : ''}${id === 'yemek' && e.w.sef?.parca ? `📜 ${e.w.sef.parca}/5 · ` : ''}${O.esik[0]} puanda parça, ${O.esik[1]} puanda anahtar</small></div><button class="btn ${h ? '' : 'ikincil'}" data-act="mini" data-arg="${id}">${h ? '▶ Oyna' : 'Antrenman'}</button>${h ? '' : `<small class="mo-bekle">Ödül ${fmtTime(kal / 1000)} sonra</small>`}</div>`; }).join('')];
  }
  // balık oyununun giriş ekranındaki olta kartı ve defter (oyunlar.js çağırır)
  balikOlta() {
    const e = this.eco, lv = e.w.balik?.olta || 0, son = lv >= OLTA.length - 1, c = son ? null : oltaUcret(lv);
    return sim(`<img src="img/mo/olta${lv}.webp" alt=""><div><b>${OLTA[lv]}</b><small>${lv ? `İp %${lv * 7} sağlam, balık %${lv * 8} hızlı` : 'Geliştir: ip sağlamlaşır, büyük balık gelir'}</small>${son ? '<small>En iyi olta sende!</small>' : `<div class="costs">${this.cost(c)}</div>`}</div>${son ? '' : `<button class="btn kucuk2" data-m="olta" ${e.canAfford(c) ? '' : 'disabled'}>⬆ Geliştir</button>`}`);
  }
  oltaYap() {
    const e = this.eco, D = (e.w.balik ??= { d: {}, olta: 0 }), c = oltaUcret(D.olta || 0); if ((D.olta || 0) >= OLTA.length - 1 || !e.canAfford(c)) return false;
    e.pay(c, 'Olta'); D.olta = (D.olta || 0) + 1; this.sfx.play('levelup'); this.g.ui.save?.(); return true;
  }
  balikSay() { const D = this.eco.w.balik?.d || {}, L = BALIK.filter((b) => !b.cizme); return `${L.filter((b) => D[b.ad]).length}/${L.length}`; }
  balikDefter() {
    const D = this.eco.w.balik || { d: {}, olta: 0 }, lv = D.olta || 0, kg = (k) => (k < 1 ? Math.round(k * 1000) + ' g' : k.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' kg');
    return `<div class="bd-izgara">${BALIK.filter((b) => !b.cizme).map((b) => { const x = D.d[b.ad]; return `<div class="${x ? '' : 'yok'}">${this.balikSvg(b, !!x)}<b>${x ? b.ad : '???'}</b><small>${x ? (x.kg ? kg(x.kg) : `${x.n} kez`) : lv < (b.olta || 0) ? `${OLTA[b.olta]} ister` : b.uzak >= .6 ? 'Derin suda' : b.uzak >= .3 ? 'Orta suda' : 'Kıyıda'}</small>${x ? `<i>×${x.n}</i>` : ''}</div>`; }).join('')}</div>`;
  }
  balikSvg(b, acik) { return `<img src="img/mo/${b.r}.webp" alt="" loading="lazy" ${acik ? '' : 'class="golge"'}>`; }
  vKgunluk() {
    const L = this.eco.w.kgunluk || [];
    return ['📖 Kralın günlüğü', L.length ? `<div class="gunluk-liste">${L.map((x) => { const d = new Date(x.t); return `<div class="gl"><span>${x.ikon}</span><div><b>${x.yazi}</b><small>${d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })} ${d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</small></div></div>`; }).join('')}</div>` : '<div class="sec"><small>Günlük henüz boş: krallığında önemli bir şey olunca buraya yazılır.</small></div>'];
  }
  vIttifak() {
    const A = this._itt, e = this.eco, now = Date.now(), wk = weekNo(now), acik = ittifakAktif(now);
    if (!A || A.loading) { if (!A) { this._itt = { loading: true }; loadIttifak().then((r) => { this._itt = r; if (this.cur?.kind === 'ittifak') this.render(); }); } return ['⚔ İttifak savaşı', '<div class="sec"><small>Yükleniyor…</small></div>']; }
    if (A.error) return ['⚔ İttifak savaşı', `<div class="sec"><small>${A.error}</small></div>`];
    const b = A.boss, buHafta = b?.week === wk, max = buHafta ? b.max : A.can, hp = buHafta ? b.hp : max, L = Object.entries((buHafta ? b : {}).hits || {}).sort((x, y) => y[1] - x[1]), cd = Math.max(0, (e.w.ittVur || 0) + ITT_CD - now);
    let h = `<div class="sec aile-canavar ${hp <= 0 ? 'olu' : ''}"><img src="img/d-kurtkral.jpg" alt=""><b>Kurt Ordusu</b><div class="pbar kirmizi"><i style="width:${Math.max(0, hp / max * 100)}%"></i></div><small>${hp <= 0 ? 'Yenildi! 🎉' : `Can ${Math.max(0, hp).toLocaleString('tr-TR')} / ${max.toLocaleString('tr-TR')}`}</small></div>
      <p class="desc">Her hafta sonu (Cumartesi–Pazar) bütün aile aynı düşman ordusuna saldırır. 2 saatte bir vurabilirsin. Savaş bitince herkes katkısına göre ödül alır; en çok vuran ilk 2'ye ekstra anahtar!</p>`;
    if (acik && hp > 0) h += cd ? `<button class="btn" disabled>⏳ Ordun dinleniyor: ${fmtTime(cd / 1000)}</button>` : '<button class="btn buyuk" data-act="itt-vur">⚔ Saldır</button>';
    else if (!acik) h += '<small>Savaş Cumartesi başlar.</small>';
    if (b && e.w.ittOdul !== b.week && b.hits?.[A.me] && (!acik || b.week !== wk || b.hp <= 0)) h += '<button class="btn buyuk" data-act="itt-odul">🎁 Ödülü al</button>';
    if (L.length) h += `<div class="sec"><b>Katkı sıralaması</b>${L.map(([u, v], i) => `<div class="kar-row"><span>${['🥇', '🥈', '🥉'][i] || i + 1}</span><span>${b.names?.[u] || 'Kedi'}${u === A.me ? ' (sen)' : ''}</span><b>${v.toLocaleString('tr-TR')}</b></div>`).join('')}</div>`;
    return ['⚔ İttifak savaşı', h];
  }

  vYenilik() {
    const e = this.eco, L = YENILIK.list;
    return ['✨ Yenilikler', `<p class="desc">Krallığına yeni şeyler geldi! <b>Git</b>'e dokun, seni oraya götüreyim.</p><div class="yen-liste">${((sat) => L.slice(0, 6).map(sat).join('') + `<details class="nasil"><summary>Daha eskiler (${L.length - 6})</summary>${L.slice(6).map(sat).join('')}</details>`)(([ikon, ad, yazi, hedef], i) => `<div class="yen"><span>${ikon}</span><div><b>${ad}</b><small>${yazi}</small></div>${hedef ? `<button class="btn kucuk2" data-act="yen-git" data-arg="${hedef}">Git ›</button>` : '<span></span>'}</div>`)}</div>
      <small>Bu listeye her zaman Menü › Yenilikler'den bakabilirsin.</small>`];
  }
  vTgemi() {
    const e = this.eco, now = Date.now(), G = e.tuccarGemi(now);
    if (!G) return ['Tüccar gemisi', `<div class="sec"><small>Gemi şu an denizde. ${e.done('liman').length ? 'Birkaç saatte bir Liman\'a uğrar; gelince sağda simgesi çıkar.' : 'Gelmesi için önce Liman kur.'}</small></div>`];
    let h = `<div class="hamal-kart on"><img src="img/i-gemi-tuccar.png" alt=""><div><b>Uzak diyarların tüccarı</b><small>⛵ Limanda · <b>${fmtTime((G.until - now) / 1000)}</b> sonra yelken açıyor</small></div></div><p class="desc">Her mal bir kez satılır. Gemi gidince yerine birkaç saat sonra yenisi gelir.</p><div class="tg-liste">`;
    G.offers.forEach((i, j) => { const T = e.tgemiTeklif(i), sat = G.bought.includes(i), ok = e.canAfford(T.fiyat);
      h += `<div class="tarif ${sat ? 'yok' : ''}"><img class="tf-img" src="${T.img}" alt=""><div class="tf-in"><b>${T.n > 1 ? T.n + ' ' : ''}${T.ad}</b><div class="costs">${this.cost(T.fiyat)}</div></div>
        <div class="tf-btn">${sat ? '<button class="btn kucuk2" disabled>✓ Alındı</button>' : `<button class="btn kucuk2" data-act="tg-al" data-arg="${j}" ${ok ? '' : 'disabled'}>Satın al</button>`}</div></div>`; });
    return ['⛵ Tüccar gemisi', h + '</div>'];
  }
  vBasarim() {
    const e = this.eco; let h = `<p class="desc">Her başarımın 4 kademesi var: ${BAS_KADEME.map(([a, c]) => `<b style="color:${c}">${a}</b>`).join(' → ')}.</p><div class="bas-liste">`;
    for (const B0 of BASARIM) { const D = e.basarimDurum(B0), sira = Math.min(B0.t.length - 1, D.al + 1), hedef = B0.t[sira], son = D.al >= B0.t.length - 1;
      h += `<div class="bas ${D.hazir ? 'hazir' : ''}"><span class="bas-ikon" style="border-color:${D.al >= 0 ? BAS_KADEME[D.al][1] : '#d8c9a8'}">${B0.ikon}</span><div><b><u>${B0.ad}</u>${D.al >= 0 ? ` <i style="background:${BAS_KADEME[D.al][1]}">${BAS_KADEME[D.al][0]}</i>` : ''}</b>
        <small>${son ? 'Bütün kademeler tamam! 💎' : `${hedef.toLocaleString('tr-TR')} ${B0.yazi}`}</small><div class="pbar"><i style="width:${son ? 100 : Math.min(100, D.v / hedef * 100)}%"></i></div></div><small class="bas-n">${kisaS(Math.min(D.v, son ? D.v : hedef))}${son ? '' : '/' + kisaS(hedef)}</small>
        ${D.hazir ? `<button class="btn kucuk2" data-act="bas-al" data-arg="${B0.id}">Al</button>` : '<span></span>'}</div>`; }
    return ['🏅 Başarımlar', h + '</div>'];
  }
  vHarita() {
    const e = this.eco, H = e.harita;
    let h = `<div class="harita-kart"><div class="hk-parca">${[0, 1, 2, 3].map((i) => `<span class="${i < H.n ? 'var' : ''}">${i < H.n ? '🗺' : '?'}</span>`).join('')}</div>
      <b>${H.x != null ? '❌ Hazinenin yeri belli!' : `${H.n}/4 parça`}</b><small>${H.x != null ? 'Kırmızı X\'in üstüne git ve birkaç saniye bekle: kral kazar.' : 'Parçalar gemi seferlerinden (%35), ordu seferlerinden (%20), saldırılardan ve gece baskınlarından düşer. Tüccar gemisi de bazen satar.'}</small>
      ${H.x != null ? '<button class="btn" data-act="hazine-git">📍 X\'e git</button>' : ''}</div><small>Hazinede: bol konserve, 2 Altın Anahtar, kristal ve kahraman parçaları.</small>`;
    return ['🗺 Hazine haritası', h];
  }
  vKostum() {
    const e = this.eco, U = e.unvan(), cur = e.kostum().id;
    let h = `<div class="unvan-kart"><img src="img/i-unvan.png" alt=""><div><small>Unvanın</small><b>${U.ad}</b><span>Üretim ve ordu +%${U.i}</span>${U.sonraki ? `<small>Sonraki: <b>${U.sonraki[1]}</b> · Krallık seviyesi ${U.sonraki[0]}</small>` : '<small>En yüce unvan!</small>'}</div></div>
      <details class="nasil"><summary>📜 Bütün unvanlar (${UNVAN.length})</summary><div class="unvan-liste">${UNVAN.map(([lv, ad], i) => `<span class="${i <= U.i ? 'var' : ''}">${ad}<small>Sv ${lv}</small></span>`).join('')}</div></details>
      <div class="sekme alt-sekme"><button class="${this.dlTab !== 'kl' ? 'secili' : ''}" data-act="dl-tab" data-arg="ks">Kostümler</button><button class="${this.dlTab === 'kl' ? 'secili' : ''}" data-act="dl-tab" data-arg="kl">Kılıçlar</button></div>`; if (this.dlTab === 'kl') return ['Kral dolabı', h + this.kilicSayfa()]; h += `<div class="sec"><b>👑 Kral dolabı</b><small>Kostüm sadece görünüşü değiştirir. Kilitliler şartı sağlayınca açılır.</small></div><div class="kostum-izgara">`;
    for (const K of KOSTUM) { const ok = K.sart(e), renk = '#' + K.cape.toString(16).padStart(6, '0');
      h += `<button class="kostum ${cur === K.id ? 'secili' : ''} ${ok ? '' : 'kilitli'}" data-act="kostum" data-arg="${K.id}" ${ok ? '' : 'disabled'}><img class="ks-resim" src="img/ks-${K.id}.jpg" alt="" style="border-color:${renk}"><b>${K.ad}</b><small>${ok ? (cur === K.id ? '✓ Giyili' : 'Giy') : '🔒 ' + K.yazi}</small></button>`; }
    return ['Kral dolabı', h + '</div>'];
  }
  kilicSayfa() { // v184
    const e = this.eco, en = e.kilicEn(), no = e.kilicNo(), s = KILIC[en + 1], lv = e.w.lvl || 1, o = KILIC[en][0];
    return `<div class="kl-ust"><img src="img/y/kl-${no}.webp" alt=""><div><small>Kralın kılıcı</small><b>${KILIC[no][1]}</b><span>Kralın saldırısı +%${en * 3}</span>${s ? `<span class="pbar"><i style="width:${Math.min(100, (lv - o) / (s[0] - o) * 100)}%"></i></span><small>${s[1]}: krallık seviyesi ${s[0]}</small>` : '<small>Bütün kılıçlar senin!</small>'}</div></div><div class="kl-liste">${KILIC.map((k, i) => [k, i]).sort((a, b) => (a[1] > en) - (b[1] > en) || (a[1] > en ? a[1] - b[1] : b[1] - a[1])).map(([k, i]) => `<button class="${no === i ? 'secili' : ''} ${i > en ? 'kilitli' : ''}" data-act="kilic" data-arg="${i}" ${i > en ? 'disabled' : ''}><img src="img/y/kl-${i}.webp" alt=""><b>${k[1]}</b><small>${i > en ? `Seviye ${k[0]}` : no === i ? '✓ Takılı' : 'Tak'}</small></button>`).join('')}</div>`;
  }
  vFestival() {
    const e = this.eco, now = Date.now(), on = e.festival(now);
    return ['🎪 Kale festivali', `<img class="yakinda genis" src="img/i-festival.png" alt="" style="max-height:110px;object-fit:contain"><p class="desc">Her ayın ilk 3 günü kale bayraklarla süslenir! Festival boyunca pazarda satışlar <b>%20 kârlı</b> ve her gün bedava bir <b>festival sandığı</b> var.</p>
      ${on ? (e.festivalHazir(now) ? '<button class="btn buyuk" data-act="fest-al">🎁 Festival sandığını aç</button>' : '<div class="sec"><small>Bugünün sandığını açtın, yarın yenisi gelir.</small></div>') : '<div class="sec"><small>Festival ayın 1\'inde başlar.</small></div>'}<small>Sandıkta: konserve, 1 Altın Anahtar ve 2 kahraman parçası.</small>`];
  }

  // ---------------- Bina paneli
  // ---------------- v134: Büyük Çarşı
  vDukkan(b) {
    const e = this.eco, c = e.carsi, sv = e.carsiSv, sonr = e.carsiSonrakiUn(), onc = e.carsiOncekiUn(), now = Date.now();
    const hiz = e.musteriHizi(now);
    const saat = new Date(now).getHours(), gece = saat >= 20 && saat < 23, fk = e.featured(now);
    let h = `<div class="sec carsi-ust ${gece ? 'gece' : ''}"><div class="cu-bas"><img src="${gece ? 'img/carsi-gece.jpg' : 'img/b-carsi.jpg'}" alt=""><div><b>Büyük Çarşı · Sv ${sv} / ${CARSI_MAX}</b><span class="cu-yildiz">${'★'.repeat(Math.min(5, Math.ceil(sv / 12)))}${'☆'.repeat(5 - Math.min(5, Math.ceil(sv / 12)))}</span>
      <small>${sonr && c.un >= sonr ? `Ün hazır! ${sv + 1}. seviye için çarşı binasını ${sv + 1}. seviyeye yükselt.` : sonr ? `Ün ${kisaS(c.un)} / ${kisaS(sonr)} → Sv ${sv + 1}: ${carsiAcik(sv + 1)}` : 'En üst seviye!'}</small>${sonr ? `<div class="pbar"><i style="width:${Math.min(100, (c.un - onc) / (sonr - onc) * 100)}%"></i></div>` : ''}</div></div>
      <div class="cu-sayi"><span>👥 Bugün <b>${c.mus || 0}</b></span><span>💰 <b>${kisaS(Math.round(c.gunKazanc || 0))}</b></span><span>🛒 <b>${hiz.toFixed(1)}</b>/dk</span><span>😻 ${c.mutlu || 0} · 😿 ${c.mutsuz || 0}</span></div>
      ${gece ? `<div class="cu-gece">🏮 ${sv >= 8 ? '<b>Gece pazarı açık!</b> Fenerler yandı, müşteriler iki kat.' : 'Gece pazarı çarşı 8. seviyede açılır: akşam 20-23 arası çifte müşteri.'}</div>` : ''}</div>`;
    if (fk && RES[fk]) h += `<button class="sec gun-yildiz" data-act="kaynak" data-arg="${fk}"><img src="img/i-gunyildiz.png" alt=""><div><b>Günün yıldızı: ${RES[fk].ad}</b><small>Bugün çarşıda, takasta ve arabada <b>×1,6</b> fiyat. Rafa koy, yoksa üret ›</small></div><img src="${RES[fk].img}" alt=""></button>`;
    { const es = c.esnaf || 0; h += `<div class="sec esnaf"><span>👷 Esnaf <b>${es}/${e.esnafMax}</b><small>Ekiplerden kedi al: her esnaf müşteriyi %10 artırır (${Math.max(0, e.free)} uygun)</small></span><button class="btn kucuk2 ikincil" data-act="esnaf" data-arg="-1" ${es ? '' : 'disabled'}>−</button><button class="btn kucuk2" data-act="esnaf" data-arg="1" ${e.free > 0 && es < e.esnafMax ? '' : 'disabled'}>＋</button></div>`; }
    // raflar
    const R = e.rafSayi, oto = c.oto !== false && sv >= 2;
    h += `<div class="cu-h"><b>Raflar (${c.raf.filter((r) => r?.n > 0).length}/${R})</b><small>${sv >= 2 ? (oto ? '🔄 Depodan kendiliğinden doluyor' : '✋ Elle dolduruyorsun') : 'Sv 2\'de raflar kendiliğinden dolar'}</small></div><div class="raflar">`;
    for (let i = 0; i < R; i++) {
      const r = c.raf[i], sec = this.rafSec === i;
      if (r?.k) { const kap = e.rafKap(i), [et, renk] = e.talepEtiket(r.k, now), f = e.carsiFiyat(r.k, now, 1, r.vit);
        h += `<button class="raf ${r.n < kap * .2 ? 'az' : ''} ${sec ? 'secili' : ''} ${r.vit ? 'vitrin' : ''}" data-act="raf-sec" data-arg="${i}">${r.vit ? '<span class="vit">✨ Vitrin</span>' : ''}<span class="ates" style="background:${renk}">${et.split(' ')[0]}</span><img src="${RES[r.k].img}" alt=""><b>${RES[r.k].ad}</b><em>${f} / adet</em><div class="st"><i style="width:${Math.min(100, r.n / kap * 100)}%"></i></div><small>${r.n}/${kap}</small></button>`; }
      else h += `<button class="raf bos ${sec ? 'secili' : ''}" data-act="raf-sec" data-arg="${i}">${r?.vit ? '✨ Vitrin<br>' : ''}＋ Ürün koy</button>`;
    }
    if (sv < CARSI_MAX) h += `<div class="raf kilit">🔒<small>Çarşı seviyesi artınca yeni raf</small></div>`;
    h += '</div>';
    // seçili raf: ürün seç
    if (this.rafSec != null && this.rafSec < R) {
      const i = this.rafSec, r = c.raf[i], kat = this.rafKat || 'hepsi';
      const L = Object.keys(RES).filter((k) => RES[k].fiyat && (e.res[k] || 0) >= 1 && (kat === 'hepsi' || katOfRes(k) === kat)).sort((a, b) => e.carsiFiyat(b, now) * e.talep(b, now) - e.carsiFiyat(a, now) * e.talep(a, now));
      h += `<div class="sec raf-sec"><b>${i + 1}. raf: ${r?.k ? RES[r.k].ad + ` (${r.n})` : 'boş'}</b>${r?.k ? `<div class="pj-tus"><button class="btn kucuk2" data-act="raf-koy" data-arg="${i}:${r.k}">Depodan doldur</button><button class="btn kucuk2 ikincil" data-act="raf-bosalt" data-arg="${i}">Boşalt</button>${sv >= 5 && !r.vit ? `<button class="btn kucuk2 ikincil vitrin-btn" data-act="raf-vitrin" data-arg="${i}"><img src="img/i-vitrin.png" alt="">Vitrin yap (×1,5)</button>` : ''}</div>` : ''}
        <small>Rafa koymak istediğin ürüne dokun (en kârlılar üstte):</small><div class="kat">${[['hepsi', 'Hepsi'], ...Object.entries(KAT).map(([k, v]) => [k, v.ikon + ' ' + v.ad])].map(([k, t]) => `<button class="${kat === k ? 'secili' : ''}" data-act="raf-kat" data-arg="${k}">${t}</button>`).join('')}</div>
        <div class="raf-liste">${L.length ? L.slice(0, 18).map((k) => `<button data-act="raf-koy" data-arg="${i}:${k}"><img src="${RES[k].img}" alt=""><b>${RES[k].ad}</b><small>${e.carsiFiyat(k, now)} · elde ${kisaS(Math.floor(e.res[k]))}</small></button>`).join('') : '<small>Bu kategoride depoda ürün yok.</small>'}</div></div>`;
    }
    if (sv >= 2) h += `<div class="oto-tk ${oto ? 'acik' : ''}"><div><b>🔄 Otomatik raf doldurma: ${oto ? 'AÇIK' : 'KAPALI'}</b><small>Raflar depodan hep tam doldurulur, çelik ve tuğla dahil. Oyun kapalıyken de satış sürer.</small></div><button class="btn kucuk2 ${oto ? 'ikincil' : ''}" data-act="raf-oto">${oto ? 'Kapat' : 'Aç'}</button></div>`;
    if (oto) { const sa = !!c.sipAyir; h += `<div class="oto-tk ${sa ? 'acik' : ''}"><div><b>📋 Siparişlere ayır: ${sa ? 'AÇIK' : 'KAPALI'}</b><small>Açarsan sipariş ve mektupların istediği kadar ürün depoda kalır, raf o yüzden eksik kalabilir.</small></div><button class="btn kucuk2 ${sa ? 'ikincil' : ''}" data-act="raf-sip">${sa ? 'Kapat' : 'Aç'}</button></div>`; }
    if (oto) { const bo = c.bosOto !== false; h += `<div class="oto-tk ${bo ? 'acik' : ''}"><div><b>🧺 Boş rafa ürün koy: ${bo ? 'AÇIK' : 'KAPALI'}</b><small>Boş kalan ya da ürünü biten rafa depodaki en kârlı ürün kendiliğinden konur. Et, süt, peynir, fırın ürünleri dahil. Elle boşalttığın raf boş kalır.</small></div><button class="btn kucuk2 ${bo ? 'ikincil' : ''}" data-act="raf-bos-oto">${bo ? 'Kapat' : 'Aç'}</button></div>`; }
    // müşteriler
    const eksik = e.eksikIstek();
    h += `<div class="cu-h"><b>Çarşıdakiler</b><small>son gelenler</small></div><div class="mus-liste">`;
    for (const x of eksik.slice(0, 2)) { const M = MUSTERI[x.id]; h += `<div class="mus uzgun"><img src="${M.img}" alt=""><div><b>${M.ad} <i class="etk" style="background:${M.renk}">${M.etiket}</i></b><small>😿 Aradığını bulamadı: ${M.sev.slice(0, 3).map((k) => RES[k].ad).join(', ')}</small></div><button class="is" data-act="kaynak" data-arg="${x.k}">Üret ›</button></div>`; }
    for (const x of c.log.slice(0, 5)) { const M = MUSTERI[x.id]; if (!M) continue; if (x.uzgun) { h += `<div class="mus uzgun"><img src="${M.img}" alt=""><div><b>${M.ad} <i class="etk" style="background:${M.renk}">${M.etiket}</i></b><small>😿 Sevdiği bir şey yoktu, eli boş çıktı (−1 ün)</small></div><button class="is" data-act="kaynak" data-arg="${x.k}">${RES[x.k].ad} ›</button></div>`; continue; } h += `<div class="mus ${M.cuz >= 1.5 ? 'zen' : ''}"><img src="${M.img}" alt=""><div><b>${M.ad} <i class="etk" style="background:${M.renk}">${M.etiket}</i></b><small>${x.adet} ${RES[x.k].ad} aldı${x.sevdi ? ' · bayıldı 😻' : ''}${x.bahsis ? ' · ' + x.bahsis : ''}</small></div><span class="is">+${kisaS(x.para)}</span></div>`; }
    if (!c.log.length && !eksik.length) h += '<small>Rafa ürün koy, müşteriler gelmeye başlasın.</small>';
    h += '</div>';
    h += `<details class="sec mus-tanit"><summary><b>👥 Müşteriler kim, ne sever?</b></summary>${Object.values(MUSTERI).map((M) => `<div class="mus ${M.sv > sv ? 'kilit' : ''}"><img src="${M.img}" alt=""><div><b>${M.ad} <i class="etk" style="background:${M.renk}">${M.etiket}</i></b><small>"${M.soz}" ${M.kurnaz ? 'Rafta en çok yığılan ürünü toptan alır · pazarlıkla ×0,85 öder, ama stok eritir' : `Sever: ${M.sev.slice(0, 4).map((k) => RES[k].ad).join(', ')} · ${M.cuz > 1 ? `×${M.cuz} öder` : M.cuz < 1 ? 'toptancı, az indirimli' : 'normal öder'}`}${M.bahsis ? ' · kristal bahşiş' : ''}${M.parca ? ' · kahraman parçası' : ''}</small></div>${M.sv > sv ? `<span class="is kilit">Sv ${M.sv}</span>` : ''}</div>`).join('')}</details>`;
    return h;
  }
  vTalep() {
    const e = this.eco, now = Date.now(), kat = this.talepKat || 'hepsi';
    const L = e.nePuretmeli(now).filter((x) => kat === 'hepsi' || katOfRes(x.k) === kat);
    const en = e.nePuretmeli(now).find((x) => (B[RES[x.k].from]?.craft) && e.done(RES[x.k].from).length);
    let h = '';
    if (en) { const R0 = RES[en.k], C = B[R0.from].craft[en.k], gir = Object.entries(C.in).map(([a, n]) => `${n} ${RES[a].ad.toLowerCase()}`).join(' + ');
      h += `<div class="sec oneri"><b>💡 Bugün en kârlısı: ${R0.ad}</b><small>${B[R0.from].ad}'da ${fmtTime(CRAFT_K * C.time)}, malzemesi ${gir}. Çarşıda tanesi <b>${en.f}</b> konserve. ${e.talepEtiket(en.k, now)[0]}.</small><div class="pj-tus"><button class="btn kucuk2" data-act="kaynak" data-arg="${en.k}">${B[R0.from].ad}'a git ›</button></div></div>`; }
    h += `<div class="kat">${[['hepsi', 'Hepsi'], ...Object.entries(KAT).map(([k, v]) => [k, v.ikon + ' ' + v.ad])].map(([k, t]) => `<button class="${kat === k ? 'secili' : ''}" data-act="talep-kat" data-arg="${k}">${t}</button>`).join('')}</div><div class="talep-liste">`;
    for (const x of L) { const R0 = RES[x.k], [et, renk] = e.talepEtiket(x.k, now), yer = R0.from && B[R0.from] ? B[R0.from].ad : (Object.values(B).find((d) => d.prod?.res === x.k)?.ad || 'Tarla');
      const kim = Object.values(MUSTERI).filter((M) => M.sev.includes(x.k)).map((M) => M.ad.split(' ')[0]).slice(0, 2).join(', ');
      h += `<button class="talep" data-act="kaynak" data-arg="${x.k}"><img src="${R0.img}" alt=""><div><b>${R0.ad} <i class="etk" style="background:${renk}">${et}</i></b><small>${yer}${kim ? ' · ' + kim + ' sever' : ''}</small></div><em>${x.f}<small>elde ${kisaS(Math.floor(e.res[x.k] || 0))}</small></em></button>`; }
    return h + `</div><small class="cu-not">Ürüne dokun: üretildiği binaya gidersin. Ham ürünü işleyince değeri 2-3 katına çıkar. Aynı ürünü çok satınca o gün fiyatı düşer; rafa çeşit koy.</small>`;
  }
  vBina(id) {
    const e = this.eco, b = e.byId(id), d = B[b.t], now = Date.now();
    let h = `<div class="bhead bina-bas"><img src="${d.img}">${BINA_KISI[b.t] ? `<img class="bb-kisi" src="img/kisi/${BINA_KISI[b.t]}.webp" alt="">` : ''}<div><div class="bb-ust"><b>Seviye ${b.lv}<small>${b.lv < e.maxLv(b.t) ? ` / ${e.maxLv(b.t)}` : ' (en yüksek)'}</small>${e.ustaMi(b) ? ' <i class="usta-rozet">⭐ Usta</i>' : (d.prod || d.craft || d.farm) && b.ust ? ` <i class="usta-yol">⭐ ${Math.floor(Math.min(100, b.ust / 108))}%</i>` : ''}</b><span>${tasinirMi(b.t) ? `<button class="bina-goster bina-tasi" data-act="bina-tasi" data-arg="${b.id}">↔ Taşı</button>` : ''}<button class="bina-goster" data-act="bina-goster" data-arg="${b.id}" aria-label="Haritada göster">📍</button></span></div><p class="desc">${d.desc}</p></div></div>`;
    if (b.until) {
      const k = Math.min(1, Math.max(0, (now - (b.start || now)) / Math.max(1, b.until - (b.start || now))));
      if (b.bitti) h += `<div class="sec bitti-kart"><b>🎉 ${b.lv ? `${b.to}. seviye hazır!` : 'İnşaat bitti!'}</b><button class="btn buyuk" data-act="onayla" data-arg="${b.proje ? 'proje:' + b.proje : 'bina:' + b.id}">${b.lv ? '⬆ Seviyeyi al' : '✅ İnşaatı tamamla'}</button></div>`;
      else h += `<div class="sec"><b>${b.lv ? `${b.to}. seviyeye yükseliyor` : 'İnşa ediliyor'}…</b><div class="pbar"><i style="width:${k * 100}%"></i></div><small>${fmtTime((b.until - now) / 1000)} kaldı${b.lv ? ' · bu sırada çalışmaya devam ediyor' : ''}</small>${b.proje ? '' : this.hizlan('bld', b.id)}</div>`;
      if (b.lv < 1) return [d.ad, h];
    }
    const yolK = b.lv > 0 ? this.yolKart(b.t) : ''; if (yolK.includes('yol-sat bos')) h += d.craft || d.farm || d.prod ? `<details class="nasil yol-ac"><summary>🔀 Bina yolu seçimini bekliyor</summary>${yolK}</details>` : yolK; // seçim bekliyorsa üstte; üretim binalarında kapalı satır, üretim aşağı kaymasın
    // üretim
    if (d.prod) {
      const every = +e.every(b).toFixed(1), st = e.stock(b), cap = e.bufCap(b);
      h += `<div class="sec"><div class="row tek-sat"><img src="${RES[d.prod.res].img}"><span>Birikmiş <b>${st}/${cap}</b><small>Her işçi ${every} sn'de 1 ${RES[d.prod.res].ad.toLowerCase()}</small></span><button class="btn" data-act="topla" data-arg="${id}" ${st ? '' : 'disabled'}>Topla</button></div>${b.t === 'balikci' ? `<div class="row"><img src="${RES.kilcik.img}"><span>${b.w > 0 ? `Saatte <b>${Math.round(e.kilcikHizi(b) * 60).toLocaleString('tr-TR')}</b> kılçık doğrudan depoya gider` : 'İşçi koyarsan balıktan kılçık da çıkar'}</span></div>` : ''}
        ${st >= cap ? '<small class="why">Bina dolu, üretim durdu! Topla.</small>' : ''}</div>`;
    }
    if (d.worker) {
      const slots = e.slotsOf(b);
      h += `<div class="sec isci-sec"><div class="row"><span><img class="ic isci-yuz" src="${ISCI_YUZ[b.t] ? `img/isci/${ISCI_YUZ[b.t]}.webp` : 'img/i-isci.png'}">İşçi <b>${b.w || 0}/${slots}</b> <small>· ekiplerde ${Math.max(0, e.free)}</small></span>
        <span><button class="btn kucuk" data-act="isci" data-arg="${id}:-1" ${b.w ? '' : 'disabled'}>−</button>
        <button class="btn kucuk" data-act="isci" data-arg="${id}:1" ${(b.w || 0) < slots && e.free > 0 ? '' : 'disabled'}>+</button></span></div>
        ${e.free <= 0 && (b.w || 0) < slots ? '<small class="why">Boşta işçi yok: Kedi Evi kur ya da yükselt.</small>' : ''}${d.craft && b.lv > 0 ? this.kalfaKart(b) : ''}</div>`;
    }
    if (d.farm) {
      const ready = e.cropReady(b, now), c = b.crop, ct = c && d.crops[c.k];
      const ck = c ? Math.min(1, Math.max(0, (now - c.at) / (e.cropTime(b) * 1000))) : 0;
      h += `<div class="sec ekin-sec">${c ? `<div class="ekin-simdi"><img src="${RES[c.k].img}" alt=""><div><b>${RES[c.k].ad} ${ready ? 'hazır!' : 'büyüyor'}</b><div class="pbar"><i style="width:${(ck * 100).toFixed(1)}%"></i></div></div>${ready && !(b.w > 0) ? `<button class="btn" data-act="hasat" data-arg="${id}">Hasat</button>` : `<em>${ready ? '' : fmtTime((c.at + e.cropTime(b) * 1000 - now) / 1000)}</em>`}</div>` : '<b>Ne ekelim?</b>'}
        <div class="ekin-iz">${Object.entries(d.crops).map(([k, v]) => { const kl = (v.castle || 1) > e.w.castle, sec = c?.k === k; return `<button class="ekin-k ${sec ? 'secili' : ''}" ${kl ? 'disabled' : `data-act="ek" data-arg="${id}:${k}" aria-pressed="${sec}"`} aria-label="${RES[k].ad} ek"><img src="${RES[k].img}" alt=""><b>${RES[k].ad}</b>${kl ? `<small>🔒 Kale ${v.castle}</small>` : `<span>+${LV.yield(k, b.lv)}</span><small>${ekinSure(CRAFT_K * v.time)}</small>`}</button>`; }).join('')}</div>
        <small>${b.w > 0 ? 'Çiftçi kedi kendisi hasat edip yeniden eker.' : 'Çiftçi yoksa hasadı sen yaparsın.'}</small>
        ${(() => { const full = Object.keys(d.crops).filter((k) => e.res[k] >= e.capOf(k)); return full.length ? `<div class="uyari-kutu"><b>⚠ Depoda ${full.map((k) => RES[k].ad.toLowerCase()).join(' ve ')} dolu (${e.capOf(full[0])}/${e.capOf(full[0])})</b><small>Ambar da dolunca tarla durur, ekin olgun halde bekler. Fazlasını Pazar'da sat, at arabasıyla gönder, asker eğitip harca ya da Depo'yu yükselt.</small>${e.done('pazar').length ? `<button class="btn kucuk2" data-act="pazara" data-arg="${full[0]}">Pazar'a git</button>` : ''}</div>` : ''; })()}
        ${e.stock(b) ? `<div class="row"><span>Ambarda: <b>${e.stock(b)}/${e.bufCap(b)}</b></span><button class="btn" data-act="topla" data-arg="${id}">Topla</button></div>` : ''}</div>`;
    }
    if (d.craft) {
      const q = b.q || [], max = LV.queue(b.lv), bos = max - q.length, wm = e.workMul(b);
      const girdi = [...new Set(Object.values(d.craft).flatMap((v) => Object.keys(v.in)))];
      // v118: kompakt üretim ekranı. Sıra üstte, tarifler iki sütunlu kartlar; yazılar binmez, kaydırma azalır
      // v143: kilitli tarif en altta ve kapalı; sipariş isteği kartta; "sırada" satırının yeri hep ayrılı (düğme kaymaz)
      const tarif = Object.entries(d.craft).map(([k, v]) => [k, v, e.kilit(k)]).sort((a, c) => !!a[2]?.kale - !!c[2]?.kale).map(([k, v, kl]) => {
        if (kl?.kale) return `<div class="tc kilitli"><div class="tc-ust"><span class="tc-res"><img src="${RES[k].img}" alt=""></span><b>${RES[k].ad}<small class="tc-q">🔒 Kilitli</small></b></div><small class="tc-kilit">${e.kilitYazi(k)}</small></div>`;
        const kac = Math.min(bos, ...Object.entries(v.in).map(([a, n]) => Math.floor((e.res[a] || 0) / n))), ok = kac >= 1, cok = Math.min(5, kac), sira = q.filter((x) => x.k === k).length, ist = e.ihtiyac(k), var_ = Math.floor(e.res[k] || 0);
        return `<div class="tc ${ok ? '' : 'yok'}"><div class="tc-ust"><span class="tc-res"><img src="${RES[k].img}" alt=""><i>${kisaS(var_)}</i></span><b>${RES[k].ad}<small class="tc-q">${sira ? `sırada ${sira}` : '&nbsp;'}</small></b></div>
          ${ist ? `<button class="tc-sip ${var_ >= ist ? 'tamam' : ''}" data-act="ac" data-arg="siparis">📋 Sipariş ${Math.min(var_, ist)}/${ist}</button>` : ''}
          <div class="tc-gir">${Object.entries(v.in).map(([a, n]) => { const yok = (e.res[a] || 0) < n; return `<span class="${yok ? 'eksik' : ''}" ${yok ? `data-act="kaynak-git" data-arg="${a}" role="button" aria-label="${RES[a].ad} eksik, üretildiği yere git"` : ''}><img src="${RES[a].img}" alt="">${n}${yok ? ' ›' : ''}</span>`; }).join('')}<span class="tc-sure">⏱ ${fmtTime(CRAFT_K * v.time / wm)}</span></div>
          <div class="tc-btn"><button class="btn kucuk2" data-act="yap" data-arg="${id}:${k}:1" ${ok ? '' : 'disabled'}>+1</button><button class="btn kucuk2" data-act="yap" data-arg="${id}:${k}:${Math.max(2, cok)}" ${kac >= 2 ? '' : 'disabled'}>+${Math.max(2, cok)}</button></div></div>`;
      }).join('');
      const ilk = q[0], dur = ilk ? CRAFT_K * d.craft[ilk.k].time / wm * 1000 : 1, kf = ilk ? Math.min(1, Math.max(0, 1 - (ilk.until - now) / dur)) : 0;
      // v123: sıra artık kaydırılmaz: dolu/boş bölmeli çubuk + şu an pişen + sıradakilerin toplu sayısı
      const say = {}; q.forEach((it, n) => { if (n) say[it.k] = (say[it.k] || 0) + 1; });
      const parca = Array.from({ length: max }, (_, n) => `<i class="${n === 0 && ilk ? 'su' : n < q.length ? 'dolu' : ''}" ${n === 0 && ilk ? `style="--k:${(kf * 100).toFixed(0)}%"` : ''}></i>`).join('');
      h += `<div class="sec uretim2">
        <div class="u2-sira"><div class="u2-sira-bas"><b>⏳ Sıra ${q.length}/${max}</b><small>${b.w > 0 ? `${b.w} usta çalışıyor` : '⚠ İşçi yok'}</small></div>
          <div class="u2-cubuk">${parca}</div>
          ${ilk ? `<div class="u2-simdi"><span><img src="${RES[ilk.k].img}" alt=""><b>${RES[ilk.k].ad}</b><em>${fmtTime((ilk.until - now) / 1000)}</em></span><span class="u2-sirada">${Object.keys(say).length ? `<small>Sırada</small>${Object.entries(say).map(([k, n]) => `<i><img src="${RES[k].img}" alt="">×${n}</i>`).join('')}` : ''}</span></div>` : '<div class="u2-simdi bos"><span>Sıra boş: aşağıdan bir tarif seç</span></div>'}</div>
        <div class="hazir-serit ${e.stock(b) ? '' : 'bos'}"><span>${e.stock(b) ? `✅ Hazır: ${Object.entries(b.bag || {}).filter(([, v]) => Math.floor(v) > 0).map(([k, v]) => `<em><img src="${RES[k].img}">${Math.floor(v)}</em>`).join('')}` : 'Hazır ürün burada birikir'}</span><button class="btn kucuk2" data-act="topla" data-arg="${id}" ${e.stock(b) ? '' : 'disabled'}>Topla</button></div>
        ${girdi.length > 5 ? `<details class="u2-elde"><summary>Elindeki malzeme (${girdi.length})</summary>` : '<div class="u2-elde yan"><small>Elinde</small>'}<div>${girdi.map((a) => `<em class="${(e.res[a] || 0) < 1 ? 'sifir' : ''}"><img src="${RES[a].img}" alt="">${kisaS(Math.floor(e.res[a] || 0))}</em>`).join('')}</div>${girdi.length > 5 ? '</details>' : '</div>'}
        <div class="tc-izgara ${tarif.split('class="tc ').length < 3 ? 'tek' : ''}">${tarif}</div></div>`;
    }
    // v134: Büyük Çarşı sekmeleri
    if (d.market && b.lv > 0) { const T = this.pzTab || 'dukkan';
      if (!this.g.avm?.acik) h += `<button class="btn avm-gir" data-act="avm-gir">🏪 Çarşının içine gir <small>kralla dükkân dükkân gez</small></button>`;
      h += `<div class="sekme pz-sekme">${[['dukkan', '🏪 Dükkân'], ['talep', '📈 Ne aranıyor'], ['pazar', '⚖ Takas ve araba']].map(([k, t]) => `<button class="${T === k ? 'secili' : ''}" data-act="pz-tab" data-arg="${k}">${t}</button>`).join('')}</div>`;
      if (T === 'dukkan') h += this.vDukkan(b); else if (T === 'talep') h += this.vTalep(); }
    if (d.market && (this.pzTab || 'dukkan') === 'pazar') {
      const ok = b.lv > 0, q = this.mq ?? MKT.lot;
      const chip = (v, t) => `<button class="btn kucuk2 ${q === v ? 'secili' : 'ikincil'}" data-act="mq" data-arg="${v}">${t}</button>`;
      const fk = e.featured(now), C = e.contract;
      if (fk) h += `<div class="sec pazar-gunu"><b>🎪 Bugün pazar günü: ${RES[fk].ad}</b><small>${RES[fk].ad} bugün <b>%60 fazla</b> para ediyor (takas ve at arabası). Her gün başka ürün.</small></div>`;
      if (C && !C.wait) { const has = Math.floor(e.res[C.k] || 0); h += `<div class="sec sozlesme"><b>📜 Toptancı sözleşmesi</b><div class="row"><img src="${RES[C.k].img}" class="mini"><span><b>${C.n} ${RES[C.k].ad}</b> ${has}/${C.n}</span></div><small>Ödeme: <b>${C.pay} konserve</b> + ${this.odulYazi(C.bonus)} · ${fmtTime((C.until - now) / 1000)} kaldı</small>${has >= C.n ? `<button class="btn" data-act="sozlesme">Teslim et</button>` : `<small class="why">Ürün eksik: araba bu ürünü sözleşme için saklar</small>`}</div>`; }
      else if (C?.wait) h += `<div class="sec"><small>📜 Yeni toptancı ${fmtTime((C.wait - now) / 1000)} sonra gelir.</small></div>`;
      const alt = this.pzAlt || 'takas';
      h += `<div class="pz-alt"><button class="${alt === 'takas' ? 'secili' : ''}" data-act="pz-alt" data-arg="takas">⚖️ Takas</button><button class="${alt === 'araba' ? 'secili' : ''}" data-act="pz-alt" data-arg="araba">🐴 At arabası${b.cart ? ' · yolda' : ''}</button></div>`;
      const tkKatOf = (k) => ['odun', 'tas', 'demir', 'kristal'].includes(k) ? 'yapi' : katOfRes(k);
      const TK = { firsat: { ad: 'Fırsat', ikon: '🔥' }, yapi: { ad: 'Yapı', ikon: '🪵' }, ...KAT };
      const tumu = TRADE.filter((k) => k === 'kristal' ? (e.res.kristal || 0) >= 1 || e.w.castle >= 10 : !GOODS.includes(k) || e.goodsKnown().includes(k)), MK = {}; for (const k of tumu) MK[k] = e.mkt(k, now); // fiyat bir kez hesaplanır
      const firsat = (k) => { const p = MK[k]; return p.fx > 1 || p.gf >= 1.12 || p.gf <= .88; };
      const KS = {}; for (const k of tumu) KS[k] = k === 'firsat' ? 0 : tkKatOf(k);
      const say = (c) => tumu.filter((k) => c === 'firsat' ? firsat(k) : KS[k] === c).length;
      if (this.tkHedef) { if (KS[this.tkHedef]) this.tkKat = KS[this.tkHedef]; this.tkSira = null; this.tkHedef = null; }
      let tk = this.tkKat || 'yapi'; if (!say(tk)) tk = 'yapi';
      // sıra kategori açılınca bir kez belirlenir: al-sat yaparken satırlar yer değiştirip parmağın altından kaçmasın
      if (!this.tkSira || this.tkSira.k !== tk) this.tkSira = { k: tk, l: tumu.filter((k) => tk === 'firsat' ? firsat(k) : KS[k] === tk).sort((a, b) => (e.res[b] || 0) - (e.res[a] || 0)) };
      const tkListe = this.tkSira.l; for (const k of tkListe) MK[k] ??= e.mkt(k, now); // v152: hepsi satılan ürün listeden düşse de satırı kalır, sayfa donmaz
      const tkKatBar = `<div class="kat tk-kat">${Object.entries(TK).filter(([c]) => say(c)).map(([c, K]) => `<button class="${c === tk ? 'secili' : ''}" data-act="tk-kat" data-arg="${c}">${K.ikon} ${K.ad} <small>${say(c)}</small></button>`).join('')}</div>`;
      if (alt === 'takas') h += `<div class="sec"><b>⚖️ Takas</b>
        <small><b style="color:#2d7a1f">▲</b> bugün pahalı, sat · <b style="color:#b3361f">▼</b> bugün ucuz, al.${e.mevsim(now).id === 'sonbahar' ? ' 🍂 Sonbahar: satışlar %10 kârlı.' : ''}${e.festival(now) ? ' 🎪 Festival: satışlar %20 kârlı.' : ''}</small>
        <div class="miktar"><span>Miktar</span>${chip(10, '10')}${chip(50, '50')}${chip(100, '100')}${chip(-1, 'Hepsi')}
          <input id="mq-in" type="number" inputmode="numeric" min="10" step="10" placeholder="Yaz" value="${q > 0 && ![10, 50, 100].includes(q) ? q : ''}" aria-label="Elle miktar"></div>
        ${tkKatBar}
        <div class="takas">${tkListe.map((k) => { const p = MK[k];
          const ok2 = (p.fx > 1 ? '<i class="iyi">🎪</i>' : '') + (p.gf >= 1.12 ? `<i class="gf yuk">▲%${Math.round((p.gf - 1) * 100)}</i>` : p.gf <= .88 ? `<i class="gf dus">▼%${Math.round((1 - p.gf) * 100)}</i>` : '') + (p.m > 1.05 ? '<i class="kotu">▲</i>' : p.m < .95 ? '<i class="iyi">▼</i>' : '');
          const ns = q < 0 ? e.tradeMax(k, false, now) : Math.min(q, e.tradeMax(k, false, now)), nb = e.tradeMax(k, true, now, q < 0 ? Infinity : q);
          const qs = e.quote(k, false, ns, now), qb = e.quote(k, true, nb, now);
          return `<div class="tk" data-tk="${k}"><img src="${RES[k].img}" data-act="kaynak" data-arg="${k}" role="button" class="git-ik"><span data-act="kaynak" data-arg="${k}" role="button"><b>${RES[k].ad} ›</b> ${Math.floor(e.res[k])}${ok2}<small>${RES[k].use}</small></span>
          <button class="btn kucuk2 tk-b" data-act="sat" data-arg="${k}:${qs.n}" ${ok && qs.n ? '' : 'disabled'}>Sat ${qs.n || ''}<small>+${qs.total || p.sell}</small></button>
          ${YALNIZ_SAT.includes(k) ? '' : `<button class="btn kucuk2 tk-b" data-act="al" data-arg="${k}:${qb.n}" ${ok && qb.n ? '' : 'disabled'}>Al ${qb.n || ''}<small>−${qb.total || p.buy}</small></button>`}</div>`; }).join('')}</div>
        <small class="cu-not">10'ar adetlik partilerle işlem yapılır.</small></div>`;
      const cap = e.arabaKap(b.lv), sel = this.cartSel, L = e.cartLoadOf(sel), used = Object.values(L?.load || {}).reduce((x, y) => x + y, 0);
      const yG = GOODS.filter((k) => e.goodsKnown().includes(k)), yKat = Object.keys(KAT).filter((c) => yG.some((k) => katOfRes(k) === c));
      let yk = this.ykKat || 'yuklu'; if (yk !== 'yuklu' && !yKat.includes(yk)) yk = 'yuklu';
      const yListe = yk === 'yuklu' ? yG.filter((k) => (L?.load[k] || 0) > 0 || (e.res[k] || 0) >= 10).sort((a, b) => sel ? 0 : (L?.load[b] || 0) - (L?.load[a] || 0)) : yG.filter((k) => katOfRes(k) === yk);
      const ykBar = `<div class="kat tk-kat"><button class="${yk === 'yuklu' ? 'secili' : ''}" data-act="yk-kat" data-arg="yuklu">📦 Depoda olan</button>${yKat.map((c) => `<button class="${c === yk ? 'secili' : ''}" data-act="yk-kat" data-arg="${c}">${KAT[c].ikon} ${KAT[c].ad}</button>`).join('')}</div>`;
      if (alt === 'araba') h += `<div class="sec"><b>🐴 At arabası · en çok ${cap} ürün · ${fmtTime(LV.trip(b.lv))}</b>
        <small>Toptan götürür, pazar fiyatını düşürmez. </small>
        ${b.cart ? `<div class="row"><span>Yolda: <b>${fmtTime((b.cart.until - now) / 1000)}</b> sonra +${b.cart.value} konserve</span></div>`
        : `<div class="ar-oto ${sel ? '' : 'acik'}"><div class="ar-bas"><b>🔄 Otomatik yük${sel ? '' : ': açık'}</b>${sel ? '<button class="btn kucuk2" data-act="yuk-oto">Aç</button>' : ''}</div><small>${sel ? 'Şu an miktarları sen seçtin.' : 'Fazlası olan her üründen yükler, değerlilerden daha çok. Siparişlerin istediği depoda kalır.'}</small>
            <div class="ar-chip">${[['ham', 'Ham ve et'], ['sut', 'Süthane'], ['firin', 'Fırın'], ['malzeme', 'Malzeme']].map(([c, t]) => `<button class="${e.araba.kat[c] ? 'secili' : ''}" data-act="ar-kat" data-arg="${c}" aria-pressed="${!!e.araba.kat[c]}">${e.araba.kat[c] ? '✓ ' : ''}${KAT[c].ikon} ${t}</button>`).join('')}</div>
            <div class="ar-kal"><span>Depoda kalsın</span>${[[.1, 'Az'], [.25, 'Orta'], [.5, 'Yarısı']].map(([v, t]) => `<button class="${e.araba.kal === v ? 'secili' : ''}" data-act="ar-kal" data-arg="${v}">${t}</button>`).join('')}</div></div>${ykBar}<div class="yuk">${(yListe.length ? yListe : yG).map((k) => { const n = L?.load[k] || 0, have = Math.floor(e.res[k] || 0);
            return `<div class="yk"><img src="${RES[k].img}" alt="" data-act="kaynak" data-arg="${k}" role="button"><span data-act="kaynak" data-arg="${k}" role="button"><b>${RES[k].ad} ›</b><small>Depoda ${have} · tanesi ${RES[k].fiyat}</small></span>
              <button class="btn kucuk" data-act="yuk" data-arg="${k}:-10" ${n ? '' : 'disabled'} aria-label="${RES[k].ad} azalt">−</button>
              <input class="yk-in" data-k="${k}" type="number" inputmode="numeric" min="0" value="${n}" aria-label="${RES[k].ad} miktarı">
              <button class="btn kucuk" data-act="yuk" data-arg="${k}:10" ${n < have && used < cap ? '' : 'disabled'} aria-label="${RES[k].ad} artır">+</button></div>`; }).join('')}</div>
          <div class="row"><span>Yük <b>${used}/${cap}</b></span>
            <button class="btn kucuk2 ikincil" data-act="yuk-sifir">Boşalt</button></div>
          <div class="row"><span>Kazanç: <b>${L?.value || 0}</b> konserve</span><button class="btn" data-act="gonder" ${L?.value ? '' : 'disabled'}>🐴 Gönder</button></div>`}</div>`;
    }
    if (b.t === 'kuyumcu' && b.lv > 0) h += this.nisanKart();
    if (b.t === 'iksir' && b.lv > 0) {
      h += `<div class="sec"><b>🧪 Kazan</b>${b.brew ? `<div class="row"><img class="ikon32" src="${POTIONS[b.brew.id].img}"><span>${POTIONS[b.brew.id].ad} demleniyor: <b>${fmtTime((b.brew.until - now) / 1000)}</b></span></div>` : '<small>Bir iksir seç, kazana koy. İksirler çantana gelir; istediğin an iç.</small>'}
        <div class="iksirler">${Object.entries(POTIONS).map(([id, P]) => { const it = e.potionItem[id], n = e.item(it), on = e.buff(id, now);
          return `<div class="iksir ${on ? 'aktif' : ''}"><img src="${P.img}" alt=""><b>${P.ad}</b><small>${P.desc} · 30 dk</small>${on ? `<span class="sure">Etkin · ${fmtTime(e.buffLeft(id, now))}</span>` : ''}
            <div class="costs">${Object.entries(P.in).map(([k, v]) => `<span class="cost ${e.res[k] >= v ? '' : 'eksik'}"><img src="${RES[k].img}">${v}</span>`).join('')}</div>
            <div class="row2"><button class="btn kucuk2" data-act="demle" data-arg="${b.id}:${id}" ${b.brew || !e.canAfford(P.in) ? 'disabled' : ''}>Demle · ${fmtTime(e.brewTime(b, id))}</button>
            <button class="btn kucuk2" data-act="ic" data-arg="${id}" ${n ? '' : 'disabled'}>İç (${n})</button></div></div>`; }).join('')}</div></div>`;
    }
    if (b.t === 'karakol' && b.lv > 0) h += this.karakolKart(now);
    const ETKI = { surlar: () => [['Kapı canı', `+%${Math.round(e.surBonus() * 100)}`]], talimhane: () => [['Eğitim hızı', `+%${Math.round(e.talimBonus() * 100)}`]],
      gozcu: () => [['Doğru plan gücü', `+%${Math.round((.2 + e.gozcuBonus()) * 100)}`], ['Saldırı uyarısı', 'Düşman sayısını söyler']], kusatma: () => [['Kuleler', 'Koçbaşı ve mancınığa vurur'], ['Kule hasarı', `+%${Math.round(e.kusatmaBonus() * 100)}`]],
      vergid: () => [['Satış geliri', `+%${Math.round(e.vergiDaireGelir() * 100)}`], ['Yüksek vergi huysuzluğu', `−${Math.min(12, b.lv)} az`], ['Çay ikramı', e.cayIkram() ? 'Var: vergi %10 az' : '3 çay olunca vergi %10 az']],
      hamam: () => [['Moral', `+${e.hamamMoral()}`], ['Yaralı iyileşme', `+%${Math.round(e.hamamSifa() * 100)}`]], kervansaray: () => [['Kervan kazancı', `+%${Math.round(e.kervanBonus() * 100)}`], ['Haydut riski', `−%${Math.round(e.kervanRiskAz() * 100)}`]] };
    if (ETKI[b.t] && b.lv > 0) h += `<div class="sec"><b>✨ Etkisi</b>${ETKI[b.t]().map(([a, v]) => `<div class="row"><span>${a}</span><b class="iyi">${v}</b></div>`).join('')}<small>Yükselttikçe güçlenir.</small></div>`;
    if (b.t === 'postane' && b.lv > 0) { const L = e.w.postaLog || [];
      h += `<div class="sec is-kart ${e.postaHazir() ? 'hazir' : ''}"><b>✉️ Posta kutusu</b><small>Her gün bir mektup ve içinde hediye gelir. Postane yükseldikçe hediye büyür. Mektup gelince binanın üstünde zarf görünür.</small>${e.postaHazir() ? '<button class="btn buyuk" data-act="posta">✉️ Mektubu aç</button>' : '<small class="bekl">📭 Bugünün mektubu okundu, yarın yenisi gelir.</small>'}</div>
        <div class="sec"><b>🎁 Ailene hediye yolla</b><small>Postacı kedi hediyeni anında götürür.</small><button class="btn kucuk2 ikincil" data-act="ac" data-arg="aile">Aileyi aç ›</button></div>
        ${L.length ? `<div class="sec"><b>Son mektuplar</b>${L.map((m) => `<div class="mkt"><span>✉️</span><div><b>${m.kim}</b><small>“${m.yazi}”</small><small class="mk-od">${this.odulYazi(m.r)}</small></div></div>`).join('')}</div>` : ''}`; }
    if (b.t === 'vergid' && b.lv > 0) { const T = e.tahsilat(now);
      h += `<div class="sec is-kart ${T.hazir ? 'hazir' : ''}"><b>💰 Vergi tahsilatı</b><small>Kediler 6 saat boyunca vergi biriktirir. Nüfus, kale ve bina seviyesi arttıkça tutar büyür.</small><div class="pbar"><i style="width:${(T.doluluk * 100).toFixed(1)}%"></i></div><small>${T.n} / ${T.tam} konserve${T.hazir ? ' · kasa dolu, topla!' : ` · ${fmtTime(T.kalan)} sonra dolar`}</small><button class="btn ${T.hazir ? 'buyuk' : ''}" data-act="tahsil" ${T.doluluk >= .1 ? '' : 'disabled'}>Vergiyi topla · ${T.n}</button></div>
        <div class="sec"><b>⚖️ Vergi oranı</b><small>Satıştan alınan payı buradan ayarla.</small><button class="btn kucuk2 ikincil" data-act="ac" data-arg="butce">Bütçeyi aç ›</button></div>`; }
    if (b.t === 'kervansaray' && b.lv > 0) { const K = e.konuk(now), ok = K && e.canAfford(K.ver);
      h += `${this.ambarKart('han')}<div class="sec is-kart ${K.ok ? '' : 'hazir'}"><b>🐫 Handaki konuk</b><div class="konuk"><img src="${K.img}" alt=""><div><b>${K.ad}</b><small>“${K.soz}”</small></div></div>
        ${K.ok ? `<small class="bekl">✅ Ağırladın. Yeni konuk ${fmtTime(K.kalan)} sonra gelir.</small>` : `<div class="kn-tk"><div><small>İstediği</small><div class="costs">${this.cost(K.ver)}</div></div><span>→</span><div><small>Bırakacağı</small><div class="costs">${this.odul(K.al)}${K.asker ? `<span class="cost bonus"><img src="${UNITS.kilicli.img}">${K.asker} asker</span>` : ''}</div></div></div><button class="btn buyuk" data-act="konuk" ${ok ? '' : 'disabled'}>${ok ? 'Ağırla' : 'Depoda eksik'}</button><small>${fmtTime(K.kalan)} sonra yola çıkar.</small>`}</div>
        <div class="sec"><b>🏙 Kervan seferi</b><small>${e.w.kervan ? `Kervan yolda: ${fmtTime((e.w.kervan.until - now) / 1000)}` : 'Fazla malını uzak şehirlerde pahalıya sat.'}</small><button class="btn kucuk2 ikincil" data-act="ac" data-arg="kervan">Kervanı aç ›</button></div>`; }
    if (b.t === 'terzi' && b.lv > 0) {
      const u = e.uniforma(now), kil = KOSTUM.map((K, i) => [K, i]).filter(([K]) => !K.sart(e) && K.id !== 'sampiyon' && !K.ozel), c0 = Math.max(1, e.w.castle);
      h += `<div class="sec is-kart ${u ? '' : 'hazir'}"><b>🧵 Üniforma dik</b><small>Seçtiğin üniformayı bütün kediler ${fmtTime(e.uniformaSure())} giyer. Aynı anda tek üniforma olur.</small>
        ${Object.entries(UNIFORMA).map(([id, U]) => `<div class="sus-k ${u?.id === id ? 'giyili' : ''}">${this.kostumIkon({ ...U, sapka: { asker: 'kask', isci: 'hasir', esnaf: 'sarik' }[id] })}<div><b>${U.ad}</b><small>${U.yazi}</small>${u?.id === id ? `<small class="iyi">Giyili · ${fmtTime((u.until - now) / 1000)}</small>` : `<div class="costs">${this.cost(U.cost(c0))}</div>`}</div>${u?.id === id ? '✅' : `<button class="btn kucuk2" data-act="uniforma" data-arg="${id}" ${!u && e.canAfford(U.cost(c0)) ? '' : 'disabled'}>Dik</button>`}</div>`).join('')}</div>
        <div class="sec"><b>👑 Kral kostümü</b><small>Kilitli kostümü şartını beklemeden diktir, sonra kral dolabından giy.</small></div>${kil.length ? kil.map(([K, i]) => { const c = e.dikMaliyet(i); return `<div class="sus-k">${this.kostumIkon(K)}<div><b>${K.ad}</b><small>Şartı: ${K.yazi}</small><div class="costs">${this.cost(c)}</div></div><button class="btn kucuk2" data-act="dik" data-arg="${K.id}" ${e.canAfford(c) ? '' : 'disabled'}>Dik</button></div>`; }).join('') : '<div class="sec"><small>Bütün kostümler açık! 🎉</small></div>'}`;
    }
    if (b.t === 'anit' && b.lv > 0) {
      h += `<div class="sec"><b>🗿 Anıtın gücü</b><div class="row"><span>Bütün üretim ve ordu</span><b class="iyi">+%${b.lv * 3}</b></div><small>Her yükseltme kalıcı +%3 daha verir. Seviye sınırı yok: krallığın büyüdükçe anıt da büyür.</small></div>`;
    }
    if (b.t === 'banka' && b.lv > 0) {
      const K = e.bank, it = e.bankInterest(now), cap = e.bankCap(), r = BANK.rate(b.lv);
      h += `<div class="sec"><b>🏦 Kasa</b><div class="row"><span>Yatırılan</span><b>${K.amt} / ${cap}</b></div><div class="row"><span>Biriken faiz (saatte %${(r * 100).toFixed(1)}, en çok ${BANK.maxH} sa)</span><b class="iyi">+${it}</b></div>
        <div class="row">${[500, 2000].map((n) => `<button class="btn kucuk2" data-act="yatir" data-arg="${n}" ${e.res.konserve >= 1 && K.amt < cap ? '' : 'disabled'}>+${n} yatır</button>`).join('')}<button class="btn kucuk2" data-act="yatir" data-arg="999999999" ${e.res.konserve >= 1 && K.amt < cap ? '' : 'disabled'}>Hepsini</button></div>
        <button class="btn" data-act="cek" ${K.amt ? '' : 'disabled'}>💰 Çek · ${K.amt + it} konserve</button><small>Yatırırken biriken faiz kasaya eklenir. Faiz ${BANK.maxH} saatte durur: arada bir uğra.</small></div>`;
    }
    if (b.t === 'liman' && b.lv > 0) {
      const S = e.w.ship;
      h += `<div class="sec"><b>⛵ Gemi seferleri</b>${S ? `<div class="row"><img class="ikon32" src="${ISLANDS[S.id].img}"><span>${ISLANDS[S.id].ad} yolunda: <b>${fmtTime((S.until - now) / 1000)}</b></span></div>` : '<small>Bir ada seç, gemiye erzak yükle (konserve, yoğurt…), gemi dönünce ganimet depoya gelir. Kırmızı olanlar eksik: dokun, nerede üretildiğini göster.</small>'}
        <div class="adalar">${Object.entries(ISLANDS).map(([id, I]) => `<div class="ada"><img src="${I.img}" alt=""><div><b>${I.ad}</b><small>${fmtTime(Math.round(I.time * Math.max(.5, 1 - .05 * (b.lv - 1))))} · ganimet: ${this.odul(I.rew(b.lv))}${Object.keys(I.rare).map((k) => `<span class="cost bonus"><img src="${(ITEMS[k] || RES[k]).img}">?</span>`).join('')}</small>
          <div class="ada-erzak"><span>Gemiye yüklenecek:</span><div class="costs">${Object.entries(I.cost).map(([k, v]) => { const ok = (e.res[k] || 0) >= v; return `<span class="cost ${ok ? '' : 'eksik'}" ${ok ? '' : `data-act="${e.ekAlinir(k) ? 'eksik' : 'kaynak-git'}" data-arg="${e.ekAlinir(k) ? this.ekArg(I.cost) : k}" role="button"`}><img src="${RES[k].img}">${ok ? v : `${Math.floor(e.res[k] || 0)}/${v}`}</span>`; }).join('')}</div></div>
          ${(() => { const eks = Object.entries(I.cost).filter(([k, v]) => (e.res[k] || 0) < v); return S ? '<button class="btn kucuk2" disabled>⛵ Gemi denizde</button>' : eks.length ? `<button class="btn kucuk2 turuncu" data-act="${this.ekArg(I.cost) ? 'eksik' : 'kaynak-git'}" data-arg="${this.ekArg(I.cost) || eks[0][0]}">${eks.map(([k, v]) => `${Math.ceil(v - (e.res[k] || 0))} ${RES[k].ad.toLowerCase()}`).join(', ')} eksik · tamamla ›</button>` : `<button class="btn kucuk2" data-act="gemi" data-arg="${id}">⛵ Yola çıkar</button>`; })()}</div></div>`).join('')}</div>
        <small>🌊 Adalar haritanın güneyindeki açık denizde. Gemi yola çıkınca limandan denize açıldığını görürsün.</small></div>`;
    }
    if (b.t === 'depo') {
      // v105: depo kategorili ve düzenli: her satır simge, ad, sayı ve doluluk çubuğu
      const DK = [['🪵 Hammadde', ['odun', 'tas', 'demir', 'kalas', 'tugla', 'celik', 'cam', 'mucevher', 'cini', 'kilcik', 'kristal', 'yildiz']],
        ['🌾 Tarla, bahçe ve hayvan', ['havuc', 'marul', 'bugday', 'misir', 'cilek', 'uzum', 'elma', 'cay', 'sut', 'yumurta', 'bal', 'et', 'balik']],
        ['🍞 İşlenmiş ürünler', GOODS.filter((k) => !['havuc', 'marul', 'bugday', 'misir', 'cilek', 'uzum', 'elma', 'cay', 'sut', 'yumurta', 'bal', 'et', 'balik', 'kalas', 'tugla', 'celik', 'cam', 'mucevher', 'cini'].includes(k))]];
      const gor = (k) => RES[k] && ((e.res[k] || 0) > 0 || ['odun', 'tas', 'demir', 'kilcik'].includes(k) || (GOODS.includes(k) && e.goodsKnown().includes(k)) || (k === 'kristal' && e.w.castle >= 11) || (k === 'yildiz' && e.w.castle >= 25));
      const [ds, dt] = this.icSek('depo', [['0', '🪵 Ham'], ['1', '🌾 Tarla'], ['2', '🍞 Ürün'], ['df', '📒 Defter'], ['bl', '📖 Bilgi']]); h += dt;
      if (ds <= '2') h += `<div class="sec">${[DK[+ds]].map(([ad, L]) => { const g = [...new Set(L)].filter(gor); if (!g.length) return '';
        return `<div class="dk-bas">${ad}</div><div class="dk-liste">${g.map((k) => { const v = Math.floor(e.res[k] || 0), c = e.capOf(k), o = Math.min(1, v / Math.max(1, c));
          return `<div class="dk ${o >= 1 ? 'dolu' : ''}" data-act="kaynak" data-arg="${k}"><img src="${RES[k].img}"><span>${RES[k].ad}</span><b>${kisaS(v)}<em>/${kisaS(c)}</em></b><i style="--o:${(o * 100).toFixed(0)}%"></i></div>`; }).join('')}</div>`; }).join('')}<small>Kırmızı = dolu: sat ya da harca. Dokun, nerede üretildiğini gör.</small></div>`;
      if (ds === 'bl') h += `<div class="sec"><div class="dk-acik">Her üründe <b>eldeki / en fazla</b> yazar. Örnek: <b>916/1000</b> → 1000 olunca o ürün artık toplanmaz, tarla ve atölye durur.</div>
        <small>Bir ürüne dokun: ne işe yaradığını ve nerede üretildiğini söyler. 🔒 Her ürünün %${Math.round(Math.min(.6, .3 + e.depoLv * .01) * 100)}'i kasada korunur; hırsızlar sadece fazlasını çalabilir.</small>
        <small>Kral sırtında en çok <b>${e.carry}</b> kılçık taşır. Depoyu yükseltince ikisi de artar.</small></div>
`; if (ds !== 'df') h += this.ambarKart();
      if (ds === 'df') h += this.defterHtml();
      if (ds === 'bl') h += `<details class="nasil"><summary>📖 Ürünler ne işe yarar?</summary><div class="sec"><div class="takas">${['odun', 'tas', 'demir', ...GOODS, 'kristal'].map((k) => { const f = RES[k].from, fb = f && e.done(f)[0]; return `<div class="tk"><img src="${RES[k].img}"><span><b>${RES[k].ad}</b><small>${RES[k].use}</small></span>${f ? (fb ? `<button class="btn kucuk2 ikincil" data-act="git-bina" data-arg="${fb.id}">${B[f].ad}</button>` : `<button class="btn kucuk2 ikincil" data-act="ac-menu" data-arg="insa:${f}">Kur</button>`) : ''}</div>`; }).join('')}</div></div></details>
        <div class="sec"><b>Hızlandırma kartları</b><div class="row">${Object.entries(SPEEDUP).map(([k, v]) => `<span class="cost"><img src="img/i-hizlan.png">${v.ad} ×${e.item(k)}</span>`).join('')}</div>
        <small>Haftalık sandıktan, seferlerden ve gezgin tüccardan çıkar. İnşaat, araştırma ve eğitimde kullanılır.</small></div>`;
    }
    if (b.t === 'kedievi') h += `<div class="sec"><span>Bu evde <b>${e.evPop(b.lv)}</b> işçi yaşıyor · sonraki seviye ${e.evPop(b.lv + 1)}.</span><small>İşçi yetmezse evlere kendiliğinden yeni kediler taşınır. Krallıkta ${e.pop} kedi var, ${e.used} tanesi binalarda çalışıyor. ${e.free > 0 ? `${e.free} kedi de ekiplerde: inşaatı hızlandırır, kapıyı korur, ürün ve konserve getirir.` : 'Ekiplere kedi kalmadı: yeni işler için kedi evini büyüt.'}</small></div>`;
    if (b.t === 'yardimci') h += `<div class="sec"><span><b>${LV.helpers(b.lv)}</b> yardımcı kedi kılçık topluyor.</span></div>`;
    if (d.army) h += this.runSerit(b.t) + this.vEgitim(b);
    if (b.t === 'akademi') h += this.vArastirma(); if (b.lv > 0 && ['demir', 'oduncu', 'tasocagi'].includes(b.t)) h += this.ocGit({ demir: 'demir', oduncu: 'odun', tasocagi: 'tas' }[b.t]);
    if (b.t === 'salon') h += this.vSalon();
    if (b.t === 'zindan') h += this.vZindan();
    if (b.t === 'revir') { const wn = e.armyCount(e.wounded); h += `<div class="sec"><b>Yaralılar: ${wn}/${e.revirCap}</b><div class="row">${Object.entries(e.wounded).filter(([, n]) => n).map(([k, n]) => `<span class="cost"><img src="${UNITS[k].img}">${n}</span>`).join('') || '<small>Revir boş.</small>'}</div><small>Her ${Math.max(1.5, 8 / b.lv).toFixed(1).replace('.0', '')} sn'de 1 yaralı iyileşip orduya döner, 1 balık yer (balık yoksa yavaş). Revir doluysa yaralananların yarısı kaçıp kurtulur, yarısı kaybolur. Ordun yaralıyken düşman daha geç gelir.</small></div>`; }
    if (b.t === 'kule') h += `<div class="sec"><span>Kuleler kale seviyesiyle sınırlı: <b>${e.list('kule').length}/${e.maxKule}</b></span></div>`;
    if (b.lv > 0) h += this.tavsiyeHtml(b) + (yolK.includes('yol-sat bos') ? '' : yolK);
    // yükselt
    if (!b.until && b.lv < e.maxLv(b.t)) {
      const L = LV.info(b.t, b.lv + 1), ok = e.canUpgrade(b);
      h += `<div class="sec up alt-sabit"><div class="costs">${this.cost(L.cost)}<span class="cost"><img src="img/r-saat.png">${fmtTime(L.time)}</span></div>
        ${this.upNote(b)}
        ${ok.ok ? `<button class="btn buyuk" data-act="yukselt" data-arg="${id}">${b.lv + 1}. seviyeye yükselt</button>` : `<small class="why">${b.lv + 1}. seviye: ${ok.why}</small>`}</div>`;
    }
    return [d.ad, h];
  }
  // v162: uzun sayfalar küçük sekmelere bölünür: [seçili, html]
  icSek(id, L) { const S = (this._ic ??= {}), sec = L.some(([k]) => k === S[id]) ? S[id] : L[0][0]; return [sec, `<div class="sekme ic-sek">${L.map(([k, t, r]) => `<button class="${sec === k ? 'secili' : ''}" data-act="ic-sek" data-arg="${id}:${k}">${t}${r ? `<i class="sek-r ${r === true ? 'yuk' : ''}" aria-label="${r === true ? 'yükseltme var' : r + ' hazır'}">${r === true ? '▲' : r > 99 ? '99+' : r}</i>` : ''}</button>`).join('')}</div>`]; }
  // v143: "şimdi ne yapmalı" kartı ve açık etkinlik ipucu
  tavsiyeHtml(b) {
    const e = this.eco, E = e.etkinlikIpucu(b), T = e.tavsiye(b);
    return (E ? `<button class="etk-ip" data-act="ac" data-arg="etkinlik"><img src="${E.img}" alt=""><span><b>🎪 Bu etkinlikte var: ${E.ad}</b><small>${E.yazi}</small></span><em>›</em></button>` : '') + (T.length ? `<div class="tavsiye">${T.map((x) => `<button ${x.g ? `data-act="tavsiye" data-arg="${x.g[0]}:${x.g[1]}"` : 'disabled'}><i>${x.i}</i><span><b>${x.t}</b><small>${x.a}</small></span>${x.g ? '<em>›</em>' : ''}</button>`).join('')}</div>` : '');
  }
  kostumIkon(K) { const r = '#' + (K.cape ?? K.renk).toString(16).padStart(6, '0'), k = K.fur ? '#' + K.fur.toString(16).padStart(6, '0') : '#f08a2c';
    const s = { tac: '<path d="M19 13l3-7 5 5 5-7 5 7 5-5 3 7v5H19z" fill="#f2c14e" stroke="#9a6a10"/>', kask: '<path d="M19 18a13 11 0 0 1 26 0z" fill="#b8bdc8" stroke="#6a6f7c"/><path d="M32 7c5-6 9-3 9 1-4-1-6 0-9 2z" fill="#d8262e"/>', korsan: '<path d="M14 17c6-13 30-13 36 0-10-4-26-4-36 0z" fill="#23232b" stroke="#000"/><circle cx="32" cy="12" r="2.6" fill="#fff"/>', hasir: '<ellipse cx="32" cy="17" rx="19" ry="4" fill="#e3c27a" stroke="#a88640"/><path d="M23 16c0-10 18-10 18 0z" fill="#e3c27a" stroke="#a88640"/>', sarik: '<path d="M19 17c-1-13 27-13 26 0z" fill="#fff" stroke="#b9a7c9"/><circle cx="32" cy="10" r="3" fill="#d8262e"/>' }[K.sapka] || '';
    return `<svg class="kst" viewBox="0 0 64 64" aria-hidden="true"><path d="M20 30c-6 8-10 18-11 29 14 5 32 5 46 0-1-11-5-21-11-29z" fill="${r}" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/><path d="M9 57c14 5 32 5 46 0v4c-14 5-32 5-46 0z" fill="#f2c14e"/><path d="M18 14l3-6 6 4zM46 14l-3-6-6 4z" fill="${k}"/><circle cx="32" cy="22" r="13" fill="${k}"/><ellipse cx="32" cy="27" rx="7" ry="5" fill="#fff3dc"/><circle cx="27" cy="21" r="2.4"/><circle cx="37" cy="21" r="2.4"/><path d="M30 25h4l-2 2z" fill="#e8788a"/>${s}<path d="M20 34q12 8 24 0" fill="none" stroke="#f2c14e" stroke-width="3"/></svg>`; }
  // v143: krallık seviyesi ayrıntısı
  vSeviye() {
    const e = this.eco, w = e.w, need = xpNeed(w.lvl), k = Math.min(1, w.xp / need), kal = Math.max(0, Math.ceil(need - w.xp));
    const yol = [['📋', 'Sipariş teslim et', 'siparis:'], ['🔨', 'Bina kur, yükselt', 'proje:'], ['📅', 'Günlük görev bitir (25)', 'gunluk:'], ['⚔', 'Düşman yen (1), patron (25)', 'plan:'], ['🗼', 'Sonsuz Kule', 'kulesi:'], ['✉️', 'Kraliyet mektubu (80)', 'siparis:']].filter(([, , g]) => g !== 'kulesi:');
    return ['Krallık seviyesi', `<div class="sec sv-kart"><div class="sv-halka" style="--k:${(k * 360).toFixed(1)}deg"><div><b>${w.lvl}</b><small>seviye</small></div></div>
      <div class="sv-yan"><b>${w.lvl + 1}. seviyeye ${kisaS(kal)} XP kaldı</b><div class="pbar xp"><i style="width:${(k * 100).toFixed(1)}%"></i></div><small>${kisaS(Math.floor(w.xp))} / ${kisaS(need)} XP · %${Math.floor(k * 100)}</small></div></div>
      <div class="sec"><b>Seviye ne kazandırır?</b><small>Kral daha dayanıklı olur (can ${120 + w.lvl * 8} → ${128 + w.lvl * 8}), sezon kartı ilerler ve yeni unvanlar açılır.</small></div>
      <div class="sec"><b>XP nasıl kazanılır?</b><div class="tavsiye">${yol.map(([i, t, g]) => `<button data-act="tavsiye" data-arg="${g}"><i>${i}</i><span><b>${t}</b></span><em>›</em></button>`).join('')}</div></div>
      <button class="btn ${e.eyHazir() ? '' : 'ikincil'}" data-act="ac-menu" data-arg="efsaneyolu"><img class="ey-dg" src="img/y/arma-${e.eyArma() || 1}.webp" alt=""> Efsane Yolu${e.eyHazir() ? ` · ${e.eyHazir()} ödül` : w.lvl < 250 ? ' · 250. seviyede' : ''}</button>
      <button class="btn ikincil" data-act="karakter" data-arg="kral">👑 Kral Tekir'in sayfası</button>`];
  }
  // v143: depodan bugün çıkanlar: ürün nereye gitti
  defterHtml() {
    const e = this.eco, L = Object.keys(RES).map((k) => ({ k, b: e.defterOku(k).bugun })).filter((x) => x.b.length).map((x) => ({ ...x, d: x.b.reduce((a, [, n]) => a + n, 0) * (RES[x.k].fiyat || RES[x.k].deger || 1) })).sort((a, b) => (b.k === 'sofra') - (a.k === 'sofra') || b.d - a.d);
    if (!L.length) return '<div class="sec"><b>📒 Depo defteri</b><small>Bugün depodan henüz bir şey çıkmadı.</small></div>';
    const hep = this._defter, G = hep ? L : L.slice(0, 5), RENK = ['#e08a1e', '#3b82c4', '#4c9a3a', '#a052b8', '#c4483a', '#7d6c4c'];
    return `<div class="sec defter"><div class="df-bas"><b>📒 Bugün depodan çıkanlar</b><small>${L.length} ürün</small></div>${G.map(({ k, b }) => { const top = b.reduce((a, [, n]) => a + n, 0), D = b.length > 6 ? [...b.slice(0, 5), ['Diğer', b.slice(5).reduce((a, [, n]) => a + n, 0)]] : b;
      return `<details class="df"><summary><img src="${RES[k].img}" alt=""><span><b>${RES[k].ad}</b><i class="df-cub">${D.map(([, n], i) => `<u style="flex:${Math.max(.03, n / top).toFixed(3)};background:${RENK[i]}"></u>`).join('')}</i></span><em>−${kisaS(Math.ceil(top))}</em></summary><div>${D.map(([ne, n], i) => `<p><u style="background:${RENK[i]}"></u><span>${ne}</span><b>${kisaS(Math.ceil(n))}</b><small>%${Math.max(1, Math.round(n / top * 100))}</small></p>`).join('')}</div></details>`; }).join('')}${L.length > 5 ? `<button class="df-hep" data-act="defter">${hep ? 'Kısalt' : `Hepsini göster (${L.length})`}</button>` : ''}</div>`;
  }
  upNote(b) {
    const d = B[b.t], n = b.lv;
    if (b.t === 'depo') return `<small>Depo ${LV.cap(n)} → ${LV.cap(n + 1)} · Taşıma ${LV.carry(n)} → ${LV.carry(n + 1)}</small>`;
    if (d.prod) return `<small>Hız ${LV.every(b.t, n)} → ${LV.every(b.t, n + 1)} sn · İşçi yeri ${LV.slots(b.t, n)} → ${LV.slots(b.t, n + 1)} · Birikim ${LV.buf(b.t, n)} → ${LV.buf(b.t, n + 1)}</small>`;
    if (b.t === 'kedievi') return `<small>İşçi ${this.eco.evPop(n)} → ${this.eco.evPop(n + 1)}</small>`;
    if (d.market) return `<small>Taşıma ${this.eco.arabaKap(n)} → ${this.eco.arabaKap(n + 1)} · Yol ${LV.trip(n)} → ${LV.trip(n + 1)} sn</small>`;
    if (d.farm) return `<small>Hasat havuç ${LV.yield('havuc', n)} → ${LV.yield('havuc', n + 1)}</small>`;
    if (d.helpers) return `<small>Yardımcı ${LV.helpers(n)} → ${LV.helpers(n + 1)}</small>`;
    if (d.army) return `<small>Askerler %12 güçlenir · ordu kapasitesi +4</small>`;
    if (b.t === 'akademi') return `<small>Araştırma sınırı ${n * 2} → ${(n + 1) * 2}</small>`;
    if (b.t === 'revir') return `<small>Revir ${20 + 15 * (n - 1)} → ${20 + 15 * n} yatak, daha hızlı iyileşme</small>`;
    return '';
  }

  // ---------------- asker eğitimi
  vEgitim(b) {
    const e = this.eco, now = Date.now(), q = b.tq || [];
    const ev = e.armyCount(), ft = e.fetihAsker(), eg = e.trainingCount(), cp = e.armyCap, tp = ev + ft + eg, bos = cp - tp, yz = (n) => Math.min(100, n / cp * 100); // v170: sınırı dolduran herkes görünür
    let h = `<div class="ordu-serit"><span>⚔ Ordu</span><div class="pbar os-bar"><i style="width:${yz(ev)}%"></i><i class="os-ft" style="width:${Math.min(100 - yz(ev), yz(ft))}%"></i><i class="os-eg" style="width:${Math.min(Math.max(0, 100 - yz(ev + ft)), yz(eg))}%"></i></div><b>${tp}/${cp}${tp > cp ? ' ⚠' : ''}</b>${ft || eg ? `<small><span>${ev} kalede</span>${ft ? `<span class="os-n-ft">${ft} fetihte</span>` : ''}${eg ? `<span class="os-n-eg">${eg} eğitimde</span>` : ''}</small>` : ''}</div>${bos <= 0 ? `<div class="os-dolu"><b>Ordu sınırı dolu</b><small>${ft ? `${ft} askerin fetihte. Muhafızı azalt ya da ` : ''}Kışla, Okçu Evi, Topçu Atölyesi veya kaleyi yükselt.</small>${ft ? '<button class="btn kucuk2 ikincil" data-act="ac" data-arg="fetih">Fetih</button>' : ''}</div>` : ''}`;
    const oto = e.w.otoTakviye !== false;
    h += `<div class="oto-tk ${oto ? 'acik' : ''}"><div><b>🔁 Otomatik takviye: ${oto ? 'AÇIK' : 'KAPALI'}</b><small>Düşen askerler kendiliğinden yeniden eğitilir (kaynak harcar).</small></div><button class="btn kucuk2 ${oto ? 'ikincil' : ''}" data-act="oto-tk">${oto ? 'Kapat' : 'Aç'}</button></div>`;
    const AR = B[b.t].army, ask = AR.includes(this._ask) ? this._ask : AR[0];
    if (AR.length > 1) h += `<div class="as-sec">${AR.map((k) => `<button class="${k === ask ? 'secili' : ''} ${(UNITS[k].castle || 1) > e.w.castle ? 'kilitli' : ''}" data-act="as-sec" data-arg="${k}"><img src="${UNITS[k].img}" alt=""><small>${UNITS[k].ad.replace(' Kedi', '')}</small><b>${(UNITS[k].castle || 1) > e.w.castle ? `🔒 ${UNITS[k].castle}` : e.army[k] || 0}</b></button>`).join('')}</div>`;
    for (const k of [ask]) {
      const U = UNITS[k], st = e.unitStats(k);
      const rk = e.rank(k), R = RANKS[rk - 1], cr = e.canRank(k);
      h += `<div class="asker-kart"><div class="ak-bas"><img class="rutbe" src="${R.img}" alt=""><b>${R.ad} ${U.ad}</b><span class="ak-elde">Elde <b>${e.army[k]}</b>${e.hedef[k] > e.army[k] ? `<small> / hedef ${e.hedef[k]}</small>` : ''}</span></div>
        <div class="ak-govde"><div class="ak-resim"><img src="${U.img}" alt=""></div><div class="ak-bilgi">
          <div class="ak-stat"><span>❤ ${st.hp}</span><span>⚔ ${st.dmg}</span><span>${U.range > 2 ? '🏹 Menzil ' + U.range : '🗡 Yakın'}</span></div>
          <small class="ak-desc">${U.desc}</small>
          ${rk < RANKS.length ? `<div class="ak-terfi"><small>Terfi → <b>${RANKS[rk].ad}</b> · +%30 can ve hasar</small>${cr.ok ? `<button class="btn kucuk2" data-act="terfi" data-arg="${k}">Terfi ${this.cost(e.rankCost(k))}</button>` : `<small class="why">${cr.why}</small>`}</div>` : '<small class="iyi">En yüksek rütbe!</small>'}
        </div></div>
        <div class="ak-alt"><div class="costs">${this.cost(U.cost)}<span class="cost"><img src="img/r-saat.png">${fmtTime(U.time)}</span></div>
          ${(U.castle || 1) > e.w.castle ? `<small class="why">🔒 Kale ${U.castle}. seviyede açılır</small>` : ''}<div class="ak-egit" ${(U.castle || 1) > e.w.castle ? 'hidden' : ''}>${[1, 5, 10].map((n) => { const c = e.canTrain(b, k, n); return `<button class="btn kucuk2" data-act="egit" data-arg="${b.id}:${k}:${n}" ${c.ok ? '' : 'disabled'}>+${n}</button>`; }).join('')}</div></div></div>`;
    }
    if (q.length) h += `<div class="sec"><b>Eğitim sırası</b><div class="row q">${q.map((it, i) => `<span class="qi"><img src="${UNITS[it.k].img}">${it.n}${i === 0 ? ' · ' + fmtTime((it.until - now) / 1000) : ''}</span>`).join('')}</div>${this.hizlan('train', b.id)}</div>`;
    return h;
  }
  // ---------------- akademi
  vArastirma() {
    const e = this.eco, now = Date.now(), R = e.w.research;
    let h = '';
    if (R) { const k = Math.min(1, (now - R.start) / (R.until - R.start)); h += `<div class="sec"><b>${RESEARCH[R.id].ico} ${RESEARCH[R.id].ad} ${e.techLv(R.id) + 1}. seviye araştırılıyor</b><div class="pbar"><i style="width:${k * 100}%"></i></div><small>${fmtTime((R.until - now) / 1000)} kaldı</small>${this.hizlan('research', 0)}</div>`; }
    const D = DALLAR[this.dal] ? this.dal : 'uretim', X = DALLAR[D], top = e.dalLv(D);
    h += `<div class="dal-sec">${Object.entries(DALLAR).map(([k, d]) => `<button class="${k === D ? 'secili' : ''}" style="--r:${d.renk}" data-act="dal" data-arg="${k}"><span>${d.ikon}</span><b>${d.ad}</b><small>toplam sv. ${e.dalLv(k)}</small></button>`).join('')}</div>`;
    for (const L of X.kol) h += `<div class="agac" style="--r:${X.renk}">${L.map((id) => { const r = RESEARCH[id], l = e.techLv(id), c = e.researchCost(id), ok = e.canResearch(id), kil = e.onKosul(id);
      return `<div class="agac-dal ${kil ? 'kilitli' : l ? 'acik' : ''}"><i class="agac-nk">${kil ? '<img src="img/mo/i-kilit.webp" alt="Kilitli">' : l}</i><div class="sec arastir"><div class="row"><b>${r.ico} ${r.ad}</b>${ok.ok ? `<button class="btn kucuk2" data-act="arastir" data-arg="${id}">Araştır</button>` : ''}</div>
        <small>${r.desc}${l ? ` · şu an +%${Math.round(l * r.per * 100)}` : ''}</small>${kil ? `<small class="why">${ok.kilit ? ok.why : `Önce ${RESEARCH[kil].ad} ${ON_LV}. seviye olmalı`}</small>` : `<div class="costs">${this.cost(c.cost)}<span class="cost"><img src="img/r-saat.png">${fmtTime(c.time)}</span></div>${!ok.ok && !R ? `<small class="why">${ok.why}</small>` : ''}`}</div></div>`; }).join('')}</div>`;
    const sec = e.w.uzman?.[D], uc = e.uzmanUcret(D);
    h += `<div class="sec"><b>⭐ ${X.ad} uzmanlığı</b><small>${top < UZ_LV ? `Bu dalda toplam ${UZ_LV} seviyeye ulaşınca ikisinden birini seçersin (şu an ${top}).` : sec ? `Seçimini değiştirebilirsin: ${uc} konserve.` : 'Birini seç, ilk seçim bedava!'}</small><div class="vergi-sec">${Object.entries(X.uz).map(([k, u]) => `<button class="${sec === k ? 'secili' : ''}" data-act="uzman" data-arg="${D}:${k}" ${top < UZ_LV ? 'disabled' : ''}><span>${u.ikon}</span><b>${u.ad}</b><small>${sec === k ? '✓ ' : ''}${u.yazi}</small></button>`).join('')}</div></div>`;
    return h;
  }
  // ordu ve sefer sayfası: seferSayfa.js
  // ---------------- Çanta: Kaynak · Hızlandırma · Eşya
  vCanta() {
    const e = this.eco, now = Date.now(), tab = this.cantaTab || 'kaynak';
    let h = '';
    const kare = (img, n, ad, cls = 'mavi') => `<div class="canta-kare"><span class="ok-kare ${cls}"><img src="${img}" alt=""><i>${n}</i></span><small>${ad}</small></div>`;
    const kisa = (v) => v >= 1e6 ? (v / 1e6).toFixed(1).replace('.0', '') + 'M' : v >= 1e4 ? Math.round(v / 1000) + 'B' : Math.floor(v);
    if (tab === 'kaynak') h += `<div class="canta-izgara">${['konserve', 'odun', 'tas', 'demir', ...GOODS, 'kristal', 'yildiz'].filter((k) => (e.res[k] || 0) >= 1).map((k) => kare(RES[k].img, kisa(e.res[k]), RES[k].ad, k === 'konserve' ? 'yesil' : 'mavi')).join('')}</div><button class="btn ikincil" data-act="ac-menu" data-arg="depo">Depoya git</button>`;
    else if (tab === 'hiz') {
      h += `<div class="canta-izgara">${Object.entries(SPEEDUP).map(([k, v]) => kare('img/i-hizlan.png', e.item(k), v.ad, 'yesil')).join('')}</div>`;
      const isler = [...e.w.bld.filter((b) => b.until > now).map((b) => ({ ad: `🔨 ${B[b.t].ad} Sv ${b.lv + 1}`, kalan: b.until - now, what: 'bld', id: b.id })),
        ...(e.w.research?.until > now ? [{ ad: '📚 Araştırma', kalan: e.w.research.until - now, what: 'research', id: 0 }] : []),
        ...e.w.bld.filter((b) => b.tq?.length).map((b) => ({ ad: `⚔ ${B[b.t].ad} eğitimi`, kalan: Math.max(...b.tq.map((q) => q.until)) - now, what: 'train', id: b.id }))];
      h += `<div class="sec"><b>Süren işler</b>${isler.length ? isler.map((x) => `<div class="is-satir"><div><b>${x.ad}</b><small>${fmtTime(x.kalan / 1000)} kaldı</small></div>${this.hizlan(x.what, x.id) || '<small>Kart yok</small>'}</div>`).join('') : '<small>Şu an süren bir iş yok.</small>'}</div>`;
    } else {
      const it = Object.entries(ITEMS).filter(([k]) => !SPEEDUP[k] && e.item(k) > 0);
      h += it.length ? `<div class="canta-izgara">${it.map(([k, I]) => kare(I.img, e.item(k), I.ad, 'mor')).join('')}</div>` : '<div class="sec"><small>Çantan boş. Anahtar, parça ve iksirler burada birikir.</small></div>';
      if (e.item('anahtar')) h += '<button class="btn" data-act="karakter" data-arg="@sandik">🗝 Kahraman sandığını aç</button>';
      if (['ib', 'ic', 'ik'].some((k) => e.item(k))) h += '<button class="btn ikincil" data-act="ac-menu" data-arg="bina:' + (e.list('iksir')[0]?.id ?? '') + '">🧪 İksirhaneye git</button>';
    }
    return ['Çanta', this.yanSayfa([['kaynak', 'img/i-depo.png', 'Kaynak'], ['hiz', 'img/i-hizlan.png', 'Hızlandır'], ['esya', 'img/sim/canta.webp', 'Eşya']].map(([k, img, ad]) => ({ act: 'canta-tab', arg: k, img, ad, sec: tab === k })), h)];
  }
  // ---------------- Ayarlar
  // v155: sohbet kurulumu: kural metni yöneticinin kimliğiyle hazırlanır, üyeler buradan seçilir
  admSohbet(A) {
    const U = this._uye; if (!U) { this._uye = { loading: true }; const oku = () => cloudUyeler().then((r) => { this._uye = r; if (this.cur?.kind === 'admin') this.render(); return r; });
      fetch('firestore.rules', { cache: 'no-store' }).then((r) => r.text()).then((t) => { if (t.includes('YONETICI_UID')) this._kural = t.replace('YONETICI_UID', A.me); }).catch(() => {});
      oku().then((r) => { const ben = A.list.find((p) => p.uid === A.me); if (r.list && ben && !r.list.some((u) => u.uid === A.me)) cloudUyeYaz(A.me, ben.ad).then(oku); }); return ''; }
    if (U.loading) return ''; if (U.list) return `<div class="adm-kural"><b>💬 Aile sohbeti açık</b><small>${U.list.length} üye var. Oyuncular sekmesinde kişiye dokun, sohbete ekle ya da çıkar.</small></div>`;
    if (U.error !== 'izin') return `<div class="adm-kural"><b>💬 Aile sohbeti</b><small>${U.error}</small></div>`;
    return `<div class="adm-kural"><b>💬 Aile sohbetini aç</b><ol><li><b>Kuralı kopyala</b> düğmesine bas.</li><li><b>Firebase'i aç</b> düğmesine bas. Oyunu kurarken kullandığın Google hesabıyla gir.</li><li>Açılan sayfadaki yazıların hepsini sil, kopyaladığını yapıştır.</li><li><b>Publish</b> (Yayınla) düğmesine bas.</li><li>Oyuna dön, <b>Yenile</b>'ye bas. Oyuncuların yanında "Aile sohbetine ekle" çıkar.</li></ol><button class="btn" data-act="kural-kopya" ${this._kural ? '' : 'disabled'}>1. Kuralı kopyala</button> <a class="btn ikincil" style="text-decoration:none" target="_blank" rel="noopener" href="https://console.firebase.google.com/project/pati-kalesi/firestore/rules">2. Firebase'i aç</a></div>`;
  }
  vTerhis() {
    const e = this.eco, f = e.orduFazlasi(), ks = Object.keys(UNITS).filter((k) => (e.army[k] || 0) > 0);
    let h = `<p class="desc">Fazla askerleri terhis et: evlerine dönerler, <b>eğitim masraflarının yarısı</b> geri gelir. Sınırı aşan her asker saatlik maaş istiyor.</p>
      <div class="sz-bar ince"><span>Ordu ${e.armyCount()} / sınır ${e.armyCap}${f ? ` · <b style="color:#c2412b">${f} fazla</b>` : ' · fazla yok'}</span></div><div class="sus-liste">`;
    if (!ks.length) h += '<div class="sec"><small>Orduda asker yok.</small></div>';
    for (const k of ks) { const n = e.army[k], U = UNITS[k], r1 = e.terhisIade(k, 1);
      h += `<div class="sus-k"><img class="tf-img" src="${U.img}" alt="" style="width:44px;height:44px;border-radius:10px;object-fit:cover"><div><b>${U.ad} · ${n}</b><small>Asker başı geri: ${Object.entries(r1).map(([a, v]) => `${v} ${RES[a]?.ad?.toLowerCase() || a}`).join(', ') || 'yok'}</small></div>
        <div style="display:flex;flex-direction:column;gap:4px;flex:none;width:64px"><button class="btn kucuk2 ikincil" data-act="terhis" data-arg="${k}:1">−1</button>${n >= 10 ? `<button class="btn kucuk2 ikincil" data-act="terhis" data-arg="${k}:10">−10</button>` : ''}${f > 0 ? `<button class="btn kucuk2" data-act="terhis" data-arg="${k}:${Math.min(n, f)}">−${Math.min(n, f)}</button>` : ''}</div></div>`; }
    return ['🎖 Terhis', h + '</div>'];
  }
  vSus(sec) {
    const e = this.eco, c = Math.max(1, e.w.castle), env = e.w.susEnv || {};
    const top = { uretim: e.susBonus('uretim'), ordu: e.susBonus('ordu'), moral: e.susBonus('moral') };
    let h = `<p class="desc">${e.w.castle >= 4 ? 'Kale meydanında, kalenin çevresindeki' : 'Kalenin önündeki'} ${SUS_YER.length} yere süs koy. Bazıları küçük bonus verir (en fazla üretim +%5, ordu +%5, moral +10). Ailen ziyarete gelince süslerini görür.</p>
      <div class="sz-bar ince"><span>Şu an: üretim +%${Math.round(top.uretim * 100)} · ordu +%${Math.round(top.ordu * 100)} · moral +${top.moral}</span></div><div class="sus-yer">`;
    SUS_YER.forEach((_, i) => { const t = e.sus[i]; h += `<button class="sy ${sec == i ? 'secili' : ''} ${t ? 'dolu' : ''}" data-act="sus-sec" data-arg="${i}"><span>${t ? SUS[t].ikon : '➕'}</span><small>${i + 1}. yer</small></button>`; });
    h += '</div>';
    if (sec != null && sec !== '') {
      const t = e.sus[sec];
      h += `<div class="sec"><b>${+sec + 1}. yer ${t ? `· ${SUS[t].ad}` : ''}</b>${t ? `<button class="btn kucuk2 ikincil" data-act="sus-kaldir" data-arg="${sec}">Kaldır</button> <button class="btn kucuk2 ikincil" data-act="sus-goster" data-arg="${sec}">📍 Göster</button>` : ''}</div><div class="sus-liste">`;
      for (const [id, D] of Object.entries(SUS)) {
        if (D.ozel && !env[id]) continue;
        const cost = D.ozel ? null : D.cost(c);
        h += `<div class="sus-k"><span class="sus-i">${D.ikon}</span><div><b>${D.ad}</b><small>${D.yazi}</small><div class="costs">${cost ? this.cost(cost) : `<span class="cost">Elinde ${env[id]}</span>`}</div></div><button class="btn kucuk2" data-act="sus-koy" data-arg="${sec}:${id}" ${!cost || e.canAfford(cost) ? '' : 'disabled'}>Koy</button></div>`;
      }
      h += '</div>';
    } else h += '<div class="sec"><small>Bir yere dokun, oraya ne koyacağını seç.</small></div>';
    return ['🌷 Kale süsleri', h];
  }
  hataHtml() { let L = []; try { L = JSON.parse(localStorage.getItem('pk_hata') || '[]'); } catch { /* yok */ } if (!L.length) return '';
    return `<div class="sec ayar"><b>🩺 Hata defteri</b><small>Oyun takılırsa buradakini kopyalayıp gönder, sebebini bulalım.</small>${L.slice(0, 3).map((h) => `<small>${new Date(h.t).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · ${h.v} · ${h.m.replace(/[<>&]/g, '')}${h.n > 1 ? ` (${h.n} kez)` : ''}</small>`).join('')}<div class="row"><button class="btn kucuk2 ikincil" data-act="hata-kopya">Kopyala (${L.length})</button><button class="btn kucuk2 ikincil" data-act="hata-sil">Temizle</button></div></div>`; }
  yedekHtml() {
    const L = Save.yedekler(), B0 = this._bulutYedek;
    if (B0 === undefined) { this._bulutYedek = null; Save.bulutYedek().then((y) => { this._bulutYedek = y || false; if (this.cur?.kind === 'ayarlar') this.render(); }); }
    const satir = (y, src, i) => `<div class="kv-row"><span>${src === 'bulut' ? '☁️' : '📱'}</span><span>${{ telefon: 'Seçmediğin telefon kaydı · ', bulut: 'Seçmediğin bulut kaydı · ', geri: 'Geri yüklemeden önce · ' }[y.ad] || ''}${new Date(y.t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })} · Sv ${y.lvl} · ${castleName(y.castle || 1)}</span><button class="btn kucuk2 ikincil" data-act="yedek" data-arg="${src}:${i}">Geri yükle</button></div>`;
    return `<small>Her gün kendiliğinden yedek alınır: telefonda son 3 gün, bulutta 1 gün.</small>${L.map((y, i) => satir(y, 'tel', i)).join('')}${B0 ? satir(B0, 'bulut', 0) : ''}${!L.length && !B0 ? '<small>Henüz yedek yok (yarın oluşur).</small>' : ''}`;
  }
  vAyarlar() {
    const s = this.sfx, g = this.g, q = g.kalite || 'orta', sars = localStorage.getItem('pk_sars') !== '0';
    const sec = (act, val, cur, t) => `<button class="${cur ? 'secili' : ''}" data-act="${act}" data-arg="${val}">${t}</button>`;
    return ['Ayarlar', `<div class="sec ayar"><b>🔊 Ses</b><div class="ayar-satir"><button class="btn kucuk2 ${s.muted ? 'ikincil' : ''}" data-act="ses-ac">${s.muted ? 'Kapalı' : 'Açık'}</button><input id="ses-vol" class="kay" type="range" min="0" max="1" step=".05" value="${s.vol}" aria-label="Ses seviyesi"></div></div>
      <div class="sec ayar"><b>🎨 Grafik kalitesi</b><div class="sekme">${sec('kalite', 'endusuk', q === 'endusuk', 'En düşük')}${sec('kalite', 'dusuk', q === 'dusuk', 'Düşük')}${sec('kalite', 'orta', q === 'orta', 'Orta')}${sec('kalite', 'yuksek', q === 'yuksek', 'Yüksek')}</div><small>Kasıyorsa <b>Düşük</b> seç: gölgeler, arılar, balıklar, yağış ve devriyeler kapanır, uzak ağaçlar azalır. Hâlâ kasıyorsa <b>En düşük</b>: çözünürlük de düşer, saniyede 30 kare çizilir (pil dostu). Seçimin hatırlanır.</small></div>
      <div class="sec ayar"><b>👑 Kral Tekir</b><div class="sekme">${sec('kral3', 'yeni', localStorage.getItem('pk_kral') !== 'eski', 'Yeni')}${sec('kral3', 'eski', localStorage.getItem('pk_kral') === 'eski', 'Eski')}</div>${q === 'endusuk' ? '<small>Yeni kral en düşük grafikte görünmez.</small>' : ''}</div>
      <div class="sec ayar"><b>🔠 Yazı boyutu</b><div class="sekme">${sec('yazi', 'normal', localStorage.getItem('pk_yazi') !== 'buyuk', 'Normal')}${sec('yazi', 'buyuk', localStorage.getItem('pk_yazi') === 'buyuk', 'Büyük')}</div><small>Sayfalardaki yazılar büyür, okuması kolaylaşır.</small></div>
      <div class="sec ayar"><b>💡 Bilgi kartları</b><div class="sekme">${sec('bilkart', 'ac', !this.eco?.w?.bil?.k, 'Açık')}${sec('bilkart', 'kapa', !!this.eco?.w?.bil?.k, 'Kapalı')}</div><small>Bunu biliyor muydun? Günde en çok 2 kart çıkar, her konu bir kez.</small></div>
      <div class="sec ayar"><b>⚔ Saldırı sıklığı</b><div class="sekme">${sec('sik', 'normal', localStorage.getItem('pk_sik') !== 'az', 'Normal')}${sec('sik', 'az', localStorage.getItem('pk_sik') === 'az', 'Az')}</div><small>Az: saldırılar daha seyrek gelir, rahat oynarsın (bir sonraki saldırıdan itibaren).</small></div>
      <div class="sec ayar"><b>📳 Ekran sarsıntısı</b><div class="sekme">${sec('sars', '1', sars, 'Açık')}${sec('sars', '0', !sars, 'Kapalı')}</div></div>
      <div class="sec ayar"><b>💾 Yedekler</b>${this.yedekHtml()}</div>
      <div class="sec ayar"><b>👤 Hesap</b><div class="ayar-satir hsl-satir"><button class="btn kucuk2 ikincil" data-act="hesap-cik">Çıkış yap</button><button class="btn kucuk2 hsl-kirmizi" data-act="hesap-sil">Hesabı sil</button></div><small>Çıkışta krallığın saklanır, başka hesapla girebilirsin.</small></div>
      ${this.hataHtml()}
      <div class="sec ayar"><b>ℹ️ Oyun</b><small data-act="surum-tik">Pati Kalesi · sürüm ${window.PK_SURUM || ''}</small></div>`];
  }


  // ---------------- uzak bölge
  vBolge(id) {
    // v126: ne gerektiği tek tek, ilerlemesiyle yazar: kale çağı, her kaynağın eldeki/gereken sayısı, depo yetmiyorsa kaç seviye gerektiği
    const e = this.eco, R = REGIONS[id], ok = e.canOpenRegion(id), open = e.regionOpen(id);
    if (open) return [R.ad, `<img class="yakinda genis" src="${R.img}" alt=""><p class="desc">${R.desc}</p><div class="sec"><b>✅ Bu bölge açık</b></div>`];
    const NERDEN = { odun: 'Oduncu Kampı ve kral keser', tas: 'Taş Ocağı ve kral çıkarır', demir: 'Demir Madeni çıkarır', konserve: 'Siparişler, pazar ve vergi', kristal: 'Kristal Madeni' };
    const depoIcin = (k, n) => { for (let l = e.depoLv; l <= 60; l++) if (Math.round(LV.cap(l) * (1 + e.tech('depo')) * (CAPM[k] ?? 1) / 10) * 10 >= n) return l; return null; };
    const kaleOk = R.castle <= e.w.castle;
    let h = `<img class="yakinda genis" src="${R.img}" alt=""><p class="desc">${R.desc}</p><div class="sec bolge-sart"><b>🔓 Açmak için gerekenler</b>`;
    h += `<div class="bs-satir ${kaleOk ? 'tamam' : ''}"><span class="bs-ik">🏰</span><div><b>${castleName(R.castle)} (${R.castle}. kale)</b><small>${kaleOk ? 'Tamam ✓' : `Sende ${castleName(e.w.castle)} (${e.w.castle}. kale). ${R.castle - e.w.castle} kale yükseltmesi daha gerekli: Kale sayfasından yükselt.`}</small></div><em>${kaleOk ? '✓' : `${e.w.castle}/${R.castle}`}</em></div>`;
    for (const [k, n] of Object.entries(R.cost)) {
      const v = Math.floor(e.res[k] || 0), cap = k === 'konserve' ? Infinity : e.capOf(k), yeter = v >= n, sigmaz = n > cap, dl = sigmaz ? depoIcin(k, n) : null;
      h += `<div class="bs-satir ${yeter ? 'tamam' : ''}"><img class="bs-ik" src="${RES[k].img}" alt=""><div><b>${n.toLocaleString('tr-TR')} ${RES[k].ad.toLowerCase()}</b>
        <div class="pbar"><i style="width:${Math.min(100, v / n * 100)}%"></i></div>
        <small>${yeter ? 'Tamam ✓' : sigmaz ? `⚠ Depon en çok ${cap.toLocaleString('tr-TR')} ${RES[k].ad.toLowerCase()} alabiliyor! Depoyu ${dl ? dl + '. seviyeye' : 'yükselt'} çıkar, yoksa bu sayıya ulaşamazsın.` : `${(n - v).toLocaleString('tr-TR')} eksik · ${NERDEN[k] || 'Üretim binaları'}`}</small></div><em>${kisaS(v)}/${kisaS(n)}</em></div>`;
    }
    h += ok.ok ? `<button class="btn buyuk" data-act="bolgeac" data-arg="${id}">Sisi kaldır, bölgeyi aç</button>` : `<small class="why">${kaleOk ? 'Kaynaklar tamamlanınca buradan açarsın.' : 'Önce kaleyi yükselt, sonra kaynakları topla.'}</small>`;
    return [R.ad, h + '</div>'];
  }
  // ---------------- günlük görevler + haftalık sandık
  vGunluk() {
    const e = this.eco, now = Date.now(), T = e.dailyTasks(now), W = e.w.weekly;
    const end = new Date(now); end.setHours(24, 0, 0, 0);
    let h = `<button class="btn ikincil genis-btn" data-act="ac" data-arg="giris"><img src="img/i-takvim.png">Giriş takvimi${e.loginReady(now) ? ' · ödül hazır!' : ''}</button>`;
    const bit = T.filter((t) => t.claimed).length; h += this.gunKart(now);
    h += `<div class="gn-ust"><div><b>${bit} / ${T.length} görev</b><small>Yenilenmesine ${fmtTime((end - now) / 1000)}</small></div><div class="gn-nokta">${T.map((t) => `<i class="${t.claimed ? 'al' : t.done ? 'ha' : ''}"></i>`).join('')}</div></div>`;
    if (T.length >= 5) h += `<div class="gn-buyuk ${bit >= 5 ? 'al' : ''}"><img src="img/i-buyuk-sandik.png" alt=""><div><b>Günün büyük ödülü</b><small>${bit >= 5 ? 'Alındı ✅ Yarın yenisi var.' : 'Beş görevi de bitirince kendiliğinden gelir'}</small><div class="costs">${this.odul({ anahtar: 1, parca: 3, h60: 1 })}</div></div></div>`;
    h += [...T].sort((x, y) => x.claimed - y.claimed || y.done - x.done).map((t) => `<div class="gnk ${t.claimed ? 'alindi' : t.done ? 'hazir' : ''}"><div class="gnk-b"><b>${t.claimed ? '✅ ' : ''}${t.t}</b><div class="pbar xp"><i style="width:${t.got / t.need * 100}%"></i></div><small>${kisaS(Math.floor(t.got))} / ${kisaS(t.need)}</small><div class="costs">${this.odul(t.reward)}</div></div>
      ${t.claimed ? '' : t.done ? `<button class="btn kucuk2" data-act="gunlukal" data-arg="${t.i}">Al</button>` : t.git ? `<button class="btn kucuk2 ikincil" data-act="tavsiye" data-arg="${t.git}:">Git</button>` : ''}</div>`).join('');
    const full = W.pts >= WEEKLY.need, r = e.chestReward();
    h += `<div class="sec up sandik"><img src="${W.opened || full ? 'img/sandik-acik.png' : 'img/sandik-kapali.png'}" alt="">
      <div><b>Haftalık sandık</b><div class="pbar"><i style="width:${Math.min(100, W.pts / WEEKLY.need * 100)}%"></i></div><small>${W.pts}/${WEEKLY.need} puan · her pazartesi yenilenir</small>
      <div class="costs">${this.odul(r)}</div>
      ${W.opened ? '<small>Bu hafta açıldı ✅</small>' : (full ? '<button class="btn buyuk" data-act="sandik">Sandığı aç!</button>' : '')}</div></div>`;
    return ['Günlük görevler', h];
  }

  // v153: Kraliyet Nişanları (Kuyumcu sayfasında)
  nisanKart() {
    const e = this.eco; return `<div class="sec"><b>🎖 Kraliyet Nişanları</b><small>Mücevher ve camla yükselir, bonusu kalıcıdır. Yeni Krallık'ta da sende kalır.</small><div class="ns-izgara">${Object.entries(NISAN).map(([id, N]) => { const l = e.nisan(id), c = e.canNisan(id), son = l >= NISAN_MAX;
      return `<div class="ns-kart ${l ? 'var' : ''}"><img src="img/ns-${id}.png" alt=""><b>${N.ad}</b><small>${l ? `Sv ${l} · +%${Math.round(l * N.per * 100)} ${N.yazi}` : `Sv başına +%${Math.round(N.per * 100)} ${N.yazi}`}</small>${son ? '<em>Tamam</em>' : `<div class="costs">${this.cost(e.nisanUcret(id))}</div><button class="btn kucuk2" data-act="nisan" data-arg="${id}" ${c.ok ? '' : 'disabled'}>${c.ok || c.cost ? (l ? 'Yükselt' : 'Tak') : c.why}</button>`}</div>`; }).join('')}</div></div>`;
  }
  diyarKart() {
    const e = this.eco, S = this.diyarSec || 'ova'; return `<b class="dy-bas">Yeni krallığın nerede kurulsun?</b><div class="dy-liste">${Object.entries(DIYAR).map(([id, D]) => { const s = id === S, h = e.hatiraVar(id);
      return `<button class="dy-kart ${s ? 'secili' : ''}" style="--dy:${D.renk}" data-act="diyar" data-arg="${id}" aria-pressed="${s}"><img class="dy-res" src="img/diyar-${id}.jpg" alt=""><span class="dy-ust"><i>${D.ikon}</i><span><b>${D.ad}</b><small>${D.yazi}</small></span></span>${s ? `<ul>${D.kural.map((k) => `<li>${k}</li>`).join('')}${D.pati > 1 ? `<li>Devrederken %${Math.round((D.pati - 1) * 100)} fazla Altın Pati</li>` : ''}</ul><em>${h ? '✓ ' : ''}${D.hatira.ad}: kalıcı ${D.hatira.yazi}${h ? '' : `. ${HATIRA_KALE}. kaleye ulaşıp devredince senin olur.`}</em>` : ''}</button>`; }).join('')}</div>`;
  }
  siradaKart() {
    const S = this.eco.siradakiler(3); return S.length ? `<div class="sec sr-kart"><b>🗺 Önünde ne var?</b>${S.map((x) => `<div class="sr-sat"><i>${x.kale}</i><div>${x.L.map((q) => `<span><img src="${q.img}" alt=""><span><b>${q.ad}</b><small>${q.yazi}</small></span></span>`).join('')}</div></div>`).join('')}</div>` : '';
  }
  // v153: günün konusu, bonusu ve haftalık damgalar
  gunKart(now) {
    const e = this.eco, t = e.gunTema(now); if (!t) return ''; const D = e.damga, b = new Date(now).getDay(), hz = e.damgaHazir();
    return `<div class="gt-kart gt-${t.id}"><div class="gt-ust"><img src="img/gn-${t.id}.png" alt=""><div><small>${t.gun}</small><b>${t.ad}</b><p>${t.bonus}</p></div></div>
      <div class="gt-gunler">${[1, 2, 3, 4, 5, 6, 0].map((i) => `<div class="${D.L.includes(i) ? 'var' : ''} ${i === b ? 'bugun' : ''}"><img src="img/gn-${D.L.includes(i) ? 'damga' : GUNLER[i].id}.png" alt=""><small>${KISA_GUN[i]}</small></div>`).join('')}</div>
      <div class="gt-alt"><small>${D.al ? 'Bu haftanın sandığı açıldı. Pazartesi yeni hafta.' : `Günün beş görevini bitir, damga al. ${DAMGA} damga büyük sandığı açar (${D.L.length}/${DAMGA}).`}</small>${hz ? '<button class="btn" data-act="damga-al">🎁 Sandığı aç</button>' : ''}</div></div>`;
  }
  // ---------------- Kale (çağ atlama)
  // v143: bütün inşaatlar tek yerde: süre, hızlandırma, bitince onay
  takipHtml() {
    const e = this.eco, now = Date.now(), L = [];
    const U = e.w.castleUp; if (U) L.push({ img: castleImg(U.to), ad: castleName(U.to), s: U.start, u: U.until, bitti: U.bitti, arg: 'kale:', tus: '🏰 Kaleyi aç' });
    for (const [cat, P] of Object.entries(e.projeler)) if (P.until) L.push({ img: PROJELER[cat].img, ad: `${PROJELER[cat].ad} · ${P.ids.length} bina`, s: P.until - P.time * 1000 * e.bspeed, u: P.until, bitti: P.bitti, arg: 'proje:' + cat, tus: '⬆ Hepsini yükselt' });
    for (const b of e.w.bld) if (b.until && !b.proje) L.push({ img: B[b.t].img, ad: `${B[b.t].ad} · sv. ${b.to}`, s: b.start, u: b.until, bitti: b.bitti, arg: 'bina:' + b.id, tus: b.lv ? '⬆ Seviyeyi al' : '✅ Tamamla', hiz: b.id });
    L.sort((a, b) => !!b.bitti - !!a.bitti || a.u - b.u); const nb = L.filter((x) => x.bitti).length, im = Math.round(e.imece() * 100);
    return `<div class="sec takip"><b>🔨 İnşaat takibi</b>${L.length ? L.map((x) => `<div class="tkp ${x.bitti ? 'bitti' : ''}"><img src="${x.img}" alt=""><div><b>${x.ad}</b>${x.bitti ? `<button class="btn kucuk2" data-act="onayla" data-arg="${x.arg}">${x.tus}</button>` : `<div class="pbar"><i style="width:${Math.min(100, Math.max(0, (now - x.s) / Math.max(1, x.u - x.s) * 100))}%"></i></div><small>${fmtTime((x.u - now) / 1000)} kaldı</small>${x.hiz ? this.hizlan('bld', x.hiz) : ''}`}</div></div>`).join('') : '<small>Şu an süren inşaat yok.</small>'}
      ${nb > 1 ? `<button class="btn buyuk" data-act="onayla" data-arg="hepsi:">✅ Hepsini tamamla (${nb})</button>` : ''}
      <small>Binalar yükselirken üretim durmaz.${im ? ` Yapı ekibi inşaatı %${im} kısaltıyor.` : ''}</small>
      <button class="btn kucuk2 ikincil" data-act="oto-onay">Bitince kendiliğinden tamamla: ${e.otoOnay ? 'Açık' : 'Kapalı'}</button></div>`;
  }
  // v128: toplu yükseltme projeleri (kumbara)
  vProjeler(tam) {
    const e = this.eco, now = Date.now();
    let h = this.takipHtml() + `<div class="sec projeler"><b>🏗 Toplu yükseltme</b><div class="pj-adim"><span><i>1</i>Projeyi başlat</span><span><i>2</i>Kaynak biriktikçe <b>Depodan yatır</b></span><span><i>3</i>Kumbara dolunca hepsi birlikte yükselir</span></div><small class="pj-acik">Bir gruptaki bütün binalar tek seferde 1 seviye atlar, %10 ucuza. Normal 2 inşaat hakkını yemez. Kaleyi her zaman sen yükseltirsin.</small>`;
    for (const [cat, D] of Object.entries(PROJELER)) {
      const P = e.projeler[cat];
      if (P?.bitti) continue; if (P?.until) { const kal = Math.max(0, (P.until - now) / 1000), top = P.until - (P.until - P.time * 1000 * e.bspeed); h += `<div class="pj insa"><img src="${D.img}" alt=""><div><b>${D.ikon} ${D.ad} · ${P.ids.length} bina</b><small>🔨 Hepsi yükseliyor · ${fmtTime(kal)} kaldı</small><div class="pbar"><i style="width:${Math.min(100, 100 - kal * 1000 / Math.max(1, top) * 100)}%"></i></div></div></div>`; continue; }
      if (P) {
        const satir = Object.entries(P.need).map(([k, v]) => { const g = P.kasa[k] || 0; return `<div class="pj-k ${g >= v ? 'tamam' : ''}"><img src="${RES[k].img}" alt=""><div class="pbar"><i style="width:${Math.min(100, g / v * 100)}%"></i></div><em>${kisaS(g)}/${kisaS(v)}</em></div>`; }).join('');
        const yuzde = Math.round(Object.entries(P.need).reduce((a, [k, v]) => a + Math.min(1, (P.kasa[k] || 0) / v), 0) / Object.keys(P.need).length * 100);
        h += `<div class="pj"><img src="${D.img}" alt=""><div><b>${D.ikon} ${D.ad} · ${P.ids.length} bina · %${yuzde}</b><small>Kumbara dolunca ${fmtTime(P.time * e.bspeed)} inşaat</small>${satir}
          <div class="pj-tus"><button class="btn kucuk2" data-act="pj-yatir" data-arg="${cat}">💰 Depodan yatır</button><button class="btn kucuk2 ikincil" data-act="pj-iptal" data-arg="${cat}">İptal (geri al)</button></div></div></div>`;
        continue;
      }
      const T = e.projeTeklif(cat);
      h += `<div class="pj ${T ? '' : 'yok'}"><img src="${D.img}" alt=""><div><b>${D.ikon} ${D.ad}</b><small>${D.acik}</small>${T ? `<small><b>${T.ids.length} bina</b> yükselecek · inşaat ${fmtTime(T.time * e.bspeed)}</small><div class="costs">${Object.entries(T.need).map(([k, v]) => `<span class="cost"><img src="${RES[k].img}">${kisaS(v)}</span>`).join('')}</div>
        <div class="pj-tus"><button class="btn kucuk2" data-act="pj-baslat" data-arg="${cat}">Projeyi başlat</button></div>` : '<small>Yükseltilecek bina yok (hepsi en üst seviyede, inşaatta ya da kale yetmiyor).</small>'}</div></div>`;
    }
    return h + '</div>';
  }
  // yedek depo: depoya ve kasaya sığmayanlar. Kraliyet Ambarı kurulunca oraya taşınır, o zamana kadar Kervansaray'da durur
  ambarKart(yer) {
    const e = this.eco, ka = e.yedekAmbar, L = Object.entries(e.w.emanet || {}).filter(([k, n]) => n >= 1 && RES[k]).sort((a, b) => (b[0] === 'konserve') - (a[0] === 'konserve') || b[1] - a[1]); if (yer === 'han' && ka) return `<button class="amb-git" data-act="eser-ac" data-arg="ambar"><img src="img/m3/eser-ambar.webp" alt=""><span><b>Yedek mallar Kraliyet Ambarı'nda</b><small>${L.length ? `${L.length} çeşit mal bekliyor` : 'Şu an boş'}</small></span><em>›</em></button>`;
    const kul = yer === 'ambar' ? '' : this.ocGit(['odun', 'tas', 'demir'].sort((a, b) => e.varTop(b) / e.capOf(b) - e.varTop(a) / e.capOf(a))[0]); if (!L.length && !yer) return kul; const C = L.length ? `<div class="costs">${L.map(([k, n]) => `<span class="cost"><img src="${RES[k].img}" alt="${RES[k].ad}">${kisaS(n)}</span>`).join('')}</div>` : '';
    if (yer === 'ambar') return `<b>Yedek depo</b><small>Depoya sığmayan ganimet burada durur, yükseltmelerde kendiliğinden harcanır.</small>${C || '<small><b>Şu an boş.</b></small>'}`;
    return `${kul}<div class="sec ambar-kart"><b>${ka ? '🏛 Kraliyet Ambarı\'nda bekleyen' : '🐫 Yedek depo'}</b>${ka ? '' : '<div class="amb-yol"><span><i>⚔</i>Ganimet ve kervan kazancı gelir</span><em>›</em><span><i>🐫</i>Depoya sığmayan burada bekler</span><em>›</em><span><i>📦</i>Sen harcadıkça depona geçer</span></div>'}${C || '<small>Şu an boş.</small>'}</div>`;
  }
  vKale() {
    const e = this.eco, w = e.w, now = Date.now(), S = (this._ic ??= {}), sek = ['up', 'on', 'tz'].includes(S.kale) ? S.kale : 'up', r = e.ageReq(), ok = r && e.canAgeUp(), U = w.castleUp;
    const sayfa = (h) => ['Kale', this.yanSayfa([{ act: 'ic-sek', arg: 'kale:up', img: 'img/mn/kale.webp', ad: 'Büyüt', sec: sek === 'up', iyi: ok?.ok || U?.bitti }, { act: 'ic-sek', arg: 'kale:on', img: 'img/sim/durbun.webp', ad: 'Önünde ne var', sec: sek === 'on' }, { act: 'ic-sek', arg: 'kale:tz', img: 'img/sim/bomba.webp', ad: 'Tuzaklar', sec: sek === 'tz' }, '-', { act: 'ac-menu', arg: 'proje', img: 'img/sim/vinc.webp', ad: 'Toplu yükselt' }], h)];
    if (sek === 'on') return sayfa(this.siradaKart()); if (sek === 'tz') return sayfa(this.vTuzak());
    let h = `${onarKart(e, now, fmtTime)}<div class="kl-bas"><img src="${castleImg(w.castle)}" alt=""><div><b>${castleName(w.castle)}</b><small>Krallık seviyesi ${w.lvl}</small><u class="mn-bar"><i style="width:${Math.min(100, w.xp / xpNeed(w.lvl) * 100)}%"></i></u><small>${w.stats.raids.toLocaleString("tr-TR")} saldırı püskürttün</small></div></div>`;
    if (U?.bitti) return sayfa(h + `<div class="sec bitti-kart"><img class="yakinda" src="${castleImg(U.to)}" alt=""><b>${castleName(U.to)} hazır!</b><button class="btn buyuk" data-act="onayla" data-arg="kale:">Kaleyi aç</button></div>`);
    if (U) return sayfa(h + `<div class="sec"><img class="yakinda" src="img/kale-yukseliyor.jpg" alt=""><b>${castleName(U.to)} yapılıyor…</b><div class="pbar"><i style="width:${Math.min(1, (now - U.start) / (U.until - U.start)) * 100}%"></i></div><small>${fmtTime((U.until - now) / 1000)} kaldı</small></div>`);
    if (!r) return sayfa(h + '<div class="sec"><b>En yüksek kale seviyesi!</b></div>');
    const ek = r.rows.filter((x) => !x.ok), tm = r.rows.filter((x) => x.ok), ad = (x) => x.hepsi ? `Bütün binalar en az ${x.hedef}. seviye` : x.depo || x.lv ? `${x.ad} ${x.n}. seviye` : `${x.n} ${x.ad}`, img = (x) => x.hepsi ? 'img/sim/evcik.webp' : B[x.t].img;
    const git = (x) => { if (x.hepsi) return '<button class="btn kucuk2 mn-yap" data-act="ac-menu" data-arg="insa:yuksel">Yükselt</button>'; const b = (x.depo ? e.list('depo') : e.list(x.t))[0]; return x.lv || x.depo ? (b ? `<button class="btn kucuk2 mn-yap" data-act="git-bina" data-arg="${b.id}">Git</button>` : `<button class="btn kucuk2 mn-yap" data-act="ac-menu" data-arg="insa:${x.t}">Kur</button>`) : `<button class="btn kucuk2 mn-yap" data-act="ac-menu" data-arg="insa:${x.t}">Kur</button>`; };
    const satir = (x) => `<div class="mn-s in-s kl-s"><img src="${img(x)}" alt=""><div><b>${ad(x)}</b><small>${x.have}/${x.n}${x.hepsi ? ' hazır' : ''}</small>${x.ok ? '' : `<u class="mn-bar"><i style="width:${Math.min(100, x.have / x.n * 100)}%"></i></u>`}</div>${x.ok ? '<i class="kl-tik" aria-label="Tamam">✓</i>' : git(x)}</div>`;
    h += `<h4>Sırada: ${r.next.ad}</h4>${ek.length ? `<section>${ek.map(satir).join('')}</section>` : ''}${tm.length ? `<button class="mn-kilit iyi" data-act="kale-sart" aria-expanded="${!!this.klSart}"><span>${ek.length ? 'Tamamlanan şartlar' : 'Bütün şartlar tamam'}</span><b>${tm.length}</b><em>${this.klSart ? '⌃' : '⌄'}</em></button>${this.klSart ? `<section>${tm.map(satir).join('')}</section>` : ''}` : ''}
      <section class="kl-bedel"><div class="costs">${this.cost(r.cost)}<span class="cost"><img src="img/r-saat.png">${fmtTime(r.time)}</span></div>${ok.ok ? '<button class="btn buyuk" data-act="cag">Kaleyi büyüt</button>' : `<small class="why">${ok.why}</small>`}<small>Büyüyünce daha geniş alan, ${r.next.maxKule} kule, yeni binalar ve daha güçlü kapı gelir.</small></section>`;
    return sayfa(h);
  }

  // ---------------- hızlandırma düğmeleri
  hizlan(what, id) {
    const e = this.eco, has = Object.keys(SPEEDUP).filter((k) => e.item(k) > 0);
    if (!has.length) return ''; const P = e.hizPlan(what, id, Date.now()), yz = P && [P.h60 && `${P.h60} saat`, P.h5 && `${P.h5} × 5 dk`].filter(Boolean).join(' + ');
    return `<div class="hiz-dz">${P ? `<button class="btn kucuk2" data-act="hiz-bitir" data-arg="${what}:${id}">Hemen bitir (${yz})</button>` : ''}${has.map((k) => `<button class="btn kucuk2" data-act="hizlan" data-arg="${k}:${what}:${id}"><img src="img/i-hizlan.png">−${SPEEDUP[k].ad} (${e.item(k)})</button>`).join('')}</div>`;
  }
  // ---------------- kahramanlar
  vSalon() {
    const e = this.eco;
    let h = `<small>Kahraman seviyesi en çok ${e.heroCap} olabilir (salon seviyesi × 5).</small>`, yok = '', yn = 0;
    for (const [id, H] of Object.entries(HEROES)) { const l0 = h.length;
      const l = e.heroLv(id), c = e.canHero(id), b = Math.round(e.hero(id) * 100), nb = Math.round((l + 1) * H.per * 100);
      h += `<div class="sec birlik"><img src="${H.img}" alt=""><div><b>${H.ad}</b> <small>${l ? `Seviye ${l} · şu an +%${b}` : 'Henüz katılmadı'}</small>
        <small>${H.desc} Sonraki seviye: +%${nb}</small>
        <div class="costs">${this.cost(e.heroCost(id))}</div>
        ${c.ok ? `<button class="btn kucuk2" data-act="kahraman" data-arg="${id}">${l ? 'Yükselt' : 'Katıl'}</button>` : `<small class="why">${c.why}</small>`}</div></div>`;
      if (!l && !c.ok) { yok += h.slice(l0); h = h.slice(0, l0); yn++; }
    }
    if (yn) h += `<details class="nasil"><summary>🔒 Henüz katılmayanlar (${yn})</summary>${yok}</details>`;
    return h;
  }
  // ---------------- günlük giriş takvimi
  vGiris() {
    const e = this.eco, now = Date.now(), L = e.login, ready = e.loginReady(now), cur = L.day % 7;
    let h = `<p class="desc">Her gün oyuna gir, ödülünü al. 7. gün büyük sandık! Bir gün kaçırırsan kaldığın yerden devam edersin.</p><div class="takvim">`;
    for (let i = 0; i < 7; i++) {
      const done = i < cur || (i === cur && !ready && L.day > 0 && (L.day - 1) % 7 === i), today = i === cur && ready;
      const st = (i < cur) ? 'alindi' : (today ? 'bugun' : '');
      h += `<div class="gun ${st} ${i === 6 ? 'buyuk' : ''}"${today ? ' data-act="giris" role="button"' : ''}><b>${i + 1}. gün</b><img src="${i === 6 ? 'img/i-buyuk-sandik.png' : 'img/i-hediye.png'}" alt=""><div class="costs">${this.odul(e.loginReward(i))}</div>${i < cur ? '<i>✓</i>' : ''}</div>`;
    }
    h += '</div>';
    h += ready ? `<div class="alt-yapis"><button class="btn buyuk" data-act="giris">🎁 Bugünün ödülünü al</button></div>` : `<small>Yarın yeni ödül seni bekliyor.</small>`;
    return ['Günlük giriş', h];
  }
  // ---------------- kahraman sandığı
  vSandik() {
    const e = this.eco, now = Date.now(), k = e.item('anahtar'), free = e.gachaFree(now), cost = GACHA.cost(Math.max(1, e.w.castle));
    return `<div class="sec sandik"><img src="img/i-sandik.png" alt=""><div><b>Kahraman Sandığı</b><small>Kahraman parçası çıkar. 10 parça kahramanı açar, daha fazlası yıldız verir.</small>
      <div class="row"><button class="btn kucuk2" data-act="sandik-ac" data-arg="1" ${k ? '' : 'disabled'}><img src="img/i-anahtar.png">Anahtarla aç (${k})</button>
      <button class="btn kucuk2" data-act="sandik-ac" data-arg="0" ${free > 0 && e.canAfford(cost) ? '' : 'disabled'}>${this.cost(cost)} · bugün ${free}</button>${k > 1 ? `<button class="btn kucuk2" data-act="sandik-toplu">Hepsini aç (${k})</button>` : ''}</div></div></div>`;
  }
  // ---------------- canavar avı haritası
  vAv(sel) {
    const e = this.eco, now = Date.now(), M = e.w.huntMarch;
    let h = '<div class="avharita"><img src="img/av-harita.jpg" alt="">';
    h += ``;
    for (const [id, H] of Object.entries(HUNT)) {
      const S = e.huntState(id), lock = H.castle > e.w.castle;
      h += `<button class="boss-ic ${lock ? 'kilitli' : ''} ${sel === id ? 'secili' : ''}" data-act="av-sec" data-arg="${id}" style="left:${H.x}%;top:${H.y}%"><img src="${H.img}" alt=""><i>${lock ? '🔒' : 'sv.' + S.lv}</i></button>`;
    }
    if (M) {
      const H = HUNT[M.id], half = (M.until - M.at) / 2, t = now - M.at, k = t < half ? t / half : 1 - (t - half) / half;
      const x = HUNT_HOME.x + (H.x - HUNT_HOME.x) * Math.max(0, Math.min(1, k)), y = HUNT_HOME.y + (H.y - HUNT_HOME.y) * Math.max(0, Math.min(1, k));
      h += `<span class="ordu-ic" style="left:${x}%;top:${y}%">⚔️</span>`;
    }
    h += '</div>';
    if (M) h += `<div class="sec"><b>⚔️ Av ordusu: ${HUNT[M.id].ad}</b><small>${now < M.hit ? `${fmtTime((M.hit - now) / 1000)} sonra saldıracak` : `Dönüyor · ${fmtTime((M.until - now) / 1000)}`}</small></div>`;
    const id = sel && HUNT[sel] ? sel : null;
    if (id) {
      const H = HUNT[id], S = e.huntState(id), max = e.huntMax(id), lock = H.castle > e.w.castle, all = { ...e.army }, half = Object.fromEntries(Object.entries(e.army).map(([k, n]) => [k, Math.floor(n / 2)]));
      const est = (u) => Math.round(e.huntPower(u, id) * 3.2);
      h += `<div class="sec birlik"><img src="${H.img}" alt=""><div><b>${H.ad} — seviye ${S.lv}</b>
        <div class="pbar red"><i style="width:${S.hp / max * 100}%"></i></div><small>Can ${S.hp} / ${max} · Yol ${fmtTime(e.huntTime(id))}</small>
        <small>Verdiğin hasar kadar konserve ve demir, şansla Altın Anahtar. Yenince büyük ödül ve kahraman parçası!</small>
        ${lock ? `<small class="why">🔒 Kale ${H.castle} gerekli</small>` : `<div class="row"><button class="btn kucuk2" data-act="av-git" data-arg="${id}:all" ${!M && e.armyCount() ? '' : 'disabled'}>Tüm ordu (~${est(all)} hasar)</button>
        <button class="btn kucuk2" data-act="av-git" data-arg="${id}:half" ${!M && e.armyCount(half) ? '' : 'disabled'}>Yarısı (~${est(half)})</button></div>`}</div></div>`;
    } else h += '<div class="sec"><small>Haritada bir canavara dokun. Askerler ayrı bir yoldan ava çıkar, kalendeki savunma etkilenmez ama giden askerler dönene kadar kapıda olmaz.</small></div>';
    return ['Canavar avı', h];
  }
  // ---------------- etkinlik
  // ödül kareleri (Whiteout'taki gibi: ikon + adet rozeti)
  odulKare(r) {
    return Object.entries(r).filter(([, v]) => v).map(([k, v]) => {
      const I = k.startsWith('p:') ? { img: HEROES[k.slice(2)].img } : (ITEMS[k] || RES[k]), n = v >= 1e6 ? (v / 1e6).toFixed(1).replace('.0', '') + 'M' : v >= 1e4 ? Math.round(v / 1000) + 'B' : v;
      const cls = ['anahtar', 'parca', 'h60'].includes(k) || k.startsWith('p:') ? 'mor' : ['h5', 'konserve'].includes(k) ? 'yesil' : 'mavi';
      return `<span class="ok-kare ${cls}"><img src="${I.img}" alt=""><i>${n}</i></span>`;
    }).join('');
  }
  // ---------------- Etkinlik: Etkinlik · Takvim · Aile sıralaması
  vEtkinlik() {
    const e = this.eco, E = e.event, T = e.eventTiers(), now = Date.now(), tab = this.etkTab || 'hedef';
    const tabs = `<div class="sekme ikonlu">${[['hedef', E.img, 'Etkinlik'], ['takvim', 'img/i-takvim.png', 'Takvim'], ['sira', 'img/i-siralama.png', 'Sıralama']].map(([k, im, t]) => `<button class="${tab === k ? 'secili' : ''}" data-act="etk-tab" data-arg="${k}"><img src="${im}" alt="">${t}</button>`).join('')}</div>`;
    let h = '';
    if (tab === 'hedef') {
      h += `<div class="etk-afis" style="background-image:url('${E.img}')"><div><b>${E.ad}</b><span class="sure">⏱ ${fmtTime(Math.max(0, (E.ends - now) / 1000))}</span><small>${E.desc}</small></div></div>
        <div class="sec etk-puan"><span>Puanın: <b>${E.pts.toLocaleString('tr-TR')}</b></span><div class="pbar xp"><i style="width:${Math.min(100, E.pts / T[T.length - 1] * 100)}%"></i></div></div>`;
      T.forEach((t, i) => {
        const ok = E.pts >= t, got = E.claimed.includes(i);
        h += `<div class="hedef-kart ${got ? 'alindi' : ok ? 'hazir' : ''}"><div class="hk-bas"><b>Hedef: ${t.toLocaleString('tr-TR')} puan</b><span class="${ok ? 'iyi' : 'kotu'}">${Math.min(E.pts, t).toLocaleString('tr-TR')}/${t.toLocaleString('tr-TR')}</span></div>
          <div class="hk-alt"><div class="ok-satir">${this.odulKare(e.eventReward(i))}</div>${got ? '<span class="alindi-yazi">✓ Alındı</span>' : `<button class="btn kucuk2 ${ok ? '' : 'ikincil'}" data-act="etk-al" data-arg="${i}" ${ok ? '' : 'disabled'}>Al</button>`}</div></div>`;
      });
      h += `<div class="sec"><b>Puan nasıl kazanılır?</b><div class="puan-yol"><span>${E.desc}</span><button class="btn kucuk2 ikincil" data-act="etk-git">Git ➜</button></div></div>`;
    } else if (tab === 'takvim') {
      const DAY = 864e5, d0 = new Date(now); d0.setHours(0, 0, 0, 0); const mon = d0.getTime() - ((d0.getDay() + 6) % 7) * DAY;
      const days = [...Array(7)].map((_, i) => new Date(mon + i * DAY)), gun = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
      h += `<div class="takvim7">${days.map((d, i) => `<div class="${d.toDateString() === new Date(now).toDateString() ? 'bugun' : ''}"><b>${gun[i]}</b><small>${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}</small></div>`).join('')}</div><div class="takvim-seritler">`;
      // her etkinlik 3 gün sürer, sırayla döner
      for (let k = -2; k < 4; k++) {
        const t = now + k * 3 * DAY, ev = e.eventAt(t); if (!ev) continue;
        const s = Math.max(0, (ev.start - mon) / DAY), en = Math.min(7, (ev.ends - mon) / DAY); if (en <= 0 || s >= 7 || en - s < 1) continue;
        h += `<div class="serit ${ev.key === e.w.event.key ? 'simdi' : ''}" style="margin-left:${s / 7 * 100}%;width:${(en - s) / 7 * 100}%"><img src="${ev.img}" alt="">${ev.ad}</div>`;
      }
      h += `</div><div class="sec"><b>Bu hafta</b><small>Her etkinlik 3 gün sürer. Sıradakine hazırlan: kaynak biriktir, inşaatları etkinliğe sakla, puanları ikiye katla!</small></div>
        <div class="sec gunluk-serit"><b>📅 Her gün</b><small>Günlük görevler · Şans çarkı · Sonsuz Kule · Aile canavarı (4 saatte bir)</small></div>`;
    } else {
      const B2 = this._etkBoard;
      if (!onlineOn()) h += '<div class="sec"><small>Aile sıralaması için internete bağlı bir hesapla (☁️) giriş yapmalısın.</small></div>';
      else if (!B2) { this._etkBoard = { loading: true }; loadBoard().then((r) => { this._etkBoard = r; if (this.cur?.kind === 'etkinlik') this.render(); }); h += '<div class="sec"><small>Yükleniyor…</small></div>'; }
      else if (B2.loading) h += '<div class="sec"><small>Yükleniyor…</small></div>';
      else if (B2.error) h += `<div class="sec"><small>${B2.error}</small></div>`;
      else {
        const L = B2.list.map((p) => ({ ...p, ep: p.etk?.key === e.w.event.key ? p.etk.pts : 0 })).sort((a, c) => c.ep - a.ep);
        h += `<div class="sec"><b>${E.ad}: aile sıralaması</b><small>Etkinlik puanına göre. Bitince ilk 3 kişi ek ödül alır (oyunu açınca kendiliğinden).</small></div>` +
          L.map((p, i) => `<div class="sira-row ${p.uid === B2.me ? 'ben' : ''}"><span class="no">${['🥇', '🥈', '🥉'][i] || i + 1}</span><div class="sr-in"><b>${p.ad}${p.uid === B2.me ? ' (sen)' : ''}</b></div><div class="sr-guc"><b>${p.ep.toLocaleString('tr-TR')}</b><small>puan</small></div></div>`).join('');
      }
      h += `<div class="sec"><b>Sıralama ödülleri</b>${[1, 2, 3].map((r) => `<div class="sira-odul"><span class="madalya">${['🥇', '🥈', '🥉'][r - 1]}</span><div class="ok-satir">${this.odulKare(e.rankReward(r))}</div></div>`).join('')}</div>`;
    }
    return ['Etkinlikler', tabs + h];
  }
  // ---------------- karakterler (Kingshot kahramanları gibi)
  karakterInfo(id) {
    const e = this.eco;
    if (id === 'kral') return { ad: 'Kral Tekir', img: 'img/h-kral.jpg', lv: e.w.lvl, sub: `Krallık seviyesi ${e.w.lvl}`, gear: KING_GEAR, ok: true };
    const H = HEROES[id], l = e.heroLv(id);
    return { ad: H.ad, img: H.img, lv: l, sub: l ? `Seviye ${l}` : 'Henüz katılmadı', gear: HERO_GEAR, ok: l > 0 };
  }
  guc(id) { return this.eco.kahGuc(id); }
 vTakim() {
    const e = this.eco, T = e.team, sec = this.takimSec;
    const slot = (id, lbl, k) => `<button class="takim-slot ${id ? 'dolu' : ''} ${sec === k ? 'secim' : ''}" data-act="takim-sec" data-arg="${k}">${id ? `<img src="${HEROES[id].img}" alt="">` : '<span>＋</span>'}<small>${lbl}</small><b>${id ? HEROES[id].ad.split(' ').pop() : 'Boş'}</b><i class="ts-degis">${id ? 'Değiştir' : 'Seç'}</i></button>`;
    let h = `<div class="sec takim"><b>⚔ Kahraman takımı</b>
      <details class="takim-nasil" ${this._takimNasil ? 'open' : ''}><summary>Vali ve komutan ne yapar?</summary><span>🏛 <b>Vali</b> şehri yönetir: üretim, ganimet ve liman gelirini artırır. Savaşa çıkmaz.</span><span>⚔ <b>3 savaşçı</b> orduyu güçlendirir. Biri <b>komutan</b> olur, sahaya askerlerin önünde çıkar.</span><span>📈 Takımdakiler <b>%150</b>, yedektekiler <b>%50</b> güçle çalışır.</span></details>
      <div class="takim-row">${slot(T.vali, '🏛 Vali', 'vali')}${[0, 1, 2].map((i) => slot(T.sav[i], '⚔ Savaşçı', 'sav' + i)).join('')}</div>`;
    if (sec) {
      const vali = sec === 'vali', L = Object.keys(HEROES).filter((id) => e.heroLv(id) > 0 && (vali ? CITY_HEROES.includes(id) : !CITY_HEROES.includes(id)) && !e.inTeam(id)).sort((a, b) => e.heroLv(b) - e.heroLv(a));
      h += `<div class="takim-secim"><b>${vali ? '🏛 Vali seç' : '⚔ Savaşçı seç'}</b>${L.length ? L.map((id) => `<button class="ts-aday" data-act="takim-koy" data-arg="${sec}:${id}"><img src="${HEROES[id].img}" alt=""><span><b>${HEROES[id].ad}</b><small>Sv ${e.heroLv(id)} · ${HEROES[id].desc || ''}</small></span><em>${vali ? 'Vali yap' : 'Takıma al'}</em></button>`).join('') : `<small>${vali ? 'Vali olabilecek başka kahramanın yok. Pamuk, Gölge ve Tekboynuz vali olur; sandıktan çıkar.' : 'Takıma alınacak başka savaş kahramanın yok. Sandık aç ya da parça topla.'}</small>`}<button class="btn kucuk2 ikincil" data-act="takim-sec" data-arg="">Kapat</button></div>`;
    }
    return h + '</div>';
  }
  rolAd(id) { const H = HEROES[id]; return id === 'kral' ? ['👑', 'Kral'] : CITY_HEROES.includes(id) ? ['🏛', 'Şehir'] : !H.units ? ['✨', 'Destek'] : H.units.length > 4 ? ['✨', 'Büyücü'] : H.units.includes('topcu') ? ['💣', 'Topçu'] : H.units.some((u) => ['okcu', 'yildizok'].includes(u)) ? ['🏹', 'Okçu'] : ['🛡', 'Piyade']; }
  savasGuc(id) { const e = this.eco; if (id === 'kral') return { sal: Math.round(12 * (1 + e.tech('kral') + e.kingGear('kilic'))), can: 120 + (e.w.lvl || 1) * 8 }; const G = this.g.komutanGucu(id); return { sal: G.dmg, can: G.hp }; } // sahadaki gerçek değer
  vKarakterler() {
    const e = this.eco, tum = Object.keys(HEROES), var_ = tum.filter((id) => e.heroLv(id) > 0).sort((a, c) => this.guc(c) - this.guc(a)), yok = tum.filter((id) => !(e.heroLv(id) > 0)).sort((a, c) => e.shards(c) / (e.starNeed(c) || 10) - e.shards(a) / (e.starNeed(a) || 10));
    const toplam = e.kahToplam, kmt = this.g.komutanId();
    const kart = (id) => { const i = this.karakterInfo(id), st = id === 'kral' ? 5 : e.star(id), [ik] = this.rolAd(id), t = e.tier(Math.floor(e.gearSum(id) / 4)), ihtiyac = e.starNeed(id) || 10;
      return `<button class="khk ${id === 'kral' || HEROES[id]?.shardOnly ? 'efsane' : 'nadir'} ${i.ok ? '' : 'kilitli'}" data-act="karakter" data-arg="${id}" style="--t:${t.c}" aria-label="${i.ad}"><span class="khk-r">${ik}</span>${id === kmt ? '<span class="khk-k">⚔ Komutan</span>' : id !== 'kral' && e.inTeam(id) ? `<span class="khk-k t">${CITY_HEROES.includes(id) ? '🏛 Vali' : '✓ Takım'}</span>` : ''}${e.charUp(id) ? '<span class="khk-u">▲</span>' : ''}
        <img src="${i.img}" alt=""><span class="khk-a"><b>${kisaAd(i.ad)}</b>${i.ok ? `<span class="khk-s"><em>Sv ${i.lv}</em>${id === 'kral' ? '<em>Kral</em>' : `<em>⚔ ${kisaS(this.guc(id))}</em>`}</span>` : `<span class="khk-p"><i style="width:${Math.min(100, e.shards(id) / ihtiyac * 100)}%"></i><em>${e.heroAcik(id) ? `${e.shards(id)}/${ihtiyac}` : `🔒 ${HEROES[id].castle}. kale`}</em></span>`}<span class="yildiz ${id !== 'kral' && e.efs(id) ? 'efs' : ''}">${'★'.repeat(st)}<s>${'★'.repeat(5 - st)}</s>${id !== 'kral' && e.efs(id) ? `<b>${e.efs(id)}</b>` : ''}</span></span></button>`; };
    let h = `<div class="kh-toplam"><span>⚔ Toplam kahraman gücü<small>Aile sıralamasında da bu sayı görünür</small></span><b>${toplam.toLocaleString('tr-TR')}</b></div>`; const [ks, kt] = this.icSek('kahraman', [['takim', '⚔ Takımım', ['kral', ...var_].some((id) => e.charUp(id))], ['yok', '🔒 Katılacaklar', yok.some((id) => e.charUp(id))], ['sandik', '🗝 Sandık', e.item('anahtar')]]);
    h = kt + h; if (ks === 'takim') h += this.vTakim() + `<div class="kh-bas"><b>Kahramanların</b><small>${var_.length} / ${tum.length}</small></div><div class="khk-izgara">${['kral', ...var_].map(kart).join('')}</div>`;
    if (ks === 'yok') h += yok.length ? '' : '<div class="sec"><b>🎉 Bütün kahramanlar katıldı</b></div>'; if (ks === 'yok' && yok.length) h += `<div class="kh-bas"><b>Henüz katılmayanlar</b><small>${yok.length} kahraman · parça topla</small></div><div class="khk-izgara">${yok.map(kart).join('')}</div>`;
    if (ks === 'sandik') h += this.vSandik() + this.vParcaTakas(); if (ks === 'takim') h += `<div class="sec sofra-sec"><img src="img/r-sofra.png" alt=""><div><b>🍽 Kral Sofrası</b><small>${e.sofraAktif() ? `Kahramanlar ziyafette: <b>${fmtTime((e.w.sofraUntil - Date.now()) / 1000)}</b> boyunca %20 güçlü` : `İkram et: kahramanlar 1 saat %20 güçlü · elinde ${Math.floor(e.res.sofra || 0)}`}</small></div><button class="btn kucuk2" data-act="sofra" ${(e.res.sofra || 0) >= 1 ? '' : 'disabled'}>İkram et</button></div>`;
    return ['Kahramanlar', h];
  }
  // v143: kahraman sayfası: ortada kahraman, dört yanında aksesuar yuvaları, altında güç, kılıç ve kalkan
  vKarakter(id) {
    const e = this.eco, i = this.karakterInfo(id), kral = id === 'kral', H = HEROES[id], city = CITY_HEROES.includes(id), st = kral ? 5 : e.star(id), [ik, rol] = this.rolAd(id), S = this.savasGuc(id), G = Object.entries(i.gear), var_ = kral || e.heroLv(id) > 0;
    const sec = G.some(([k]) => k === this.esyaSec) ? this.esyaSec : G.find(([k]) => e.canGear(id, k).ok)?.[0] || G[0][0];
    const yuva = ([k, g]) => { const l = e.gearLv(id, k), t = e.tier(l); return `<button class="yuva ${sec === k ? 'secili' : ''}" style="--t:${t.c}" data-act="esya-sec" data-arg="${k}" aria-label="${g.ad} seviye ${l}"><img src="${g.img}" alt=""><i>${l}</i>${e.canGear(id, k).ok ? '<u>▲</u>' : ''}</button>`; };
    let h = `<div class="khs ${kral || H?.shardOnly ? 'efsane' : 'nadir'}"><div class="khs-ad"><span>${ik} ${rol}</span><span class="yildiz ${!kral && e.efs(id) ? 'efs' : ''}">${'★'.repeat(st)}<s>${'★'.repeat(5 - st)}</s>${!kral && e.efs(id) ? `<b>Efsane ${e.efs(id)}</b>` : ''}</span></div>
        <div class="khs-sahne"><div>${G.slice(0, 2).map(yuva).join('')}</div><img src="${i.img}" alt="${i.ad}"><div>${G.slice(2, 4).map(yuva).join('')}</div></div>
        <div class="khs-stat">${kral ? '' : `<span><em>Güç</em><b>${this.guc(id).toLocaleString('tr-TR')}</b></span>`}<span><img src="${kral ? 'img/e-kilic.png' : 'img/e-silah.png'}" alt=""><b>${S.sal}</b><small>Saldırı</small></span><span><img src="${kral ? 'img/e-pelerin.png' : 'img/e-zirh.png'}" alt=""><b>${S.can}</b><small>Can</small></span><span><em>Sv</em><b>${i.lv}${!kral && e.heroCap ? `<s>/${e.heroCap}</s>` : ''}</b><small>Seviye</small></span></div></div>`;
    const [ks, kt] = kral ? ['esya', ''] : this.icSek('khsayfa', [['esya', '🗡 Eşya', G.some(([k]) => e.canGear(id, k).ok)], ['sv', `⬆ ${var_ ? 'Seviye' : 'Katıl'}`, var_ && e.canHero(id).ok], ['yil', '⭐ Yıldız', e.canStar(id).ok || e.canEfs(id).ok], ...(var_ ? [['gorev', '⚔ Görev']] : [])]); h += kt;
    // seçili aksesuar: şimdi → sonra
    if (ks === 'esya') { const g = i.gear[sec], l = e.gearLv(id, sec), t = e.tier(l), t2 = e.tier(l + 1), c = e.canGear(id, sec), etki = (n) => kral ? g.fx.replace('{v}', g.flat ? n * g.per : Math.round(n * g.per * 100)) : `Kahraman etkisi +%${(n * GEAR_PER * 100).toFixed(1).replace('.0', '').replace('.', ',')}`;
      h += `<div class="sec es-det" style="--t:${t.c}"><div class="es-ust"><span class="es-ik"><img src="${g.img}" alt=""></span><div><b>${g.ad}</b><small style="color:${t.c}">${t.ad}</small></div></div>
        <div class="es-tab"><span>Seviye</span><b>${l}</b><i>›</i><b class="iyi">${l + 1}</b><span>Etki</span><b>${etki(l)}</b><i>›</i><b class="iyi">${etki(l + 1)}</b>${t2.ad !== t.ad ? `<span>Sınıf</span><b>${t.ad}</b><i>›</i><b style="color:${t2.c}">${t2.ad}</b>` : ''}</div>
        <div class="costs">${this.cost(e.gearCost(id, sec))}</div>${c.ok ? `<button class="btn buyuk" data-act="esya" data-arg="${id}:${sec}">${g.ad} yükselt</button>` : `<small class="why">${c.why}</small>`}</div>`; }
    if (kral) return [i.ad, h + `<div class="sec"><small>Krallığın kralı: savaşta krala dokunup sen yürütürsün. Aksesuar seviyesi en çok ${e.gearCap('kral')} olabilir (kale büyüdükçe artar).</small></div>`];
    const need = e.starNeed(id), cs = e.canStar(id), c = e.canHero(id);
    if (ks === 'gorev' && var_) { const P = e.kahParca(id), x = (n) => '×' + n.toFixed(2).replace('.', ','); h += `<details class="nasil gc-nasil"><summary>Güç nasıl hesaplanıyor?</summary><div class="gc-tab"><span>Seviye ${e.heroLv(id)}</span><b>${P.lv}</b><span>${st} yıldız</span><b>${x(P.yil)}</b><span>Ekipman (toplam ${e.gearSum(id)} seviye)</span><b>${x(P.ek)}</b>${P.efs > 1 ? `<span>Efsane ${e.efs(id)}</span><b>${x(P.efs)}</b>` : ''}<span>Güç</span><b class="iyi">${P.top.toLocaleString('tr-TR')}</b></div><small>Hepsi çarpılır, o yüzden üçünü birlikte büyütmek en iyisi. Saldırı ve Can, komutan olarak sahaya çıktığındaki değeridir; kale büyüdükçe onlar da artar.</small></details>`; }
    if (ks === 'sv') h += `<div class="sec"><b>${var_ ? 'Seviye atlat' : 'Krallığa kat'}</b><small>${H.desc} Şu anki etkisi <b>+%${Math.round(e.hero(id) * 100)}</b>.</small><div class="costs">${this.cost(e.heroCost(id))}</div>${c.ok ? `<button class="btn" data-act="kahraman" data-arg="${id}">${i.lv ? `Sv ${i.lv} → ${i.lv + 1}` : 'Katıl'}</button>` : `<small class="why">${c.why}</small>`}</div>`;
    if (ks === 'yil' && st < 5) h += `<div class="sec"><b>⭐ Yıldız</b><div class="pbar"><i style="width:${need ? Math.min(100, e.shards(id) / need * 100) : 100}%"></i></div><small>Parça ${e.shards(id)}${need ? ` / ${need}` : ''} · her yıldız etkiyi %25 artırır</small>${cs.ok ? `<button class="btn kucuk2" data-act="yildiz" data-arg="${id}">${st ? 'Yıldız yükselt' : 'Kahramanı aç'}</button>` : `<small class="why">${need ? 'Parçalar Kahraman Sandığı, görevler ve mini oyunlardan çıkar' : 'En yüksek yıldız!'}</small>`}</div>`;
    else if (ks === 'yil') h += this.efsaneKart(id);
    if (ks === 'yil' && (var_ || e.item('anahtar') >= EFS.anahtar)) h += `<div class="sec parca-al"><b>${kisaAd(H.ad)} parçası al</b><div class="pa-iki"><button data-act="secme-sandik" data-arg="${id}" ${e.item('anahtar') >= EFS.anahtar ? '' : 'disabled'}><span><img src="img/i-anahtar.png" alt="">${EFS.anahtar} anahtar</span><b>${EFS.secme} parça</b><small>Elinde ${e.item('anahtar')} anahtar</small></button><button data-act="parca-aktar" data-arg="${id}" ${var_ && e.fazlaParca(id) >= EFS.aktarVer ? '' : 'disabled'}><span>${EFS.aktarVer} fazla parça</span><b>${EFS.aktarAl} parça</b><small>5 yıldızlılarda ${e.fazlaParca(id)} fazla</small></button></div></div>`;
    if (ks === 'gorev' && var_) h += `<div class="sec takim-durum ${e.inTeam(id) ? 'takimda' : ''}"><b>${e.inTeam(id) ? (city ? '🏛 Vali olarak görevde (%150)' : '⚔ Savaş takımında (%150)') : '💤 Yedekte (%50 güç)'}</b>${e.inTeam(id) ? '' : `<button class="btn kucuk2" data-act="takim" data-arg="${id}">${city ? 'Vali yap' : 'Takıma al'}</button>`}${city ? '' : this.g.komutanId() === id ? '<small>👑 Saldırıda sahaya bu komutan çıkar.</small>' : `<button class="btn kucuk2 ikincil" data-act="komutan" data-arg="${id}">⚔ Komutan yap</button>`}</div>`;
    return [i.ad, h];
  }
  // 5 yıldızdan sonra: fazla parçayla kalıcı güç
  efsaneKart(id) {
    const e = this.eco, l = e.efs(id), n = e.efsNeed(id), v = e.shards(id), c = e.canEfs(id), y = (x) => `%${Math.round(EFS.per * 100 * x)}`;
    return `<div class="sec efsane-kart"><div class="ef-ust"><span>${l}</span><div><b>Efsane rütbesi</b><small>Fazla parçalar burada güce döner. Her rütbe kalıcı ${y(1)} güç.</small></div></div>${n == null ? '<small>En yüksek rütbe, tebrikler!</small>' : `<div class="pbar"><i style="width:${Math.min(100, v / n * 100)}%"></i></div><div class="ef-say"><b>${v} / ${n} parça</b><span>Güç +${y(l)} › <b>+${y(l + 1)}</b></span></div><button class="btn" data-act="efsane" data-arg="${id}" ${c.ok ? '' : 'disabled'}>${c.ok ? `💜 Efsane ${l + 1} yap` : c.why}</button>`}</div>`;
  }
  vParcaTakas() {
    const e = this.eco; if (!Object.keys(HEROES).some((id) => e.star(id) >= 5)) return ''; const f = e.fazlaParca();
    return `<div class="sec parca-al"><b>♻️ Fazla parça takası</b><small>5 yıldızlı kahramanlarında <b>${f}</b> parça var. En iyisi kahramanın sayfasında <b>Efsane rütbesi</b> yapmak; istersen burada değiştir.</small><div class="pa-iki">${Object.entries(PARCA_TAKAS).map(([k, T]) => `<button data-act="parca-takas" data-arg="${k}" ${f >= T.ver ? '' : 'disabled'}><span><img src="${T.img}" alt="">${T.ver} parça</span><b>${T.ad}</b></button>`).join('')}</div></div>`;
  }
  // ---------------- zindan
  vZindan() {
    const e = this.eco, P = e.w.prison || [];
    let h = `<div class="sec es-gir"><b>Esirler: ${P.length} / ${e.prisonCap}</b><button class="btn buyuk" data-act="ac" data-arg="esir">Zindana gir</button><small>${P.length ? 'İçeride fidye alıp salabilir ya da kendi yanına alabilirsin.' : "Fare Kaptan, Kral Buldok ya da Kurt Kral'ı yenince buraya getirilir."}</small></div>`;
    P.forEach((p, i) => {
      const E = ENEMY[p.kind], r = e.ransom(p.kind), u = e.recruits(p.kind);
      h += `<div class="sec birlik"><img src="${E.img}" alt=""><div><b>${E.ad}</b>
        <small>Fidye:</small><div class="ok-satir">${this.odulKare(r)}</div>
        <small>Ya da yanına geçip asker getirir:</small><div class="costs">${Object.entries(u).map(([k, n]) => `<span class="cost"><img src="${UNITS[k].img}">${n}</span>`).join('')}</div>
        <div class="row"><button class="btn kucuk2" data-act="esir" data-arg="${i}:fidye">Fidye al</button><button class="btn kucuk2" data-act="esir" data-arg="${i}:asker">Askere al</button></div></div></div>`;
    });
    return h;
  }
  // ---------------- kapı tuzakları (Kale paneli)
  vTuzak() {
    const e = this.eco, T = e.trapPower();
    let h = `<div class="sec"><b>Kapı tuzakları</b><small>Her kapıda çalışır. Kale seviyesi arttıkça daha yükseğe çıkar.</small></div>`;
    for (const [id, D] of Object.entries(TRAPS)) {
      const l = e.trapLv(id), c = e.canTrap(id);
      const now = id === 'kazik' ? (l ? `%${Math.round(T.slow * 100)} yavaşlatma, saniyede ${T.dps.toFixed(1)} hasar` : 'yok') : (l ? `${T.oil} hasar, ${T.oilCd.toFixed(1)} sn'de bir` : 'yok');
      h += `<div class="sec birlik"><img src="${D.img}" alt=""><div><b>${D.ad}</b> <small>Seviye ${l} · ${now}</small><small>${D.desc}</small>
        <div class="costs">${this.cost(e.trapCost(id))}</div>
        ${c.ok ? `<button class="btn kucuk2" data-act="tuzak" data-arg="${id}">${l ? 'Yükselt' : 'Kur'}</button>` : `<small class="why">${c.why}</small>`}</div></div>`;
    }
    return h;
  }
  // ---------------- gezgin tüccar
  // ---------------- Menü: bütün özellikler tek yerde
  // menüdeki işler: [anahtar, resim, ad, alt yazı, dikkat, sayı, kilit]; düzeni menuSayfa.js kurar
  menuIsler() {
    const e = this.eco, g = this.g, A = g._att || {}, now = Date.now();
    const T = [
      ['kilavuz', 'img/i-gunluk.png', 'Oyun kılavuzu', 'Ne neye yarar?', false],
      ['ayarlar', 'img/i-ayarlar.png', 'Ayarlar', `Grafik: ${({ endusuk: 'En düşük', dusuk: 'Düşük', orta: 'Orta', yuksek: 'Yüksek' })[g.kalite || 'orta']}`, false],
      ['siparis', 'img/i-siparis.png', 'Siparişler', e.ordersOpen() ? (e.deliverable() ? `${e.deliverable()} hazır` : 'Müşteriler bekliyor') : 'İki çeşit ürün üretince', A['btn-siparis'], e.deliverable(), !e.ordersOpen()],
      ['cark', 'img/i-cark.png', 'Şans çarkı', e.wheelFree(now) ? 'Bedava hak hazır!' : e.wheelCost(now) === false ? 'Yarın yine bedava' : 'Bugün hakkın var', A['btn-cark']],
      ['gunluk', 'img/i-gunluk.png', 'Günlük görevler', A['btn-gunluk'] ? 'Ödül hazır' : 'Her gün yenilenir', A['btn-gunluk'], e.dailyClaimable(now)],
      ['etkinlik', 'img/i-etkinlik.png', 'Etkinlik', `${e.event.ad || 'Haftanın etkinliği'}`, A['btn-etkinlik']],
      ['av:', 'img/i-av.png', 'Canavar avı', 'Ordunla canavar avla', false],
      ['karakter:', 'img/i-kahraman.png', 'Kahramanlar', e.item('anahtar') ? `🗝 ${e.item('anahtar')} anahtar: sandık aç!` : e.anyCharUp() ? 'Yükseltme var ▲' : 'Kahramanlar ve aksesuarlar', A['btn-kahraman'] || e.item('anahtar') > 0, e.item('anahtar') || undefined],
      ['sefer', 'img/i-ordu.png', 'Ordu ve sefer', A['btn-ordu'] ? 'Terfi var ▲' : 'Asker eğit, sefere çık', A['btn-ordu']],
      ['siralama', 'img/i-siralama.png', 'Aile sıralaması', 'Kim en güçlü krallık? Hediye gönder', false],
      ['fetih', 'img/i-harita.png', 'Fetih haritası', e.w.castle < 8 && !e.bolgeSay ? '8. kalede açılır' : e.w.fetih?.sal ? 'Bir bölgen saldırı altında!' : `${e.bolgeSay} / 20 bölge senin`, !!e.w.fetih?.sal, '', e.w.castle < 8 && !e.bolgeSay],
      ['yollar', 'img/sim/yol.webp', 'Bina yolları', (() => { const n = e.yolBekleyen().length; return n ? `${n} seçim bekliyor` : 'Seçimler tamam'; })(), false],
      ['yenilik', 'img/i-festival.png', 'Yenilikler', `${YENILIK.ad} ile gelenler`, false],
      ['sezon', 'img/i-festival.png', 'Sezon kartı', (() => { const B0 = e.sezonBasamak(); return `${B0.i}/${SEZON.basamak} basamak${e.sezonHazir() > 0 ? ` · ${e.sezonHazir()} ödül hazır` : ''}`; })(), e.sezonHazir() > 0, e.sezonHazir()],
      ['hikaye', 'img/i-gunluk.png', 'Kayıp Yumak', `Bölüm ${Math.min(HIKAYE.length, e.hikaye.yildiz.length + 1)}/${HIKAYE.length} · ⭐ ${e.hikaye.yildiz.reduce((a, b) => a + b, 0)}`, false],
      ['sus', 'img/i-kostum.png', 'Kale süsleri', `${Object.keys(e.sus).length}/${SUS_YER.length} yer süslendi`, false],
      ['hazine', 'img/i-hazine.png', 'Hazine ve bütçe', `Hazine sv. ${e.hzn.lv}`, false],
      ['nisan', 'img/ns-' + Object.keys(NISAN)[0] + '.png', 'Kraliyet Nişanları', (() => { const n = Object.keys(NISAN).filter((k) => e.nisan(k)).length; return n ? `${n}/${Object.keys(NISAN).length} nişan takılı` : e.lvOf('kuyumcu') ? 'İlk nişanını yap' : e.w.castle >= 15 ? 'Önce Kuyumcu kur' : '15. kalede açılır'; })(), false, undefined, e.w.castle < 15],
      ...(!e.eserVar() ? [['eser', 'img/m3/eser-ambar.webp', 'Kraliyet Ambarı', '10. kalede açılır', false, undefined, true]] : []),
      ...(e.eserVar() ? [['eser', 'img/m3/eser-ambar.webp', 'Kraliyet Ambarı', (() => { const L = Object.keys(ESER).filter((k) => e.eserAcik(k)), n = L.reduce((a, k) => a + e.eserLv(k), 0); return n ? `${L.length} eser · ${n} aşama` : 'Fazla ürününü esere dönüştür'; })(), Object.keys(ESER).some((k) => e.eserAcik(k) && !e.eserLv(k) && !e.w.eser?.[k]?.need)]] : []),
      ['ocak', 'img/ocak/ocak.webp', 'Kraliyet Ocağı', e.ocakAcik() ? (e.ocak.al ? `${e.ocak.al} kraliyet altını` : 'Fazla malı altına çevir') : '8. kalede açılır', false, undefined, !e.ocakAcik()],
      ['kervan', 'img/i-kervan.png', 'Kervan seferi', e.w.kervan ? `Yolda · ${kisaSure((e.w.kervan.until - now) / 1000)}` : 'Malını şehre sat', false],
      ['ustalik', 'img/i-basarim.png', 'Ürün ustalığı', 'Çok üret, ustalaş', false],
      ['oyunlar', 'img/i-oyun.png', 'Mini oyunlar', e.miniHazir('balik', now) || e.miniHazir('yumak', now) ? 'Oynamaya hazır!' : 'Yakında tekrar', e.miniHazir('balik', now) && e.miniHazir('yumak', now)],
      ['plan', 'img/i-ordu.png', 'Savunma planı', ({ oto: '🤖 Otomatik', n: 'Kuzey kapı', e: 'Doğu kapı', w: 'Batı kapı' })[e.w.plan || 'oto'], false],
      ...((Save.user && !Save.user.tutorFull) || (e.w.lvl || 1) < 25 ? [['egitim', 'img/portre-mutlu.jpg', 'Eğitim', Save.user?.tutorFull ? 'Baştan izle' : 'Adım adım öğren', !Save.user?.tutorFull && (e.w.lvl || 1) < 12]] : []),
      ...(this.ynGoster() ? [['admin', 'img/i-ayarlar.png', 'Yönetim Merkezi', 'Oyuncular, hediye, hazine', false]] : []),
      ['terhis', 'img/i-ordu.png', 'Terhis', e.orduFazlasi() ? `${e.orduFazlasi()} fazla asker` : 'Fazla askeri çıkar', e.orduFazlasi() > 0],
      ['kgunluk', 'img/i-gunluk.png', 'Kralın günlüğü', 'Krallığın hikâyesi', false],
      ['basarim', 'img/i-basarim.png', 'Başarımlar', e.basarimHazir() ? `${e.basarimHazir()} rozet hazır!` : 'Rozet topla', e.basarimHazir() > 0, e.basarimHazir()],
      ['harita', 'img/sim/harita.webp', 'Hazine haritası', e.harita.x != null ? '❌ X\'e git, kaz!' : `${e.harita.n}/4 parça`, e.harita.x != null],
      ['efsaneyolu', `img/y/arma-${e.eyArma() || 1}.webp`, 'Efsane Yolu', (e.w.lvl || 1) < 250 ? '250. seviyede açılır' : e.eyHazir() ? `${e.eyHazir()} ödül hazır!` : 'Ödüller ve dostların', e.eyHazir() > 0, e.eyHazir() || '', (e.w.lvl || 1) < 250],
      ['kostum', 'img/i-kostum.png', 'Kral dolabı', `${e.kostum().ad} · ${e.unvan().ad}`, false],
      ...(yilbasi(now) ? [['yilbasi', 'img/y/yb-cam.webp', 'Yılbaşı', e.yilHediye(now) ? 'Hediyen var!' : 'Yarın yeni hediye', !!e.yilHediye(now)]] : []),
      ...(e.festival(now) ? [['festival', 'img/i-festival.png', 'Festival', e.festivalHazir(now) ? 'Sandık hazır!' : 'Pazar %20 kârlı', e.festivalHazir(now)]] : []),
      ...(e.tuccarGemi(now) ? [['tgemi', 'img/i-gemi-tuccar.png', 'Tüccar gemisi', `Limanda · ${fmtTime((e.tuccarGemi(now).until - now) / 1000)}`, true]] : []),
      ['akvaryum', 'img/akv/japon.webp', 'Akvaryum', e.w.castle < AKV_KALE ? `${AKV_KALE}. kalede açılır` : !e.akv ? 'Balık besle, inci topla' : e.akvIs() || `${e.akv.b.length} balık, ${e.akv.inci} inci`, !!e.akvIs(), undefined, e.w.castle < AKV_KALE],
      ['album', 'img/y/al-album.webp', 'Kart albümü', !e.kartAcik() ? `${KART_KALE}. kalede açılır` : e.kartHazir() ? 'Seri ödülü hazır!' : e.kartPaketSay(now) ? `${e.kartPaketSay(now)} paket açılmayı bekliyor` : `${e.kartSay()}/${KART_N} kart`, e.kartAcik() && (e.kartHazir() > 0 || e.kartPaketSay(now) > 0), e.kartAcik() ? e.kartPaketSay(now) || '' : '', !e.kartAcik()],
      ['kayipzindan', 'img/y/gu-alev.webp', 'Kayıp Zindan', !e.zinAcik() ? `${ZIN_KALE}. kalede açılır` : e.zin.r ? `${e.zin.r.oda}. odada seni bekliyor` : e.zinHak(now) > 0 ? `${e.zin.sv}. zindan, ${e.zinHak(now)} hak` : 'Yarın yeni hak', false, undefined, !e.zinAcik()],
      ['kazi', 'img/y/mu-maske.webp', 'Kazı ve müze', !e.kaziAcik() ? `${KZ_KALE}. kalede açılır` : `${e.kaziKurek(now)} kazma, ${e.muzeSay()} eser`, false, undefined, !e.kaziAcik()],
      ['minik', `img/y/yavru-${e.mnEvre() + 1}.webp`, e.w.minik?.ad ? e.w.minik.ad.replace(/[<&]/g, '') : 'Minik yavru', !e.mnAcik() ? `${MN_KALE}. kalede gelir` : !e.w.minik?.ad ? 'Kapıda bir sepet var!' : e.mnHediyeVar(now) ? 'Sana hediye getirdi!' : e.mnBekleyen(now).length ? 'Seni bekliyor' : 'Keyfi yerinde', e.mnAcik() && (!e.w.minik?.ad || e.mnHediyeVar(now) || e.mnBekleyen(now).length > 1), undefined, !e.mnAcik()],
      ['ada', 'img/y/is-ada.webp', 'Aile Adası', !e.adaAcik() ? `${ADA_KALE}. kalede açılır` : e.adaHazir(now) ? `${e.adaHazir(now)} görev bitti!` : `${e.adaGun(now).filter((q) => q.al).length}/3 görev`, e.adaHazir(now) > 0, e.adaHazir(now) || '', !e.adaAcik()],
      ['tombala', 'img/mn/gunluk.webp', 'Aile tombalası', !e.tombAcik() ? '5. kalede açılır' : e.tombHazir() ? 'Ödülün hazır!' : e.tombBekler(now) ? 'Yeni sayılar var' : `${e.tombSatir()}/3 satır`, e.tombAcik() && (e.tombHazir() > 0 || e.tombBekler(now) > 0), undefined, !e.tombAcik()],
      ['gucyolu', 'img/y/lig-kupa.webp', 'Güç Yolu', e.ligHazir() ? `${e.ligHazir()} ödülün hazır` : `Bu hafta ${String(e.ligY()).replace('.', ',')} puan`, e.ligHazir() > 0, e.ligHazir() || ''],
      ['run', 'img/y/run-kilic.webp', 'Rün Atölyesi', (() => { const n = this.runBirAd(); return e.w.castle < 6 ? '6. kalede açılır' : n ? `${n} birleşme hazır` : e.runTop() ? `${e.runTop()} taşın var` : 'Askerini güçlendir'; })(), e.w.castle >= 6 && this.runBirAd() > 0],
      ['ejder', 'img/y/ej-ates.webp', 'Ejder Yuvası', !e.ejAcik() ? `${EJ_KALE}. kalede açılır` : e.ej.yum ? (e.ej.yum.b > now ? 'Yumurta kuluçkada' : 'Yumurta çatlıyor!') : e.ej.s ? `${e.ejLv(e.ej.s)}. seviye` : 'Yumurtan bekliyor', e.ejAcik() && (e.ej.yum ? e.ej.yum.b <= now : !e.ej.s), undefined, !e.ejAcik()],
      ['podyum', 'img/y/is-kursu.webp', 'Kostüm podyumu', 'Süslen, yıldız topla', false],
      ['tamharita', 'img/tam-harita.webp', 'Krallığın haritası', 'Bütün mahalleler', false, undefined],
      ['turist', 'img/y/tr-gemi.webp', 'Turist gemisi', e.w.castle < TR_KALE ? `${TR_KALE}. kalede gelir` : !e.turistAcik() ? 'Önce Pazar kur' : e.trs?.bas ? 'Turistler çarşıda' : e.trs ? `${fmtTime(Math.max(0, (e.trs.next - now) / 1000))} sonra` : 'Yolda', false, undefined, e.w.castle < TR_KALE],
      ['tatil', 'img/y/ta-otel.webp', 'Tatil Adası', !e.turistAcik() ? `${TR_KALE}. kalede açılır` : ['Lunapark', 'Otel'].filter((_, i) => e.ttVar(['luna', 'otel'][i])).join(' ve ') || 'Otel ve lunapark kur', false, undefined, !e.turistAcik()],
      ['gar', 'img/gar-tren.webp', 'Tren Garı', e.w.castle < GAR_KALE ? `${GAR_KALE}. kalede açılır` : !e.garLv() ? 'Kurulmayı bekliyor' : e.garBalon() || `Sıradaki tren ${new Date(e.trenSonra()).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}`, !!e.garBalon?.(), undefined],
      ['kalfa', 'img/kalfa.webp', 'Kalfa Kedi', e.w.castle < 8 ? '8. kalede gelir' : e.kalfaSay() ? `${e.kalfaSay()}/${e.kalfaSinir()} kalfa${e.kalfaBos() ? `, ${e.kalfaBos()} boşta` : ''}` : 'Ürünü kendisi yapar', false, undefined, e.w.castle < 8],
      ['hamal', 'img/i-hamal.png', 'Hamal Kedi', e.hamalAktif() ? `🎒 Çalışıyor · ${fmtTime((e.w.hamal.until - Date.now()) / 1000)}` : e.w.castle < HAMAL.castle ? `🔒 Kale ${HAMAL.castle}` : 'Sen yokken toplar', !e.hamalAktif() && e.hamalKosul().ok, 0, e.w.castle < HAMAL.castle],
      ['canta', 'img/i-depo.png', 'Çanta', 'Kaynak ve eşyalar', false],
      ['koy', 'img/i-isci.png', 'Köy durumu', e.moral.tok < 40 ? '😿 Kediler aç' : `${e.used}/${e.pop} kedi çalışıyor`, e.moral.tok < 40],
      ['sohbet', 'img/i-aile.png', 'Aile sohbeti', sohbetYeni() ? `${sohbetYeni()} yeni mesaj` : 'Sohbete gir', sohbetYeni() > 0, sohbetYeni() || ''],
      ['apazar', 'img/b-pazar.jpg', 'Aile pazarı', this.g._apzYeni ? `${this.g._apzYeni} yeni ilan` : 'Pazara gir', this.g._apzYeni > 0, this.g._apzYeni || ''],
      ['aile', 'img/i-aile.png', 'Aile ittifakı', 'Aileni ziyaret et', false],
      ['ziyafet', 'img/i-ziyafet.png', 'Ziyafet', Object.keys(FEASTS).some((id) => e.buff(id, now)) ? '🎉 Kediler coşkulu!' : e.w.castle >= 4 ? 'Üretimi coştur' : 'Kale 4. seviyede açılır', false, undefined, e.w.castle < 4],
      ['kule', 'img/i-kule.png', 'Sonsuz Kule', `Rekor: ${e.tower.best}. kat · ${e.towerTries(now)} hak`, e.towerTries(now) > 0 && e.armyCount(e.army) > 0, e.towerTries(now) || undefined],
      ['krallik', 'img/i-krallik.png', 'Yeni Krallık ve diyarlar', this.devirEski() ? `Deneme: ${Math.max(1, Math.ceil((this.devirEski().until - Date.now()) / 864e5))} gün kaldı` : e.canPrestige().ok ? `+${e.prestigeGain()} Altın Pati hazır` : `${e.prestige.pts} Altın Pati`, false],
      ['giris', 'img/i-takvim.png', 'Giriş takvimi', A.giris ? 'Bugünün ödülü hazır' : '7 günlük ödüller', A.giris],
    ];
    if (A['btn-tuccar']) T.unshift(['tuccar', 'img/tuccar.jpg', 'Gezgin tüccar', 'Şimdi pazarda!', true]);
    T.push(['siralama:genel', 'img/i-siralama.png', 'Genel sıralama', 'En güçlü krallık', false],
      ['siralama:kale', 'img/i-kale.png', 'Kale sıralaması', 'En büyük kale', false],
      ['siralama:ordu', 'img/i-ordu.png', 'Ordu gücü', 'En güçlü ordu', false],
      ['siralama:kahraman', 'img/i-kahraman.png', 'Kahraman gücü', 'En güçlü takım', false],
      ['siralama:duello', 'img/i-aile.png', 'Dostluk düellosu', 'Ailene meydan oku', false]);
    T.push(['proje', 'img/sim/vinc.webp', 'Toplu yükseltme', Object.keys(e.projeler).length ? 'Proje sürüyor' : 'Hepsi birlikte', false]);
    return T;
  }
  // ---------------- Köy durumu: İşçiler · Üretim · Moral (Whiteout'taki Survivor Status / Resource Production)
  vKoy() {
    const e = this.eco, now = Date.now(), tab = this.koyTab || 'isci', M = e.moral;
    const tabs = `<div class="sekme alt-sekme">${[['isci', '👷 İşçiler'], ['uretim', '📊 Üretim'], ['moral', '❤️ Moral']].map(([k, t]) => `<button class="${tab === k ? 'secili' : ''}" data-act="koy-tab" data-arg="${k}">${t}</button>`).join('')}</div>`;
    let h = '';
    if (tab === 'isci') {
      const L = e.w.bld.filter((b) => B[b.t].worker && b.lv >= 1).sort((a, c) => (B[c.t].prod ? 1 : 0) - (B[a.t].prod ? 1 : 0));
      const S = e.ekipSay();
      h += `<div class="sec ozet3"><div><b>${e.used}</b><small>Binalarda</small></div><div><b>${Math.max(0, e.free)}</b><small>Ekiplerde</small></div><div><b class="iyi">${e.pop}</b><small>Hepsi çalışıyor</small></div></div>`;
      if (e.free > 0) h += `<div class="sec ekipler"><b>Ekipler</b><small>Binalarda yer bulamayan kediler burada çalışır. Hangi iş önemliyse + ile oraya kedi kaydır.</small>${Object.entries(EKIP).map(([k, E]) => { const w = e.ekipAgir[k] || 0, n = S[k]; return `<div class="ekip ${n ? '' : 'bos'}"><img src="${E.img}" alt=""><div><b>${E.ad} <em>${n} kedi</em></b><small>${n ? E.yazi(e, n) : 'Kimse yok'}</small></div><div class="arti-eksi"><button class="btn kucuk" data-act="ekip" data-arg="${k}:-1" ${w ? '' : 'disabled'} aria-label="${E.ad} azalt">−</button><button class="btn kucuk" data-act="ekip" data-arg="${k}:1" ${w < 5 ? '' : 'disabled'} aria-label="${E.ad} artır">+</button></div></div>`; }).join('')}</div>`;
      h += `<div class="oto-satir"><span>${e.w.manuelIsci ? '✋ Bina işçileri elle' : '🔄 Bina işçileri otomatik'}</span>${e.w.manuelIsci ? '<button class="btn kucuk2" data-act="isci-dagit">Otomatiğe al</button>' : ''}</div><small>Bina seviyesi arttıkça iş yeri açılır, ekipten kediler oraya geçer.</small>`;
      h += L.map((b) => { const d = B[b.t], s = e.slotsOf(b), w = b.w || 0, rate = d.prod && w ? `${(60 * w / e.every(b)).toFixed(1).replace('.', ',')}/dk` : d.prod ? 'durdu' : (w ? 'çalışıyor' : 'durdu');
        return `<div class="isci-row ${w ? '' : 'bos'}"><img src="${d.img}" alt=""><div><b>${d.ad}</b><small>Sv ${b.lv} · ${d.prod ? `<img class="mini" src="${RES[d.prod.res].img}">` : ''}${rate}</small><span class="kisiler">${'<i class="dolu">●</i>'.repeat(w)}${'<i>○</i>'.repeat(Math.max(0, s - w))}</span></div>
          <div class="arti-eksi"><button class="btn kucuk" data-act="isci" data-arg="${b.id}:-1" ${w ? '' : 'disabled'} aria-label="${d.ad} işçi azalt">−</button><b>${w}/${s}</b><button class="btn kucuk" data-act="isci" data-arg="${b.id}:1" ${w < s && e.free ? '' : 'disabled'} aria-label="${d.ad} işçi artır">+</button></div></div>`; }).join('');
    } else if (tab === 'uretim') {
      const o = e.outputPerMin(), eat = e.pop * .4;
      const K = ['odun', 'tas', 'demir', ...GOODS, 'kristal', 'yildiz'].filter((k) => o[k] || (e.res[k] || 0) > 0);
      h += `<div class="uretim-tablo"><div class="ut-bas"><span>Ürün</span><span>Üretim</span><span>Depoda</span></div>${K.map((k) => { const v = o[k] || 0, cap = e.capOf(k), has = Math.floor(e.res[k] || 0), full = has >= cap;
        return `<div class="ut-row ${full ? 'dolu' : ''}"><span><img src="${RES[k].img}" alt="">${RES[k].ad}</span><span>${v ? `+${v < 10 ? v.toFixed(1).replace('.', ',') : Math.round(v)}/dk` : '—'}</span><span><b>${has.toLocaleString('tr-TR')}</b><small>/${cap.toLocaleString('tr-TR')}</small><small class="kasa">🛡 ${Math.min(has, e.safe(k)).toLocaleString('tr-TR')}</small></span></div>`; }).join('')}</div>
        <small>🛡 Kasadaki miktar: hırsızlar bunu çalamaz. Depo dolunca o ürünün üretimi durur: sat, harca ya da Depo'yu yükselt.</small>
        <div class="sec"><b>🍽 Kediler yer</b><small>${e.pop} kedi saatte yaklaşık <b>${Math.round(eat)}</b> yemek yer: önce havuç ve marul, onlar bitince balık ve et. Kek, börek, peynir gibi işlenmiş ürünlere dokunmazlar.</small></div>`;
    } else {
      const parts = e.mutParts(now), bon = Math.round(e.moralBonus() * 100);
      const bar = (v, cls) => `<div class="pbar ${cls}"><i style="width:${Math.round(v)}%"></i></div>`;
      h += `<div class="sec"><b>🍖 Tokluk: ${Math.round(M.tok)}</b>${bar(M.tok, 'kirmizi')}<small>${M.tok < 30 ? '😿 Kediler aç! Üretim %12 yavaş. Tarlada havuç ve marul ek.' : M.tok < 60 ? '😐 Biraz aç: üretim %5 yavaş.' : '😺 Karınlar tok.'} Ziyafet verince tokluk hemen 100 olur.</small></div>
        <div class="sec"><b>😺 Mutluluk: ${Math.round(M.mut)}</b>${bar(M.mut, 'turuncu')}<div class="mut-liste">${parts.map(([t, v]) => `<span class="${v > 0 ? 'iyi' : v < 0 ? 'kotu' : ''}">${t} <b>${v > 0 ? '+' : ''}${v}</b></span>`).join('')}</div><small>Mutluluk yavaş yavaş bu hedefe doğru gider.</small></div>
        <div class="sec ${bon >= 0 ? 'iyi-kutu' : 'uyari-kutu'}"><b>Üretime etkisi: ${bon >= 0 ? '+' : ''}%${bon}</b><small>Aç kediler yavaş, mutlu kediler hızlı çalışır. Ziyafet ver, kale kapısını koru.</small>${e.w.castle >= 4 ? '<button class="btn kucuk2" data-act="ac-menu" data-arg="ziyafet">🍗 Ziyafete git</button>' : ''}</div>`;
    }
    const Y = e.w.yavru || [];
    h += `<div class="sec yavru-sec"><b>🐱 Yavru kediler (${Y.length}/${Math.min(4, e.done('kedievi').length)})</b><small>Kedi evlerinde 4 saatte bir yavru doğar, 12 saatte büyür: kalıcı işçi ya da Kılıçlı Kedi olur. İsmine dokun, değiştir.</small>
      ${Y.map((y, i) => { const k = Math.min(1, (now - y.at) / (12 * 3600e3)); return `<div class="yavru-row"><img src="img/isci/yavru${[...y.ad].reduce((t, c) => t + c.codePointAt(0), 0) % 4}.webp" alt=""><button class="link-btn dark" data-act="yavru-ad" data-arg="${i}">${y.ad} ✏️</button><div class="pbar"><i style="width:${k * 100}%"></i></div><small>${fmtTime((12 * 3600e3 - (now - y.at)) / 1000)}</small></div>`; }).join('') || '<small>Henüz yavru yok.</small>'}${e.w.popBonus ? `<small>Büyüyen yavrulardan gelen işçi: +${e.w.popBonus}</small>` : ''}</div>`;
    return ['Köy durumu', tabs + h];
  }
  // ---------------- Ailenin krallığını ziyaret
  vZiyaret(uid) {
    const p = this._board?.list?.find((x) => x.uid === uid); if (!p) return ['Ziyaret', '<div class="sec"><small>Bilgi yok, sıralamayı yenile.</small></div>'];
    const ordu = Object.entries(p.ordu || {}), bin = (p.binalar || []).map((x) => typeof x === 'string' ? x.split(':').map((v, i) => (i ? +v : v)) : x).filter(([t]) => B[t]).sort((a, c) => c[1] - a[1]);
    let h = `<div class="ziyaret-ust"><span class="sira-av buyuk">🏰</span><div><b>${p.ad}</b><small>${p.kaleAd || ''} · Krallık Sv ${p.lvl || 1}${p.hukum > 1 ? ` · 👑 ${p.hukum}. hükümdarlık` : ''}</small>
      ${p.unvan ? `<small class="zy-unvan">📜 ${p.unvan}</small>` : ''}<div class="zy-cip"><span>⚔ ${(p.guc || 0).toLocaleString('tr-TR')}</span><span>🗼 ${p.kule || 0}. kat</span><span>🏆 ${(p.altin || 0)} Altın Pati</span></div></div></div>`;
    // yapılacaklar en üstte: aşağı kaydırmadan
    const zd = (act, img, yazi, kap) => `<button data-act="${act}" data-arg="${uid}" ${kap ? 'disabled' : ''}><img src="${img}" alt=""><b>${yazi}</b></button>`, hg = giftSentToday(uid);
    h += `<div class="zy-is">${p.koy?.b?.length ? zd('koy-gez', 'img/i-kale.png', 'Köyü gez') : ''}${p.akv?.b?.length ? zd('akv-gez', 'img/akv/japon.webp', 'Akvaryum') : ''}${zd('hediye', 'img/i-hediye.png', hg ? 'Gönderildi' : 'Hediye', hg)}${zd('duello-ac', 'img/mn/duello.webp', 'Düello')}</div>`;
    if (p.surum !== window.PK_SURUM) h += `<div class="sec uyari-surum">⚠ ${p.ad} oyunu <b>${p.surum || 'eski bir sürümle'}</b> açıyor. Ordusu ve binaları burada görünmüyorsa sayfayı yenilemesi (ya da oyunu kapatıp açması) yeterli.</div>`;
    if (p.sus?.length) h += `<div class="sec"><b>🌷 Kale süsleri</b><div class="zy-rozet">${p.sus.map((t) => SUS[t] ? `<span title="${SUS[t].ad}">${SUS[t].ikon}</span>` : '').join('')}</div></div>`;
    if (p.hikaye) h += `<div class="sec"><small>📖 Hikâye: ${p.hikayeB}/${HIKAYE.length} bölüm · ⭐ ${p.hikaye}</small></div>`;
    if (p.rozet?.length) h += `<div class="sec"><b>🏅 Rozetler (${p.rozet.length})</b><div class="zy-rozet">${p.rozet.map((r) => { const [id, t] = r.split(':'), B0 = BASARIM.find((x) => x.id === id); return B0 ? `<span style="border-color:${BAS_KADEME[+t][1]}" title="${B0.ad}">${B0.ikon}</span>` : ''; }).join('')}</div></div>`;
    h += `<div class="sec"><b>⚔ Kahraman takımı</b><div class="zy-takim">${(p.takim || []).map((x) => HEROES[x.id] ? `<div class="ek-k"><img src="${HEROES[x.id].img}" alt=""><i>Sv ${x.lv}</i></div>` : '').join('') || '<small>Takım yok</small>'}${p.vali && HEROES[p.vali.id] ? `<div class="ek-k vali"><img src="${HEROES[p.vali.id].img}" alt=""><i>🏛 ${p.vali.lv}</i></div>` : ''}</div></div>`;
    h += `<div class="sec"><b>🛡 Ordu</b><div class="costs">${ordu.map(([k, n]) => UNITS[k] ? `<span class="cost"><img src="${UNITS[k].img}" style="border-radius:50%">${n}</span>` : '').join('') || '<small>Ordu yok</small>'}</div></div>`;
    h += `<div class="sec"><b>🏘 Binalar (${bin.reduce((a, x) => a + x[2], 0)})</b><div class="zy-binalar">${bin.map(([t, lv, n]) => `<div><img src="${B[t].img}" alt=""><b>Sv ${lv}</b><small>${B[t].ad}${n > 1 ? ' ×' + n : ''}</small></div>`).join('')}</div></div>`;
    return [`${p.ad} krallığı`, h];
  }
  // ---------------- Dostluk düellosu
  vDuello(uid) {
    const p = this._board?.list?.find((x) => x.uid === uid); if (!p) return ['Düello', '<div class="sec"><small>Bilgi yok, sıralamayı yenile.</small></div>'];
    const e = this.eco, o = duelOnizle(p), h0 = duelHakki(uid), S = this._duelSonuc, me = this.g.ui;
    const sans = o.A >= o.D * 1.15 ? ['iyi', 'Avantaj sende'] : o.A >= o.D * .87 ? ['orta', 'Başa baş'] : ['kotu', 'O daha güçlü'];
    const yan = (ad, img, guc, ordu, cls) => `<div class="dv-yan ${cls}"><img src="${img}" alt=""><b>${ad}</b><span>⚔ ${guc.toLocaleString('tr-TR')}</span><div class="dv-ordu">${Object.entries(ordu).filter(([k, n]) => n > 0 && UNITS[k]).map(([k, n]) => `<i><img src="${UNITS[k].img}">${n}</i>`).join('')}</div></div>`;
    let h = `<div class="duel-sahne ${S ? 'bitti' : ''}">${yan('Sen', 'img/h-kral.jpg', S ? S.A : o.A, o.my, 'sol')}<div class="dv-vs">VS</div>${yan(p.ad, 'img/h-kral.jpg', S ? S.D : o.D, p.ordu || {}, 'sag')}</div>`;
    if (!S) h += `<div class="vs-bar"><i style="width:${o.A / (o.A + o.D || 1) * 100}%"></i></div><div class="row"><small class="${sans[0]}">${sans[1]} · Kale savunması +%10</small></div>${o.eski ? `<small>ℹ ${p.ad} eski sürümde: ordu ayrıntısı yok, toplam gücüyle savunuyor.</small>` : ''}
      ${h0.ok ? `<button class="btn buyuk kirmizi" data-act="duello-git" data-arg="${uid}">⚔ Düelloya başla</button><small>Bugün ${h0.kalan} düello hakkın var. Kimse asker ya da kaynak kaybetmez 🤝</small>` : `<small class="why">${h0.why}</small>`}`;
    else {
      const chip = (img, txt) => `<span class="ds-chip"><img src="${img}" alt="">${txt}</span>`;
      const odul = Object.entries(S.got || {}).filter(([, v]) => v).map(([k, v]) => k.startsWith('p:') ? chip(HEROES[k.slice(2)]?.img || 'img/i-kahraman.png', `+${v} ${HEROES[k.slice(2)]?.ad || 'kahraman'} parçası`) : chip(RES[k]?.img || 'img/konserve.png', `+${v.toLocaleString('tr-TR')} ${RES[k]?.ad?.toLowerCase() || k}`)).join('');
      h += `<div class="duel-sonuc ${S.win ? 'kazandi' : 'kaybetti'}"><div class="dostluk">🤝 Dostluk kazandı!</div>
        <div class="ds-baslik">${S.win ? '🏆 KAZANDIN!' : `😺 ${p.ad} KAZANDI`}</div>
        <div class="ds-skor"><span class="${S.win ? 'iyi' : ''}">Sen ⚔ ${S.A.toLocaleString('tr-TR')}</span><b>–</b><span class="${S.win ? '' : 'iyi'}">${p.ad} ⚔ ${S.D.toLocaleString('tr-TR')}</span></div>
        <b class="ds-alt">Kazandıkların</b><div class="ds-odul">${chip('img/i-siralama.png', `+${S.puan} düello puanı`)}${odul}${chip('img/pati.png', `+${S.xp} XP`)}</div>
        <div class="ds-ozet"><div><b>${S.pts}</b><small>bu haftaki düello puanın</small></div><div><b>${S.kalan}/3</b><small>bugün kalan düello</small></div></div>
        <small>${p.ad} bildirim aldı; ${S.win ? 'rövanş almaya gelebilir!' : 'sen de yarın rövanş al!'} Kimse asker ya da kaynak kaybetmedi.</small>
        <button class="btn" data-act="geri-sira">🏆 Düello sıralamasına dön</button></div>`;
    }
    return ['Dostluk düellosu', h];
  }
  // ---------------- Ziyafet
  vZiyafet() {
    const e = this.eco, now = Date.now();
    let h = '<img class="yakinda genis" src="img/i-ziyafet.png" alt="" style="max-height:120px;object-fit:contain"><p class="desc">Karnı tok kedi daha hızlı çalışır! Ziyafet verince bütün oduncular, madenciler, çiftçiler ve balıkçılar coşar. İşlenmiş ürünlerin (et, ekmek, pasta…) asıl kullanıldığı yer burası.</p>';
    for (const [id, F] of Object.entries(FEASTS)) {
      const on = e.buff(id, now), lock = e.w.castle < F.castle;
      h += `<div class="sec ziyafet ${on ? 'aktif' : ''}"><b>${F.ad}</b><small>${F.desc}</small><div class="costs">${this.cost(F.cost)}</div>
        ${on ? `<small class="iyi">🎉 Sürüyor: ${fmtTime(e.buffLeft(id, now))} kaldı</small>` : ''}
        ${lock ? `<small class="why">🔒 Kale ${F.castle}. seviyede açılır</small>` : `<button class="btn" data-act="ziyafet-ver" data-arg="${id}">${on ? 'Süreyi uzat' : 'Ziyafet ver'}</button>`}</div>`;
    }
    h += '<small>Et: Kasap · Ekmek ve pasta: Fırın · Mısır, buğday, çilek: Tarla</small>';
    return ['Ziyafet', h];
  }
  // ---------------- Aile ittifakı: inşaat yardımı + haftalık aile canavarı
  vAile() {
    if (!onlineOn()) return ['Aile ittifakı', '<div class="sec"><small>Aile ittifakı için internete bağlı bir hesapla (☁️) giriş yapmalısın.</small></div>'];
    const A = this._aile;
    if (!A || A.loading) { if (!A) { this._aile = { loading: true }; vidHazirla(['cv-' + canavarOf(weekNo()).id]); Promise.all([loadBoard(), loadBoss(), hedefEsitle(true)]).then(([board, boss]) => { this._aile = { board, boss }; if (this._cvB) { this._cvH = { d: this._cvB, t: Date.now() }; this._cvB = 0; } if (this.cur?.kind === 'aile') this.render(); }); } return ['Aile ittifakı', '<div class="sec"><small>Aile toplanıyor…</small></div>']; }
    const err = A.board.error || A.boss.error;
    if (err) return ['Aile ittifakı', `<div class="sec"><b>Açılamadı</b><small>${err === 'izin' ? 'Firebase kurallarına "aile" kuralı eklenmeli. Oyunu kuran kişi yeni kuralları yapıştırmalı.' : err}</small><button class="btn" data-act="aile-yenile">Tekrar dene</button></div>`];
    const e = this.eco, now = Date.now(), wk = weekNo(now), b = A.boss.boss?.week === wk ? A.boss.boss : null, me = A.boss.me;
    const seri = b ? b.seri || 0 : seriSonra(A.boss.boss), max = b?.max || Math.round(canavarCan(A.board.list, now) * seriKat(seri)), hp = b ? b.hp : max, dead = b && b.hp <= 0, CV = canavarOf(wk), zy = zayifVar(e.army, now), ez = esikHazir(b, me), vr = this._cvH && Date.now() - this._cvH.t < 1500 ? this._cvH : null;
    const cd = Math.max(0, (e.w.aileVur || 0) + BOSS_CD - now), hits = Object.entries(b?.hits || {}).sort((x, y) => y[1] - x[1]);
    const uy = A.board.list || [], top = uy.reduce((a, p) => a + (p.guc || 0), 0);
    let h = `<div class="aile-bayrak"><div class="ab-arma">🏰</div><div><b>Pati Ailesi</b><small>👥 ${uy.length} üye · ⚔ ${top.toLocaleString('tr-TR')} toplam güç</small></div></div><div class="aile-git"><button class="btn" data-act="ac-menu" data-arg="sohbet">💬 Sohbet${sohbetYeni() ? ` · ${sohbetYeni()} yeni` : ''}</button><button class="btn ${ittifakAktif() ? '' : 'ikincil'}" data-act="ac-menu" data-arg="ittifak">⚔ İttifak savaşı${ittifakAktif() ? ' · AÇIK' : ''}</button><button class="btn ikincil" data-act="ac-menu" data-arg="apazar">🏪 Aile pazarı${this.g._apzYeni ? ` · ${this.g._apzYeni} yeni` : ''}</button></div>${this.hedefKart(this.g._hedef?.D, this.g._hedef?.me || me)}<div class="cv-kart ${dead ? 'olu' : ''} ${vr ? 'vur' : ''}" style="background-image:url(img/arena-${CV.yer}.jpg)"><div class="cv-ad"><b>${CV.ad}</b>${seri ? `<em>${seri} haftalık seri, +%${seri * 10} güç ve ödül</em>` : ''}</div><img class="cv-im" src="${canavarImg(wk)}" alt="${CV.ad}">${vr ? `<strong class="cv-hs">−${vr.d.toLocaleString('tr-TR')}</strong>` : ''}
      <div class="cv-alt">${dead ? '' : `<div class="cv-zy ${zy ? 'var' : ''}"><img src="${UNITS[zayifOf(now)].img}" alt=""><span><b>Bugün ${zayifAd(now)} vuruşuna zayıf</b><small>${zy ? 'Orduda yeterince var, 1,5 kat vurursun' : 'Ordunun beşte biri olursa 1,5 kat vurursun'}</small></span></div>`}<div class="cv-can"><i style="width:${Math.max(0, hp / max * 100)}%"></i>${ESIK.map(([k], i) => `<img class="${b && esikAcik(b) > i ? 'acik' : ''}" style="left:${k * 100}%" src="img/i-sandik-altin.png" alt="">`).join('')}</div><small>${dead ? 'Yenildi! Ödüller hazır 🎉' : `Can ${Math.max(0, hp).toLocaleString('tr-TR')} / ${Math.round(max).toLocaleString('tr-TR')}`}</small></div></div>${ez ? `<button class="btn buyuk" data-act="cv-esik">🎁 ${ez > 1 ? `${ez} canavar sandığını` : 'Canavar sandığını'} aç</button>` : ''}`;
    if (dead) h += e.w.aileOdul === wk ? '<small class="iyi">✓ Bu haftanın ödülünü aldın</small>' : (b.hits?.[me] ? `<button class="btn buyuk" data-act="aile-odul">🎁 Ödülü al</button>` : '<small>Bu canavara vurmadığın için ödül yok. Gelecek hafta katıl!</small> ');
    else h += cd ? `<button class="btn" disabled>⏳ Ordun dinleniyor: ${fmtTime(cd / 1000)}</button>` : `<button class="btn buyuk" data-act="aile-dovus">⚔ Canavarla dövüş</button><button class="btn ikincil" data-act="aile-vur">Dövüşmeden vur</button>`;
    h += `<small>Ordunun gücü, kale seviyen ve kahramanların vuruşu belirler. Kendin dövüşürsen vuruşun 1,5 kata kadar büyür, hiçbir zaman azalmaz. 4 saatte bir vurabilirsin. Canı azaldıkça üç sandık açılır, yenilince vuran herkes büyük ödülü alır; çok vuran çok alır (en çok ${this.odulYazi(bossReward(1, seri))}). Her pazartesi yeni canavar gelir.</small>`;
    if (hits.length) h += `<div class="sec"><b>Vuruşlar</b>${hits.map(([u, d], i) => `<div class="sira-row ${u === me ? 'ben' : ''}"><span class="no">${['🥇', '🥈', '🥉'][i] || i + 1}</span><div class="sr-in"><b>${b.names?.[u] || 'Kedi'}${u === me ? ' (sen)' : ''}</b></div><div class="sr-guc"><b>${d.toLocaleString('tr-TR')}</b><small>hasar</small></div></div>`).join('')}</div>`;
    const others = (A.board.list || []).filter((p) => p.uid !== A.board.me);
    h += `<div class="sec"><b>🤝 İnşaat yardımı</b><small>Ailenin inşaatına yardım et: her yardım en uzun inşaatını kısaltır, sen de konserve kazanırsın. Her kişiye günde 3 yardım.</small>`;
    h += others.map((p) => { const L = (p.insa || []).filter((x) => x.until > now), n = helpsLeft(p.uid);
      return `<div class="yardim-row ${L.length ? '' : 'bos'}"><span class="sira-av">🐱</span><div class="yr-in"><b>${p.ad}</b>${L.length ? L.map((x) => `<small>🔨 ${x.ad} Sv ${x.lv} · <i>${fmtTime((x.until - now) / 1000)}</i></small>`).join('') : '<small>Şu an inşaat yok</small>'}</div>${L.length ? `<button class="btn kucuk2 ${n ? '' : 'ikincil'}" data-act="yardim" data-arg="${p.uid}" ${n ? '' : 'disabled'}>🤝 Yardım ${n}/3</button>` : ''}</div>`; }).join('') || '<small>Ailede başka oyuncu yok.</small>';
    h += '</div><button class="btn ikincil" data-act="aile-yenile">↻ Yenile</button>';
    return ['Aile ittifakı', h];
  }
  aileDovus() {
    const g = this.g, w = this.eco.w; if (w.aileVur && Date.now() - w.aileVur < BOSS_CD) return g.ui.toast('Ordun dinleniyor'); if (!this.eco.armyCount(this.eco.army)) return g.ui.toast('Orduda asker yok: önce kışlada eğit'); this.close();
    const don = (r) => { if (r?.hata) { this.open('aile'); return this.aileVur(); } if (r?.ok) { this._cvB = r.dmg; this._aile = null; } this.open('aile'); }; try { new CanavarOyun(g, don); } catch (e) { window.pkHata?.(e, 'canavar'); g.alan?.kapat?.(); don({ hata: 1 }); }
  }
  async aileVur() {
    const g = this.g; if (this._cvMes) return; this._cvMes = true; let r; try { r = await hitBoss(); if (r.ok) await this.cvOynat(); } finally { this._cvMes = false; } // iki kez dokununca iki kez vurmasın
    if (!r.ok) return g.ui.toast(r.why);
    this.sfx.play('win'); g.shake = .5; g.ui.toast(`Canavara ${r.dmg.toLocaleString('tr-TR')} hasar! ⚔`, r.zayif ? 'Zayıf yerinden vurdun, 1,5 kat!' : 'Ailen de vurursa bu hafta yenilir', canavarImg(weekNo())); this._cvB = r.dmg;
    this._aile = null; if (this.cur?.kind === 'aile') this.render();
  }
  // vuruş sahnesi: canavar kartının içinde 3 sn oynar, dokununca geçilir; bitince hasar sayısı görünür
  cvOynat() {
    const k = this.body.querySelector('.cv-kart'), ad = 'cv-' + canavarOf(weekNo()).id; if (!k || this.cur?.kind !== 'aile' || !vidAcik()) return Promise.resolve();
    return new Promise((bit) => { const d = document.createElement('div'); d.className = 'cv-vid'; d.style.backgroundImage = `url(vid/${ad}.jpg)`; d.innerHTML = '<video muted playsinline></video>'; const v = d.firstChild; let t = 0, son = false; const kapat = () => { if (son) return; son = true; clearTimeout(t); v.pause(); v.removeAttribute('src'); d.remove(); bit(); }; v.muted = true; v.src = vidYol(ad); v.onended = v.onerror = d.onclick = kapat; t = setTimeout(kapat, 4200); k.appendChild(d); v.play().catch(kapat); });
  }
  async yardimEt(uid) {
    const g = this.g, r = await sendHelp(uid);
    if (!r.ok) return g.ui.toast(r.why);
    this.sfx.play('pop'); g.ui.toast('Yardım gönderildi! 🤝', `+${20 * Math.max(1, this.eco.w.castle)} konserve`, 'img/i-yardim.png'); g.hud(true); this.render();
  }
  aileOdul() {
    const g = this.g, A = this._aile; if (!A?.boss?.boss) return;
    const r = claimBoss(A.boss.boss, A.boss.me); if (!r.ok) return g.ui.toast(r.why);
    this.sfx.play('levelup'); g.ui.toast('Aile canavarı ödülü! 🎉', this.odulYazi(r.r), canavarImg(weekNo())); g.hud(true); this.render();
  }
  // ---------------- Aile sıralaması (online)
  vSiralama() {
    if (!onlineOn() && !this._board) return ['Aile sıralaması', '<div class="sec"><small>Sıralama için internete bağlı bir hesapla (☁️) giriş yapmalısın.</small></div>'];
    const B = this._board;
    if (!B || B.loading) { if (!B) { this._board = { loading: true }; loadBoard().then((r) => { this._board = r; if (this.cur?.kind === 'siralama') this.render(); }); } return ['Aile sıralaması', '<div class="sec"><small>Krallıklar yükleniyor…</small></div>']; }
    if (B.error) return ['Aile sıralaması', `<div class="sec"><b>Sıralama açılamadı</b><small>${B.error === 'izin' ? 'Firebase güvenlik kuralları henüz güncellenmemiş. Oyunu kuran kişi yeni kuralları Firebase konsoluna yapıştırmalı.' : B.error}</small><button class="btn" data-act="sira-yenile">Tekrar dene</button></div>`];
    const TABS = ['genel', 'kale', 'ordu', 'kahraman', 'duello'], tab = TABS.includes(this.siraTab) ? this.siraTab : 'genel', wk = Math.floor((Date.now() + 3 * 3600e3 - 4 * 86400e3) / (7 * 86400e3));
    const puan = (p) => ((p.hukum || 1) - 1) * 10000 + (p.kale || 1) * 1000 + (p.lvl || 1) * 100 + (p.kule || 0) * 50 + Math.max(p.guc || 0, p.gucR || 0);
    const kahG = (p) => p.kahG ?? ((p.takim || []).reduce((a, x) => a + (x.lv || 0) * 25 * (1 + .25 * (x.st || 0)), 0) + (p.vali?.lv || 0) * 25);
    // v112: sıralama türleri ayrı ayrı: genel, kale, ordu gücü, kahraman gücü, düello
    const DEG = { genel: [(p) => p.puan, 'puan', 'Hükümdarlık, kale, seviye, kule ve ordu gücünün toplamı'],
      kale: [(p) => (p.kale || 1) * 1000 + (p.lvl || 1), 'kale', 'Önce kale çağı, eşitse krallık seviyesi'],
      ordu: [(p) => Math.max(p.guc || 0, p.gucR || 0), 'güç', 'Ordunun ulaştığı en yüksek güç'],
      kahraman: [(p) => Math.round(kahG(p)), 'güç', 'Seviye, yıldız ve ekipman çarpımı. Kahramanlar sayfasındaki toplamla aynı'],
      duello: [(p) => p.dp, 'düello', 'Kazanan 10, kaybeden 3 puan alır. Günde 3 düello, pazartesi sıfırlanır'] };
    B.list.forEach((p) => { p.puan = puan(p); p.dp = p.duelW === wk ? p.duel || 0 : 0; });
    const [deg, birim, acik] = DEG[tab], L = [...B.list].sort((a, b) => deg(b) - deg(a) || b.puan - a.puan);
    const deger = (p) => tab === 'kale' ? `${p.kale || 1}. çağ` : deg(p).toLocaleString('tr-TR'), yuz = (p) => tab === 'kale' ? castleImg(p.kale || 1) : HEROES[(p.takim || [])[0]?.id]?.img || 'img/h-kral.jpg';
    const altY = (p) => tab === 'kahraman' ? p.kahV !== 2 ? 'Eski hesap, oyununu güncelleyince düzelir' : (p.takim || []).filter((x) => HEROES[x.id]).map((x) => `${kisaAd(HEROES[x.id].ad)} ${x.lv}`).join(', ') || 'Takım yok' : tab === 'ordu' ? `Şu an ${(p.guc || 0).toLocaleString('tr-TR')}` : tab === 'duello' ? `Ordu gücü ${Math.max(p.guc || 0, p.gucR || 0).toLocaleString('tr-TR')}` : `${p.kaleAd || 'Kale'}${p.hukum > 1 ? `, ${p.hukum}. hükümdarlık` : ''}`;
    const no = (i) => i < 3 ? `<span class="sl-mad m${i + 1}"><i>${i + 1}</i></span>` : `<span class="sl-no">${i + 1}</span>`;
    const kisi = (p, i, me) => `${no(i)}<span class="sl-yuz"><img src="${yuz(p)}" alt=""><i>${p.lvl || 1}</i></span><span class="sl-ad"><b>${p.arma > 0 && p.arma <= ARMA_AD.length ? `<img class="ey-mini" src="img/y/arma-${Math.floor(p.arma)}.webp" alt="${ARMA_AD[Math.floor(p.arma) - 1]}">` : ''}${p.ad || 'Kedi'}${p.kur ? '<em class="kur-n">👑 Kurucu</em>' : ''}${me ? ' <u>Sen</u>' : ''}</b><strong>${deger(p)} <small>${tab === 'kale' ? '' : birim}</small></strong><small>${altY(p)}</small></span>`;
    let h = `<div class="sekme alt-sekme mn-sek sl-sek">${[['genel', 'siralama', 'Genel'], ['kale', 'kale', 'Kale'], ['ordu', 'ordu', 'Ordu'], ['kahraman', 'kahraman', 'Kahraman'], ['duello', 'duello', 'Düello']].map(([k, r, t]) => `<button class="${tab === k ? 'secili' : ''}" data-act="sira-tab" data-arg="${k}"><img src="img/mn/${r}.webp" alt="">${t}</button>`).join('')}</div>
      <div class="sl-ust"><img src="img/mn/${tab === 'genel' ? 'siralama' : tab}.webp" alt=""><small>${acik}.</small><button data-act="sira-yenile" aria-label="Yenile">↻</button></div><div class="sl">`;
    L.forEach((p, i) => { const me = p.uid === B.me, sent = !me && giftSentToday(p.uid), eski = p.surum !== window.PK_SURUM;
      h += `<div class="sl-sat ${i < 3 ? 's' + (i + 1) : ''} ${me ? 'ben' : ''}"><button class="sl-kisi" ${me ? 'disabled' : `data-act="ziyaret" data-arg="${p.uid}" aria-label="${p.ad} krallığını ziyaret et"`}>${kisi(p, i, me)}</button>${me ? '' : `<div class="sl-tus"><button class="duel" data-act="duello-ac" data-arg="${p.uid}" aria-label="${p.ad} ile düello"><img src="img/mn/duello.webp" alt=""></button><button data-act="hediye" data-arg="${p.uid}" ${sent ? 'disabled' : ''} aria-label="${p.ad} kişisine hediye gönder">${sent ? '<em>✓</em>' : '<img src="img/i-hediye.png" alt="">'}</button></div>`}${eski ? `<i class="sl-eski">⚠ Oyunu eski (${p.surum || 'çok eski'}), sayfayı yenilesin</i>` : ''}</div>`; });
    const bi = L.findIndex((p) => p.uid === B.me), ben = L[bi], ust = L[bi - 1], fark = ust && tab !== 'kale' ? deg(ust) - deg(ben) : 0;
    h += `</div>${ben ? `<div class="sl-ben"><div class="sl-kisi">${kisi({ ...ben }, bi, true)}</div><small>${!ust ? 'Zirvedesin!' : fark > 0 ? `${ust.ad} için ${kisaS(fark)} kaldı` : `Sırada ${ust.ad}`}</small></div>` : ''}`;
    return ['Aile sıralaması', h];
  }
  // ---------------- Sonsuz Kule
  vKule() {
    const e = this.eco, now = Date.now(), T = e.tower, f = T.best + 1, foe = e.towerFoe(f), ep = TOWER.power(f), mp = e.towerMyPower();
    const ratio = mp / ep, zor = ratio >= 1.15 ? ['Kolay', 'iyi'] : ratio >= .97 ? ['Başa baş', 'orta'] : ratio >= .85 ? ['Zor', 'kotu'] : ['Çok zor', 'kotu'];
    const tries = e.towerTries(now), extra = e.towerExtraCost(now), R = this._kule;
    const bar = (v, m, cls) => `<div class="kg-bar ${cls}"><i style="width:${Math.min(100, v / m * 100)}%"></i></div>`;
    let h = `<img class="yakinda genis" src="img/sahne-kule.jpg" alt=""><p class="desc">Kat kat yüksel, her katta düşman güçlenir; 10 katta bir boss! Askerlerin ölmez, sadece deneme hakkı harcanır. Rekorun: <b>${T.best}. kat</b>.</p>`;
    if (R?.anim) h += `<div class="kule-savas"><div class="ks-taraf"><img src="img/kral-tamam.png" alt=""><b>Ordun</b><div class="kg-bar iyi anim" style="--son:${R.win ? 100 : Math.max(5, Math.round(R.mp / R.ep * 60))}%"><i></i></div></div><span class="vs">VS</span><div class="ks-taraf"><img src="${R.img}" alt=""><b>${R.ad}</b><div class="kg-bar kotu anim" style="--son:${R.win ? Math.max(0, Math.round((1 - R.mp / R.ep) * 50)) : 100}%"><i></i></div></div></div>`;
    else h += `<div class="kule-kat ${foe.boss ? 'boss' : ''}"><div class="kk-no">${f}<small>. kat</small></div><img src="${foe.img}" alt=""><div class="kk-bilgi"><b>${foe.boss ? '👑 ' : ''}${foe.ad}${foe.boss ? ' (Boss)' : ''}</b>
      <span>Düşman gücü <b>${ep}</b></span>${bar(ep, Math.max(ep, mp), 'kotu')}<span>Ordunun gücü <b>${mp}</b></span>${bar(mp, Math.max(ep, mp), 'iyi')}<span class="sans ${zor[1]}">${zor[0]}</span></div></div>
      <div class="row"><span>Bu katın ödülü</span>${this.odul(TOWER.reward(f))}</div>`;
    const next10 = Math.ceil(f / 10) * 10;
    if (next10 !== f) h += `<div class="row"><span>${next10}. kat boss ödülü</span>${this.odul(TOWER.reward(next10))}</div>`;
    h += tries ? `<button class="btn buyuk" data-act="kule-sal" ${R?.anim ? 'disabled' : ''}>⚔️ Saldır · ${tries} hak</button>`
      : extra ? `<button class="btn buyuk" data-act="kule-hak" ${e.canAfford(extra) ? '' : 'disabled'}>+1 hak · ${extra.konserve} konserve</button>` : `<button class="btn buyuk" disabled>Yarın yeni haklar gelir</button>`;
    return ['Sonsuz Kule', h + `<small>Her gün ${TOWER.tries} bedava hak. Ordunu güçlendirmek için asker eğit, rütbe atlat, kahramanlarını geliştir.</small>`];
  }
  // ---------------- Sipariş panosu
  vSiparis() {
    const e = this.eco, now = Date.now(), O = e.w.orders || [];
    if (!e.ordersOpen()) return ['Sipariş panosu', '<div class="sec"><small>Müşteriler, en az iki çeşit ürün üretince gelmeye başlar (ör. Oduncu ve Tarla).</small></div>'];
    const L = e.w.mektup && e.w.mektup.until > now ? e.w.mektup : null, lok = L && e.letterOk();
    let h = (L ? `<div class="mektup ${lok ? 'hazir' : ''}"><div class="sip-ust"><img class="musteri" src="img/z-posta.jpg" alt=""><b>📜 Kraliyet mektubu</b><span class="sure">${fmtTime((L.until - now) / 1000)}</span></div>
      <div class="sip-mal">${Object.entries(L.items).map(([k, n]) => { const have = Math.floor(e.res[k] || 0); return `<span class="cost ${have >= n ? 'var' : 'eksik'}" ${have >= n ? '' : `data-act="${e.ekAlinir(k) ? 'eksik' : 'kaynak-git'}" data-arg="${e.ekAlinir(k) ? this.ekArg(L.items) : k}" role="button"`}><img src="${RES[k].img}">${Math.min(have, n)}/${n}</span>`; }).join('')}</div>
      <div class="sip-odul"><span class="cost"><img src="img/konserve.png">${L.r.konserve}</span>${this.odul(L.bonus).replace(/class="cost"/g, 'class="cost bonus"')}</div>
      ${lok ? '<button class="btn" data-act="mektup">Saraya gönder</button>' : this.sipEksik(L.items)}</div>` : '') +
      `<img class="yakinda genis" src="img/sahne-siparis.jpg" alt=""><p class="desc">Kedi müşterilerin siparişlerini hazırla, konserve ve sürpriz ödüller kazan. Kale büyüdükçe pano genişler (${ORDERS.slots(e.w.castle)} yer).</p><div class="siparisler">`;
    O.forEach((o, i) => {
      if (o.wait) { h += `<div class="sip bos"><span class="bekle">🐾</span><small>Yeni müşteri yolda</small><b>${fmtTime(Math.max(0, (o.wait - now) / 1000))}</b></div>`; return; }
      const C = CUSTOMERS.find((c) => c.id === o.c) || CUSTOMERS[0], ok = e.canDeliver(i);
      h += `<div class="sip ${ok ? 'hazir' : ''}"><div class="sip-ust"><img class="musteri" src="${C.img}" alt=""><b>${C.ad}</b><button class="sil" data-act="sip-sil" data-arg="${i}" aria-label="Siparişi sil">✕</button></div>
        <div class="sip-mal">${Object.entries(o.items).map(([k, n]) => { const have = Math.floor(e.res[k] || 0); return `<span class="cost ${have >= n ? 'var' : 'eksik'}" ${have >= n ? '' : `data-act="${e.ekAlinir(k) ? 'eksik' : 'kaynak-git'}" data-arg="${e.ekAlinir(k) ? this.ekArg(o.items) : k}" role="button"`}><img src="${RES[k].img}">${Math.min(have, n)}/${n}</span>`; }).join('')}</div>
        <div class="sip-odul"><span class="cost"><img src="img/konserve.png">${o.r.konserve}</span><span class="cost xp">+${o.xp} XP</span>${o.bonus ? this.odul(o.bonus).replace(/class="cost"/g, 'class="cost bonus"') : ''}</div>
        ${ok ? `<button class="btn kucuk2" data-act="sip-ver" data-arg="${i}">Teslim et</button>` : this.sipEksik(o.items)}</div>`;
    });
    return ['Sipariş panosu', h + '</div><small>Eksik ürünü Pazar\'dan alabilirsin. Beğenmediğin siparişi ✕ ile sil: 2 dakika sonra yeni müşteri gelir.</small>'];
  }
  // ---------------- Şans çarkı
  vCark() {
    const e = this.eco, now = Date.now(), free = e.wheelFree(now), cost = e.wheelCost(now), k = e.carkKalan(); // 3D sahne açılamazsa düz sayfa
    return ['Şans çarkı', `<p class="desc">${free ? 'Bedava hakkın hazır.' : cost === false ? 'Bugünkü hakların bitti, yarın yine gel.' : `Bugün ${CARK_HAK - e.wheelState(now).paid} kez daha çevirebilirsin.`} Büyük ödül en geç ${k} çevirme sonra kesin.</p><div class="ck-liste">${e.carkL().map((w, i) => `<div class="${w.big ? 'buyuk' : ''}" style="--c:${CARK_RENK[i]}"><b>${w.ad}</b><span class="ok-satir">${this.odulKare(w.r)}</span></div>`).join('')}</div>
      <button class="btn buyuk" data-act="cevir" ${cost === false || (cost && !e.canAfford(cost)) ? 'disabled' : ''}>${free ? 'Bedava çevir' : cost === false ? 'Yarın yine gel' : `Çevir · ${cost.konserve} konserve`}</button>`];
  }
  vTuccar() {
    const e = this.eco, C = e.w.caravan, now = Date.now();
    if (!C || C.until <= now) return ['Gezgin Tüccar', '<div class="sec"><small>Tüccar gitti. Pazar kuruluysa arada bir yeniden gelir.</small></div>'];
    const item = (k, v) => SPEEDUP[k] ? `<span class="cost"><img src="img/i-hizlan.png">${v}× ${SPEEDUP[k].ad}</span>` : `<span class="cost"><img src="${RES[k].img}">${v}</span>`;
    let h = `<img class="yakinda genis" src="img/tuccar.jpg" alt=""><div class="sec"><b>Bugünün takasları</b><small>${fmtTime((C.until - now) / 1000)} sonra gidiyor. Her teklif bir kez.</small></div>`;
    C.offers.forEach((o, i) => {
      h += `<div class="sec"><div class="row"><span class="costs">${Object.entries(o.give).map(([k, v]) => item(k, v)).join('')}</span><b>→</b><span class="costs">${Object.entries(o.get).map(([k, v]) => item(k, v)).join('')}</span></div>
        ${o.done ? '<small class="iyi">Takas yapıldı ✓</small>' : `<button class="btn kucuk2" data-act="kervan" data-arg="${i}" ${e.canAfford(o.give) ? '' : 'disabled'}>Takas et</button>`}</div>`;
    });
    return ['Gezgin Tüccar', h];
  }

  // ---------------- işlemler
  act(a, arg) {
    const e = this.eco, g = this.g, now = Date.now();
    this.sfx.unlock();
    if (a === 'krk-bagis') { this.karakolBagis(arg); } else if (a === 'krk-gonder') { this.karakolYolla(); } else if (a === 'kur') { this.close(); g.startPlace(arg); return; } else if (a === 'topla') { const b = e.byId(+arg); e.collectAny(b); }
    else if (a === 'isci') { const [id, d] = arg.split(':').map(Number); if (d < 0 && !e.w.manuelIsci) { e.w.manuelIsci = true; g.ui.toast('Elle dağıtım açıldı', 'Boşta kalan kediler artık kendiliğinden işe gitmez. Köy durumu → "Otomatik dağıt" ile geri açarsın.'); } const b = e.byId(id); e.setWorkers(b, (b.w || 0) + d); this.sfx.play('pop'); }
    else if (a === 'hasat') e.harvest(e.byId(+arg), now);
    else if (a === 'ek') { const [id, k] = arg.split(':'); const b = e.byId(+id); if (!b.crop || e.cropReady(b, now) || confirm('Ekili ürün sökülsün mü?')) { if (b.crop && e.cropReady(b, now)) e.harvest(b, now); e.plant(b, k, now); this.sfx.play('drop'); } }
    else if (a === 'yap') { const [id, k, n] = arg.split(':'); let ok = 0; for (let i = 0; i < (+n || 1); i++) { if (!e.craft(e.byId(+id), k, now).ok) break; ok++; } if (ok) this.sfx.play('drop'); }
    else if (a === 'al' || a === 'sat') { const [k, n] = arg.split(':'); const r = e.tradeN(k, a === 'al', +n, now); if (r.ok) { this.sfx.play('coin'); g.hud(true); if (r.short) g.ui.toast('Kalanına yetmedi', `${r.n} ${RES[k].ad.toLowerCase()} işlendi`, RES[k].img); } else g.ui.toast(r.why, '', RES[k].img); } // seri al-sat: her tıkta bildirim yok (donma yapıyordu)
    else if (a === 'sip-ver') { const r = e.deliver(+arg, now); if (r.ok) { this.sfx.play('levelup'); const C = CUSTOMERS.find((c) => c.id === r.o.c); g.flyIcons('konserve', g.king.pos.clone().setY(1.5), r.o.r.konserve); g.ui.toast(`${C?.ad || 'Müşteri'} çok mutlu!`, `+${r.o.r.konserve} konserve, +${r.o.xp} XP${r.got ? ' · Sürpriz: ' + this.odulYazi(r.got) : ''}`, C?.img); g.handleEvents(); g.hud(true); g.ui.save?.(); } }
    else if (a === 'mektup') { const r = e.deliverLetter(now); if (r.ok) { this.sfx.play('win'); g.ui.toast('Saray çok memnun!', `+${r.L.r.konserve} konserve, 2 anahtar, 4 parça, 1 sa hızlandırma`, 'img/z-posta.jpg'); g.hud(true); g.ui.save?.(); } else g.ui.toast(r.why); }
    else if (a === 'sip-sil') { e.trashOrder(+arg, now); this.sfx.play('drop'); }
    else if (a === 'cevir') {
      const r = e.spin(now); if (!r.ok) { g.ui.toast(r.why); return; } const got = e.give(r.prize); this.sfx.play(r.big ? 'win' : 'levelup'); g.hud(true); g.ui.save?.(); g.ui.modal({ title: r.ad, html: `<div class="ok-satir ck-son">${this.odulKare(got)}</div>`, btn: 'Harika' });
    }
    else if (a === 'kule-sal') {
      if (this._kule?.anim) return; const r = e.towerFight(now); if (!r.ok) { g.ui.toast(r.why); return; }
      const foe = e.towerFoe(r.f); this.sfx.play('wave'); g.hud(true); g.ui.save?.();
      // v113: Sonsuz Kule savaşı artık sahneli: karşılaşma, çarpışma, sonuç
      const uf = r.f % 5 < 3 ? 'mizrakci' : 'kilicli';
      g.alanAc({ tur: 'kule', olmez: true, back: { ...e.army }, win: r.win, ap: r.mp, cp: r.ep, lvl: r.f, ad: `Kule ${r.f}. kat`, img: foe.img, dizi: foe.boss ? { boss: foe.k, L: [['mizrakci', .5], ['kilicli', .3], ['sapanci', .2]] } : { L: [[foe.k, .6], [uf === foe.k ? 'sapanci' : uf, .4]] } }, (yalniz) =>
      g.savasGoster({ yalnizSonuc: yalniz, baslik: `🏰 Sonsuz Kule · ${r.f}. kat${foe.boss ? ' · BOSS' : ''}`, biz: g.ssBiz(r.mp), onlar: { ad: foe.ad, img: foe.img, guc: r.ep }, win: r.win, ganimet: r.win ? g.ssGanimet(r.got) : [], yarali: 0, kayip: 0,
        alt: r.win ? `${r.f}. kat geçildi! ${foe.ad} kaçtı.` : `${r.f}. katta ${foe.ad} çok güçlüydü.`, not: r.win ? `Sıradaki kat ${r.f + 1}. Kulede askerlerin ölmez, sadece deneme hakkı harcanır.` : 'Kulede askerlerin ölmez. Asker eğit, terfi ettir, kahramanlarını geliştir, sonra tekrar dene.', onClose: () => this.render() }));
      this.render();
    }
    else if (a === 'demle') { const [id, p] = arg.split(':'); const r = e.brew(e.byId(+id), p, now); if (r.ok) this.sfx.play('drop'); else g.ui.toast(r.why); }
    else if (a === 'ic') { const r = e.drink(arg, now); if (r.ok) { this.sfx.play('levelup'); g.ui.toast(`${POTIONS[arg].ad} içildi!`, `${POTIONS[arg].desc} · 30 dakika`, POTIONS[arg].img); if (arg === 'kalkan') g.refreshGate?.(); g.ui.save?.(); } else g.ui.toast(r.why); }
    else if (a === 'yatir') { const r = e.deposit(+arg, now); if (r.ok) { this.sfx.play('coin'); g.hud(true); g.ui.save?.(); } else g.ui.toast(r.why); }
    else if (a === 'cek') { const r = e.withdraw(now); if (r.ok) { this.sfx.play('win'); g.ui.toast('Bankadan çekildi', `+${r.tot} konserve (${r.it} faiz)`, 'img/konserve.png'); g.hud(true); g.ui.save?.(); } else g.ui.toast(r.why); }
    else if (a === 'gemi') { const r = e.sendShip(arg, now); if (r.ok) { this.sfx.play('cart'); g.ui.toast('Gemi yola çıktı!', `${ISLANDS[arg].ad} · ${fmtTime(r.t)}`, ISLANDS[arg].img); g.hud(true); g.ui.save?.(); } else g.ui.toast(r.why); }
    else if (a === 'sira-yenile') { this._board = null; }
    else if (a === 'sira-tab') { this.siraTab = arg; }
    else if (a === 'ziyaret') { this.open('ziyaret', arg); return; }
    else if (a === 'koy-gez') { const p = this._board?.list?.find((x) => x.uid === arg); if (!p?.koy) return; const B0 = this._board; this.close(); try { new KoyGezi(g, p, () => { this._board = B0; this.open('ziyaret', arg); }); } catch (x) { window.pkHata?.(x, 'koyGezi'); g.alan?.kapat?.(); } return; }
    else if (a === 'akv-gez') { const p = this._board?.list?.find((x) => x.uid === arg); if (!p?.akv) return; const B0 = this._board; this.close(); akvGez(g, p, () => { this._board = B0; this.open('ziyaret', arg); }); return; }
    else if (a === 'duello-ac') { this.open('duello', arg); return; }
    else if (a === 'geri-sira') { const i = (this.stack || []).findIndex((x) => x.kind === 'siralama'); if (i >= 0) this.stack.length = i; this._board = null; this.open('siralama', 'duello', true); return; }
    else if (a === 'duello-git') { const p = this._board?.list?.find((x) => x.uid === arg); if (!p || this._duelBusy) return; this._duelBusy = true; duello(p).then((r) => { this._duelBusy = false; if (!r.ok) return g.ui.toast(r.why); this._duelSonuc = r; this.sfx.play(r.win ? 'win' : 'levelup'); g.hud(true); this.render(); }); return; }
    else if (a === 'hediye') { sendGift(arg).then((r) => { if (r.ok) { this.sfx.play('coin'); g.ui.toast('Hediye gönderildi! 🎁', 'Oyuna girince alacak', 'img/i-hediye.png'); } else g.ui.toast(r.why); this.render(); }); return; }
    else if (a === 'kule-hak') { const r = e.buyTowerTry(now); if (!r.ok) g.ui.toast(r.why); else { this.sfx.play('coin'); g.hud(true); } }
    else if (a === 'perk') { const r = e.buyPerk(arg); if (r.ok) { this.sfx.play('levelup'); g.ui.save?.(); } else g.ui.toast(r.why); }
    else if (['krallik-devret', 'devir-don', 'devir-kal'].includes(a)) { this.devirEylem(a); return; }
    else if (a === 'ac-menu' && arg === 'egitim') { this.close(); window.pkEgitim?.(); return; }
    else if (a === 'ac-menu') { const [k, x] = arg.split(':'); if (this.cur?.kind === 'menu') { this.mnSayac(arg); this._mnGit = 1; } this.open(k, x ?? undefined); return; }
    else if (a === 'pazara') { const p = e.done('pazar')[0]; if (p) { this.open('bina', p.id); return; } }
    else if (a === 'mq') { this.mq = +arg; const i = $('mq-in'); if (i) i.value = ''; }
    else if (a === 'yuk' || a === 'yuk-oto' || a === 'yuk-sifir') {
      if (a === 'yuk-oto') this.cartSel = null;
      else if (a === 'yuk-sifir') this.cartSel = {};
      else { const [k, d] = arg.split(':'); const cur = { ...(e.cartLoadOf(this.cartSel)?.load || {}) }; cur[k] = Math.max(0, (cur[k] || 0) + +d); this.cartSel = cur; }
    }
    else if (a === 'ar-kat') { e.araba.kat[arg] = !e.araba.kat[arg]; this.cartSel = null; this.sfx.play('pop'); g.ui.save?.(); }
    else if (a === 'ar-kal') { e.araba.kal = +arg; this.cartSel = null; this.sfx.play('pop'); g.ui.save?.(); }
    else if (a === 'gonder') { const r = e.sendCart(now, this.cartSel); if (r.ok) { this.cartSel = null; g.ui.toast('Araba yola çıktı!', `${r.value} konserve getirecek`); this.close(); const p = e.done('pazar')[0]; const q = g.slotPos(p); g.focus(q.x + 4, q.z); } }
    else if (a === 'yukselt') { const r = e.upgrade(e.byId(+arg), now); if (r.ok) { this.sfx.play('build'); g.syncKingdom(); if (this.cur?.kind === 'insa') g.ui.toast(`${B[e.byId(+arg).t].ad} yükseliyor`, 'İnşaat başladı', B[e.byId(+arg).t].img); } else g.ui.toast(r.why); }
    else if (['sel', 'sel1', 'sefer', 'or-hedef', 'or-mod', 'or-kaydet', 'or-ad', 'seri-dur', 'or-asker', 'or-izle'].includes(a)) this.seferEylem(a, arg, now);
    else if (a === 'canta-tab') { this.cantaTab = arg; this.yanUst(); }
    else if (a === 'ses-ac') { this.sfx.toggle(); if (!this.sfx.muted) this.sfx.setVol(this.sfx.vol); }
    else if (a === 'kalite') { g.setQuality(arg); }
    else if (a === 'yn') { if (this.ynAct(arg) === false) return; }
    else if (a === 'kural-kopya') { navigator.clipboard.writeText(this._kural).then(() => g.ui.toast('Kural kopyalandı', 'Şimdi Firebase Rules sayfasına yapıştır'), () => g.ui.modal({ title: 'Elle kopyala', html: `<textarea readonly style="width:100%;height:220px;font-size:12px">${this._kural.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</textarea>`, btn: 'Tamam' })); return; }
    else if (a === 'uye') { const v = this._uye?.list?.some((u) => u.uid === arg), p = this._admin?.list?.find((x) => x.uid === arg) || (v && this._uye.list.find((u) => u.uid === arg)); if (!p) return; cloudUyeYaz(arg, v ? null : String(p.ad || 'Kedi')).then((ok) => { g.ui.toast(ok ? `${p.ad} ${v ? 'sohbetten çıkarıldı' : 'sohbete eklendi'}` : 'Kaydedilemedi', ok && !v ? 'Oyunu yeniden açınca sohbet düğmesi çıkar' : ''); this._uye = null; if (this.cur?.kind === 'admin') this.render(); }); return; }
    else if (a === 'tavsiye') { const i = arg.indexOf(':'), k = arg.slice(0, i), v = arg.slice(i + 1); this.open(k, k === 'bina' ? +v : v); return; }
    else if (a === 'esya-sec') { this.esyaSec = arg; this.sfx.play('pop'); }
    else if (a === 'tahsil') { const r = e.tahsilEt(now); if (!r.ok) g.ui.toast(r.why); else { this.sfx.play('coin'); g.ui.toast(`💰 ${r.n} konserve vergi toplandı`, 'Kasa 6 saatte yeniden dolar', 'img/m3/vergid.webp'); g.hud(true); g.ui.save?.(); } }
    else if (a === 'konuk') { const r = e.konukAgirla(now); if (!r.ok) { if (r.why) g.ui.toast(r.why); } else { this.sfx.play('levelup'); g.ui.toast(`🐫 ${r.ad} memnun ayrıldı`, this.odulYazi(r.got) + (r.asker ? `, ${r.asker} asker` : ''), 'img/m3/kervansaray.webp'); g.hud(true); g.ui.save?.(); } }
    else if (a === 'uniforma') { const r = e.uniformaDik(arg, now); if (!r.ok) g.ui.toast(r.why); else { this.sfx.play('levelup'); g.ui.toast(`🧵 ${r.U.ad} dikildi`, r.U.yazi, 'img/m3/terzi.webp'); g.hud(true); g.ui.save?.(); } }
    else if (a === 'komutan') { e.w.komutan = arg; if (!e.inTeam(arg)) e.setTeam(arg); this.sfx.play('levelup'); g.ui.toast(`⚔ Komutan: ${HEROES[arg].ad}`, 'Saldırıda sahaya o çıkar', HEROES[arg].img); g.ui.save?.(); }
    else if (a === 'hata-kopya') { const t = localStorage.getItem('pk_hata') || ''; navigator.clipboard?.writeText(t).then(() => g.ui.toast('Kopyalandı', 'Mesaja yapıştırabilirsin'), () => g.ui.toast('Kopyalanamadı')); }
    else if (a === 'hata-sil') { localStorage.removeItem('pk_hata'); }
    else if (a === 'defter') { this._defter = !this._defter; }
    else if (a === 'onayla') { const [tur, x] = arg.split(':'); const ok = tur === 'hepsi' ? e.hepsiniOnayla(now) : tur === 'proje' ? e.onaylaProje(x, now) : tur === 'kale' ? e.onaylaKale() : e.onaylaBina(e.byId(+x), now); if (ok) { g.handleEvents(); g.hud(true); g.ui.save?.(); if (tur === 'kale') { this.close(); return; } } }
    else if (a === 'oto-onay') { e.w.otoOnay = !e.otoOnay; this.sfx.play('pop'); }
    else if (a === 'surum-tik') { this._tik = (this._tik || 0) + 1; if (this._tik >= 7) { this._tik = 0; // yönetici olmayana hiçbir şey göstermez
      if (this.eco.w.kurucu) { try { localStorage.setItem('pk_admin', '0'); } catch {} delete this.eco.w.kurucu; document.body.classList.remove('kurucu'); g.ui.toast('Yönetim Merkezi gizlendi', '', 'img/i-ayarlar.png'); }
      else this.ynDogrula(() => g.ui.toast('👑 Yönetim Merkezi açıldı', 'Menü › Yönetim Merkezi', 'img/i-ayarlar.png')); } return; }
    else if (a === 'terhis') { const [k, n] = arg.split(':'); const r = e.terhis(k, +n); if (!r.ok) { g.ui.toast(r.why); return; } g.sfx?.play?.('coin'); g.ui.toast(`🎖 ${r.n} ${UNITS[k].ad} terhis edildi`, `Geri gelen: ${this.odulYazi(r.r) || 'yok'}`, UNITS[k].img); g.syncSoldiers?.(); g.ui.save?.(); g.hud?.(true); }
    else if (a === 'posta') { const r = e.postaAc(now); if (!r.ok) return; g.sfx?.play?.('coin'); g.ui.modal({ title: `✉️ ${r.kim} yazmış`, img: 'img/z-posta.jpg', text: `“${r.yazi}”  Hediyen: ${this.odulYazi(r.r)}.`, btn: 'Teşekkürler!' }); g.ui.save?.(); g.hud?.(true); }
    else if (a === 'dik') { const r = e.kostumDik(arg); if (!r.ok) { g.ui.toast(r.why || 'Olmadı'); return; } g.sfx?.play?.('build'); g.ui.toast(`🧵 ${r.K.ad} dikildi!`, 'Kral dolabından giyebilirsin', 'img/i-kostum.png'); g.ui.save?.(); }
    else if (a === 'sezon-al') { const r = e.sezonAl(+arg); if (!r.ok) return; g.sfx?.play?.('coin'); g.ui.toast('🎟 Sezon ödülü', [r.got.kostum ? 'Şampiyon kostümü açıldı!' : '', r.got.sus ? 'Şampiyon anıtı: Kale süsleri\'nden koy' : '', this.odulYazi(Object.fromEntries(Object.entries(r.got).filter(([k]) => k !== 'kostum' && k !== 'sus')))].filter(Boolean).join(' · '), 'img/i-festival.png'); g.ui.save?.(); g.hud?.(true); }
    else if (a === 'hikaye') { const r = e.hikayeSavas(+arg, now); if (!r.ok) { g.ui.toast(r.why); return; } const [ad, , ikon] = HIKAYE[+arg];
      g.sfx?.play?.(r.kazandi ? 'win' : 'lose'); g.ui.save?.(); g.hud?.(true);
      g.ui.modal({ title: r.kazandi ? `${ikon} ${ad}: Zafer! ${'⭐'.repeat(r.yildiz)}` : `${ikon} ${ad}: Yenildik 😿`, img: `img/hk/${+arg + 1}.webp`,
        text: r.kazandi ? `Ordun düşmandan ${r.oran.toFixed(1).replace('.', ',')} kat güçlüydü.${r.got ? ` Ödül: ${this.odulYazi(r.got)}.` : ''}${r.yarali ? ` ${r.yarali} asker yaralandı, Şifahane'de iyileşir.` : ''}${+arg === HIKAYE.length - 1 && r.ilk ? ' 🎉 Yumak kurtarıldı, hikâye tamamlandı!' : ''}`
          : `Düşman çok güçlüydü (ordun %${Math.round(r.oran * 100)}). ${r.yarali} asker yaralandı. Asker eğit, kahramanları geliştir, 10 dakika sonra tekrar dene.`, btn: 'Tamam' });
      if (r.kazandi && r.ilk) e.gunlukYaz?.(`📖 Hikâye: "${ad}" bölümü geçildi ${'⭐'.repeat(r.yildiz)}`); }
    else if (a === 'sus-sec') { this.cur.arg = arg; }
    else if (a === 'sus-koy') { const [y, t] = arg.split(':'); const r = e.susKoy(+y, t); if (!r.ok) { g.ui.toast(r.why || 'Olmadı'); return; } g.sfx?.play?.('build'); g.susKur?.(true); g.ui.save?.(); g.hud?.(true); g.ui.toast(`${SUS[t].ikon} ${SUS[t].ad} kondu`, SUS[t].yazi); }
    else if (a === 'sus-kaldir') { e.susKaldir(+arg); g.susKur?.(true); g.ui.save?.(); }
    else if (a === 'sus-goster') { const [x, z] = susYer(+arg, e.w.castle); this.close(); g.focus(x, z); return; }
    else if (a === 'yedek') { const [src, i] = arg.split(':'), y = src === 'bulut' ? this._bulutYedek : Save.yedekler()[+i]; if (!y?.world) return;
      g.ui.modal({ title: '💾 Yedeği geri yükle?', img: 'img/cevrimdisi.jpg', text: `Krallığın ${new Date(y.t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })} tarihindeki haline dönecek (Seviye ${y.lvl}). Şu anki ilerleme silinir. Emin misin?`, btn: 'Evet, geri yükle', btn2: 'Vazgeç', onBtn: () => { Save.yedekYukle(y.world); location.reload(); } }); return; }
    else if (a === 'hesap-sil') { this.close(); g.ui.hesapSil(); return; }
    else if (a === 'hesap-cik') { g.ui.modal({ title: 'Çıkış yapılsın mı?', img: 'img/portre-mutlu.jpg', text: 'Krallığın kaydedilir. Sonra kullanıcı adın ve şifrenle yine girersin.', btn: 'Çıkış yap', btn2: 'Vazgeç', onBtn: () => g.ui.hesapCik() }); return; }
    else if (a === 'sars') { localStorage.setItem('pk_sars', arg); }
    else if (a === 'kral3') { localStorage.setItem('pk_kral', arg); this.g._kostum = null; this.g.kostumUygula(); }
    else if (a === 'bilkart') { const B = (e.w.bil ??= { g: {}, d: 0, n: 0 }); B.k = arg === 'kapa' ? 1 : 0; g.ui.save?.(); }
    else if (a === 'yazi') { localStorage.setItem('pk_yazi', arg); document.body.classList.toggle('buyuk-yazi', arg === 'buyuk'); }
    else if (a === 'sik') { localStorage.setItem('pk_sik', arg); }
    else if (a === 'beceri') { const [t, x] = arg.split('|'); g.ui.toast(t, x); return; }
    else if (a === 'etk-tab') { this.etkTab = arg; this._etkBoard = null; this.body.scrollTop = 0; }
    else if (a === 'etk-git') { const id = this.eco.event.id; this.close(); if (id === 'insaat') this.open('insa', 'yuksel'); else if (id === 'av') this.open('av', ''); else if (id === 'toplama') this.open('koy'); return; }
    else if (a === 'kaynak-git') {
      const t = uretenBina(arg), b = t && e.done(t)[0];
      if (b) { this.open('bina', b.id); const q = g.slotPos(b); g.focus?.(q.x, q.z); } else if (t) { this.open('insa', t); g.ui.toast(`${RES[arg].ad} için ${B[t].ad} kur`); }
      return;
    }
    else if (a === 'koy-tab') { this.koyTab = arg; this.body.scrollTop = 0; }
    else if (a === 'isci-dagit') { e.w.manuelIsci = false; const n = e.autoAssign(); this.sfx.play('pop'); g.ui.toast(`${n} işçi işe gönderildi`, 'Üretim hızlandı', 'img/i-isci.png'); g.hud(true); }
    else if (a === 'insa-tab') { this.insaTab = arg; this.yanUst(); } else if (a === 'insa-kilit') this.insaKilit = !this.insaKilit; else if (a === 'kale-sart') this.klSart = !this.klSart;
    else if (a === 'hamal-kirala') { const r = e.hamalKirala(now); if (r.ok) { this.sfx.play('win'); g.ui.toast('🎒 Hamal Kedi yola çıktı!', `${HAMAL.saat} saat boyunca sen yokken dolan binaları toplayacak`, 'img/i-hamal.png'); } else g.ui.toast(r.why); }
    else if (a === 'hazine-bagis') { const n = Math.floor(e.res.konserve * .25); e.res.konserve -= n; e.yaz('konserve', n, 'Hazineye bağış'); const up = e.hazineEkle(n); this.sfx.play(up ? 'win' : 'coin'); if (up) g.ui.modal({ title: `💰 Hazine ${e.hzn.lv}. seviye!`, vid: 'hazine', tek: true, text: `Krallık hazinesi büyüdü. Bütün üretim ve ordun kalıcı olarak güçlendi: toplam +%${(e.hazineBonus() * 100).toFixed(1).replace('.0', '').replace('.', ',')}.`, btn: 'Yaşasın!' }); else g.ui.toast('💰 Hazineye bağış', `${kisaS(n)} konserve${up ? ` · Hazine ${e.hzn.lv}. seviye!` : ''}`, 'img/i-hazine.png'); e.gunlukYaz('💰', `Hazineye ${kisaS(n)} konserve bağışladın`); }
    else if (a === 'ft-sec') { this._ftS = +arg; this._ftP = null; this.sfx.play('pop'); }
    else if (a === 'ft-pay') this._ftP = +arg;
    else if (a === 'ft-git') { const [i, p] = arg.split(':').map(Number), r = e.fetihGonder(i, p, now); if (r.ok) { this._ftP = null; this.sfx.play('wave'); g.ui.toast('🚩 Ordu yola çıktı!', `${BOLGE[i].ad} · ${fmtTime(r.sure)}`, 'img/i-ordu.png'); } else g.ui.toast(r.why); }
    else if (a === 'ft-bildim') e.fetih.bildi = 1;
    else if (a === 'ft-geri') { if (e.fetihGeri(now).ok) g.ui.toast('Ordu geri döndü'); }
    else if (a === 'ft-muh') { const [i, d] = arg.split(':').map(Number), r = e.muhafiz(i, d); if (r.ok) this.sfx.play('pop'); else g.ui.toast(r.why); }
    else if (a === 'ft-yuk') { const r = e.bolgeYukselt(+arg); if (r.ok) { this.sfx.play('levelup'); g.ui.toast(`${BOLGE[+arg].ad} ${r.lv}. seviye!`, 'Daha çok gelir, daha sağlam savunma', RES[BOLGE[+arg].mal].img); } else g.ui.toast(r.why); }
    else if (a === 'yol') { this.yolEylem(arg); return; }
    else if (a === 'hd-al') { const H = g._hedef, r = H && e.hedefAl(H.D, H.me); if (r) { g._hdN = 0; this.sfx.play('levelup'); g.ui.modal({ title: '🎁 Aile hedefi ödülü', img: 'img/i-sandik-altin.png', text: this.odulYazi(r), btn: 'Yaşasın!' }); } }
    else if (a === 'ekip') { const [k, d] = arg.split(':'); if (e.ekipAyar(k, +d)) { this.sfx.play('pop'); if (g.raid?.state !== 'raid') g.refreshGate?.(); g.ui.save?.(); } else g.ui.toast('En az bir ekip çalışmalı'); }
    else if (a === 'vergi') { e.w.vergi = arg; this.sfx.play('pop'); }
    else if (a === 'akv-kur') { const r = e.akvKur(now); if (r.ok) { this.sfx.play('build'); g.ui.save?.(); this.close(); g.akvEvCiz(); g.akvEvGit(); setTimeout(() => this.open('akvaryum'), 2200); return; } g.ui.toast(r.why || 'Kurulamadı'); }
    else if (['kalfa-tut', 'kalfa-ata', 'kalfa-al', 'kalfa-ekle', 'kalfa-adet', 'kalfa-sil', 'kalfa-tur', 'kalfa-ac', 'kalfa-bina'].includes(a)) { this.kalfaEylem(a, arg); if (a === 'kalfa-bina') return; }
    else if (a === 'ta-kur' || a === 'ta-topla' || a === 'ta-git' || a === 'ta-bin') { this.tatilEylem(a, arg); if (!this.cur) return; }
    else if (/^(gy|yh|run|lig)-/.test(a)) return this.gucEylem(a, arg);
    else if (a === 'tr-raf' || a === 'tr-git') { this.turistEylem(a); if (!this.cur) return; }
    else if (a === 'gar-yap' || a.startsWith('vagon')) { this.garEylem(a, arg); if (a === 'gar-yap' && this.cur?.kind !== 'gar') return; }
    else if (a === 'ocak-ac') { this.ocakEylem(a, arg); return; }
    else if (['ocak-erit', 'ocak-guc', 'ocak-sur', 'ocak-silah'].includes(a)) this.ocakEylem(a, arg);
    else if (['menu-tab', 'menu-al', 'menu-kilit', 'kv-hepsi', 'kv-tik', 'kv-oto', 'kv-hiz', 'sezon-hepsi'].includes(a)) this.menuEylem(a, arg);
    else if (a === 'kv-sec') this.kvSec = arg;
    else if (a === 'kv-yuk') { const [k, d] = arg.split(':'), Y = (this.kvYuk ??= {}), hav = Math.floor(e.res[k] || 0); Y[k] = d === 'all' ? hav : Math.max(0, Math.min(hav, (Y[k] || 0) + +d)); }
    else if (a === 'kv-esk') this.kvEsk = Math.max(0, Math.min(8, (this.kvEsk ?? 2) + +arg));
    else if (a === 'kv-gonder') { const r = e.kervanGonder(this.kvSec || 'koy', this.kvYuk || {}, this.kvEsk ?? 2, now); if (r.ok) { this.kvYuk = null; this.sfx.play('win'); g.ui.toast('🐫 Kervan yola çıktı!', `Beklenen ${kisaS(r.deg)} konserve`, 'img/i-kervan.png'); e.gunlukYaz('🐫', 'Kervan yola çıktı'); g._kfNo = e.w.kervan.id + e.w.kervan.yuk0; g.ui.save?.(); this.close(); g.kafileBasla(1, true); return; } else g.ui.toast(r.why || 'Gönderilemedi'); }
    else if (a === 'mini') { this.close(); g.ui.miniOyun?.(arg); return; }
    else if (a === 'plan') { e.w.plan = arg; this.sfx.play('pop'); g.ui.toast('🛡 Savunma planı', arg === 'oto' ? 'Otomatik: askerler düşmanın kapılarına dağılır' : `Bütün ordu ${({ n: 'kuzey', e: 'doğu', w: 'batı' })[arg]} kapıya yığılacak`, 'img/i-ordu.png'); }
    else if (a === 'itt-vur') { hitIttifak().then((r) => { if (r.ok) { this.sfx.play('win'); g.ui.toast('⚔ Saldırdın!', `${r.dmg.toLocaleString('tr-TR')} hasar`, 'img/d-kurtkral.jpg'); } else g.ui.toast(r.why); this._itt = null; this.render(); }); return; }
    else if (a === 'itt-odul') { const r = claimIttifak(this._itt?.boss, this._itt?.me); if (r.ok) { this.sfx.play('win'); g.ui.toast(`🎁 İttifak ödülü (${r.sira}.)`, this.odulYazi(r.r), 'img/i-hediye.png'); } else g.ui.toast(r.why); }
    else if (a.startsWith('apz-')) { this.apzAct(a, arg); return; }
    else if (a === 'kale-onar') { const hz = arg === 'hiz', q = hz ? e.onarHizlandir(now) : e.onarBasla(now); if (!q.ok) { if (q.why) g.ui.toast(q.why); } else { this.sfx.play('build'); g.hud(true); g.ui.save?.(); if (!hz) { this.close(); g.focus(KEEP.x, KEEP.z + 1); g.ui.toast('🔨 Onarım başladı', `İşçi kediler tadilatta · ${fmtTime(q.sn)}`, 'img/i-insa.png'); return; } } }
    else if (a === 'bina-tasi') { this.close(); g.tasiBasla(+arg); return; }
    else if (a === 'bina-goster') { const b = e.byId(+arg); if (b) { this.close(); g.pointTo(b, false); } return; }
    else if (a === 'eksik') return this.ekAc(arg);
    else if (a === 'kaynak') {
      const k = arg, R0 = RES[k]; if (!R0) return;
      const t = R0.from || Object.keys(B).find((x) => B[x].prod?.res === k || B[x].craft?.[k] || B[x].crops?.[k]), sahip = e.res[k] || 0;
      if (k === 'konserve') { g.ui.toast('🥫 Konserve: krallığın parası', 'Pazarda ürün sat, sipariş teslim et, kervan gönder. Pazara götürüyorum.', R0.img); const b = e.done('pazar')[0]; if (b) setTimeout(() => this.open('bina', b.id), 600); return; }
      if (!t || !B[t]) { g.ui.toast(R0.ad, `${R0.use || ''} · Depoda ${kisaS(sahip)}`, R0.img); return; }
      const b = e.done(t)[0] || e.list(t)[0];
      g.ui.toast(`${R0.ad} · depoda ${kisaS(sahip)}`, `${R0.use || ''} Üretildiği yer: ${B[t].ad}${b ? '' : ' (henüz yok, İnşa\'da)'} →`, R0.img);
      setTimeout(() => {
        if (b) { this.open('bina', b.id); const q = g.slotPos(b); g.focus?.(q.x + 4.6, q.z + 4.6); }
        else { this.insaKat = katOf(t); this.insaTab = 'yeni'; this.open('insa', t); }
      }, 700);
      return;
    }
    else if (a === 'yen-git') {
      const [tur, t] = arg.split(':');
      if (tur === 'bina') { const b = e.done(t)[0]; if (b) { this.open('bina', b.id); const q = g.slotPos(b); g.focus?.(q.x, q.z); } else this.open('insa', t); return; }
      if (tur === 'hava') { const M0 = e.mevsim(now); g.ui.toast(`${M0.ikon} ${M0.ad}`, `${M0.etki} Sol üstteki küçük çipe dokununca hep görürsün.`, 'img/i-gunluk.png'); return; }
      if (t === 'egitim') { this.close(); window.pkEgitim?.(); return; }
      this.open(t); return;
    }
    else if (a === 'tg-al') { const r = e.tgemiAl(+arg, now); if (r.ok) { this.sfx.play('win'); g.ui.toast('Satın alındı!', `${r.T.n > 1 ? r.T.n + ' ' : ''}${r.T.ad}`, r.T.img); } else g.ui.toast(r.why); }
    else if (a === 'bas-al') { const r = e.basarimAl(arg); if (r.ok) { this.sfx.play('win'); g.ui.toast(`🏅 ${BAS_KADEME[r.i][0]} rozet!`, Object.entries(r.got).filter(([, v]) => v).map(([k, v]) => `+${v} ${k.startsWith('p:') ? 'parça' : (ITEMS[k] || RES[k])?.ad?.toLowerCase() || k}`).join(', '), 'img/i-basarim.png'); } }
    else if (a === 'hazine-git') { const H = e.harita; this.close(); g.focus?.(H.x, H.z); g.ui.toast('❌ Hazine burada', 'Kralı X\'in üstüne götür, kendisi kazar', 'img/i-harita.png'); return; }
    else if (a === 'dl-tab') { this.dlTab = arg; this.sfx.play('pop'); this.render(); }
    else if (a === 'kilic') { const r = e.kilicSec(arg); if (r.ok) { g.kostumUygula(); this.sfx.play('win'); g.ui.save?.(); this.render(); } else if (r.why) g.ui.toast(r.why); }
    else if (a === 'kostum') { const r = e.kostumSec(arg); if (r.ok) { g.kostumUygula(); this.sfx.play('pop'); } else g.ui.toast(r.why); }
    else if (a.startsWith('ey-')) this.eyEylem(a, arg);
    else if (a.startsWith('kr-')) { if (a === 'kr-ac') return this.krEylem(a, arg); this.krEylem(a, arg); }
    else if (a === 'zn-gir') return this.znEylem(a);
    else if (a.startsWith('kz-')) this.kzEylem(a, arg);
    else if (a.startsWith('mn-')) this.mkEylem(a, arg);
    else if (a.startsWith('ad-')) this.adEylem(a, arg);
    else if (a.startsWith('tb-') || a.startsWith('pd-')) this.hfEylem(a, arg);
    else if (a === 'yil-al') g.yilAlGoster(arg === undefined || arg === '' || arg === null ? undefined : +arg);
    else if (a === 'fest-al') { const r = e.festivalAl(now); if (r.ok) { this.sfx.play('win'); g.ui.toast('🎪 Festival sandığı!', Object.entries(r.got).filter(([, v]) => v).map(([k, v]) => `+${v} ${k.startsWith('p:') ? 'parça' : (ITEMS[k] || RES[k])?.ad?.toLowerCase() || k}`).join(', '), 'img/i-festival.png'); } }
    else if (a === 'sofra') { const r = e.sofraIkram(now); if (r.ok) { this.sfx.play('win'); g.ui.toast('🍽 Kral Sofrası ikram edildi!', 'Kahramanlar 1 saat %20 güçlü', 'img/r-sofra.png'); } else g.ui.toast(r.why); }
    else if (a === 'yavru-ad') { const nm = prompt('Yavrunun adı ne olsun?', e.w.yavru?.[+arg]?.ad || ''); if (nm) e.yavruAdla(+arg, nm); }
    else if (a === 'insa-kat') { this.insaKat = arg; this.insaTab = 'yeni'; this.insaKilit = false; if (this.cur) this.cur.arg = ''; this.yanUst(); }
    else if (a === 'git-bina') { const b = e.byId(+arg); if (b) { g.pointTo(b, true); } return; }
    else if (a === 'bolgeac') { const r = e.openRegion(arg); if (r.ok) this.close(); }
    else if (a === 'gunlukal') { const t = e.claimDaily(+arg, now); if (t) { this.sfx.play('levelup'); if (t.hepsi) g.ui.toast('🎁 Günün büyük ödülü!', this.odulYazi(t.hepsi), 'img/i-buyuk-sandik.png'); if (t.damga) setTimeout(() => g.ui.toast('🏅 Gün damgası aldın', `Bu hafta ${e.damga.L.length}/${DAMGA}`, 'img/gn-damga.png'), 1800); g.ui.save?.(); for (const [k, v] of Object.entries(t.reward)) if (RES[k]) g.flyIcons(k, g.king.pos.clone().setY(1.5), v); } }
    else if (a === 'sandik') { const got = e.openChest(now); if (got) { this.sfx.play('levelup'); for (const [k, v] of Object.entries(got)) if (v) g.flyIcons(k, g.king.pos.clone().setY(1.5), v); g.ui.modal({ title: 'Haftalık sandık!', img: 'img/sandik-acik.png', text: 'Sandıktan çıkanlar: ' + Object.entries(got).filter(([, v]) => v).map(([k, v]) => `${v} ${RES[k].ad.toLowerCase()}`).join(', ') + ', 3 tane 5 dk ve 1 tane 1 saat hızlandırma kartı.', btn: 'Harika!' }); } }
    else if (a === 'pj-baslat') { const r = e.projeBaslat(arg, now); if (!r.ok) g.ui.toast(r.why); else { this.sfx.play('drop'); const y = e.projeYatir(arg, now); g.ui.toast(`${PROJELER[arg].ikon} ${PROJELER[arg].ad} projesi başladı`, 'Depodaki kaynak kumbaraya yatırıldı. Eksikleri biriktikçe yatır.', PROJELER[arg].img); g.hud(true); g.ui.save?.(); } }
    else if (a === 'pj-yatir') { const r = e.projeYatir(arg, now); if (!r.ok) g.ui.toast(r.why); else { this.sfx.play('coin'); if (r.doldu) g.ui.toast('🏗 Kumbara doldu!', `${PROJELER[arg].ad}: hepsi birlikte yükseliyor`, PROJELER[arg].img); g.hud(true); g.ui.save?.(); } }
    else if (a === 'pj-iptal') { const r = e.projeIptal(arg); if (!r.ok) g.ui.toast(r.why); else { this.sfx.play('drop'); g.ui.toast('Proje iptal edildi', 'Kumbaradaki kaynaklar depoya döndü', PROJELER[arg].img); g.hud(true); g.ui.save?.(); } }
    else if (a === 'avm-gir') { this.close(); g.avm.ac(); return; }
    else if (a === 'pz-alt') { this.pzAlt = arg; }
    else if (a === 'tk-kat') { this.tkKat = arg; this.tkSira = null; }
    else if (a === 'yk-kat') { this.ykKat = arg; }
    else if (a === 'as-sec') { this._ask = arg; this.sfx.play('pop'); }
    else if (a === 'ic-sek') { const [i, k] = arg.split(':'); (this._ic ??= {})[i] = k; this.yanUst(); this.sfx.play('pop'); }
    else if (a === 'pz-tab') { this.pzTab = arg; this.rafSec = null; }
    else if (a === 'raf-sec') { this.rafSec = this.rafSec === +arg ? null : +arg; }
    else if (a === 'raf-kat') { this.rafKat = arg; }
    else if (a === 'talep-kat') { this.talepKat = arg; }
    else if (a === 'raf-koy') { const [i, k] = arg.split(':'), c = e.carsi, r = c.raf[+i]; if (r?.k && r.k !== k && r.n > 0) e.rafBosalt(+i); const x = e.rafKoy(+i, k, 999); if (c.elBos) delete c.elBos[+i]; if (x.ok) delete c.raf[+i].oto; if (!x.ok) g.ui.toast(x.why); else { this.sfx.play('drop'); g.ui.toast(`${RES[k].ad} rafa kondu`, `${x.n} adet · müşteriler gelmeye başlar`, RES[k].img); this.rafSec = null; g.ui.save?.(); } }
    else if (a === 'raf-sip') { e.carsi.sipAyir = !e.carsi.sipAyir; this.sfx.play('drop'); }
    else if (a === 'raf-bos-oto') { e.carsi.bosOto = e.carsi.bosOto === false; if (e.carsi.bosOto) e.carsi.elBos = {}; this.sfx.play('drop'); }
    else if (a === 'raf-bosalt') { e.rafBosalt(+arg); (e.carsi.elBos ??= {})[+arg] = 1; this.sfx.play('drop'); g.ui.save?.(); }
    else if (a === 'raf-vitrin') { const x = e.vitrinYap(+arg); if (!x.ok) g.ui.toast(x.why); else this.sfx.play('levelup'); }
    else if (a === 'esnaf') { const x = e.esnafAyarla(+arg); if (!x.ok) g.ui.toast(x.why); else { this.sfx.play('pop'); g.hud(true); } }
    else if (a === 'raf-oto') { e.carsi.oto = e.carsi.oto === false; this.sfx.play('drop'); }
    else if (a === 'oto-tk') { e.w.otoTakviye = e.w.otoTakviye === false; this.sfx.play('drop'); }
    else if (a === 'egit') { const [id, k, n] = arg.split(':'); const r = e.train(e.byId(+id), k, +n, now); if (r.ok) this.sfx.play('drop'); }
    else if (a === 'dal') this.dal = arg;
    else if (a === 'uzman') { const [d, u] = arg.split(':'), sec = () => { const r = e.uzmanSec(d, u); if (r.ok) { this.sfx.play('levelup'); g.ui.toast('⭐ Uzmanlık seçildi', DALLAR[d].uz[u].yazi, 'img/m3/akademi.webp'); } else if (r.why) g.ui.toast(r.why); g.hud(true); g.ui.save?.(); this.render?.(); }; if (e.uzmanUcret(d) && e.w.uzman[d] !== u) { g.ui.modal({ title: 'Uzmanlığı değiştir?', img: 'img/m3/akademi.webp', text: `${DALLAR[d].uz[u].ad}: ${DALLAR[d].uz[u].yazi}. Ücreti ${e.uzmanUcret(d)} konserve.`, btn: 'Değiştir', btn2: 'Vazgeç', onBtn: sec }); return; } sec(); }
    else if (a === 'arastir') { const r = e.research(arg, now); if (r.ok) this.sfx.play('build'); }
    else if (a === 'hiz-bitir') { const [what, id] = arg.split(':'), r = e.hizBitir(what, id, now); if (r.ok) { this.sfx.play('levelup'); e.tick(now); g.syncKingdom(); g.ui.save?.(); } else g.ui.toast(r.why); }
    else if (a === 'hizlan') { const [k, what, id] = arg.split(':'); const r = e.speedUp(k, what, id, now); if (r.ok) { this.sfx.play('levelup'); e.tick(now); g.syncKingdom(); } }
    else if (a === 'kahraman') { const r = e.upHero(arg); if (r.ok) { this.sfx.play('levelup'); g.ui.toast(HEROES[arg].ad, `Seviye ${r.lv}!`, HEROES[arg].img, true); } }
    else if (a === 'karakter') { if (arg === '@sandik') { (this._ic ??= {}).kahraman = 'sandik'; arg = ''; } if (arg && this.cur?.kind === 'karakter' && !this.cur.arg) (this.stack ??= []).push({ kind: 'karakter', arg: '' }); this.cur = { kind: 'karakter', arg }; this.body.scrollTop = 0; }
    else if (a === 'esya') { const [cid, slot] = arg.split(':'); const r = e.upGear(cid, slot); if (r.ok) { this.sfx.play('levelup'); const t = e.tier(r.lv); if (r.lv === t.from && r.lv > 0) g.ui.toast(`${t.ad}!`, 'Aksesuar yeni renge geçti'); } }
    else if (a === 'tuzak') { const r = e.upTrap(arg); if (r.ok) this.sfx.play('build'); }
    else if (a === 'esir') { const [i, how] = arg.split(':'); const r = e.prisoner(+i, how); if (r.ok) this.sfx.play(how === 'fidye' ? 'coin' : 'levelup'); }
    else if (a === 'kervan') { const r = e.caravanTrade(+arg); if (r.ok) this.sfx.play('coin'); }
    else if (a === 'ac' && SAHNELI.has(arg)) return this.open(arg);
    else if (a === 'ac') { this.cur = { kind: arg, arg: '' }; this.body.scrollTop = 0; }
    else if (a === 'giris') { const r = e.claimLogin(now); if (r) { this.sfx.play('levelup'); g.ui.toast(`${r.i + 1}. gün ödülü!`, 'Takvime işlendi', r.i === 6 ? 'img/i-buyuk-sandik.png' : 'img/i-hediye.png', true); } }
    else if (a === 'sandik-ac') { const r = e.openGacha(now, arg === '1'); if (r.ok) { const H = HEROES[r.id]; this.sfx.play(r.rare ? 'levelup' : 'coin'); g.ui.modal({ title: r.tag, img: H.img, text: `${H.ad}: +${r.n} parça (şimdi ${e.shards(r.id)}${e.starNeed(r.id) ? ' / ' + e.starNeed(r.id) : ''}).`, btn: 'Harika!' }); } }
    else if (a === 'ziyafet-ver') { const r = e.feast(arg, now); if (r.ok) { this.sfx.play('levelup'); g.ui.toast(`${FEASTS[arg].ad} başladı! 🎉`, FEASTS[arg].desc, 'img/i-ziyafet.png'); g.handleEvents(); g.hud(true); g.ui.save?.(); } else g.ui.toast(r.why); }
    else if (a === 'sozlesme') { const r = e.deliverContract(now); if (r.ok) { this.sfx.play('win'); g.flyIcons('konserve', g.king.pos.clone().setY(1.5), r.C.pay); g.ui.toast('Toptancı memnun!', `+${r.C.pay} konserve · ${this.odulYazi(r.got)}`, 'img/i-sozlesme.png'); g.hud(true); g.ui.save?.(); } else g.ui.toast(r.why); }
    else if (a === 'aile-dovus') this.aileDovus();
    else if (a === 'aile-vur') { this.aileVur(); }
    else if (a === 'aile-yenile') { this._aile = null; this.render(); }
    else if (a === 'yardim') { this.yardimEt(arg); }
    else if (a === 'aile-odul') { this.aileOdul(); }
    else if (a === 'cv-esik') { const A = this._aile, r = esikAl(A?.boss?.boss, A?.boss?.me); if (!r.ok) return g.ui.toast(r.why); this.sfx.play('win'); g.ui.toast('🎁 Canavar sandığı açıldı!', this.odulYazi(r.r), 'img/i-sandik-altin.png'); g.hud(true); }
    else if (a === 'takim-sec') { this.takimSec = this.takimSec === arg ? null : arg || null; }
    else if (a === 'takim-koy') { const [k, id] = arg.split(':'), T = e.team; if (k === 'vali') T.vali = id; else { const i = +k.slice(3); if (T.sav[i]) T.sav[i] = id; else T.sav.push(id); } this.takimSec = null; this.sfx.play('levelup'); g.ui.toast(`${HEROES[id].ad} ${k === 'vali' ? 'vali oldu' : 'takıma katıldı'}`, 'Etkisi artık %150', HEROES[id].img); g.ui.save?.(); }
    else if (a === 'takim') { const r = e.setTeam(arg); if (r.ok) { this.sfx.play('levelup'); g.ui.toast(`${HEROES[arg].ad} ${r.vali ? 'vali oldu' : 'takıma katıldı'}`, 'Etkisi artık %150', HEROES[arg].img); g.ui.save?.(); } else g.ui.toast(r.why); }
    else if (a === 'diyar') { this.diyarSec = arg; this.sfx.play('pop'); }
    else if (a === 'nisan') { const r = e.upNisan(arg); if (r.ok) { this.sfx.play('levelup'); g.ui.toast(`${NISAN[arg].ikon} ${NISAN[arg].ad}: ${r.lv}`, `Kalıcı +%${Math.round(r.lv * NISAN[arg].per * 100)} ${NISAN[arg].yazi}`, `img/ns-${arg}.png`); } else g.ui.toast(r.why); }
    else if (a === 'damga-al') { const r = e.damgaAl(); if (r) { this.sfx.play('win'); g.ui.modal({ title: '🏅 Haftanın sandığı', img: 'img/i-buyuk-sandik.png', text: `Bu hafta ${DAMGA} günü tamamladın. Ödül: ${this.odulYazi(r)}.`, btn: 'Harika!' }); g.ui.save?.(); } }
    else if (a === 'eser-ac') return this.open('eser', arg, false), undefined;
    else if (a === 'es-tab') { this._esT = arg; this._esM = null; this.body.scrollTop = 0; this.sfx.play('pop'); }
    else if (a === 'eser-ver') { const [id, k] = arg.split(':'), r = e.eserVer(id, k, now); if (r.ok) { this.sfx.play(r.bitti ? 'win' : 'coin'); if (!r.bitti) g.ui.toast('Esere eklendi', Object.entries(r.giden).map(([q, n]) => `${kisaS(n)} ${RES[q].ad.toLowerCase()}`).join(', '), `img/m3/eser-${id}.webp`); } else g.ui.toast(r.why); }
    else if (a === 'eser-degis') { const [id, k] = arg.split(':'), r = e.eserDegis(id, k); g.ui.toast(r.ok ? `Yerine ${RES[r.y].ad.toLowerCase()} istendi` : r.why || 'Değişmedi', '', r.ok ? RES[r.y].img : undefined); }
    else if (a === 'es-mal') { this._esM = this._esM === arg ? null : arg; this.sfx.play('pop'); }
    else if (a === 'pz-mal') { // ürünün pazar satırına götürür
      const p = e.done('pazar')[0]; if (!p) return; this.pzTab = 'pazar'; this.pzAlt = 'takas'; this.tkHedef = arg; this.open('bina', p.id); setTimeout(() => { const el = this.body.querySelector(`[data-tk="${arg}"]`); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('hedef-tk'); setTimeout(() => el.classList.remove('hedef-tk'), 2600); } }, 120); return; }
    else if (a === 'eser-oto') { e.w.eserOto = e.w.eserOto === arg ? null : arg; this.sfx.play('pop'); }
    else if (a === 'ambar-ac') { e.w.ambarKapali = !e.w.ambarKapali; this.sfx.play('pop'); }
    else if (a === 'saldiri-ertele') { const r = e.saldiriErtele(now); if (r.ok) { g.raid.warned = false; g._plan = null; g.gucKart(null); this.sfx.play('win'); g.ui.toast('⏳ Saldırı ertelendi', `${r.dk} dakika kazandın`, 'img/m3/eser-fener.webp'); } else g.ui.toast(r.why); }
    else if (a === 'gosteri') { const r = e.gosteriSec(arg, now); if (r.ok) this.sfx.play('win'); else g.ui.toast(r.why); }
    else if (a === 'efsane') { const x = e.upEfs(arg); if (x.ok) { this.sfx.play('levelup'); g.ui.toast(`💜 ${HEROES[arg].ad}: Efsane ${x.lv}`, `Kalıcı +%${Math.round(EFS.per * 100 * x.lv)} güç`, HEROES[arg].img); g.ui.save?.(); } else g.ui.toast(x.why); }
    else if (a === 'secme-sandik' || a === 'parca-aktar') { const x = a === 'parca-aktar' ? e.parcaAktar(arg) : e.secmeSandik(arg); if (x.ok) { this.sfx.play('coin'); g.ui.toast(`+${x.n} ${HEROES[arg].ad} parçası`, `Şimdi ${e.shards(arg)} parça`, HEROES[arg].img); g.ui.save?.(); } else g.ui.toast(x.why); }
    else if (a === 'parca-takas') { const x = e.parcaTakas(arg); if (x.ok) { this.sfx.play('coin'); g.ui.toast(`+${PARCA_TAKAS[arg].ad}`, `${PARCA_TAKAS[arg].ver} fazla parça gitti`, PARCA_TAKAS[arg].img); g.hud(true); g.ui.save?.(); } else g.ui.toast(x.why); }
    else if (a === 'sandik-toplu') { const x = e.topluSandik(now); if (x.n) { this.sfx.play('win'); g.ui.save?.(); g.ui.modal({ title: `🗝 ${x.n} sandık açıldı`, img: 'img/sandik-acik.png', html: `<div class="tsa-izgara">${Object.entries(x.T).sort((p, q) => q[1] - p[1]).map(([id, n]) => `<span><img src="${HEROES[id].img}" alt=""><b>+${n}</b><small>${kisaAd(HEROES[id].ad)}</small></span>`).join('')}</div>`, btn: 'Harika!' }); } }
    else if (a === 'yildiz') { const r = e.upStar(arg); if (r.ok) { this.sfx.play('levelup'); g.ui.toast(HEROES[arg].ad, `${'★'.repeat(r.star)}`, HEROES[arg].img, true); } }
    else if (a === 'terfi') { const r = e.promote(arg); if (r.ok) { this.sfx.play('levelup'); g.ui.toast('Terfi!', `${RANKS[r.r - 1].ad} ${UNITS[arg].ad}`, RANKS[r.r - 1].img, true); } }
    else if (a === 'av-sec') { this.cur = { kind: 'av', arg }; }
    else if (a === 'av-git') { const [id, how] = arg.split(':'); const u = how === 'all' ? { ...e.army } : Object.fromEntries(Object.entries(e.army).map(([k, n]) => [k, Math.floor(n / 2)])); const r = e.sendHunt(id, u, now); if (r.ok) { this.sfx.play('wave'); g.ui.toast('Av ordusu yola çıktı!', `${fmtTime(r.time)} sonra saldıracak`); } else g.ui.toast(r.why); }
    else if (a === 'etk-al') { const got = e.claimEvent(+arg); if (got) { this.sfx.play('levelup'); g.ui.toast('Etkinlik ödülü!', 'Sandık açıldı', 'img/i-sandik-altin.png', true); } }
    else if (a === 'cag') { const r = e.ageUp(now); if (r.ok) { this.close(); g.focus(1.2, -1.2); } }
    g.handleEvents(); g.hud(true); this._last = null; this.render();
    g.ui.save?.();
  }
}
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(FetihSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(YonetimSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(SeferSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(MenuSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(EserSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(GarSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(OcakSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(KarakolSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(TuristSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(TatilSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(GucSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(EksikSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(KalfaSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(YilSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(EfsaneSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(KartSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(ZindanSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(KaziSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(MinikSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(AdaSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(HaftalikSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(DevirSayfa));
Object.defineProperties(Panels.prototype, Object.getOwnPropertyDescriptors(CARSI_PANEL));
