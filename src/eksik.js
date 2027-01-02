// v191: eksik ürüne basınca "Pazardan tamamla" penceresi. Fiyat ve kurallar Pazar'daki Takas ile aynıdır (10'luk partiler, alındıkça fiyat kayar).
import { RES, TRADE, YALNIZ_SAT, MKT } from './data.js?v=198';
const say = (n) => Math.floor(n).toLocaleString('tr-TR'), alinir = (k) => TRADE.includes(k) && !YALNIZ_SAT.includes(k);
export const EksikEko = {
  ekAlinir(k) { return alinir(k) && this.done('pazar').length > 0; },
  // N: { ürün: gereken }. Dönen satır: eksik, alınacak (10'un katı), tutar, neden alınamadığı
  ekListe(N, now = Date.now()) {
    return Object.entries(N).filter(([k, n]) => k !== 'konserve' && RES[k] && this.elde(k) < n).map(([k, n]) => { const ek = Math.ceil(n - this.elde(k)), q = Math.ceil(ek / MKT.lot) * MKT.lot, S = { k, n, ek, q, f: 0, why: '' }; if (!alinir(k)) S.why = 'Pazarda satılmıyor'; else if (!this.done('pazar').length) S.why = 'Önce Pazar kur'; else if ((this.res[k] || 0) + q > this.capOf(k)) S.why = `Depon en çok ${say(this.capOf(k))} alıyor`; else S.f = this.quote(k, true, q, now).total; return S; });
  },
  ekAl(N, tek, now = Date.now()) {
    const L = this.ekListe(N, now).filter((s) => !s.why && (!tek || s.k === tek)); if (!L.length) return { ok: false, why: 'Alınacak ürün yok' }; if (L.reduce((a, s) => a + s.f, 0) > this.res.konserve) return { ok: false, why: 'Konserve yetmiyor' };
    let p = 0; const al = {}; for (const s of L) { const r = this.tradeN(s.k, true, s.q, now); if (r.ok) { al[s.k] = r.n; p += r.money; } } return { ok: Object.keys(al).length > 0, al, p, why: 'Olmadı' };
  },
};
export const EksikSayfa = {
  // maliyet içinde pazardan alınabilecek eksik varsa düğmenin taşıyacağı liste ("odun:50,tas:20"), yoksa boş
  ekArg(c, mult = 1) { const e = this.eco, L = Object.entries(c).map(([k, v]) => [k, Math.ceil(v * mult)]); return L.some(([k, n]) => k !== 'konserve' && e.elde(k) < n && e.ekAlinir(k)) ? L.map((q) => q.join(':')).join(',') : ''; },
  // "Kaynak yetmiyor" yazısının yerine düğme koyar; her yazı kendinden önceki maliyetin eksiğini taşır
  // sipariş ve mektup: eksik pazarda varsa düğme onu aldırır, yoksa yalnız bilgi verir
  sipEksik(items) { const a = this.ekArg(items); return a ? `<button class="btn kucuk2 ikincil" data-act="eksik" data-arg="${a}">Eksiği al</button>` : '<button class="btn kucuk2" disabled>Ürün eksik</button>'; },
  ekDugme(html) { let son = ''; return html.replace(/data-act="eksik" data-arg="([^"]+)"|class="costs"|<small class="why">([^<]*?)Kaynak yetmiyor<\/small>/g, (m, a, on) => { if (a) { son = a; return m; } if (m[0] === 'c') { son = ''; return m; } const s = son; son = ''; return s ? `<button class="btn kucuk2 ek-dug" data-act="eksik" data-arg="${s}">Eksikleri pazardan al</button>` : m; }); },
  ekAc(arg) {
    const e = this.eco, N = Object.fromEntries(arg.split(',').map((q) => { const [k, n] = q.split(':'); return [k, +n]; })), o = document.createElement('div'); document.querySelector('.ekk')?.remove(); o.className = 'ekk'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Eksikleri pazardan al'); this.sfx.play('pop'); let zam = 0;
    const kapat = () => { clearInterval(zam); o.remove(); }, ciz = () => {
      const L = e.ekListe(N), A = L.filter((s) => !s.why), top = A.reduce((a, s) => a + s.f, 0), var_ = e.res.konserve, yet = top <= var_, kal = var_ - top, ger = N.konserve || 0, h = `<div class="ekk-ic"><div class="ekk-ust"><b>Eksikleri pazardan al</b><button data-e="kapat" aria-label="Kapat"><img src="img/mo/i-carpi.webp" alt=""></button></div>${L.map((s) => `<div class="ekk-sat"><img src="${RES[s.k].img}" alt=""><div><b>${RES[s.k].ad}</b><small>${say(s.ek)} eksik${s.why ? `. ${s.why}` : s.q !== s.ek ? `, ${say(s.q)} alınır` : ''}</small></div>${s.why ? `<button class="btn kucuk2 ikincil" data-e="uret:${s.k}">Üretildiği yer</button>` : `<button class="btn kucuk2" data-e="al:${s.k}" ${s.f <= var_ ? '' : 'disabled'}><img src="img/konserve.png" alt="">${say(s.f)}</button>`}</div>`).join('')}
        ${A.length ? `<button class="btn buyuk" data-e="al" ${yet ? '' : 'disabled'}>${yet ? `${A.length > 1 ? 'Hepsini al' : 'Satın al'}: ${say(top)} konserve` : 'Konserve yetmiyor'}</button><small class="ekk-not ${yet && kal < ger ? 'az' : ''}">${!yet ? `Gereken ${say(top)}, sende ${say(var_)} konserve var.` : kal < ger ? `Dikkat: geriye ${say(kal)} konserve kalır, bu iş için ${say(ger)} gerekiyor.` : `Geriye ${say(kal)} konserve kalır.`}</small>` : ''}${L.length === 1 && !L[0].why ? `<button class="ekk-link" data-e="uret:${L[0].k}">Üretildiği yere git</button>` : ''}</div>`; if (o._h !== h) { o._h = h; o.innerHTML = h; }
    };
    o.onclick = (ev) => { if (ev.target === o) return kapat(); const b = ev.target.closest('[data-e]'); if (!b || b.disabled) return; const [t, k] = b.dataset.e.split(':'); if (t === 'kapat') return kapat(); if (t === 'uret') { kapat(); return this.act('kaynak-git', k); } const r = e.ekAl(N, k); if (!r.ok) return this.g.ui.toast(r.why); this.sfx.play('coin'); this.g.hud(true); this.g.ui.save?.(); this.render(); if (!e.ekListe(N).some((s) => !s.why)) { kapat(); this.g.ui.toast('Pazardan alındı', Object.entries(r.al).map(([q, n]) => `${say(n)} ${RES[q].ad.toLowerCase()}`).join(', ') + `, ${say(r.p)} konserve`, RES[Object.keys(r.al)[0]].img); } else ciz(); };
    ciz(); zam = setInterval(() => { if (!o.isConnected) return clearInterval(zam); ciz(); }, 2000); document.body.appendChild(o);
  },
};
