// Çevrimdışı çalışsın diye oyun dosyalarını önbelleğe alır.
// Yeni sürüm yayınlanınca SURUM değişir, eski önbellek silinir.
const SURUM = 'pk-v144b';
const DOSYALAR = [
  './', 'index.html', 'css/style.css', 'lib/three.module.min.js',
  'src/main.js', 'src/save.js', 'src/cloud.js', 'src/firebase-config.js', 'src/game.js', 'src/world.js', 'src/models.js', 'src/fx.js', 'src/efekt.js', 'src/savasSahne.js', 'src/carsi.js', 'src/denge.js', 'src/komutan.js', 'src/islev.js', 'src/oyunlar.js', 'src/sef.js', 'src/grafik.js', 'src/avm.js', 'src/audio.js', 'src/data.js', 'src/economy.js', 'src/kingdom.js', 'src/buildings3d.js', 'src/panels.js', 'src/gather.js', 'src/army.js', 'src/visitors.js', 'src/extras.js', 'src/levels.js', 'src/patrol.js', 'src/yenilik.js', 'src/sahne.js', 'src/ekonomi2.js', 'src/savas2.js', 'src/kilavuz.js', 'src/sezon.js', 'src/binalar2.js', 'src/online.js', 'src/zeka.js', 'src/arastirma.js', 'src/yumakOyun.js',
  'img/cim.jpg', 'img/toprak.jpg', 'img/konserve.png', 'img/kilcik.png', 'img/yumak.png', 'img/logo.png', 'img/menu.jpg', 'img/yukleme.jpg',
  'img/panel.png', 'img/pati.png', 'img/zafer.jpg', 'img/yenilgi.jpg', 'img/kale-karton.jpg', 'img/kale-tahta.jpg', 'img/kale-tas.jpg',
  'img/portre-mutlu.jpg', 'img/portre-saskin.jpg', 'img/portre-kararli.jpg', 'img/portre-uzgun.jpg', 'img/gunluk.jpg', 'img/yeni-alan.jpg',
  'img/icon-180.png', 'img/icon-192.png', 'img/icon-512.png', 'manifest.webmanifest',
];
// v125: GitHub Pages "Rate limit exceeded" hatası yüzünden istek sayısı azaltıldı.
// Eskiden her açılışta yüzlerce resim ve dosya yeniden soruluyordu. Artık:
// - kurulumda sadece giriş sayfası önbelleğe alınır (gerisi oynarken bir kez alınır)
// - resim, video, ses ve ?v= sürümlü kod dosyaları önce önbellekten gelir (ağa hiç gitmez)
// - sadece sayfanın kendisi ve sürüm dosyası her seferinde ağdan sorulur
const ILK = ['./', 'index.html', 'manifest.webmanifest'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(SURUM).then((c) => c.addAll(ILK)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== SURUM && !k.startsWith('pk-medya')).map((k) => caches.delete(k))))); self.clients.claim(); });
const MEDYA = 'pk-medya-1';
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // Firebase vb. dış adreslere karışma
  if (/\.(mp4|webm)$/i.test(u.pathname)) return; // video: iPhone parça parça (Range) ister, tarayıcıya bırak
  const yol = u.pathname, medya = /\.(jpe?g|png|webp|gif|mp4|webm|mp3|ogg|wav|glb)$/i.test(yol), surumlu = u.searchParams.has('v') || /\/lib\//.test(yol);
  if (medya || surumlu) {
    // medya: sürümsüz resimler aynı adla değişebildiği için kendi önbelleği sürüme göre değil, 1 gün yaşar
    const ad = medya && !surumlu ? MEDYA : SURUM;
    e.respondWith(caches.open(ad).then(async (c) => {
      const h = await c.match(e.request);
      const al = async () => { const r = await fetch(e.request); if (r.ok) { const b = await r.clone().blob(); const hd = new Headers(r.headers); hd.set('x-pk-t', String(Date.now())); await c.put(e.request, new Response(b, { status: r.status, headers: hd })).catch(() => {}); } return r; };
      // v145: eldeki resim hemen gösterilir; 3 günden eskiyse arkada yenilenir. Sunucu hata verirse (429) eski kopya kalır
      if (h) { const t = +(h.headers.get('x-pk-t') || 0); if (medya && !surumlu && Date.now() - t > 3 * 86400e3) e.waitUntil(al().catch(() => {})); return h; }
      try { const r = await al(); if (r.ok) return r; return (await caches.match(e.request, { ignoreSearch: true })) || r; }
      catch { return (await caches.match(e.request, { ignoreSearch: true })) || Response.error(); }
    }));
    return;
  }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) { const c = r.clone(); caches.open(SURUM).then((ca) => ca.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
