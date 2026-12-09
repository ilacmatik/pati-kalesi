# Görsel Arşivi ve Yapılacaklar Listesi

Her görsel Flow ile üretilir ve bu klasöre kaydedilir. Adımlar sırayla gider; bir adım bitmeden diğerine geçilmez.

**Tutarlılık kuralları**
- Kediler için Ingredients: `karakterler/kral-tekir-ana.jpg`
- Düşmanlar için Ingredients: `dusmanlar/fare-mizrakci.jpg`
- Kale aşamaları için Ingredients: bir önceki aşamanın görseli (aynı kamera açısı)
- Karakter ve ikonlarda düz beyaz arka plan
- Görsellerde **yazı olmasın** (İngilizce "KEEP OUT", "TUNA" gibi yazılar çıkarsa promptta `no text` ekle)

---

## Adım 1 — Kedi karakterleri
- [x] Kral Tekir (önden) → `karakterler/kral-tekir-ana.jpg` ⭐ ana referans
- [x] Kral Tekir (meraklı) → `karakterler/kral-tekir-merakli.jpg`
- [x] Yumakçı kedi (kulede yün atan, taçsız, gri tekir) → `karakterler/yumakci.jpg`
- [x] Pençeci kedi (kapı bekçisi, tencere kapağı kalkanlı) → `karakterler/penceci.jpg`
- [x] İşçi kedi (hasır şapkalı, sırtında konserve) → `karakterler/isci.jpg`
- [x] Yavru kedi müşteri, beyaz → `karakterler/yavru-1.jpg`
- [x] Yavru kedi müşteriler: turuncu, gri (balık cüzdanlı), siyah → `karakterler/yavru-2-turuncu.jpg`, `yavru-3-gri.jpg`, `yavru-4-siyah.jpg`

## Adım 2 — Düşmanlar
- [x] Mızraklı fare → `dusmanlar/fare-mizrakci.jpg` (temel düşman)
- [x] Kılıçlı fare → `dusmanlar/fare-kilicli.jpg` (hızlı düşman)
- [x] Buldok, madalyalı → `dusmanlar/buldok-komutan-madalyali.jpg` (boss: Kral Buldok)
- [x] Buldok, kolyeli → `dusmanlar/buldok-kolyeli.jpg` (güçlü köpek askeri)
- [x] Fare kaptanı (mini boss, göz bantlı, çatallı) → `dusmanlar/fare-kaptan.jpg`
- [x] Sokak köpeği (orta boy, hızlı, bandanalı) → `dusmanlar/sokak-kopegi.jpg`

## Adım 3A — Kale parçaları (oyun içi, Lego mantığı)
Oyundaki kale parça parça kurulur; her parça ayrı görsel, kod haritaya dizer. Yükseltilen parçanın sadece görseli değişir.
Köşelerde ayrı köşe parçası yok: **köşeye kule konur** (test: `docs/prototip/kose-kule-test.jpg`). Diğer yön için duvar aynalanır.
Yedek: `parcalar/kapi-kulesi-karton.jpg` (kapılı kule; depo/ana bina olarak kullanılabilir).
Kural: tek parça, 45° izometrik, ortalanmış, düz beyaz arka plan, zemin yok, yazı yok. Ingredients: `kale/kale-1-karton.jpg` (malzeme/stil referansı) + aynı malzemenin ilk parçası.

| Parça | Karton | Tahta | Taş |
|---|---|---|---|
| Düz duvar | [x] `parcalar/duvar-karton.jpg` | [x] `parcalar/duvar-tahta.jpg` | [x] `parcalar/duvar-tas.jpg` |
| Kule | [x] `parcalar/kule-karton.jpg` | [x] `parcalar/kule-tahta.jpg` | [x] `parcalar/kule-tas.jpg` |
| Kapı | [x] `parcalar/kapi-karton.jpg` | [x] `parcalar/kapi-tahta.jpg` | [x] `parcalar/kapi-tas.jpg` |

- [x] Zemin: çim karo (izometrik) → `parcalar/zemin-cim.jpg` — karo olarak dizilince ızgara izi belli oluyor (test: `docs/prototip/zemin-karo-test.jpg`); diorama/ikon için kullanılır
- [x] Zemin dokusu: çim → `parcalar/doku-cim.jpg` (ham: `parcalar/doku-cim-ham.jpg`, kenarlar kodla kesintisiz yapıldı)
- [x] Zemin dokusu: toprak → `parcalar/doku-toprak.jpg` (ham: `parcalar/doku-toprak-ham.jpg`)
Not: Oyun zemini tek büyük yüzey olarak kodla çizilir; seamless doku izometrik açıya kod tarafından yatırılır, böylece karo çizgisi olmaz.

## Adım 3B — Kale seviye bilgilendirme ekranları (diorama)
"Kale Seviye X'e yükseldi!" ekranında gösterilir; bölüm haritasında ikon olarak da kullanılır. Stil: izometrik diorama, her seviyede bir öncekini Ingredients olarak ekle.
İlk deneme (gerçekçi, alt açı, kullanılmadı): `kale/kale-0-deneme-1-gercekci.jpg` — hikaye sahnesi olarak kullanılabilir.
- [x] Seviye 0: Yıkık karton kulübe → `kale/kale-0-yikik.jpg` ⭐ referans
- [x] Seviye 1: Karton kale → `kale/kale-1-karton.jpg`
- [x] Seviye 1b: Karton ana kale (yeni seri, #4b) → `kale/kale-1b-karton-ana.jpg`
- [x] Seviye 2: Tahta ana kale → `kale/kale-2-tahta.jpg`
- [x] Seviye 3: Taş ana kale → `kale/kale-3-tas.jpg`
- [x] Seviye 4: Altın kuleli büyük kale → `kale/kale-4-tam.jpg`
Not: #4–#6 çim/çitli diorama yerine taş zeminli tek bina olarak çıktı. Bu seri hem **seviye ekranı** hem de avlunun ortasında yükseltilen **Ana Kale binası** olarak kullanılır. Seviye 0/1 dioramaları hikaye sahnesi olarak kalır.
- [x] Hasarlı kale (yanan karton ana kale) → `kale/kale-hasarli.jpg`
- [x] Yıkılmış kale (yerde taç, mavi gece) → `kale/kale-yenilgi.jpg`

## Adım 4 — Yapılar
- [x] Satış tezgahı → `yapilar/tezgah.jpg`
- [x] Balık deposu → `yapilar/depo.jpg`

## Adım 5 — İkonlar
- [x] Konserve (düz) → `ikonlar/konserve-duz.jpg`
- [x] Konserve (gülen balık) → `ikonlar/konserve-gulen-balik.jpg`
- [x] Yün yumağı → `ikonlar/yumak.jpg` (yünlü, ana) / `ikonlar/yumak-parlak.jpg` (yedek)
- [x] Balık kılçığı → `ikonlar/kilcik.jpg`
- [x] Süt şişesi → `ikonlar/sut.jpg`
- [x] Yükseltme ikonları: hız, taşıma, hasar, can → `ikonlar/yukselt-*.jpg`
- [x] Hazine sandığı → `ikonlar/sandik.jpg`
- [x] Kilit (kapalı alan) → `ikonlar/kilit.jpg`

## Adım 6 — Ekranlar
- [x] Menü arka planı → `sahneler/menu-arka-bahce.jpg`
- [x] Logo "Pati Kalesi" → `ekranlar/logo.jpg`
- [x] Zafer ekranı → `ekranlar/zafer.jpg`
- [x] Yenilgi ekranı → `ekranlar/yenilgi.jpg`
- [x] Yeni alan açıldı → `ekranlar/yeni-alan.jpg`
- [x] Günlük ödül → `ekranlar/gunluk-odul.jpg`
- [x] Bölüm haritası (3D, ana) → `ekranlar/harita.jpg` / çizim stili yedek → `ekranlar/harita-cizim.jpg`

## Adım 7 — Hikaye sahneleri
- [x] Açılış A (ağlayan kral, yazılı) → `sahneler/hikaye-acilis-a.jpg`
- [x] Açılış B (kılıçlı, yazısız) → `sahneler/hikaye-acilis-b-kilicli.jpg` ⭐ tercih
- [x] Bölüm 1 bitiş: bahçe kurtarıldı → `sahneler/bolum-1-son.jpg`
- [x] Bölüm 2 girişi: Mahalle Sokağı → `sahneler/bolum-2-sokak.jpg`
- [x] Bölüm 3 girişi: Balıkçı Limanı → `sahneler/bolum-3-liman.jpg`
- [x] Bölüm 4 girişi: Çiftlik (#27) → `sahneler/bolum-4-ciftlik.jpg`
- [x] Final: Kral Buldok ile yüzleşme → `sahneler/final.jpg`
- [x] Mutlu son → `sahneler/mutlu-son.jpg`

## Adım 8 — Animasyon videoları (Flow video → kareler → sprite animasyonu)
Beyaz arka plan, sabit kamera, yandan görünüş, döngülü. Videoları ben karelere bölüp arka planı silerim.
- [x] Kral Tekir — yürüme → `animasyon/kral-yurume.mp4` (22 kare döngü, 0:02.1–0:03.0; kareler: `assets/animasyon/kral-yurume/`)
- [x] Kral Tekir — kılıç saldırısı → `animasyon/kral-saldiri.mp4` (17 kare: hazırlık, kaldırma, vuruş, dönüş; 0:02.0–0:04.4; kareler: `assets/animasyon/kral-saldiri/`)
- [ ] Kral Tekir — bekleme (nefes alma) → `animasyon/kral-bekleme.mp4`
- [ ] Yumakçı — yumak fırlatma → `animasyon/yumakci-atis.mp4`
- [ ] Fare — koşma → `animasyon/fare-kosma.mp4`
- [ ] Buldok — yürüme → `animasyon/buldok-yurume.mp4`

### Ekran videoları (karelere bölünmez, ekranda doğrudan döngülü video olarak oynar)
- [ ] Hasarlı kale — alevler titrer, duman yükselir → `animasyon/kale-hasarli.mp4`
- [ ] Yıkılmış kale — toz çöker, taç parlar → `animasyon/kale-yenilgi.mp4`
- [ ] Ana kale seviye atlama — karton kaleden tahtaya dönüşüm → `animasyon/kale-yukselme.mp4`

Diğer tüm karakterler kodla canlandırılır: zıplayarak yürüme, sallanma, vuruşta büyüme, hasarda beyaz parlama, ölünce toz bulutu.

## Adım 9 — Arayüz ve açılış (#39–#50)
- [x] Uygulama ikonu (#39) → `ekranlar/uygulama-ikonu.jpg` (köşeleri doldurulmuş, iPhone için: `ekranlar/uygulama-ikonu-kare.png`)
- [x] Yükleme ekranı, dikey (#40) → `ekranlar/yukleme.jpg` (kare hali: `ekranlar/yukleme-kare.jpg`)
- [x] Ana menü arka planı, dikey (#41) → `ekranlar/menu-dikey.jpg`
- [x] Kral portreleri: mutlu, şaşkın, kararlı, üzgün (#42–#45) → `karakterler/portre-*.jpg`
- [x] Kral Buldok portresi (#46) → `dusmanlar/portre-buldok.jpg` (çizgi film hali; gerçekçi olan yedek: `dusmanlar/portre-buldok-gercekci.jpg`)
- [x] Çevrimdışı kazanç (#47) → `ekranlar/cevrimdisi.jpg`
- [x] Ahşap pencere çerçevesi (#48) → `ekranlar/panel-ahsap.jpg`
- [x] Üç yıldız (#49) → `ikonlar/yildizlar.jpg`
- [x] Dokun işareti (#50) → `ikonlar/dokun-pati-2.jpg` (pelerinli), arka planı silinmiş hali: `ikonlar/dokun-pati-kesilmis.png`

Kodla yapılacaklar (görsel gerekmez): butonlar, can/ilerleme barları, sayılar, joystick, yazılar, ayarlar menüsü, ses/müzik düğmeleri, geçiş efektleri.

---

## Prototip görünüm
- [x] v1 ekran taslağı (dikey telefon) → `docs/prototip/prototip-v1.jpg`
- [x] Gerçek parçalarla kurulan sahne (taş kale, doku zemin) → `docs/prototip/sahne-tas-v1.jpg`

## Aşama 2 (yardımcılar, tarla, üretim, işçiler, yeni bölgeler)
Promptlar: [ASAMA-2-PROMPTLAR.md](ASAMA-2-PROMPTLAR.md)
- [x] #54–#61 yeni karakterler (toplayici, ciftci, oduncu, madenci, balikci, sutcu, at, inek)
- [x] #62–#71 ikonlar (havuc, marul, odun, tas, balik, peynir, yogurt, sut-kovasi, tohum, uretim-saati)
- [x] #72–#80 bina kartları (yapilar/: tarla, pazar-at-arabasi, ahir, suthane, peynir-yogurt-atolyesi, odun-kampi, tas-ocagi, balikci-iskelesi, yardimci-evi)
- [x] #81–#83 harita ve bölgeler (ekranlar/harita-krallik, sahneler/bolge-gol, sahneler/bolge-dag-maden)
- [x] #84–#86 olay ekranları (sahneler/kapi-kirildi, bol-hasat, yardimcilar-isbasinda)
