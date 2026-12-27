// Pati Kalesi — v143 savaş düzeni (Game'e karışır): komutan (kahraman) ve arkasındaki birlik, dokunarak hedef seçme,
// kaçan hırsızı kovalama, düşmanların farklı yerlerden gelmesi, uçanların kale çevresinde tur atması.
import { sim } from './simge.js?v=178';
import * as THREE from 'three';
import { isaret } from './blender3d.js?v=178';
import * as M from './models.js?v=178';
import { HEROES, UNITS, ENEMY } from './data.js?v=178';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (a, b) => a + Math.random() * (b - a);
const uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// kahramanların savaş alanındaki kürk ve pelerin renkleri
export const GORUNUM = {
  karabas: { fur: 0x2c2a2e, furD: 0x1c1a1e, belly: 0xffffff, cape: 0x3b5fae }, tarcin: { fur: 0xb5682f, furD: 0x7a4220, stripes: true, cape: 0x2f7a3a },
  demirpati: { fur: 0x8a8d96, furD: 0x5a5d66, stripes: true, cape: 0x8a4a22 }, minnos: { fur: 0xfaf3e8, furD: 0xe0d2be, belly: 0xffffff, cape: 0xe86a9a },
  golge: { fur: 0x34323c, furD: 0x1e1c26, eye: 0xe8c542, cape: 0x3a2a5a }, pirlanta: { fur: 0xd8d4ea, furD: 0xa8a2c8, belly: 0xffffff, cape: 0x7a3ab8 },
  cark: { fur: 0xc99a5e, furD: 0x8a6232, stripes: true, cape: 0xb8862a }, tekboynuz: { fur: 0x9a6a3c, furD: 0x5a3a1e, cape: 0x1e5a7a }, pasa: { fur: 0xe8a04a, furD: 0xb5702a, stripes: true, cape: 0xa81e2a },
  ayaz: { fur: 0xeef3f8, furD: 0xaebccb, belly: 0xffffff, eye: 0x4a9ae0, stripes: true, cape: 0x2a6ab0 }, sema: { fur: 0x3a3560, furD: 0x231f40, belly: 0xc9c2ee, eye: 0xffd86a, cape: 0xc79a2a },
};

export const Komutan = {
  // savaşa çıkacak kahraman: oyuncunun seçtiği ya da takımdaki ilk savaşçı
  komutanId() { const e = this.eco, T = e.team, s = e.w.komutan; return s && T.sav.includes(s) ? s : T.sav[0] || null; },
  komutanGucu(id) { const e = this.eco, L = e.heroLv(id), c = Math.max(1, e.w.castle), m = e.efsMul(id) * (1 + .05 * Math.max(0, e.star(id) - 1) + .005 * e.gearSum(id)); return { hp: Math.round((260 + L * 45) * (1 + c * .22) * m), dmg: Math.round((16 + L * 3) * (1 + c * .16) * m) }; },
  // ordu kapılara çıkarken komutan da en kalabalık kapının önüne çıkar
  komutanCikar(per) {
    const id = this.komutanId(); this.kmt = null; this.emirH = null; if (!id) return;
    const side = Object.entries(per).sort((a, b) => b[1] - a[1])[0]?.[0]; if (!side) return;
    const g = this.gate(side), st = this.komutanGucu(id), okcu = HEROES[id].units?.length && HEROES[id].units.every((u) => UNITS[u].range > 2) && !HEROES[id].units.includes('topcu');
    const rig = M.buildKing({ ...(GORUNUM[id] || {}), fur: GORUNUM[id]?.fur ?? 0xb5682f, crown: false, cape: GORUNUM[id]?.cape ?? 0xb81e2a }); rig.root.scale.setScalar(1.28);
    const tuy = M.mesh(M.ortak('komutan-tuy', () => M.merge([M.P(new THREE.SphereGeometry(.32, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0xf2c14e, [0, 1.17, 0], [0, 0, 0], [1.1, .8, 1.1]), M.P(M.K(.07, .5, 6), 0xd8262e, [0, 1.62, -.08], [-.35, 0, 0]), M.P(M.S(.06, 8, 6), 0xffffff, [0, 1.42, 0])])), rig.mat); isaret(tuy, 'as_komutan'); rig.body.add(tuy);
    const halka = new THREE.Mesh(new THREE.RingGeometry(.62, .78, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x4ad0ff, transparent: true, opacity: .85, depthWrite: false })); halka.position.y = .05; rig.root.add(halka);
    const post = V(g.cx + g.nx * 8, 0, g.cz + g.nz * 8);
    rig.root.position.set(1.2, 0, -1.2); this.scene.add(rig.root);
    const U = { ad: HEROES[id].ad, range: okcu ? 6.5 : 1.5, speed: 3.1, cd: okcu ? .8 : .7, vs: {}, digger: true, tank: true };
    this.kmt = Object.assign(rig, { k: 'komutan', kmt: true, id, U, st, rep: 1, hp: st.hp, maxHp: st.hp, pos: rig.root.position, post, gate: g, route: [V(g.cx - g.nx * 1.5, 0, g.cz - g.nz * 1.5), V(g.cx, 0, g.cz), post], ri: 0, cd: 0, yaw: 0, atk: 0, dead: false, hpEl: null, bekle: 0 });
    this.soldiers.push(this.kmt);
    this.komutanAnlat(id);
  },
  komutanAnlat(id) {
    const w = this.eco.w; if ((w.kmtAnlat || 0) >= 1) return;
    setTimeout(() => { if (this.raid?.state !== 'raid' || !this.kmt || document.querySelector('#modal:not(.hidden)')) return; w.kmtAnlat = 1;
      this.ui.modal({ title: '⚔ Komutan sensin!', img: HEROES[id].img, pause: true, html: `<div class="kmt-ders"><p><b>1</b><span>Sahaya çıkan komutanın <b>${HEROES[id].ad}</b>: altında mavi halka var.</span></p><p><b>2</b><span>Bir <b>düşmana dokun</b>: komutan askerleri arkasına alıp ona yürür.</span></p><p><b>3</b><span>O bitince kendiliğinden yakındaki düşmana geçer. Boş yere dokunursan oraya yürür.</span></p><p><b>4</b><span>Kralı yürütmek için ona dokun, sonra gideceği yere. Birkaç asker hep kapıda kalır.</span></p></div>`, btn: 'Anladım, savaşa!' });
    }, 2600);
  },
  // ---------- emirler ----------
  dusmanSec(x, y) { // parmağa en yakın düşman (ekran uzaklığı)
    let best = null, bd = 48; for (const m of this.mice) { if (m.dead) continue; const s = this.project(V(m.pos.x, m.pos.y + .6 * m.s0, m.pos.z)), d = Math.hypot(s.x - x, s.y - y) - (m.s0 > 1.4 ? 22 : 0); if (d < bd) { bd = d; best = m; } }
    return best;
  },
  komutEmri(m, p) {
    if (!this.kmt || this.kmt.dead || this.kmt.back) { if (m) this.ui.toast('Komutan sahada değil', 'Askerler kapıları savunuyor', 'img/i-ordu.png'); return false; }
    if (m && m.st.fly && this.kmt.U.range < 2 && !this.soldiers.some((s) => !s.dead && !s.back && UNITS[s.k]?.range > 2)) { this.ui.toast('Uçana yetişemezler', 'Okçu ya da Avcı gerekli', ENEMY[m.kind].img); return false; }
    this.emirH = m ? { m, t: this.time } : { p: p.clone(), t: this.time }; const q = m ? m.pos : p;
    this.rings.spawn(V(q.x, .06, q.z), m ? 0xff4a2a : 0x4ad0ff, m ? 1.6 : 1.2, .45); this.sfx.play('pop'); if (m) m.flash = .2;
    for (const s of this.soldiers) s.wpT = 0; this.kmtCiz(true); return true;
  },
  komutDon() { this.emirH = null; for (const s of this.soldiers || []) s.wpT = 0; this.kmtCiz(true); this.sfx.play('pop'); },
  // savaş sırasında ekrana dokunma: true dönerse bina sayfası açılmaz
  savasDokun(x, y, p, joy) {
    if (this.raid?.state !== 'raid' || this.over || this.placing) return false;
    const m = this.dusmanSec(x, y); if (m) { this.komutEmri(m); return true; }
    if (joy) return true; if (this.kralSec) return false; // kral seçiliyken boş yer krala gider
    if (this.kmt && !this.kmt.dead && !this.kmt.back && !this.insideWalls(p)) {
      for (const r of this.bm.values()) if (r.pos && uz(p, r.pos) < 2) return false;
      this.komutEmri(null, p); return true;
    }
    return false;
  },
  // ---------- her kare: hedefler, kovalayanlar, birlik ----------
  savasPlani(dt) {
    const L = this.soldiers, K = this.kmt && !this.kmt.dead && !this.kmt.back ? this.kmt : null, E = this.emirH;
    // 1) kaçan ya da içeri giren hırsız: en yakın iki boş asker peşine düşer
    this._avT = (this._avT || 0) - dt;
    for (const s of L) if (s.av && (s.av.dead || s.back || s.dead)) s.av = null;
    if (this._avT <= 0) { this._avT = .4;
      const T = this.mice.filter((m) => !m.dead && m.thief && !m.boss && !(m.hidden)).sort((a, b) => !!b.loot - !!a.loot);
      for (const m of T) { const n = L.filter((s) => s.av === m).length, gerek = m.loot ? 3 : 2; if (n >= gerek) continue;
        const uygun = L.filter((s) => !s.dead && !s.back && !s.toRevir && !s.kmt && !s.av && s.ri >= s.route.length && s.k !== 'topcu' && !(m.st.fly && UNITS[s.k].range < 2)).sort((a, b) => uz(a.pos, m.pos) - uz(b.pos, m.pos));
        for (const s of uygun.slice(0, gerek - n)) if (uz(s.pos, m.pos) < 24) { s.av = m; s.wpT = 0; } }
    }
    // 2) komutanın hedefi bittiyse yakındaki bir sonrakine geç
    if (E && K) {
      if (E.m && (E.m.dead || (E.m.hidden && !K.U.digger))) {
        const sonra = this.mice.filter((m) => !m.dead && !m.hidden && (!m.st.fly || K.U.range > 2) && uz(m.pos, K.pos) < 14).sort((a, b) => uz(a.pos, K.pos) - uz(b.pos, K.pos))[0];
        if (sonra) { E.m = sonra; E.t = this.time; } else { E.m = null; E.p = K.pos.clone(); E.bitti = this.time; }
      }
      if (!E.m && this.time - (E.bitti ?? Infinity) > 5) this.emirH = null;                    // 5 sn boş kalınca kapıya döner
      if (E.p && !E.m) { const ya = this.mice.filter((m) => !m.dead && !m.hidden && !m.st.fly && uz(m.pos, K.pos) < 6).sort((a, b) => uz(a.pos, K.pos) - uz(b.pos, K.pos))[0]; if (ya && uz(K.pos, E.p) < 1.5) { E.m = ya; E.bitti = undefined; } }
    } else if (E && !K) this.emirH = null;
    // 3) birlik: her dört askerden biri kapıda nöbette kalır
    if (this.emirH && K) { let i = 0; const bir = L.filter((s) => !s.kmt && !s.dead && !s.back && !s.av && s.bekle <= 0 && s.ri >= s.route.length).sort((a, b) => (a._sira ??= Math.random()) - (b._sira ??= Math.random()));
      bir.forEach((s, j) => { s.birlik = j % 4 !== 3 ? i++ : null; }); for (const s of L) if (s.av || s.back) s.birlik = null; }
    else for (const s of L) s.birlik = null;
  },
  // birlikteki askerin durması gereken yer: komutanın arkasında beşli sıra
  birlikYeri(s) { const K = this.kmt, n = s.birlik, sat = Math.floor(n / 5), sut = (n % 5) - 2, uzak = (UNITS[s.k].range > 2 ? 1.6 : 0) + 1.3 + sat * .9, sy = Math.sin(K.yaw), cy = Math.cos(K.yaw); return V(K.pos.x - sy * uzak + cy * sut * .8, 0, K.pos.z - cy * uzak - sy * sut * .8); },
  // duvarın içinden geçmeden hedefe: gerekirse sur köşesinden ya da kapıdan
  yoldan(s, goal) {
    const F0 = this.world.F, F = { x0: F0.x0 - .2, x1: F0.x1 + .2, z0: F0.z0 - .2, z1: F0.z1 + .2 };
    if (!this.segHitsBox(s.pos, goal, F)) { s.wp = null; return goal; }
    if (!s.wp || s.wpT <= this.time || !s.wp.length) { s.wp = this.routeTo(s.pos, goal, s.gate); s.wpT = this.time + 3; }
    while (s.wp.length > 1 && uz(s.wp[0], s.pos) < .5) s.wp.shift();
    return s.wp[0] || goal;
  },
  // kaçan içerideyse askerler onu kaçacağı duvarın dışında karşılar
  kesmeNoktasi(m) {
    if (m.kaleci) return m.pos;
    if (!this.insideWalls(m.pos)) return V(m.pos.x + (m.thief === 'out' ? Math.sin(m.yaw) * .8 : 0), 0, m.pos.z + (m.thief === 'out' ? Math.cos(m.yaw) * .8 : 0));
    if (!m.raider && !m.kaleci && this.breach) return V(this.breach.cx + this.breach.nx * 2.4, 0, this.breach.cz + this.breach.nz * 2.4);
    const F = this.world.F, cx = (F.x0 + F.x1) / 2, cz = (F.z0 + F.z1) / 2, H = m.home || V(cx, 0, F.z0 - 8), dx = H.x - cx, dz = H.z - cz, k = 1 / Math.max(Math.abs(dx) / ((F.x1 - F.x0) / 2 + 2), Math.abs(dz) / ((F.z1 - F.z0) / 2 + 2), .01);
    return V(cx + dx * k, 0, cz + dz * k);
  },
  // ---------- düşmanın geldiği yer ----------
  cikisYeri(m, p0) { // yol başından yana dağılmış, kilitli bölge ve gölden uzak
    const P = this.paths[m.side], a = P[0], b = P[Math.min(3, P.length - 1)], d = Math.hypot(b.x - a.x, b.z - a.z) || 1, tx = -(b.z - a.z) / d, tz = (b.x - a.x) / d;
    m.serit = m.boss || m.st.siege ? 0 : rnd(-6, 6); m.sx = tx * m.serit; m.sz = tz * m.serit;
    const geri = rnd(0, 3.5); return V(p0.x + m.sx + (a.x - b.x) / d * geri + rnd(-.6, .6), 0, p0.z + m.sz + (a.z - b.z) / d * geri + rnd(-.6, .6));
  },
  // uçanlar: her biri başka bir uçtan gelir, depoya dalmadan önce surların üstünde tur atar (okçular ve kuleler vursun)
  ucusYolu(m, dp) {
    const F = this.world.F, cx = (F.x0 + F.x1) / 2, cz = (F.z0 + F.z1) / 2, ax = (F.x1 - F.x0) / 2 + 1.5, az = (F.z1 - F.z0) / 2 + 1.5;
    const a0 = Math.PI * rnd(.62, 1.88) , yon = Math.random() < .5 ? 1 : -1, el = (a, k = 1) => V(cx + Math.sin(a) * ax * k, 0, cz + Math.cos(a) * az * k); // güneyden (göl, tarla) gelmezler
    m.pos.set(cx + Math.sin(a0) * (ax + 17), m.pos.y, cz + Math.cos(a0) * (az + 17));
    const n = m.kind === 'kartal' ? 6 : 5; m.route = []; for (let i = 0; i < n; i++) m.route.push(el(a0 + yon * i * .62, 1)); m.turSon = n; m.route.push(V(dp.x + rnd(-.8, .8), 0, dp.z + 1.6));
  },
  // ---------- komutan kartı ----------
  kmtCiz(zorla) {
    let el = document.getElementById('kmt-kart'); const on = this.raid?.state === 'raid' && !this.over && !!this.kmt && !this.avm?.acik;
    document.body.classList.toggle('savasta', this.raid?.state === 'raid' && !this.over);
    document.body.classList.toggle('kmt-var', on);
    if (!on) { el?.classList.add('hidden'); return; }
    if (!el) { el = document.createElement('div'); el.id = 'kmt-kart'; el.className = 'kmt-kart'; document.getElementById('hud').appendChild(el);
      el.onclick = (ev) => { const a = ev.target.closest('[data-k]')?.dataset.k; if (a === 'don') this.komutDon(); else if (a === 'yakin') { const K = this.kmt, m = this.mice.filter((q) => !q.dead && !q.hidden && (!q.st.fly || K.U.range > 2)).sort((x, y) => uz(x.pos, K.pos) - uz(y.pos, K.pos))[0]; if (m) this.komutEmri(m); else this.ui.toast('Yakında düşman yok', '', 'img/i-ordu.png'); } else if (this.kmt) this.focus?.(this.kmt.pos.x, this.kmt.pos.z); }; }
    el.classList.remove('hidden'); this._kmtT = (this._kmtT || 0); if (!zorla && this.time - this._kmtT < .25) return; this._kmtT = this.time;
    const K = this.kmt, H = HEROES[K.id], E = this.emirH, yok = K.dead || K.back, n = this.soldiers.filter((s) => s.birlik != null).length;
    const h = `<img src="${H.img}" alt="${H.ad}" class="${yok ? 'yok' : ''}"><div class="kk-ic"><b>${H.ad}</b><div class="kk-can"><i style="width:${Math.max(0, K.hp / K.maxHp * 100).toFixed(0)}%"></i></div><small>${yok ? 'Yaralandı, çekildi' : E?.m ? `Hedef: ${ENEMY[E.m.kind].ad}${n ? ` · ${n} asker` : ''}` : E?.p && !E.bitti ? 'Yürüyor' : 'Düşmana dokun'}</small></div>${yok ? '' : E ? '<button data-k="don" aria-label="Kapıya dön">↩<em>Kapıya</em></button>' : '<button data-k="yakin" aria-label="En yakın düşmana saldır">⚔<em>Saldır</em></button>'}`;
    if (zorla || el._h !== h) { el._h = h; el.innerHTML = sim(h); }
    // hedef işareti
    if (!this._hdf) { this._hdf = new THREE.Mesh(new THREE.RingGeometry(.7, .9, 4, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff3a1e, transparent: true, opacity: .9, depthWrite: false })); this.scene.add(this._hdf); }
  },
  kmtTick(dt) { this.kmtCiz(false); const h = this._hdf, m = this.raid?.state === 'raid' && this.emirH?.m; if (h) { h.visible = !!m && !m.dead; if (h.visible) { h.position.set(m.pos.x, .06, m.pos.z); h.rotation.y += dt * 2.5; h.scale.setScalar(Math.max(1, m.r * 2.2)); } } },
};
