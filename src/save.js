// Kayıt: hesaplar ve ilerleme bu cihazda (localStorage) tutulur.
// Her kaydın sürüm numarası (v) vardır; oyun güncellenince migrate() eski kaydı
// yeni biçime çevirir, hiçbir şey silinmez. İleride Firebase'e aynı yapı taşınacak.
const KEY = 'pk_db';
const V = 3;
const USER_DEF = { name: '', pass: '', created: 0, best: 0, won: false, tutorialDone: false, kills: 0, games: 0, checkpoint: null, lastDaily: '', streak: 0, bonus: 0 };

function read() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }

function migrate(db) {
  if (!db || typeof db !== 'object') db = {};
  db.users ??= {}; db.current ??= '';
  // v1 (ilk sürüm): sadece rekor ve kazandı bilgisi vardı → ilk açılan hesaba aktarılır
  if (!db.v || db.v < 2) {
    const r = +(localStorage.getItem('pk_rekor') || 0);
    if (r || localStorage.getItem('pk_kazandi')) db.legacy = { best: r, won: !!localStorage.getItem('pk_kazandi') };
  }
  for (const k of Object.keys(db.users)) db.users[k] = { ...USER_DEF, ...db.users[k] };
  db.v = V;
  return db;
}

let db = migrate(read());
const write = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* depolama dolu/kapalı */ } };
write();

async function hash(name, pass) {
  const data = new TextEncoder().encode('pati-kalesi:' + name.toLowerCase() + ':' + pass);
  if (crypto?.subtle) { const b = await crypto.subtle.digest('SHA-256', data); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); }
  let h = 5381; for (const c of data) h = ((h << 5) + h + c) | 0; return 'd' + (h >>> 0).toString(16); // eski tarayıcı yedeği
}
const keyOf = (n) => n.trim().toLocaleLowerCase('tr');

export const Save = {
  get user() { return db.users[db.current] || null; },
  hasUsers() { return Object.keys(db.users).length > 0; },
  async register(name, pass) {
    name = name.trim();
    if (name.length < 2) return 'Kullanıcı adı en az 2 harf olmalı';
    if (pass.length < 3) return 'Şifre en az 3 karakter olmalı';
    const k = keyOf(name);
    if (db.users[k]) return 'Bu isim alınmış, başka bir isim dene';
    db.users[k] = { ...USER_DEF, name, pass: await hash(name, pass), created: Date.now() };
    if (db.legacy) { Object.assign(db.users[k], db.legacy); delete db.legacy; }
    db.current = k; write(); return null;
  },
  async login(name, pass) {
    const u = db.users[keyOf(name)];
    if (!u) return 'Böyle bir hesap yok. Yeni hesap açabilirsin';
    if (u.pass !== await hash(u.name, pass)) return 'Şifre yanlış';
    db.current = keyOf(name); write(); return null;
  },
  logout() { db.current = ''; write(); },
  update(fn) { const u = this.user; if (!u) return; fn(u); write(); },
  // günlük ödül: her yeni günde bir kez, art arda gelince büyür
  daily() {
    const u = this.user; if (!u) return 0;
    const today = new Date().toISOString().slice(0, 10);
    if (u.lastDaily === today) return 0;
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    u.streak = u.lastDaily === y ? Math.min(u.streak + 1, 7) : 1;
    u.lastDaily = today;
    const gift = 10 + u.streak * 5; u.bonus += gift; write(); return gift;
  },
};
