// v166: bina yerleşimi kuralları (saf hesap, çizim yok; testler/yerlesim.mjs dener).
// Zemin kare kare. w.konum: { 'firin:0': [x, z, dönem] } = oyuncunun taşıdığı binalar; yazılı olmayan bina ilk yerindedir.
// Kurulmamış binanın yeri kapatılabilir: kurulurken en yakın uygun kareye geçer. Taşıma ancak kalan bütün binalara yer kalıyorsa olur.
import { GAR_YER, RAY, GAR_YOL, MERA, MEYDAN, SLOTS, slotXZ, B, REGIONS, ESER_YERI, ESER_BOY, OYUN_YERI, AKV_YERLER, KEEP_BUYUK } from './data.js?v=198';
import { LV } from './levels.js?v=198';
import { susYer } from './sezon.js?v=198';

// ---- yollar (world.js bunları çizer, düşman, kervan ve ziyaretçi bunlardan yürür) ----
export const KALE_ALAN = [{ x0: -9.5, x1: 9.5, z0: -8.5, z1: 7 }, { x0: -12, x1: 12, z0: -11, z1: 7 }, { x0: -14, x1: 14, z0: -13.5, z1: 7 }, { x0: -14, x1: 17.5, z0: -17.5, z1: 7 }];
export const DUSMAN_YOL = { n: [[5, -46], [8, -38], [3, -31], [7, -24], [3, -17]], e: [[36, 5], [29, -2], [23, 3], [17, -2]], w: [[-38, -7], [-31, 0], [-24, -6], [-17, -1]] };
// v175: düşman yollarının haritanın yeni kenarlarına uzanan devamı (yalnız görüntü; düşman eski yerinden çıkar, savaş dengesi aynı)
export const DIS_YOL = { n: [[5, -46], [2, -54], [8, -63], [4, -73], [9, -84], [6, -102]], e: [[36, 5], [43, 6], [50, 1], [58, 4], [80, 0]], w: [[-38, -7], [-45, -5], [-52, -10], [-60, -6], [-80, -9]] };
export const YAVRU_YOL = [[-6, 6.0], [-6, 7.9], [-7.2, 9.2], [-9, 11.4], [-11.6, 15], [-14.6, 19.6], [-18, 23.2]];
export const PATIKA = [[.5, 7.2], [-.2, 10], [-2.5, 14], [-3.8, 19], [-3.2, 23.6], [-1.2, 27.2], [4.5, 28.8]];
export const PAZAR_YOL = (() => { const p = []; for (let x = 4.5; x <= 78; x += 3) p.push([x, 28.8 + (Math.min(x, 38) - 4) * .05 - Math.max(0, x - 38) * .07 + Math.sin(x * .4) * .4]); return p; })();
export const kapiDis = (yon, i) => { const F = KALE_ALAN[i], gz = Math.round((F.z0 + 7) / 2); return yon === 'n' ? [2, F.z0 - 1.5] : yon === 'e' ? [F.x1 + 1.5, gz] : [F.x0 - 1.5, gz]; };
const egri = (P) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c; for (let t = 0; t <= 1; t += .05) o.push([0, 1].map((k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); } return o; };
const dusman = KALE_ALAN.flatMap((F, i) => ['n', 'e', 'w'].flatMap((y) => egri([...DUSMAN_YOL[y].filter(([x, z]) => !(x > F.x0 - 1.5 && x < F.x1 + 1.5 && z > F.z0 - 1.5 && z < F.z1 + 1.5)), kapiDis(y, i)])));
// [noktalar, binanın kenarı ile yolun ortası arasında kalması gereken boşluk, neden]
// (x, z) noktasının en yakın yola uzaklığı; i verilirse yalnız düşman/kervan yolu
const HEPYOL = () => (yolUzak.L ??= YOLLAR.flatMap((y) => y[0].filter((_, k) => k % 3 === 0)));
export function yolUzak(x, z) { let d = 1e9; for (const q of HEPYOL()) { const a = Math.abs(q[0] - x); if (a > d) continue; const u = Math.hypot(q[0] - x, q[1] - z); if (u < d) d = u; } return d; }
const YOLLAR = [[dusman, 2, 'Düşmanın geldiği yolu daraltır'], [Object.values(DIS_YOL).flatMap(egri), 2, 'Düşmanın geldiği yolu daraltır'], [egri(PAZAR_YOL), 1, 'Pazar arabasının yolunu kapatır'], [egri(RAY), 1.6, 'Tren yolunu kapatır'], [egri(GAR_YOL.slice(1)), .9, 'Gara giden yolu kapatır'], [egri(PATIKA), .7, 'Güney kapısının yolunu kapatır'], [egri(YAVRU_YOL), .7, 'Yavru kedilerin yolunu kapatır']];

// ---- gruplar: bina yalnız kendi grubunun yerlerine gidebilir ----
export const ASKERI = ['kisla', 'okcu', 'topcu', 'revir', 'salon', 'zindan', 'surlar', 'talimhane', 'kusatma', 'gozcu', 'karakol'];
const SIVIL = ['suthane', 'firin', 'kasap', 'degirmen', 'kumes', 'arici', 'bag', 'meyve', 'cay', 'tugla', 'cam', 'kuyumcu', 'cini', 'demirci', 'anit', 'akademi', 'banka', 'iksir', 'vergid', 'hamam', 'kervansaray', 'terzi', 'postane', 'tarla', 'ahir'];
const KENDI = ['kule', 'pazar', 'oduncu', 'tasocagi', 'balikci']; // işini yaptığı yere bağlı: yalnız kendi yerleri arasında
export const grup = (t) => (ASKERI.includes(t) ? 'askeri' : SIVIL.includes(t) ? 'sivil' : t === 'kedievi' || t === 'yardimci' ? 'kale' : KENDI.includes(t) ? t : null);
export const SABIT_NEDEN = { gozlem: 'Gözlemevi denizdeki kayalığında kalır', balikci: 'Balıkçı suyun kenarında kalmalı', depo: 'Depo yerinde kalır: savunma ve taşıma ona göre kurulu', liman: 'Liman denizden ayrılamaz', demir: 'Demir Madeni dağdan ayrılamaz', kmaden: 'Kristal Madeni mağaradan ayrılamaz', kereste: 'Kereste binası ormandan ayrılamaz' };
const CIFTLIK = ['tarla', 'ahir', 'bag', 'kumes']; // hayvan ve ekin düşman yolunun oradaki kuzey çarşısına gitmez

export const BOY = { oyunevi: 1.6, gar: 1.6, kereste: 1.9, demirci: 1.3, tugla: 1.2, cam: 1.2, kuyumcu: 1.3, cini: 1.3, degirmen: 1.7, kumes: 1.2, cay: 1.4, meyve: 1.4, surlar: 1.3, talimhane: 1.3, gozcu: 1.1, karakol: 1.75, kusatma: 1.3, vergid: 1.3, hamam: 1.3, kervansaray: 2.6, terzi: 1.2, postane: 1.2, arici: 1.9, bag: 1.6, kasap: 1.3, gozlem: 1.3, kedievi: .95, depo: 2, oduncu: 1.3, tasocagi: 1.4, balikci: 1.2, tarla: 1.8, pazar: 1.25, ahir: 1.6, suthane: 1.3, yardimci: 1.1, kule: .8, demir: 1.4, kisla: 1.6, okcu: 1.6, topcu: 1.5, akademi: 2.45, revir: 1.3, salon: 1.9, zindan: 1.2, firin: 1.3, iksir: 1.2, anit: 1.75, banka: 1.4, liman: 1.6, kmaden: 1.4 };

const ARA = .9; // iki bina arasında kral ve işçiler geçebilsin
const uz = (ax, az, b) => Math.hypot(ax - b[0], az - b[1]), donem = (w) => ((w?.castle || 1) >= 4 ? 1 : 0), icGrup = (g) => g === 'kale' || g === 'kule', acik = (w, r) => (w.regions || []).includes(r);
export const kimlik = (b) => `${b.t}:${b.slot}`;
// binanın haritadaki yeri: her yer bunu sorar. Sur içindekilerin yeri Büyük Kale'de baştan düzenlendiği için o döneme aittir
export function yerXZ(w, t, i) { const k = w?.konum?.[`${t}:${i}`]; return k && (!icGrup(grup(t)) || k[2] === donem(w)) ? [k[0], k[1]] : slotXZ(t, i, w?.castle || 1); }
// oyunun bildirdiği sabit nesneler (kaya, çalı, göl kıyısı): [x, z, yarıçap]
let ENGEL = []; export const engelYaz = (L) => { ENGEL = L; };
const SABITLER = Object.entries(SLOTS).flatMap(([t, L]) => (grup(t) && t !== 'balikci' ? [] : L.map((s, i) => [t, i])));
const elips = (x, z, cx, cz, rx, rz) => ((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2 < 1;
const cizgiUz = (x, z, [ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - ax - dx * k, z - az - dz * k); };

// yalnız zemine bakar (öteki binalar hariç): boş yazı = uygun
export function zemin(w, t, x, z, dogal = true) {
  const g = grup(t), r = BOY[t] || 1.3, kale = w.castle || 1; if (!g) return SABIT_NEDEN[t] || 'Bu bina taşınamaz';
  // oyunun kendi hazırladığı yerler aynı boydaki binaya her zaman uygundur
  if (dogal) for (const ht in SLOTS) { if (grup(ht) !== g || (BOY[ht] || 1.3) < r - .05) continue; const L = SLOTS[ht]; for (let i = 0; i < L.length; i++) { const S = L[i], q = slotXZ(ht, i, kale); if (Math.abs(q[0] - x) < .02 && Math.abs(q[1] - z) < .02 && (!S[3] || acik(w, S[3])) && !(icGrup(g) && S[2] > kale) && !(CIFTLIK.includes(t) && z < 6)) return ''; } }
  if (t === 'balikci') return 'Balıkçı yalnız iskele yerlerine taşınır';
  if (icGrup(g)) {
    const F = KALE_ALAN[Math.min(kale, 4) - 1], K = kale >= 4 ? KEEP_BUYUK : { x: 1.2, z: -1.2 }, gz = Math.round((F.z0 + 7) / 2);
    const pay = g === 'kule' ? .1 : .5; if (x - r < F.x0 + pay || x + r > F.x1 - pay || z - r < F.z0 + pay || z + r > F.z1 - pay) return x < F.x0 || x > F.x1 || z < F.z0 || z > F.z1 ? (g === 'kule' ? 'Kuleler surun içinde durur' : 'Evler surun içinde kalır') : 'Sura çok yakın';
    if (Math.hypot(x - K.x, z - K.z) < 3 + r) return 'Kaleye çok yakın';
    for (const y of [[K.x, K.z, 2, F.z0], [K.x, K.z, F.x1, gz], [K.x, K.z, F.x0, gz], [K.x, K.z, .5, F.z1]]) if (cizgiUz(x, z, y) < r + .9) return 'Kapıya giden taş yolu kapatır';
    if (kale >= 4 && g !== 'kule') for (const [mx, mz, mw, md] of [MEYDAN.bahce, MEYDAN.toren, [...MEYDAN.cesme, .8, .8]]) if (Math.abs(x - mx) < mw + r + .5 && Math.abs(z - mz) < md + r + .5) return 'Bahçe ve meydan boş kalmalı';
    const D = slotXZ('depo', 0, kale), bx = kale >= 4 ? 4.1 : 2, bz = kale >= 4 ? 1.55 : 2; if (Math.abs(x - D[0]) < bx + r + .5 && Math.abs(z - D[1]) < bz + r + .5) return 'Depoya çok yakın';
    for (const q of [[-2.75, 4.4], [-2.75, 2.2], [-4.2, 4.4], [-5.5, 5.4]]) if (uz(x, z, q) < r + 1) return 'Tezgahın ve yavru kedilerin yerini kapatır';
    for (let i = 0; i < 10; i++) { const q = susYer(i, kale); if (q && uz(x, z, q) < r + .7) return 'Süs yerini kapatır'; }
    return '';
  }
  const F = KALE_ALAN[3], kamp = x < -5 && z < 6;
  if (x > F.x0 - r - 2.2 && x < F.x1 + r + 2.2 && z > F.z0 - r - 2.2 && z < F.z1 + r + 1.2) return x > F.x0 && x < F.x1 && z > F.z0 && z < F.z1 ? 'Sur içinde yalnız evler ve kuleler durur' : 'Sura çok yakın';
  if (x < -60 || x > 60 || z < -58 || z > 55) return 'Haritanın dışına çıkıyor';
  if (g === 'askeri' && !kamp) return 'Askerî binalar batıdaki kampta kalır, asker kapıya oradan koşar';
  if (g !== 'askeri' && kamp) return 'Burası asker kampı, yalnız askerî binalar durur';
  if (CIFTLIK.includes(t) && z < 6) return 'Tarla ve hayvanlar düşman yoluna yakın kuzeye taşınmaz';
  for (const id in REGIONS) { const b = REGIONS[id].box; if (!acik(w, id) && x > b[0] - r && x < b[2] + r && z > b[1] - r && z < b[3] + r) return `Önce ${REGIONS[id].ad} açılmalı`; }
  if (elips(x, z, 4, 21, 6.3 + r, 4.7 + r)) return 'Gölete taşınamaz'; if (elips(x, z, 1, 50.5, 12.2 + r, 7.2 + r)) return 'Göle taşınamaz'; if (Math.hypot(x - 14, z - 22) < 5.6 + r) return 'Tepenin üstüne kurulamaz';
  if (g === 'pazar') { let d = 1e9; for (const q of YOLLAR[2][0]) d = Math.min(d, uz(x, z, q)); if (d > 6.5) return 'Pazar araba yolunun kenarında kalmalı'; }
  if ((g === 'oduncu' || g === 'tasocagi') && !SLOTS[t].some((S) => (!S[3] || acik(w, S[3])) && uz(x, z, S) < 7)) return g === 'oduncu' ? 'Oduncu ağaçların yanında kalmalı' : 'Taş Ocağı kayaların yanında kalmalı';
  for (const [N, bos, neden] of YOLLAR) for (const q of N) if (uz(x, z, q) < r + bos) return neden;
  if (elips(x, z, MERA.x, MERA.z, MERA.rx + r + .6, MERA.rz + r + .6)) return 'Otlağın üstüne kurulamaz'; if (Math.abs(x - GAR_YER[0] - 1) < 4.6 + r && Math.abs(z - GAR_YER[1]) < 9.5 + r) return 'Tren garının yerini kapatır'; for (const id in ESER_YERI) if (uz(x, z, ESER_YERI[id]) < r + (ESER_BOY[id] || 1.8) + 1.2) return 'Kraliyet Ambarı\'na çok yakın'; if (uz(x, z, OYUN_YERI) < r + 2.6) return 'Oyun Evi\'ne çok yakın'; if (uz(x, z, akvYeri(w)) < r + 2.4) return 'Akvaryuma çok yakın';
  for (const [st, i] of SABITLER) if (uz(x, z, slotXZ(st, i, kale)) < r + (BOY[st] || 1.3) + ARA) return `${B[st].ad} yerine çok yakın`;
  for (const e of ENGEL) if (Math.hypot(x - e[0], z - e[1]) < r + e[2] + .1) return 'Orada kaya ya da çalı var';
  return '';
}
const dar = (t, x, z, o) => Math.hypot(x - o.x, z - o.z) < (BOY[t] || 1.3) + o.r + (t === 'kule' || o.t === 'kule' ? .5 : ARA) - .001;
const kurulu = (w, haric = []) => (w.bld || []).filter((b) => !haric.includes(kimlik(b))).map((b) => { const [x, z] = yerXZ(w, b.t, b.slot); return { id: kimlik(b), t: b.t, x, z, r: BOY[b.t] || 1.3, b }; });
// oyunun ilk düzeninde yan yana duran iki yer arasındaki boşluk kurala uymasa da kabul edilir
const ilkYer = (w, id, x, z) => { const [t, i] = id.split(':'), q = slotXZ(t, +i, w.castle || 1); return Math.abs(q[0] - x) < .02 && Math.abs(q[1] - z) < .02; };
const hazirYer = (w, t, x, z) => { for (const ht in SLOTS) { if ((ht !== t && (!grup(t) || grup(ht) !== grup(t))) || (BOY[ht] || 1.3) < (BOY[t] || 1.3) - .05) continue; for (let i = 0; i < SLOTS[ht].length; i++) { const q = slotXZ(ht, i, w.castle || 1); if (Math.abs(q[0] - x) < .02 && Math.abs(q[1] - z) < .02) return true; } } return false; };
const cakisan = (w, id, t, x, z, L) => { let ben; return L.find((o) => o.id !== id && dar(t, x, z, o) && !(Math.hypot(x - o.x, z - o.z) > .5 && (ben ??= hazirYer(w, t, x, z)) && hazirYer(w, o.t, o.x, o.z))); };

// akvaryumun yeri: ilk çakışmayan aday. Kurulunca w.akv.yr ile sabitlenir
export function akvYeri(w) { if (w?.akv?.yr != null) return AKV_YERLER[w.akv.yr] || AKV_YERLER[0]; const L = kurulu(w || {}); return AKV_YERLER.find((q) => !L.some((o) => Math.hypot(q[0] - o.x, q[1] - o.z) < o.r + 1.9)) || AKV_YERLER[0]; }
// kurulmamış bir yer nereye düşer? Boşsa kendi yeri, doluysa en yakın uygun kare, hiç yoksa null
function bosYer(w, t, i, L) {
  const id = `${t}:${i}`, [x0, z0] = slotXZ(t, i, w.castle || 1); if (!cakisan(w, id, t, x0, z0, L)) return [x0, z0]; if (!grup(t) || t === 'balikci') return null;
  const cx = Math.round(x0), cz = Math.round(z0); for (let R = 1; R < 46; R++) { let en = null, ed = 1e9; for (let a = -R; a <= R; a++) for (const [x, z] of [[cx + a, cz - R], [cx + a, cz + R], [cx - R, cz + a], [cx + R, cz + a]]) { const d = Math.hypot(x - x0, z - z0); if (d < ed && !cakisan(w, id, t, x, z, L) && !zemin(w, t, x, z)) { ed = d; en = [x, z]; } } if (en) return en; } return null;
}
const acikYer = (w, t, i) => { const S = SLOTS[t][i]; return S[2] <= (w.castle || 1) && (!S[3] || acik(w, S[3])); };
// t türünün kurulabilecek yerleri: [{ i, x, z }]. Önceki sonuç, düzen değişmedikçe saklanır
const HAFIZA = new WeakMap();
export function bosYerler(w, t) {
  const dolu = new Set((w.bld || []).filter((b) => b.t === t).map((b) => b.slot)), L0 = SLOTS[t].map((_, i) => i).filter((i) => !dolu.has(i) && acikYer(w, t, i)); if (!L0.length) return [];
  if (!w.konum) return L0.map((i) => { const [x, z] = slotXZ(t, i, w.castle || 1); return { i, x, z }; });
  const k = JSON.stringify(w.konum) + w.castle + (w.regions || []).length + '.' + w.bld.map((b) => b.t + b.slot).join(); let H = HAFIZA.get(w); if (H?.k !== k) HAFIZA.set(w, H = { k, m: {} }); if (H.m[t]) return H.m[t];
  const L = kurulu(w), out = []; for (const i of L0) { const p = bosYer(w, t, i, L); if (!p) continue; out.push({ i, x: p[0], z: p[1] }); L.push({ id: `${t}:${i}`, t, x: p[0], z: p[1], r: BOY[t] || 1.3 }); } return (H.m[t] = out);
}
// bu düzende henüz kurulmamış bütün binalara yer kalıyor mu? Kalmıyorsa ilk sığmayanın türü
function sigmayan(w) {
  const L = kurulu(w), var_ = new Set(L.map((o) => o.id)); for (const t of ['kule', 'kedievi', 'yardimci', ...Object.keys(SLOTS).filter((q) => !['kule', 'kedievi', 'yardimci'].includes(q))]) for (let i = 0; i < SLOTS[t].length; i++) { const id = `${t}:${i}`; if (var_.has(id) || !acikYer({ ...w, castle: icGrup(grup(t)) && donem(w) ? 99 : icGrup(grup(t)) ? w.castle : 99 }, t, i)) continue; const p = bosYer(w, t, i, L); if (!p) return t; L.push({ id, t, x: p[0], z: p[1], r: BOY[t] || 1.3 }); } return null;
}
const yaz = (w, id, x, z) => { const [t, i] = id.split(':'); return ilkYer(w, id, x, z) ? null : icGrup(grup(t)) ? [x, z, donem(w)] : [x, z]; };
const duzen = (w, D) => { const K = { ...(w.konum || {}) }; for (const [id, x, z] of D) { const v = yaz(w, id, x, z); if (v) K[id] = v; else delete K[id]; } return K; };

// b binası (x, z) karesine taşınabilir mi? Orada aynı gruptan bina varsa yer değiştirirler. { ok, neden, es, K: yeni düzen }
export function tasiKontrol(w, b, x, z, derin = true) {
  const id = kimlik(b), g = grup(b.t); if (!g) return { ok: false, neden: SABIT_NEDEN[b.t] || 'Bu bina taşınamaz' }; const L = kurulu(w), ben = L.find((o) => o.id === id); if (Math.hypot(ben.x - x, ben.z - z) < .02) return { ok: false, ayni: true, neden: '' };
  const es = L.find((o) => o.id !== id && Math.hypot(o.x - x, o.z - z) < .02); let n;
  if (es) { if (grup(es.t) !== g) return { ok: false, es: es.b, neden: `${B[es.t].ad} ile yer değiştiremez` }; const D = L.filter((o) => o !== es && o !== ben), y1 = { id, t: b.t, x, z, r: ben.r }, y2 = { id: es.id, t: es.t, x: ben.x, z: ben.z, r: es.r };
    n = zemin(w, b.t, x, z); if (!n) { n = zemin(w, es.t, ben.x, ben.z); if (n) n = `${B[es.t].ad} buraya gelemez: ${n}`; } const c = !n && (cakisan(w, id, b.t, x, z, [...D, y2]) || cakisan(w, es.id, es.t, ben.x, ben.z, [...D, y1])); if (c) n = `${B[c.t].ad} ile arası çok dar kalır`;
    if (n) return { ok: false, neden: n, es: es.b }; const K = duzen(w, [[id, x, z], [es.id, ben.x, ben.z]]); return { ok: true, neden: '', es: es.b, K }; }
  n = zemin(w, b.t, x, z); if (n) return { ok: false, neden: n }; const c = cakisan(w, id, b.t, x, z, L); if (c) return { ok: false, neden: `${B[c.t].ad} çok yakın, arada geçecek yer kalmalı` };
  const K = duzen(w, [[id, x, z]]); if (derin) { const s = sigmayan({ ...w, konum: K }); if (s) return { ok: false, neden: `Burası dolarsa ileride ${B[s].ad} için yer kalmaz` }; } return { ok: true, neden: '', K };
}
// ekranda boyanacak kareler (2x2): bina hangi karelere konabilir
export function uygunKareler(w, b, adim = 2) {
  const id = kimlik(b), g = grup(b.t); if (!g) return []; const L = kurulu(w), O = []; if (b.t === 'balikci') return SLOTS.balikci.map((S, i) => [S, slotXZ('balikci', i, w.castle)]).filter(([S, q]) => (!S[3] || acik(w, S[3])) && !L.some((o) => Math.hypot(o.x - q[0], o.z - q[1]) < 1)).map(([, q]) => q);
  const F = KALE_ALAN[Math.min(w.castle || 1, 4) - 1], A = icGrup(g) ? F : g === 'askeri' ? { x0: -60, x1: -5, z0: -58, z1: 6 } : { x0: -60, x1: 60, z0: -58, z1: 55 };
  for (let x = Math.ceil(A.x0 / adim) * adim; x <= A.x1; x += adim) for (let z = Math.ceil(A.z0 / adim) * adim; z <= A.z1; z += adim) if (!cakisan(w, id, b.t, x, z, L) && !zemin(w, b.t, x, z, false)) O.push([x, z]); return O;
}
// kayıttan gelen düzeni denetler: v165'in yer değişikliklerini kareye çevirir, kurala uymayan binayı ilk yerine ya da en yakın kareye alır
// v175: eski haritadan yeni haritaya geçiş (bir kez): köy 7 kare güneye indi, kedi evleri 6'ya toplandı
export function haritaGoc(w) {
  if (w.yerS === 2) return; w.yerS = 2; const E = (w.bld || []).filter((b) => b.t === 'kedievi'), once = E.filter((b) => b.lv > 0).reduce((s, b) => s + LV.pop(b.lv), 0);
  if (w.konum) for (const id in w.konum) { const g = grup(id.split(':')[0]), v = w.konum[id]; if (g === 'kale') delete w.konum[id]; else if (Array.isArray(v) && !icGrup(g) && v[1] > 6) v[1] += 7; }
  if (E.length > 6 || E.some((b) => b.slot > 5)) { const K = new Set([...E].sort((a, b) => b.lv - a.lv || a.slot - b.slot).slice(0, 6)); w.bld = w.bld.filter((b) => b.t !== 'kedievi' || K.has(b)); const bos = [0, 1, 2, 3, 4, 5].filter((i) => ![...K].some((b) => b.slot === i)); for (const b of K) if (b.slot > 5) b.slot = bos.shift(); }
  const kalan = (w.bld || []).filter((b) => b.t === 'kedievi' && b.lv > 0).reduce((s, b) => s + LV.pop(b.lv), 0); if (kalan && once > kalan) w.evK = once / kalan; if (w.akv?.yr) w.akv.yr = 0;
}
export function yerDuzelt(w) {
  if (w.yer) { const K = (w.konum ??= {}); for (const id in w.yer) { const h = w.yer[id], [t, i] = id.split(':'), [ht, hi] = String(h).split(':'); if (!SLOTS[t]?.[i] || !SLOTS[ht]?.[hi]) continue; const [x, z] = slotXZ(ht, +hi, w.castle || 1), v = yaz(w, id, x, z); if (v) K[id] = v; } delete w.yer; }
  if (!w.konum) return; const K0 = w.konum, B0 = new Map((w.bld || []).map((b) => [kimlik(b), b])); w.konum = {};
  for (const id in K0) { const b = B0.get(id), v = K0[id]; if (!b || !grup(b.t) || !Array.isArray(v) || !Number.isFinite(v[0]) || !Number.isFinite(v[1]) || (icGrup(grup(b.t)) && v[2] !== donem(w))) continue; if (!zemin(w, b.t, v[0], v[1])) w.konum[id] = v; }
  // çakışan kalmışsa taşınanı en yakın boş kareye alır; olmazsa hepsi ilk düzene döner
  for (let tur = 0; tur < 40; tur++) { const L = kurulu(w), k = L.find((o) => cakisan(w, o.id, o.t, o.x, o.z, L)); if (!k) break; const o = w.konum[k.id] ? k : cakisan(w, k.id, k.t, k.x, k.z, L), D = L.filter((q) => q.id !== o.id), [t, i] = o.id.split(':'), p = bosYer(w, t, +i, D), v = p && yaz(w, o.id, p[0], p[1]); if (!p || tur === 39) { w.konum = {}; break; } if (v) w.konum[o.id] = v; else delete w.konum[o.id]; }
  if (!Object.keys(w.konum).length) delete w.konum;
}
export const yerImza = (w) => (w.konum ? JSON.stringify(w.konum) : '');
