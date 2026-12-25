// v165: bina yer değişikliği kuralları (saf hesap, çizim yok; testler/yerlesim.mjs dener).
// Haritadaki bina yerleri sabittir; yalnız hangi binanın hangi yerde durduğu değişir. Bu yüzden ağaç, yol ve sur hesapları bozulmaz.
// w.yer: { 'firin:0': 'kasap:0', 'kasap:0': 'firin:0' } = yer değiştirenler. Hep karşılıklıdır: kurulmamış binanın yeri de kaybolmaz, takas edilen yere geçer.
import { SLOTS, slotXZ, B, REGIONS, ESER_YERI, OYUN_YERI } from './data.js?v=165';

// ---- yollar (world.js bunları çizer, düşman, kervan ve ziyaretçi bunlardan yürür) ----
export const KALE_ALAN = [{ x0: -9.5, x1: 9.5, z0: -8.5, z1: 7 }, { x0: -12, x1: 12, z0: -11, z1: 7 }, { x0: -14, x1: 14, z0: -13.5, z1: 7 }, { x0: -14, x1: 17.5, z0: -17.5, z1: 7 }];
export const DUSMAN_YOL = { n: [[5, -46], [8, -38], [3, -31], [7, -24], [3, -17]], e: [[36, 5], [29, -2], [23, 3], [17, -2]], w: [[-38, -7], [-31, 0], [-24, -6], [-17, -1]] };
export const YAVRU_YOL = [[-6, 6.0], [-6, 7.9], [-7.2, 9.2], [-9, 10.4], [-11.5, 12], [-15, 14.5], [-19, 16.5]];
export const PATIKA = [[.5, 7.2], [-.4, 8.8], [-2.6, 10.2], [-3.2, 13.2], [-2.8, 16.4], [-1.4, 20.2], [4.5, 21.8]];
export const PAZAR_YOL = (() => { const p = []; for (let x = 4.5; x <= 38; x += 3) p.push([x, 21.8 + (x - 4) * .05 + Math.sin(x * .4) * .4]); return p; })();
export const kapiDis = (yon, i) => { const F = KALE_ALAN[i], gz = Math.round((F.z0 + 7) / 2); return yon === 'n' ? [2, F.z0 - 1.5] : yon === 'e' ? [F.x1 + 1.5, gz] : [F.x0 - 1.5, gz]; };
const egri = (P) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c; for (let t = 0; t <= 1; t += .05) o.push([0, 1].map((k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); } return o; };
const dusman = KALE_ALAN.flatMap((F, i) => ['n', 'e', 'w'].flatMap((y) => egri([...DUSMAN_YOL[y].filter(([x, z]) => !(x > F.x0 - 1.5 && x < F.x1 + 1.5 && z > F.z0 - 1.5 && z < F.z1 + 1.5)), kapiDis(y, i)])));
// [noktalar, binanın kenarı ile yolun ortası arasında kalması gereken boşluk, neden]
const YOLLAR = [[dusman, 2, 'Düşmanın geldiği yolu daraltır'], [egri(PAZAR_YOL), 1, 'Pazar arabasının yolunu kapatır'], [egri(PATIKA), .7, 'Güney kapısının yolunu kapatır'], [egri(YAVRU_YOL), .7, 'Yavru kedilerin yolunu kapatır']];

// ---- gruplar: bina yalnız kendi grubunun yerlerine gidebilir ----
export const ASKERI = ['kisla', 'okcu', 'topcu', 'revir', 'salon', 'zindan', 'surlar', 'talimhane', 'kusatma', 'gozcu'];
const SIVIL = ['suthane', 'firin', 'kasap', 'degirmen', 'kumes', 'arici', 'bag', 'meyve', 'cay', 'tugla', 'cam', 'kuyumcu', 'cini', 'demirci', 'anit', 'akademi', 'banka', 'iksir', 'vergid', 'hamam', 'kervansaray', 'terzi', 'postane', 'tarla', 'ahir'];
const KENDI = ['kule', 'pazar', 'oduncu', 'tasocagi', 'balikci']; // işini yaptığı yere bağlı: yalnız kendi yerleri arasında
export const grup = (t) => (ASKERI.includes(t) ? 'askeri' : SIVIL.includes(t) ? 'sivil' : t === 'kedievi' || t === 'yardimci' ? 'kale' : KENDI.includes(t) ? t : null);
export const SABIT_NEDEN = { gozlem: 'Gözlemevi göletin içindeki kendi yerinde kalır', depo: 'Depo yerinde kalır: savunma ve taşıma ona göre kurulu', liman: 'Liman denizden ayrılamaz', demir: 'Demir Madeni dağdan ayrılamaz', kmaden: 'Kristal Madeni mağaradan ayrılamaz', kereste: 'Kereste binası ormandan ayrılamaz' };
const GRUP_NEDEN = { askeri: 'Askerî binalar batıdaki kampta kalır, asker kapıya oradan koşar', sivil: 'Burası bu binaya uygun değil', kale: 'Kale içindeki binalar surun dışına çıkamaz', kule: 'Kule yalnız kule yerlerine kurulur', pazar: 'Pazar araba yolunun kenarında kalmalı', oduncu: 'Oduncu ağaçların yanında kalmalı', tasocagi: 'Taş Ocağı kayaların yanında kalmalı', balikci: 'Balıkçı suyun kenarında kalmalı' };
const CIFTLIK = ['tarla', 'ahir', 'bag', 'kumes']; // hayvan ve ekin düşman yolunun oradaki kuzey çarşısına gitmez

export const BOY = { oyunevi: 1.6, kereste: 1.3, demirci: 1.3, tugla: 1.2, cam: 1.2, kuyumcu: 1.3, cini: 1.3, degirmen: 1.2, kumes: 1.2, cay: 1.4, meyve: 1.4, surlar: 1.3, talimhane: 1.3, gozcu: 1.1, kusatma: 1.3, vergid: 1.3, hamam: 1.3, kervansaray: 1.4, terzi: 1.2, postane: 1.2, arici: 1.3, bag: 1.6, kasap: 1.3, gozlem: 1.3, kedievi: 1.1, depo: 2, oduncu: 1.3, tasocagi: 1.4, balikci: 1.2, tarla: 1.8, pazar: 1.25, ahir: 1.6, suthane: 1.3, yardimci: 1.2, kule: .8, demir: 1.4, kisla: 1.6, okcu: 1.6, topcu: 1.5, akademi: 1.5, revir: 1.3, salon: 1.6, zindan: 1.2, firin: 1.3, iksir: 1.2, anit: 1.4, banka: 1.4, liman: 1.6, kmaden: 1.4 };

const ayir = (h) => { const i = h.indexOf(':'); return [h.slice(0, i), +h.slice(i + 1)]; }, HEPSI = Object.entries(SLOTS).flatMap(([t, L]) => L.map((_, i) => `${t}:${i}`)), VAR = new Set(HEPSI);
export const hucreOf = (w, t, i) => w?.yer?.[`${t}:${i}`] || `${t}:${i}`;
const xz = (h, kale) => slotXZ(...ayir(h), kale);
// binanın haritadaki yeri: her yer bunu sorar
export const yerXZ = (w, t, i) => xz(hucreOf(w, t, i), w?.castle || 1);
export const tasindi = (w, t, i) => !!w?.yer?.[`${t}:${i}`];
// bu yerin sahibi hangi bina (kurulu olmasa bile)
const sahip = (yer, h) => { for (const k in yer) if (yer[k] === h) return k; return h; };
const uz = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const DOGAL = new Map(); // hücrenin ilk sahibiyle olan açıklıkları: bugünkü düzende dar olan yer, daha da daralmıyorsa serbest

function yerYanlis(yer, id, w) { // bina bu düzende yerine oturuyor mu? boş yazı: evet
  const [t] = ayir(id), h = yer[id] || id, [ht, hi] = ayir(h), p = xz(h, w.castle), r = BOY[t] || 1.3, r0 = BOY[ht] || 1.3, g = grup(t), S = SLOTS[ht][hi];
  if (grup(ht) !== g) return (g === 'sivil' && { askeri: 'Burası asker kampı, yalnız askerî binalar durur', kale: 'Sur içinde yalnız evler durur', kule: 'Burası kule yeri', pazar: 'Burası Pazar\'ın araba yolu yeri' }[grup(ht)]) || (g === 'sivil' && !grup(ht) && SABIT_NEDEN[ht]) || GRUP_NEDEN[g] || 'Bu bina taşınamaz';
  if (S[3] && (S[3] !== SLOTS[t][ayir(id)[1]][3] && ht !== t)) return 'Burası yalnız o bölgenin binasına ait';
  if (S[3] && !(w.regions || []).includes(S[3])) return `Önce ${REGIONS[S[3]].ad} açılmalı`;
  if ((g === 'kale' || g === 'kule') && S[2] > w.castle) return `Burası Kale ${S[2]} olunca açılır`;
  if (CIFTLIK.includes(t) && p[1] < 6) return 'Tarla ve hayvanlar düşman yoluna yakın kuzeye taşınmaz';
  if (g === 'kale' || g === 'kule') return ''; // sur içi ve kule yerlerinin hepsi aynı boyda
  if (r > r0 + .05) {
    for (const [N, bos, neden] of YOLLAR) if (Math.min(...N.map((q) => uz(q, p))) - r < bos) return neden;
    for (const q of [...Object.values(ESER_YERI), OYUN_YERI]) if (uz(q, p) - r - 1.8 < 1.2) return 'Yanındaki yapıya çok yakın kalır';
  }
  for (const o of HEPSI) { if (o === h) continue; const s = sahip(yer, o), ot = ayir(s)[0], q = xz(o, w.castle), d = uz(p, q); if (d > 6) continue;
    const k = h < o ? h + o + w.castle : o + h + w.castle; let ilk = DOGAL.get(k); if (ilk === undefined) DOGAL.set(k, ilk = d - r0 - (BOY[ayir(o)[0]] || 1.3));
    if (d - r - (BOY[ot] || 1.3) < Math.min(1.6, ilk) - .001) return `${B[ot].ad} ile arası çok dar kalır, işçiler geçemez`; }
  return '';
}
const degis = (yer, id, h) => { const s = sahip(yer, h), Y = { ...yer }, eski = Y[id] || id; Y[id] = h; Y[s] = eski; for (const k in Y) if (Y[k] === k) delete Y[k]; return [Y, s]; };
// bina bu yere taşınabilir mi? { ok, neden, es: yer değiştireceği binanın kimliği, Y: yeni düzen }
export function tasiKontrol(w, t, i, h) {
  const id = `${t}:${i}`; if (!grup(t)) return { ok: false, neden: SABIT_NEDEN[t] || 'Bu bina taşınamaz' }; if (!VAR.has(h) || hucreOf(w, t, i) === h) return { ok: false, neden: 'Zaten burada' };
  const [Y, es] = degis(w.yer || {}, id, h); let neden = yerYanlis(Y, id, w); if (!neden) { const n = yerYanlis(Y, es, w); if (n) neden = `${B[ayir(es)[0]].ad} buradaki yere sığmaz: ${n.charAt(0).toLocaleLowerCase('tr')}${n.slice(1)}`; }
  return { ok: !neden, neden, es, Y };
}
// binanın gidebileceği yerler (kendi grubu). Bölgesi ya da kalesi açılmamış yerler hiç gösterilmez
export function tasiYerleri(w, t, i) {
  const g = grup(t), su = hucreOf(w, t, i); if (!g) return [];
  return HEPSI.filter((h) => { const [ht, hi] = ayir(h), S = SLOTS[ht][hi]; return h !== su && grup(ht) === g && (!S[3] || (ht === t && (w.regions || []).includes(S[3]))) && !((g === 'kale' || g === 'kule') && S[2] > w.castle); })
    .map((h) => { const [x, z] = xz(h, w.castle), k = tasiKontrol(w, t, i, h), [et, ei] = ayir(k.es); return { h, x, z, ok: k.ok, neden: k.neden, bina: w.bld.find((b) => b.t === et && b.slot === ei) || null }; });
}
// kayıttan gelen düzen: karşılıklı değilse ya da kurala uymuyorsa ilk hâline döner (hiçbir bina kaybolmaz, üst üste binmez)
export function yerDuzelt(w) {
  const Y = w.yer; if (!Y) return; const K = Object.keys(Y), D = Object.values(Y);
  if (!K.every((k) => VAR.has(k) && VAR.has(Y[k])) || new Set(D).size !== K.length || !D.every((h) => h in Y) || K.some((k) => yerYanlis(Y, k, w))) delete w.yer; else if (!K.length) delete w.yer;
}
