# 🐱👑 Pati Kalesi

Kedi Krallığı'nı farelerden ve köpeklerden koru! Kaynak topla, kaleni büyüt, kulelerini kur.

Tarayıcıda oynanan, mobil uyumlu 3D savunma oyunu.

**Oyna:** https://ilacmatik.github.io/pati-kalesi

iPhone'da: Safari ile aç → Paylaş → **Ana Ekrana Ekle**. Uygulama gibi tam ekran açılır, internetsiz de çalışır.

## Nasıl oynanır
- Ekranın herhangi bir yerine bas ve sürükle: Kral Tekir yürür. Farelere yaklaşınca kılıcı kendisi sallar.
- Ölen farelerin düşürdüğü **kılçıkları** topla, sırtında yığılır.
- Kılçıkları **tezgahtaki** yeşil kareye götür. Kuyruktaki yavru kediler alır, **konserve** öder.
- Konserveyle fiyatlı karelerin üstünde dur: **tırmalama kulesi** (yumakçı kedi) ve **kale yükseltmesi** (karton → tahta → taş) açılır.
- 8 dalga boyunca kapıyı koru. Son dalgada Fare Kaptan gelir.

## Kod
Derleme gerekmez: düz JavaScript modülleri + Three.js (`lib/`).
- `src/models.js` — kodla kurulan 3D karakterler (renkler Flow görsellerinden)
- `src/world.js` — zemin, yollar, 3 seviyeli kale çiti
- `src/game.js` — oyun döngüsü, dövüş, ganimet, tezgah, kuleler, dalgalar
- `src/fx.js` — parçacıklar, kılıç izi, hasar sayıları · `src/audio.js` — kodla üretilen sesler

- Tasarım belgesi: [docs/OYUN-TASARIMI.md](docs/OYUN-TASARIMI.md)
- Konsept görseller: [assets/arsiv](assets/arsiv/GORSEL-LISTESI.md)
