// v181: Kart albümü sayfası, paket açma ekranı ve aile takası
import { SERI, KART, KART_N, NADIR, KART_KALE, YILDIZ_AL, YILDIZ, seriOdul } from './kart.js?v=180';
import { kartGonder, kartAile } from './aileOyun.js?v=180';
import { fmtTime } from './economy.js?v=180';
const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const kartYuz = (k, n, o = '') => `<div class="kr r${k.r} ${n ? '' : 'yok'} ${o}"><span class="kr-r" style="background-image:url(${k.img})"></span><img src="img/y/cer-${k.r}.webp" alt="">${n > 1 ? `<i>x${n}</i>` : ''}</div>`;
export const KartSayfa = {
  vAlbum() {
    const e = this.eco; if (!e.kartAcik()) return ['Kart Albümü', `<div class="sec">Kart albümü ${KART_KALE}. kalede açılır.</div>`];
    if (this.krSeri != null) return this.vSeri(this.krSeri);
    const K = e.kart, n = e.kartPaketSay(), sonra = e.kartSonra(), tab = this.krTab || 'album', fy = e.kartFazlaYildiz();
    const ust = `<div class="kr-ust"><button class="kr-pk ${n ? 'hazir' : ''}" data-act="kr-ac" aria-label="Paket aç"><img src="img/y/al-paket.webp" alt="">${n ? `<i>${n}</i>` : ''}</button><div><b>${n ? `${n} paketin var` : 'Paketin bitti'}</b><small>${sonra ? `Bedava paket ${fmtTime(sonra / 1000)} sonra` : 'Bedava paketlerin birikti, aç!'}</small><button class="btn" data-act="kr-ac" ${n ? '' : 'disabled'}>Paket aç</button></div><span class="kr-yz"><img src="img/y/al-yildiz.webp" alt="yıldız"><b>${K.yz}</b></span></div>
      <div class="sekme alt-sekme"><button class="${tab === 'album' ? 'secili' : ''}" data-act="kr-tab" data-arg="album">Albüm ${e.kartSay()}/${KART_N}</button><button class="${tab === 'takas' ? 'secili' : ''}" data-act="kr-tab" data-arg="takas">Aileyle takas</button></div>`;
    if (tab === 'takas') return ['Kart Albümü', ust + this.krTakas(fy)];
    return ['Kart Albümü', ust + `<div class="kr-seriler">${SERI.map((s, i) => { const v = e.seriSay(s), al = K.al.includes(s.id), hz = e.seriHazir(i), g = s.L.filter((k) => e.kartVar(k.id)).slice(-3); return `<button class="${al ? 'tamam' : hz ? 'hazir' : ''}" data-act="kr-seri" data-arg="${i}"><span class="kr-yel">${(g.length ? g : [s.L[0]]).map((k) => `<img src="${k.img}" alt="" class="${g.length ? '' : 'yok'}">`).join('')}</span><b>${s.ad}</b><small>${al ? '✓ Tamamlandı' : hz ? 'Ödülü al!' : `${v} / ${s.L.length}`}</small><span class="pbar"><i style="width:${v / s.L.length * 100}%"></i></span></button>`; }).join('')}</div><small class="kr-not">Tamamladığın her seri üretimini kalıcı %1 artırır${K.al.length ? `. Şu an +%${K.al.length}` : ''}.</small>`];
  },
  vSeri(i) {
    const e = this.eco, s = SERI[i], al = e.kart.al.includes(s.id), hz = e.seriHazir(i), q = KART[this.krSec]?.seri === s.id ? KART[this.krSec] : null, n = q ? e.kartVar(q.id) : 0;
    const alt = q ? `<div class="kr-det"><div><b>${q.ad}</b><small class="r${q.r}">${NADIR[q.r]} kart${n > 1 ? `, ${n - 1} fazlan var` : n ? ', sende var' : ''}</small></div>${n ? '' : `<button class="btn ikincil" data-act="kr-iste" data-arg="${q.id}">${e.kart.is.includes(q.id) ? 'Vazgeç' : 'Aileden iste'}</button><button class="btn" data-act="kr-yil" data-arg="${q.id}" ${e.kart.yz >= YILDIZ_AL[q.r] ? '' : 'disabled'}><img src="img/y/al-yildiz.webp" alt="yıldız"> ${YILDIZ_AL[q.r]}</button>`}</div>` : `<div class="kr-det bos"><small>${e.seriSay(s) < s.L.length ? 'Eksik karta dokun: aileden iste ya da yıldızla al.' : 'Bütün kartlar tamam!'}</small></div>`;
    return ['Kart Albümü', `<button class="kat-geri" data-act="kr-geri"><span>‹</span> <b>${s.ad}</b><small>${e.seriSay(s)} / ${s.L.length}</small></button><div class="kr-izgara n${s.L.length}">${s.L.map((k) => `<button data-act="kr-sec" data-arg="${k.id}" class="${this.krSec === k.id ? 'secili' : ''}">${kartYuz(k, e.kartVar(k.id))}<small>${k.ad}</small></button>`).join('')}</div>${alt}
      <div class="kr-odul"><div class="ok-satir">${this.odulKare(seriOdul(i, Math.max(1, e.w.castle)))}</div>${al ? '<b class="iyi">✓ Ödülü aldın</b>' : `<button class="btn" data-act="kr-odul" data-arg="${i}" ${hz ? '' : 'disabled'}>${hz ? 'Ödülü al' : 'Seri tamamlanınca'}</button>`}</div>`];
  },
  krTakas(fy) {
    const e = this.eco, is = e.kart.is, F = e.kartFazla(), A = this._krA; if (!A) { this._krA = { bek: 1 }; kartAile().then((r) => { this._krA = r; if (this.cur?.kind === 'album') this.render(); }); }
    const istek = `<div class="sec kr-istek"><b>Senin istediklerin</b>${is.length ? `<div>${is.map((id) => `<button data-act="kr-iste" data-arg="${id}" aria-label="${KART[id].ad}, vazgeç">${kartYuz(KART[id], 1)}<small>${KART[id].ad}</small></button>`).join('')}</div><small>Ailen bu kartları görür. Dokunursan listeden çıkar.</small>` : '<small>Albümde eksik bir karta dokun, “Aileden iste” de. En çok 3 kart.</small>'}</div>`;
    let aile = '<div class="sec"><small>Ailen yükleniyor…</small></div>';
    if (A?.error) aile = `<div class="sec"><small>${esc(A.error === 'izin' ? 'Aile listesi açılamadı' : A.error)}. Biraz sonra tekrar dene.</small></div>`;
    else if (A?.list) aile = A.list.length ? A.list.map((p) => { const L = (p.kart.is || []).filter((id) => KART[id]).slice(0, 3); return `<div class="kr-kisi"><b>${esc(p.ad || 'Kedi')}</b><small>${p.kart.n || 0}/${KART_N} kart</small><div>${L.length ? L.map((id) => { const v = e.kartVar(id) > 1, g = this._krG?.[p.uid + id]; return `<span>${kartYuz(KART[id], 1, v || g ? '' : 'sol')}<small>${KART[id].ad}</small>${g ? '<em>✓ Gitti</em>' : v ? `<button class="btn kucuk2" data-act="kr-gonder" data-arg="${p.uid}|${id}">Gönder</button>` : '<em>Fazlan yok</em>'}</span>`; }).join('') : '<small>Şu an istediği kart yok.</small>'}</div></div>`; }).join('') : '<div class="sec"><small>Ailen yeni sürüme geçince istedikleri kartlar burada görünecek.</small></div>';
    return `${istek}<div class="or-bas"><b>Ailenin istedikleri</b><small>Bugün ${e.kartGonderHak()} hakkın var, her gönderdiğin karta yıldız gelir</small></div>${aile}<button class="btn ikincil genis-btn" data-act="kr-cevir" ${fy ? '' : 'disabled'}><img src="img/y/al-yildiz.webp" alt=""> ${fy ? `${F.reduce((a, k) => a + k.n, 0)} fazla kartı ${fy} yıldıza çevir` : 'Fazla kartın yok'}</button>`;
  },
  krEylem(a, arg) {
    const e = this.eco, g = this.g, T = (r, t, s, im) => { if (!r.ok) { g.ui.toast(r.why); return false; } this.sfx.play('win'); g.ui.toast(t, s, im); g.ui.save?.(); g.hud?.(true); return true; };
    if (a === 'kr-tab') { this.krTab = arg; this._krA = null; this.body.scrollTop = 0; } else if (a === 'kr-seri') { this.krSeri = +arg; this.krSec = null; this.body.scrollTop = 0; } else if (a === 'kr-geri') this.krSeri = null; else if (a === 'kr-sec') this.krSec = arg;
    else if (a === 'kr-iste') { const r = e.kartIste(arg); if (!r.ok) g.ui.toast(r.why); else { this.sfx.play('pop'); if (!r.sil) g.ui.toast('Aileden istedin', `${KART[arg].ad} kartını ailen görecek`, KART[arg].img); g.ui.save?.(); loadProfil(); } }
    else if (a === 'kr-yil') { const r = e.kartAlYildiz(arg); T(r, 'Yeni kart!', r.k?.ad, r.k?.img); } else if (a === 'kr-cevir') { const y = e.kartCevir(); T(y, `+${y.y} yıldız`, 'Fazla kartların yıldıza dönüştü', 'img/y/al-yildiz.webp'); }
    else if (a === 'kr-odul') { const r = e.seriAl(+arg); if (T(r, `${r.s?.ad} tamamlandı!`, `${this.odulYazi(seriOdul(+arg, Math.max(1, e.w.castle)))}, kalıcı +%1 üretim`, 'img/y/al-album.webp')) this.krSeri = null; }
    else if (a === 'kr-gonder') { if (this._krM) return; this._krM = 1; const [u, id] = arg.split('|'); kartGonder(e, u, id).then((r) => { this._krM = 0; if (T(r, 'Kart yola çıktı!', `Teşekkür olarak ${r.y} yıldız kazandın`, KART[id].img)) (this._krG ??= {})[u + id] = 1; if (this.cur?.kind === 'album') this.render(); }, () => { this._krM = 0; }); return; }
    else if (a === 'kr-ac') { this.kartPaketEkran(); return; }
    function loadProfil() { kartAile().catch(() => {}); }
  },
  kartPaketEkran() {
    const e = this.eco, r = e.kartPaketAc(); if (!r.ok) return this.g.ui.toast(r.why); this.g.ui.save?.();
    const ov = document.createElement('div'); ov.className = 'kr-ekran'; ov.innerHTML = '<button class="kr-paket" aria-label="Paketi aç"><img src="img/y/al-paket.webp" alt=""><b>Dokun ve aç</b></button>'; document.body.appendChild(ov); this.g.mini = true;
    for (const k of r.L) { const i = new Image(); i.src = k.img; } const kapat = () => { this.g.mini = false; ov.remove(); if (this.cur?.kind === 'album') this.render(); };
    ov.firstChild.onclick = () => { const b = ov.firstChild; b.onclick = null; b.classList.add('ac'); b.querySelector('img').src = 'img/y/al-acik.webp'; b.querySelector('b').remove(); this.sfx.play('drop'); setTimeout(() => {
      ov.innerHTML = `<div class="kr-cikan n${r.L.length}">${r.L.map((k, i) => `<button data-i="${i}" style="--i:${i}" aria-label="Kartı çevir"><span class="on">${kartYuz(k, 1)}</span><span class="arka"><img src="img/y/al-arka.webp" alt=""></span>${k.yeni ? '<em>Yeni!</em>' : `<em class="tek">Fazla: ${YILDIZ[k.r]} yıldız</em>`}<small>${k.ad}</small></button>`).join('')}</div><div class="kr-alt"><button class="btn buyuk" data-x="hepsi">Hepsini çevir</button></div>`;
      const L = [...ov.querySelectorAll('.kr-cikan button')], cevir = (b, ses = 1) => { if (b.classList.contains('acik')) return; b.classList.add('acik'); const k = r.L[+b.dataset.i]; if (ses) this.sfx.play(k.r >= 3 ? 'levelup' : k.yeni ? 'win' : 'pop'); if (k.r >= 3) navigator.vibrate?.(60); if (L.every((x) => x.classList.contains('acik'))) setTimeout(son, 450); };
      const son = () => { const n = e.kartPaketSay(), alt = ov.querySelector('.kr-alt'); if (!alt) return; alt.innerHTML = `${n ? `<button class="btn buyuk" data-x="bir">Bir paket daha (${n})</button>` : ''}<button class="btn ${n ? 'ikincil' : 'buyuk'}" data-x="tamam">Albüme dön</button>`; alt.querySelector('[data-x=tamam]').onclick = kapat; const b = alt.querySelector('[data-x=bir]'); if (b) b.onclick = () => { kapat(); this.kartPaketEkran(); }; };
      L.forEach((b) => { b.onclick = () => cevir(b); }); ov.querySelector('[data-x=hepsi]').onclick = () => L.forEach((b, i) => setTimeout(() => cevir(b), i * 260));
    }, 520); };
  },
};
