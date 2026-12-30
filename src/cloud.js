// Bulut kayıt (Firebase Authentication + Firestore).
// firebase-config.js boşsa hiçbir şey yüklenmez; oyun telefondaki kayıtla çalışır.
import { seriSonra, seriKat } from './canavar.js?v=184';
import { FIREBASE } from './firebase-config.js?v=184';

const VER = '11.0.2', BASE = `https://www.gstatic.com/firebasejs/${VER}/`;
let ready = null;

export const cloudEnabled = () => !!FIREBASE;

function cloud() {
  if (!FIREBASE) return Promise.resolve(null);
  return (ready ??= (async () => {
    const [a, au, fs] = await Promise.all([import(BASE + 'firebase-app.js'), import(BASE + 'firebase-auth.js'), import(BASE + 'firebase-firestore.js')]);
    const app = a.initializeApp(FIREBASE);
    const auth = au.getAuth(app), db = fs.getFirestore(app);
    await auth.authStateReady();
    return { au, fs, auth, db };
  })().catch((e) => { console.warn('Firebase yüklenemedi', e); ready = null; return null; }));
}

// Kullanıcı adı → Firebase'in istediği e-posta biçimi (oyuncu e-posta yazmaz)
export function emailOf(name) {
  const tr = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };
  const slug = name.trim().toLocaleLowerCase('tr').replace(/[çğıöşü]/g, (c) => tr[c]).replace(/[^a-z0-9]+/g, '_');
  return `${slug}@oyuncu.patikalesi.app`;
}
function msg(e) {
  const c = e?.code || '';
  if (c.includes('email-already-in-use')) return 'Bu isim alınmış, başka bir isim dene';
  if (c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found') || c.includes('invalid-email')) return 'Kullanıcı adı veya şifre yanlış';
  if (c.includes('weak-password')) return 'Şifre en az 6 karakter olmalı';
  if (c.includes('too-many-requests')) return 'Çok fazla deneme oldu, biraz bekle';
  if (c.includes('network')) return null; // çevrimdışı → telefondaki kayıtla devam
  return 'Bağlantı sorunu: ' + (c || e?.message || 'bilinmiyor');
}
const offline = (e) => (e?.code || '').includes('network');

export async function cloudRegister(name, pass) {
  const c = await cloud(); if (!c) return { offline: true };
  try { const r = await c.au.createUserWithEmailAndPassword(c.auth, emailOf(name), pass); return { uid: r.user.uid }; }
  catch (e) { return offline(e) ? { offline: true } : { error: msg(e) }; }
}
export async function cloudLogin(name, pass) {
  const c = await cloud(); if (!c) return { offline: true };
  try {
    const r = await c.au.signInWithEmailAndPassword(c.auth, emailOf(name), pass);
    const snap = await c.fs.getDoc(c.fs.doc(c.db, 'oyuncular', r.user.uid));
    return { uid: r.user.uid, data: snap.exists() ? snap.data() : null };
  } catch (e) { return offline(e) ? { offline: true } : { error: msg(e) }; }
}
// v145: yazmadan önce buluttaki kaydı görür. Başka cihaz bizden sonra yazdıysa üstüne yazmaz, { cakisma } döner.
// mergeFields: gönderilen alan olduğu gibi değişir (eskiden derin birleştirme silinen emanet/projeleri geri getiriyordu).
let siliniyor = false; // hesap silinirken arkadan gelen kayıt silineni geri yazmasın
export async function cloudSave(uid, data, benimMi) {
  const c = await cloud(); if (!c || siliniyor || c.auth.currentUser?.uid !== uid) return false;
  const ref = c.fs.doc(c.db, 'oyuncular', uid), yaz = { ...JSON.parse(JSON.stringify(data)), sunucuZamani: c.fs.serverTimestamp() }; let cakisma = null;
  try {
    await c.fs.runTransaction(c.db, async (tx) => { cakisma = null; const d = await tx.get(ref), v = d.exists() ? d.data() : null; if (v && benimMi && !benimMi(v)) { cakisma = v; return; } tx.set(ref, yaz, { mergeFields: Object.keys(yaz) }); });
    return cakisma ? { cakisma } : true;
  } catch (e) { console.warn('Buluta kaydedilemedi', e); return false; }
}
export async function cloudPeek(uid) {
  const c = await cloud(); if (!c || c.auth.currentUser?.uid !== uid) return null;
  try { const d = await c.fs.getDoc(c.fs.doc(c.db, 'oyuncular', uid)); return d.exists() ? d.data() : null; } catch { return null; }
}
// v164: hesabı kalıcı siler: önce şifreyi doğrular, sonra kayıtları, en son girişi. Yarıda kalırsa telefondaki kayıt durur
export async function cloudHesapSil(uid, name, pass) {
  const c = await cloud(); if (!c) return { offline: true }; let me;
  try { const k = c.auth.currentUser; me = (await c.au.signInWithEmailAndPassword(c.auth, k?.uid === uid && k.email ? k.email : emailOf(name), pass)).user; } catch (e) { return offline(e) ? { offline: true } : { error: (e?.code || '').match(/credential|password|user-not/) ? 'Şifre yanlış' : msg(e) }; }
  if (me.uid !== uid) return { error: 'Bu şifre başka bir hesaba ait' };
  siliniyor = true; const { doc, deleteDoc, getDocs, collection } = c.fs;
  try {
    for (const b of ['pazar', 'carsi']) await cloudPazarYaz((L) => { for (const k of Object.keys(L)) if (L[k]?.uid === uid) delete L[k]; }, b);
    for (const b of ['ada', 'podyum']) await cloudPazarYaz((D) => { for (const x of [D, D.once, D.kat, D.y?.p, D.g?.p, D.g, D.oy, D.once?.g, D.once?.oy]) if (x) delete x[uid]; for (const o of [...Object.values(D.oy || {}), ...Object.values(D.once?.oy || {})]) delete o[uid]; }, b);
    try { for (const d of (await getDocs(collection(c.db, 'hediye', uid, 'kutu'))).docs) await deleteDoc(d.ref); } catch (e) { console.warn('Hediye kutusu silinemedi', e); }
    await deleteDoc(doc(c.db, 'aile', 'canli-' + uid)).catch(() => {}); await deleteDoc(doc(c.db, 'profil', uid)); await deleteDoc(doc(c.db, 'oyuncular', uid)); await c.au.deleteUser(me); return { ok: true };
  } catch (e) { console.warn('Hesap silinemedi', e); return { error: 'Silme yarım kaldı. İnternetini kontrol edip tekrar dene' }; } finally { siliniyor = false; }
}
export async function cloudLogout() { const c = await cloud(); if (c) await c.au.signOut(c.auth).catch(() => {}); }

// ---------------- Online: aile sıralaması ve hediyeler ----------------
// profil/{uid}: herkesin okuyabildiği kısa özet (sıralama için)
export async function cloudProfile(uid, p) {
  const c = await cloud(); if (!c || siliniyor || c.auth.currentUser?.uid !== uid) return false;
  try { const temiz = JSON.parse(JSON.stringify(p, (k, v) => (typeof v === 'number' && !Number.isFinite(v) ? 0 : v))); await c.fs.setDoc(c.fs.doc(c.db, 'profil', uid), { ...temiz, at: c.fs.serverTimestamp() }); return true; }
  catch (e) { console.warn('Profil yazılamadı', e); return false; }
}
export async function cloudBoard() {
  const c = await cloud(); if (!c || !c.auth.currentUser) return { error: 'Çevrimdışı' };
  try {
    const q = await c.fs.getDocs(c.fs.query(c.fs.collection(c.db, 'profil'), c.fs.limit(100)));
    return { list: q.docs.map((d) => ({ uid: d.id, ...d.data() })), me: c.auth.currentUser.uid };
  } catch (e) { console.warn('Sıralama okunamadı', e); return { error: (e.code || '').includes('permission') ? 'izin' : 'Bağlantı sorunu' }; }
}
// hediye/{alan}/kutu/{id}: herkes başkasına bırakabilir, sadece sahibi okuyup silebilir
export async function cloudGift(toUid, gift) {
  const c = await cloud(); const me = c?.auth.currentUser; if (!me) return false;
  try { await c.fs.addDoc(c.fs.collection(c.db, 'hediye', toUid, 'kutu'), { ...gift, from: me.uid, at: c.fs.serverTimestamp() }); return true; }
  catch (e) { console.warn('Hediye gönderilemedi', e); return false; }
}
export async function cloudInbox() {
  const c = await cloud(); const me = c?.auth.currentUser; if (!me) return [];
  try {
    const q = await c.fs.getDocs(c.fs.collection(c.db, 'hediye', me.uid, 'kutu'));
    return q.docs.map((d) => ({ ...d.data(), _id: d.id })); // silme ancak kayda işlendikten sonra: cloudInboxSil
  } catch (e) { console.warn('Hediyeler okunamadı', e); return []; }
}
export async function cloudInboxSil(ids) { const c = await cloud(); const me = c?.auth.currentUser; if (!me) return; for (const id of ids) { try { await c.fs.deleteDoc(c.fs.doc(c.db, 'hediye', me.uid, 'kutu', id)); } catch (e) { console.warn('Hediye silinemedi', e); } } }
// ---------------- Aile canavarı: herkes aynı canavara vurur (aile/canavar) ----------------
export async function cloudBoss(id = 'canavar') {
  const c = await cloud(); if (!c?.auth.currentUser) return { error: 'Çevrimdışı' };
  try { const d = await c.fs.getDoc(c.fs.doc(c.db, 'aile', id)); return { boss: d.exists() ? d.data() : null, me: c.auth.currentUser.uid }; }
  catch (e) { console.warn('Canavar okunamadı', e); return { error: (e.code || '').includes('permission') ? 'izin' : 'Bağlantı sorunu' }; }
}
export async function cloudBossHit(week, max, dmg, name, id = 'canavar') {
  const c = await cloud(); const me = c?.auth.currentUser; if (!me) return false;
  const ref = c.fs.doc(c.db, 'aile', id);
  try {
    await c.fs.runTransaction(c.db, async (tx) => {
      const d = await tx.get(ref), b = d.exists() ? d.data() : null;
      // yeni hafta: geçen hafta yenildiyse canavar %30 güçlenir
      if (!b || b.week !== week) { const kills = (b?.kills || 0) + (b && b.hp <= 0 ? 1 : 0), seri = seriSonra(b), mx = Math.round(max * seriKat(seri)); tx.set(ref, { week, kills, seri, max: mx, hp: Math.max(0, mx - dmg), hits: { [me.uid]: dmg }, names: { [me.uid]: name } }); }
      else tx.update(ref, { hp: Math.max(0, (b.hp || 0) - dmg), [`hits.${me.uid}`]: (b.hits?.[me.uid] || 0) + dmg, [`names.${me.uid}`]: name });
    });
    return true;
  } catch (e) { console.warn('Canavara vurulamadı', e); return false; }
}

// ---------------- Aile pazarı: ilanlar aile/pazar belgesinde (mevcut 'aile' kuralıyla çalışır) ----------------
export async function cloudPazar(belge = 'pazar') {
  const c = await cloud(); if (!c?.auth.currentUser) return { error: 'Çevrimdışı' };
  try { const d = await c.fs.getDoc(c.fs.doc(c.db, 'aile', belge)); return { ilan: d.exists() ? (d.data().ilan || {}) : {}, me: c.auth.currentUser.uid }; }
  catch (e) { console.warn('Pazar okunamadı', e); return { error: 'Bağlantı sorunu' }; }
}
export async function cloudPazarYaz(fn, belge = 'pazar') {
  const c = await cloud(); const me = c?.auth.currentUser; if (!me) return { ok: false };
  const ref = c.fs.doc(c.db, 'aile', belge); let sonuc = null;
  try {
    await c.fs.runTransaction(c.db, async (tx) => { const d = await tx.get(ref), ilan = d.exists() ? { ...(d.data().ilan || {}) } : {}; sonuc = fn(ilan, me.uid); tx.set(ref, { ilan }); });
    return { ok: true, sonuc };
  } catch (e) { console.warn('Pazar yazılamadı', e); return { ok: false }; }
}

// ---------------- v155: aile sohbeti (uye/{uid} ve sohbet/{oda}/mesaj) ----------------
const izinMi = (e) => ((e?.code || '').includes('permission') ? 'izin' : 'Bağlantı sorunu');
export async function cloudUyeler() {
  const c = await cloud(); if (!c?.auth.currentUser) return { error: 'Çevrimdışı' };
  try { const q = await c.fs.getDocs(c.fs.query(c.fs.collection(c.db, 'uye'), c.fs.limit(30))); return { list: q.docs.map((d) => ({ uid: d.id, ad: String(d.data().ad || 'Kedi'), yon: d.data().yon === true })), me: c.auth.currentUser.uid }; }
  catch (e) { return { error: izinMi(e) }; }
}
// yönetici mi? üye listesine yalnız yönetici yazabildiği için sunucu karar verir: true, false ya da 'hata'
export async function cloudYonetici(ad) {
  const c = await cloud().catch(() => null), me = c?.auth.currentUser; if (!me) return 'hata';
  try { await Promise.race([c.fs.setDoc(c.fs.doc(c.db, 'uye', me.uid), { ad: String(ad || 'Kurucu'), yon: true }), new Promise((_, r) => setTimeout(() => r(new Error('süre')), 12000))]); return true; }
  catch (e) { return izinMi(e) === 'izin' ? false : 'hata'; }
}
// ad boşsa üye listeden çıkar (kural: sadece yönetici)
export async function cloudUyeYaz(uid, ad) {
  const c = await cloud(); if (!c?.auth.currentUser) return false; const ref = c.fs.doc(c.db, 'uye', uid);
  try { if (ad) await c.fs.setDoc(ref, { ad }); else await c.fs.deleteDoc(ref); return true; } catch (e) { console.warn('Üye yazılamadı', e); return false; }
}
// odayı anlık dinler; dönen işlev dinlemeyi bırakır
export function cloudSohbetDinle(oda, n, geldi, hata) {
  let bitti = false, birak = null;
  cloud().then((c) => {
    if (bitti || !c?.auth.currentUser) return;
    const q = c.fs.query(c.fs.collection(c.db, 'sohbet', oda, 'mesaj'), c.fs.orderBy('at', 'desc'), c.fs.limit(n));
    birak = c.fs.onSnapshot(q, { includeMetadataChanges: true }, (s) => geldi(s.docs.map((d) => { const v = d.data({ serverTimestamps: 'estimate' }); return { ...v, id: d.id, at: v.at?.toMillis?.() || Date.now(), gidiyor: d.metadata.hasPendingWrites }; }).reverse(), s.metadata.fromCache), (e) => { if (!bitti) hata(izinMi(e)); });
  });
  return () => { bitti = true; birak?.(); };
}
// v184: adada canlı buluşma: aile/canli-<uid> belgeleri (mevcut 'aile' kuralıyla çalışır). Yalnız son on dakikada yazılanlar dinlenir
export async function cloudCanli(geldi, hata) {
  const c = await cloud(), me = c?.auth.currentUser; if (!me) return null; const F = c.fs, ref = F.doc(c.db, 'aile', 'canli-' + me.uid); let bitti = false, is = Promise.resolve();
  const birak = F.onSnapshot(F.query(F.collection(c.db, 'aile'), F.where('canli', '>', Date.now() - 6e5)), (s) => { if (!bitti) geldi(s.docs.map((d) => d.data()), s.docChanges().filter((q) => !q.doc.metadata.hasPendingWrites).length); }, (e) => { console.warn('Canlı ada', e?.code); if (!bitti) hata?.(izinMi(e)); });
  const sil = () => { is = is.then(() => F.deleteDoc(ref)).catch(() => {}); return is; };
  return { uid: me.uid, yaz: (o) => { if (!bitti && !siliniyor) is = is.then(() => F.setDoc(ref, { ...o, uid: me.uid, canli: Date.now() })).catch((e) => console.warn('Canlı yazılamadı', e?.code)); }, ayril: sil, kapat: () => { if (bitti) return; bitti = true; birak(); sil(); } };
}
export async function cloudSohbetYaz(oda, v) {
  const c = await cloud(); const me = c?.auth.currentUser; if (!me) return { ok: false, why: 'Çevrimdışı' };
  try { await c.fs.addDoc(c.fs.collection(c.db, 'sohbet', oda, 'mesaj'), { ...v, uid: me.uid, at: c.fs.serverTimestamp() }); return { ok: true }; }
  catch (e) { console.warn('Mesaj gitmedi', e); return { ok: false, why: izinMi(e) }; }
}
export async function cloudSohbetSil(oda, id) {
  const c = await cloud(); if (!c?.auth.currentUser) return false;
  try { await c.fs.deleteDoc(c.fs.doc(c.db, 'sohbet', oda, 'mesaj', id)); return true; } catch { return false; }
}
