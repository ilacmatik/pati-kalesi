// v167: kale hasarı ve onarım: hasar 0-90 arasında, bedel hasarla artar ve depoya sığar, onarım bitince iz kalmaz
import { Economy, newWorld } from '../src/economy.js';
const ok = (c, m) => console.log(c ? 'OK  ' : 'HATA', m), D = [];
for (const c of [3, 6, 13, 30]) { const t = Date.now(), e = new Economy(newWorld(t)); e.w.castle = c; let s = 0;
  for (const h of [5, 20, 45, 90]) { delete e.w.kaleH; e.kaleYak(h, 90, t); const B = e.onarimBedel(t); D.push(B.h === h, B.ver.konserve > s, B.ver.odun <= e.capOf('odun'), B.ver.tas <= e.capOf('tas'), B.sn >= 45 && B.sn <= 2700, Object.values(B.ver).every((n) => n >= 0 && Number.isInteger(n))); s = B.ver.konserve; }
  e.kaleYak(500, 90, t); D.push(e.kaleHasar(t) === 90, e.kapiHasar() < .3); for (const k in e.onarimBedel(t).ver) e.res[k] = 0; D.push(!e.onarBasla(t).ok); const V = e.onarimBedel(t).ver; for (const k in V) e.res[k] = V[k]; const r = e.onarBasla(t); D.push(r.ok, !e.onarBasla(t).ok, Object.keys(V).every((k) => e.res[k] === 0));
  const yari = e.kaleHasar(t + r.sn * 500); D.push(Math.abs(yari - 45) < .5); e.onarTick(t + r.sn * 1000 + 1); D.push(!e.w.kaleH && e.kaleHasar() === 0);
  e.kaleYak(40, 90, t); for (const k in e.onarimBedel(t).ver) e.res[k] = 1e9; const q = e.onarBasla(t); e.kaleYak(10, 90, t + q.sn * 500); D.push(Math.abs(e.w.kaleH.h - 30) < .5, !e.w.kaleH.on); }
ok(D.every(Boolean), `kale hasarı ve onarım (${D.length} denetim) ${D.map((x, i) => (x ? '' : i)).filter((x) => x !== '').join()}`);
