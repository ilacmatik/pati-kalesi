// v163: Yönetim Merkezi (Panels'e karışır). Yetki telefondaki işaretten değil, sunucudan doğrulanır: üye listesine yalnız yönetici yazabilir.
import { cloudYonetici } from './cloud.js?v=168';
import { loadBoard, yonetimGonder, kimim } from './online.js?v=168';
import { sohbetAc } from './sohbet.js?v=168';
import { RES, ITEMS, HEROES } from './data.js?v=168';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const dk = (m) => (m >= 60 ? `${Math.floor(m / 60)} sa${m % 60 ? ` ${m % 60} dk` : ''}` : `${m || 0} dk`);
const kisa = (n) => { n = Math.floor(n || 0); return n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M`.replace('.', ',') : n >= 1e4 ? `${Math.round(n / 1e3)}B` : n.toLocaleString('tr-TR'); };
const sayi = (n) => Math.round(n || 0).toLocaleString('tr-TR');
const surumNo = (p) => parseInt(String(p.surum || '').replace(/\D/g, ''), 10) || 0;
const YENI = 163; // mesajlı hediyeyi bu sürümden beri oyun anlıyor
const KAT = [
  ['para', '💰 Para', ['konserve', 'kristal', 'yildiz', 'kilcik', 'mucevher', 'sofra', 'anahtar', 'parca', 'h5', 'h60', 'ib', 'ic', 'ik']],
  ['yapi', '🧱 Yapı', ['odun', 'tas', 'demir', 'kalas', 'tugla', 'celik', 'cam', 'cini']],
  ['yemek', '🍞 Ürün', null],
];
const bilgi = (k) => RES[k] || ITEMS[k];
const katL = (k) => { const L = KAT.find((x) => x[0] === k)[2]; if (L) return L.filter(bilgi); const u = new Set(KAT.flatMap((x) => x[2] || [])); return Object.keys(RES).filter((x) => !u.has(x) && RES[x].img); };
const PAKET = [['Küçük', { konserve: 5000, odun: 500, tas: 500 }], ['Orta', { konserve: 25000, odun: 2000, tas: 2000, demir: 300, h60: 2 }], ['Büyük', { konserve: 100000, demir: 1000, kristal: 300, anahtar: 5, h60: 6 }], ['Kahraman', { parca: 20, anahtar: 5, sofra: 5 }]];
const HAZIR = [['Tebrik', 'Tebrikler!', 'Krallığın harika büyüyor. Bu hediye senin için, güle güle kullan!'], ['Teşekkür', 'Teşekkür ederim', 'Oyunu oynadığın ve fikirlerin için teşekkürler!'], ['Bayram', 'Bayramın kutlu olsun', 'Bütün aileye mutlu bayramlar. Hediyen depona kondu!'], ['Yenilik', 'Oyun güncellendi', 'Yeni özellikler geldi. Oyunu kapatıp aç, Yenilikler sayfasına bak!'], ['Özür', 'Kusura bakma', 'Yaşadığın sorun düzeldi. Bu küçük hediye gönül almak için.']];

export const YonetimSayfa = {
  // menüde yalnız doğrulanmış yöneticiye görünür; eski panelden kalan işaret varsa bir kez sessizce sorulur
  ynGoster() { if (!this.eco.w.kurucu && !this._ynSor) { this._ynSor = 1; let i = null; try { i = localStorage.getItem('pk_admin'); } catch {} if (i === '1') this.ynDogrula(); } return !!this.eco.w.kurucu; },
  ynDogrula(son) { return cloudYonetici(kimim().ad).then((r) => { if (r !== true) return; this._yon = true; this.eco.w.kurucu = 1; try { localStorage.setItem('pk_admin', '1'); } catch {} document.body.classList.add('kurucu'); this.g.ui.save?.(); son?.(); }); },
  vAdmin() {
    const B = '👑 Yönetim Merkezi', bek = (t, ek = '') => [B, `<div class="yn"><div class="yn-bos"><img src="img/portre-kararli.jpg" alt=""><b>${t}</b>${ek}</div></div>`];
    const yenile = '<button class="yn-btn" data-act="yn" data-arg="yenile">🔄 Tekrar dene</button>';
    if (this._yon === undefined) { this._yon = 'bak'; cloudYonetici(kimim().ad).then((r) => { this._yon = r; if (r === true) { this.eco.w.kurucu = 1; document.body.classList.add('kurucu'); } else if (r === false) { delete this.eco.w.kurucu; document.body.classList.remove('kurucu'); } if (this.cur?.kind === 'admin') this.render(); }); }
    if (this._yon === 'bak') return bek('Yetkin sunucudan doğrulanıyor…');
    if (this._yon === false) { const k = this.admSohbet({ me: kimim().uid, list: [] }); return bek('Bu hesap yönetici değil', `<small>Bu bölümü yalnız oyunun kurucusu kullanabilir.</small>${this._uye?.error === 'izin' ? `<details><summary>Oyunun kurucusu benim</summary>${k}</details>` : ''}${yenile}`); }
    if (this._yon !== true) return bek('Sunucuya ulaşılamadı', `<small>İnternetini kontrol et.</small>${yenile}`);
    const A = this._admin; if (!A) { this._admin = { loading: true }; loadBoard().then((r) => { this._admin = r; if (this.cur?.kind === 'admin') this.render(); }); }
    if (!this._admin || this._admin.loading) return bek('Krallıklar okunuyor…'); if (A.error) return bek(`Okunamadı: ${esc(A.error)}`, yenile);
    const now = Date.now(), L = A.list.map((p) => { const t = p.at?.seconds ? p.at.seconds * 1000 : 0, f = t ? (now - t) / 60000 : 1e9; return { ...p, f, on: f < 3, son: f < 3 ? 'Şu an oyunda' : f < 60 ? `${Math.round(f)} dk önce` : f < 1440 ? `${Math.round(f / 60)} saat önce` : f < 1e8 ? `${Math.round(f / 1440)} gün önce` : 'Bilinmiyor', O: p.oyun || {} }; }).sort((a, b) => b.on - a.on || a.f - b.f);
    const top = (k) => L.reduce((s, p) => s + (p.O[k] || 0), 0), sek = this._yns || 'kisi';
    const h = `<div class="yn"><div class="yn-ust"><span class="yn-yuz"><img src="img/portre-mutlu.jpg" alt=""></span><div><small>Oyunun kurucusu</small><b>${esc(kimim().ad)}</b></div><button class="yn-yen" data-act="yn" data-arg="yenile" aria-label="Bilgileri yenile">↻</button>
      <div class="yn-kpi"><span><b>${L.length}</b>oyuncu</span><span class="${L.some((p) => p.on) ? 'on' : ''}"><b>${L.filter((p) => p.on).length}</b>şu an oyunda</span><span><b>${dk(top('bugun'))}</b>bugün</span><span><b>${dk(top('hafta')).replace(/ \d+ dk$/, '')}</b>bu hafta</span></div></div>
      <div class="yn-sek">${[['kisi', '👥', 'Oyuncular'], ['gonder', '🎁', 'Gönder'], ['hazine', '💰', 'Hazinem'], ['ozet', '📊', 'Özet'], ['ayar', '⚙️', 'Ayar']].map(([k, i, t]) => `<button class="${sek === k ? 'secili' : ''}" data-act="yn" data-arg="sek:${k}" aria-pressed="${sek === k}"><i>${i}</i>${t}</button>`).join('')}</div>`;
    return [B, h + { kisi: () => this.ynKisi(L, A), gonder: () => this.ynGonder(L, A), hazine: () => this.ynHazine(), ozet: () => this.ynOzet(L), ayar: () => this.ynAyar(A) }[sek]() + '</div>'];
  },
  ynKisi(L, A) {
    this.admSohbet(A); // üye listesini de okur
    const mx = Math.max(60, ...L.map((p) => p.O.hafta || 0)), gun = Array.from({ length: 7 }, (_, i) => new Date(Date.now() - (6 - i) * 864e5).toLocaleDateString('tr-TR', { weekday: 'short' }).slice(0, 3));
    return `<div class="yn-liste">${L.map((p) => { const ac = this._ynp === p.uid, ben = p.uid === A.me, eski = p.surum !== window.PK_SURUM, uye = this._uye?.list?.some((u) => u.uid === p.uid), g7 = p.O.g7 || [], m7 = Math.max(30, ...g7);
      return `<div class="yn-k ${ac ? 'ac' : ''}"><button class="yn-kb" data-act="yn" data-arg="kisi:${p.uid}" aria-expanded="${ac}"><span class="yn-harf ${p.on ? 'on' : ''}">${esc((p.ad || '?').slice(0, 1).toLocaleUpperCase('tr'))}</span><span class="yn-ad"><b>${esc(p.ad || '?')}${ben ? ' <u>Sen</u>' : ''}</b><small class="${p.on ? 'on' : ''}">${p.son}</small></span><span class="yn-sure"><b>${dk(p.O.hafta || 0)}</b><i><em style="width:${Math.round((p.O.hafta || 0) / mx * 100)}%"></em></i></span><s>${ac ? '▴' : '▾'}</s></button>
        ${ac ? `<div class="yn-det"><div class="yn-iki"><span>Bugün<b>${dk(p.O.bugun || 0)}</b></span><span>Toplam<b>${dk(p.O.top || 0)}</b></span><span>Giriş<b>${p.O.giris || 0}</b></span><span>Seviye<b>${p.lvl || 1}</b></span><span>Ordu gücü<b>${kisa(p.guc)}</b></span><span>Kahraman<b>${kisa(p.kahG)}</b></span></div>
          ${g7.length ? `<div class="yn-graf">${g7.map((m, i) => `<div><em>${m ? (m >= 60 ? `${Math.round(m / 60)}s` : m) : ''}</em><i style="height:${Math.max(3, Math.round(m / m7 * 44))}px"></i><small>${gun[i]}</small></div>`).join('')}</div>` : ''}
          <p>${esc(p.kaleAd || 'Kale')} · ${p.cihazTur || 'Cihaz bilinmiyor'} · ${p.surum || '?'}${eski ? ' <u>eski sürüm</u>' : ''}</p>
          ${p.insa?.length ? `<p>🔨 ${p.insa.map((x) => `${esc(x.ad)} ${x.lv}`).join(', ')}</p>` : ''}
          ${ben ? '' : `<div class="yn-tus"><button class="yn-btn" data-act="yn" data-arg="kime:${p.uid}">🎁 Hediye, mesaj</button><button class="yn-btn mavi" data-act="ziyaret" data-arg="${p.uid}">🏰 Krallığına bak</button>${uye ? `<button class="yn-btn mavi" data-act="yn" data-arg="sohbet:${p.uid}">💬 Özel sohbet</button>` : ''}${this._uye?.list ? `<button class="yn-btn koyu" data-act="uye" data-arg="${p.uid}">${uye ? 'Sohbetten çıkar' : '💬 Sohbete ekle'}</button>` : ''}</div>`}</div>` : ''}</div>`; }).join('')}</div>`;
  },
  // seçilebilir malzeme ızgarası: gönderme ve hazine ortak kullanır
  ynSecici(is, say) {
    const kat = this._ynKat || 'para', ad = this._ynAdet || 100;
    return `<div class="yn-kat">${KAT.map(([k, t]) => `<button class="${kat === k ? 'secili' : ''}" data-act="yn" data-arg="kat:${k}">${t}</button>`).join('')}</div>
      <div class="yn-adet"><small>Her dokunuş</small>${[1, 10, 100, 1000, 10000].map((n) => `<button class="${ad === n ? 'secili' : ''}" data-act="yn" data-arg="adet:${n}">${n >= 1000 ? `${n / 1000}B` : n}</button>`).join('')}</div>
      <div class="yn-iz">${katL(kat).map((k) => { const n = say(k); return `<button class="${is === 'ekle' && n ? 'var' : ''}" data-act="yn" data-arg="${is}:${k}" aria-label="${bilgi(k).ad} ekle"><img src="${bilgi(k).img}" alt=""><b>${n ? kisa(n) : is === 'ekle' ? '+' : '0'}</b><small>${bilgi(k).ad}</small></button>`; }).join('')}</div>`;
  },
  ynGonder(L, A) {
    const G = (this._yg ??= { kime: [], bas: '', msj: '', r: {} }), D = L.filter((p) => p.uid !== A.me), uygun = D.filter((p) => surumNo(p) >= YENI), sec = uygun.filter((p) => G.kime.includes(p.uid)), rk = Object.keys(G.r), gs = this._ynGs || 'msj';
    return `<div class="yn-kart"><h4>Kime?</h4><div class="yn-kime"><button class="${uygun.length && sec.length === uygun.length ? 'secili' : ''}" data-act="yn" data-arg="herkes" ${uygun.length ? '' : 'disabled'}>👨‍👩‍👧 Herkes</button>${D.map((p) => `<button class="${G.kime.includes(p.uid) ? 'secili' : ''}" data-act="yn" data-arg="sec:${p.uid}" ${surumNo(p) >= YENI ? '' : 'disabled'}>${esc(p.ad)}${surumNo(p) >= YENI ? '' : ' ⏳'}</button>`).join('')}</div>${uygun.length < D.length ? '<small>⏳ olanlar oyunu bir kez açıp güncellenince seçilebilir.</small>' : ''}</div>
      <div class="yn-kart"><div class="yn-kat ikili">${[['msj', '💬 Mesaj'], ['hed', `🎁 Hediye${rk.length ? ` (${rk.length})` : ''}`]].map(([k, t]) => `<button class="${gs === k ? 'secili' : ''}" data-act="yn" data-arg="gs:${k}">${t}</button>`).join('')}</div>${gs === 'msj' ? `<div class="yn-kat">${HAZIR.map(([t], i) => `<button data-act="yn" data-arg="hazir:${i}">${t}</button>`).join('')}</div>
        <input id="yn-bas" maxlength="40" placeholder="Başlık" aria-label="Mesaj başlığı" autocomplete="off"><textarea id="yn-msj" maxlength="240" rows="3" placeholder="Mesajını yaz" aria-label="Mesaj"></textarea>` : `<div class="yn-kat">${PAKET.map(([t], i) => `<button data-act="yn" data-arg="paket:${i}">🎁 ${t}</button>`).join('')}</div>${this.ynSecici('ekle', (k) => G.r[k] || 0)}`}</div>
      <div class="yn-alt">${rk.length ? `<div class="yn-sepet">${rk.map((k) => `<button data-act="yn" data-arg="cikar:${k}" aria-label="${bilgi(k).ad} çıkar"><img src="${bilgi(k).img}" alt="">${kisa(G.r[k])}<i>✕</i></button>`).join('')}</div>` : ''}<button class="yn-btn genis" data-act="yn" data-arg="yolla" ${sec.length && !this._ynMes ? '' : 'disabled'}>${this._ynMes ? 'Gönderiliyor…' : sec.length ? `Gönder: ${sec.length > 2 ? `${sec.length} kişi` : sec.map((p) => esc(p.ad)).join(', ')}` : 'Önce kişi seç'}</button></div>`;
  },
  ynHazine() {
    const e = this.eco, w = e.w, now = Date.now(), ins = w.bld.filter((b) => b.until > now).length + (w.castleUp?.until > now ? 1 : 0) + Object.values(e.projeler || {}).filter((P) => P?.until > now).length + (w.kaleH?.on ? 1 : 0), egt = w.bld.reduce((n, b) => n + (b.tq?.length || 0), 0), yar = Object.values(e.wounded || {}).reduce((a, b) => a + b, 0);
    const hs = this._ynHs || 'mal', bas = `<div class="yn-kat ikili">${[['mal', '💰 Malzeme'], ['kah', '🦸 Kahraman'], ['bit', '🔨 Bitir']].map(([k, t]) => `<button class="${hs === k ? 'secili' : ''}" data-act="yn" data-arg="hs:${k}">${t}</button>`).join('')}</div>`;
    if (hs === 'mal') return bas + `<div class="yn-kart"><h4>Hazineden al <small>dokun, hemen eklenir</small></h4>${this.ynSecici('al', (k) => (RES[k] ? e.res[k] : k === 'parca' ? 0 : e.item(k)) || 0)}<button class="yn-btn genis" data-act="yn" data-arg="doldur">📦 Bütün depoyu doldur</button></div>`;
    if (hs === 'bit') return bas + `<div class="yn-kart"><h4>Hemen bitir</h4><div class="yn-tus"><button class="yn-btn mavi" data-act="yn" data-arg="bit:insa" ${ins ? '' : 'disabled'}>🔨 İnşaatlar (${ins})</button><button class="yn-btn mavi" data-act="yn" data-arg="bit:egitim" ${egt ? '' : 'disabled'}>⚔ Eğitim (${egt})</button><button class="yn-btn mavi" data-act="yn" data-arg="bit:arastirma" ${w.research?.until > now ? '' : 'disabled'}>📚 Araştırma</button><button class="yn-btn mavi" data-act="yn" data-arg="bit:yarali" ${yar ? '' : 'disabled'}>❤️ Yaralılar (${yar})</button></div></div>`;
    return bas + `<div class="yn-kart"><h4>Kahraman parçası <small>dokun: +10</small></h4><div class="yn-iz kah">${Object.entries(HEROES).map(([id, H]) => `<button data-act="yn" data-arg="kah:${id}" aria-label="${H.ad} parçası ekle"><img src="${H.img}" alt=""><b>${e.shards(id)}</b><small>${H.kisa || H.ad.split(' ').pop()}</small></button>`).join('')}</div></div>`;
  },
  ynOzet(L) {
    const cizgi = (bas, deg, yaz) => { const S = [...L].sort((a, b) => deg(b) - deg(a)), m = Math.max(1, deg(S[0] || {})); return `<div class="yn-kart"><h4>${bas}</h4>${S.map((p) => `<div class="yn-cz"><span>${esc(p.ad)}</span><i><em style="width:${Math.max(2, Math.round(deg(p) / m * 100))}%"></em></i><b>${yaz(deg(p))}</b></div>`).join('')}</div>`; };
    const eski = L.filter((p) => p.surum !== window.PK_SURUM), uzak = L.filter((p) => p.f > 4320), T = this._ynt || 'sure', Y = this.eco.w.yonGon || [];
    const O = { sure: ['⏱ Bu hafta oynama', (p) => p.O?.hafta || 0, dk], guc: ['⚔ Ordu gücü', (p) => p.guc || 0, kisa], kah: ['🦸 Kahraman gücü', (p) => p.kahG || 0, kisa], sv: ['👑 Krallık seviyesi', (p) => p.lvl || 1, sayi] };
    return `<div class="yn-kat">${[['sure', '⏱ Süre'], ['guc', '⚔ Ordu'], ['kah', '🦸 Kahraman'], ['sv', '👑 Seviye']].map(([k, t]) => `<button class="${T === k ? 'secili' : ''}" data-act="yn" data-arg="oz:${k}">${t}</button>`).join('')}</div>${cizgi(...O[T])}
      <div class="yn-kart"><h4>Dikkat</h4><p>${eski.length ? `📱 Eski sürümde: <b>${eski.map((p) => esc(p.ad)).join(', ')}</b>` : '✅ Herkes son sürümde'}</p><p>${uzak.length ? `😴 3 gündür girmeyen: <b>${uzak.map((p) => esc(p.ad)).join(', ')}</b>` : '✅ Herkes son 3 günde oynadı'}</p></div>
      <div class="yn-kart"><h4>Son gönderdiklerin</h4>${Y.length ? Y.slice(0, 6).map((g) => `<p>${new Date(g.t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })} · <b>${esc(g.kime)}</b> · ${esc(g.bas)}${g.n ? ` · ${g.n} çeşit hediye` : ''}</p>`).join('') : '<p>Henüz bir şey göndermedin.</p>'}</div>`;
  },
  ynAyar(A) {
    const K = !this.eco.w.kurGor, eskiUye = (this._uye?.list || []).filter((u) => u.uid !== A.me && !A.list.some((p) => p.uid === u.uid));
    return `<div class="yn-kart"><h4>👑 Kurucu nişanı</h4><p>${K ? 'Şu an kimse görmüyor. Açarsan sıralamada adının yanında altın nişan çıkar.' : 'Sıralamada adının yanında altın nişanı herkes görüyor.'}</p><button class="yn-btn ${K ? 'koyu' : ''}" data-act="yn" data-arg="nisan">${K ? 'Herkese göster' : 'Gizle'}</button></div>${this.admSohbet(A)}${eskiUye.length ? `<div class="yn-kart"><h4>Krallığı olmayan sohbet üyeleri</h4><p>Hesabı silinmiş ya da oyuna hiç girmemiş olabilir.</p><div class="yn-tus">${eskiUye.map((u) => `<button class="yn-btn koyu" data-act="uye" data-arg="${u.uid}">${esc(u.ad)}: çıkar</button>`).join('')}</div></div>` : ''}
      <div class="yn-kart"><h4>Bilgi</h4><p>Oynama süresi yalnız oyun ekranı açıkken sayılır. Bilgiler en geç 1,5 dakikada bir yenilenir.</p><p>Aldığın kaynakla büyüttüğün ordu ve binalar aile sıralamasında da sayılır.</p></div>`;
  },
  // metin kutuları durumla eşitlenir (yazarken dokunulmaz)
  ynKutu() { const G = this._yg; if (!G || this.cur?.kind !== 'admin') return; for (const [id, k] of [['yn-bas', 'bas'], ['yn-msj', 'msj']]) { const t = document.getElementById(id); if (t && t !== document.activeElement && t.value !== G[k]) t.value = G[k]; } },
  ynAct(arg) {
    const i = arg.indexOf(':'), a = i < 0 ? arg : arg.slice(0, i), v = i < 0 ? '' : arg.slice(i + 1), e = this.eco, w = e.w, g = this.g, G = (this._yg ??= { kime: [], bas: '', msj: '', r: {} }), n = this._ynAdet || 100, now = Date.now();
    if (a === 'yenile') { this._admin = null; this._uye = null; if (this._yon !== true) this._yon = undefined; this.sfx.play('pop'); return; }
    if (this._yon !== true) return; // doğrulanmamış hesap hiçbir işlem yapamaz
    if (a === 'sek') { this._yns = v; this.body.scrollTop = 0; this.sfx.play('pop'); }
    else if (a === 'kisi') this._ynp = this._ynp === v ? null : v;
    else if (a === 'kime') { G.kime = [v]; this._yns = 'gonder'; this.body.scrollTop = 0; }
    else if (a === 'sohbet') { this.close(); sohbetAc(v); return; }
    else if (a === 'sec') G.kime = G.kime.includes(v) ? G.kime.filter((x) => x !== v) : [...G.kime, v];
    else if (a === 'herkes') { const U = this._admin.list.filter((p) => p.uid !== this._admin.me && surumNo(p) >= YENI).map((p) => p.uid); G.kime = U.every((u) => G.kime.includes(u)) ? [] : U; }
    else if (a === 'hazir') { G.bas = HAZIR[+v][1]; G.msj = HAZIR[+v][2]; }
    else if (a === 'paket') { G.r = { ...PAKET[+v][1] }; this.sfx.play('pop'); }
    else if (a === 'kat') this._ynKat = v; else if (a === 'hs') this._ynHs = v; else if (a === 'gs') this._ynGs = v; else if (a === 'adet') this._ynAdet = +v; else if (a === 'oz') this._ynt = v;
    else if (a === 'ekle') { G.r[v] = Math.min(1e6, (G.r[v] || 0) + n); this.sfx.play('pop'); } else if (a === 'cikar') delete G.r[v];
    else if (a === 'nisan') { w.kurGor = w.kurGor ? 0 : 1; g.ui.save?.(); }
    else if (a === 'al') { if (RES[v]) e.add(v, n, true); else e.give({ [v]: Math.min(n, v === 'parca' ? 1000 : 1e5) }); this.ynAldi(`+${sayi(n)} ${bilgi(v).ad}${e.w.emanet?.[v] ? ' (fazlası kervan ambarında)' : ''}`, bilgi(v).img); }
    else if (a === 'doldur') { for (const k of Object.keys(RES)) if (k !== 'konserve' && RES[k].img) { e.res[k] = Math.max(e.res[k] || 0, e.capOf(k) || 0); } this.ynAldi('Depo ağzına kadar dolu', 'img/r-odun.png'); }
    else if (a === 'kah') { e.addShard(v, 10); this.ynAldi(`+10 ${HEROES[v].ad} parçası`, HEROES[v].img); }
    else if (a === 'bit') {
      if (v === 'insa') { for (const b of w.bld) if (b.until > now) b.until = now; if (w.castleUp?.until > now) w.castleUp.until = now; if (w.kaleH?.on) w.kaleH.on.until = now; for (const P of Object.values(e.projeler || {})) if (P?.until > now) P.until = now; }
      else if (v === 'egitim') { for (const b of w.bld) for (const q of b.tq || []) q.until = now; } else if (v === 'arastirma') { if (w.research) w.research.until = now; }
      else if (v === 'yarali') { for (const k of Object.keys(e.wounded || {})) { e.army[k] = (e.army[k] || 0) + (e.wounded[k] || 0); e.wounded[k] = 0; } }
      this.ynAldi('Hepsi bitti', 'img/i-hizlan.png');
    } else if (a === 'yolla') this.ynYolla();
  },
  ynAldi(t, img) { this.sfx.play('coin'); this.g.hud(true); this.g.ui.save?.(); this.g.ui.toast(t, 'Kurucu hazinesinden', img); },
  ynYolla() {
    const G = this._yg, A = this._admin, K = A.list.filter((p) => G.kime.includes(p.uid) && p.uid !== A.me && surumNo(p) >= YENI), rk = Object.keys(G.r), bas = G.bas.trim() || (rk.length ? 'Sana bir hediye var' : ''), msj = G.msj.trim(), ui = this.g.ui;
    if (!K.length) return; if (!bas && !msj) { ui.toast('Mesaj ya da hediye ekle', 'Boş gönderilemez', 'img/i-hediye.png'); return; }
    const ad = K.map((p) => p.ad).join(', ');
    ui.modal({ title: `Gönderilsin mi?`, img: 'img/i-hediye.png', html: `<b>${esc(ad)}</b><br>${esc(bas || 'Mesaj')}${msj ? `<br><i>${esc(msj)}</i>` : ''}${rk.length ? `<br>${rk.map((k) => `${bilgi(k).ad} ×${sayi(G.r[k])}`).join(', ')}` : ''}`, btn: 'Evet, gönder', btn2: 'Vazgeç', onBtn: async () => {
      this._ynMes = 1; this.render(); const S = await yonetimGonder(K.map((p) => p.uid), { bas: bas || 'Mesajın var', msj, r: { ...G.r } }); this._ynMes = 0; const ok = K.filter((p) => S.includes(p.uid));
      if (ok.length) { const Y = (this.eco.w.yonGon ??= []); Y.unshift({ t: Date.now(), kime: ok.map((p) => p.ad).join(', ').slice(0, 80), bas: bas || 'Mesaj', n: rk.length }); Y.length = Math.min(20, Y.length); ui.save?.(); this.sfx.play('win'); }
      ui.toast(ok.length === K.length ? '🎁 Gönderildi' : ok.length ? 'Bir kısmı gönderildi' : 'Gönderilemedi', ok.length === K.length ? 'Oyundalarsa 1,5 dakika içinde görürler' : `Gitmeyen: ${K.filter((p) => !S.includes(p.uid)).map((p) => p.ad).join(', ')}`, 'img/i-hediye.png');
      if (ok.length === K.length) this._yg = { kime: [], bas: '', msj: '', r: {} }; else G.kime = K.filter((p) => !S.includes(p.uid)).map((p) => p.uid); if (this.cur?.kind === 'admin') this.render(); } });
  },
};
