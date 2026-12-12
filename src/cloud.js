// Bulut kayıt (Firebase Authentication + Firestore).
// firebase-config.js boşsa hiçbir şey yüklenmez; oyun telefondaki kayıtla çalışır.
import { FIREBASE } from './firebase-config.js?v=44';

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
