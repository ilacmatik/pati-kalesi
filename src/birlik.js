// v146: Birlikler: kayıtlı asker takımları, düşmanın gücüne göre otomatik seçim ve seri sefer
import { UNITS, CAMPS } from './data.js?v=171';

export const SERI_N = 5;
export const Birlik = {
  get birlikler() { const L = (this.w.birlik ??= []); while (L.length < 3) L.push({ ad: `Birlik ${L.length + 1}`, u: null, sav: null }); return L; },
  birlikKaydet(i, units) {
    const b = this.birlikler[i]; if (!b || !this.armyCount(units)) return { ok: false, why: 'Önce asker seç' };
    b.u = Object.fromEntries(Object.entries(units).filter(([, n]) => n > 0)); b.sav = [...this.team.sav]; return { ok: true, b };
  },
  // kayıtlı birliği çağır: eksik asker varsa elde olan kadarı gelir; savaşçı kahramanlar da takıma girer
  birlikYukle(i) {
    const b = this.birlikler[i]; if (!b?.u) return null;
    const S = {}; for (const k in UNITS) S[k] = Math.min(this.army[k] || 0, b.u[k] || 0);
    const sav = (b.sav || []).filter((id) => this.heroLv(id) > 0); if (sav.length === 3) this.team.sav = sav;
    return S;
  },
  birlikAdla(i, ad) { const b = this.birlikler[i], t = String(ad || '').replace(/[<>&"]/g, '').trim().slice(0, 14); if (b && t) b.ad = t; },
  seferOran(units, id) { const n = this.armyCount(units); return n ? this.armyPower(units, id) * (this.res.yogurt >= this.erzak(n) ? 1.2 : 1) / Math.max(1, this.campPower(id)) : 0; },
  // kazanma ihtimali: resolveMarch düşman gücünü %90-110 arası oynatır
  seferSans(units, id) { return Math.max(0, Math.min(1, (this.seferOran(units, id) - .9) / .2)); },
  // düşmana en iyi gelen askerden başlayıp güç %25 fazla olana kadar seç; gerisi kalede nöbette kalır
  otoSec(id, kat = 1.25) {
    const S = {}, cp = this.campPower(id) * kat; for (const k in UNITS) S[k] = 0;
    const L = Object.keys(UNITS).filter((k) => this.army[k] > 0).sort((a, b) => (CAMPS[id].w[b] || 1) - (CAMPS[id].w[a] || 1) || this.unitPower(b, id) - this.unitPower(a, id));
    for (const erz of [1.2, 1]) {
      let kalan = cp / erz; for (const k in S) S[k] = 0;
      for (const k of L) { const p = this.unitPower(k, id), n = Math.min(this.army[k], Math.ceil(kalan / p)); S[k] = n; kalan -= n * p; if (kalan <= 0) break; }
      if (erz === 1 || this.res.yogurt >= this.erzak(this.armyCount(S))) break;
    }
    return S;
  },
  // seri sefer: ordu dönünce yeni kampa göre yeniden seçilip gönderilir. Saldırı yakınsa bekler.
  seriBaslat(id) { this.w.seri = { id, kalan: SERI_N - 1 }; },
  seriTick(now) {
    const s = this.w.seri; if (!s || this.w.march || Math.abs(Date.now() - now) > 5000) return;
    const bitir = (neden) => { this.w.seri = null; this.emit('seri', { neden }); };
    if (s.kalan < 1) return bitir('Seri sefer bitti, ordu dinleniyor');
    if (this.w.reports?.[0] && !this.w.reports[0].win) return bitir('Son sefer kaybedildi, seri durdu');
    if (this.w.raid.next - now < 45e3) return; // önce kaleyi savun
    const S = this.otoSec(s.id); if (this.seferSans(S, s.id) < .9) return bitir('Sonraki kamp güçlü: asker eğit ya da terfi ettir');
    if (this.sendMarch(s.id, S, now).ok) s.kalan--; else bitir('Ordu gönderilemedi');
  },
};
