// v170: Kalfa Kedi. Pahalı, kalıcı yardımcı: her biri tek bir üretim binasına bakar. Oyuncunun yazdığı listeyi (15 kek, 5 simit…) malzeme oldukça
// kendiliğinden üretir ve depoya taşır; oyun kapalıyken de çalışır. Economy ve Panels'e karışır.
import { B, RES } from './data.js?v=189';
import { LV } from './levels.js?v=189';
import { vidAcik, vidYol } from './vidKart.js?v=189';
export const KALFA_KALE = 8, SATIR = 6, ENCOK = 999;
// v171: kalfa çalıştığı binaya göre giyinir (sayfadaki resim ve haritadaki kişi aynı): [resim, ahali türü, unvan]
const KILIK = { firinci: ['img/kalfa.webp', 'kalfa', 'Aşçı kalfa'], zanaat: ['img/kisi/zanaat.webp', 'cirak', 'Usta kalfa'], cinici: ['img/kisi/cinici.webp', 'cinici', 'Çinici kalfa'] };
export const kalfaKilik = (t) => KILIK[['suthane', 'firin', 'degirmen'].includes(t) ? 'firinci' : t === 'cini' ? 'cinici' : 'zanaat'];
const yuv = (n) => { const b = 10 ** Math.max(1, Math.floor(Math.log10(Math.max(10, n))) - 1); return Math.ceil(n / b) * b; };
export const KalfaEko = {
  get kalfalar() { return (this.w.kalfa ??= {}); }, // { binaId: { L: [{ k, n, y }], tur } }
  kalfaSay() { return this.w.kalfaN || 0; },
  kalfaOf(id) { return this.w.kalfa?.[id] || null; },
  kalfaBos() { return Math.max(0, this.kalfaSay() - Object.keys(this.w.kalfa || {}).length); },
  kalfaSinir(c = this.w.castle) { return c < KALFA_KALE ? 0 : 1 + Math.floor(c / 4); }, // 8. kalede 3, 20. kalede 6
  kalfaBedel() { return { konserve: yuv(this.kaleBedel().konserve * 1.5), altin: 5 }; }, // v180: her kalfa aynı bedel; eskiden katlanıyor, ikinci kalfadan sonra kasaya sığmıyordu
  kalfaTut() {
    if (this.w.castle < KALFA_KALE) return { ok: false, why: `${KALFA_KALE}. kalede gelir` }; if (this.kalfaSay() >= this.kalfaSinir()) return { ok: false, why: 'Kaleyi büyütünce yeni kalfa gelir' };
    const c = this.kalfaBedel(); if (this.res.konserve < c.konserve) return { ok: false, why: 'Konserve yetmiyor' }; if (this.ocak.al < c.altin) return { ok: false, why: `${c.altin} kraliyet altını gerekli, Kraliyet Ocağı'nda erit` };
    this.res.konserve -= c.konserve; this.yaz('konserve', c.konserve, 'Kalfa ücreti'); this.ocak.al -= c.altin; this.w.kalfaN = this.kalfaSay() + 1; return { ok: true };
  },
  kalfaAta(id) { const b = this.byId(id); if (!b || !B[b.t].craft || b.lv < 1) return { ok: false }; if (this.kalfaOf(id)) return { ok: false }; if (this.kalfaBos() < 1) return { ok: false, why: 'Boşta kalfa yok' }; this.kalfalar[id] = { L: [], tur: true }; return { ok: true }; },
  kalfaAl(id) { if (!this.kalfaOf(id)) return { ok: false }; delete this.w.kalfa[id]; return { ok: true }; },
  kalfaEkle(id, k, n = 5) { const K = this.kalfaOf(id), b = this.byId(id); if (!K || !B[b.t].craft[k] || this.kilit(k)?.kale) return { ok: false }; const q = K.L.find((x) => x.k === k); if (q) { q.n = Math.min(ENCOK, q.n + n); return { ok: true }; } if (K.L.length >= SATIR) return { ok: false, why: `En çok ${SATIR} ürün` }; K.L.push({ k, n, y: 0 }); return { ok: true }; },
  kalfaAdet(id, i, d) { const q = this.kalfaOf(id)?.L[i]; if (!q) return; q.n = Math.max(1, Math.min(ENCOK, q.n + d)); if (q.y > q.n) q.y = q.n; },
  kalfaYaz(id, i, n) { const q = this.kalfaOf(id)?.L[i]; n = Math.floor(+n); if (!q || !(n >= 1)) return false; q.n = Math.min(ENCOK, n); if (q.y > q.n) q.y = q.n; return true; }, // elle yazılan adet; boş ya da 0 eski sayıyı korur
  // sıradaki iş: bitmemiş ve malzemesi olan ilk satır
  kalfaIs(b, K) {
    const kalan = K.L.filter((q) => q.y < q.n && B[b.t].craft[q.k] && !this.kilit(q.k)?.kale); if (!kalan.length) return K.L.length ? { bitti: true } : { bos: true };
    const q = kalan.find((x) => this.canAfford(B[b.t].craft[x.k].in)); if (q) return { q }; const r = B[b.t].craft[kalan[0].k].in; return { eksik: Object.keys(r).filter((a) => (this.res[a] || 0) < r[a]), k: kalan[0].k };
  },
  kalfaTasi(b) { let tot = 0; for (const [k, v] of Object.entries(b.bag || {})) { const n = Math.floor(v); if (n < 1) continue; const got = this.add(k, n); b.bag[k] -= got; tot += got; } if (tot) { this.gainXp(Math.ceil(tot / 3)); const K = this.kalfaOf(b.id); K.top = (K.top || 0) + tot; } },
  // sık çağrılır; canlı oyunda sıranın en çok 2'sini doldurur ki oyuncu da elle ekleyebilsin
  kalfaTick(now, canli) {
    const H = this.w.kalfa; if (!H) return;
    for (const id in H) {
      const b = this.byId(+id), K = H[id]; if (!b || !B[b.t]?.craft) { delete H[id]; continue; } if (b.lv < 1) continue; this.kalfaTasi(b); if (!(b.w > 0)) continue;
      const son = canli ? Math.min(2, LV.queue(b.lv)) : LV.queue(b.lv); let g = 0;
      while ((b.q?.length || 0) < son && g++ < 60) { let is = this.kalfaIs(b, K); if (is.bitti && K.tur) { for (const q of K.L) q.y = 0; is = this.kalfaIs(b, K); } if (!is.q) { if (is.bitti && !K.haber) { K.haber = 1; this.emit('kalfa', { b }); } break; } K.haber = 0; if (!this.craft(b, is.q.k, now).ok) break; is.q.y++; }
    }
  },
};
const say = (n) => Math.floor(n).toLocaleString('tr-TR'), kisa = (v) => v >= 1e6 ? (v / 1e6).toFixed(1).replace('.0', '').replace('.', ',') + 'M' : v >= 1e4 ? Math.round(v / 1000) + 'B' : say(v);
export const KalfaSayfa = {
  kalfaTutDugme() { const e = this.eco, c = e.kalfaBedel(), ok = e.res.konserve >= c.konserve && e.ocak.al >= c.altin; return `<button class="btn kf-tut" data-act="kalfa-tut" ${ok ? '' : 'disabled'}>Kalfa tut <span><img src="${RES.konserve.img}" alt="konserve">${kisa(c.konserve)}</span><span><img src="img/ocak/altin.webp" alt="kraliyet altını">${c.altin}</span></button>${e.ocak.al < c.altin ? `<button class="kf-git" data-act="ocak-ac" data-arg="er">${c.altin - e.ocak.al} kraliyet altını eksik, Ocağa git ›</button>` : ''}`; },
  // v174: işçi satırının altında tek satır; ürün listesi yalnız dokununca açılır, üretim yukarıda kalır
  kalfaKart(b) {
    const e = this.eco, K = e.kalfaOf(b.id), id = b.id, d = B[b.t], [im, , ad] = kalfaKilik(b.t); if (!K && e.w.castle < KALFA_KALE) return '';
    const serit = (y, sag, sinif = '') => `<div class="kf-ser ${sinif}"><img src="${im}" alt=""><span><b>${ad}</b><small>${y}</small></span>${sag}</div>`;
    if (!K) {
      if (e.kalfaBos()) return serit('Boşta kalfan var', `<button class="btn kucuk2" data-act="kalfa-ata" data-arg="${id}">Buraya al</button>`);
      if (e.kalfaSay() >= e.kalfaSinir()) return serit(`${e.kalfaSay()} kalfanın hepsi çalışıyor`, '<button class="btn kucuk2 ikincil" data-act="ac" data-arg="kalfa">Gör</button>');
      const c = e.kalfaBedel(), al = e.ocak.al >= c.altin, para = e.res.konserve >= c.konserve, f = `<i><img src="${RES.konserve.img}" alt="konserve">${kisa(c.konserve)}</i><i><img src="img/ocak/altin.webp" alt="kraliyet altını">${c.altin}</i>`;
      return serit(al ? 'Sen yokken de üretir' : `${c.altin - e.ocak.al} kraliyet altını eksik`, al ? `<button class="btn kucuk2 kf-fy" data-act="kalfa-tut" ${para ? '' : 'disabled'}>Tut ${f}</button>` : `<button class="btn kucuk2 ikincil" data-act="ocak-ac" data-arg="er">Ocağa git</button>`);
    }
    const is = e.kalfaIs(b, K), acik = Object.keys(d.craft).filter((k) => !e.kilit(k)?.kale), ac = this._kfAc === id || !K.L.length, q0 = is.q || K.L.find((q) => q.y < q.n);
    const durum = !(b.w > 0) ? '⚠ Bu binada işçi yok' : is.bos ? 'Ürün seç, adedini yaz' : is.eksik ? `⚠ ${is.eksik.map((a) => RES[a].ad).join(', ')} bekliyor` : is.bitti && !K.tur ? '✓ Liste bitti' : q0 ? `${RES[q0.k].ad} ${q0.y}/${q0.n}${K.L.length > 1 ? ` · ${K.L.length} ürün` : ''}` : 'Çalışıyor';
    return serit(durum, K.L.length ? `<button class="btn kucuk2 ikincil" data-act="kalfa-ac" data-arg="${id}" aria-expanded="${ac}">${ac ? 'Kapat' : 'Liste'}</button>` : '', 'var') + (ac ? `<div class="kf-ic">${K.L.map((q, i) => `<div class="kf-sat ${q.y >= q.n ? 'tam' : ''}"><img src="${RES[q.k].img}" alt=""><div><b>${RES[q.k].ad}</b><span class="pbar"><i style="width:${q.y / q.n * 100}%"></i></span><small>${q.y} yapıldı</small></div><button data-act="kalfa-adet" data-arg="${id}:${i}:-1" aria-label="Bir azalt">−</button><input class="kf-say" data-i="${id}:${i}" type="number" inputmode="numeric" enterkeyhint="done" min="1" max="${ENCOK}" value="${q.n}" aria-label="${RES[q.k].ad} kaç tane yapılsın"><button data-act="kalfa-adet" data-arg="${id}:${i}:1" aria-label="Bir artır">+</button><button data-act="kalfa-adet" data-arg="${id}:${i}:10" aria-label="On artır">+10</button><button class="kf-sil" data-act="kalfa-sil" data-arg="${id}:${i}" aria-label="${RES[q.k].ad} listeden çıkar">✕</button></div>`).join('')}
      ${K.L.length < SATIR && acik.some((k) => !K.L.some((q) => q.k === k)) ? `<div class="kf-sec">${acik.filter((k) => !K.L.some((q) => q.k === k)).map((k) => `<button data-act="kalfa-ekle" data-arg="${id}:${k}"><img src="${RES[k].img}" alt=""><small>${RES[k].ad}</small></button>`).join('')}</div>` : ''}
      <button class="es-oto ${K.tur ? 'acik' : ''}" data-act="kalfa-tur" data-arg="${id}" aria-pressed="${!!K.tur}"><i></i><span><b>Liste bitince baştan başla</b><small>${K.top ? `Şimdiye kadar ${say(K.top)} ürün taşıdı` : 'Kapalıysa bir kez yapıp durur'}</small></span></button><button class="kf-al" data-act="kalfa-al" data-arg="${id}">Kalfayı bu binadan al</button></div>` : '');
  },
  vKalfa() {
    const e = this.eco, s = e.kalfaSinir(), n = e.kalfaSay(); let h = `<div class="oc-sahne kf-sahne"><img src="img/kisi/kalfa-sahne.webp" alt="Kalfa Kedi mutfakta fırından tepsi çıkarıyor">${vidAcik() ? `<video id="kf-vid" class="${(this._kfV || 0) > Date.now() ? 'var' : ''}" muted playsinline preload="none"></video>` : ''}</div><div class="sec kf"><div class="kf-bas"><div><b>Kalfa Kedi <i>${n}/${s || 1}</i></b><small>Bir üretim binasına yerleşir. Yazdığın ürünleri sırayla yapar, depoya taşır. Sen yokken de çalışır.</small></div></div>${e.w.castle < KALFA_KALE ? `<small class="why">🔒 ${KALFA_KALE}. kalede gelir</small>` : n >= s ? `<small>Yeni kalfa ${(Math.floor(e.w.castle / 4) + 1) * 4}. kalede gelir.</small>` : this.kalfaTutDugme()}</div>`;
    const L = e.w.bld.filter((b) => b.lv > 0 && B[b.t].craft); h += `<div class="kf-liste">${L.map((b) => { const K = e.kalfaOf(b.id), is = K && e.kalfaIs(b, K); return `<button class="${K ? 'var' : ''}" data-act="kalfa-bina" data-arg="${b.id}"><img src="${B[b.t].img}" alt=""><span><b>${B[b.t].ad}</b><small>${!K ? (e.kalfaBos() ? 'Kalfa koy' : 'Kalfa yok') : is.eksik ? `${is.eksik.map((a) => RES[a].ad).join(', ')} bekliyor` : K.L.length ? K.L.map((q) => `${q.n} ${RES[q.k].ad.toLowerCase()}`).join(', ') : 'Listesi boş'}</small></span>${K ? `<img class="kf-k" src="${kalfaKilik(b.t)[0]}" alt="Kalfa burada">` : '<em>›</em>'}</button>`; }).join('')}</div>`;
    return ['Kalfa Kedi', h];
  },
  kalfaOynat() { if (!vidAcik()) return; this._kfV = Date.now() + 3100; setTimeout(() => { const v = document.getElementById('kf-vid'); if (!v) return; this.body.scrollTop = 0; v.muted = true; if (!v.src) v.src = vidYol('kalfa'); v.currentTime = 0; v.play().catch(() => { this._kfV = 0; }); clearTimeout(this._kfT); this._kfT = setTimeout(() => { this._kfV = 0; document.getElementById('kf-vid')?.classList.remove('var'); }, 3000); }, 0); },
  kalfaEylem(a, arg) {
    const e = this.eco, g = this.g, [id, x, d] = String(arg ?? '').split(':'); let r = { ok: true };
    if (a === 'kalfa-tut') { r = e.kalfaTut(); if (r.ok) { this.sfx.play('win'); const b = this.cur?.kind === 'bina' && e.byId(+this.cur.arg); if (b && B[b.t].craft && !e.kalfaOf(b.id)) { e.kalfaAta(b.id); this._kfAc = b.id; } if (!b) this.kalfaOynat(); g.ui.toast('Kalfa Kedi işe başladı', b ? 'Ne yapacağını seç' : 'Bir üretim binasına yerleştir', kalfaKilik(b ? b.t : 'firin')[0]); } }
    else if (a === 'kalfa-ata') { r = e.kalfaAta(+id); if (r.ok) { this._kfAc = +id; this.sfx.play('levelup'); } }
    else if (a === 'kalfa-ac') { this._kfAc = this._kfAc === +id ? 0 : +id; this.sfx.play('pop'); return; }
    else if (a === 'kalfa-al') { r = e.kalfaAl(+id); if (r.ok) { this.sfx.play('drop'); g.ui.toast('Kalfa boşta', 'Başka bir binaya koyabilirsin', kalfaKilik(e.byId(+id)?.t)[0]); } }
    else if (a === 'kalfa-ekle') { r = e.kalfaEkle(+id, x); if (r.ok) this.sfx.play('pop'); } else if (a === 'kalfa-adet') { document.activeElement?.blur?.(); e.kalfaAdet(+id, +x, +d); this.sfx.play('pop'); } else if (a === 'kalfa-sil') { e.kalfaOf(+id)?.L.splice(+x, 1); this.sfx.play('drop'); }
    else if (a === 'kalfa-tur') { const K = e.kalfaOf(+id); if (K) K.tur = !K.tur; this.sfx.play('pop'); } else if (a === 'kalfa-bina') { this._kfAc = +id; this.open('bina', +id); setTimeout(() => this.body.querySelector('.kf-ser')?.scrollIntoView({ block: 'center' }), 80); return; }
    if (!r.ok) return r.why && g.ui.toast(r.why); g.hud?.(true); g.ui.save?.();
  },
};
