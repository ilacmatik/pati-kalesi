// Pati Kalesi — alt panel (İnşa, bina, kale, depo). Oyun durmaz, zaman akar.
import { B, RES, CASTLE, STORE_CAP, GOODS, xpNeed, WHAT, REGIONS, WEEKLY } from './data.js';
import { fmtTime } from './economy.js';

const $ = (id) => document.getElementById(id);
const ORDER = ['oduncu', 'kedievi', 'kule', 'tarla', 'balikci', 'tasocagi', 'pazar', 'ahir', 'suthane', 'yardimci'];

export class Panels {
  constructor(game, sfx) {
    this.g = game; this.sfx = sfx; this.cur = null;
    this.el = $('sheet'); this.body = $('sh-body');
    $('sh-x').onclick = () => this.close();
    this.body.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) this.act(b.dataset.act, b.dataset.arg); });
    setInterval(() => { if (this.cur && !this.el.classList.contains('hidden')) this.render(); }, 500);
  }
  get eco() { return this.g.eco; }
  open(kind, arg) { this.cur = { kind, arg }; this.el.classList.remove('hidden'); this.el.classList.remove('in'); void this.el.offsetWidth; this.el.classList.add('in'); this.render(); this.sfx.play('pop'); }
  close() { this.cur = null; this.el.classList.add('hidden'); }
  cost(c, mult = 1) {
    return Object.entries(c).map(([k, v]) => { const n = Math.ceil(v * mult), ok = (this.eco.res[k] || 0) >= n; return `<span class="cost ${ok ? '' : 'eksik'}"><img src="${RES[k].img}">${n}</span>`; }).join('') || '<span class="cost">Bedava</span>';
  }
  render() {
    const c = this.cur; if (!c) return;
    let title = '', html = '';
    if (c.kind === 'insa') [title, html] = this.vInsa();
    else if (c.kind === 'kale') [title, html] = this.vKale();
    else if (c.kind === 'depo') [title, html] = this.vBina(this.eco.list('depo')[0].id);
    else if (c.kind === 'tezgah') [title, html] = ['Tezgah', '<p class="desc">Farelerden düşen kılçıkları yeşil kareye bırak. Yavru kediler alır, karşılığında konserve öder. Yardımcı Kedi Evi kurarsan kılçıkları onlar da toplar.</p>'];
    else if (c.kind === 'bolge') [title, html] = this.vBolge(c.arg);
    else if (c.kind === 'gunluk') [title, html] = this.vGunluk();
    else if (c.kind === 'bina') { const b = this.eco.byId(+c.arg); if (!b) return this.close(); [title, html] = this.vBina(b.id); }
    $('sh-title').textContent = title;
    if (html !== this._last) { this.body.innerHTML = html; this._last = html; }
  }

  // ---------------- İnşa menüsü
  vInsa() {
    const e = this.eco;
    const need = new Set((e.ageReq()?.rows || []).filter((x) => !x.ok).map((x) => x.t));
    const cards = ORDER.map((t) => {
      const d = B[t], ok = e.canBuild(t), have = e.list(t).length, lv0 = d.lv[0];
      const time = t === 'kule' ? d.lv[0].time : lv0.time;
      const locked = d.castle > e.w.castle;
      return `<div class="card ${locked ? 'kilitli' : ''}">
        <img class="card-img" src="${d.img}" alt="">
        ${need.has(t) ? '<span class="rozet">🏰 Kale için</span>' : ''}
        <div class="card-in"><b>${d.ad}</b>${have ? `<small>×${have}</small>` : ''}
          <small class="ne">${WHAT[t]}${t === 'kedievi' ? ` (+${d.pop[0]} işçi, şimdi ${e.pop})` : (d.worker ? ' 1 işçi ister.' : '')}</small>
          <div class="costs">${this.cost(e.buildCost(t))}<span class="cost"><img src="img/r-saat.png">${fmtTime(time)}</span></div>
          ${ok.ok ? `<button class="btn" data-act="kur" data-arg="${t}">Kur</button>` : `<small class="why">${locked ? '🔒 ' : ''}${ok.why}</small>`}
        </div></div>`;
    }).join('');
    return ['İnşa et', `<p class="desc">İşçi: <b>${e.used}/${e.pop}</b> · Aynı anda 2 inşaat · Kale: <b>${CASTLE[e.w.castle].ad}</b></p><div class="cards">${cards}</div>`];
  }

  // ---------------- Bina paneli
  vBina(id) {
    const e = this.eco, b = e.byId(id), d = B[b.t], now = Date.now();
    let h = `<div class="bhead"><img src="${d.img}"><div><b>${d.ad}</b><small>Seviye ${b.lv}${b.lv < e.maxLv(b.t) ? ` / ${e.maxLv(b.t)}` : ' (en yüksek)'}</small><p class="desc">${d.desc}</p></div></div>`;
    if (b.until) {
      const k = Math.min(1, (now - (b.start || now)) / (b.until - (b.start || now)));
      h += `<div class="sec"><b>${b.lv ? 'Yükseltiliyor' : 'İnşa ediliyor'}…</b><div class="pbar"><i style="width:${k * 100}%"></i></div><small>${fmtTime((b.until - now) / 1000)} kaldı</small></div>`;
      return [d.ad, h];
    }
    // üretim
    if (d.prod) {
      const every = d.prod.every[b.lv - 1], st = e.stock(b), cap = e.bufCap(b);
      h += `<div class="sec"><div class="row"><img src="${RES[d.prod.res].img}"><span>Her işçi <b>${every} sn</b>'de 1 ${RES[d.prod.res].ad.toLowerCase()}</span></div>
        <div class="row"><span>Birikmiş: <b>${st}/${cap}</b></span><button class="btn" data-act="topla" data-arg="${id}" ${st ? '' : 'disabled'}>Topla</button></div>
        ${st >= cap ? '<small class="why">Bina dolu, üretim durdu! Topla.</small>' : ''}</div>`;
    }
    if (d.worker) {
      const slots = e.slotsOf(b);
      h += `<div class="sec"><div class="row"><span><img class="ic" src="img/i-isci.png">İşçi <b>${b.w || 0}/${slots}</b> <small>(boşta ${e.free})</small></span>
        <span><button class="btn kucuk" data-act="isci" data-arg="${id}:-1" ${b.w ? '' : 'disabled'}>−</button>
        <button class="btn kucuk" data-act="isci" data-arg="${id}:1" ${(b.w || 0) < slots && e.free > 0 ? '' : 'disabled'}>+</button></span></div>
        ${e.free <= 0 && (b.w || 0) < slots ? '<small class="why">Boşta işçi yok: Kedi Evi kur ya da yükselt.</small>' : ''}</div>`;
    }
    if (d.farm) {
      const ready = e.cropReady(b, now), c = b.crop, ct = c && d.crops[c.k];
      h += `<div class="sec"><b>Ekin</b>${c ? `<div class="row"><img src="${RES[c.k].img}"><span>${RES[c.k].ad}: ${ready ? '<b>hazır!</b>' : fmtTime((c.at + ct.time * 1000 - now) / 1000)}</span>${ready && !(b.w > 0) ? `<button class="btn" data-act="hasat" data-arg="${id}">Hasat</button>` : ''}</div>` : ''}
        <div class="row">${Object.entries(d.crops).map(([k, v]) => `<button class="btn ${c?.k === k ? 'secili' : 'ikincil'}" data-act="ek" data-arg="${id}:${k}"><img src="${RES[k].img}">${RES[k].ad} · ${fmtTime(v.time)} · ${v.yield[b.lv - 1]} adet</button>`).join('')}</div>
        <small>${b.w > 0 ? 'Çiftçi kedi kendisi hasat edip yeniden eker.' : 'Çiftçi yoksa hasadı sen yaparsın.'}</small>
        ${e.stock(b) ? `<div class="row"><span>Ambarda: <b>${e.stock(b)}/${e.bufCap(b)}</b></span><button class="btn" data-act="topla" data-arg="${id}">Topla</button></div>` : ''}</div>`;
    }
    if (d.craft) {
      const q = b.q || [];
      h += `<div class="sec"><b>Üretim sırası ${q.length}/${d.queue[b.lv - 1]}</b>
        <div class="row">${Object.entries(d.craft).map(([k, v]) => `<button class="btn ikincil" data-act="yap" data-arg="${id}:${k}" ${e.canAfford(v.in) && q.length < d.queue[b.lv - 1] ? '' : 'disabled'}><img src="${RES[k].img}">${RES[k].ad} · ${Object.entries(v.in).map(([a, n]) => `${n} ${RES[a].ad.toLowerCase()}`).join(', ')} · ${fmtTime(v.time)}</button>`).join('')}</div>
        <div class="row q">${q.map((it, i) => `<span class="qi"><img src="${RES[it.k].img}">${i === 0 ? fmtTime((it.until - now) / 1000) : ''}</span>`).join('')}</div>
        <small>Süt: ${Math.floor(e.res.sut)} · ${b.w > 0 ? 'Sütçü çalışıyor' : 'İşçi yoksa sıra bekler'}</small>
        ${e.stock(b) ? `<div class="row"><span>Hazır: <b>${e.stock(b)}</b></span><button class="btn" data-act="topla" data-arg="${id}">Topla</button></div>` : ''}</div>`;
    }
    if (d.market) {
      const L = e.cartLoad();
      h += `<div class="sec"><b>At arabası · ${d.cap[b.lv - 1]} ürün taşır · ${fmtTime(d.trip[b.lv - 1])}</b>
        ${b.cart ? `<div class="row"><span>Yolda: <b>${fmtTime((b.cart.until - now) / 1000)}</b> sonra +${b.cart.value} konserve</span></div>`
        : `<div class="row">${Object.entries(L?.load || {}).map(([k, n]) => `<span class="cost"><img src="${RES[k].img}">${n}</span>`).join('') || '<small>Satacak ürün yok: havuç, marul, balık, süt, peynir, yoğurt topla.</small>'}</div>
           <div class="row"><span>Kazanç: <b>${L?.value || 0}</b> konserve</span><button class="btn" data-act="gonder" ${L?.value ? '' : 'disabled'}>🐴 Gönder</button></div>`}
        <small>Fiyatlar: ${GOODS.map((k) => `${RES[k].ad} ${RES[k].fiyat}`).join(' · ')}</small></div>`;
    }
    if (b.t === 'depo') {
      h += `<div class="sec"><b>Depoda (her biri en çok ${e.cap})</b><div class="grid">${['odun', 'tas', ...GOODS].map((k) => `<span class="cost ${e.res[k] >= e.cap ? 'eksik' : ''}"><img src="${RES[k].img}">${Math.floor(e.res[k])}</span>`).join('')}</div>
        <small>Kral sırtında en çok <b>${e.carry}</b> kılçık taşır. Depoyu yükseltince ikisi de artar.</small></div>`;
    }
    if (b.t === 'kedievi') h += `<div class="sec"><span>Bu evde <b>${d.pop[b.lv - 1]}</b> işçi yaşıyor${b.lv < 3 ? ` · sonraki seviye ${d.pop[b.lv]}` : ''}.</span></div>`;
    if (b.t === 'yardimci') h += `<div class="sec"><span><b>${d.helpers[b.lv - 1]}</b> yardımcı kedi kılçık topluyor.</span></div>`;
    if (b.t === 'kule') h += `<div class="sec"><span>Kuleler kale seviyesiyle sınırlı: <b>${e.list('kule').length}/${e.maxKule}</b></span></div>`;
    // yükselt
    if (b.lv < e.maxLv(b.t)) {
      const L = d.lv[b.lv], ok = e.canUpgrade(b);
      h += `<div class="sec up"><b>Seviye ${b.lv + 1}'e yükselt</b><div class="costs">${this.cost(L.cost)}<span class="cost"><img src="img/r-saat.png">${fmtTime(L.time)}</span></div>
        ${this.upNote(b)}
        ${ok.ok ? `<button class="btn buyuk" data-act="yukselt" data-arg="${id}">Yükselt</button>` : `<small class="why">${ok.why}</small>`}</div>`;
    }
    return [d.ad, h];
  }
  upNote(b) {
    const d = B[b.t], n = b.lv;
    if (b.t === 'depo') return `<small>Depo ${STORE_CAP[n]} → ${STORE_CAP[n + 1]} · Taşıma ${12 + 4 * (n - 1)} → ${12 + 4 * n}</small>`;
    if (d.prod) return `<small>Hız ${d.prod.every[n - 1]} → ${d.prod.every[n]} sn · İşçi yeri ${d.slots[n - 1]} → ${d.slots[n]}</small>`;
    if (b.t === 'kedievi') return `<small>İşçi ${d.pop[n - 1]} → ${d.pop[n]}</small>`;
    if (d.market) return `<small>Taşıma ${d.cap[n - 1]} → ${d.cap[n]} · Yol ${d.trip[n - 1]} → ${d.trip[n]} sn</small>`;
    if (d.farm) return `<small>Hasat havuç ${d.crops.havuc.yield[n - 1]} → ${d.crops.havuc.yield[n]}</small>`;
    if (d.helpers) return `<small>Yardımcı ${d.helpers[n - 1]} → ${d.helpers[n]}</small>`;
    return '';
  }

  // ---------------- uzak bölge
  vBolge(id) {
    const e = this.eco, R = REGIONS[id], ok = e.canOpenRegion(id), open = e.regionOpen(id);
    const h = `<img class="yakinda genis" src="${R.img}" alt=""><p class="desc">${R.desc}</p>
      ${open ? '<div class="sec"><b>✅ Bu bölge açık</b></div>' : `<div class="sec up"><b>Bölgeyi aç</b>
      <div class="costs">${this.cost(R.cost)}</div>
      ${R.castle > e.w.castle ? `<small class="why">🔒 ${CASTLE[R.castle].ad} gerekli</small>` : ''}
      ${ok.ok ? `<button class="btn buyuk" data-act="bolgeac" data-arg="${id}">Sisi kaldır, bölgeyi aç</button>` : (R.castle <= e.w.castle ? `<small class="why">${ok.why}</small>` : '')}</div>`}`;
    return [R.ad, h];
  }
  // ---------------- günlük görevler + haftalık sandık
  vGunluk() {
    const e = this.eco, now = Date.now(), T = e.dailyTasks(now), W = e.w.weekly;
    const end = new Date(now); end.setHours(24, 0, 0, 0);
    let h = `<p class="desc">Her gün 3 yeni görev. Her görev sandığa ${WEEKLY.perTask} puan katar. Yenilenmesine ${fmtTime((end - now) / 1000)} var.</p>`;
    h += T.map((t) => `<div class="sec gorevsat ${t.claimed ? 'alindi' : ''}"><div class="row"><b>${t.claimed ? '✅ ' : ''}${t.t}</b>
      ${t.claimed ? '<small>Alındı</small>' : (t.done ? `<button class="btn" data-act="gunlukal" data-arg="${t.i}">Ödülü al</button>` : '')}</div>
      <div class="costs">${Object.entries(t.reward).map(([k, v]) => `<span class="cost"><img src="${RES[k].img}">${v}</span>`).join('')}</div>
      <div class="pbar xp"><i style="width:${t.got / t.need * 100}%"></i></div><small>${t.got}/${t.need}</small></div>`).join('');
    const full = W.pts >= WEEKLY.need, r = e.chestReward();
    h += `<div class="sec up sandik"><img src="${W.opened || full ? 'img/sandik-acik.png' : 'img/sandik-kapali.png'}" alt="">
      <div><b>Haftalık sandık</b><div class="pbar"><i style="width:${Math.min(100, W.pts / WEEKLY.need * 100)}%"></i></div><small>${W.pts}/${WEEKLY.need} puan · her pazartesi yenilenir</small>
      <div class="costs">${Object.entries(r).map(([k, v]) => `<span class="cost"><img src="${RES[k].img}">${v}</span>`).join('')}</div>
      ${W.opened ? '<small>Bu hafta açıldı ✅</small>' : (full ? '<button class="btn buyuk" data-act="sandik">Sandığı aç!</button>' : '')}</div></div>`;
    return ['Günlük görevler', h];
  }

  // ---------------- Kale (çağ atlama)
  vKale() {
    const e = this.eco, w = e.w, cur = CASTLE[w.castle], now = Date.now();
    let h = `<div class="bhead"><img src="${cur.img}"><div><b>${cur.ad}</b><small>Krallık seviyesi ${w.lvl} · ${w.stats.raids} saldırı püskürtüldü · ${w.stats.kills} fare</small>
      <div class="pbar xp"><i style="width:${Math.min(100, w.xp / xpNeed(w.lvl) * 100)}%"></i></div></div></div>`;
    if (w.castleUp) {
      const k = Math.min(1, (now - w.castleUp.start) / (w.castleUp.until - w.castleUp.start));
      h += `<div class="sec"><img class="yakinda" src="img/kale-yukseliyor.jpg" alt=""><b>${CASTLE[w.castleUp.to].ad} yapılıyor…</b><div class="pbar"><i style="width:${k * 100}%"></i></div><small>${fmtTime((w.castleUp.until - now) / 1000)} kaldı</small></div>`;
      return ['Kale', h];
    }
    const r = e.ageReq();
    if (!r) return ['Kale', h + `<div class="sec"><img class="yakinda" src="img/kale-buyuk.jpg" alt=""><b>${CASTLE[w.castle + 1]?.ad || 'Büyük Kale'}</b><p class="desc">Yakında! Yeni bölgeler, yeni düşmanlar ve diğer oyuncularla savaş geliyor.</p></div>`];
    const ok = e.canAgeUp();
    h += `<div class="sec up"><b>Sonraki: ${r.next.ad}</b><p class="desc">Kaleyi büyütmek için önce krallığını kur:</p>
      <ul class="sart">${r.rows.map((x) => `<li class="${x.ok ? 'tamam' : ''}">${x.ok ? '✅' : '⬜'} ${x.depo ? `Depo seviye ${x.n}` : `${x.ad}${x.n > 1 ? ` ×${x.n}` : ''}`} <small>(${x.have}/${x.n})</small></li>`).join('')}</ul>
      <div class="costs">${this.cost(r.cost)}<span class="cost"><img src="img/r-saat.png">${fmtTime(r.time)}</span></div>
      ${ok.ok ? '<button class="btn buyuk" data-act="cag">Kaleyi büyüt</button>' : `<small class="why">${ok.why}</small>`}
      <small>Büyüyünce: daha geniş alan, ${r.next.maxKule} kule, yeni binalar, daha güçlü kapı.</small></div>`;
    return ['Kale', h];
  }

  // ---------------- işlemler
  act(a, arg) {
    const e = this.eco, g = this.g, now = Date.now();
    this.sfx.unlock();
    if (a === 'kur') { this.close(); g.startPlace(arg); return; } else if (a === 'topla') { const b = e.byId(+arg); e.collectAny(b); }
    else if (a === 'isci') { const [id, d] = arg.split(':').map(Number); const b = e.byId(id); e.setWorkers(b, (b.w || 0) + d); this.sfx.play('pop'); }
    else if (a === 'hasat') e.harvest(e.byId(+arg), now);
    else if (a === 'ek') { const [id, k] = arg.split(':'); const b = e.byId(+id); if (!b.crop || e.cropReady(b, now) || confirm('Ekili ürün sökülsün mü?')) { if (b.crop && e.cropReady(b, now)) e.harvest(b, now); e.plant(b, k, now); this.sfx.play('drop'); } }
    else if (a === 'yap') { const [id, k] = arg.split(':'); const r = e.craft(e.byId(+id), k, now); if (r.ok) this.sfx.play('drop'); }
    else if (a === 'gonder') { const r = e.sendCart(now); if (r.ok) { g.ui.banner('Araba yola çıktı!', `${r.value} konserve getirecek`); this.close(); const p = e.done('pazar')[0]; const q = g.slotPos(p); g.focus(q.x + 4, q.z); } }
    else if (a === 'yukselt') { const r = e.upgrade(e.byId(+arg), now); if (r.ok) { this.sfx.play('build'); g.syncKingdom(); } }
    else if (a === 'bolgeac') { const r = e.openRegion(arg); if (r.ok) this.close(); }
    else if (a === 'gunlukal') { const t = e.claimDaily(+arg, now); if (t) { this.sfx.play('levelup'); for (const [k, v] of Object.entries(t.reward)) g.flyIcons(k, g.king.pos.clone().setY(1.5), v); } }
    else if (a === 'sandik') { const got = e.openChest(now); if (got) { this.sfx.play('levelup'); for (const [k, v] of Object.entries(got)) if (v) g.flyIcons(k, g.king.pos.clone().setY(1.5), v); g.ui.modal({ title: 'Haftalık sandık!', img: 'img/sandik-acik.png', text: 'Sandıktan çıkanlar: ' + Object.entries(got).filter(([, v]) => v).map(([k, v]) => `${v} ${RES[k].ad.toLowerCase()}`).join(', ') + '.', btn: 'Harika!' }); } }
    else if (a === 'cag') { const r = e.ageUp(now); if (r.ok) { this.close(); g.focus(1.2, -1.2); } }
    g.handleEvents(); g.hud(true); this._last = null; this.render();
    g.ui.save?.();
  }
}
