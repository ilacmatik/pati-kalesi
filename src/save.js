// Kayıt: hesaplar ve ilerleme telefonda (localStorage) tutulur; Firebase ayarlıysa buluta da yazılır.
// Her kaydın sürüm numarası (v) vardır; oyun güncellenince migrate() eski kaydı
// yeni biçime çevirir, hiçbir şey silinmez.
import { cloudEnabled, cloudRegister, cloudLogin, cloudSave, cloudLogout, cloudPeek } from './cloud.js?v=109';

const KEY = 'pk_db';
const V = 3;
const USER_DEF = { name: '', pass: '', uid: '', created: 0, updated: 0, best: 0, won: false, tutorialDone: false, kills: 0, games: 0, checkpoint: null, world: null, lastDaily: '', streak: 0, bonus: 0 };
const SYNC = ['cihaz', 'name', 'created', 'updated', 'best', 'won', 'tutorialDone', 'kills', 'games', 'checkpoint', 'world', 'lastDaily', 'streak', 'bonus'];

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
const pick = (u) => Object.fromEntries(SYNC.map((k) => [k, u[k] ?? null]));
// bu telefonun kimliği: iki cihaz aynı hesapla oynayınca hangisinin daha yeni olduğunu anlamak için
const CIHAZ = localStorage.getItem('pk_cihaz') || (() => { const x = 'c' + Math.random().toString(36).slice(2, 10); try { localStorage.setItem('pk_cihaz', x); } catch {} return x; })();
let syncT = 0, bekle = false;
function pushCloud(u, now) {
  if (!u?.uid || bekle) return;
  clearTimeout(syncT);
  const go = () => cloudSave(u.uid, { v: V, ...pick(u) });
  if (now) go(); else syncT = setTimeout(go, 1500);
}

export const Save = {
  get user() { return db.users[db.current] || null; },
  get cloud() { return cloudEnabled(); },
  hasUsers() { return Object.keys(db.users).length > 0; },
  async register(name, pass) {
    name = name.trim();
    if (name.length < 2) return 'Kullanıcı adı en az 2 harf olmalı';
    const min = cloudEnabled() ? 6 : 3;
    if (pass.length < min) return `Şifre en az ${min} karakter olmalı`;
    const k = keyOf(name);
    if (db.users[k]) return 'Bu isim bu telefonda zaten var, giriş yap';
    let uid = '';
    if (cloudEnabled()) {
      const r = await cloudRegister(name, pass);
      if (r.error) return r.error;
      if (r.offline) return 'Hesap açmak için internet gerekli';
      uid = r.uid;
    }
    db.users[k] = { ...USER_DEF, name, uid, pass: await hash(name, pass), created: Date.now(), updated: Date.now() };
    if (db.legacy) { Object.assign(db.users[k], db.legacy); delete db.legacy; }
    db.current = k; write(); pushCloud(db.users[k], true); return null;
  },
  async login(name, pass) {
    const k = keyOf(name);
    let local = db.users[k];
    if (cloudEnabled()) {
      const r = await cloudLogin(name, pass);
      if (r.error) return r.error;
      if (!r.offline) {
        // başka telefonda açılmış hesap olabilir: buluttaki kayıt daha yeniyse onu al
        const base = local || { ...USER_DEF, name: name.trim(), created: Date.now() };
        const cloudData = r.data || {};
        const merged = (cloudData.updated || 0) > (base.updated || 0) ? { ...base, ...pick({ ...USER_DEF, ...cloudData }) } : base;
        db.users[k] = { ...USER_DEF, ...merged, uid: r.uid, pass: await hash(merged.name || name, pass) };
        db.current = k; write();
        if ((cloudData.updated || 0) < (db.users[k].updated || 0) || !r.data) pushCloud(db.users[k], true);
        return null;
      }
      // çevrimdışı: telefondaki kayıtla devam
    }
    if (!local) return cloudEnabled() ? 'İnternet yok ve bu hesap bu telefonda kayıtlı değil' : 'Böyle bir hesap yok. Yeni hesap açabilirsin';
    if (local.pass !== await hash(local.name, pass)) return 'Şifre yanlış';
    db.current = k; write(); return null;
  },
  // bekleyen kaydı hemen buluta gönder (çıkmadan önce)
  async flush() { const u = this.user; clearTimeout(syncT); if (u?.uid) return cloudSave(u.uid, { v: V, ...pick(u) }); return false; },
  logout() { pushCloud(this.user, true); db.current = ''; write(); cloudLogout(); },
  update(fn) { const u = this.user; if (!u) return; fn(u); u.updated = Date.now(); u.cihaz = CIHAZ; write(); pushCloud(u); this.yedekle(); },
  // başka cihazda daha yeni kayıt var mı? (varsa seçim yapılana kadar buluta yazılmaz)
  async bulutKontrol() {
    const u = this.user; if (!u?.uid || !cloudEnabled()) return null;
    const d = await Promise.race([cloudPeek(u.uid), new Promise((r) => setTimeout(() => r(null), 4000))]);
    if (d && d.world && (d.updated || 0) > (u.updated || 0) + 5000 && d.cihaz && d.cihaz !== CIHAZ) { bekle = true; return d; }
    return null;
  },
  bulutuAl(d) { const u = this.user; db.users[db.current] = { ...u, ...pick({ ...USER_DEF, ...d }), uid: u.uid, pass: u.pass }; bekle = false; write(); },
  buradakiKalsin() { bekle = false; const u = this.user; u.updated = Date.now(); u.cihaz = CIHAZ; write(); pushCloud(u, true); },
  // günlük yedek: telefonda son 3 gün, bulutta 1 gün önceki
  yedekle() {
    const u = this.user; if (!u?.world) return; const gun = new Date().toISOString().slice(0, 10);
    if (localStorage.getItem('pk_yedek_gun') === gun) return; try { localStorage.setItem('pk_yedek_gun', gun); } catch {}
    let L = []; try { L = JSON.parse(localStorage.getItem('pk_yedek') || '[]'); } catch {}
    if (L[0]?.gun === gun) return;
    L.unshift({ gun, t: Date.now(), lvl: u.world.lvl, castle: u.world.castle, world: u.world }); L = L.slice(0, 3);
    try { localStorage.setItem('pk_yedek', JSON.stringify(L)); } catch { try { localStorage.setItem('pk_yedek', JSON.stringify(L.slice(0, 1))); } catch {} }
    if (u.uid && !bekle) cloudSave(u.uid, { yedek: { gun, t: Date.now(), lvl: u.world.lvl, castle: u.world.castle, world: u.world } });
  },
  yedekler() { try { return JSON.parse(localStorage.getItem('pk_yedek') || '[]'); } catch { return []; } },
  async bulutYedek() { const u = this.user; if (!u?.uid) return null; const d = await cloudPeek(u.uid); return d?.yedek || null; },
  yedekYukle(world) { const u = this.user; if (!u) return; u.world = world; u.updated = Date.now(); u.cihaz = CIHAZ; write(); pushCloud(u, true); },
  // günlük ödül: her yeni günde bir kez, art arda gelince büyür
  daily() {
    const u = this.user; if (!u) return 0;
    const today = new Date().toISOString().slice(0, 10);
    if (u.lastDaily === today) return 0;
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    u.streak = u.lastDaily === y ? Math.min(u.streak + 1, 7) : 1;
    u.lastDaily = today;
    const gift = 10 + u.streak * 5; u.bonus += gift; u.updated = Date.now(); write(); pushCloud(u); return gift;
  },
};
