// v184: Şans çarkının ödülleri ve kuralları (çizim yok; testler/cark.mjs dener). Çarkta konserve çıkmaz: hepsi hızlandırma, sandık anahtarı, parça, kart, iksir, altın.
const kat = (c) => (c <= 10 ? 1 : 1 + (c - 10) * .2); // economy.js odulKat ile aynı (oradan alınırsa dosyalar birbirini bekler)
export const CARK_GARANTI = 10, CARK_HAK = 3; // 10. çevirmede büyük ödül kesin; günde 1 bedava + 3 konserveli
export const CARK_RENK = ['#3a9ae8', '#f05a86', '#ffb020', '#6cc040', '#f07a30', '#9a62e0', '#e03a48', '#20b8a8']; // Blender'daki dilim renkleriyle aynı sıra
// c: kale seviyesi. Kart albümü ya da ocak açılmadıysa o dilimde başka değerli ödül durur
export function carkOdul(c, kart = true, ocak = true) {
  const n = (v) => Math.round(v * (1 + (Math.max(1, c) - 1) * .05)), iki = c >= 15 ? 2 : 1;
  return [
    { ad: 'Hızlandırma', w: 18, r: { h60: n(2) } },
    { ad: 'Kahraman parçası', w: 14, r: { parca: n(8) } },
    { ad: 'Kraliyet hazinesi', w: 5, big: 1, r: { h60: n(5), parca: n(12), anahtar: n(3), ...(kart ? { kart: 3 } : {}) } },
    { ad: 'İksir takımı', w: 13, r: { ib: iki, ic: iki } },
    ocak ? { ad: 'Kraliyet altını', w: 13, r: { altin: n(8) } } : { ad: 'Kristal', w: 13, r: { kristal: n(15) } },
    kart ? { ad: 'Kart paketi', w: 14, r: { kart: iki } } : { ad: 'Bol parça', w: 14, r: { parca: 10 } },
    { ad: 'Büyük hızlandırma', w: 9, big: 1, r: { h60: n(8) } },
    { ad: 'Altın anahtar', w: 14, r: { anahtar: n(2) } },
  ];
}
export const carkFiyat = (c, n) => ({ konserve: Math.round(200 * c * kat(c) * (n + 1)) });
