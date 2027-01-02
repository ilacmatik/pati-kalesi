// v181: Tombala, kostüm podyumu ve haftanın kuralı sayfaları
import { kuralOf, TOMB_AD, tombOdul, tema, PROP, podSira } from './haftalik.js?v=196';
import { TombalaOyun } from './tombalaOyun.js?v=196';
import { kilicSinir } from './kilic.js?v=196';
import { PodyumOyun } from './podyumOyun.js?v=196';
import { EsirOyun } from './esirOyun.js?v=196';
import { CarkOyun } from './carkOyun.js?v=196';
import { podyumOku, podyumYaz } from './aileOyun.js?v=196';
import { KOSTUM } from './yenilik.js?v=196';
import { DOST } from './efsaneYolu.js?v=196';
import { hafta } from './aileHedef.js?v=196';
const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;'); export const podGecer = (f) => ({ k: KOSTUM.some((x) => x.id === f?.k) ? f.k : 'klasik', c: Math.max(1, Math.min(4, Math.floor(+f?.c) || 1)), d: DOST[f?.d] ? f.d : '', s: PROP.includes(f?.s) ? f.s : '', kl: kilicSinir(f?.kl) });
export const podFoto = (f0, o = '') => { const f = podGecer(f0); return `<div class="pd-foto ${o}"><span style="background-image:url(img/ks-${f.k}.jpg)"></span><img src="img/y/cer-${f.c}.webp" alt="">${f.d ? `<img class="pd-d" src="img/y/dost-${f.d}.webp" alt="">` : ''}${f.s ? `<img class="pd-s" src="img/y/${f.s}.webp" alt="">` : ''}</div>`; };
export const HaftalikSayfa = {
  kuralKart() { const e = this.eco; if ((e.w.castle || 1) < 4) return ''; const K = kuralOf(); return `<div class="hk-kural" style="background-image:url(${K.img})"><div><small>Haftanın kuralı</small><b>${K.ad}</b><span>${K.yazi}</span></div></div>`; },
  // ---------- tombala: 3D masa; açılamazsa düz sayfa ('duz')
  tbAc() {
    const c = this.cur && this.cur.kind !== 'tombala' ? { ...this.cur } : null, g = this.g; (this.eco.w.mnGor ??= {}).tombala = 1; this.close(); this._tbSon = null;
    try { new TombalaOyun(g, (hata) => (hata ? this.open('tombala', 'duz') : c && this.open(c.kind, c.arg))); } catch (e) { window.pkHata?.(e, 'tombala'); g.alan?.kapat?.(); this.open('tombala', 'duz'); }
  },
  vTombala() {
    const e = this.eco; if (!e.tombAcik()) return ['Aile Tombalası', '<div class="sec">Tombala 5. kalede açılır.</div>']; const T = e.tomb, bek = e.tombBekler(), jk = e.tombJoker(), sat = e.tombSatir(), hz = e.tombHazir(), son = this._tbSon || [];
    return ['Aile Tombalası', `<div class="tb-sahne"><img src="img/sahne-tombala.jpg" alt="">${son.length ? `<div class="tb-top">${son.map((n, i) => `<i class="${T.t.includes(n) ? 'tut' : ''}" style="animation-delay:${i * .16}s">${n}</i>`).join('')}</div>` : ''}</div>
      ${bek ? `<button class="btn buyuk" data-act="tb-cek">${bek > 1 ? `Biriken ${bek} günün sayılarını çek` : 'Bugünün sayılarını çek'}</button>` : `<div class="tb-bilgi">${e.tombGun() >= 7 ? 'Haftanın son sayıları çekildi. Yarın yeni kart!' : 'Bugünün 12 sayısı çekildi, yarın yenileri gelir.'}</div>`}
      <div class="tb-kart">${T.t.map((n) => n ? `<button class="${T.jk.includes(n) ? 'jk' : e.tombIsaret(n) ? 'var' : ''}" data-act="tb-jok" data-arg="${n}" aria-label="${n}${e.tombIsaret(n) ? ', kapalı' : ''}">${n}</button>` : '<span></span>').join('')}</div>
      <div class="tb-jok"><img src="img/y/gu-sans.webp" alt=""><small>${jk > 0 ? `<b>${jk} jokerin var.</b> Çıkmayan bir sayıya dokun, kapansın.` : 'İki günde bir joker gelir, çıkmayan bir sayıyı kapatır.'}</small></div>
      <div class="tb-odul">${TOMB_AD.map((a, i) => { const al = T.od.includes(i), h = !al && sat > i && T.od.length === i; return `<div class="${al ? 'al' : h ? 'hazir' : ''}"><b>${a}</b><small>${i + 1} satır</small><span class="ok-satir">${this.odulKare(tombOdul(i, Math.max(1, e.w.castle)))}</span>${al ? '<em>✓ Aldın</em>' : `<button class="btn kucuk2" data-act="tb-al" ${h && hz ? '' : 'disabled'}>Al</button>`}</div>`; }).join('')}</div>`];
  },
  // ---------- zindanın içi: 3D; açılamazsa zindan binasının sayfasındaki liste
  esAc() {
    const c = this.cur ? { ...this.cur } : null, g = this.g, bina = () => { const b = this.eco.done('zindan')[0]; if (b) this.open('bina', b.id); }; this.close();
    try { new EsirOyun(g, (hata) => (hata ? bina() : c && this.open(c.kind, c.arg))); } catch (e) { window.pkHata?.(e, 'esir'); g.alan?.kapat?.(); bina(); }
  },
  // ---------- şans çarkı: 3D panayır çadırı; açılamazsa düz sayfa ('duz')
  ckAc() {
    const c = this.cur && this.cur.kind !== 'cark' ? { ...this.cur } : null, g = this.g; this.close();
    try { new CarkOyun(g, (hata) => (hata ? this.open('cark', 'duz') : c && this.open(c.kind, c.arg))); } catch (e) { window.pkHata?.(e, 'cark'); g.alan?.kapat?.(); this.open('cark', 'duz'); }
  },
  // ---------- podyum: 3D sahne; açılamazsa düz sayfa ('duz')
  pdAc() {
    const c = this.cur && this.cur.kind !== 'podyum' ? { ...this.cur } : null, g = this.g; (this.eco.w.mnGor ??= {}).podyum = 1; this.close();
    try { new PodyumOyun(g, (hata) => (hata ? this.open('podyum', 'duz') : c && this.open(c.kind, c.arg))); } catch (e) { window.pkHata?.(e, 'podyum'); g.alan?.kapat?.(); this.open('podyum', 'duz'); }
  },
  podYukle(zorla) { if (this._pdB || (this._pd && !zorla)) return; this._pdB = 1; podyumOku().then((r) => { this._pdB = 0; this._pd = r; if (this.cur?.kind === 'podyum') this.render(); }, () => { this._pdB = 0; this._pd = { error: 'Bağlantı yok' }; }); },
  vPodyum() {
    const e = this.eco, X = this._pd, T = tema(), wk = hafta(); this.podYukle(); const P = X?.D?.wk === wk ? X.D : { wk, g: {}, oy: {} }, ben = P.g[X?.me], hz = X?.D && e.podHazir(X.D, X.me), F = X && !X.error ? (this._pdF ??= podGecer(ben || { k: e.w.kostum, c: 1, d: e.w.eyol?.dost, s: '' })) : null;
    let h = `<div class="pd-sahne"><img src="img/sahne-podyum.jpg" alt=""><div><small>Haftanın teması</small><b>${T.ad}</b></div></div>`;
    if (X?.error) return ['Kostüm Podyumu', h + `<div class="sec"><small>${esc(X.error === 'izin' ? 'Podyum açılamadı' : X.error)}. Biraz sonra tekrar dene.</small></div>`]; if (!X) return ['Kostüm Podyumu', h + '<div class="sec"><small>Podyum hazırlanıyor…</small></div>'];
    if (hz) h += `<div class="ad-kum"><img src="img/y/is-kursu.webp" alt=""><div><b>Geçen hafta ${hz.sira}. oldun!</b><small>Ödülün hazır</small></div><button class="btn" data-act="pd-odul">Al</button></div>`;
    if (!ben || this.pdDuz) {
      const tab = this.pdTab || 'k', kt = KOSTUM.filter((k) => { try { return k.sart(e); } catch { return false; } }), sec = { k: () => kt.map((k) => [k.id, `<img class="yuv" src="img/ks-${k.id}.jpg" alt="${k.ad}">${T.k.includes(k.id) ? '<i>★</i>' : ''}`]), c: () => [1, 2, 3, 4].map((c) => [c, `<img src="img/y/cer-${c}.webp" alt="${c}. çerçeve">`]), d: () => [['', '<small>Yok</small>'], ...Object.keys(DOST).filter((d) => e.dostVar(d)).map((d) => [d, `<img src="img/y/dost-${d}.webp" alt="${DOST[d].ad}">`])], s: () => [['', '<small>Yok</small>'], ...PROP.map((s) => [s, `<img src="img/y/${s}.webp" alt="">${T.s.includes(s) ? '<i>★</i>' : ''}`])] }[tab]();
      return ['Kostüm Podyumu', h + `<div class="pd-duz">${podFoto(F, 'buyuk')}<div><b>${ben ? 'Fotoğrafını değiştir' : 'Fotoğrafını hazırla'}</b><small>Temaya uyan ★ kostüm 2, ★ eşya 1 puan getirir. Gerisi ailenin yıldızları!</small></div></div><div class="sekme alt-sekme">${[['k', 'Kostüm'], ['c', 'Çerçeve'], ['s', 'Eşya'], ['d', 'Dost']].map(([k, t]) => `<button class="${tab === k ? 'secili' : ''}" data-act="pd-tab" data-arg="${k}">${t}</button>`).join('')}</div><div class="pd-sec">${sec.map(([v, ic]) => `<button class="${String(F[tab]) === String(v) ? 'secili' : ''}" data-act="pd-koy" data-arg="${v}">${ic}</button>`).join('')}</div><button class="btn buyuk" data-act="pd-kat">${ben ? 'Kaydet' : 'Podyuma çık'}</button>`]; }
    const L = podSira(P), oy = P.oy[X.me] || {}; h += `<div class="pd-liste">${L.map((x, i) => `<div class="${x.uid === X.me ? 'ben' : ''}"><em>${i + 1}</em>${podFoto(x)}<b>${esc(x.ad || 'Kedi')}</b><small>${x.p} puan</small>${x.uid === X.me ? '<button class="btn ikincil kucuk2" data-act="pd-duz">Değiştir</button>' : `<span class="pd-yl" role="group" aria-label="Yıldız ver">${[1, 2, 3, 4, 5].map((n) => `<button class="${(oy[x.uid] || 0) >= n ? 'var' : ''}" data-act="pd-oy" data-arg="${x.uid}|${n}" aria-label="${n} yıldız">★</button>`).join('')}</span>`}</div>`).join('')}</div><small class="kr-not">${L.length < 2 ? 'Aileni de çağır, birbirinize yıldız verin.' : 'Herkese bir oy verebilir, istersen değiştirebilirsin.'} Pazar gecesi biter, katılan herkese ödül var.</small>`;
    return ['Kostüm Podyumu', h];
  },
  hfEylem(a, arg) {
    const e = this.eco, g = this.g;
    if (a === 'tb-cek') { this._tbSon = []; let n = 0; for (;;) { const r = e.tombCek(); if (!r.ok) break; this._tbSon = r.L; n += r.tut.length; } this.sfx.play('drop'); g.ui.toast(n ? `Kartında ${n} sayı kapandı!` : 'Bu sefer kartına sayı düşmedi', n ? '' : 'Jokerin varsa çıkmayan sayıya dokun', 'img/sahne-tombala.jpg'); g.ui.save?.(); }
    else if (a === 'tb-jok') { if (e.tombIsaret(+arg)) return; const r = e.tombJokerKoy(+arg); if (!r.ok) return g.ui.toast(r.why); this.sfx.play('pop'); g.ui.save?.(); }
    else if (a === 'tb-al') { const r = e.tombAl(); if (!r.ok) return g.ui.toast(r.why); this.sfx.play(r.i === 2 ? 'levelup' : 'win'); if (r.i === 2) g.ui.modal({ title: 'TOMBALA!', img: 'img/sahne-tombala.jpg', text: `Bütün kartı kapattın! ${this.odulYazi(r.R)} ve 3 kart paketi senin.`, btn: 'Yaşasın!' }); else g.ui.toast(`${TOMB_AD[r.i]}!`, this.odulYazi(r.R), 'img/sahne-tombala.jpg'); g.hud?.(true); g.ui.save?.(); }
    else if (a === 'pd-tab') this.pdTab = arg; else if (a === 'pd-koy') { this._pdF[this.pdTab || 'k'] = this.pdTab === 'c' ? +arg : arg || ''; this.sfx.play('pop'); } else if (a === 'pd-duz') { this.pdDuz = 1; this._pdF = null; this.body.scrollTop = 0; }
    else if (a === 'pd-kat' || a === 'pd-oy') { if (this._pdM) return; this._pdM = 1; const kat = a === 'pd-kat', [u, n] = String(arg || '').split('|'), once = this._pd; if (!kat && once?.D?.oy) (once.D.oy[once.me] ??= {})[u] = +n;
      podyumYaz(kat ? { foto: { ...this._pdF, kl: this.eco.kilicNo() } } : { oy: [u, +n] }).then((r) => { this._pdM = 0; if (r.error) { this._pd = null; g.ui.toast(r.error); } else { this._pd = r; if (kat) { this.pdDuz = 0; this.sfx.play('win'); g.ui.toast('Podyumdasın!', 'Ailen artık sana yıldız verebilir', 'img/sahne-podyum.jpg'); } } if (this.cur?.kind === 'podyum') this.render(); }, () => { this._pdM = 0; }); if (kat) return; this.sfx.play('pop'); }
    else if (a === 'pd-odul') { const r = e.podAl(this._pd?.D, this._pd?.me); if (!r.ok) return g.ui.toast(r.why); this.sfx.play('win'); g.ui.toast(`Podyumda ${r.sira}. oldun!`, this.odulYazi(r.R) + ', kart paketi', 'img/y/is-kursu.webp'); g.hud?.(true); g.ui.save?.(); }
  },
};
