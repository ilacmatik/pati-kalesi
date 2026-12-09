# Firebase kurulumu (bir kez yapılır)

Oyunun kodu hazır. Bu adımlar bitince hesaplar ve ilerleme buluta kaydedilir: telefon değişse de kaybolmaz.

1. https://console.firebase.google.com → **Proje ekle** → adı `pati-kalesi` → Google Analytics **kapalı** → Oluştur.
2. Sol menü **Derleme (Build) → Authentication → Başlayın** → **Oturum açma yöntemi** sekmesi → **E-posta/Şifre** → Etkinleştir → Kaydet.
   (Oyuncu e-posta yazmaz; oyun kullanıcı adını arka planda `ad@oyuncu.patikalesi.app` biçimine çevirir.)
3. **Authentication → Ayarlar → Yetkili alanlar** → **Alan ekle** → `ilacmatik.github.io`.
4. **Derleme → Firestore Database → Veritabanı oluştur** → konum `eur3 (europe-west)` → **Üretim modunda başlat**.
5. Firestore → **Kurallar** sekmesi → içeriği bu depodaki `firestore.rules` dosyasıyla değiştir → **Yayınla**.
6. Sol üstte dişli → **Proje ayarları** → aşağıda **Uygulamalarınız** → **</>** (Web) → takma ad `pati-kalesi-web` → Hosting işaretleme → **Uygulamayı kaydet**.
7. Çıkan `firebaseConfig = { ... }` bloğunu kopyalayıp Claude'a gönder. `src/firebase-config.js` dosyasına yazılacak.

Not: `firebaseConfig` bilgileri gizli değildir (her web sitesinin sayfasında görünür). Güvenliği 5. adımdaki kurallar sağlar: her oyuncu yalnızca kendi kaydını okuyup yazabilir.

## Veri yapısı
`oyuncular/{uid}`: `name, best, won, tutorialDone, kills, games, checkpoint, lastDaily, streak, bonus, created, updated, v`

`v` kayıt sürümüdür. Oyun güncellenince `src/save.js` içindeki `migrate()` eski kayıtları bozmadan yeni biçime çevirir.
