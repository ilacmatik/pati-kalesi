# Pati Kalesi — Oyun Tasarım Belgesi

> Durum: **v4** — 10 dalga, 3 yönden saldırı, genişleyen kale, anlatıcı, hesap + kayıt. Önceki: **İlk oynanabilir sürüm (v1)** — Bölüm 1 Arka Bahçe, 8 dalga. Gerçek 3D, reklamdaki gibi yukarıdan çapraz kamera; karakterler ve tüm animasyon/efektler kodla. Flow görselleri menü, yükleme, bilgi pencereleri ve ikonlarda.

## 1. Özet
Kedi krallığını farelerden ve köpeklerden koruyan, kaynak topla → taşı → alan aç → kuleler savunsun döngüsüne dayalı hybrid-casual savunma oyunu. Web tabanlı, GitHub Pages üzerinden iPhone ve Android tarayıcısında oynanır ("Ana Ekrana Ekle" ile uygulama gibi).

- Adres: `https://ilacmatik.github.io/pati-kalesi`
- Teknoloji: Three.js + TypeScript (tarayıcıda 3D), GitHub Pages
- İlham: Kingshot reklamlarındaki oynanış (bkz. `docs/referans/`). İsim, logo ve görselleri **kullanılmaz**; her şey orijinal.

## 2. Görsel stil
- Pixar tarzı 3D animasyon filmi havası: yumuşak ışık, büyük parlak gözler, kürk dokusu, sıcak renkler, chibi oranlar.
- Kamera: reklamdaki gibi yukarıdan çapraz (izometrik) bakış.
- **Flow (Google)** ile: logo, menü arka planı, ikonlar, hikaye sahneleri, karakter portreleri, tanıtım videosu.
- **Kodla (3D)**: oyun içi karakterler, çitler, kuleler, zemin; renkler Flow görsellerinden alınır.
- Flow'da tutarlılık: `kral-tekir-ana.jpg` her üretimde **Ingredients** olarak eklenir. İkonlar düz beyaz arka planla üretilir, arka plan sonra silinir.
- Flow "Pixar" kelimesini reddederse: `3D animated movie style`.

### Renk paleti (Kral Tekir'den)
| Öğe | Renk |
|---|---|
| Kürk | Turuncu tekir, krem göğüs |
| Pelerin | Lacivert, altın işlemeli kenar |
| Taç | Altın |
| Gözler | Yeşil |
| Kılıç | Tahta |
| Düşman vurgusu | Kırmızı tüy, paslı demir miğfer |

### Animasyon yaklaşımı
1. **Kodla canlandırma (tüm karakterler):** Flow görselleri düz sprite olarak kullanılır; yürüme = zıplama + sağa sola sallanma, saldırı = ileri atılma + büyüme, hasar = beyaz parlama + titreme, ölüm = toz bulutu + konserve düşmesi, taşıma = sırttaki yığının gecikmeli sallanması, bekleme = nefes alma.
2. **Flow videosundan kare animasyonu (önce Kral Tekir):** Beyaz arka planda döngülü yürüme/saldırı videosu → ffmpeg ile karelere bölünür → arka plan silinir → sprite animasyonu.
3. **Gerçek 3D model (ileride):** Görselden 3D model + otomatik iskelet; oyun tutarsa.

## 3. Karakterler
| Dosya | Karakter | Rol |
|---|---|---|
| `assets/arsiv/karakterler/kral-tekir-ana.jpg` | Kral Tekir (önden) | Oyuncu karakteri — **ana referans** |
| `assets/arsiv/karakterler/kral-tekir-merakli.jpg` | Kral Tekir (yukarı bakan) | Hikaye/ödül anları |
| `assets/arsiv/dusmanlar/fare-mizrakci.jpg` | Mızraklı fare er | Temel düşman (deri zırhlı, menzilli dürtme) |
| `assets/arsiv/dusmanlar/fare-kilicli.jpg` | Kılıçlı fare | Hızlı düşman |

### Yapılacak karakterler
- [ ] Buldok komutan / Kral Buldok (boss)
- [ ] Sokak köpeği (yavaş, güçlü)
- [ ] Yumakçı kedi (okçu karşılığı)
- [ ] Pençeci kedi (tank), Lazer Kedi (yavaşlatıcı), Şişman Kedi (yol tıkayıcı)
- [ ] Yavru kedi müşteriler (kuyruk)

## 4. Hikaye
Kedi Krallığı huzur içindeyken **Hav Ordusu** ile **Fare Çetesi** birleşip balık deposunu yağmalar. Genç kral **Tekir**, yıkık bir sınır kulübesinden krallığını yeniden kurar ve başkenti geri almaya çalışır.

### Bölümler
1. **Arka Bahçe** — fareler, karton kutu kale (ilk sürüm / MVP)
2. **Mahalle Sokağı** — sokak köpekleri, çöp kutusu kaynakları
3. **Balıkçı Limanı** — martılar havadan saldırır
4. **Çiftlik** — boss: dev çoban köpeği
5. **Köpek Kalesi** — final: Kral Buldok

## 5. Oyun döngüsü
| Reklamdaki | Pati Kalesi |
|---|---|
| Kral | Taçlı tekir kedi kral |
| Odun / zırh | Balık kılçığı, yün yumağı, süt şişesi |
| Altın | Balık konservesi |
| Okçu kulesi | Yün yumağı fırlatan kedi kulesi |
| Ahşap çit | Karton kutu → tahta çit → taş sur |
| Kuyruktaki köylüler | Sıradaki yavru kediler |
| Düşmanlar | Fareler (hızlı, kalabalık), köpekler (yavaş, güçlü) |

1. Joystick ile hareket, kral otomatik saldırır; düşen malzeme sırtta yığılır.
2. Malzeme tezgaha bırakılır; yavru kedi müşteriler alır → konserve kazanılır.
3. Konserve ile fiyatlı alanlara basılır → kule / duvar / yeni alan açılır.
4. Kuleler kapıya gelen dalgaları vurur → yeni alan, yükseltme, daha güçlü dalga.

## 6. Süreklilik (sıkılmamak için)
- Kısa dalgalar (1–2 dk)
- Kalenin gözle görülür büyümesi
- İşçi tutma ile otomatik taşıma (idle hissi)
- Kalıcı yükseltmeler: hız, taşıma kapasitesi, hasar, kapı canı
- Her 5 dalgada boss + sandık
- Çevrimdışı kazanç
- Günlük görevler
- Yeni Oyun+

## 7. Flow promptları
**Fare askeri**
```
Pixar-style 3D animated character, mischievous grey mouse soldier with oversized red-plumed iron helmet, big ears, sneaky grin, detailed fur, cinematic lighting, full body, plain white background
```
**Buldok komutan**
```
Pixar-style 3D animated character, grumpy chubby bulldog general with spiked collar, dented iron helmet and tiny medal, comically serious expression, cinematic lighting, full body, plain white background
```
**Menü arka planı**
```
Pixar-style 3D animated movie scene, cozy sunny backyard transformed into a cat fortress made of cardboard boxes and wooden fences, cute cats guarding small towers with yarn balls, warm golden hour lighting, high-angle isometric view, vibrant colors
```
**Hikaye açılışı**
```
Pixar-style 3D animated movie still, a small orange tabby cat king with a crown standing sadly in front of a ruined cardboard castle, mice and dogs running away with stolen fish cans in the background, dramatic sunset lighting, emotional cinematic composition
```
**İkon**
```
Pixar-style 3D game icon, shiny golden canned fish coin, glossy, soft lighting, plain white background
```
**Logo**
```
Game logo text "Pati Kalesi", playful bold 3D letters, golden with paw print and crown, mobile game title style, white background
```

## 8. Görsel arşivi
Tüm görseller ve adım adım yapılacaklar listesi: [`assets/arsiv/GORSEL-LISTESI.md`](../assets/arsiv/GORSEL-LISTESI.md)

## 9. Açık sorular
- Bölümlü mü, sonsuz dalga mı? (Öneri: bölümlü + Yeni Oyun+)

## 10. Yol haritası (kullanıcının istekleri)
**v4 (yapıldı):** 3 kapı / 3 yön (kuzey → 3. dalgada doğu → 5. dalgada batı) · daha çok fare, kapıya daha çok hasar · yumakçı daha seyrek ve zayıf · yavrular kedi kapısından içeri girer, tezgah içeride · konserveler tezgahın yanındaki sarı alana düşer · kale seviyeyle genişler (16×14 → 20×16 → 24×18) · ilk oyunda Kral Tekir anlatıcı · kullanıcı adı + şifre (bu cihazda) · her dalgada kayıt, kaybedince son dalgadan devam · günlük ödül · ana ekrana ekle düğmesi · kalenin arkasında gölet ve tepe · daha büyük kılçık, daha zor bosslar.

**Sıradaki:**
1. Kılçık toplayan yardımcı kediler (satın alınır, oynanışı bozmadan otomatik toplar).
2. Boss kapıyı kırıp içeri girer → telaş: kral içeride kovalar.
3. Tarla: havuç / marul ek → hasat → at arabasına yükle → satış (Flow görselleri gerekecek).
4. İşçiler (Age of Empires tarzı): odun kesme, taş / kaya madenciliği, balık tutma (gölet).
5. Üretim binaları (FarmVille tarzı, dakikalık / saatlik birikim): süthane → süt, peynir, yoğurt.
6. Firebase: hesaplar ve ilerleme bulutta, cihaz değişse de kaybolmaz; sıralama tablosu.
7. Yeni harita bölgeleri: dağ, göl (Flow ile harita görselleri).
