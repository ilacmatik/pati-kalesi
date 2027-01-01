// v190: Turist gemisinin haritadaki hâli (iskele, gemi, yürüyen turistler) ve sayfası. Kurallar: turist.js
import * as THREE from 'three';
import { yanKay } from './dizi.js?v=195';
import { RES, ITEMS } from './data.js?v=195';
import { ekModel } from './blender3d.js?v=195';
import { fmtTime } from './economy.js?v=195';
import { ORTA } from './grafik.js?v=195';
import { vidAcik, vidYol, vidHazirla } from './vidKart.js?v=195';
import { taYer } from './tatilSahne.js?v=195';
import { TR_GEL, TR_SON, TR_DONUS, TR_KALE } from './turist.js?v=195';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), hy = Math.hypot, kis = (v, a, b) => Math.max(a, Math.min(b, v)), say = (n) => Math.floor(n).toLocaleString('tr-TR'), sure = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, GM = 'img/y/tr-gemi.webp';
export const ISKELE = [19.4, 60.2]; const GX = 15.5, GZ = 71.2, KZ = 73.5, UST = .32;
// gemi rotası: d = rıhtıma uzaklık; açıkta doğuya kıvrılır
const yol = (d) => [GX + .012 * Math.max(0, d - 14) ** 2, GZ + d];
// yürüyüş yüksekliği: gemi merdiveni, iskele, kara
const yer = (x, z) => (x < 18.35 && z > 70 ? UST + (18.35 - x) * .95 : z > 59.5 && Math.abs(x - ISKELE[0]) < 1.4 ? UST * kis((z - 59.5) / .5, 0, 1) : x > 24 && z > 59 ? taYer(x, z) : 0);
export const TuristOyun = {
  // gemi limandayken (uyarı ya da savaş yoksa) barış vardır
  barisVar() { const s = this.eco?.trSn() ?? -1; return s >= 0 && s < TR_SON + 20 && this.raid?.state === 'calm' && !this.raid.warned; }, barisSure() { return sure(Math.max(0, TR_SON - this.eco.trSn())); },
  turistCizTick(dt) {
    const e = this.eco; if (!e || !dt) return; const savas = this.raid && (this.raid.state === 'raid' || this.raid.warned); if (savas && e.trs?.bas) e.trs.bas += dt * 1000; // savaşta gemi de turistler de bekler
    if ((this._trT = (this._trT || 0) - dt) <= 0) { this._trT = .5; if (!savas) e.turistTick(Date.now()); const b = document.getElementById('btn-turist'), on = e.turistAcik() && !!e.trs && (!!e.trs.bas || (e.trs.next - Date.now() < 6e5 && e.trEksik().length > 0)); if (b && b.classList.contains('hidden') === on) b.classList.toggle('hidden', !on); this.turistUyariTick(b); }
    if (!e.turistAcik()) return; const Q = (this._trs ??= { K: [] }); if (!Q.g) { if (Q.is || this.time < (Q.bek || 0)) return; Q.is = 1; this.turistKur(Q).catch((h) => { Q.is = 0; Q.bek = this.time + 60; window.pkHata?.(h, 'turist'); }); return; }
    const s = e.trSn(), var_ = s >= 0; if (Q.dur === undefined) { Q.dur = var_ ? (s < TR_GEL ? 'gel' : 'dur') : 'yok'; Q.t = var_ ? s : 0; if (var_ && s >= TR_GEL) this.turistInsin(Q, true); }
    if (var_ && (Q.dur === 'yok' || Q.dur === 'git')) { Q.dur = 'gel'; } if (!var_ && Q.dur !== 'yok' && Q.dur !== 'git') { Q.dur = 'git'; Q.gt = 0; for (const k of Q.K) k.don = k.don || 1; this.sfx.play('duduk'); }
    let d = 0; if (Q.dur === 'gel') { const u = kis(s / TR_GEL, 0, 1); d = 62 * (1 - u) ** 2.1; if (u >= 1) { Q.dur = 'dur'; this.sfx.play('duduk'); this.turistInsin(Q, false); } } else if (Q.dur === 'git') { Q.gt += dt; if (Q.gt > 3) { d = .16 * (Q.gt - 3) ** 2; for (const k of Q.K) k.m.visible = false; } if (d > 66) { Q.dur = 'yok'; this.turistSil(Q); } }
    const G = Q.gemi; G.visible = Q.dur !== 'yok'; Q.mer.visible = Q.dur === 'dur' || (Q.dur === 'git' && Q.gt < 2.5);
    if (G.visible) { const [x, z] = yol(d), [x2, z2] = yol(d + 1), t = this.time; G.position.set(x, Math.sin(t * .7) * .05, z); G.rotation.set(Math.sin(t * .5) * .004, Math.atan2(x - x2, z - z2), Math.sin(t * .62) * .008);
      if (!this.hafif && this.nearCam(G.position, 40) && (Q.dm = (Q.dm || 0) - dt) <= 0) { Q.dm = .28; const a = G.rotation.y, yn = (u, y) => V(x + Math.sin(a) * u, y, z + Math.cos(a) * u); this.parts.emit(yn(-5.2 + (Math.random() < .5 ? 1.05 : 0), 6.3), { count: 1, color: 0xf2f4f7, speed: .25, life: 2.4, size: .5, grow: 2.2, gravity: -.7, drag: 1.1, up: .6, jitter: .12 }); if (d > .4) for (const y of [-1, 1]) this.parts.emit(V(x + Math.sin(a) * 6 + Math.cos(a) * y * 1.7, .12, z + Math.cos(a) * 6 - Math.sin(a) * y * 1.7), { count: 2, color: 0xffffff, speed: .7, life: 1.3, size: .42, grow: 1.6, gravity: 0, up: .15, jitter: .3 }); } }
    this.turistYuru(Q, dt, s, savas);
  },
  async turistKur(Q) {
    const g = new THREE.Group(), al = (a) => ekModel('turist', a), kap = (m) => { const o = new THREE.Group(); o.add(m); return o; }, is = kap(await al('turiskele')); is.position.set(ISKELE[0], 0, ISKELE[1]); Q.mer = kap(await al('gmerdiven')); Q.mer.position.set(18.38, 0, KZ); Q.mer.visible = false; Q.gemi = kap(await al('cruise')); Q.gemi.visible = false; Q.M = []; for (let i = 0; i < 5; i++) Q.M.push(await al('k_tr' + i)); Q.ps = await al('tr_poset');
    vidHazirla(['tr-gemi', 'tr-carsi']); g.add(is, Q.mer, Q.gemi); this.scene.add(g); Q.g = g; this.world.acikla?.(ISKELE[0], ISKELE[1] - .5, 1.6); this._cvK = null; // yolu iskeleye uzat
  },
  turistSil(Q) { for (const k of Q.K) this.scene.remove(k.m); Q.K = []; },
  // gemiden inenler; oyun ziyaretin ortasında açıldıysa doğrudan çarşıda belirirler
  turistInsin(Q, hazir) {
    this.turistSil(Q); const n = Math.min(this.hafif ? 4 : ORTA ? 8 : 12, this.eco.trs.n || 8); for (let i = 0; i < n; i++) { const m = new THREE.Group(), kc = i % 6 === 5, o = Q.M[(i * 2 + (i > 4 ? 1 : 0)) % 5].clone(); m.add(o); const p = Q.ps.clone(); p.position.set(-.36, .12, .14); p.visible = false; m.add(p); const boy = kc ? .62 : .86 + (i % 3) * .03; m.scale.setScalar(boy); m.visible = false; this.scene.add(m); Q.K.push({ m, p, boy, f: rnd(0, 6), bek: hazir ? .2 + i * .3 : 1 + i * 1.7, s: (i % 2 ? .36 : -.36), hiz: rnd(1.45, 1.75), hal: hazir ? 'dukkan' : 'in', x: 17, z: KZ, yaw: Math.PI / 2, al: 0 }); }
    if (hazir) { const B = this.turistDukkan(); for (const k of Q.K) { const b = B[Math.floor(Math.random() * B.length)]; if (!b) continue; const [x, z] = this.kapiYer(b); k.b = b; k.x = x + rnd(-.8, .8); k.z = z + rnd(.3, .9); k.m.visible = true; k.bek = rnd(1, 5); } }
  },
  turistDukkan() { const e = this.eco, B = e.w.bld.filter((b) => b.lv > 0 && ['pazar', 'firin', 'kasap', 'terzi', 'kuyumcu', 'banka', 'cini', 'suthane', 'hamam'].includes(b.t)), p = B.find((b) => b.t === 'pazar'); if (!p) return []; const q = this.slotPos(p); return [p, p, ...B.filter((b) => b !== p && hy(this.slotPos(b).x - q.x, this.slotPos(b).z - q.z) < 26)]; },
  // iskele ile bir dükkân arası: yol ağından; ağ bağlı değilse düz gider
  turistYol(b, geri) {
    if (b.ta) { const Y = [V(17.1, 0, KZ), V(18.6, 0, KZ), V(ISKELE[0], 0, KZ - .8), V(ISKELE[0], 0, 60), V(ISKELE[0], 0, 59.2), ...this.tatilYol(b.ta), V()]; Y[Y.length - 1].copy(Y[Y.length - 2]); return geri ? Y.reverse() : Y; }
    const [kx, kz] = this.kapiYer(b), A = V(ISKELE[0], 0, 59.2), p = this.slotPos(b), L = this.yolTarif?.(A, p, 0, 1.7) || [V((ISKELE[0] + kx) / 2 + 1, 0, (59 + kz) / 2)], Y = [V(17.1, 0, KZ), V(18.6, 0, KZ), V(ISKELE[0], 0, KZ - .8), V(ISKELE[0], 0, 60), ...L, V(kx, 0, kz + .5)]; return geri ? Y.reverse() : Y;
  },
  // sıradaki durak: çarşıdaki dükkânlar ya da tatil adası; ada ile çarşı arası iskele başından geçer
  turistDurak(B) { const n = Math.random() < .4 && this.tatilNokta?.(); return n ? { ta: n } : B[Math.floor(Math.random() * B.length)]; },
  turistGecis(a, b) { const A = this.turistYol(a, true), C = this.turistYol(b); return [...A.slice(0, -4), ...C.slice(4)]; },
  turistYuru(Q, dt, s, savas) {
    const K = Q.K; if (!K.length) return; const don = s >= TR_SON - TR_DONUS || Q.dur === 'git', gec = s > TR_SON - 26; let hesap = 0; for (const k of K) {
      const m = k.m; if (savas) { m.visible = false; continue; } if (k.hal === 'bitti') continue; if (k.hal !== 'in') m.visible = this.nearCam(m.position, 34) || !this.hafif;
      if (k.hal !== 'yuru') { // bekliyor: vitrine bakar, ara sıra fotoğraf çeker
        k.bek -= dt; const t = this.time * 2.2 + k.f; m.position.set(k.x, yer(k.x, k.z), k.z); m.rotation.set(0, k.yaw + Math.sin(t * .4) * .35, 0); m.scale.set(k.boy, k.boy * (1 + Math.sin(t) * .014), k.boy); if (k.hal === 'dukkan' && Math.random() < dt * .10 && m.visible) this.parts.emit(V(k.x + Math.sin(k.yaw) * .4, .75 + m.position.y, k.z + Math.cos(k.yaw) * .4), { count: 1, color: 0xffffff, speed: 0, life: .22, size: 1.1, gravity: 0, up: 0 });
        if (don && k.hal === 'dukkan' && !k.don) { k.don = 1; k.bek = Math.min(k.bek, rnd(0, 9)); } if (k.bek > 0 || hesap) continue; hesap = 1; const B = this.turistDukkan(); if (!B.length) { k.bek = 2; continue; }
        if (k.hal === 'in') { const b = this.turistDurak(B); k.L = this.turistYol(b); k.b = b; m.visible = true; k.gir = 0; } else if (don) { k.L = this.turistYol(k.b && (k.b.ta || this.eco.w.bld.includes(k.b)) ? k.b : B[0], true); k.L[0] = V(k.x, 0, k.z); k.ev = 1; } else { const b = this.turistDurak(B); if (b === k.b || !k.b || (k.b.ta && k.b.ta === b.ta) || (s > TR_SON - TR_DONUS - 70 && !k.b.ta !== !b.ta)) { k.bek = rnd(3, 7); continue; } if (k.b.ta || b.ta) k.L = [V(k.x, 0, k.z), ...this.turistGecis(k.b, b)]; else { const L = this.gezRota?.(k.b, b); if (!L || L.bedel > 45) { k.bek = rnd(2, 5); continue; } k.L = [V(k.x, 0, k.z), ...L]; } k.b = b; }
        k.i = 0; k.hal = 'yuru'; continue;
      }
      const son = k.L.length - 1, h = k.L[Math.min(k.i + 1, son)], o = k.L[k.i], a = Math.atan2(h.x - o.x, h.z - o.z), ucta = Math.min(1, Math.min(k.i, son - 1 - k.i) / 2.5), yn = k.s * Math.max(0, ucta), hx = h.x + Math.cos(a) * yn, hz = h.z - Math.sin(a) * yn, dx = hx - k.x, dz = hz - k.z, d = hy(dx, dz), v = k.hiz * (k.ev && gec ? 2 : 1) * dt; k.gir = Math.min(1, (k.gir ?? 1) + dt * 2.5);
      if (d <= Math.max(.2, v)) { if (++k.i >= son) { k.hal = k.ev ? 'bitti' : 'dukkan'; if (k.ev) { m.visible = false; continue; } k.x += rnd(-.7, .7); k.z += rnd(-.1, .5); k.bek = rnd(5, 11); k.yaw = Math.PI + rnd(-.5, .5); } continue; }
      k.x += dx / d * v; k.z += dz / d * v; const f = Math.atan2(dx, dz) - k.yaw; k.yaw += Math.atan2(Math.sin(f), Math.cos(f)) * Math.min(1, dt * 7); const t = this.time * 9 + k.f; m.position.set(k.x, yer(k.x, k.z) + Math.abs(Math.sin(t)) * .06, k.z); m.rotation.set(0, k.yaw, Math.sin(t) * .06); m.scale.setScalar(k.boy * Math.max(.01, k.gir));
    }
  },
  // v193: eksik ürün haberi: düğmede sayı, ekranda tek dokunuşla çözülen küçük kart
  turistUyariTick(b) {
    const e = this.eco, T = e.trs, s = e.trSn(), E = e.turistAcik() && T && s < TR_SON - TR_DONUS ? e.trEksik() : []; if (b) { let i = b.querySelector('i'); if (!i) { i = document.createElement('i'); b.appendChild(i); } const y = E.length ? String(E.length) : ''; if (i.textContent !== y) { i.textContent = y; i.classList.toggle('hidden', !y); b.classList.toggle('dikkat', !!y); b.setAttribute('aria-label', y ? `Turist gemisi: ${y} ürün rafta eksik` : 'Turist gemisi limanda'); } }
    const K = this._trKart; if (K && (!K.isConnected || !E.length || (K._son -= .5) <= 0 || this.alan)) { K.remove(); this._trKart = null; } else if (K) this.turistKartCiz(K, E);
    const U = this._trUy; if (!U) return; if (!E.length || this.time - U.t > 150) { this._trUy = null; return; } if (this._trKart || this.alan || this.paused || this.raid?.state === 'raid' || document.body.classList.contains('panel-acik') || window.pkDers?.() || !document.querySelector('#modal')?.classList.contains('hidden') || document.querySelector('.bkart,.ekk,.ss,.akv,.mo')) return;
    this._trUy = null; const o = this._trKart = document.createElement('div'); o.className = 'tru'; o.setAttribute('role', 'status'); o._z = U.z; o._son = 16; this.turistKartCiz(o, E); document.body.appendChild(o); this.sfx.play('pop');
    o.onclick = (ev) => { const q = ev.target.closest('[data-u]')?.dataset.u; if (q === 'x') { o.remove(); return; } if (q === 'raf' && this.eco.trRafla()) { const k = this.eco.trEksik().length; this.sfx.play('collect'); this.ui.save?.(); this.hud(true); if (!k) { o.remove(); this.ui.toast('Raflar hazır', 'Turistler aradıklarını bulacak', GM); return; } this.turistKartCiz(o, this.eco.trEksik()); return; } o.remove(); this.ui.panel?.('turist'); };
  },
  turistKartCiz(o, E) {
    const im = E.map((q) => q.join()).join('|'); if (o._im === im) return; o._im = im; const dep = E.some((q) => q[1] === 'depo'), ad = E.map(([k]) => RES[k].ad).join(', '), T = this.eco.trs;
    o.innerHTML = `<button class="tru-x" data-u="x" aria-label="Kapat"><img src="img/mo/i-carpi.webp" alt=""></button><b>${o._z === 'on' && !T.bas ? 'Turist gemisi 10 dakikaya geliyor' : o._z === 'bit' ? 'Turistlerin aradığı ürün bitti' : 'Turistler aradığını bulamıyor'}</b><div class="tru-ur">${E.map(([k]) => `<span><img src="${RES[k].img}" alt="">${RES[k].ad}</span>`).join('')}</div><small>${E.length > 1 ? 'Bu ürünler' : 'Bu ürün'} çarşı rafında yok. Rafta olursa iki kat fiyata alırlar.</small><button class="btn buyuk" data-u="${dep ? 'raf' : 'sayfa'}" aria-label="${ad}">${dep ? 'Hemen rafa koy' : 'Eksikleri tamamla'}</button>`;
  },
  trsHaber(e) {
    if (e.type === 'trsEksik') { this._trUy = { z: e.z, t: this.time }; return; }
    if (e.type === 'trsGeldi') { // ilk gemide tanıtım penceresi, sonrakilerde küçük video kartı
      const T = this.eco.trs; if (!T.tan) { T.tan = 1; this.ui.modal?.({ title: 'İlk turist gemisi geliyor!', vid: 'tr-gemi', text: `${e.n} turist iskeleden çarşına yürüyüp alışveriş yapacak. Aradıkları üç ürün raftaysa iki kat fiyata alırlar. Gemi limandayken kimse savaşmaz, saldırı sayacı durur.`, btn: 'Aradıklarına bak', btn2: 'Gemiyi izle', onBtn: () => this.ui.panel?.('turist'), onBtn2: () => this.turistGit() }); } else if (this.time > 3) this.ui.vidKart?.('tr-gemi', 'Turist gemisi geliyor!', (() => { const n = this.eco.trEksik().length; return n ? `${e.n} turist geliyor, aradıkları ${n} ürün rafta yok` : `${e.n} turist çarşında alışveriş yapacak`; })()); }
    else if (e.type === 'trsAl') { const K = (this._trs?.K || []).filter((k) => k.hal === 'dukkan' && k.m.visible), k = K[Math.floor(Math.random() * K.length)], b = this.eco.done('pazar')[0]; if (k) { k.p.visible = true; if (!k.bek || k.bek < 1.2) k.bek = 1.2; } if (this.alan || !b) return; const p = k ? k.m.position.clone() : V(this.slotPos(b).x, 0, this.slotPos(b).z); p.y += 1.7; this.floaters.spawn(`+${say(e.para)}`, p, 'gain', { life: 1.4, rise: 44 }); if (this.nearCam(p, 16)) this.sfx.play('coin'); }
    else { if (e.y > 1 && this.ui.modal) this.ui.modal({ title: e.y > 2 ? 'Turistler çok memnun!' : 'Turistler memnun ayrıldı', img: 'img/y/tr-mutlu.webp', html: `<div class="tr-oz"><b><img src="img/konserve.png" alt="">${say(e.p)}</b>${e.bah ? `<small>${say(e.bah)} bahşiş dahil</small>` : ''}${e.kal ? `<small>${e.kal} turist Hilal Otel’de kaldı</small>` : ''}<span>${Object.entries(e.G).map(([k, v]) => `<i><img src="${ITEMS[k].img}" alt="">${ITEMS[k].ad}${v > 1 ? ` ×${v}` : ''}</i>`).join('')}</span></div><p>${e.y > 2 ? 'Memnun turistler anlatır, sonraki gemiler daha kalabalık gelir.' : 'Aradıkları üç ürün de rafta olsaydı bahşiş bırakırlardı.'}</p>`, btn: 'Güzel!' }); else this.ui.toast(`Turistler ${say(e.p)} konserve bıraktı`, `${['', 'Az şey buldular', 'Memnun ayrıldılar', 'Çok memnun ayrıldılar'][e.y]}${e.G ? `, hediye bıraktılar` : ''}`, GM, () => this.ui.panel?.('turist')); this.eco.gunlukYaz?.('🚢', `${e.n} turist geldi, ${say(e.p)} konserve bıraktı`); this.sfx.play('win'); this.ui.save?.(); }
    this.hud?.(true);
  },
  turistGit() { this.setZoom?.(1.7); this.focus(17, 62); },
  turistIc(p) { if (!this._trs?.g) return false; return (Math.abs(p.x - ISKELE[0]) < 1.5 && p.z > 59.6 && p.z < 75.6) || (this._trs.dur !== 'yok' && Math.abs(p.x - GX) < 2.9 && p.z > 62 && p.z < 80); },
  turistBalon() {
    const Q = this._trs; let el = this._trEl; const s = this.raid?.state === 'raid' || Q?.dur !== 'dur' ? '' : `Turistler çarşıda ${sure(Math.max(0, TR_SON - this.eco.trSn()))}`, ek = s && this.eco.trSn() < TR_SON - TR_DONUS ? this.eco.trEksik() : []; if (!s) { if (el) el.style.display = 'none'; return; }
    if (!el) { el = this._trEl = document.createElement('div'); this.layer.appendChild(el); el.className = 'bb hazir akv-bb'; el.onpointerdown = (ev) => { ev.stopPropagation(); this.sfx.unlock(); this.ui.panel?.('turist'); }; } const im = s + ek.join(); if (el._h !== im) { el._h = im; el._en = 0; el.innerHTML = ek.length ? `<b class="tr-eb">Rafta yok ${ek.map(([k]) => `<img src="${RES[k].img}" alt="${RES[k].ad}">`).join('')}</b>` : `<b><img src="${GM}" alt=""> ${s}</b>`; }
    const p = this.project(V(GX, 7.2, GZ - 3)), g = p.vis && p.x > -40 && p.x < this.W + 40 && p.y > -40 && p.y < this.H + 40; el.style.display = g ? '' : 'none'; if (g) el.style.transform = `translate3d(${p.x + yanKay(p.x, p.y, el._en ||= el.offsetWidth, this.W)}px,${p.y}px,0)`;
  },
};
export const TuristSayfa = {
  vTurist() {
    const e = this.eco; if (!e.turistAcik()) return ['Turist gemisi', `<div class="tr-kapak"></div><div class="sec"><p class="desc">${e.w.castle < TR_KALE ? `Kalen ${TR_KALE}. seviyeye gelince gemi uğramaya başlar.` : 'Turistlerin gelmesi için önce Pazar kur.'}</p></div>`]; if (!e.trs) e.turistTick(); const T = e.trs, now = Date.now(), s = e.trSn(now), var_ = s >= 0, D = T.k.map((k) => [k, e.trDurum(k)]), eks = D.filter(([, d]) => d === 'depo').length, y = T.a ? e.trYildiz() : 0, yl = (n) => `<span class="tr-yl">${[1, 2, 3].map((i) => `<img class="${i <= n ? '' : 'bos'}" src="img/sim/yildiz.webp" alt="">`).join('')}</span>`;
    const cr = var_ && s >= TR_GEL; if (cr) requestAnimationFrame(() => this.turistVid());
    return ['Turist gemisi', `<div class="tr-kapak ${cr ? 'carsi' : ''}"><div><b>${!var_ ? 'Gemi yolda' : s < TR_GEL ? 'Gemi yanaşıyor' : s > TR_SON - TR_DONUS ? 'Turistler gemiye dönüyor' : 'Turistler çarşıda'}</b><small>${!var_ ? `${fmtTime(Math.max(0, (T.next - now) / 1000))} sonra ${e.trKisi()} turistle gelecek` : `${T.n} turist, ${sure(Math.max(0, TR_SON - s))} sonra kalkıyor`}</small></div></div>
      ${var_ ? `<div class="sec tr-kaz"><div><small>Bu gemiden kazanç</small><b><img src="img/konserve.png" alt=""> ${say(T.p)}</b></div><div><small>Memnuniyet</small>${yl(y)}</div></div>` : ''}
      <div class="sec oc-kart"><b>${var_ ? 'Aradıkları ürünler' : 'Gelince arayacakları ürünler'}</b>${D.map(([k, d]) => `<div class="oc-er"><img src="${RES[k].img}" alt=""><div><b>${RES[k].ad}</b><small class="${d === 'yok' ? 'az' : ''}">${d === 'raf' ? 'Çarşı rafında hazır' : d === 'depo' ? `Depoda ${say(e.res[k])} var, rafa koy` : 'Elinde yok'}</small></div>${d === 'raf' ? '<img class="tr-ok" src="img/sim/tamam.webp" alt="Hazır">' : d === 'yok' && e.ekAlinir(k) ? `<button class="btn kucuk2" data-act="eksik" data-arg="${k}:30">Pazardan al</button>` : ''}</div>`).join('')}
      <button class="btn buyuk" data-act="tr-raf" ${eks ? '' : 'disabled'}>${eks ? 'Hepsini rafa koy' : D.every(([, d]) => d === 'raf') ? 'Raflar hazır' : 'Eksik ürünü al ya da üret'}</button><small>Aradıkları ürünü iki kat fiyata alırlar. Üç yıldızda %20 bahşiş, 1 saat hızlandırma ve anahtar bırakırlar. Gemi limandayken saldırı sayacı durur.</small></div>
      <button class="btn ikincil buyuk" data-act="tr-git">${var_ ? 'Gemiyi göster' : 'İskeleyi göster'}</button>${T.son ? `<small class="tr-son">Önceki gemi: ${T.son.n} turist, ${say(T.son.p)} konserve, ${T.son.y} yıldız. Yıldız topladıkça gemi kalabalıklaşır (en çok 16).</small>` : ''}`];
  },
  // çarşı videosu: sayfa yenilense de aynı video sürer
  turistVid() { const k = this.body?.querySelector('.tr-kapak.carsi'); if (!k || !vidAcik()) return; let v = this._trV; if (!v) { v = this._trV = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.onplaying = () => v.classList.add('var'); v.src = vidYol('tr-carsi'); } if (v.parentNode !== k) k.prepend(v); v.play().catch(() => {}); },
  turistEylem(a) { const g = this.g; if (a === 'tr-git') { this.close(); g.turistGit(); return; } const n = this.eco.trRafla(); if (n) { this.sfx.play('collect'); g.ui.toast('Raflar hazır', `${n} ürün çarşıya kondu`, GM); g.ui.save?.(); g.hud(true); } },
};
