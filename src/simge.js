// v145: yazılardaki emojiler oyunun kendi simgeleriyle gösterilir (img/sim). Bütün telefonlarda aynı görünür.
const E = { '🪨': 'tas', '🎯': 'hedef', '↩': 'donus', '🕸': 'ag', '🦁': 'aslan', '🏹': 'okyagmur', '💣': 'bomba', '💚': 'sifa', '🌱': 'filiz', '☀': 'gunes', '🍂': 'yaprak', '❄': 'kar', '🌤': 'acik', '🌧': 'yagmur', '🌨': 'karli', '🌙': 'ay',
  '👑': 'tac', '🎉': 'parti', '🎊': 'parti', '💰': 'kese', '⚖': 'terazi', '📦': 'sandik', '🔨': 'cekic', '🏪': 'tezgah', '🐫': 'deve', '🏆': 'kupa', '🏗': 'vinc', '📜': 'ferman', '🎓': 'kep', '⛵': 'gemi', '📖': 'kitap', '🪙': 'para', '📈': 'grafik', '📊': 'grafik',
  '😺': 'mutlu', '😸': 'mutlu', '🐱': 'mutlu', '😻': 'ask', '😿': 'uzgun', '😾': 'kizgin', '😴': 'uyku', '🥇': 'altin', '🏅': 'altin', '🥈': 'gumus', '🥉': 'bronz', '🍞': 'ekmek', '🍯': 'bal', '🧺': 'sepet', '🧪': 'iksir', '✉': 'mektup', '🎒': 'canta', '🩹': 'sargi', '🛠': 'alet', '🔧': 'alet',
  '⭐': 'yildiz', '✅': 'tamam', '❌': 'carpi', '⏳': 'saat', '⏱': 'saat', '🔒': 'kilit', '❤': 'kalp', '🔔': 'zil', '🗺': 'harita', '🐾': 'pati', '🛡': 'kalkan', '⚔': 'kilic', '⚙': 'carki', '🧶': 'yumak', '🎁': 'hediye', '🔑': 'anahtar', '🗝': 'anahtar', '💎': 'kristal', '🏰': 'kale', '🗼': 'kule', '🎣': 'olta' };
const RE = new RegExp(`(${Object.keys(E).join('|')})\\uFE0F?( ?)`, 'gu');
const cevir = (t) => { RE.lastIndex = 0; if (!RE.test(t)) return t; RE.lastIndex = 0; const s = t.replace(RE, (m, k, b) => `<s-m k="${E[k]}" aria-hidden="true"></s-m>${b && '&nbsp;'}`); return t.replace(RE, '').trim() ? `<s-t>${s}</s-t>` : s; };
// hazır HTML: yalnız etiketlerin arasındaki yazı değişir (aria-label, title gibi yerler aynı kalır)
export const sim = (h) => (typeof h === 'string' ? h.replace(/(^|>)([^<]+)/g, (m, a, t) => a + cevir(t)) : h);
// düz yazı: önce güvenli hale getirilir; aynı yazı tekrar yazılmaz
export const simYaz = (el, t) => { t = String(t ?? ''); if (el._y === t && el.firstChild) return; el._y = t; const g = t.replace(/&/g, '&amp;').replace(/</g, '&lt;'), h = cevir(g); if (h === g) el.textContent = t; else el.innerHTML = h; };
export const SIMGELER = [...new Set(Object.values(E))];
