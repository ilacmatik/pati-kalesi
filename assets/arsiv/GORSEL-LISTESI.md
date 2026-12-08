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
- [ ] Yavru kedi müşteri, 2–3 farklı renk daha → `karakterler/yavru-2.jpg` …

## Adım 2 — Düşmanlar
- [x] Mızraklı fare → `dusmanlar/fare-mizrakci.jpg` (temel düşman)
- [x] Kılıçlı fare → `dusmanlar/fare-kilicli.jpg` (hızlı düşman)
- [x] Buldok, madalyalı → `dusmanlar/buldok-komutan-madalyali.jpg` (boss: Kral Buldok)
- [x] Buldok, kolyeli → `dusmanlar/buldok-kolyeli.jpg` (güçlü köpek askeri)
- [x] Fare kaptanı (mini boss, göz bantlı, çatallı) → `dusmanlar/fare-kaptan.jpg`
- [x] Sokak köpeği (orta boy, hızlı, bandanalı) → `dusmanlar/sokak-kopegi.jpg`

## Adım 3 — Kale gelişim aşamaları (aynı açı, aynı bahçe)
Stil: izometrik diorama (kare çim parçası, açık krem arka plan). Her seviyede bir önceki seviye Ingredients olarak eklenir.
İlk deneme (gerçekçi, alt açı, kullanılmadı): `kale/kale-0-deneme-1-gercekci.jpg` — hikaye sahnesi olarak kullanılabilir.
- [x] Seviye 0: Yıkık karton kulübe (diorama stili) ⭐ referans → `kale/kale-0-yikik.jpg`
- [ ] Seviye 1: Karton kutu kale → `kale/kale-1-karton.jpg`
- [ ] Seviye 2: Tahta çitli kale → `kale/kale-2-tahta.jpg`
- [ ] Seviye 3: Taş surlu kale → `kale/kale-3-tas.jpg`
- [ ] Seviye 4: Bayraklı büyük kale → `kale/kale-4-tam.jpg`
- [ ] Hasarlı kale (saldırı altında) → `kale/kale-hasarli.jpg`
- [ ] Yıkılmış kale (yenilgi) → `kale/kale-yenilgi.jpg`

## Adım 4 — Yapılar
- [ ] Yumak kulesi seviye 1-2-3 → `yapilar/kule-1.jpg` …
- [ ] Kapı: karton / tahta / taş → `yapilar/kapi-1.jpg` …
- [ ] Satış tezgahı → `yapilar/tezgah.jpg`
- [ ] Balık deposu → `yapilar/depo.jpg`

## Adım 5 — İkonlar
- [x] Konserve (düz) → `ikonlar/konserve-duz.jpg`
- [x] Konserve (gülen balık) → `ikonlar/konserve-gulen-balik.jpg`
- [ ] Yün yumağı → `ikonlar/yumak.jpg`
- [ ] Balık kılçığı → `ikonlar/kilcik.jpg`
- [ ] Süt şişesi → `ikonlar/sut.jpg`
- [ ] Yükseltme ikonları: hız, taşıma, hasar, can → `ikonlar/yukselt-*.jpg`
- [ ] Hazine sandığı → `ikonlar/sandik.jpg`
- [ ] Kilit (kapalı alan) → `ikonlar/kilit.jpg`

## Adım 6 — Ekranlar
- [x] Menü arka planı → `sahneler/menu-arka-bahce.jpg`
- [ ] Logo "Pati Kalesi" → `ekranlar/logo.jpg`
- [ ] Zafer ekranı (dalga kazanıldı) → `ekranlar/zafer.jpg`
- [ ] Yenilgi ekranı (kale düştü) → `ekranlar/yenilgi.jpg`
- [ ] Seviye atladı / yeni alan açıldı → `ekranlar/seviye.jpg`
- [ ] Günlük ödül → `ekranlar/gunluk-odul.jpg`
- [ ] Bölüm haritası (5 bölge) → `ekranlar/harita.jpg`

## Adım 7 — Hikaye sahneleri
- [x] Açılış A (ağlayan kral, yazılı) → `sahneler/hikaye-acilis-a.jpg`
- [x] Açılış B (kılıçlı, yazısız) → `sahneler/hikaye-acilis-b-kilicli.jpg` ⭐ tercih
- [ ] Bölüm 1 bitiş: bahçe kurtarıldı → `sahneler/bolum-1-son.jpg`
- [ ] Bölüm 2–4 girişleri (sokak, liman, çiftlik) → `sahneler/bolum-2-giris.jpg` …
- [ ] Final: Kral Buldok ile yüzleşme → `sahneler/final.jpg`
- [ ] Mutlu son → `sahneler/mutlu-son.jpg`

## Adım 8 — Animasyon videoları (Flow video → kareler → sprite animasyonu)
Beyaz arka plan, sabit kamera, yandan görünüş, döngülü. Videoları ben karelere bölüp arka planı silerim.
- [ ] Kral Tekir — yürüme → `animasyon/kral-yurume.mp4`
- [ ] Kral Tekir — kılıç saldırısı → `animasyon/kral-saldiri.mp4`
- [ ] Kral Tekir — bekleme (nefes alma) → `animasyon/kral-bekleme.mp4`
- [ ] Yumakçı — yumak fırlatma → `animasyon/yumakci-atis.mp4`
- [ ] Fare — koşma → `animasyon/fare-kosma.mp4`
- [ ] Buldok — yürüme → `animasyon/buldok-yurume.mp4`

Diğer tüm karakterler kodla canlandırılır: zıplayarak yürüme, sallanma, vuruşta büyüme, hasarda beyaz parlama, ölünce toz bulutu.

---

## Prototip görünüm
- [x] v1 ekran taslağı (dikey telefon) → `docs/prototip/prototip-v1.jpg`
