// v146: Ordu ve sefer sayfası: 1 hedef seç, 2 birliğini kur, 3 gönder
import { CAMPS, UNITS, HEROES } from './data.js?v=148';
import { castleName } from './levels.js?v=148';
import { fmtTime } from './economy.js?v=148';
import { SERI_N } from './birlik.js?v=148';

const say = (n) => Math.round(n).toLocaleString('tr-TR');
const sansYazi = (s) => s >= .95 ? ['iyi', 'Kesin zafer'] : s >= .6 ? ['iyi', `Kazanma şansı %${Math.round(s * 100)}`] : s > .05 ? ['orta', `Kazanma şansı %${Math.round(s * 100)}`] : ['kotu', 'Bu güçle kazanılmaz'];

export const SeferSayfa = {
  get sefHedef() { const e = this.eco; if (!this._shedef || CAMPS[this._shedef].castle > e.w.castle) this._shedef = Object.keys(CAMPS).filter((k) => !(CAMPS[k].castle > e.w.castle))[0]; return this._shedef; },
  // seçim: ⚡ otomatikte hedefe göre hesaplanır, kayıtlı birlikte ya da elle ayarda kullanıcının sayıları
  seferSel() {
    const e = this.eco, mod = (this._smod ??= 'oto');
    if (mod === 'oto') return e.otoSec(this.sefHedef);
    const S = (this._sel ??= {}); for (const k of Object.keys(e.army)) S[k] = Math.max(0, Math.min(e.army[k], S[k] ?? 0)); return S;
  },
  seferElle() { if (this._smod === 'oto') { this._sel = { ...this.seferSel() }; this._smod = 'elle'; } return this.seferSel(); },
  seferAlt(S = this.seferSel()) {
    const e = this.eco, id = this.sefHedef, n = e.armyCount(S), cp = e.campPower(id), r = e.seferOran(S, id), ap = r * cp, [c, t] = n ? sansYazi(e.seferSans(S, id)) : ['kotu', 'Asker seç'], lvl = e.camps[id];
    return `<div class="or-vs"><span class="biz">${say(ap)}</span><div class="vs-bar"><i style="width:${Math.min(100, r / (r + 1) * 100)}%"></i></div><span class="onlar">${say(cp)}</span></div>
      <div class="or-bilgi"><b class="${c}">${t}</b><small>${n} asker gider, ${e.armyCount() - n} kalede kalır</small></div>
      <div class="or-tus"><button class="btn" data-act="sefer" data-arg="${id}" ${!e.w.march && n ? '' : 'disabled'}>⚔ Gönder · ${fmtTime(60 + 12 * lvl)}</button><button class="btn ikincil" data-act="sefer" data-arg="${id}:seri" ${!e.w.march && e.armyCount() ? '' : 'disabled'} aria-label="${SERI_N} seferi arka arkaya gönder">🔁 ${SERI_N} sefer</button></div>`;
  },
  // seçili askerin tek satırlık ayarı
  askerAyar(S, id) {
    const k = this._sasker, U = UNITS[k], max = this.eco.army[k], v = S[k] || 0, w = CAMPS[id].w[k] || 1;
    return `<div class="or-ayar"><div><b>${U.ad}</b><small class="${w > 1.15 ? 'iyi' : w < .9 ? 'kotu' : ''}">${w > 1.15 ? 'Bu kampa iyi gelir' : w < .9 ? 'Bu kampta zayıf kalır' : 'Birim gücü ' + say(this.eco.unitPower(k, id))}</small></div><div class="or-kay"><button data-act="sel1" data-arg="${k}:-1" ${v ? '' : 'disabled'} aria-label="Azalt">−</button><input class="kay" type="range" min="0" max="${max}" value="${v}" data-k="${k}" style="--d:${v / max * 100}%" aria-label="${U.ad} sayısı"><button data-act="sel1" data-arg="${k}:1" ${v < max ? '' : 'disabled'} aria-label="Artır">+</button></div></div>`;
  },
  vSefer() {
    const e = this.eco, now = Date.now(), M = e.w.march, S = this.seferSel(), T = e.team, id = this.sefHedef, mod = this._smod, L = e.birlikler, yar = e.armyCount(e.wounded);
    const cap = Math.max(1, e.armyCap), asker = e.armyCount();
    let h = `<div class="or-pan"><div class="or-guc"><small>Ordu gücü</small><b>${say(e.armyPower(e.army, id))}</b><div class="or-dol"><i style="width:${Math.min(100, asker / cap * 100)}%"></i></div><small>${asker} / ${cap} asker${yar ? `, ${yar} yaralı` : ''}</small></div>
      <button data-act="karakter" data-arg="" aria-label="Kahraman takımını düzenle"><span>${[0, 1, 2].map((i) => T.sav[i] ? `<i><img src="${HEROES[T.sav[i]].img}" alt="${HEROES[T.sav[i]].ad}"><u>${e.heroLv(T.sav[i])}</u></i>` : '<i class="bos">＋</i>').join('')}</span><small>Takımı düzenle ›</small></button></div>`;
    const bek = (e.w.reports || []).findIndex((r) => r.yeni); if (bek >= 0) h += `<button class="btn buyuk" data-act="or-izle" data-arg="${bek}">⚔ Savaşa gir: ${CAMPS[e.w.reports[bek].id].ad} ${e.w.reports[bek].lvl}</button>`;
    if (M) h += `<div class="sec yolda"><b>⚔️ Yolda: ${CAMPS[M.id].ad} ${M.lvl}</b><div class="pbar"><i style="width:${Math.min(1, (now - M.at) / (M.until - M.at)) * 100}%"></i></div><small>${fmtTime((M.until - now) / 1000)} sonra döner${e.w.seri ? ` · sırada ${e.w.seri.kalan} sefer daha` : ''}</small></div>`;
    if (e.w.seri) h += `<button class="btn kucuk2 ikincil" data-act="seri-dur">🔁 Seriyi durdur</button>`;
    h += `<div class="or-bas"><i>1</i><b>Hedef seç</b></div><div class="or-hedef">${Object.entries(CAMPS).map(([k, C]) => { const kil = C.castle > e.w.castle, lv = e.camps[k], sn = kil ? 0 : e.seferSans(e.otoSec(k), k);
      return `<button class="${k === id ? 'secili' : ''}" data-act="or-hedef" data-arg="${k}" ${kil ? 'disabled' : ''}><span style="background-image:url('${C.img}')"></span><b>${C.ad}</b><small>Sv ${lv} · güç ${say(e.campPower(k))}</small><em class="${kil ? 'kotu' : sn >= .9 ? 'iyi' : sn > .05 ? 'orta' : 'kotu'}">${kil ? '🔒 ' + castleName(C.castle) : sn >= .9 ? 'Yenersin' : sn > .05 ? 'Riskli' : 'Çok güçlü'}</em></button>`; }).join('')}</div>
      <div class="or-odul"><small>Ganimet</small>${this.odulKare(e.campReward(id))}</div>`;
    h += `<div class="or-bas"><i>2</i><b>Birliğini kur</b></div><div class="or-birlik"><button class="${mod === 'oto' ? 'secili' : ''}" data-act="or-mod" data-arg="oto"><b>⚡ Otomatik</b><small>Düşmana göre</small></button>${L.map((b, i) => `<button class="${mod === 'b' + i ? 'secili' : ''}" data-act="or-mod" data-arg="b${i}"><b>${b.ad}</b><small>${b.u ? `${e.armyCount(b.u)} asker` : 'Boş'}</small></button>`).join('')}</div>`;
    const bi = mod[0] === 'b' ? +mod[1] : -1, B = L[bi];
    if (B) h += `<div class="or-kayit"><button class="btn kucuk2" data-act="or-kaydet" data-arg="${bi}">💾 ${B.u ? 'Değişikliği kaydet' : 'Bu birliği kaydet'}</button><button class="btn kucuk2 ikincil" data-act="or-ad" data-arg="${bi}">✏️ Adını değiştir</button></div>`;
    else if (mod === 'elle') h += '<small class="or-not">Bu seçimi saklamak için yukarıdan bir birliğe dokun, sonra kaydet.</small>';
    const var1 = Object.entries(UNITS).filter(([k]) => e.army[k] > 0);
    if (var1.length && !(e.army[this._sasker] > 0)) this._sasker = (var1.find(([k]) => S[k] > 0) || var1[0])[0];
    h += var1.length ? `<div class="or-kart-bas"><span>Askerler</span><div>${[['1', 'Hepsi'], ['.5', 'Yarısı'], ['0', 'Temizle']].map(([o, y]) => `<button data-act="sel" data-arg="${o}">${y}</button>`).join('')}</div></div>
      <div class="or-kartlar">${var1.map(([k, U]) => { const v = S[k] || 0, w = CAMPS[id].w[k] || 1; return `<button class="${v ? 'var' : ''} ${k === this._sasker ? 'secili' : ''}" data-act="or-asker" data-arg="${k}" aria-label="${U.ad}, ${v} seçili"><img src="${U.img}" alt="">${w > 1.15 ? '<em class="art">▲</em>' : w < .9 ? '<em class="eks">▼</em>' : ''}<b id="as-n-${k}">${v}</b><small>/ ${e.army[k]}</small></button>`; }).join('')}</div>${this.askerAyar(S, id)}`
      : `<div class="sec"><b>${M ? 'Bütün askerler yolda' : 'Henüz askerin yok'}</b><small>${M ? 'Dönünce yeniden gönderebilirsin.' : 'Kışlada asker eğit, sonra buradan sefere gönder.'}</small>${e.done('kisla')[0] && !M ? `<button class="btn kucuk2" data-act="ac-menu" data-arg="bina:${e.done('kisla')[0].id}">⚔ Kışlaya git</button>` : ''}</div>`;
    const reps = (e.w.reports || []).slice(0, 4), top = (o) => Object.values(o).reduce((a, b) => a + b, 0);
    if (reps.length) h += `<details class="sec or-son"><summary><b>Son seferler</b></summary>${reps.map((r, i) => `<button data-act="or-izle" data-arg="${i}" aria-label="Savaşı izle"><span class="${r.yeni ? 'orta' : r.win ? 'iyi' : 'kotu'}">${r.yeni ? 'Bekliyor' : r.win ? 'Zafer' : 'Yenilgi'}</span><b>${CAMPS[r.id].ad} ${r.lvl}</b><small>${r.yeni ? 'Savaşa gir' : `${top(r.hurt)} yaralı, ${top(r.lost)} kayıp`} ▶</small></button>`).join('')}</details>`;
    h += `<div class="or-alt" id="or-alt">${this.seferAlt(S)}</div>`;
    return ['Ordu ve sefer', h];
  },
  seferEylem(a, arg, now) {
    const e = this.eco, g = this.g;
    if (a === 'sel') { const S = this.seferElle(); for (const k of Object.keys(S)) S[k] = Math.floor((e.army[k] || 0) * +arg); }
    else if (a === 'sel1') { const [k, d] = arg.split(':'), S = this.seferElle(); S[k] = Math.max(0, Math.min(e.army[k], S[k] + (+d) * Math.max(1, Math.round(e.army[k] / 20)))); }
    else if (a === 'or-hedef') this._shedef = arg;
    else if (a === 'or-asker') this._sasker = arg;
    else if (a === 'or-izle') { const r = e.w.reports?.[+arg]; if (r) return g.seferIzle(r); }
    else if (a === 'or-mod') { const i = +arg[1]; if (arg !== 'oto') this._sel = e.birlikYukle(i) || { ...this.seferSel() }; this._smod = arg; }
    else if (a === 'or-kaydet') { const r = e.birlikKaydet(+arg, this.seferSel()); if (r.ok) { this.sfx.play('levelup'); g.ui.toast(`💾 ${r.b.ad} kaydedildi`, `${e.armyCount(r.b.u)} asker ve kahraman takımın`, 'img/i-ordu.png'); g.ui.save?.(); } else g.ui.toast(r.why); }
    else if (a === 'or-ad') { const ad = prompt('Birliğin adı ne olsun?', e.birlikler[+arg].ad); if (ad) { e.birlikAdla(+arg, ad); g.ui.save?.(); } }
    else if (a === 'seri-dur') { e.w.seri = null; g.ui.toast('Seri durduruldu', e.w.march ? 'Yoldaki ordu dönecek' : ''); }
    else if (a === 'sefer') {
      const [id, seri] = arg.split(':'), r = e.sendMarch(id, { ...(seri ? e.otoSec(id) : this.seferSel()) }, now); if (!r.ok) return g.ui.toast(r.why);
      e.w.seri = null; if (seri) e.seriBaslat(id); this.sfx.play('wave'); g.ui.toast('Ordu yola çıktı!', seri ? `${SERI_N} sefer arka arkaya, her biri düşmana göre seçilir` : `${fmtTime(r.time)} sonra döner`, 'img/i-ordu.png'); g.ui.save?.();
    }
  },
};
