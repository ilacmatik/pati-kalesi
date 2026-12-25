// v165: binaların yerini değiştirme (harita tarafı). Kurallar yerlesim.js'te; burada yer seçme, onay ve sahnenin yenilenmesi var.
import * as THREE from 'three';
import { B } from './data.js?v=165';
import { BUILD_SIZE } from './buildings3d.js?v=165';
import { tasiYerleri, tasiKontrol, hucreOf, tasindi, grup } from './yerlesim.js?v=165';
const $ = (id) => document.getElementById(id), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const RENK = { bos: ['rgba(40,200,60,.78)', '#ffffff'], takas: ['rgba(255,170,20,.72)', '#ffffff'], olmaz: ['rgba(200,35,25,.6)', '#ffd9d2'], sec: ['rgba(20,110,255,.85)', '#ffffff'] };

export const Tasi = {
  tasiDoku(k) {
    const T = (this._tasiT ??= {}); if (T[k]) return T[k]; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), [dol, cz] = RENK[k];
    x.fillStyle = dol; x.beginPath(); x.arc(64, 64, 58, 0, 6.28); x.fill(); x.strokeStyle = cz; x.lineWidth = 7; if (k !== 'sec') x.setLineDash([14, 10]); x.beginPath(); x.arc(64, 64, 56, 0, 6.28); x.stroke(); x.setLineDash([]); x.lineCap = x.lineJoin = 'round'; x.lineWidth = 11;
    const cizgi = (...P) => { x.beginPath(); P.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); };
    if (k === 'bos') { cizgi([64, 42], [64, 86]); cizgi([42, 64], [86, 64]); } else if (k === 'olmaz') { cizgi([46, 46], [82, 82]); cizgi([82, 46], [46, 82]); }
    else if (k === 'takas') { cizgi([38, 52], [88, 52]); cizgi([76, 40], [88, 52], [76, 64]); cizgi([90, 78], [40, 78]); cizgi([52, 66], [40, 78], [52, 90]); } else cizgi([42, 66], [58, 82], [88, 48]);
    return (T[k] = new THREE.CanvasTexture(c));
  },
  tasiEngel(b) { // şu an taşınamıyorsa nedeni
    if (this.raid?.state === 'raid' || this.raid?.warned || this.breach) return 'Saldırı varken bina taşınmaz, bitince dene'; if (this.alan) return 'Önce savaş bitsin'; if (this.over) return 'Şu an olmaz';
    if (b?.t === 'zindan' && this.esirKol) return 'Esir zindana götürülüyor, varınca dene'; if (b?.t === 'pazar' && b.cart) return 'At arabası yolda, dönünce dene'; return '';
  },
  tasiBasla(id) {
    this.endPlace(); const b = this.eco.byId(id); if (!b) return; const n = this.tasiEngel(b); if (n) { this.ui.toast('Şimdi taşınamaz', n, B[b.t].img); return; }
    const L = tasiYerleri(this.eco.w, b.t, b.slot), iyi = L.filter((q) => q.ok); if (!iyi.length) { this.ui.toast(`${B[b.t].ad} için başka uygun yer yok`, L[0]?.neden || 'Kaleyi büyütünce yeni yerler açılır', B[b.t].img); return; }
    this.kralSecim?.(false); const boy = b.t === 'kule' ? 1.7 : b.t === 'kedievi' || b.t === 'yardimci' ? 2.6 : 3.4;
    const marks = L.map((q) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.tasiDoku(q.ok ? (q.bina ? 'takas' : 'bos') : 'olmaz'), transparent: true, depthWrite: false, depthTest: false, fog: false, toneMapped: false })); m.rotation.set(-Math.PI / 2, 0, Math.PI / 4); m.position.set(q.x, .07, q.z); m.scale.set(boy, boy, 1); m.renderOrder = 8; this.scene.add(m); q.m = m; return m; });
    this.placing = { tasi: b.id, t: b.t, L, marks, boy, sec: null };
    // kamera: binadan başlar, en yakın birkaç yeri de görür; uzaktakiler kaydırınca bulunur
    const p = this.slotPos(b), yakin = [...iyi].sort((a, c) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(c.x - p.x, c.z - p.z)).slice(0, 6), md = Math.max(4, ...yakin.map((q) => Math.hypot(q.x - p.x, q.z - p.z)));
    this.focus(p.x, p.z); this.setZoom(clamp(.8 + md / 12, 1, 2)); this.tasiYazi();
    $('yer').classList.remove('hidden'); $('yer').classList.add('tasi'); document.body.classList.add('tasiyor'); $('hud').classList.add('yerlestir'); this.sfx.play('pop');
  },
  tasiYazi() {
    const P = this.placing, q = P.sec, ad = B[P.t].ad; $('yer-ok').classList.toggle('hidden', !q); $('yer-ilk').classList.toggle('hidden', !!q || !this.eco.w.yer);
    $('yer-txt').textContent = q ? (q.bina ? `${ad} ile ${B[q.bina.t].ad} yer değiştirsin mi?` : `${ad} buraya taşınsın mı?`) : `${ad} nereye gitsin? Yeşil boş yer, sarı yer değiştirme. Haritayı kaydırabilirsin`;
  },
  tasiDokun(p) {
    const P = this.placing; let q = null, bd = Math.max(1.5, P.boy * .62); for (const o of P.L) { const d = Math.hypot(p.x - o.x, p.z - o.z); if (d < bd) { bd = d; q = o; } }
    if (!q) { // listede olmayan bir binaya dokunduysa neden olmadığını söyler
      let o = null, od = 2; for (const b of this.eco.w.bld) { if (b.id === P.tasi) continue; const s = this.slotPos(b), d = Math.hypot(p.x - s.x, p.z - s.z); if (d < od) { od = d; o = b; } }
      if (o) { this.sfx.play('hit', .3); const k = tasiKontrol(this.eco.w, P.t, this.eco.byId(P.tasi).slot, hucreOf(this.eco.w, o.t, o.slot)); this.ui.toast('Buraya taşınamaz', k.neden, B[o.t].img); } return;
    }
    if (!q.ok) { this.sfx.play('hit', .3); this.ui.toast('Buraya taşınamaz', q.neden, B[P.t].img); return; }
    const eski = P.sec; if (eski) eski.m.material.map = this.tasiDoku(eski.bina ? 'takas' : 'bos'); P.sec = q; q.m.material.map = this.tasiDoku('sec'); this.sfx.play('pickup'); this.tasiYazi();
  },
  tasiOnayla() {
    const P = this.placing, q = P?.sec; if (!q) return; const b = this.eco.byId(P.tasi), n = b ? this.tasiEngel(b) : 'Bina yok', eski = b && hucreOf(this.eco.w, b.t, b.slot); this.endPlace();
    if (n) { this.ui.toast('Şimdi taşınamaz', n); return; } if (q.bina?.t === 'pazar' && q.bina.cart) { this.ui.toast('Şimdi taşınamaz', 'At arabası yolda, dönünce dene'); return; } if (q.bina?.t === 'zindan' && this.esirKol) { this.ui.toast('Şimdi taşınamaz', 'Esir zindana götürülüyor'); return; }
    if (!this.tasiYap(b, q.h)) return; const p = this.slotPos(b); this.focus(p.x, p.z);
    this.ui.toast(q.bina ? `${B[b.t].ad} ile ${B[q.bina.t].ad} yer değiştirdi` : `${B[b.t].ad} taşındı`, 'Geri almak için buraya dokun', B[b.t].img, () => { const x = this.eco.byId(b.id); if (x && !this.tasiEngel(x) && this.tasiYap(x, eski)) { const s = this.slotPos(x); this.focus(s.x, s.z); } });
  },
  tasiYap(b, h) {
    const r = this.eco.tasi(b, h); if (!r.ok) { this.ui.toast('Buraya taşınamaz', r.neden, B[b.t].img); return false; }
    this.tasiYenile([b.id, r.es?.id]); this.sfx.play('build'); this.ui.save?.(); return true;
  },
  // taşınan binalar yeni yerinde kurulur; onlara bağlı her şey (işçi, inek, arı, devriye, nöbet, yol) yeni yere göre baştan hesaplanır
  tasiYenile(ids) {
    const hepsi = !ids; for (const [id, r] of [...this.bm]) if (hepsi || ids.includes(id)) { this.dropRec(r); this.bm.delete(id); } this.syncKingdom(true);
    for (const r of this.bm.values()) { r.isYeri = null; r.meraN = -1; if (!hepsi && ids.includes(r.id)) this.celebrate(r); }
    this.arilar?.forEach((m) => this.scene.remove(m)); this.arilar = []; for (const h of this.helpers) { this.sil(h.root); for (const m of h.load || []) this.scene.remove(m); } this.helpers = [];
    this.nobet?.forEach((c) => this.sil(c.root)); this.nobet = []; this.esirIkon?.remove(); this.esirIkon = null; this.devriye?.forEach((g) => g.kedi.forEach((c) => this.sil(c.root))); this.devriye = []; this._rotaK = null; this._devT = 0;
    this.yavrular?.forEach((c) => this.sil(c.root)); this.yavrular = []; for (const T of this.traktor || []) T.yol = undefined; this._acN = null; if (this.king) { this.king.yol = null; this.collide(this.king.pos, .38); } this.hud(true);
  },
  tasiIlk() {
    this.ui.modal({ title: 'Bütün binalar ilk yerine dönsün mü?', img: 'img/portre-kararli.jpg', text: 'Seviyeler, işçiler ve ürünler aynen kalır. Yalnız yerler ilk düzene döner.', btn: 'Evet, döndür', btn2: 'Vazgeç', onBtn: () => { const n = this.tasiEngel(this.eco.w.bld.find((b) => b.t === 'pazar')) || this.tasiEngel(this.eco.w.bld.find((b) => b.t === 'zindan')); this.endPlace(); if (n) { this.ui.toast('Şimdi olmaz', n); return; } delete this.eco.w.yer; this.tasiYenile(); this.sfx.play('build'); this.ui.save?.(); this.ui.toast('Binalar ilk yerine döndü', '', 'img/i-insa.png'); } });
  },
  // iki nokta arasında bina, sur ve suyun çevresinden dolaşan yol; ulaşılamıyorsa null
  dolanYol(a, b, ra = 1.4, rb = 1.4) {
    const d = Math.hypot(b.x - a.x, b.z - a.z) || 1, cik = (p, r, yx, yz) => { let en = null, es = 1e9; for (let i = 0; i < 16; i++) { const u = i / 16 * 6.283, q = V(p.x + Math.cos(u) * r, 0, p.z + Math.sin(u) * r), t = q.clone(); this.collide(t, .36); if (Math.hypot(t.x - q.x, t.z - q.z) > .02) continue; const s = -(Math.cos(u) * yx + Math.sin(u) * yz); if (s < es) { es = s; en = q; } } return en; };
    const A = cik(a, ra + 1, (b.x - a.x) / d, (b.z - a.z) / d), Z = cik(b, rb + 1, (a.x - b.x) / d, (a.z - b.z) / d); if (!A || !Z) return null;
    const L = this.yolBul(A, Z, 14000); if (!L?.length) return null; const s = L[L.length - 1]; return Math.hypot(s.x - Z.x, s.z - Z.z) < 1.2 ? [A, ...L] : null;
  },
};
export { grup as tasinirMi, tasindi };
