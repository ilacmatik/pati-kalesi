// Pati Kalesi 2 — yeni harita düzeni (kale güneyde denize yaslı, U şeklinde sur, üç kapı).
// Oyunun bina listesi (tür + seviye) aynen kullanılır; her bina kendi mahallesinde boş bir yere oturur.
// Sonradan asıl oyuna bağlanırken yalnızca bu dosyadaki yerleşim oyunun SLOTS'unun yerini alacak.

export const YARI = 85;                       // harita -85…85
export const kiyi = (x) => 47.5 + Math.sin(x * .11) * 1.1 + Math.sin(x * .045 + 1) * 1.5; // deniz kıyısı (z)
export const SUR = { x0: -40, x1: 40, z0: -12, z1: 45 };   // surun iç sınırı; güneyi deniz
export const KAPI = { n: [0, -12], w: [-40, 22], e: [40, 22] };
export const KALE = { x: 0, z: 33 };
export const GOL = { x: -60, z: -10, rx: 11, rz: 7.5 };

// yollar: [nokta listesi, genişlik, tür]  tür: 'toprak' | 'tas'
export const YOLLAR = [
  // dışarıdan kapılara gelen yollar (düşmanlar da bunları kullanır); uçları sise girer
  [[[2, -88], [-5, -66], [6, -46], [-2, -28], [0, -12]], 3.4, 'toprak'],
  [[[-88, 12], [-70, 20], [-56, 17], [-40, 22]], 3.2, 'toprak'],
  [[[88, 6], [70, 15], [56, 12], [40, 22]], 3.2, 'toprak'],
  // sur içi: kapılardan kaleye taş caddeler, ara sokaklar
  [[[0, -12], [0, 6], [0, 20], [0, 25]], 3.2, 'tas'],
  [[[-40, 22], [-26, 22], [-16, 26], [-10, 30]], 2.6, 'tas'],
  [[[40, 22], [26, 22], [16, 26], [10, 30]], 2.6, 'tas'],
  [[[-37, 6], [-18, 6], [0, 6], [18, 6], [37, 6]], 2.2, 'toprak'],
  // dış patikalar: göle, madene, ormana
  [[[-48, 20.5], [-53, 10], [-55, 1]], 1.8, 'toprak'],
  [[[0, -24], [18, -28], [36, -34], [48, -40]], 1.8, 'toprak'],
];

// mahalleler: [x0, x1, z0, z1]
const MAH = {
  asker: { kutu: [-35, 35, -6.5, 2.5], ara: 6.4 },
  ciftlik: { kutu: [-37, -6, 8.5, 14], ara: 6.2 },
  tarla: { kutu: [-37, -12, 26, 43], ara: 0 },
  zanaat: { kutu: [6, 37, 9, 20], ara: 6.2 },
  koy: { kutu: [-38, -12, 33.5, 44], ara: 4.4 },
  koy2: { kutu: [-11, -1, 40, 44.5], ara: 4.4 },
  carsi: { kutu: [13, 37, 25, 43], ara: 5.8 },
};
const TUR = {
  kisla: 'asker', okcu: 'asker', topcu: 'asker', akademi: 'asker', revir: 'asker', zindan: 'asker', talimhane: 'asker', gozcu: 'asker', kusatma: 'asker', gozlem: 'asker',
  ahir: 'ciftlik', kumes: 'ciftlik', arici: 'ciftlik', bag: 'ciftlik', meyve: 'ciftlik', yardimci: 'ciftlik',
  suthane: 'zanaat', firin: 'zanaat', degirmen: 'zanaat', kasap: 'zanaat', kereste: 'zanaat', tugla: 'zanaat', demirci: 'zanaat', terzi: 'zanaat', cay: 'zanaat', iksir: 'zanaat',
  kedievi: 'koy', depo: 'carsi', pazar: 'carsi', banka: 'carsi', hamam: 'carsi', postane: 'carsi', kervansaray: 'carsi', vergid: 'carsi', salon: 'carsi', anit: 'carsi',
};
// sur dışındaki sabit yerler
const DIS = {
  oduncu: [[-48, 32], [-50, 40], [-56, 28]], tasocagi: [[52, -30], [58, -22]], demir: [[44, -44], [62, -40]], kmaden: [[64, -60]],
  balikci: [[-54, 4], [-68, -1]], liman: [[-22, 46.5], [24, 46.5]],
};
// kuleler: kapı yanları ve sur boyunca
export const KULE_YER = [[-6, -12], [6, -12], [-40, 15.5], [-40, 28.5], [40, 15.5], [40, 28.5], [-22, -12], [22, -12], [-40, 2], [40, 2], [-40, 38], [40, 38], [-32, -12], [32, -12]];

function yolaUzak(x, z, r) {
  for (const [p, g] of YOLLAR) for (let i = 0; i < p.length - 1; i++) {
    const [ax, az] = p[i], [bx, bz] = p[i + 1], dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l));
    if (Math.hypot(x - ax - dx * t, z - az - dz * t) < g / 2 + r) return false;
  }
  return true;
}

// binaları yerleştir: dönen liste {t, lv, x, z, ...}
export function yerlestir(bld) {
  const out = [], dolu = [];
  const surdan = (x, z, r) => z - SUR.z0 > r + 1.6 && x - SUR.x0 > r + 1.6 && SUR.x1 - x > r + 1.6 && Object.values(KAPI).every(([a, c]) => Math.hypot(x - a, z - c) > r + 6);
  const bos = (x, z, r) => (x < SUR.x0 || x > SUR.x1 || surdan(x, z, r)) && yolaUzak(x, z, r) && dolu.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r) && Math.hypot(x - KALE.x, z - KALE.z) > 12 + r;
  const sira = [...bld].sort((a, b) => (a.t === 'kedievi') - (b.t === 'kedievi') || a.t.localeCompare(b.t) || a.id - b.id);
  const tarlalar = sira.filter((b) => b.t === 'tarla'), kuleler = sira.filter((b) => b.t === 'kule');
  const sayac = {};
  for (const b of sira) {
    if (b.t === 'tarla' || b.t === 'kule' || b.t === 'surlar') continue;
    if (DIS[b.t]) { const i = (sayac[b.t] = (sayac[b.t] || 0) + 1) - 1, p = DIS[b.t][i % DIS[b.t].length]; out.push({ ...b, x: p[0] + (i >= DIS[b.t].length ? 5 : 0), z: p[1], dis: true }); continue; }
    const ana = TUR[b.t] || 'carsi', r = b.t === 'kedievi' ? 1.85 : 2.7;
    const sirayla = ana === 'koy' ? ['koy', 'koy2', 'carsi', 'zanaat'] : [ana, 'carsi', 'zanaat', 'asker', 'ciftlik'];
    let yer = null;
    for (const mk of sirayla) { const [x0, x1, z0, z1] = MAH[mk].kutu;
      for (let z = z0; z <= z1 && !yer; z += 1.1) for (let x = x0; x <= x1; x += 1.1) if (bos(x, z, r)) { yer = [x, z]; break; }
      if (yer) break; }
    if (!yer) yer = [-60 + Math.random() * 20, 30 + Math.random() * 10];
    if (b.t === 'kedievi') { yer[0] += (Math.random() - .5) * .9; yer[1] += (Math.random() - .5) * .7; }
    dolu.push([yer[0], yer[1], r + (b.t === 'kedievi' ? .35 : 0)]); out.push({ ...b, x: yer[0], z: yer[1] });
  }
  // tarlalar: çiftlik mahallesinin güneyinde düzenli parseller (5.4 × 4.2)
  const aday = [];
  for (let z = 18.5; z <= 31; z += 5) for (let x = -35.5; x <= -8; x += 5.6) aday.push([x, z]);
  for (let z = 30; z <= 44; z += 4.7) for (let x = -50; x >= -74; x -= 5.8) aday.push([x, z]);
  let k = 0;
  for (const [x, z] of aday) { if (k >= tarlalar.length) break; if (!bos(x, z, 2.2)) continue; dolu.push([x, z, 2.4]); out.push({ ...tarlalar[k++], x, z, dis: x < -40 }); }
  kuleler.forEach((b, i) => { const p = KULE_YER[i % KULE_YER.length]; out.push({ ...b, x: p[0], z: p[1], sur: true }); });
  return out;
}
