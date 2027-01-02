// v181: kart gönderme, Aile Adası ve podyumun buluta giden işleri (profil, hediye kutusu, aile/ada ve aile/podyum belgeleri)
import { cloudPazar, cloudPazarYaz, cloudGift } from './cloud.js?v=196';
import { onlineOn, kimim, loadBoard } from './online.js?v=196';
import { adaYaz } from './ada.js?v=196';
import { podYaz } from './haftalik.js?v=196';
import { hafta } from './aileHedef.js?v=196';
const YOK = 'Bağlantı yok, biraz sonra tekrar dene';
export async function kartGonder(eco, uid, id) {
  if (!onlineOn()) return { ok: false, why: YOK }; if (eco.kartGonderHak() < 1) return { ok: false, why: 'Bugün 5 kart gönderdin, yarın yine gönderebilirsin' }; if (eco.kartVar(id) < 2) return { ok: false, why: 'Bu kartın fazlası yok' };
  if (!await cloudGift(uid, { ad: kimim().ad, kart: id })) return { ok: false, why: YOK }; return { ok: true, y: eco.kartGonderildi(id) };
}
export async function kartAile() { const r = await loadBoard(); return r.error ? r : { list: r.list.filter((p) => p.uid !== r.me && p.kart), hepsi: r.list.length }; }
// ada: yarış puanımı yazar, istenirse binaya katkı ekler; güncel belgeyi döner
let sira = Promise.resolve();
export function adaEsitle(eco, bina = null) { return (sira = sira.catch(() => {}).then(() => adaIs(eco, bina))); }
async function adaIs(eco, bina) {
  if (!onlineOn()) return { error: YOK }; const A = eco.ada, me = kimim(), wk = hafta(), n = bina ? A.kum : 0;
  if (!bina && !(A.y.p > 0)) { const r = await cloudPazar('ada'); if (r.error) return r; eco.adaOku(r.ilan); return { D: r.ilan, me: r.me }; }
  const y = await cloudPazarYaz((D, uid) => adaYaz(D, uid, me.ad, { wk, p: A.y.p, b: A.b, bina, n }), 'ada'); if (!y.ok) return { error: YOK };
  if (n) A.kum = Math.max(0, A.kum - n); eco.adaOku(y.sonuc); return { D: y.sonuc, me: me.uid, n };
}
export async function podyumOku() { if (!onlineOn()) return { error: YOK }; const r = await cloudPazar('podyum'); return r.error ? r : { D: r.ilan, me: r.me }; }
export async function podyumYaz(o) { if (!onlineOn()) return { error: YOK }; const y = await cloudPazarYaz((D, uid) => podYaz(D, uid, { wk: hafta(), ...o, ...(o.foto ? { foto: { ...o.foto, ad: kimim().ad } } : {}) }), 'podyum'); return y.ok ? { D: y.sonuc, me: kimim().uid } : { error: YOK }; }
