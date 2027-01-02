// v181: Aile Adası sayfası: ada, günlük görevler, balon yarışı
import { ADA_BINA, ADA_GOREV, ADA_ESIK, ADA_KALE, adaSv, derbi, yarisSira, yarisOdul } from './ada.js?v=196';
import { AdaOyun } from './adaOyun.js?v=196';
import { adaEsitle } from './aileOyun.js?v=196';
const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;'), say = (n) => Math.floor(n).toLocaleString('tr-TR');
export const AdaSayfa = {
  adaYukle(zorla) { if (this._adB || (this._ad && !zorla)) return; this._adB = 1; adaEsitle(this.eco).then((r) => { this._adB = 0; this._ad = r; if (this.cur?.kind === 'ada') this.render(); }, () => { this._adB = 0; this._ad = { error: 'Bağlantı yok' }; }); },
  vAda() {
    const e = this.eco; if (!e.adaAcik()) return ['Aile Adası', `<div class="sec">Aile Adası ${ADA_KALE}. kalede açılır.</div>`]; this.adaYukle(); const A = e.ada, X = this._ad, D = X?.D, tab = this.adTab || 'gorev', hz = e.adaHazir(), od = D && e.adaYarisHazir(D, X.me), db = derbi();
    let h = `<div class="sekme alt-sekme">${[['gorev', 'Görevler', hz], ['ada', 'Ada', A.kum ? '!' : 0], ['yaris', 'Yarış', od ? 1 : 0]].map(([k, t, n]) => `<button class="${tab === k ? 'secili' : ''}" data-act="ad-tab" data-arg="${k}">${t}${n ? ` <i>${n}</i>` : ''}</button>`).join('')}</div>`;
    if (X?.error) h += `<div class="sec ad-hata"><small>${esc(X.error === 'izin' ? 'Aile bilgisi açılamadı' : X.error)}. Görevlerin sayılmaya devam eder.</small><button class="btn kucuk2" data-act="ad-yenile">Tekrar dene</button></div>`;
    if (tab === 'gorev') {
      h += `<div class="ad-derbi ${db ? 'acik' : ''}"><img src="img/y/${db ? 'is-defne' : 'is-pano'}.webp" alt=""><div><b>${db ? 'Derbi günü! Görevler iki kat' : 'Bugünkü üç görevin'}</b><small>${db ? 'Her görev 20 katkı ve 20 yarış puanı' : 'Her görev 10 katkı ve 10 yarış puanı. Hafta sonu derbide iki kat.'}</small></div></div>`;
      h += e.adaGun().map((q, i) => { const G = ADA_GOREV[q.id], v = e.adaIler(q), t = v >= q.n; return `<div class="ad-gv ${q.al ? 'al' : t ? 'hazir' : ''}"><img src="img/y/${G[1]}.webp" alt=""><div><b>${G[0]}</b><span class="pbar"><i style="width:${v / q.n * 100}%"></i></span><small>${say(v)} / ${say(q.n)}</small></div>${q.al ? '<em>✓</em>' : t ? `<button class="btn" data-act="ad-al" data-arg="${i}">Al</button>` : `<button class="btn ikincil" data-act="ac-menu" data-arg="${G[4]}">Git</button>`}</div>`; }).join('');
      h += `<div class="ad-kum"><img src="img/y/is-pati.webp" alt=""><div><b>${A.kum} katkın var</b><small>${A.kum ? 'Adada istediğin binaya ver, gücü bütün aileye işlesin.' : 'Görev bitirdikçe burada birikir.'}</small></div>${A.kum ? '<button class="btn" data-act="ad-tab" data-arg="ada">Adaya git</button>' : ''}</div>`;
    } else if (tab === 'ada') {
      const s = this.adSec && ADA_BINA[this.adSec] ? this.adSec : Object.keys(ADA_BINA)[0], P = (k) => +A.k[k] || 0, sv = adaSv(P(s)), B = ADA_BINA[s], hd = ADA_ESIK[sv], bs = sv ? ADA_ESIK[sv - 1] : 0, kat = Object.values(D?.kat || {}).sort((a, b) => b.n - a.n).slice(0, 3), et = (n) => s === 'tersane' ? `+${2 * n} kazma yeri` : `+%${B[2] * n}`;
      h += `<div class="ad-harita"><img src="img/sahne-ada.jpg" alt=""></div><div class="ad-bina">${Object.entries(ADA_BINA).map(([k, b]) => { const v = adaSv(P(k)); return `<button class="${s === k ? 'secili' : ''}" data-act="ad-sec" data-arg="${k}"><img src="img/y/ad-${k}.webp" alt="" class="${v ? '' : 'sol'}"><b>${b[0]}</b><small>${v ? `${v}. seviye` : 'Yapılıyor'}</small></button>`; }).join('')}</div>
        <div class="ad-det"><div><b>${B[0]}</b><small>${B[1]}: ${sv ? `<b>${et(sv)}</b>` : 'henüz yok'}${hd ? `, sonraki seviye <b>${et(sv + 1)}</b>` : ', son seviye'}</small><span class="pbar"><i style="width:${hd ? (P(s) - bs) / (hd - bs) * 100 : 100}%"></i></span><small>${hd ? `${say(P(s))} / ${say(hd)}` : 'Tamamlandı'}</small></div><button class="btn" data-act="ad-ver" data-arg="${s}" ${A.kum && hd && D ? '' : 'disabled'}>${A.kum ? `${A.kum} katkı ver` : 'Katkın yok'}</button></div>${kat.length ? `<small class="kr-not">En çok emek verenler: ${kat.map((x) => `${esc(x.ad)} (${say(x.n)})`).join(', ')}</small>` : ''}`;
    } else {
      const L = yarisSira(D?.y?.wk === A.y.wk ? D.y : null), mx = Math.max(60, ...L.map((x) => x.p)), i0 = L.findIndex((x) => x.uid === X?.me);
      if (od) h += `<div class="ad-kum"><img src="img/y/is-kursu.webp" alt=""><div><b>Geçen hafta ${od.sira}. oldun!</b><small>${this.odulYazi(yarisOdul(od.sira, Math.max(1, e.w.castle)))}${od.sira === 1 ? ', 2 kart paketi' : ''}</small></div><button class="btn" data-act="ad-odul">Al</button></div>`;
      const G = L.slice(0, 6); if (i0 >= 6) G[5] = L[i0]; h += `<div class="ad-gok">${G.length ? G.map((x, i) => `<div class="${x.uid === X.me ? 'ben' : ''}" style="left:${(i + .5) / G.length * 100}%;bottom:${3 + x.p / mx * 52}%;animation-delay:${-i * .7}s"><i>${L.indexOf(x) + 1}</i><img src="img/y/balon-${Math.max(1, Math.min(6, +x.b || 1))}.webp" alt=""><b>${esc(x.ad)}</b><small>${x.p} puan</small></div>`).join('') : `<p>${D ? 'Bu hafta kimse havalanmadı. İlk görevi bitir, ilk sen yüksel!' : 'Yükleniyor…'}</p>`}</div>
        <div class="ad-balon"><b>Balonun</b>${[1, 2, 3, 4, 5, 6].map((n) => `<button class="${A.b === n ? 'secili' : ''}" data-act="ad-balon" data-arg="${n}" aria-label="${n}. balon"><img src="img/y/balon-${n}.webp" alt=""></button>`).join('')}</div><small class="kr-not">Görev bitirdikçe yükselirsin. Yarış pazar gecesi biter, herkese sırasına göre ödül var.</small>`;
    }
    return ['Aile Adası', h];
  },
  // adanın kendisi (3D); açılamazsa düz sayfa ('duz') devreye girer
  adAc() {
    const c = this.cur && this.cur.kind !== 'ada' ? { ...this.cur } : null, g = this.g; (this.eco.w.mnGor ??= {}).ada = 1; this.close(); this._ad = null;
    try { new AdaOyun(g, this, (hata) => (hata ? this.open('ada', 'duz') : c && this.open(c.kind, c.arg))); } catch (e) { window.pkHata?.(e, 'ada'); g.alan?.kapat?.(); this.open('ada', 'duz'); }
  },
  adEylem(a, arg) {
    const e = this.eco, g = this.g;
    if (a === 'ad-tab') { this.adTab = arg; this.body.scrollTop = 0; } else if (a === 'ad-sec') this.adSec = arg; else if (a === 'ad-yenile') { this._ad = null; } else if (a === 'ad-balon') { e.ada.b = +arg; this.sfx.play('pop'); g.ui.save?.(); if (e.ada.y.p) this.adaYukle(true); }
    else if (a === 'ad-al') { const r = e.adaGorevAl(+arg); if (!r.ok) return g.ui.toast(r.why); this.sfx.play('win'); g.ui.toast(`+${r.n} katkı`, r.hepsi ? `Bugünün görevleri bitti! ${r.got.h60} saat hızlandırma kazandın` : 'Balonun da yükseldi, 2 adet 5 dk hızlandırma geldi', 'img/y/is-pati.webp'); g.hud?.(true); g.ui.save?.(); this.adaYukle(true); }
    else if (a === 'ad-ver') { if (this._adV) return; this._adV = 1; const once = e.adaLv(arg); adaEsitle(e, arg).then((r) => { this._adV = 0; if (r.error) return g.ui.toast(r.error); this._ad = r; const s = e.adaLv(arg); this.sfx.play(s > once ? 'levelup' : 'win'); if (s > once) g.ui.modal({ title: `${ADA_BINA[arg][0]} ${s}. seviye!`, img: `img/y/ad-${arg}.webp`, text: `Ailenizin emeğiyle büyüdü. ${ADA_BINA[arg][1]} bütün aile için arttı.`, btn: 'Harika!' }); else g.ui.toast(`${r.n} katkı verdin`, ADA_BINA[arg][0], `img/y/ad-${arg}.webp`); g.ui.save?.(); if (this.cur?.kind === 'ada') this.render(); }, () => { this._adV = 0; }); return; }
    else if (a === 'ad-odul') { const r = e.adaYarisAl(this._ad?.D, this._ad?.me); if (!r.ok) return g.ui.toast(r.why); this.sfx.play('win'); g.ui.toast(`Yarışta ${r.sira}. oldun!`, this.odulYazi(r.R), 'img/y/is-kursu.webp'); g.hud?.(true); g.ui.save?.(); }
  },
};
