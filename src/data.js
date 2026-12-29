// Pati Kalesi — oyun verileri (denge ayarları buradan yapılır)
// Süreler saniye. Maliyetler { kaynak: adet }.

export const RES = {
  konserve: { ad: 'Konserve', img: 'img/konserve.png', use: 'Para: her şey bununla alınır' },
  odun: { ad: 'Odun', img: 'img/r-odun.png', deger: 2, use: 'İnşaat, yükseltme, asker' },
  tas: { ad: 'Taş', img: 'img/r-tas.png', deger: 3, use: 'İnşaat, kale, kalkanlı' },
  havuc: { ad: 'Havuç', img: 'img/r-havuc.png', fiyat: 2, use: 'Kılıçlı ve okçu yemeği' },
  marul: { ad: 'Marul', img: 'img/r-marul.png', fiyat: 3, use: 'Kalkanlı ve okçu yemeği' },
  balik: { ad: 'Balık', img: 'img/r-balik.png', fiyat: 3, use: 'Topçu yemeği, Revir iyileştirir' },
  sut: { ad: 'Süt', img: 'img/r-sut.png', fiyat: 2, use: 'Süthanede peynir ve yoğurt olur' },
  peynir: { ad: 'Peynir', img: 'img/r-peynir.png', fiyat: 18, use: 'Akademi araştırmaları' },
  yogurt: { ad: 'Yoğurt', img: 'img/r-yogurt.png', fiyat: 6, use: 'Sefer erzakı: ordu %20 güçlü' },
  demir: { ad: 'Demir', img: 'img/r-demir.png', deger: 10, use: 'Topçu, yüksek seviye yükseltmeler' },
  kek: { ad: 'Havuçlu Kek', img: 'img/r-kek.png', fiyat: 30, from: 'firin', use: 'Fırın\'da pişer (2 süt + 3 havuç). Siparişlerde çok değerli, pazarda iyi satar.' },
  borek: { ad: 'Balıklı Börek', img: 'img/r-borek.png', fiyat: 56, from: 'firin', use: 'Fırın\'da pişer (3 balık + 1 peynir). Siparişlerde çok değerli, pazarda iyi satar.' },
  et: { ad: 'Et', img: 'img/r-et.png', fiyat: 8, from: 'kasap', use: 'Kasap\'ta hazırlanır. Ziyafetlerin ve kahraman yemeklerinin başı.' },
  bugday: { ad: 'Buğday', img: 'img/r-bugday.png', fiyat: 3, from: 'tarla', use: 'Tarlada yetişir (kale 4. seviyede açılır). Fırında ekmek ve pasta olur.' },
  misir: { ad: 'Mısır', img: 'img/r-misir.png', fiyat: 4, from: 'tarla', use: 'Tarlada yetişir. Kedi Sofrası\'nın vazgeçilmezi, pazarda iyi gider.' },
  cilek: { ad: 'Çilek', img: 'img/r-cilek.png', fiyat: 7, from: 'tarla', use: 'Tarlada yavaş yetişir. Çilekli pastanın sırrı.' },
  ekmek: { ad: 'Köy Ekmeği', img: 'img/r-ekmek.png', fiyat: 22, from: 'firin', use: 'Fırında pişer (4 buğday). Ziyafetlerde ve siparişlerde.' },
  pasta: { ad: 'Çilekli Pasta', img: 'img/r-pasta.png', fiyat: 80, from: 'firin', use: 'Fırında pişer (3 çilek + 2 süt + 2 buğday). En değerli ürün: Büyük Şölen ister.' },
  bal: { ad: 'Bal', img: 'img/r-bal.png', fiyat: 6, from: 'arici', use: 'Arıcı\'da toplanır. Ballı lokumun ve kahraman ikramının tatlısı.' },
  uzum: { ad: 'Üzüm', img: 'img/r-uzum.png', fiyat: 5, from: 'bag', use: 'Bağ\'da yetişir. Fırında pekmez olur.' },
  pekmez: { ad: 'Üzüm Pekmezi', img: 'img/r-pekmez.png', fiyat: 48, from: 'firin', use: 'Fırında kaynar (5 üzüm). Kış aylarında askerleri güçlendirir, pazarda iyi satar.' },
  lokum: { ad: 'Ballı Lokum', img: 'img/r-lokum.png', fiyat: 90, from: 'suthane', use: 'Süthanede yapılır (2 bal + 2 süt). Çok pahalı satılır, siparişlerin gözdesi.' },
  sofra: { ad: 'Kral Sofrası', img: 'img/r-sofra.png', fiyat: 240, from: 'firin', use: 'Fırında hazırlanır (2 peynir + 2 ekmek + 2 et). Kahramanlara ikram edince 1 saat güçleri %20 artar; pazarda servet eder.' },
  yildiz: { ad: 'Yıldız Tozu', img: 'img/r-yildiz.png', deger: 120, from: 'gozlem', use: 'Gözlemevi\'nde toplanır. Yıldız Kalesi çağından sonra kale ve en üst seviye yükseltmeleri ister.' },
  kristal: { ad: 'Kristal', img: 'img/r-kristal.png', deger: 40, from: 'kmaden', use: 'Kristal Madeni\'nde çıkar. Saray çağından sonra kale yükseltmeleri ister.' },
  kilcik: { ad: 'Kılçık', img: 'img/kilcik.png', deger: 4, from: 'savas', use: 'Savaşta düşen düşmanlar bırakır, Balıkçı İskelesi balık ayıklarken çıkarır, balıklı yemekler pişerken artar. Kale büyütme (5. kaleden sonra), bina yükseltme (6. seviyeden sonra) ve kahraman güçlendirme ister.' },
  kalas: { ad: 'Kalas', img: 'img/r-kalas.png', fiyat: 12, from: 'kereste', use: 'Kereste Atölyesi\'nde odundan biçilir. Kale 6\'dan sonra kale yükseltmeleri ister.' },
  tugla: { ad: 'Tuğla', img: 'img/r-tugla.png', fiyat: 15, from: 'tugla', use: 'Tuğla Ocağı\'nda pişer. Kale 7\'den sonra kale yükseltmeleri ister.' },
  celik: { ad: 'Çelik', img: 'img/r-celik.png', fiyat: 45, from: 'demirci', use: 'Demirci\'de dövülür. Kale 9\'dan sonra kale yükseltmeleri ister.' },
  cam: { ad: 'Cam', img: 'img/r-cam.png', fiyat: 60, from: 'cam', use: 'Cam Ocağı\'nda üflenir. Kuyumcu\'da mücevher ve nişan olur.' },
  cini: { ad: 'Çini', img: 'img/r-cini.png', fiyat: 420, from: 'cini', use: 'Çini Atölyesi\'nde boyanır. Çok pahalı satılır, Taş Ocakları ve ötesindeki bölgeleri güçlendirir.' },
  mucevher: { ad: 'Mücevher', img: 'img/r-mucevher.png', fiyat: 260, from: 'kuyumcu', use: 'Kuyumcu\'da işlenir. Kraliyet Nişanları\'nı yükseltir.' },
  un: { ad: 'Un', img: 'img/r-un.png', fiyat: 16, from: 'degirmen', use: 'Değirmende buğdaydan öğütülür. Fırında simit olur.' },
  yumurta: { ad: 'Yumurta', img: 'img/r-yumurta.png', fiyat: 4, from: 'kumes', use: 'Kümeste toplanır. Simit ve kahvaltı için.' },
  cay: { ad: 'Çay', img: 'img/r-cay.png', fiyat: 5, from: 'cay', use: 'Çay Bahçesi\'nde yetişir. Ziyaretçilere ikram edilir, kahvaltıya girer.' },
  elma: { ad: 'Elma', img: 'img/r-elma.png', fiyat: 5, from: 'meyve', use: 'Meyve Bahçesi\'nde yetişir. Fırında reçel olur.' },
  recel: { ad: 'Elma Reçeli', img: 'img/r-recel.png', fiyat: 42, from: 'firin', use: 'Fırında kaynar. Kahvaltının tatlısı.' },
  balikekmek: { ad: 'Balık Ekmek', img: 'img/r-balikekmek.png', fiyat: 56, from: 'firin', use: 'Fırında hazırlanır (2 balık + 1 ekmek + 1 marul). Liman usulü; siparişlerde ve pazarda iyi gider.' },
  firinbalik: { ad: 'Fırında Balık', img: 'img/r-firinbalik.png', fiyat: 32, from: 'firin', use: 'Fırında pişer (4 balık + 1 havuç). Bol balığı değerli yemeğe çevirmenin en kolay yolu.' },
  simit: { ad: 'Simit', img: 'img/r-simit.png', fiyat: 58, from: 'firin', use: 'Fırında pişer (un ve yumurta). Kahvaltının başı.' },
};
export const GOODS = ['havuc', 'marul', 'balik', 'sut', 'peynir', 'yogurt', 'kek', 'borek', 'et', 'bugday', 'misir', 'cilek', 'ekmek', 'pasta', 'bal', 'uzum', 'pekmez', 'lokum', 'sofra', 'un', 'yumurta', 'cay', 'elma', 'recel', 'simit', 'balikekmek', 'firinbalik', 'kalas', 'tugla', 'celik', 'cam', 'mucevher', 'cini'];
// Pazar takası: AoE gibi; aldıkça fiyat artar, sattıkça düşer, zamanla normale döner
export const TRADE = ['odun', 'tas', 'demir', 'kristal', ...GOODS], YALNIZ_SAT = ['kristal']; // v180: kristal pazarda satılır ama alınmaz, madeni gerekli kalsın
export const MKT = { lot: 10, buyMul: 1.6, step: .04, min: .4, max: 3, back: .97 };
// Depo seviyesine göre her kaynaktan sığan adet (konserve sınırsız)
export const STORE_CAP = [0, 80, 200, 400, 800, 1400];
// Kralın sırtında taşıyabildiği kılçık
export const carryCap = (depoLv) => 12 + 4 * Math.max(0, depoLv - 1);

// Kale seviyeleri (Age of Empires çağları gibi): şartlar + maliyet + süre
export const CASTLE = [
  null,
  { ad: 'Karton Kale', img: 'img/kale-karton.jpg', maxKule: 3 },
  {
    ad: 'Tahta Kale', img: 'img/kale-tahta.jpg', maxKule: 5,
    req: { oduncu: 1, tarla: 1, kedievi: 2, depo: 2, kule: 3 }, cost: { konserve: 150, odun: 160 }, time: 240,
  },
  {
    ad: 'Taş Kale', img: 'img/kale-tas.jpg', maxKule: 7,
    req: { tasocagi: 1, pazar: 1, ahir: 1, suthane: 1, yardimci: 1, kedievi: 4, depo: 4, kule: 5 }, cost: { konserve: 1200, odun: 500, tas: 400 }, time: 900,
  },
];

// Binalar. lv[i] = (i+1). seviyeye çıkmanın maliyeti/süresi; castle = gereken kale seviyesi
export const B = {
  kedievi: {
    ad: 'Kedi Evi', img: 'img/m3/kedievi.webp', multi: true, castle: 1,
    desc: 'İşçi kediler burada yaşar. Her ev işçi sayını artırır.',
    pop: [3, 5, 8],
    lv: [{ cost: { konserve: 15, odun: 10 }, time: 20 }, { cost: { konserve: 40, odun: 30 }, time: 60 }, { cost: { konserve: 90, odun: 60, tas: 30 }, time: 150, castle: 2 }],
  },
  depo: {
    ad: 'Depo', img: 'img/m3/depo.webp', castle: 1, prebuilt: true,
    desc: 'Odun, taş ve ürünler burada saklanır. Yükseltince daha çok sığar, kral da sırtında daha çok kılçık taşır.',
    lv: [{ cost: {}, time: 0 }, { cost: { konserve: 40, odun: 25 }, time: 45 }, { cost: { konserve: 120, odun: 80, tas: 40 }, time: 120 },
      { cost: { konserve: 300, odun: 200, tas: 150 }, time: 300, castle: 2 }, { cost: { konserve: 600, odun: 400, tas: 300 }, time: 600, castle: 3 }],
  },
  oduncu: {
    ad: 'Oduncu Kampı', img: 'img/m3/oduncu.webp', castle: 1, worker: 'oduncu',
    desc: 'Oduncu kediler ağaç keser. Odun her şeyin temeli.',
    prod: { res: 'odun', every: [12, 9.5, 7.5] }, slots: [1, 2, 3], buf: [60, 120, 240],
    lv: [{ cost: { konserve: 10 }, time: 12 }, { cost: { konserve: 50, odun: 30 }, time: 60 }, { cost: { konserve: 150, odun: 80, tas: 40 }, time: 180, castle: 2 }],
  },
  tarla: {
    ad: 'Tarla', img: 'img/b-tarla.jpg', castle: 1, worker: 'ciftci', farm: true, extra: { 4: 1, 6: 1, 8: 1 },
    desc: 'Havuç ve marul ek; kale büyüdükçe buğday, mısır ve çilek de açılır. Kale 4, 6 ve 8. seviyelerde birer tarla hakkı daha gelir. Çiftçi kedi varsa kendisi hasat edip yeniden eker.',
    crops: { havuc: { time: 60, yield: [5, 8, 12] }, marul: { time: 100, yield: [8, 12, 18] }, bugday: { time: 120, yield: [10, 15, 22], castle: 4 }, misir: { time: 150, yield: [8, 12, 18], castle: 6 }, cilek: { time: 220, yield: [5, 8, 12], castle: 8 } },
    slots: [1, 2, 2], buf: [60, 120, 240],
    lv: [{ cost: { konserve: 20, odun: 10 }, time: 20 }, { cost: { konserve: 60, odun: 40 }, time: 70 }, { cost: { konserve: 160, odun: 90, tas: 40 }, time: 200, castle: 2 }],
  },
  balikci: {
    ad: 'Balıkçı İskelesi', img: 'img/m3/balikci.webp', castle: 1, worker: 'balikci',
    desc: 'Balıkçı kedi gölden balık tutar, ayıkladığı balığın kılçığını depoya yollar.',
    prod: { res: 'balik', every: [20, 16, 12] }, slots: [1, 1, 2], buf: [40, 80, 160],
    lv: [{ cost: { konserve: 25, odun: 15 }, time: 25 }, { cost: { konserve: 70, odun: 40 }, time: 80 }, { cost: { konserve: 180, odun: 100, tas: 50 }, time: 200, castle: 2 }],
  },
  tasocagi: {
    ad: 'Taş Ocağı', img: 'img/m3/tasocagi.webp', castle: 1, worker: 'madenci',
    desc: 'Madenci kediler taş çıkarır. Taş Kale için şart.',
    prod: { res: 'tas', every: [18, 14, 11] }, slots: [1, 2, 3], buf: [50, 100, 200],
    lv: [{ cost: { konserve: 30, odun: 20 }, time: 30 }, { cost: { konserve: 80, odun: 50 }, time: 90 }, { cost: { konserve: 200, odun: 120, tas: 60 }, time: 240, castle: 2 }],
  },
  pazar: {
    ad: 'Büyük Çarşı', img: 'img/b-carsi.jpg', castle: 1, market: true,
    desc: 'Rafa koyduğun ürünleri müşteriler alır; at arabası da fazlasını uzak pazara götürür.',
    cap: [10, 20, 35], trip: [45, 40, 32],
    lv: [{ cost: { konserve: 40, odun: 30 }, time: 40 }, { cost: { konserve: 100, odun: 60, tas: 20 }, time: 100 }, { cost: { konserve: 250, odun: 150, tas: 80 }, time: 240, castle: 3 }],
  },
  ahir: {
    ad: 'Ahır', img: 'img/m3/ahir.webp', castle: 2, worker: 'sutcu',
    desc: 'İnekler süt verir. Sütçü kedi sağar.',
    prod: { res: 'sut', every: [25, 20, 15] }, slots: [1, 1, 2], buf: [40, 80, 160],
    lv: [{ cost: { konserve: 80, odun: 50, tas: 20 }, time: 60 }, { cost: { konserve: 160, odun: 90, tas: 50 }, time: 150 }, { cost: { konserve: 320, odun: 180, tas: 120 }, time: 300, castle: 3 }],
  },
  suthane: {
    ad: 'Süthane', img: 'img/m3/suthane.webp', castle: 2, worker: 'sutcu', needs: 'ahir',
    desc: 'Sütten peynir (araştırma) ve yoğurt (sefer erzakı) yapılır. Fazlası pazarda iyi para eder.',
    craft: { peynir: { in: { sut: 2 }, time: 50 }, yogurt: { in: { sut: 1 }, time: 30 }, lokum: { in: { bal: 2, sut: 2 }, time: 150 } }, queue: [3, 5, 8], slots: [1, 2, 2], buf: [20, 40, 80],
    lv: [{ cost: { konserve: 100, odun: 40, tas: 50 }, time: 90 }, { cost: { konserve: 200, odun: 100, tas: 100 }, time: 200 }, { cost: { konserve: 400, odun: 200, tas: 200 }, time: 400, castle: 3 }],
  },
  yardimci: {
    ad: 'Yardımcı Kedi Evi', img: 'img/m3/yardimci.webp', castle: 2,
    desc: 'Yardımcı kediler yerdeki kılçıkları toplayıp tezgaha taşır.',
    helpers: [1, 2, 3],
    lv: [{ cost: { konserve: 60, odun: 40 }, time: 45 }, { cost: { konserve: 140, odun: 80, tas: 30 }, time: 120 }, { cost: { konserve: 300, odun: 160, tas: 100 }, time: 260, castle: 3 }],
  },
  kule: {
    ad: 'Yumakçı Kulesi', img: 'img/b-kule.jpg', multi: true, castle: 1, tower: true,
    desc: 'Yumakçı kedi farelere yün yumağı atar. Kale seviyesi arttıkça daha çok kule kurulur.',
    lv: [{ cost: { konserve: 10, odun: 5 }, time: 15 }],
  },
  demir: {
    ad: 'Demir Madeni', img: 'img/m3/demir.webp', castle: 3, worker: 'madenci', region: 'dag',
    desc: 'Madenci kediler dağdan demir çıkarır. Topçular ve büyük yükseltmeler demir ister.',
    prod: { res: 'demir', every: [30, 25, 21] }, slots: [1, 2, 2], buf: [30, 60, 120],
    lv: [{ cost: { konserve: 300, odun: 200, tas: 150 }, time: 180 }, { cost: { konserve: 500, odun: 300, tas: 250 }, time: 400 }, { cost: { konserve: 900, odun: 500, tas: 400 }, time: 900 }],
  },
  kasap: {
    ad: 'Kasap', img: 'img/m3/kasap.webp', castle: 4, worker: 'sutcu', needs: 'ahir',
    desc: 'Ahırdaki besi danalarından et hazırlar. Et; ziyafetlerin, kahraman yemeklerinin ve siparişlerin başıdır.',
    prod: { res: 'et', every: [40, 32, 26] }, slots: [1, 2, 2], buf: [20, 40, 80],
    lv: [{ cost: { konserve: 900, odun: 400, tas: 300 }, time: 600 }, { cost: { konserve: 1500, odun: 650, tas: 500 }, time: 1200 }, { cost: { konserve: 2400, odun: 1000, tas: 800, demir: 60 }, time: 2400 }],
  },
  arici: {
    ad: 'Arıcı', img: 'img/m3/arici.webp', castle: 4, worker: 'ciftci',
    desc: 'Kovanlardaki arılar çiçeklerden bal yapar. Bal; ballı lokum ve kahraman ikramlarında kullanılır.',
    prod: { res: 'bal', every: [30, 24, 19] }, slots: [1, 2, 2], buf: [20, 40, 80],
    lv: [{ cost: { konserve: 800, odun: 350, tas: 150 }, time: 500 }, { cost: { konserve: 1400, odun: 600, tas: 300 }, time: 1000 }, { cost: { konserve: 2200, odun: 900, tas: 500, demir: 40 }, time: 2000 }],
  },
  bag: {
    ad: 'Üzüm Bağı', img: 'img/m3/bag.webp', castle: 5, worker: 'ciftci',
    desc: 'Asma çubuklarında üzüm yetişir. Üzüm fırında pekmez olur.',
    prod: { res: 'uzum', every: [22, 18, 14] }, slots: [1, 2, 2], buf: [30, 60, 120],
    lv: [{ cost: { konserve: 1000, odun: 500, tas: 200 }, time: 600 }, { cost: { konserve: 1700, odun: 800, tas: 350 }, time: 1200 }, { cost: { konserve: 2600, odun: 1200, tas: 600, demir: 50 }, time: 2400 }],
  },
  gozlem: {
    ad: 'Gözlemevi', img: 'img/m3/gozlem.webp', castle: 25, worker: 'madenci',
    desc: 'Gece gökyüzünden düşen yıldız tozunu toplar. Yıldız Kalesi çağından sonra kale yükseltmeleri yıldız tozu ister.',
    prod: { res: 'yildiz', every: [90, 75, 62] }, slots: [1, 2, 2], buf: [10, 20, 40],
    lv: [{ cost: { konserve: 1.2e6, odun: 2e5, tas: 1.6e5, demir: 2.4e4, kristal: 1200 }, time: 4 * 3600 }, { cost: { konserve: 1.5e6, odun: 2.4e5, tas: 1.9e5, demir: 2.8e4, kristal: 1500 }, time: 6 * 3600 }, { cost: { konserve: 1.9e6, odun: 2.9e5, tas: 2.3e5, demir: 3.3e4, kristal: 1900 }, time: 8 * 3600 }],
  },
  kmaden: {
    ad: 'Kristal Madeni', img: 'img/m3/kmaden.webp', castle: 10, worker: 'madenci', region: 'kristal',
    desc: 'Mağaranın derinliklerinden parlak kristal çıkarır. Saray çağından sonra kale yükseltmeleri kristal ister.',
    prod: { res: 'kristal', every: [60, 50, 42] }, slots: [1, 2, 2], buf: [20, 40, 80],
    lv: [{ cost: { konserve: 6000, odun: 2500, tas: 2500, demir: 300 }, time: 1800 }, { cost: { konserve: 9000, odun: 3500, tas: 3500, demir: 450 }, time: 3600 }, { cost: { konserve: 14000, odun: 5000, tas: 5000, demir: 650 }, time: 7200 }],
  },
  kisla: {
    ad: 'Kışla', img: 'img/m3/kisla.webp', castle: 2, army: ['kilicli', 'kalkanli', 'kazmaci', 'mizrakli', 'akinci', 'sovalye'],
    desc: 'Kılıçlı ve kalkanlı kedi askerler burada eğitilir. Seviye arttıkça askerler güçlenir.',
    lv: [{ cost: { konserve: 120, odun: 100 }, time: 120 }, { cost: { konserve: 250, odun: 180, tas: 60 }, time: 300 }, { cost: { konserve: 500, odun: 300, tas: 200 }, time: 600 }],
  },
  okcu: {
    ad: 'Okçu Menzili', img: 'img/m3/okcu.webp', castle: 2, army: ['okcu', 'avci', 'buyucu', 'yildizok'],
    desc: 'Okçu kediler uzaktan ok atar. Farelere karşı çok iyi, zırhlı buldoklara karşı zayıf.',
    lv: [{ cost: { konserve: 150, odun: 140 }, time: 150 }, { cost: { konserve: 300, odun: 220, tas: 80 }, time: 360 }, { cost: { konserve: 600, odun: 360, tas: 220 }, time: 700 }],
  },
  topcu: {
    ad: 'Topçu Atölyesi', img: 'img/m3/topcu.webp', castle: 3, army: ['topcu'],
    desc: 'Yumak mancınıkları kalabalığı ve bossları dağıtır. Demir ister.',
    lv: [{ cost: { konserve: 400, odun: 300, tas: 200 }, time: 300 }, { cost: { konserve: 700, odun: 450, tas: 350, demir: 40 }, time: 700 }, { cost: { konserve: 1200, odun: 700, tas: 500, demir: 100 }, time: 1400 }],
  },
  firin: {
    ad: 'Fırın', img: 'img/m3/firin.webp', castle: 3, worker: 'sutcu', needs: 'suthane',
    desc: 'Havuçlu kek, balıklı börek, fırında balık ve balık ekmek pişirir: siparişlerin ve pazarın en değerli ürünleri.',
    craft: { kek: { in: { sut: 2, havuc: 3 }, time: 90 }, borek: { in: { balik: 3, peynir: 1 }, time: 140 }, ekmek: { in: { bugday: 4 }, time: 70 }, pasta: { in: { cilek: 3, sut: 2, bugday: 2 }, time: 200 }, pekmez: { in: { uzum: 5 }, time: 120 }, simit: { in: { un: 2, yumurta: 1 }, time: 60 }, recel: { in: { elma: 4 }, time: 80 }, firinbalik: { in: { balik: 4, havuc: 1 }, time: 100 }, balikekmek: { in: { balik: 2, ekmek: 1, marul: 1 }, time: 75 }, sofra: { in: { peynir: 2, ekmek: 2, et: 2 }, time: 300 } }, slots: [1, 2, 2], buf: [10, 20, 40],
    lv: [{ cost: { konserve: 600, odun: 300, tas: 250 }, time: 400 }, { cost: { konserve: 1000, odun: 500, tas: 400 }, time: 900 }, { cost: { konserve: 1700, odun: 800, tas: 650, demir: 40 }, time: 1800 }],
  },
  iksir: {
    ad: 'İksirhane', img: 'img/m3/iksir.webp', castle: 3,
    desc: 'Kedi otu iksirleri demler: bereket (üretim ×2), çeviklik (eğitim ×2) ve kalkan (kapı canı +%50). Her biri 30 dakika sürer.',
    lv: [{ cost: { konserve: 800, odun: 350, tas: 300, demir: 20 }, time: 500 }, { cost: { konserve: 1300, odun: 600, tas: 500, demir: 40 }, time: 1100 }, { cost: { konserve: 2100, odun: 900, tas: 800, demir: 70 }, time: 2000 }],
  },
  anit: {
    ad: 'Kraliyet Anıtı', img: 'img/m3/anit.webp', castle: 3,
    desc: 'Kral Tekir\'in dev heykeli. Her seviye bütün üretime ve orduya kalıcı +%3 verir. Pahalıdır: biriken konserveyi değerlendir.',
    lv: [{ cost: { konserve: 3000, tas: 600 }, time: 600 }, { cost: { konserve: 6000, tas: 1000 }, time: 1200 }, { cost: { konserve: 11000, tas: 1600, demir: 80 }, time: 2400 }],
  },
  banka: {
    ad: 'Kedi Bankası', img: 'img/m3/banka.webp', castle: 3,
    desc: 'Konserveni yatır, saat saat faiz kazansın. Seviye arttıkça faiz ve kasa büyür.',
    lv: [{ cost: { konserve: 1000, odun: 400, tas: 400 }, time: 500 }, { cost: { konserve: 1800, odun: 700, tas: 650 }, time: 1100 }, { cost: { konserve: 3000, odun: 1100, tas: 1000, demir: 50 }, time: 2200 }],
  },
  liman: {
    ad: 'Liman', img: 'img/m3/liman.webp', castle: 3, region: 'gol',
    desc: 'Gemini uzak adalara gönder: balık, egzotik mallar, kahraman parçası ve hazine getirir.',
    lv: [{ cost: { konserve: 1200, odun: 700, tas: 300 }, time: 600 }, { cost: { konserve: 2000, odun: 1100, tas: 500 }, time: 1300 }, { cost: { konserve: 3400, odun: 1700, tas: 800, demir: 60 }, time: 2600 }],
  },
  akademi: {
    ad: 'Akademi', img: 'img/m3/akademi.webp', castle: 3,
    desc: 'Araştırmalar burada yapılır: daha hızlı üretim, daha güçlü askerler, daha sağlam kale.',
    lv: [{ cost: { konserve: 400, odun: 300, tas: 300 }, time: 300 }, { cost: { konserve: 700, odun: 500, tas: 450 }, time: 800 }, { cost: { konserve: 1200, odun: 800, tas: 700, demir: 60 }, time: 1600 }],
  },
  revir: {
    ad: 'Revir', img: 'img/m3/revir.webp', castle: 2,
    desc: 'Yaralanan askerler burada iyileşir. Revir yoksa yaralılar kaybolur.',
    lv: [{ cost: { konserve: 150, odun: 120, tas: 40 }, time: 150 }, { cost: { konserve: 300, odun: 200, tas: 120 }, time: 400 }, { cost: { konserve: 600, odun: 350, tas: 250 }, time: 800 }],
  },
  salon: {
    ad: 'Kahramanlar Salonu', img: 'img/m3/salon.webp', castle: 3,
    desc: 'Kahraman kediler burada toplanır. Salon seviyesi kahramanların ne kadar yükselebileceğini belirler.',
    lv: [{ cost: { konserve: 600, odun: 400, tas: 400 }, time: 400 }, { cost: { konserve: 1000, odun: 600, tas: 600, demir: 40 }, time: 900 }, { cost: { konserve: 1800, odun: 1000, tas: 900, demir: 100 }, time: 1800 }],
  },
  kereste: {
    ad: 'Kereste Atölyesi', img: 'img/m3/kereste.webp', castle: 3, yeni: true, worker: 'oduncu',
    craft: { kalas: { in: { odun: 4 }, time: 40 } }, queue: [3, 5, 8], slots: [1, 2, 2], buf: [20, 40, 80],
    desc: 'Odunu biçip kalasa çevirir. Kalas, Taş Kale çağından sonraki kale yükseltmelerinde istenir.',
    lv: [{ cost: { konserve: 700, odun: 300, tas: 200 }, time: 400 }, { cost: { konserve: 1190, odun: 510, tas: 340 }, time: 800 }, { cost: { konserve: 1960, odun: 840, tas: 560, demir: 30 }, time: 1600 }],
  },
  demirci: {
    ad: 'Demirci', img: 'img/m3/demirci.webp', castle: 4, yeni: true, worker: 'madenci', needs: 'demir',
    craft: { celik: { in: { demir: 3, odun: 2 }, time: 90 } }, queue: [3, 5, 8], slots: [1, 2, 2], buf: [20, 40, 80],
    desc: 'Demiri ateşte döverek çelik yapar. Çelik büyük kale yükseltmelerinde ve kuşatma atölyesinde lazım.',
    lv: [{ cost: { konserve: 1100, odun: 400, tas: 400 }, time: 600 }, { cost: { konserve: 1870, odun: 680, tas: 680 }, time: 1200 }, { cost: { konserve: 3080, odun: 1120, tas: 1120, demir: 30 }, time: 2400 }],
  },
  cam: {
    ad: 'Cam Ocağı', img: 'img/m3/cam.webp', castle: 11, yeni: true, worker: 'madenci',
    craft: { cam: { in: { tas: 8, odun: 4, kristal: 1 }, time: 90 } }, queue: [3, 5, 8], slots: [1, 2, 2], buf: [20, 40, 80],
    desc: 'Taşı eritip renkli cam üfler. Cam, kuyumcunun ve nişanların malzemesidir.',
    lv: [{ cost: { konserve: 9000, odun: 3000, tas: 3500, tugla: 40 }, time: 1500 }, { cost: { konserve: 13000, odun: 4200, tas: 4900, tugla: 60 }, time: 3000 }, { cost: { konserve: 19000, odun: 6000, tas: 7000, tugla: 80 }, time: 5400 }],
  },
  cini: {
    ad: 'Çini Atölyesi', img: 'img/m3/cini.webp', castle: 28, yeni: true, worker: 'madenci',
    craft: { cini: { in: { tugla: 3, cam: 1, kristal: 1 }, time: 210 } }, queue: [4, 6, 9], slots: [1, 2, 2], buf: [15, 30, 60],
    desc: 'Tuğlayı camla sırlar, elde desen boyar. Çini krallığın en pahalı malıdır ve bölgeleri güçlendirir.',
    lv: [{ cost: { konserve: 400000, odun: 40000, tas: 45000, cam: 80 }, time: 7200 }, { cost: { konserve: 560000, odun: 54000, tas: 60000, cam: 110 }, time: 9000 }, { cost: { konserve: 780000, odun: 72000, tas: 80000, cam: 150 }, time: 10800 }],
  },
  kuyumcu: {
    ad: 'Kuyumcu', img: 'img/m3/kuyumcu.webp', castle: 15, yeni: true, worker: 'madenci',
    craft: { mucevher: { in: { cam: 2, kristal: 2, demir: 8 }, time: 240 } }, queue: [3, 5, 8], slots: [1, 2, 2], buf: [10, 20, 40],
    desc: 'Mücevher işler ve Kraliyet Nişanları takar. Her nişan krallığını kalıcı güçlendirir.',
    lv: [{ cost: { konserve: 30000, odun: 9000, tas: 9000, cam: 40 }, time: 3600 }, { cost: { konserve: 42000, odun: 12000, tas: 12000, cam: 60 }, time: 5400 }, { cost: { konserve: 60000, odun: 16000, tas: 16000, cam: 80 }, time: 7200 }],
  },
  tugla: {
    ad: 'Tuğla Ocağı', img: 'img/m3/tugla.webp', castle: 5, yeni: true, worker: 'madenci',
    craft: { tugla: { in: { tas: 3, odun: 1 }, time: 50 } }, queue: [3, 5, 8], slots: [1, 2, 2], buf: [20, 40, 80],
    desc: 'Taş ve odunla tuğla pişirir. Tuğla, kale yükseltmelerinde istenir.',
    lv: [{ cost: { konserve: 1300, odun: 500, tas: 400 }, time: 700 }, { cost: { konserve: 2210, odun: 850, tas: 680 }, time: 1400 }, { cost: { konserve: 3640, odun: 1400, tas: 1120, demir: 32 }, time: 2800 }],
  },
  degirmen: {
    ad: 'Yel Değirmeni', img: 'img/m3/degirmen.webp', castle: 4, yeni: true, worker: 'ciftci',
    craft: { un: { in: { bugday: 3 }, time: 45 } }, queue: [3, 5, 8], slots: [1, 2, 2], buf: [20, 40, 80],
    desc: 'Buğdayı una çevirir. Un fırında simit olur; simit kahvaltının başıdır.',
    lv: [{ cost: { konserve: 900, odun: 400, tas: 250 }, time: 500 }, { cost: { konserve: 1530, odun: 680, tas: 425 }, time: 1000 }, { cost: { konserve: 2520, odun: 1120, tas: 700, demir: 30 }, time: 2000 }],
  },
  kumes: {
    ad: 'Kümes', img: 'img/m3/kumes.webp', castle: 3, yeni: true, worker: 'ciftci',
    prod: { res: 'yumurta', every: [26, 21, 17] }, slots: [1, 2, 2], buf: [30, 60, 120],
    desc: 'Tavuklar yumurtlar. Yumurta simitte, kahvaltıda ve siparişlerde istenir.',
    lv: [{ cost: { konserve: 500, odun: 250, tas: 100 }, time: 300 }, { cost: { konserve: 850, odun: 425, tas: 170 }, time: 600 }, { cost: { konserve: 1400, odun: 700, tas: 280, demir: 30 }, time: 1200 }],
  },
  cay: {
    ad: 'Çay Bahçesi', img: 'img/m3/cay.webp', castle: 5, yeni: true, worker: 'ciftci',
    prod: { res: 'cay', every: [28, 23, 18] }, slots: [1, 2, 2], buf: [30, 60, 120],
    desc: 'Yamaçta çay yetişir. Çay misafirlere ikram edilir (ziyaretçiler daha çok bahşiş bırakır) ve kahvaltıya girer.',
    lv: [{ cost: { konserve: 1200, odun: 500, tas: 300 }, time: 600 }, { cost: { konserve: 2040, odun: 850, tas: 510 }, time: 1200 }, { cost: { konserve: 3360, odun: 1400, tas: 840, demir: 30 }, time: 2400 }],
  },
  meyve: {
    ad: 'Meyve Bahçesi', img: 'img/m3/meyve.webp', castle: 6, yeni: true, worker: 'ciftci',
    prod: { res: 'elma', every: [30, 24, 19] }, slots: [1, 2, 2], buf: [30, 60, 120],
    desc: 'Elma ağaçları meyve verir. Elmadan fırında reçel yapılır.',
    lv: [{ cost: { konserve: 1500, odun: 600, tas: 300 }, time: 700 }, { cost: { konserve: 2550, odun: 1020, tas: 510 }, time: 1400 }, { cost: { konserve: 4200, odun: 1680, tas: 840, demir: 38 }, time: 2800 }],
  },
  surlar: {
    ad: 'Sur Ustası', img: 'img/m3/surlar.webp', castle: 3, yeni: true,
    desc: 'Duvar ustaları kapıları ve surları sağlamlaştırır. Her seviye kapı canını %5 artırır (en çok %80).',
    lv: [{ cost: { konserve: 800, odun: 300, tas: 500 }, time: 500 }, { cost: { konserve: 1360, odun: 510, tas: 850 }, time: 1000 }, { cost: { konserve: 2240, odun: 840, tas: 1400, demir: 30 }, time: 2000 }],
  },
  talimhane: {
    ad: 'Talimhane', img: 'img/m3/talimhane.webp', castle: 4, yeni: true,
    desc: 'Askerler burada talim yapar. Her seviye asker eğitimini %2,5 hızlandırır (en çok %40).',
    lv: [{ cost: { konserve: 1000, odun: 500, tas: 300 }, time: 600 }, { cost: { konserve: 1700, odun: 850, tas: 510 }, time: 1200 }, { cost: { konserve: 2800, odun: 1400, tas: 840, demir: 30 }, time: 2400 }],
  },
  gozcu: {
    ad: 'Gözcü Kulesi', img: 'img/m3/gozcu.webp', castle: 5, yeni: true,
    desc: 'Gözcüler düşmanı uzaktan görür. Saldırı uyarısında kaç düşman geldiğini söyler; savunma planı doğruysa her seviye +%2 güç daha verir.',
    lv: [{ cost: { konserve: 1200, odun: 600, tas: 400 }, time: 600 }, { cost: { konserve: 2040, odun: 1020, tas: 680 }, time: 1200 }, { cost: { konserve: 3360, odun: 1680, tas: 1120, demir: 30 }, time: 2400 }],
  },
  kusatma: {
    ad: 'Kuşatma Atölyesi', img: 'img/m3/kusatma.webp', castle: 6, yeni: true,
    desc: 'Kulelere ağır yumak yapar: kuleler koçbaşı ve mancınığa da vurabilir. Her seviye kule hasarını %2 artırır.',
    lv: [{ cost: { konserve: 1800, odun: 800, tas: 600 }, time: 800 }, { cost: { konserve: 3060, odun: 1360, tas: 1020 }, time: 1600 }, { cost: { konserve: 5040, odun: 2240, tas: 1680, demir: 45 }, time: 3200 }],
  },
  vergid: {
    ad: 'Vergi Dairesi', img: 'img/m3/vergid.webp', castle: 3, yeni: true,
    desc: 'Maliyeci kedi vergiyi düzenler. Her seviye satış gelirini %2 artırır (en çok %30) ve yüksek vergide kedilerin huysuzluğunu azaltır.',
    lv: [{ cost: { konserve: 900, odun: 300, tas: 400 }, time: 500 }, { cost: { konserve: 1530, odun: 510, tas: 680 }, time: 1000 }, { cost: { konserve: 2520, odun: 840, tas: 1120, demir: 30 }, time: 2000 }],
  },
  hamam: {
    ad: 'Hamam', img: 'img/m3/hamam.webp', castle: 4, yeni: true,
    desc: 'Kediler burada keyif yapar. Moral verir, yaralı askerler daha hızlı iyileşir.',
    lv: [{ cost: { konserve: 1000, odun: 400, tas: 500 }, time: 600 }, { cost: { konserve: 1700, odun: 680, tas: 850 }, time: 1200 }, { cost: { konserve: 2800, odun: 1120, tas: 1400, demir: 30 }, time: 2400 }],
  },
  kervansaray: {
    ad: 'Kervansaray', img: 'img/m3/kervansaray.webp', castle: 5, yeni: true,
    desc: 'Kervanlarının hanı. Kraliyet Ambarı kurulana kadar depoya sığmayan mal da burada bekler. Her seviye kervan kazancını %4 artırır (en çok %50), haydut riskini azaltır.',
    lv: [{ cost: { konserve: 1400, odun: 600, tas: 500 }, time: 700 }, { cost: { konserve: 2380, odun: 1020, tas: 850 }, time: 1400 }, { cost: { konserve: 3920, odun: 1680, tas: 1400, demir: 35 }, time: 2800 }],
  },
  terzi: {
    ad: 'Terzi', img: 'img/m3/terzi.webp', castle: 6, yeni: true,
    desc: 'Kral kostümleri burada dikilir: kilitli kostümleri şartı beklemeden diktirebilirsin.',
    lv: [{ cost: { konserve: 1500, odun: 500, tas: 300 }, time: 700 }, { cost: { konserve: 2550, odun: 850, tas: 510 }, time: 1400 }, { cost: { konserve: 4200, odun: 1400, tas: 840, demir: 38 }, time: 2800 }],
  },
  postane: {
    ad: 'Postane', img: 'img/m3/postane.webp', castle: 2, yeni: true,
    desc: 'Her gün krallığa mektup gelir: içinden konserve ve hediyeler çıkar. Seviye arttıkça hediye büyür.',
    lv: [{ cost: { konserve: 300, odun: 200, tas: 100 }, time: 200 }, { cost: { konserve: 510, odun: 340, tas: 170 }, time: 400 }, { cost: { konserve: 840, odun: 560, tas: 280, demir: 30 }, time: 800 }],
  },
  zindan: {
    ad: 'Zindan', img: 'img/m3/zindan.webp', castle: 3,
    desc: 'Yenilen patronlar buraya kapatılır. Fidye al ya da onları kendi tarafına kazan.',
    lv: [{ cost: { konserve: 500, odun: 300, tas: 500 }, time: 400 }, { cost: { konserve: 900, odun: 500, tas: 800, demir: 30 }, time: 900 }, { cost: { konserve: 1500, odun: 800, tas: 1200, demir: 80 }, time: 1800 }],
  },
};
// Kule maliyeti sayıyla artar
export function towerCost(n) { return { konserve: 10 + 8 * n, odun: 5 + 5 * n }; }

// Bina yerleri: [x, z, gereken kale seviyesi]
// v99 düzen: askerî kamp batı kapısında, köy kuzeyde, mutfak ve çiftlik güneyde, maden doğuda
export const SLOTS = {
  depo: [[4.8, 4.4, 1]],
  // v93: yeni binalar işçi istediği için kale içinde 5 kedi evi yeri daha
  kedievi: [[7.5, 1.4, 1], [-7.2, -5.6, 1], [6.5, -4.4, 1], [-4.2, -9.3, 2], [7.0, -9.8, 2], [-7.0, -12.0, 3]], // v175: 6 ev
  kule: [[5.2, -7.2, 1], [-0.7, -7.2, 1], [7.7, 4.8, 1], [-7.9, -2.2, 2], [10.3, -8.0, 2], [-11.9, -11.5, 3], [5.6, -12.0, 3]],
  // güney: güvenli üretim alanı (fareler buradan gelmez). Birden çok yer = oyuncu seçer
  balikci: [[-.6, 18.2, 1], [8.6, 16.8, 1], [-6, 45.5, 2, 'gol']],
  tarla: [[-6.2, 30.2, 1], [-11.75, 30.2, 1], [-17.3, 30.2, 1], [-6.2, 35.4, 2, 'gol'], [-17.3, 35.4, 4], [-9, 40.6, 6], [-14.5, 40.6, 8]],
  oduncu: [[-27.2, 27.6, 1], [-31.6, 33, 1], [-28.6, 19.6, 1], [-39.4, 24.4, 1, 'orman']],
  pazar: [[5, 29.6, 1], [12.5, 32.8, 1]],
  tasocagi: [[18.2, 14, 1], [23.4, 20.6, 1], [31.8, 40.6, 2, 'dag']],
  ahir: [[-23.4, 33.6, 2], [-21.6, 41.6, 2], [-28, 39.4, 2]],
  suthane: [[-1.2, 31.6, 2]],     // üretim alanının ortası, yol kenarı (eskiden evlerin arasında kayboluyordu)
  yardimci: [[-9.3, -8.6, 2]],
  kisla: [[-19.4, -11.6, 2]],
  okcu: [[-25.6, -10.4, 2]],
  revir: [[-19.2, -16.9, 2]],
  topcu: [[-31.8, -13.4, 3]],
  akademi: [[-18.5, 12.6, 3]],  // v170: surdan uzakta, batı çayırında
  demir: [[38.8, 38, 3, 'dag']],
  salon: [[-25.6, -17.8, 3]],
  zindan: [[-12.5, -21.5, 3]],
  arici: [[22.6, 39, 4]],
  bag: [[26, 44, 5]],
  firin: [[.9, 36.8, 3]],
  banka: [[9.3, -33.2, 3]],
  anit: [[33, 19.6, 3]],
  iksir: [[20.6, -23.2, 3]],
  liman: [[-14.5, 59.8, 3, 'gol']],
  kmaden: [[53, 37.6, 10, 'kristal']],
  kasap: [[6.3, 36.2, 4]],
  gozlem: [[8, 67.6, 25]],
  // v90 yeni binalar
  kereste: [[-33, 25.6, 3, 'orman']], demirci: [[36.6, 25.4, 4]], tugla: [[27.4, 16, 5]], cam: [[32, 12.6, 11]], kuyumcu: [[38, 14.8, 15]], cini: [[40.2, 20.6, 28]],
  degirmen: [[-11.75, 35.4, 4]], kumes: [[-21.6, 27.4, 3]], cay: [[27.6, 34.2, 5]], meyve: [[18.4, 34.2, 6]],
  surlar: [[-20.6, -23.2, 3]], talimhane: [[-26.4, -25.6, 4]], gozcu: [[-6.5, -21.5, 5]], kusatma: [[-32.4, -20.8, 6]],
  vergid: [[14, -21.6, 3]], hamam: [[14.6, -36.2, 4]], kervansaray: [[14.3, -28.4, 5]], terzi: [[20.8, -33.8, 6]], postane: [[22.8, -28.4, 2]],
};
// kale içi merkezdeki ana yapı (dokununca Kale paneli)
// Büyük Kale'de (kale 4+) kuleler kapılara ve duvarlara yaklaşır; çakışan kedi evleri kayar
export const SLOT_BUYUK = {
  // v112: Büyük Kale düzeni: kale tam ortada, dört kapıya giden yollar boş; evler dört köşede düzgün sıralı,
  // kuleler duvar diplerinde kapıların iki yanında. İki ev yeri ileriki seviyeler için boş kalır.
  kule: [[-0.2, -16.4], [4.2, -16.4], [16.5, -7.4], [16.5, -2.6], [-13, -7.4], [-13, -2.6], [16.5, 5.9]],
  kedievi: [[-5.6, -1.9], [-8.7, -1.6], [-11.7, -.7], [-5.8, 1.3], [-8.8, 1.5], [-11.8, 2.3]], // v175: güneybatıda küçük mahalle
  depo: [[10, 1.7]],  // v143: üç ambarlı büyük depo güney duvarı boyunca; yanındaki ev batı bahçeye alındı
  yardimci: [[-9.7, 5.2]],
};
// v146: Oyun Evi'nin ayrılmış boş parseli (güney kapısının önü; hiçbir binanın yeri değil)
export const OYUN_YERI = [-13.7, 52];
export const AKV_YERLER = [[16.3, 50], [22, 46], [-22, 48]]; // v173: Akvaryum; ilki boş değilse (oyuncu oraya bina taşımışsa) sıradaki
// v174: beş eser tek binada (Kraliyet Ambarı). Eskiden doğudaki boşlukta ayrı arsalardı
export const ESER_BOY = { ambar: 2.9 }; // yazılı olmayan 1.8
export const ESER_YERI = { ambar: [11.2, 41.4] };
export const HARITA = { x: 74, z0: -88, z1: 62 }; // v175: gezilebilen alanın sınırı (en ve boy 1,5 kat)
// v175: çevresindekilere taş yolla bağlanan merkez binalar
// v175: sur içindeki alanlar: [orta x, orta z, yarı en, yarı boy]
export const MEYDAN = { bahce: [-7, -11.4, 6, 5.1], toren: [10.45, -11.4, 5.85, 5.1], cesme: [-2.5, -.5] };
// Tren Garı: binanın yeri, rayın noktaları (doğudan girer, kuzeyden çıkar), at arabası yolu
export const GAR_YER = [27.2, -48], RAY = [[82, -25], [64, -23], [52, -24], [42, -28], [35.6, -35], [33.2, -43], [32.9, -51], [33.5, -60], [36, -70], [37.5, -82], [37, -106]];
export const GAR_YOL = [[14.3, -28.4], [18.4, -29.6], [21.8, -31.2], [25, -35.6], [27.2, -41.4]]; // Kervansaray'dan gara
export const MERA = { x: -31.6, z: 46.2, rx: 5.6, rz: 4.1, kapi: [-26.7, 43.9] }; // otlak
export const MERKEZ = { tugla: 'anit', cam: 'anit', kuyumcu: 'anit', cini: 'anit', demirci: 'anit', tarla: 'degirmen', meyve: 'arici', cay: 'arici', bag: 'arici', hamam: 'kervansaray', terzi: 'kervansaray', postane: 'kervansaray', iksir: 'kervansaray', vergid: 'kervansaray', banka: 'kervansaray', suthane: 'pazar', firin: 'pazar', kasap: 'pazar', oduncu: 'kereste', kisla: 'salon', okcu: 'salon', revir: 'salon', topcu: 'salon', surlar: 'salon', talimhane: 'salon', kusatma: 'salon' };
export const KEEP_BUYUK = { x: 1.8, z: -5.4 };
export function slotXZ(t, i, castle) { const o = castle >= 4 && SLOT_BUYUK[t]?.[i]; const s = SLOTS[t][i]; return o || [s[0], s[1]]; }
export const KEEP = { x: 1.2, z: -1.2 }; // kalenin merkezindeki ana yapı (Büyük Kale'de KEEP_BUYUK'a taşınır)
export function keepAyarla(castle) { const k = castle >= 4 ? KEEP_BUYUK : { x: 1.2, z: -1.2 }; KEEP.x = k.x; KEEP.z = k.z; return KEEP; }

// Düşmanlar (yeni türler buraya eklenir; ileride online savaşta da kullanılacak)
export const ENEMY = {
  mizrakci: { ad: 'Mızrakçı Fare', img: 'img/d-mizrakci.jpg', hp: 30, speed: 1.6, dmg: 4, cd: 1.2, drop: 1, kb: 1, from: 0 },
  kilicli: { ad: 'Kılıçlı Fare', img: 'img/d-kilicli.jpg', hp: 22, speed: 2.5, dmg: 3, cd: .8, drop: 1, kb: 1.15, from: 2 },
  kaptan: { ad: 'Fare Kaptan', hp: 400, speed: 1.0, dmg: 20, cd: 1.4, drop: 8, kb: .2, boss: true, r: .5, scale: 1.55, img: 'img/d-kaptan.jpg', desc: 'Farelerin komutanı. Dev çatalıyla kapıya çok sert vurur.' },
  kopek: { ad: 'Sokak Köpeği', hp: 45, speed: 3.1, dmg: 5, cd: .8, drop: 2, kb: .9, from: 4, every: 5, r: .34, img: 'img/d-kopek.jpg', dog: true,
    desc: 'Çok hızlı koşar, kapıya herkesten önce varır. Kuleler onu zor tutturur.' },
  buldok: { ad: 'Buldok Asker', hp: 150, speed: 1.25, dmg: 12, cd: 1.3, drop: 4, kb: .35, from: 7, every: 7, r: .45, scale: 1.25, armor: .5, img: 'img/d-buldok.jpg', dog: true,
    desc: 'Zırhlı ve güçlü. Yumaklar ona yarım hasar verir, kılıcınla vur!' },
  kralbuldok: { ad: 'Kral Buldok', hp: 2600, speed: .9, dmg: 30, cd: 1.5, drop: 16, kb: .1, boss: true, r: .62, scale: 1.9, armor: .6, img: 'img/d-kralbuldok.jpg', dog: true,
    desc: 'Köpeklerin kralı! Her 10. saldırıda gelir. Kapıyı tek başına kırabilir.' },
  kuzgun: { ad: 'Kuzgun Akıncı', hp: 26, speed: 3.2, dmg: 3, cd: 1, drop: 1, kb: 1.2, from: 8, every: 6, r: .32, fly: true, img: 'img/d-kuzgun.jpg',
    desc: 'Duvarın üstünden uçar, doğrudan depoya dalar! Havadayken sadece kuleler ve okçular vurabilir. Depoya inince sen de vurabilirsin.' },
  kostebek: { ad: 'Kazıcı Köstebek', hp: 80, speed: 1.5, dmg: 6, cd: 1.1, drop: 2, kb: .7, from: 12, every: 8, r: .38, dig: true, img: 'img/d-kostebek.jpg',
    desc: 'Toprağın altından kazarak gelir, kapıya uğramaz. Yer altındayken sadece kral ve Kazmacı Kedi vurabilir; duvarı geçince yüzeye çıkar, o zaman herkes vurur. Ganimetle kaçmasına izin verme!' },
  kurtkral: { ad: 'Kurt Kral', hp: 4500, speed: 1.0, dmg: 45, cd: 1.4, drop: 24, kb: .08, boss: true, r: .75, scale: 2.2, armor: .6, img: 'img/d-kurtkral.jpg', dog: true,
    desc: 'Köpeklerin ve kurtların efendisi! Her 25. saldırıda gelir. Topçular ve kahramanlar olmadan durdurmak çok zor.' },
  rakun: { ad: 'Rakun Hırsız', hp: 70, speed: 2.2, dmg: 4, cd: 1, drop: 3, kb: .8, from: 15, every: 9, r: .38, dig: true, model: true, img: 'img/d-rakun.jpg',
    desc: 'Maskeli hırsız! Çitin altından süzülür: yer altındayken sadece kral ve Kazmacı Kedi vurabilir. Duvarın içine girince herkes vurur.' },
  tilki: { ad: 'Kurnaz Tilki', hp: 60, speed: 3.4, dmg: 6, cd: .8, drop: 3, kb: .9, from: 18, every: 7, r: .36, dodge: .4, model: true, img: 'img/d-tilki.jpg',
    desc: 'Çok çevik: kulelerin ve okların her 10 atışından 4\'ünü savuşturur. Kılıçla vurmak daha kolay.' },
  kartal: { ad: 'Dağ Kartalı', hp: 110, speed: 2.8, dmg: 9, cd: 1.1, drop: 4, kb: .6, from: 22, every: 8, r: .5, fly: true, scale: 1.5, img: 'img/d-kartal.jpg',
    desc: 'Kuzgunların büyük ağabeyi: duvarların üstünden süzülüp depoya iner. Havadayken sadece kuleler ve okçular vurabilir.' },
  sapanci: { ad: 'Sapancı Fare', hp: 28, speed: 1.7, dmg: 5, cd: 1.7, drop: 1, kb: 1, from: 10, every: 6, reach: 4.2, img: 'img/d-sapanci.jpg',
    desc: 'Uzaktan taş atar: kapıya yaklaşmadan durup sapanla vurur. Kılıçlılar ve kral koşup yakalamalı.' },
  koc: { ad: 'Koçbaşı', hp: 300, speed: .7, dmg: 45, cd: 2.6, drop: 10, kb: .05, from: 40, every: 14, siege: true, r: .7, img: 'img/d-koc.jpg',
    desc: 'Kuşatma makinesi: kapıyı çok sert döver. Kuleler işlemez, yalnız askerler ve kral durdurur!' },
  mancinik: { ad: 'Mancınık', hp: 170, speed: .8, dmg: 26, cd: 3.4, drop: 9, kb: .05, from: 50, every: 18, reach: 7, siege: true, r: .7, img: 'img/d-mancinik.jpg',
    desc: 'Uzaktan kapıya taş fırlatır. Kuleler yetişemez: kılıçlılar koşup yıkmalı.' },
  davulcu: { ad: 'Davulcu Fare', hp: 55, speed: 1.5, dmg: 2, cd: 1.4, drop: 2, kb: .9, from: 14, every: 11, aura: .35, img: 'img/d-davulcu.jpg',
    desc: 'Davulunu çaldıkça yanındaki düşmanlar %35 hızlanır. Önce onu düşür, çete dağılsın!' },
  kirpi: { ad: 'Kirpi Kalkancı', hp: 120, speed: 1.3, dmg: 7, cd: 1.2, drop: 3, kb: .5, from: 20, every: 10, r: .42, model: true, rArmor: .3, thorns: 3, img: 'img/d-kirpi.jpg',
    desc: 'Oklar ve kule yumakları dikenlerine takılır (sadece %30 hasar). Kılıçla ve kralla vur ama dikenleri biraz acıtır.' },
  ayi: { ad: 'Boz Ayı Reis', hp: 1400, speed: 1.1, dmg: 28, cd: 1.5, drop: 12, kb: .15, r: .62, scale: 1.9, armor: .7, model: true, from: 26, img: 'img/d-ayi.jpg',
    desc: 'Çetelerin reisi! Zırhlı ve çok dayanıklı, arkasından bütün bir çete getirir. Topçular ve kahramanlar şart.' },
  yarasa: { ad: 'Vampir Yarasa', hp: 40, speed: 3.6, dmg: 4, cd: .8, drop: 2, kb: 1, from: 28, every: 7, r: .34, fly: true, img: 'img/d-yarasa.jpg',
    desc: 'Gece sürüyle gelir, duvarları aşıp depoya dalar. Çok hızlı: okçular, avcılar ve kuleler vurabilir.' },
  kaplumbaga: { ad: 'Zırhlı Kaplumbağa', hp: 380, speed: .9, dmg: 14, cd: 1.5, drop: 6, kb: .2, from: 32, every: 12, r: .5, scale: 1.4, armor: .3, model: true, img: 'img/d-kaplumbaga.jpg',
    desc: 'Kabuğu okları ve yumakları sektirir. Mızraklılar ve topçular olmadan kapıya kadar gelir.' },
  ejder: { ad: 'Kertenkele Ejder', hp: 9000, speed: .85, dmg: 70, cd: 1.6, drop: 40, kb: .05, boss: true, r: .9, scale: 2.5, armor: .6, model: true, img: 'img/d-ejder.jpg',
    desc: 'Dağların ötesinden gelen dev kertenkele! Her 40. saldırıda ve Sonsuz Kule\'nin tepesinde bekler. Bütün ordun ve kahramanların gerekir.' },
  mamut: { ad: 'Buz Mamutu', hp: 7000, speed: .8, dmg: 60, cd: 1.7, drop: 32, kb: .04, boss: true, r: .9, scale: 2.6, armor: .55, model: true, img: 'img/d-mamut.jpg',
    desc: 'Buzulların devi! 30. kaleden sonra her 25 saldırıda bir gelir. Dişleriyle kapıyı döver; Şövalye ve Mızraklı kediler onu durdurur.' },
  firtina: { ad: 'Fırtına Ejderi', hp: 13000, speed: .95, dmg: 85, cd: 1.5, drop: 55, kb: .04, boss: true, r: .95, scale: 2.8, armor: .55, model: true, img: 'img/d-firtina.jpg',
    desc: 'Şimşek saçan mavi ejder! 36. kaleden sonra her 40 saldırıda bir gelir. Yıldız Okçusu onun en büyük korkusudur.' },
};

// Saldırı (baskın) ayarları: ara ara gelir, krallık büyüdükçe büyür
export const RAID = {
  first: 75,                                   // ilk saldırıya kalan süre (sn)
  interval: [0, 200, 320, 480, 600],           // kale seviyesine göre bekleme (v96: daha da seyrek, büyük kalede 10 dk)
  warn: 20,                                    // uyarı süresi
  size: (n, castle) => Math.min(Math.min(45, 30 + Math.max(0, castle - 3) * 2), 4 + n + castle * 2),
  sides: (n, castle) => (n < 2 ? ['n'] : (n < 5 && castle < 2 ? ['n', 'e'] : ['n', 'e', 'w'])),
  boss: (n) => n > 0 && n % 5 === 4,
  kingBoss: (n, castle) => n % 10 === 9 && castle >= 2,
  dragonBoss: (n, castle) => n % 40 === 39 && castle >= 7,
  wolfBoss: (n, castle) => n % 25 === 24 && castle >= 5,
  // o saldırının büyük patronu (yoksa null)
  patron: (n, c) => RAID.dragonBoss(n, c) ? 'ejder' : c >= 36 && n % 40 === 19 ? 'firtina' : c >= 30 && n % 25 === 12 ? 'mamut' : RAID.wolfBoss(n, c) ? 'kurtkral' : RAID.kingBoss(n, c) ? 'kralbuldok' : null,
  reward: (n, castle = 1) => Math.round((10 + 12 * castle) * (1 + Math.min(n, 30) * .03) * (castle <= 10 ? 1 : 1 + (castle - 10) * .2)),
  steal: 6,                                    // kapı kırılınca her farenin depodan çaldığı adet
  // çeteler: kale büyüdükçe beklenmedik gruplar; zorluk arttıkça kalabalıklaşır
  gangs: {
    kazici: { ad: 'Kazıcılar Çetesi', castle: 4, list: { kostebek: 4, rakun: 2 }, tip: 'kalkanli' },
    hirsiz: { ad: 'Hırsız Çetesi', castle: 5, list: { rakun: 3, tilki: 3, davulcu: 1 }, tip: 'kilicli' },
    hava: { ad: 'Hava Akını', castle: 6, list: { kuzgun: 6, kartal: 2 }, tip: 'okcu' },
    zirh: { ad: 'Zırhlı Kol', castle: 7, list: { buldok: 3, kirpi: 3, sapanci: 4, davulcu: 1 }, tip: 'kilicli' },
    gece: { ad: 'Gece Akını', castle: 7, list: { yarasa: 6, kuzgun: 3 }, tip: 'avci' },
    kabuk: { ad: 'Kabuk Ordusu', castle: 8, list: { kaplumbaga: 3, kirpi: 2, davulcu: 1 }, tip: 'mizrakli' },
    kusatma: { ad: 'Kuşatma Ordusu', castle: 5, list: { koc: 2, mancinik: 2, kopek: 4, davulcu: 1 }, tip: 'kilicli' },
    reis: { ad: 'Ayı Reis Çetesi', castle: 9, list: { ayi: 1, kopek: 6, sapanci: 3, davulcu: 2 }, tip: 'topcu' },
  },
  // hangi düşmana hangi asker iyi gelir (uyarıda gösterilir)
  counter: { koc: 'kilicli', mancinik: 'kilicli', yarasa: 'avci', kaplumbaga: 'mizrakli', kartal: 'avci', kuzgun: 'okcu', davulcu: 'okcu', mizrakci: 'okcu', kirpi: 'kilicli', tilki: 'kilicli', sapanci: 'kilicli', kopek: 'kilicli', buldok: 'kalkanli', rakun: 'kazmaci', kostebek: 'kazmaci', ayi: 'mizrakli', kaptan: 'topcu', kralbuldok: 'topcu', kurtkral: 'topcu', ejder: 'topcu', mamut: 'sovalye', firtina: 'yildizok' },
  // akıllı zorluk: kolay kazanırsan artar, kapı kırılırsa azalır
  zor: { min: .7, max: 6, up: 1.1, upBig: 1.15, down: .86 },
};
export const xpNeed = (lvl) => 50 + lvl * 40;

// Her binanın kısa "ne işe yarar" açıklaması (İnşa kartlarında)
export const WHAT = {
  kmaden: 'Kristal çıkarır.',
  firin: 'Kek, börek, ekmek ve pasta pişirir.',
  kasap: 'Et hazırlar: ziyafetlerin başı.',
  arici: 'Bal toplar: lokum ve ikram.',
  bag: 'Üzüm yetiştirir: pekmez olur.',
  gozlem: 'Yıldız tozu toplar.',
  iksir: 'Güçlendirme iksirleri demler.',
  anit: 'Kalıcı bonus veren dev heykel.',
  banka: 'Konserveye faiz işletir.',
  liman: 'Adalara gemi seferi.',
  kereste: 'Odundan kalas biçer.', demirci: 'Demirden çelik döver.', tugla: 'Taş ve odundan tuğla pişirir.', cam: 'Taş ve kristalden cam üfler.', kuyumcu: 'Mücevher işler, nişan takar.', cini: 'Çini boyar: en pahalı mal.', degirmen: 'Buğdayı una çevirir.',
  kumes: 'Yumurta verir.', cay: 'Çay yetiştirir.', meyve: 'Elma yetiştirir.', surlar: 'Kapı canını artırır.', talimhane: 'Asker eğitimini hızlandırır.',
  gozcu: 'Düşmanı önceden haber verir.', kusatma: 'Kuleler kuşatma silahlarına vurur.', vergid: 'Satış gelirini artırır.', hamam: 'Moral ve iyileşme verir.',
  kervansaray: 'Kervan kazancını artırır.', terzi: 'Kral kostümü diker.', postane: 'Her gün hediyeli mektup getirir.',
  oduncu: 'Odun üretir. Her şeyin temeli.',
  demir: 'Dağdan demir çıkarır.',
  salon: 'Kahraman kedileri toplar ve güçlendirir.',
  zindan: 'Yenilen patronları hapseder.',
  kisla: 'Kılıçlı ve kalkanlı asker eğitir.',
  okcu: 'Okçu asker eğitir.',
  topcu: 'Yumak mancınığı (topçu) yapar.',
  akademi: 'Araştırmalarla her şeyi güçlendirir.',
  revir: 'Yaralı askerleri iyileştirir.',
  kedievi: 'Yeni işçi kediler getirir.',
  kule: 'Farelere yün yumağı atar.',
  tarla: 'Havuç ve marul yetiştirir: asker yemeği ve pazar malı.',
  balikci: 'Gölden balık tutar.',
  tasocagi: 'Taş çıkarır. Taş Kale için şart.',
  pazar: 'Ürünleri satıp konserve getirir.',
  ahir: 'İnekler süt verir.',
  suthane: 'Sütten peynir ve yoğurt yapar.',
  yardimci: 'Kılçıkları senin yerine toplar.',
};

// Görevler: oyuncuya sıradaki hedefi ve nedenini gösterir
export const QUESTS = [
  { go: 'oduncu', t: 'Oduncu Kampı kur', why: 'Odun olmadan hiçbir şey kurulmaz.', ok: (e) => e.list('oduncu').length > 0, r: { odun: 15 }, open: 'insa' },
  { go: 'oduncu', act: true, t: '10 odun topla', why: 'Ağaca yürü, kral da keser! Ya da kampın baloncuğuna dokun.', ok: (e) => (e.w.stats.got?.odun || 0) >= 10, r: { konserve: 5 } },
  { go: 'kedievi', t: 'Kedi Evi kur', why: 'Her ev 3 işçi kedi getirir. İşçisiz bina çalışmaz.', ok: (e) => e.list('kedievi').length > 0, r: { konserve: 10 }, open: 'insa' },
  { go: 'oduncu', act: true, t: '2 işçi çalıştır', why: 'Binaya dokun, ＋ ile işçi ata.', ok: (e) => e.used >= 2, r: { konserve: 7 } },
  { go: 'kule', t: 'Yumakçı Kulesi kur', why: 'Saldırılarda kapıyı korur.', ok: (e) => e.list('kule').length > 0, r: { konserve: 10 }, open: 'insa' },
  { t: 'Bir saldırıyı püskürt', why: 'Üstteki sayaç saldırının ne zaman geleceğini gösterir.', ok: (e) => e.w.stats.raids >= 1, r: { konserve: 12 } },
  { go: 'tarla', t: 'Tarla kur', why: 'Havuç ve marul askerleri besler, pazarda da satılır.', ok: (e) => e.list('tarla').length > 0, r: { konserve: 10 }, open: 'insa' },
  { go: 'depo', act: true, t: 'Depoyu 2. seviyeye çıkar', why: 'Daha çok ürün sığar, kral daha çok kılçık taşır.', ok: (e) => e.depoLv >= 2, r: { konserve: 15 }, open: 'depo' },
  { go: 'kedievi', t: '2 Kedi Evi olsun', why: 'Tahta Kale için 2 ev gerekli.', ok: (e) => e.done('kedievi').length >= 2, r: { konserve: 12 }, open: 'insa' },
  { go: 'kule', t: '3 kule olsun', why: 'Tahta Kale için 3 kule gerekli.', ok: (e) => e.done('kule').length >= 3, r: { konserve: 12 }, open: 'insa' },
  { t: 'Tahta Kale yap', why: 'Kale büyür: yeni binalar, daha çok kule.', ok: (e) => e.w.castle >= 2, r: { konserve: 80, odun: 60 }, open: 'kale' },
  { go: 'tasocagi', t: 'Taş Ocağı kur', why: 'Taş Kale için taş lazım.', ok: (e) => e.list('tasocagi').length > 0, r: { konserve: 40 }, open: 'insa' },
  { go: 'pazar', t: 'Pazar kur', why: 'Ürünler konserveye dönüşür.', ok: (e) => e.list('pazar').length > 0, r: { konserve: 40 }, open: 'insa' },
  { go: 'pazar', act: true, t: 'At arabasını pazara gönder', why: 'Pazara dokun, 🐴 Gönder.', ok: (e) => (e.w.stats.carts || 0) >= 1, r: { konserve: 30 } },
  { go: 'ahir', t: 'Ahır kur', why: 'Süt, peynir ve yoğurdun başlangıcı.', ok: (e) => e.list('ahir').length > 0, r: { konserve: 50 }, open: 'insa' },
  { go: 'suthane', act: true, t: 'Süthanede peynir yap', why: 'Peynir Akademi araştırmalarında kullanılır.', ok: (e) => (e.w.stats.got?.peynir || 0) >= 1, r: { konserve: 60 }, open: 'insa' },
  { go: 'depo', act: true, t: 'Depoyu 3. seviyeye çıkar', why: 'Daha çok odun ve taş sığar.', ok: (e) => e.depoLv >= 3, r: { konserve: 60 }, open: 'depo' },
  { go: 'yardimci', t: 'Yardımcı Kedi Evi kur', why: 'Kılçıkları senin yerine toplar. Taş Kale için şart.', ok: (e) => e.list('yardimci').length > 0, r: { konserve: 60, tas: 30 }, open: 'insa' },
  { go: 'kedievi', t: '4 Kedi Evi olsun', why: 'Taş Kale için 4 ev gerekli.', ok: (e) => e.done('kedievi').length >= 4, r: { odun: 80 }, open: 'insa' },
  { go: 'depo', act: true, t: 'Depoyu 4. seviyeye çıkar', why: 'Taş Kale için gerekli.', ok: (e) => e.depoLv >= 4, r: { tas: 60 }, open: 'depo' },
  { go: 'kule', t: '5 kule olsun', why: 'Taş Kale için 5 kule gerekli.', ok: (e) => e.done('kule').length >= 5, r: { odun: 100 }, open: 'insa' },
  { t: 'Taş Kale yap', why: 'Krallığın en güçlü hali!', ok: (e) => e.w.castle >= 3, r: { konserve: 200 }, open: 'kale' },
];

// Haritanın uzak bölgeleri: sisle kapalı, açınca yeni kaynak ve bina yeri
export const REGIONS = {
  orman: { ad: 'Çam Ormanı', img: 'img/bolge-orman.jpg', box: [-62, 11, -35, 47], sign: [-34.4, 29.4], castle: 1, cost: { konserve: 60, odun: 20 },
    desc: 'Sık çam ağaçları: kral ve oduncular burada çok odun keser. İkinci Oduncu Kampı kurulabilir.', bonus: { oduncu: 1 } },
  gol: { ad: 'Büyük Göl', img: 'img/bolge-gol.jpg', box: [-7, 46, 9.5, 55.5], sign: [-1.5, 41.6], castle: 2, cost: { konserve: 150, odun: 80 },
    desc: 'Kocaman bir göl ve açık denize kıyı: bol balık, Liman denize açılır. İkinci Balıkçı İskelesi ve göl kenarına ikinci Tarla kurulabilir.', bonus: { balikci: 1, tarla: 1 } },
  dag: { ad: 'Dağ ve Maden', img: 'img/bolge-dag.jpg', box: [31, 34, 51, 56], sign: [31, 34.4], castle: 2, cost: { konserve: 220, odun: 120, tas: 30 },
    desc: 'Kayalık dağ: kral ve madenciler burada çok taş çıkarır. İkinci Taş Ocağı kurulabilir.', bonus: { tasocagi: 1 } },
  kristal: { ad: 'Kristal Mağaraları', img: 'img/bolge-kristal.jpg', box: [50.5, 32, 68, 57], sign: [49.4, 33.4], castle: 10, cost: { konserve: 20000, odun: 5000, tas: 5000, demir: 800 },
    desc: 'Güneydoğunun parıldayan mağaraları: Kristal Madeni kurulur. Saray çağından sonra kale kristal ister.', bonus: {} },
};

// Günlük görev şablonları (her gün 3 tanesi seçilir)
// v143: günlük görevler daha uzun soluklu ve her birinin ayrı ödülü var. zor: konserve çarpanı, git: dokununca açılan sayfa
const topla = (...L) => (w) => L.reduce((a, k) => a + (w.stats.got?.[k] || 0), 0);
const ISLENMIS = ['ekmek', 'kek', 'borek', 'peynir', 'yogurt', 'pasta', 'lokum', 'simit', 'pekmez', 'balikekmek', 'firinbalik', 'kalas', 'tugla', 'celik'];
export const DAILY = [
  { id: 'odun', t: (n) => `${n} odun topla`, stat: topla('odun'), need: (c) => 250 + c * 130, ek: (c) => ({ tas: 60 + c * 45 }), git: 'koy' },
  { id: 'tas', t: (n) => `${n} taş topla`, stat: topla('tas'), need: (c) => 120 + c * 90, ek: (c) => ({ odun: 60 + c * 60 }), git: 'koy', ok: (e) => e.done('tasocagi').length || e.w.castle >= 2 },
  { id: 'balik', t: (n) => `${n} balık topla`, stat: topla('balik'), need: (c) => 30 + c * 12, ek: () => ({ h5: 2 }), git: 'oyunlar' },
  { id: 'hasat', t: (n) => `Tarlalardan ${n} ürün hasat et`, stat: topla('havuc', 'marul', 'bugday', 'misir', 'cilek'), need: (c) => 90 + c * 55, ek: () => ({ h5: 2 }), git: 'koy', ok: (e) => e.done('tarla').length },
  { id: 'islenmis', t: (n) => `${n} işlenmiş ürün üret`, stat: topla(...ISLENMIS), need: (c) => 10 + c * 5, zor: 1.4, ek: () => ({ parca: 2 }), git: 'koy', ok: (e) => ['firin', 'suthane', 'kereste', 'tugla'].some((t) => e.done(t).length) },
  { id: 'siparis', t: (n) => `${n} sipariş teslim et`, stat: (w) => w.stats.orders || 0, need: (c) => Math.min(8, 3 + Math.floor(c / 3)), zor: 1.4, ek: () => ({ anahtar: 1 }), git: 'siparis', ok: (e) => e.ordersOpen?.() },
  { id: 'kill', t: (n) => `${n} düşman yen`, stat: (w) => w.stats.kills || 0, need: (c) => 50 + c * 14, zor: 1.2, ek: () => ({ parca: 2 }), git: 'sefer' },
  { id: 'raid', t: (n) => `${n} saldırı püskürt`, stat: (w) => w.stats.raids || 0, need: () => 5, zor: 1.3, ek: (c) => ({ demir: 6 + c * 3 }), git: 'plan' },
  { id: 'cart', t: (n) => `Pazara ${n} araba gönder`, stat: (w) => w.stats.carts || 0, need: () => 4, ek: () => ({ h5: 3 }), git: 'koy', ok: (e) => e.done('pazar').length },
  { id: 'build', t: (n) => `${n} bina kur ya da yükselt`, stat: (w) => w.stats.builds || 0, need: () => 4, zor: 1.3, ek: () => ({ h60: 1 }), git: 'proje' },
  { id: 'kral', t: (n) => `Kral olarak ${n} kaynak topla`, stat: (w) => w.stats.king || 0, need: (c) => 120 + c * 30, ek: () => ({ kristal: 3 }) },
  { id: 'mini', t: (n) => `${n} mini oyun oyna`, stat: (w) => w.stats.mini || 0, need: () => 3, ek: () => ({ parca: 2 }), git: 'oyunlar' },
  { id: 'sef', t: (n) => `Aşçı kedide ${n} müşteri ağırla`, stat: (w) => w.stats.sef || 0, need: () => 12, zor: 1.2, ek: () => ({ parca: 3 }), git: 'oyunlar' },
  { id: 'gacha', t: (n) => `${n} kahraman sandığı aç`, stat: (w) => w.stats.gacha || 0, need: () => 2, ek: () => ({ parca: 3 }), git: 'karakter', ok: (e) => e.done('salon').length },
  { id: 'kule', t: (n) => `Sonsuz Kule'de ${n} savaş yap`, stat: (w) => w.stats.tower || 0, need: () => 3, zor: 1.2, ek: () => ({ h60: 1 }), git: 'kule', ok: (e) => e.done('kisla').length },
  { id: 'sefer', t: (n) => `${n} kamp yağmala`, stat: (w) => w.stats.camps || 0, need: () => 2, zor: 1.3, ek: () => ({ parca: 2 }), git: 'sefer', ok: (e) => e.done('kisla').length },
  { id: 'takas', t: (n) => `Takasta ${n * 10} ürün al ya da sat`, stat: (w) => w.stats.trades || 0, need: () => 20, ek: () => ({ h5: 2 }), git: 'koy', ok: (e) => e.done('pazar').length },
  // eski günlük kayıtları bozulmasın (yeni günlerde seçilmez)
  { id: 'havuc', t: (n) => `${n} havuç hasat et`, stat: topla('havuc'), need: (c) => 25 + c * 15, ok: () => false },
];
export const WEEKLY = { need: 250, perTask: 10 };

// ---------------- Sonsuz ilerleme: kale çağları ----------------
export const ERAS = [
  { from: 1, ad: 'Karton Kale', img: 'img/m3/kale0.webp' },
  { from: 2, ad: 'Tahta Kale', img: 'img/m3/kale1.webp' },
  { from: 3, ad: 'Taş Kale', img: 'img/m3/kale2.webp' },
  { from: 6, ad: 'Büyük Kale', img: 'img/m3/kale3.webp' },
  { from: 10, ad: 'Saray', img: 'img/m3/kale4.webp' },
  { from: 15, ad: 'İmparatorluk Kalesi', img: 'img/m3/kale5.webp' },
  { from: 20, ad: 'Kristal Kale', img: 'img/m3/kale6.webp' },
  { from: 30, ad: 'Yıldız Kalesi', img: 'img/m3/kale7.webp' },
  { from: 40, ad: 'Gök Sarayı', img: 'img/m3/kale8.webp' },
  { from: 55, ad: 'Efsane Kale', img: 'img/m3/kale9.webp' },
  { from: 70, ad: 'Ebedi Taht', img: 'img/m3/kale10.webp' },
];
export const MAX_CASTLE = 100, MAX_LV = 60;
// 4. seviyeden sonra sırayla istenen binalar (Kingshot gibi: kale seviyesi binaları zorlar)
export const ROTATE_REQ = ['oduncu', 'tasocagi', 'akademi', 'okcu', 'demir', 'revir', 'topcu', 'salon', 'tarla', 'pazar', 'ahir'];

// ---------------- Ordu ----------------
export const UNITS = {
  kilicli: { ad: 'Kılıçlı Kedi', img: 'img/u-kilicli.jpg', hp: 60, dmg: 9, range: 1.1, speed: 2.6, cd: .9, cost: { konserve: 8, odun: 4, havuc: 3 }, time: 8,
    vs: { kopek: 1.5, buldok: .7, kirpi: 1.6, sapanci: 1.5, tilki: 1.4, davulcu: 1.3 }, desc: 'Köpeklere, kirpilere, sapancılara ve tilkilere karşı güçlü; zırhlı buldoka karşı zayıf.' },
  kalkanli: { ad: 'Kalkanlı Kedi', img: 'img/u-kalkanli.jpg', hp: 150, dmg: 5, range: 1.1, speed: 2.0, cd: 1.1, cost: { konserve: 10, odun: 6, tas: 4, marul: 3 }, time: 12,
    vs: { buldok: 1.3, kilicli: 1.2, kostebek: 1.3, rakun: 1.3, ayi: 1.2 }, tank: true, desc: 'Çok dayanıklı, düşmanları üstüne çeker. Buldok, rakun ve köstebeğe karşı iyi.' },
  okcu: { ad: 'Okçu Kedi', img: 'img/u-okcu.jpg', hp: 40, dmg: 7, range: 6, speed: 2.4, cd: 1.2, cost: { konserve: 8, odun: 8, havuc: 2, marul: 1 }, time: 10,
    vs: { mizrakci: 1.4, kilicli: 1.4, kuzgun: 1.6, kartal: 1.6, sapanci: 1.3, davulcu: 1.4, kopek: .7, buldok: .5 }, desc: 'Uzaktan vurur. Farelere, davulculara ve uçan kuzgun ile kartallara karşı çok iyi; zırha ve kirpiye karşı zayıf.' },
  kazmaci: { ad: 'Kazmacı Kedi', img: 'img/u-kazmaci.jpg', hp: 70, dmg: 10, range: 1.2, speed: 2.5, cd: 1, castle: 4, digger: true, cost: { konserve: 12, odun: 6, tas: 4, havuc: 3 }, time: 12,
    vs: { kostebek: 2.2, rakun: 2, kirpi: 1.2 }, desc: 'Toprağın altını dinler: yer altındaki köstebek ve rakunları kazıp vurabilen tek asker (kral hariç).' },
  mizrakli: { ad: 'Mızraklı Kedi', img: 'img/u-mizrakli.jpg', hp: 90, dmg: 12, range: 1.8, speed: 2.2, cd: 1.1, castle: 5, cost: { konserve: 18, odun: 10, demir: 2, marul: 3 }, time: 18,
    vs: { ayi: 1.8, buldok: 1.6, kurtkral: 1.7, kralbuldok: 1.7, kaplumbaga: 1.8, kopek: 1.2 }, desc: 'Uzun mızrağıyla iri düşmanları durdurur: ayı reis, buldok, kaplumbağa ve patronlara karşı çok güçlü.' },
  avci: { ad: 'Avcı Kedi', img: 'img/u-avci.jpg', hp: 45, dmg: 9, range: 8, speed: 2.4, cd: 1.1, castle: 6, cost: { konserve: 14, odun: 10, havuc: 2, et: 1 }, time: 14,
    vs: { kartal: 2.2, kuzgun: 2.2, yarasa: 2.4, davulcu: 1.4, sapanci: 1.4, buldok: .5, kaplumbaga: .3 }, desc: 'Gökyüzünün korkusu: kartal, kuzgun ve yarasaları uzaktan düşürür. Zırha karşı zayıf.' },
  akinci: { ad: 'Akıncı Kedi', img: 'img/u-akinci.jpg', hp: 95, dmg: 15, range: 1.2, speed: 4.2, cd: .8, castle: 13, cost: { konserve: 40, demir: 6, et: 4, peynir: 1 }, time: 22,
    vs: { koc: 2.4, mancinik: 2.4, davulcu: 2, sapanci: 1.8, tilki: 1.6, rakun: 1.4, kopek: 1.2, ayi: .7 }, desc: 'Rüzgâr gibi koşar: kuşatma makinelerine, davulculara ve hırsızlara ilk o yetişir. Devlere karşı zayıf.' },
  buyucu: { ad: 'Büyücü Kedi', img: 'img/u-buyucu.jpg', hp: 70, dmg: 26, range: 7, speed: 2.2, cd: 1.7, castle: 20, cost: { konserve: 120, kristal: 3, bal: 4, cam: 1 }, time: 45,
    vs: { kaplumbaga: 2.2, kirpi: 2, yarasa: 1.6, ejder: 2, buldok: 1.5, kralbuldok: 1.5, kurtkral: 1.5 }, desc: 'Yıldız tozu saçar: zırh dinlemez. Kaplumbağa, kirpi, ejder ve patronlara karşı çok güçlü.' },
  sovalye: { ad: 'Şövalye Kedi', img: 'img/u-sovalye.jpg', hp: 330, dmg: 17, range: 1.3, speed: 1.9, cd: 1.1, castle: 26, tank: true, cost: { konserve: 320, celik: 2, et: 8, ekmek: 2 }, time: 60,
    vs: { mamut: 1.8, firtina: 1.3, kurtkral: 1.5, kralbuldok: 1.5, ayi: 1.5, buldok: 1.4, kilicli: 1.3, yarasa: .6 }, desc: 'Baştan ayağa çelik: kapının önünde kale gibi durur. Mamuta, ayıya ve patronlara karşı en sağlam asker.' },
  yildizok: { ad: 'Yıldız Okçusu', img: 'img/u-yildizok.jpg', hp: 95, dmg: 34, range: 9, speed: 2.4, cd: 1.3, castle: 34, cost: { konserve: 600, kristal: 5, kalas: 4, bal: 5 }, time: 75,
    vs: { firtina: 2.4, ejder: 2, kartal: 2.2, yarasa: 2, kuzgun: 2, mamut: 1.4, kaplumbaga: .8 }, desc: 'Işıktan oklar atar, menzili herkesten uzun. Fırtına Ejderi\'ne ve uçan her şeye karşı çok güçlü.' },
  topcu: { ad: 'Topçu Kedi', img: 'img/u-topcu.jpg', hp: 50, dmg: 22, range: 8, speed: 1.6, cd: 3, splash: 1.3, cost: { konserve: 25, odun: 15, demir: 4, balik: 4 }, time: 30,
    vs: { kaptan: 2, kralbuldok: 2, kurtkral: 2, ayi: 2, ejder: 2, buldok: 1.3, kirpi: 1.3, kaplumbaga: 1.6, kopek: .6 }, desc: 'Yumak mancınığı: kalabalığa, ayı reise ve bosslara büyük hasar.' },
};

// ---------------- Akademi araştırmaları ----------------
export const RESEARCH = {
  orman: { ad: 'Usta Oduncular', ico: '🪓', desc: 'Oduncu %4 daha hızlı', per: .04 },
  maden: { ad: 'Kazma Ustalığı', ico: '⛏️', desc: 'Taş ve demir %4 daha hızlı', per: .04 },
  tarim: { ad: 'Bereketli Toprak', ico: '🥕', desc: 'Hasat, balık ve süt %6 fazla', per: .06 },
  depo: { ad: 'Geniş Ambarlar', ico: '📦', desc: 'Depo %5 büyük', per: .05 },
  ticaret: { ad: 'Pazarlık', ico: '🪙', desc: 'Pazar %5 fazla öder', per: .05 },
  kapi: { ad: 'Sağlam Kapılar', ico: '🚪', desc: 'Kapı canı %8 fazla', per: .08 },
  kule: { ad: 'Keskin Yumaklar', ico: '🧶', desc: 'Kule hasarı %8 fazla', per: .08 },
  saldiri: { ad: 'Savaş Talimi', ico: '⚔️', desc: 'Asker hasarı %6 fazla', per: .06 },
  zirh: { ad: 'Kalın Zırh', ico: '🛡️', desc: 'Asker canı %6 fazla', per: .06 },
  egitim: { ad: 'Hızlı Eğitim', ico: '⏱️', desc: 'Asker eğitimi %4 kısa', per: .04 },
  kral: { ad: 'Kralın Gücü', ico: '👑', desc: 'Kral %10 sert vurur, %4 hızlı toplar', per: .1 },
};

// ---------------- Sefer kampları (sonsuz seviye) ----------------
export const CAMPS = {
  fare: { ad: 'Fare Kampı', img: 'img/kamp-fare.jpg', base: 30, w: { okcu: 1.3, kilicli: 1, kalkanli: 1, topcu: 1.2 } },
  kopek: { ad: 'Köpek Kampı', img: 'img/kamp-kopek.jpg', base: 45, castle: 3, w: { kilicli: 1.3, okcu: .7, kalkanli: 1.1, topcu: 1.1 } },
  kurt: { ad: 'Kurt İni', img: 'img/kamp-kurt.jpg', base: 260, castle: 17, w: { mizrakli: 1.3, akinci: 1.3, buyucu: 1.2, okcu: .8, kilicli: .9 } },
};

// ---------------- Kahramanlar (Kahramanlar Salonu) ----------------
// per: seviye başına bonus. max seviye = salon seviyesi × 5
export const HEROES = {
  karabas: { ad: 'Şövalye Karabaş', img: 'img/h-karabas.jpg', units: ['kilicli', 'kalkanli', 'kazmaci', 'mizrakli'], per: .05, cost: { konserve: 800, peynir: 20 }, up: 'peynir',
    desc: 'Kılıçlı ve kalkanlıların hasarı ve canı artar.' },
  tarcin: { ad: 'Avcı Tarçın', img: 'img/h-tarcin.jpg', units: ['okcu', 'avci'], per: .06, cost: { konserve: 900, peynir: 25 }, up: 'peynir',
    desc: 'Okçuların hasarı ve canı artar; kuleler de keskinleşir.' },
  demirpati: { ad: 'Usta Demirpati', img: 'img/h-demirpati.jpg', units: ['topcu'], per: .06, cost: { konserve: 1500, demir: 30 }, up: 'demir',
    desc: 'Topçuların hasarı ve canı artar; kapı tuzakları güçlenir.' },
  pamuk: { ad: 'Bilge Pamuk', img: 'img/h-pamuk.jpg', per: .03, cost: { konserve: 1200, peynir: 40 }, up: 'peynir',
    desc: 'Tüm üretim hızlanır, araştırmalar kısalır.' },
  // sadece Kahraman Sandığı'ndan parça toplayarak açılır
  minnos: { ad: 'Şifacı Minnoş', img: 'img/h-minnos.jpg', per: .04, up: 'peynir', shardOnly: true,
    desc: 'Tüm askerlerin canı artar, Revir çok daha hızlı iyileştirir.' },
  golge: { ad: 'Casus Gölge', img: 'img/h-golge.jpg', per: .05, up: 'demir', shardOnly: true,
    desc: 'Seferlerden ve canavar avından gelen ganimet artar.' },
  pirlanta: { ad: 'Büyücü Pırlanta', img: 'img/h-pirlanta.jpg', units: ['kilicli', 'kalkanli', 'okcu', 'topcu', 'kazmaci', 'mizrakli', 'avci'], per: .025, up: 'peynir', shardOnly: true,
    desc: 'Büyüsü bütün askerlere işler: her türün hasarı ve canı artar.' },
  cark: { ad: 'Mühendis Çark', img: 'img/h-cark.jpg', per: .07, up: 'demir', shardOnly: true,
    desc: 'Kuleler ve kapı tuzakları çok daha sert vurur.' },
  tekboynuz: { ad: 'Korsan Tekboynuz', kisa: 'Korsan', img: 'img/h-tekboynuz.jpg', per: .08, up: 'demir', shardOnly: true,
    desc: 'Liman seferleri daha kısa sürer ve daha çok ganimet getirir.' },
  pasa: { ad: 'Koca Paşa', img: 'img/h-pasa.jpg', units: ['kalkanli'], per: .07, up: 'peynir', shardOnly: true,
    desc: 'Dev Maine Coon: kalkanlıların canı ve hasarı artar, kale kapısı sağlamlaşır.' },
  // v158: kale seviyesiyle gelen kahramanlar (gelince 10 parçası hediye)
  ayaz: { ad: 'Kar Prensi', kisa: 'Kar Prensi', img: 'img/h-ayaz.jpg', units: ['sovalye', 'mizrakli', 'akinci'], per: .06, up: 'et', shardOnly: true, castle: 31,
    desc: 'Kuzeyin kar kedisi: Şövalye, Mızraklı ve Akıncıların hasarı ve canı artar.' },
  sema: { ad: 'Yıldız Kraliçesi', kisa: 'Yıldız', img: 'img/h-sema.jpg', units: ['yildizok', 'buyucu', 'avci'], per: .06, up: 'bal', shardOnly: true, castle: 38,
    desc: 'Gökyüzünü okur: Yıldız Okçusu, Büyücü ve Avcıların hasarı ve canı artar.' },
};
// ---------------- Kapı tuzakları (Kale paneli) ----------------
export const TRAPS = {
  kazik: { ad: 'Kazık Tuzağı', img: 'img/i-kazik.png', desc: 'Kapı önündeki düşmanlar yavaşlar ve sürekli hasar alır.', base: { odun: 200, tas: 60 } },
  yag: { ad: 'Yağ Kazanı', img: 'img/i-yag-kazani.png', desc: 'Birkaç saniyede bir kapı önüne kızgın yağ döker: alan hasarı.', base: { odun: 150, tas: 200, demir: 10 } },
};
// ---------------- Hızlandırma kartları ----------------
export const SPEEDUP = { h5: { ad: '5 dk', sec: 300 }, h60: { ad: '1 saat', sec: 3600 } };
// ---------------- Gezgin tüccar ----------------
export const CARAVAN = { every: [1200, 2100], stay: 600 }; // 20–35 dk'da bir gelir, 10 dk kalır

// ---------------- Karakterler ve aksesuarlar (Kingshot kahramanları gibi) ----------------
// Kral Tekir'in kendi aksesuarları; kahramanların ortak 4 yuvası
export const KING_GEAR = {
  kilic: { ad: 'Kraliyet Kılıcı', img: 'img/e-kilic.png', per: .04, fx: 'Kral %{v} sert vurur', cost: { konserve: 80, demir: 4 } },
  pelerin: { ad: 'Kraliyet Pelerini', img: 'img/e-pelerin.png', per: .03, fx: 'Kral %{v} hızlı toplar', cost: { konserve: 70, odun: 60 } },
  tac: { ad: 'Altın Taç', img: 'img/e-tac.png', per: 1, fx: 'Sırtta +{v} kılçık taşır', flat: true, cost: { konserve: 90, peynir: 3 } },
  muhur: { ad: 'Kral Mührü', img: 'img/e-muhur.png', per: .02, fx: 'Kuleler %{v} sert vurur', cost: { konserve: 100, tas: 60 } },
};
export const HERO_GEAR = {
  silah: { ad: 'Silah', img: 'img/e-silah.png', cost: { konserve: 80, demir: 4 } },
  zirh: { ad: 'Zırh', img: 'img/e-zirh.png', cost: { konserve: 80, tas: 60 } },
  kask: { ad: 'Kask', img: 'img/e-kask.png', cost: { konserve: 70, demir: 3 } },
  tilsim: { ad: 'Tılsım', img: 'img/e-tilsim.png', cost: { konserve: 100, peynir: 3 } },
};
export const GEAR_PER = .025; // kahraman aksesuarı: her seviye kahramanın etkisini %2,5 artırır
// Seviye aralığına göre çerçeve rengi
export const TIERS = [{ from: 0, ad: 'Sıradan', c: '#9aa0a8' }, { from: 5, ad: 'İyi', c: '#4caf50' }, { from: 10, ad: 'Nadir', c: '#2f7fe0' }, { from: 15, ad: 'Destansı', c: '#9b4dd6' }, { from: 20, ad: 'Efsanevi', c: '#f2a71e' }];

// ---------------- Günlük giriş takvimi (7 gün, sonra baştan) ----------------
// c: kale seviyesi. 'anahtar' = Kahraman Sandığı anahtarı, 'parca' = rastgele kahraman parçası
export const LOGIN = [
  (c) => ({ konserve: 150 * c }),
  (c) => ({ odun: 200 * c, tas: 150 * c }),
  (c) => ({ h5: 2, anahtar: 1 }),
  (c) => ({ peynir: 10 * c, demir: 15 * c }),
  (c) => ({ anahtar: 2 }),
  (c) => ({ h60: 1, konserve: 300 * c }),
  (c) => ({ anahtar: 3, parca: 10, konserve: 500 * c, demir: 40 * c }),
];
export const ITEMS = {
  ib: { ad: 'Bereket İksiri', img: 'img/i-iksir-bereket.png' },
  ic: { ad: 'Çeviklik İksiri', img: 'img/i-iksir-ceviklik.png' },
  ik: { ad: 'Kalkan İksiri', img: 'img/i-iksir-kalkan.png' },
  anahtar: { ad: 'Altın Anahtar', img: 'img/i-anahtar.png' },
  h5: { ad: '5 dk hızlandırma', img: 'img/i-hizlan.png' },
  h60: { ad: '1 saat hızlandırma', img: 'img/i-hizlan.png' },
  parca: { ad: 'Kahraman parçası', img: 'img/i-parca.png' },
  altin: { ad: 'Kraliyet altını', img: 'img/ocak/altin.webp' }, kart: { ad: 'Kart paketi', img: 'img/y/al-paket.webp' }, // çantada durmaz: give() ocağa ve albüme koyar
};
// ---------------- Kahraman Sandığı ----------------
export const GACHA = {
  cost: (c) => ({ konserve: 250 * c }),               // anahtar yoksa konserveyle (günde 3 kez)
  perDay: 3,
  // [olasılık, parça aralığı, ad]
  table: [[.68, [2, 4], 'Parça'], [.22, [5, 8], 'Bol parça'], [.08, [10, 10], 'Nadir!'], [.02, [20, 20], 'Efsane!']],
};
export const STAR_NEED = [10, 20, 40, 80, 150];       // 1★..5★ için gereken parça
export const STAR_PER = .25;                           // her yıldız kahraman etkisini %25 artırır
// ---------------- Asker rütbeleri ----------------
export const RANKS = [
  { ad: 'Acemi', lv: 1, img: 'img/r-rutbe1.png' }, { ad: 'Er', lv: 5, img: 'img/r-rutbe2.png' }, { ad: 'Çavuş', lv: 9, img: 'img/r-rutbe3.png' },
  { ad: 'Usta', lv: 13, img: 'img/r-rutbe4.png' }, { ad: 'Şampiyon', lv: 17, img: 'img/r-rutbe5.png' },
];
export const RANK_PER = .3;                            // her rütbe can ve hasarı %30 artırır
// ---------------- Canavar avı (ayrı harita) ----------------
// x,y: haritadaki yer (%), hp: 1. seviye can, castle: açılan kale seviyesi
export const HUNT = {
  sican: { ad: 'Dev Sıçan', img: 'img/v-sican.jpg', hp: 3000, castle: 2, x: 71, y: 57, w: { kilicli: 1.2, okcu: 1.2, kalkanli: 1, topcu: 1 } },
  domuz: { ad: 'Yaban Domuzu', img: 'img/v-domuz.jpg', hp: 9000, castle: 4, x: 41, y: 24, w: { kalkanli: 1.3, topcu: 1.2, kilicli: 1, okcu: .8 } },
  ayi: { ad: 'Boz Ayı Kral', img: 'img/v-ayi.jpg', hp: 25000, castle: 7, x: 75, y: 14, w: { topcu: 1.4, kalkanli: 1.2, kilicli: 1, okcu: .8 } },
};
export const HUNT_HOME = { x: 50, y: 76 };
// ---------------- Etkinlikler (3 günde bir değişir) ----------------
export const EVENTS = [
  { id: 'toplama', ad: 'Toplama Festivali', img: 'img/ev-toplama.jpg', desc: 'Topladığın her 10 kaynak 1 puan.', unit: 'kaynak' },
  { id: 'istila', ad: 'Buldok İstilası', img: 'img/ev-istila.jpg', desc: 'Yendiğin her düşman 4 puan, patronlar 60 puan.', unit: 'düşman' },
  { id: 'av', ad: 'Avcılar Haftası', img: 'img/ev-av.jpg', desc: 'Canavar avında verdiğin her 50 hasar 1 puan.', unit: 'hasar' },
  { id: 'insaat', ad: 'Usta İnşaatçı', img: 'img/ev-insaat.jpg', desc: 'Biten her yükseltme seviyesi × 25 puan, kale büyütmek 400 puan.', unit: 'inşaat' },
];
export const EVENT_DAYS = 3;
export const EVENT_TIERS = [120, 350, 800, 1600, 3000, 5200, 8500];   // kale seviyesiyle büyür

// ---------------- Sipariş panosu ----------------
// Müşteri kediler (görseller Flow'dan gelecek; şimdilik yer tutucu)
export const CUSTOMERS = [
  { id: 'asci', ad: 'Aşçı Mırmır', img: 'img/m-asci.png' },
  { id: 'nine', ad: 'Pamuk Nine', img: 'img/m-nine.png' },
  { id: 'denizci', ad: 'Kaptan Bıyık', img: 'img/m-denizci.png' },
  { id: 'firinci', ad: 'Fırıncı Tarçın', img: 'img/m-firinci.png' },
  { id: 'ogrenci', ad: 'Minik Zeytin', img: 'img/m-ogrenci.png' },
  { id: 'tuccar', ad: 'Tüccar Şeker', img: 'img/m-tuccar.png' },
];
export const ORDERS = {
  slots: (castle) => Math.min(6, 2 + castle),   // kale büyüdükçe pano büyür
  refill: [35, 90],                              // teslimden sonra yeni müşteri (sn)
  trash: 120,                                    // siparişi silince bekleme (sn)
  bonus: .2,                                     // ek ödül şansı
};
// ---------------- Şans çarkı ----------------
// r: ödül (konserve kale seviyesiyle çarpılır), w: ağırlık
export const WHEEL = [
  { r: { konserve: 120 }, w: 24, c: '#ffd35a' },
  { r: { h5: 2 }, w: 14, c: '#8fd3ff' },
  { r: { odun: 50, tas: 40 }, w: 16, c: '#b6e07a' },
  { r: { parca: 3 }, w: 10, c: '#ffb3c7' },
  { r: { demir: 25 }, w: 12, c: '#c9c9d6' },
  { r: { anahtar: 1 }, w: 8, c: '#ffe08a' },
  { r: { konserve: 800 }, w: 4, c: '#ff8a3d', big: true },
  { r: { h60: 1 }, w: 3, c: '#a98bff', big: true },
];
export const WHEEL_PAID = { max: 3, cost: (castle, n) => ({ konserve: 150 * castle * (n + 1) }) };

// ---------------- Sonsuz Kule ----------------
// Her kat bir öncekinden güçlü; 10 katta bir boss. Günde birkaç deneme hakkı, kayıp yok.
export const TOWER = {
  tries: 5,                                          // günlük bedava deneme
  extra: { max: 3, cost: (c, n) => ({ konserve: 200 * c * (n + 1) }) },
  power: (f) => Math.round(55 * Math.pow(1.12, f - 1) * (f % 10 === 0 ? 1.7 : 1)),
  // ilk kez geçilen katın ödülü
  reward: (f) => {
    const r = { konserve: Math.round(60 * f * Math.pow(1.04, f)) };
    if (f % 5 === 0) r.anahtar = 1;
    if (f % 10 === 0) { r.parca = 6 + f / 5; r.h60 = 1; r.anahtar = 2; }
    if (f % 25 === 0) r.parca += 15;
    return r;
  },
  // kat düşmanları (görsel ve ad); boss katları ayrı
  foes: ['mizrakci', 'kilicli', 'kopek', 'kuzgun', 'buldok', 'kostebek', 'rakun', 'tilki', 'kartal'],
  bosses: ['kaptan', 'kralbuldok', 'kurtkral', 'ejder'],
};
// ---------------- Yeni Krallık (prestij) ----------------
// Krallığı devret, Altın Pati kazan; kalıcı bonuslar her yeni krallıkta seninle gelir.
export const PRESTIGE = {
  minCastle: 3,
  points: (w) => Math.max(0, w.castle * 4 + Math.floor((w.lvl || 1) / 2) + Math.floor(((w.tower || {}).best || 0) / 4) - 6),
  perks: {
    bereket: { ad: 'Bereket', ico: '🌾', desc: 'Bütün üretim +%5', per: .05, max: 20, tech: ['orman', 'maden', 'tarim'] },
    ambar: { ad: 'Dev Ambarlar', ico: '📦', desc: 'Depo +%8', per: .08, max: 15, tech: ['depo'] },
    usta: { ad: 'Usta İnşaatçılar', ico: '🔨', desc: 'İnşaat süresi −%5', per: .05, max: 10 },
    savas: { ad: 'Kahraman Soyu', ico: '⚔️', desc: 'Asker hasarı ve canı +%5', per: .05, max: 20, tech: ['saldiri', 'zirh'] },
    ticaret: { ad: 'Tüccar Ruhu', ico: '🪙', desc: 'Pazar ve siparişler +%6', per: .06, max: 10, tech: ['ticaret'] },
    miras: { ad: 'Miras', ico: '🎁', desc: 'Yeni krallık 800 konserve, 200 odun, 150 taşla başlar (seviye başı)', per: 1, max: 10 },
  },
  cost: (lv) => lv + 1,                              // bir sonraki seviyenin Altın Pati bedeli
};

// ---------------- İksirler (30 dk) ----------------
// Ziyafet: işlenmiş ürünler yenir, kediler coşar (Whiteout'taki ısı/moral gibi)
export const FEASTS = {
  sofra: { ad: 'Kedi Sofrası', img: 'img/i-ziyafet.png', castle: 4, cost: { et: 8, ekmek: 4, havuc: 10 }, dur: 3600, prod: .25, desc: '1 saat bütün üretim +%25' },
  kahvalti: { ad: 'Serpme Kahvaltı', img: 'img/i-kahvalti.png', castle: 6, cost: { simit: 4, cay: 6, yumurta: 4, peynir: 3, recel: 2 }, dur: 7200, prod: .2, army: .1, desc: '2 saat üretim +%20, askerler +%10 güçlü' },
  kraliyet: { ad: 'Kraliyet Ziyafeti', img: 'img/i-ziyafet.png', castle: 6, cost: { sofra: 2, lokum: 4, pekmez: 4, bal: 20 }, dur: 10800, prod: .5, army: .25, desc: '3 saat üretim +%50, askerler +%25 güçlü' },
  solen: { ad: 'Büyük Şölen', img: 'img/i-ziyafet.png', castle: 8, cost: { et: 20, pasta: 4, borek: 4, kek: 4 }, dur: 7200, prod: .4, army: .15, desc: '2 saat üretim +%40, askerler +%15 güçlü' },
};
// Pazar sözleşmesi: toptancı belli bir ürünü toplu ister, iyi öder
// Hamal Kedi: sen oyunda yokken dolan binaları boşaltıp depoya taşır (sınırlı süre, pahalı)
export const HAMAL = { castle: 3, saat: 6, escort: 2, dolu: .8, cost: (c) => ({ kek: 6, borek: 4, peynir: 4, konserve: 150 + 60 * c }) };
export const CONTRACT = { mul: 2.2, hours: 6, wait: 1800, share: .35 };
export const POTIONS = {
  bereket: { ad: 'Bereket İksiri', img: 'img/i-iksir-bereket.png', desc: 'Bütün üretim ×2', in: { marul: 30, peynir: 6 }, time: 300, dur: 1800 },
  ceviklik: { ad: 'Çeviklik İksiri', img: 'img/i-iksir-ceviklik.png', desc: 'Asker eğitimi ×2 hızlı', in: { havuc: 30, yogurt: 10 }, time: 300, dur: 1800 },
  kalkan: { ad: 'Kalkan İksiri', img: 'img/i-iksir-kalkan.png', desc: 'Kapı canı +%50', in: { balik: 25, demir: 10 }, time: 300, dur: 1800 },
};
// ---------------- Banka ----------------
export const BANK = { rate: (lv) => .02 + .006 * (lv - 1), maxH: 24, cap: (lv) => Math.round(4000 * Math.pow(1.6, lv - 1)) };
// ---------------- Liman seferleri ----------------
export const ISLANDS = {
  balik: { ad: 'Balık Adası', img: 'img/ada-balik.jpg', time: 3600, cost: { konserve: 150, yogurt: 5 }, rew: (lv) => ({ balik: 80 + 20 * lv, konserve: 250 + 80 * lv }), rare: { anahtar: .15 } },
  baharat: { ad: 'Baharat Adası', img: 'img/ada-baharat.jpg', time: 3 * 3600, cost: { konserve: 400, yogurt: 10, borek: 2 }, rew: (lv) => ({ konserve: 900 + 250 * lv, demir: 30 + 8 * lv, kek: 4 }), rare: { parca: .5, anahtar: .3 } },
  hazine: { ad: 'Hazine Adası', img: 'img/ada-hazine.jpg', time: 8 * 3600, cost: { konserve: 1000, yogurt: 20, kek: 4 }, rew: (lv) => ({ konserve: 3000 + 900 * lv, demir: 80 + 20 * lv }), rare: { parca: 1, anahtar: .8, h60: .6 } },
};
