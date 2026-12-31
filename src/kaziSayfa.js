// v181: Kazı alanı ve müze sayfası
import { MUZE, KZ_KALE, KZ_EN, KZ_BOY, KZ_DK, ESER_ESIK } from './kazi.js?v=187';
import { KaziOyun, MuzeOyun } from './kaziOyun.js?v=187';
import { fmtTime } from './economy.js?v=187';
const say = (n) => Math.floor(n).toLocaleString('tr-TR'), im = (k) => `img/y/mu-${k}.webp`;
export const KaziSayfa = {
  vKazi() {
    const e = this.eco; if (!e.kaziAcik()) return ['Kazı ve Müze', `<div class="sec">Kazı alanı ${KZ_KALE}. kalede açılır.</div>`]; const now = Date.now(), K = e.kazi, tab = this.kzTab || 'kazi', bir = e.muzeBirik(now);
    const s = `<div class="sekme alt-sekme"><button class="${tab === 'kazi' ? 'secili' : ''}" data-act="kz-tab" data-arg="kazi">Kazı alanı</button><button class="${tab === 'muze' ? 'secili' : ''}" data-act="kz-tab" data-arg="muze">Müze ${e.muzeSay()}/${Object.keys(MUZE).length}</button></div>`;
    if (tab === 'muze') return ['Kazı ve Müze', s + `<div class="mz-ust"><div><b>${say(e.muzeSaat())}</b><small>saatte konserve</small></div><button class="btn" data-act="kz-para" ${bir ? '' : 'disabled'}><img src="img/konserve.png" alt=""> ${bir ? `${say(bir)} topla` : 'Ziyaretçi bekleniyor'}</button></div>
      <div class="mz-raf">${Object.entries(MUZE).map(([k, M]) => { const v = e.eserSv(k), n = K.m[k] || 0, h = ESER_ESIK[v], o = v ? ESER_ESIK[v - 1] : 0; return `<div class="${v ? '' : 'yok'} r${M[1]}"><img src="${im(k)}" alt=""><b>${v ? M[0] : '?'}</b>${v ? `<span class="mz-yl">${'<i></i>'.repeat(v)}</span><small>${h ? `${n}/${h}` : 'Tam'}</small>` : '<small>Bulunmadı</small>'}</div>`; }).join('')}</div><small class="kr-not">Aynı eserden çok bulursan yıldızı artar, ziyaretçiler daha çok konserve bırakır. Kasa 10 saatte dolar.</small>`];
    const kr = e.kaziKurek(now), mx = e.kaziMax(), S = K.s, dk = (e.kuralMi('macera') ? KZ_DK / 2 : KZ_DK) * 6e4, ac = S.c.filter((x) => !x).length;
    const eser = S.e.map((q) => { const [ad, , w, h] = MUZE[q.id]; return `<img class="kz-e ${q.al ? 'al' : ''}" src="${im(q.id)}" alt="" style="left:${q.x / KZ_EN * 100}%;top:${q.y / KZ_BOY * 100}%;width:${w / KZ_EN * 100}%;height:${h / KZ_BOY * 100}%">`; }).join('');
    return ['Kazı ve Müze', s + `<div class="kz-ust"><span class="kz-k"><img src="img/sim/kazma.webp" alt="kürek"><b>${kr}</b><small>/ ${mx}</small></span><div class="kz-ara">${S.e.map((q) => `<span class="${q.al ? 'al' : ''}"><img src="${im(q.id)}" alt="${q.al || e.eserSv(q.id) ? MUZE[q.id][0] : 'Gizli eser'}"></span>`).join('')}</div><small>${kr >= mx ? 'Kazmaların dolu' : `Yeni kazma ${fmtTime((dk - (now - K.t)) / 1000)}`}</small></div>
      <div class="kz-alan" style="--en:${KZ_EN};--boy:${KZ_BOY}">${eser}${S.c.map((c, i) => `<button class="${c ? 'k' + c : 'ac'} ${!c && S.p.includes(i) ? 'para' : ''}" data-act="kz-kaz" data-arg="${i}" ${c ? '' : 'tabindex="-1"'} aria-label="${c ? 'Toprak' : 'Açık'}"></button>`).join('')}</div><small class="kr-not">${ac ? 'Üç eseri bütünüyle ortaya çıkar, yeni alan açılsın. Taşlı toprak iki vuruş ister.' : 'Toprağa dokun ve kaz. Altında üç eser gizli!'}</small>`];
  },
  // 3D kazı alanı ya da müze; açılamazsa düz sayfa ('duz')
  kzAc() {
    const c = this.cur && this.cur.kind !== 'kazi' ? { ...this.cur } : null, g = this.g, mz = this.kzTab === 'muze'; this.kzTab = 'kazi'; (this.eco.w.mnGor ??= {}).kazi = 1; this.close();
    try { new (mz ? MuzeOyun : KaziOyun)(g, (hata) => (hata ? this.open('kazi', 'duz') : c && this.open(c.kind, c.arg))); } catch (e) { window.pkHata?.(e, 'kazi'); g.alan?.kapat?.(); this.open('kazi', 'duz'); }
  },
  kzEylem(a, arg) {
    const e = this.eco, g = this.g; if (a === 'kz-tab') { this.kzTab = arg; this.body.scrollTop = 0; return; }
    if (a === 'kz-para') { const r = e.muzeAl(); if (!r.ok) return g.ui.toast(r.why); this.sfx.play('coin'); g.ui.toast(`+${say(r.n)} konserve`, 'Müze ziyaretçilerinden', 'img/konserve.png'); g.hud?.(true); g.ui.save?.(); return; }
    if (a !== 'kz-kaz') return; const b = this.body.querySelector(`[data-act="kz-kaz"][data-arg="${arg}"]`), s0 = e.kazi.s, r = e.kaz(+arg); if (!r.ok) { if (r.why) g.ui.toast(r.why, r.kurek ? '15 dakikada bir kazma gelir' : '', 'img/sim/kazma.webp'); return; }
    this.sfx.play(r.bomba.length ? 'crit' : r.ac.length ? 'drop' : 'hit'); if (b) { const p = document.createElement('i'); p.className = 'kz-toz'; const t = b.getBoundingClientRect(), o = b.parentNode.getBoundingClientRect(); p.style.left = t.left - o.left + t.width / 2 + 'px'; p.style.top = t.top - o.top + t.height / 2 + 'px'; if (r.bomba.length) p.classList.add('patla'); setTimeout(() => { this.body.querySelector('.kz-alan')?.appendChild(p); setTimeout(() => p.remove(), 600); }, 0); }
    if (r.para) g.ui.toast(`+${say(r.para)} konserve`, 'Topraktan para kesesi çıktı', 'img/konserve.png');
    for (const x of r.eser) { this.sfx.play('win'); g.ui.toast(x.yeni ? `Yeni eser: ${MUZE[x.id][0]}` : MUZE[x.id][0], x.atladi && !x.yeni ? `${x.sv}. yıldızını aldı!` : 'Müzene kondu', im(x.id)); }
    if (r.bitti) { this.sfx.play('levelup'); const L = s0.e.map((q) => `<span><img src="${im(q.id)}" alt=""><small>${MUZE[q.id][0]}</small></span>`).join(''); g.ui.modal({ title: 'Kazı alanı tamam!', html: `<div class="kz-son">${L}</div><p>${this.odulYazi(r.bitti)}${r.kart ? ' ve bir kart paketi' : ''} kazandın. Yeni alan hazır.</p>`, btn: 'Kazmaya devam', btn2: 'Müzeye bak', onBtn2: () => { this.kzTab = 'muze'; this.open('kazi', 'duz'); } }); }
    g.hud?.(true); g.ui.save?.();
  },
};
