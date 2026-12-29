// Pati Kalesi ekonomi simülasyonu: makul oynayan bir oyuncu kaleyi ne zaman büyütür?
globalThis.localStorage ??= { getItem: () => null, setItem() {} };
const R = process.argv[2] || '/home/claude/pati-kalesi/src';
const { Economy, newWorld } = await import(R + '/economy.js');
const { B, REGIONS, RAID } = await import(R + '/data.js');
const { LV, castleStep } = await import(R + '/levels.js');
const MODE = process.argv[3] || 'aktif';       // aktif: sık bakan, rahat: 2 saatte bir 15 dk
const HOURS = +(process.argv[4] || 200);
let now = 1e12; const w = newWorld(now), e = new Economy(w, now);
const log = [], hit = {}, stuckWhy = {}, src = {}, spent = {};
const PRODUCERS = ['oduncu', 'tasocagi', 'tarla', 'balikci', 'ahir', 'demir', 'pazar', 'suthane', 'kedievi'];
function want(t) { const c = e.canBuild(t); if (c.ok) { e.build(t, now); return true; } if (c.cost) stuckWhy['build:' + t] = (stuckWhy['build:' + t] || 0) + 1; return false; }
function up(t) {
  const bs = t === 'depo' ? e.list('depo') : e.done(t); if (!bs.length) return false;
  const b = bs.filter((x) => !x.until).sort((a, b2) => a.lv - b2.lv)[0]; if (!b) return false;
  const c = e.canUpgrade(b); if (c.ok) { e.upgrade(b, now); return true; }
  if (c.cost) { const L = LV.info(b.t, b.lv + 1); for (const [k, v] of Object.entries(L.cost)) if (v > e.cap) stuckWhy['cap:' + k] = (stuckWhy['cap:' + k] || 0) + 1; }
  return false;
}
const step = 30, online = (t) => MODE === 'aktif' ? (t % 24 < 14) : (t % 2 < .25 && t % 24 < 16);
let lastC = 1;
for (let s = 0; s < HOURS * 3600 / step; s++) {
  now += step * 1000; const hr = s * step / 3600;
  e.tick(now, !online(hr)); e.events.length = 0;
  if (!online(hr)) continue;
  // baskınlar: oyuncu savunur, kılçıkları satar
  if (now >= w.raid.next) { const n = w.raid.n, size = RAID.size(n, w.castle); { const k0 = e.res.konserve; e.raidDone(now, true); e.add('konserve', Math.round(size * 1.3)); src.raid = (src.raid || 0) + e.res.konserve - k0; } e.events.length = 0; }
  // kral toplar (çevrimiçi sürenin 1/4'ü)
  if (MODE === 'aktif') { e.add('odun', step * .2 * .5); e.add('tas', step * .2 * .3); }
  for (const b of w.bld) if (b.lv >= 1) e.collectAny(b);
  e.autoAssign();
  for (const b of e.done('suthane')) { while ((b.q || []).length < LV.queue(b.lv) && e.res.sut >= 2) if (!e.craft(b, e.res.sut >= 4 ? 'peynir' : 'yogurt', now).ok) break; }
  { const k0 = e.res.konserve; const rr = e.sendCart(now); if (rr.ok) src.cart = (src.cart || 0) + rr.value; }
  for (const id of Object.keys(REGIONS)) if (e.canOpenRegion(id).ok) e.openRegion(id);
  if (w.castle > lastC) { log.push([w.castle, hr.toFixed(1)]); lastC = w.castle; }
  if (e.canAgeUp().ok) { e.ageUp(now); continue; }
  if (e.building >= 2) continue;
  const r = e.ageReq(); if (!r) break;
  // en pahalı kaynak depoya sığmıyorsa önce depo
  if (Object.values(r.cost).some((v) => v > e.cap) && up('depo')) continue;
  let acted = false;
  if (e.free <= 0 && (want('kedievi') || up('kedievi'))) acted = true;
  for (const x of r.rows) { if (acted || e.building >= 2) break; if (x.ok) continue; acted = x.lv || x.depo ? (up(x.t) || (!e.done(x.t).length && want(x.t))) : want(x.t); }
  if (acted) continue;
  if (e.list('kule').length < e.maxKule && want('kule')) continue;
  // fazla kaynak: üretimi büyüt (en düşük seviyeli üretici)
  const pr = PRODUCERS.filter((t) => B[t] && B[t].castle <= w.castle);
  for (const t of pr) if (e.building < 2 && want(t)) break;
  if (e.building < 2 && Math.random() < .5) { const t = pr[Math.floor(Math.random() * pr.length)]; up(t); }
}
console.log(MODE, 'castle reached (castle, hour):', JSON.stringify(log));
console.log('final castle', w.castle, 'lvl', w.lvl, 'res', JSON.stringify(Object.fromEntries(Object.entries(e.res).map(([k, v]) => [k, Math.round(v)]))), 'cap', e.cap);
console.log('konserve sources', JSON.stringify(src), 'xp', w.xp);
console.log('bld', JSON.stringify(w.bld.map((b) => b.t + b.lv)));
console.log('blockers', JSON.stringify(Object.entries(stuckWhy).sort((a, b) => b[1] - a[1]).slice(0, 10)));
const rq = e.ageReq(); console.log('next req', rq && JSON.stringify({ cost: rq.cost, rows: rq.rows.filter((x) => !x.ok).map((x) => x.t + ':' + x.have + '/' + x.n) }));
