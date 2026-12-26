// v166: binaları kare kare taşıma (harita tarafı). Kurallar yerlesim.js'te; burada sürükleme, oklar, renkli kareler ve sahnenin yenilenmesi var.
import * as THREE from 'three';
import { B } from './data.js?v=166';
import { BUILD_SIZE } from './buildings3d.js?v=166';
import { uygunKareler, tasiKontrol, grup, engelYaz, yerImza } from './yerlesim.js?v=166';
const $ = (id) => document.getElementById(id), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const YON = { yukari: [-1, -1], asagi: [1, 1], sol: [-1, 1], sag: [1, -1] }; // kamera çapraz baktığı için ekrandaki yönler
const duz = (g, renk, op) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: renk, transparent: true, opacity: op, depthWrite: false, fog: false, toneMapped: false })); m.renderOrder = 7; return m; };

export const Tasi = {
  tasiEngel(b) { // şu an taşınamıyorsa nedeni
    if (this.raid?.state === 'raid' || this.raid?.warned || this.breach) return 'Saldırı varken bina taşınmaz, bitince dene'; if (this.alan) return 'Önce savaş bitsin'; if (this.over) return 'Şu an olmaz';
    if (b?.t === 'zindan' && this.esirKol) return 'Esir zindana götürülüyor, varınca dene'; if (b?.t === 'pazar' && b.cart) return 'At arabası yolda, dönünce dene'; return '';
  },
  // haritadaki sabit kaya ve çalılar: ağaçlar sayılmaz, bina gelince çekilirler
  engelTopla() {
    const W = this.world, oyna = new Set([...(W.trees || []), ...(W.rocks || [])].map((m) => `${m.position.x},${m.position.z}`)), bina = new Set([...this.bm.values()].map((r) => r.col)); for (const t of this.towers) oyna.add(`${t.pos.x},${t.pos.z}`);
    engelYaz(W.colliders.filter((c) => !c.box && c.r < 2 && !bina.has(c) && c !== this._keepCol && !oyna.has(`${c.x},${c.z}`)).map((c) => [c.x, c.z, c.r]));
  },
  tasiBasla(id) {
    this.endPlace(); const b = this.eco.byId(id), r = b && this.bm.get(id); if (!r) return; const n = this.tasiEngel(b); if (n) { this.ui.toast('Şimdi taşınamaz', n, B[b.t].img); return; }
    this.engelTopla(); const w = this.eco.w, ic = ['kale', 'kule'].includes(grup(b.t)), adim = ic ? 1 : 2, K = uygunKareler(w, b, adim), L = w.bld.filter((o) => o !== b && grup(o.t) === grup(b.t)); if (!K.length && !L.length) { this.ui.toast(`${B[b.t].ad} için başka uygun yer yok`, 'Kaleyi büyütünce yeni yerler açılır', B[b.t].img); return; }
    this.kralSecim?.(false); const marks = [];
    // yeşil kareler tek çizimde
    if (K.length) { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(adim * .9, adim * .9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x35d45a, transparent: true, opacity: .42, depthWrite: false, fog: false, toneMapped: false }), K.length), M4 = new THREE.Matrix4(); K.forEach(([x, z], i) => m.setMatrixAt(i, M4.makeTranslation(x, .05, z))); m.frustumCulled = false; m.renderOrder = 6; marks.push(m); }
    const boy = 2 * (BUILD_SIZE[b.t] || 1.3), taban = duz(new THREE.PlaneGeometry(boy, boy).rotateX(-Math.PI / 2), 0xffffff, .75), kenar = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(boy, boy).rotateX(-Math.PI / 2)), new THREE.LineBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false })); taban.add(kenar); marks.push(taban); for (const m of marks) this.scene.add(m);
    const p = this.slotPos(b); this.placing = { tasi: b.id, t: b.t, b, r, marks, taban, L, K, ilk: { x: p.x, z: p.z }, x: p.x, z: p.z, k: { ok: false, ayni: true, neden: '' } };
    if (b.t === 'kule' && r.tower) { r.tower.tree.updateMatrix(); }
    this.focus(p.x, p.z); this.setZoom(clamp(this.zoom, ic ? .9 : 1.15, 1.6)); $('yer').classList.remove('hidden'); $('yer').classList.add('tasi'); $('yer-pad').classList.remove('hidden'); document.body.classList.add('tasiyor'); $('hud').classList.add('yerlestir'); this.sfx.play('pop'); this.tasiCiz();
  },
  // taşınan binanın görüntüsünü (x, z)'ye alır; kalkik: havada durur
  tasiGoster(x, z, kalkik) {
    const { r, ilk } = this.placing, y = kalkik ? .45 : 0; r.group?.position.set(x, y, z); if (r.tower) { r.tower.tree.position.set(x, y, z); r.tower.cat.root.position.set(x, 2.07 * 1.4 + y, z); }
    if (r.cart) r.cart.visible = x === ilk.x && z === ilk.z; for (const c of [...r.cows, ...r.workers.map((q) => q.root)]) c.visible = !kalkik;
  },
  tasiCiz() {
    const P = this.placing, k = P.k, ad = B[P.t].ad, renk = k.ayni ? 0xffffff : k.ok ? (k.es ? 0xffb020 : 0x18c23c) : 0xe0301e; P.taban.position.set(P.x, .07, P.z); P.taban.material.color.setHex(renk); this.tasiGoster(P.x, P.z, !k.ayni);
    $('yer').classList.toggle('olmaz', !k.ok && !k.ayni); $('yer-ok').disabled = !k.ok; $('yer-ok').classList.remove('hidden'); $('yer-ilk').classList.toggle('hidden', !k.ayni || !this.eco.w.konum);
    $('yer-txt').textContent = k.ayni ? `${ad}: parmağınla sürükle, yeşil kareye dokun ya da oklarla kaydır` : k.ok ? (k.es ? `${ad} ile ${B[k.es.t].ad} yer değiştirsin mi?` : 'Burası uygun') : k.neden;
  },
  tasiKoy(x, z) {
    const P = this.placing; if (P.x === x && P.z === z) return; P.x = clamp(x, -44, 44); P.z = clamp(z, -40, 50); P.k = tasiKontrol(this.eco.w, P.b, P.x, P.z, !P.sur); this.tasiCiz();
  },
  // en yakın kare; aynı gruptan bir binanın ortasına gelince onun yeri (yer değiştirme), eski yerine gelince eski yeri
  tasiKare(x, z) {
    const P = this.placing; if (Math.hypot(x - P.ilk.x, z - P.ilk.z) < .7) return [P.ilk.x, P.ilk.z]; let en = null, ed = 1.15; for (const o of P.L) { const s = this.slotPos(o), d = Math.hypot(s.x - x, s.z - z); if (d < ed) { ed = d; en = [s.x, s.z]; } } if (en) return en;
    if (P.t === 'balikci') { for (const q of P.K) if (Math.hypot(q[0] - x, q[1] - z) < 4) return q; } return [Math.round(x), Math.round(z)];
  },
  tasiDokun(p) { this.tasiKoy(...this.tasiKare(p.x, p.z)); this.sfx.play('pickup'); },
  tasiOk(y) { const P = this.placing; if (!P?.tasi) return; const d = YON[y], x = Math.round(P.x) + d[0], z = Math.round(P.z) + d[1]; this.tasiKoy(x, z); this.sfx.play('pop'); this.focus(P.x, P.z); },
  zeminNokta(x, y) { this.ray.setFromCamera(new THREE.Vector2(x / this.W * 2 - 1, -(y / this.H) * 2 + 1), this.camera); return this.ray.ray.intersectPlane(this.groundPlane, V()); },
  // parmak binanın üstünde başladıysa harita kaymaz, bina sürüklenir
  tasiTut(x, y) {
    const P = this.placing; if (!P?.tasi) return false; const p = this.zeminNokta(x, y), s = this.project(V(P.x, .8, P.z)); if (!p || Math.min(Math.hypot(s.x - x, s.y - y) / 46, Math.hypot(p.x - P.x, p.z - P.z) / ((BUILD_SIZE[P.t] || 1.3) + .7)) > 1) return false; P.sur = { dx: P.x - p.x, dz: P.z - p.z, x, y }; return true;
  },
  tasiSurukle(x, y) { const P = this.placing, S = P?.sur; if (!S) return; S.x = x; S.y = y; const p = this.zeminNokta(x, y); if (p) this.tasiKoy(...this.tasiKare(p.x + S.dx, p.z + S.dz)); },
  tasiBirak() { const P = this.placing; if (!P?.sur) return; P.sur = null; if (!P.k.ayni) { P.k = tasiKontrol(this.eco.w, P.b, P.x, P.z); this.tasiCiz(); } },
  tasiKare_(dt) { // sürüklerken parmak kenara gelince harita da kayar
    const P = this.placing, S = P.sur; if (this.raid?.state === 'raid' || this.raid?.warned) { this.endPlace(); this.ui.toast('Taşıma durdu', 'Saldırı geliyor, bitince yeniden dene'); return; }
    P.taban.material.opacity = .62 + Math.sin(this.time * 6) * .14; if (!S) return; const k = 54, hx = S.x < k ? 1 : S.x > this.W - k ? -1 : 0, hy = S.y < 190 ? 1 : S.y > this.H - 210 ? -1 : 0; if (hx || hy) { this.panBy(hx * 260 * (dt || .016), hy * 260 * (dt || .016)); this.camera.updateMatrixWorld(); this.tasiSurukle(S.x, S.y); }
  },
  tasiBitir() { const P = this.placing; this.tasiGoster(P.ilk.x, P.ilk.z, false); $('yer-pad').classList.add('hidden'); $('yer').classList.remove('tasi', 'olmaz'); document.body.classList.remove('tasiyor'); for (const m of P.marks) { m.geometry.dispose(); m.material.dispose(); } }, // endPlace çağırır
  tasiOnayla() {
    const P = this.placing; if (!P?.tasi || !P.k.ok) return; const { b, x, z, ilk } = P, es = P.k.es, n = this.tasiEngel(b) || (es && this.tasiEngel(es)); this.endPlace(); if (n) { this.ui.toast('Şimdi taşınamaz', n); return; }
    if (!this.tasiYap(b, x, z)) return; this.focus(x, z);
    this.ui.toast(es ? `${B[b.t].ad} ile ${B[es.t].ad} yer değiştirdi` : `${B[b.t].ad} taşındı`, 'Geri almak için buraya dokun', B[b.t].img, () => { const q = this.eco.byId(b.id); if (q && !this.tasiEngel(q) && this.tasiYap(q, ilk.x, ilk.z)) this.focus(ilk.x, ilk.z); });
  },
  tasiYap(b, x, z) {
    const r = this.eco.tasi(b, x, z); if (!r.ok) { this.ui.toast('Buraya taşınamaz', r.neden, B[b.t].img); return false; } this.tasiYenile([b.id, r.es?.id]); this.sfx.play('build'); this.ui.save?.(); return true;
  },
  // taşınan binalar yeni yerinde kurulur; onlara bağlı her şey (işçi, inek, arı, devriye, nöbet, yol, ağaç) yeni yere göre baştan hesaplanır
  tasiYenile(ids) {
    const hepsi = !ids; for (const [id, r] of [...this.bm]) if (hepsi || ids.includes(id)) { this.dropRec(r); this.bm.delete(id); }
    const W = this.world; for (const m of [...(W.trees || []), ...(W.rocks || [])]) if (m.userData.gizli) { m.visible = true; delete m.userData.gizli; const c = m.userData.carp; if (c) W.colliders.push(c); } this._acN = null; this.syncKingdom(true); this.binaAcikla();
    for (const r of this.bm.values()) { r.isYeri = null; r.meraN = -1; if (!hepsi && ids.includes(r.id)) this.celebrate(r); }
    this.arilar?.forEach((m) => this.scene.remove(m)); this.arilar = []; for (const h of this.helpers) { this.sil(h.root); for (const m of h.load || []) this.scene.remove(m); } this.helpers = [];
    this.nobet?.forEach((c) => this.sil(c.root)); this.nobet = []; this.esirIkon?.remove(); this.esirIkon = null; this.devriye?.forEach((g) => g.kedi.forEach((c) => this.sil(c.root))); this.devriye = []; this._rotaK = null; this._devT = 0;
    this.yavrular?.forEach((c) => this.sil(c.root)); this.yavrular = []; for (const T of this.traktor || []) T.yol = undefined; if (this.king) { this.king.yol = null; this.collide(this.king.pos, .38); } this.hud(true);
  },
  tasiIlk() {
    this.ui.modal({ title: 'Bütün binalar ilk yerine dönsün mü?', img: 'img/portre-kararli.jpg', text: 'Seviyeler, işçiler ve ürünler aynen kalır. Yalnız yerler ilk düzene döner.', btn: 'Evet, döndür', btn2: 'Vazgeç', onBtn: () => { const n = this.tasiEngel(this.eco.w.bld.find((b) => b.t === 'pazar')) || this.tasiEngel(this.eco.w.bld.find((b) => b.t === 'zindan')); this.endPlace(); if (n) { this.ui.toast('Şimdi olmaz', n); return; } delete this.eco.w.konum; this.tasiYenile(); this.sfx.play('build'); this.ui.save?.(); this.ui.toast('Binalar ilk yerine döndü', '', 'img/i-insa.png'); } });
  },
  yerImza() { return yerImza(this.eco.w); },
  // iki nokta arasında bina, sur ve suyun çevresinden dolaşan yol; ulaşılamıyorsa null
  dolanYol(a, b, ra = 1.4, rb = 1.4) {
    const d = Math.hypot(b.x - a.x, b.z - a.z) || 1, cik = (p, r, yx, yz) => { let en = null, es = 1e9; for (const ek of [0, .5, 1]) { for (let i = 0; i < 16; i++) { const u = i / 16 * 6.283, q = V(p.x + Math.cos(u) * (r + ek), 0, p.z + Math.sin(u) * (r + ek)), t = q.clone(); this.collide(t, .36); if (Math.hypot(t.x - q.x, t.z - q.z) > .02) continue; const s = -(Math.cos(u) * yx + Math.sin(u) * yz); if (s < es) { es = s; en = q; } } if (en) return en; } return en; };
    const A = cik(a, ra + .6, (b.x - a.x) / d, (b.z - a.z) / d), Z = cik(b, rb + .6, (a.x - b.x) / d, (a.z - b.z) / d); if (!A || !Z) return null;
    const L = this.yolBul(A, Z, 14000); if (!L?.length) return null; const s = L[L.length - 1]; return Math.hypot(s.x - Z.x, s.z - Z.z) < 1.2 ? [A, ...L] : null;
  },
};
export { grup as tasinirMi };
