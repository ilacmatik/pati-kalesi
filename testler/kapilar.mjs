// v172: hiçbir yükseltme, o kalede daha yapılamayan bir malı istemesin; istenen miktar depoya da sığsın
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const { Economy, newWorld } = await import('../src/economy.js'), D = await import('../src/data.js'), { BOLGE, BOLGE_MAX } = await import('../src/fetih.js'), { LV, castleStep } = await import('../src/levels.js'), { NISAN } = await import('../src/nisan.js'), { UNIFORMA } = await import('../src/islev.js');
const { B, UNITS, HEROES, TRAPS, RESEARCH, FEASTS, POTIONS, ISLANDS, KING_GEAR, HERO_GEAR, RES, REGIONS } = D, now = 1.8e12;
const kur = (c) => { const e = new Economy(newWorld(now)); e.w.castle = c; let id = 900; e.w.regions = Object.keys(REGIONS).filter((k) => REGIONS[k].castle <= c); for (const t in B) if ((B[t].castle || 1) <= c && t !== 'kule') { const v = e.w.bld.find((b) => b.t === t), lv = Math.max(1, c - 1); if (v) v.lv = lv; else e.w.bld.push({ id: id++, t, slot: 0, lv, until: 0, to: 1, w: 2, buf: 0 }); } return e; };
const kotu = new Map(), sigmaz = new Map(); let say = 0;
for (let c = 1; c <= 40; c++) {
  const e = kur(c), bak = (ad, C, stok = true) => { if (!C) return; say++; for (const [k, n] of Object.entries(C)) { if (!RES[k]) continue; const x = e.kilit(k); if (x?.kale) { const a = `${ad} → ${RES[k].ad} (${x.kale}. kale)`; kotu.set(a, [...(kotu.get(a) || []), c]); } else if (stok && k !== 'konserve' && n > e.capOf(k)) { const a = `${ad} → ${RES[k].ad}`; sigmaz.set(a, [...(sigmaz.get(a) || []), `${c}:${n}/${Math.floor(e.capOf(k))}`]); } } };
  if (c < 40) bak('kale', castleStep(c + 1)?.cost);
  for (const t in B) if (t !== 'kule' && (B[t].castle || 1) <= c) for (let n = 1; n <= c; n++) { const L = n === 1 ? B[t].lv[0] : LV.info(t, n); if (L && (L.castle || 1) <= c) bak('bina ' + t, L.cost); }
  for (const k in UNITS) if ((UNITS[k].castle || B[k]?.castle || 1) <= c) bak('asker ' + k, UNITS[k].cost);
  for (const k in TRAPS) bak('tuzak ' + k, e.trapCost(k));
  if (e.lvOf('akademi')) for (const k in RESEARCH) for (const l of [0, 1, c]) { e.w.tech = { [k]: l }; bak('araştırma ' + k, e.researchCost(k).cost); }
  if (e.lvOf('salon')) for (const k in HEROES) { if ((HEROES[k].castle || 1) > c) continue; for (const l of [0, c]) { e.w.heroes = { [k]: l }; bak('kahraman ' + k, e.heroCost(k)); } for (const s in HERO_GEAR) bak('eşya ' + s, e.gearCost(k, s)); }
  for (const s in KING_GEAR) for (const l of [0, 1, 2, 3]) { e.w.gear = { kral: { [s]: l } }; bak('kral eşyası ' + s, e.gearCost('kral', s)); }
  if (e.lvOf('iksir')) for (const k in POTIONS) if ((POTIONS[k].castle || POTIONS[k].lv || 1) <= c) bak('iksir ' + k, POTIONS[k].in);
  for (const k in FEASTS) if ((FEASTS[k].castle || 1) <= c) bak('ziyafet ' + k, FEASTS[k].cost);
  if (e.lvOf('iskele') || e.lvOf('liman')) for (const k in ISLANDS) if ((ISLANDS[k].castle || 1) <= c) bak('ada ' + k, ISLANDS[k].cost);
  if (e.lvOf('terzi')) { for (const k in UNIFORMA) bak('üniforma', UNIFORMA[k].cost(c)); bak('kostüm', e.dikMaliyet(0)); }
  if (e.lvOf('kuyumcu')) for (const k in NISAN) bak('nişan', e.nisanUcret(k));
  BOLGE.forEach((R, i) => { if (R.kale <= c) for (let l = 1; l < BOLGE_MAX; l++) { e.fetih.b = { [i]: { lv: l, gar: {}, at: now } }; bak(`bölge ${R.ad} ${l + 1}`, e.bolgeUcret(i)); } });
}
const ara = (L) => `${L[0]}${L.length > 1 ? ` … ${L.at(-1)}` : ''}`;
for (const [a, L] of kotu) console.log('HATA', a, 'kale', ara(L)); if (process.argv[2]) for (const [a, L] of sigmaz) console.log('SIĞMAZ', a, ara(L));
const bs = [...sigmaz].filter(([a]) => a.startsWith('bölge')); for (const [a, L] of bs) console.log('HATA depoya sığmaz', a, ara(L));
if (!kotu.size && !bs.length) console.log(`OK   Yükseltmeler yapılabilir mal ister (${say} bedel, 1-40. kale)`); else process.exitCode = 1;
