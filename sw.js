// Çevrimdışı çalışsın diye oyun dosyalarını önbelleğe alır.
// Yeni sürüm yayınlanınca SURUM değişir, eski önbellek silinir.
const SURUM = 'pk-v117b';
const DOSYALAR = [
  './', 'index.html', 'css/style.css', 'lib/three.module.min.js',
  'src/main.js', 'src/save.js', 'src/cloud.js', 'src/firebase-config.js', 'src/game.js', 'src/world.js', 'src/models.js', 'src/fx.js', 'src/efekt.js', 'src/savasSahne.js', 'src/audio.js', 'src/data.js', 'src/economy.js', 'src/kingdom.js', 'src/buildings3d.js', 'src/panels.js', 'src/gather.js', 'src/army.js', 'src/visitors.js', 'src/extras.js', 'src/levels.js', 'src/patrol.js', 'src/yenilik.js', 'src/sahne.js', 'src/ekonomi2.js', 'src/savas2.js', 'src/kilavuz.js', 'src/sezon.js', 'src/binalar2.js',
  'img/cim.jpg', 'img/toprak.jpg', 'img/konserve.png', 'img/kilcik.png', 'img/yumak.png', 'img/logo.png', 'img/menu.jpg', 'img/yukleme.jpg',
  'img/panel.png', 'img/pati.png', 'img/zafer.jpg', 'img/yenilgi.jpg', 'img/kale-karton.jpg', 'img/kale-tahta.jpg', 'img/kale-tas.jpg',
  'img/portre-mutlu.jpg', 'img/portre-saskin.jpg', 'img/portre-kararli.jpg', 'img/portre-uzgun.jpg', 'img/gunluk.jpg', 'img/yeni-alan.jpg',
  'img/icon-180.png', 'img/icon-192.png', 'img/icon-512.png', 'manifest.webmanifest',
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(SURUM).then((c) => c.addAll(DOSYALAR.map((u) => new Request(u, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== SURUM).map((k) => caches.delete(k))))); self.clients.claim(); });
// Önce ağdan dene (tarayıcı önbelleğini atlayıp güncel sürümü al), olmazsa önbellekten ver
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; // Firebase vb. dış adreslere karışma
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { const c = r.clone(); caches.open(SURUM).then((ca) => ca.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
