// Kayıt: hesaplar ve ilerleme telefonda (localStorage) tutulur; Firebase ayarlıysa buluta da yazılır.
// Her kaydın sürüm numarası (v) vardır; oyun güncellenince migrate() eski kaydı
// yeni biçime çevirir, hiçbir şey silinmez.
import { cloudEnabled, cloudRegister, cloudLogin, cloudSave, cloudLogout, cloudPeek, cloudHesapSil } from './cloud.js?v=170';

const KEY = 'pk_db';
const V = 3;
const USER_DEF = { name: '', pass: '', uid: '', created: 0, updated: 0, best: 0, won: false, tutorialDone: false, kills: 0, games: 0, checkpoint: null, world: null, lastDaily: '', streak: 0, bonus: 0, devir: null };
export const DEVIR_GUN = 7; // devredilen krallığın saklandığı süre
const SYNC = ['cihaz', 'name', 'created', 'updated', 'best', 'won', 'tutorialDone', 'kills', 'games', 'checkpoint', 'world', 'lastDaily', 'streak', 'bonus', 'devir'];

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
const acilisTaban = Object.fromEntries(Object.entries(db.users).map(([k, u]) => [k, u.updated || 0])); // bu açılıştan önceki son kayıt anı
let yazT = 0;
// v145: telefona yazılamazsa önce eski yedekleri küçültüp yeniden dener, yine olmazsa oyuncuya söyler
const write = () => {
  const v = JSON.stringify(db), dene = () => { try { localStorage.setItem(KEY, v); return true; } catch { return false; } }; if (dene()) return true;
  try { const L = JSON.parse(localStorage.getItem('pk_yedek') || '[]'); localStorage.setItem('pk_yedek', JSON.stringify(L.slice(0, 1))); } catch { /* yok */ } if (dene()) return true;
  try { localStorage.removeItem('pk_yedek'); localStorage.removeItem('pk_hata'); } catch { /* yok */ } if (dene()) return true;
  if (Date.now() - yazT > 120000) { yazT = Date.now(); Save.onYazilamadi?.(); } return false;
};
try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* depolama kapalı */ }

async function hash(name, pass) {
  const data = new TextEncoder().encode('pati-kalesi:' + name.toLowerCase() + ':' + pass);
  if (crypto?.subtle) { const b = await crypto.subtle.digest('SHA-256', data); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); }
  let h = 5381; for (const c of data) h = ((h << 5) + h + c) | 0; return 'd' + (h >>> 0).toString(16); // eski tarayıcı yedeği
}
const keyOf = (n) => n.trim().toLocaleLowerCase('tr');
const pick = (u) => Object.fromEntries(SYNC.map((k) => [k, u[k] ?? null]));
// bu telefonun kimliği: iki cihaz aynı hesapla oynayınca hangisinin daha yeni olduğunu anlamak için
const CIHAZ = localStorage.getItem('pk_cihaz') || (() => { const x = 'c' + Math.random().toString(36).slice(2, 10); try { localStorage.setItem('pk_cihaz', x); } catch {} return x; })();
let syncT = 0, bekle = false, sonBulut = 0, suruyor = null; const ARA = 45000; // buluta en sık 45 sn'de bir (çıkarken hemen)
// buluttaki kaydın sahibi biz miyiz: aynı cihaz, ya da en son gördüğümüz kayıt. Buluta hiç yazılmadıysa bile başka cihazın kaydı sorulmadan ezilmez
const benimMi = (u) => (v) => !v.world || !v.cihaz || v.cihaz === CIHAZ || (v.updated || 0) === (u.bulutT || acilisTaban[db.current] || 0);
async function gonder(u) {
  if (!u?.uid || bekle) return false; if (suruyor) await suruyor;
  const t = u.updated, is = cloudSave(u.uid, { v: V, ...pick(u) }, benimMi(u)); suruyor = is; let r; try { r = await is; } finally { suruyor = null; } sonBulut = Date.now();
  if (r === true) { u.bulutT = t; write(); return true; }
  if (r?.cakisma) { bekle = true; Save.onCakisma?.(r.cakisma); return 'cakisma'; } return false;
}
function pushCloud(u, now) {
  if (!u?.uid || bekle) return;
  if (now) { clearTimeout(syncT); syncT = 0; gonder(u); return; } if (syncT) return;
  syncT = setTimeout(() => { syncT = 0; gonder(Save.user); }, Math.max(1500, sonBulut + ARA - Date.now()));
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
        const bulutYeni = (cloudData.updated || 0) > (base.updated || 0), merged = bulutYeni ? { ...base, ...pick({ ...USER_DEF, ...cloudData }) } : base;
        db.users[k] = { ...USER_DEF, ...merged, uid: r.uid, pass: await hash(merged.name || name, pass), ...(bulutYeni || !local ? { bulutT: cloudData.updated || 0 } : {}) }; acilisTaban[k] = db.users[k].updated || 0; bekle = false;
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
  async flush() { clearTimeout(syncT); syncT = 0; return gonder(this.user); },
  async logout() { clearTimeout(syncT); syncT = 0; await Promise.race([gonder(this.user), new Promise((r) => setTimeout(r, 3000))]); db.current = ''; write(); cloudLogout(); },
  // v164: hesabı her yerden siler. Hata yazısı ya da null döner
  async hesapSil(pass) {
    const k = db.current, u = db.users[k]; if (!u) return 'Açık hesap yok';
    clearTimeout(syncT); syncT = 0; if (suruyor) await suruyor.catch(() => {});
    if (u.uid) { const r = await cloudHesapSil(u.uid, u.name, pass); if (r.offline) return 'Hesabı silmek için internet gerekli'; if (!r.ok) return r.error || 'Silinemedi, tekrar dene'; }
    else if (u.pass !== await hash(u.name, pass)) return 'Şifre yanlış';
    this._unut(k); return null;
  },
  // yalnız bu telefondan kaldırır: son hâli buluta gitmeden silinmez
  async telefondanKaldir() {
    const k = db.current, u = db.users[k]; if (!u?.uid) return 'Bu hesap yalnız bu telefonda, kaldırılırsa kaybolur';
    clearTimeout(syncT); syncT = 0; if (await gonder(u) !== true) return 'Son hâli buluta gönderilemedi. İnternetini kontrol edip tekrar dene';
    this._unut(k); await cloudLogout(); return null;
  },
  _unut(k) { // hesabın telefondaki izi: kayıt ve yedekler
    clearTimeout(syncT); syncT = 0; this.kilitli = true; const L = this._tumYedek().filter((y) => y.kim && y.kim !== k);
    try { localStorage.setItem('pk_yedek', JSON.stringify(L)); localStorage.removeItem('pk_yedek_gun'); localStorage.removeItem('pk_admin'); } catch { /* yok */ }
    delete db.users[k]; db.current = ''; bekle = false; write();
  },
  update(fn) { const u = this.user; if (!u) return false; fn(u); u.updated = Date.now(); u.cihaz = CIHAZ; const ok = write(); pushCloud(u); this.yedekle(); return ok; },
  // başka cihazda daha yeni kayıt var mı? (varsa seçim yapılana kadar buluta yazılmaz)
  async bulutKontrol() { // hızlı ön bakış; cevap gecikirse sorun değil: gonder() yazmadan önce zaten kontrol eder
    const u = this.user; if (!u?.uid || !cloudEnabled()) return null;
    const d = await Promise.race([cloudPeek(u.uid), new Promise((r) => setTimeout(() => r(null), 4000))]);
    if (d && d.world && !benimMi(u)(d)) { bekle = true; return d; }
    return null;
  },
  // seçilmeyen kayıt silinmez, telefondaki yedeklere eklenir
  sakla(world, ad) { if (!world) return; let L = this._tumYedek(); L.unshift({ kim: db.current, gun: ad + Date.now(), ad, t: Date.now(), lvl: world.lvl, castle: world.castle, world }); try { localStorage.setItem('pk_yedek', JSON.stringify(L.slice(0, 4))); } catch { /* dolu */ } },
  bulutuAl(d) { const u = this.user; this.sakla(u.world, 'telefon'); db.users[db.current] = { ...u, ...pick({ ...USER_DEF, ...d }), uid: u.uid, pass: u.pass, bulutT: d.updated || 0 }; acilisTaban[db.current] = d.updated || 0; bekle = false; write(); },
  buradakiKalsin(d) { const u = this.user; if (d) { this.sakla(d.world, 'bulut'); u.bulutT = d.updated || 0; } bekle = false; u.updated = Date.now(); u.cihaz = CIHAZ; write(); pushCloud(u, true); },
  // günlük yedek: telefonda son 3 gün, bulutta 1 gün önceki
  yedekle() {
    const u = this.user; if (!u?.world) return; const gun = new Date().toISOString().slice(0, 10);
    if (localStorage.getItem('pk_yedek_gun') === gun) return; try { localStorage.setItem('pk_yedek_gun', gun); } catch {}
    let L = this._tumYedek();
    if (L.some((y) => y.gun === gun && (!y.kim || y.kim === db.current))) return;
    L.unshift({ kim: db.current, gun, t: Date.now(), lvl: u.world.lvl, castle: u.world.castle, world: u.world }); L = [...L.filter((y) => !y.ad).slice(0, 3), ...L.filter((y) => y.ad).slice(0, 1)];
    try { localStorage.setItem('pk_yedek', JSON.stringify(L)); } catch { try { localStorage.setItem('pk_yedek', JSON.stringify(L.slice(0, 1))); } catch {} }
    if (u.uid && !bekle) cloudSave(u.uid, { yedek: { gun, t: Date.now(), lvl: u.world.lvl, castle: u.world.castle, world: JSON.parse(JSON.stringify(u.world)) } }, benimMi(u));
  },
  _tumYedek() { try { return JSON.parse(localStorage.getItem('pk_yedek') || '[]'); } catch { return []; } },
  yedekler() { return this._tumYedek().filter((y) => !y.kim || y.kim === db.current); }, // başka hesabın yedeği görünmez
  async bulutYedek() { const u = this.user; if (!u?.uid) return null; const d = await cloudPeek(u.uid); return d?.yedek || null; },
  // v169: devredilen krallık hesapta saklanır (metin olarak: bulutta tek alan). Süre bitince silinir
  devirYaz(world, now = Date.now()) { const u = this.user; if (!u || !world) return false; const once = u.devir; u.devir = { t: now, until: now + DEVIR_GUN * 864e5, lvl: world.lvl || 1, castle: world.castle || 1, reign: world.reign || 1, world: JSON.stringify(world) }; if (write()) return true; u.devir = once || null; return false; },
  devirBak(now = Date.now()) { const u = this.user, D = u?.devir; if (!D) return null; if (now > D.until) { this.devirSil(); return null; } return D; },
  devirSil() { const u = this.user; if (!u?.devir) return; u.devir = null; u.updated = Date.now(); u.cihaz = CIHAZ; write(); pushCloud(u); },
  devirDon() { const u = this.user, D = this.devirBak(); if (!D) return false; let w; try { w = JSON.parse(D.world); } catch { return false; } if (!w?.bld) return false; const yeni = u.world; u.world = w; u.devir = null; u.updated = Date.now(); u.cihaz = CIHAZ; if (!write()) { u.world = yeni; u.devir = D; return false; } this.kilitli = true; this.sakla(yeni, 'geri'); pushCloud(u, true); return true; },
  yedekYukle(world) { const u = this.user; if (!u) return; this.kilitli = true; this.sakla(u.world, 'geri'); u.world = world; u.updated = Date.now(); u.cihaz = CIHAZ; write(); pushCloud(u, true); },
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
