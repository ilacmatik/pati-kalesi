// Bulut kayıt (Firebase Authentication + Firestore).
// firebase-config.js boşsa hiçbir şey yüklenmez; oyun telefondaki kayıtla çalışır.
import { FIREBASE } from './firebase-config.js?v=48';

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
export async function cloudSave(uid, data) {
  const c = await cloud(); if (!c || c.auth.currentUser?.uid !== uid) return false;
  try { await c.fs.setDoc(c.fs.doc(c.db, 'oyuncular', uid), { ...data, sunucuZamani: c.fs.serverTimestamp() }, { merge: true }); return true; }
  catch (e) { console.warn('Buluta kaydedilemedi', e); return false; }
}
export async function cloudLogout() { const c = await cloud(); if (c) await c.au.signOut(c.auth).catch(() => {}); }

// ---------------- Online: aile sıralaması ve hediyeler ----------------
// profil/{uid}: herkesin okuyabildiği kısa özet (sıralama için)
export async function cloudProfile(uid, p) {
  const c = await cloud(); if (!c || c.auth.currentUser?.uid !== uid) return false;
  try { await c.fs.setDoc(c.fs.doc(c.db, 'profil', uid), { ...p, at: c.fs.serverTimestamp() }, { merge: true }); return true; }
  catch (e) { console.warn('Profil yazılamadı', e); return false; }
}
export async function cloudBoard() {
  const c = await cloud(); if (!c || !c.auth.currentUser) return { error: 'Çevrimdışı' };
  try {
    const q = await c.fs.getDocs(c.fs.query(c.fs.collection(c.db, 'profil'), c.fs.orderBy('guc', 'desc'), c.fs.limit(50)));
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
    const q = await c.fs.getDocs(c.fs.collection(c.db, 'hediye', me.uid, 'kutu')), out = [];
    for (const d of q.docs) { out.push(d.data()); await c.fs.deleteDoc(d.ref); }
    return out;
  } catch (e) { console.warn('Hediyeler okunamadı', e); return []; }
}
