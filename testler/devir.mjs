// v169: devredilen krallık saklanır, aynen geri gelir, süre bitince silinir
const M = new Map(); globalThis.localStorage = { getItem: (k) => (M.has(k) ? M.get(k) : null), setItem: (k, v) => { if (globalThis.DOLU) throw new Error('dolu'); M.set(k, String(v)); }, removeItem: (k) => M.delete(k) };
M.set('pk_db', JSON.stringify({ v: 3, current: 'a', users: { a: { name: 'a', uid: '' } } }));
const { Save, DEVIR_GUN } = await import('../src/save.js'), { Economy, newWorld } = await import('../src/economy.js');
const D = [], ok = (x, ad) => D.push(x ? '' : ad), t = Date.now(), e = new Economy(newWorld(t)); Object.assign(e.w, { castle: 14, lvl: 260, heroes: { karabas: 9 }, ocak: { g: 1, n: 2, al: 33, l: { pence: 4 } } }); e.res.konserve = 777; e.w.bld.push({ id: 9, t: 'firin', slot: 0, lv: 12 });
Save.update((u) => { u.world = e.w; }); const once = JSON.stringify(e.w);
ok(Save.devirYaz(JSON.parse(once), t), 'saklandı'); const r = e.doPrestige(t, newWorld, 'kar'); ok(r.ok && e.w.castle === 1 && e.w.reign === 2 && e.w.ocak.al === 33 && e.w.heroes.karabas === 9 && !e.w.surK, 'yeni krallık'); Save.update((u) => { u.world = e.w; });
const E = Save.devirBak(); ok(E && E.castle === 14 && E.lvl === 260 && E.reign === e.w.reign - 1 && Save.devirBak(t + (DEVIR_GUN - .01) * 864e5), 'deneme sürüyor'); ok(JSON.parse(M.get('pk_db')).users.a.devir.world === once, 'telefona yazıldı');
ok(Save.devirDon() && JSON.stringify(Save.user.world) === once && !Save.user.devir && Save.kilitli, 'birebir geri geldi'); ok(Save.yedekler().some((y) => y.world.reign === 2), 'deneme krallığı yedekte'); ok(!Save.devirDon(), 'ikinci kez dönülmez');
Save.devirYaz(JSON.parse(once), t); ok(Save.devirBak(t + (DEVIR_GUN + .01) * 864e5) === null && Save.user.devir === null, 'süre bitince silinir');
globalThis.DOLU = true; ok(!Save.devirYaz(JSON.parse(once), t) && !Save.user.devir, 'yer yoksa saklandı denmez'); globalThis.DOLU = false;
const H = D.filter(Boolean); console.log(H.length ? 'HATA' : 'OK  ', `krallığı devretme (${D.length} denetim) ${H.join(', ')}`); process.exit(H.length ? 1 : 0);
