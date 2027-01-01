// v167: sayfalardaki her düğmenin (data-act) panels.js'te karşılığı olmalı. Bağlanmamış düğme basılınca hiçbir şey yapmaz.
import fs from 'fs';
const L = fs.readdirSync(new URL('../src/', import.meta.url)).filter((f) => f.endsWith('.js')), S = Object.fromEntries(L.map((f) => [f, fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8')]));
const P = S['panels.js'], act = P.slice(P.indexOf('  act(')) + S['gucSayfa.js'].slice(S['gucSayfa.js'].indexOf('  gucEylem(')), H = new Set([...act.matchAll(/a === '([a-z0-9-]+)'/g)].map((m) => m[1])); for (const m of act.matchAll(/\[([^\]]*)\]\.includes\(a\)/g)) for (const q of m[1].matchAll(/'([^']+)'/g)) H.add(q[1]);
const on = [...act.matchAll(/a\.startsWith\('([^']+)'\)/g)].map((m) => m[1]), A = new Set(); for (const s of Object.values(S)) for (const m of s.matchAll(/data-act="([a-z0-9-]+)"/g)) A.add(m[1]);
const bos = [...A].filter((a) => !H.has(a) && !on.some((o) => a.startsWith(o)));
console.log(bos.length || A.size < 100 ? 'HATA' : 'OK  ', `${A.size} düğme türünün hepsi bağlı ${bos.join(', ')}`);
