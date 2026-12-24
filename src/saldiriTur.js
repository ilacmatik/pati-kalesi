// v153: Saldırı türleri: 8. kaleden sonra her üç saldırıdan biri kendi kuralıyla gelir. Can dengesi savasGucu.js'te ayrıca ayarlanır.
import { RAID, UNITS, ENEMY } from './data.js?v=155';
import { DIYAR } from './diyar.js?v=155';

// oran: listedeki düşmanların payı · hiz: yürüyüş · menzil: kule ve atıcı menzili · odul: konserve çarpanı
export const TUR = {
  gok: { ad: 'Gökten Akın', ikon: '🦅', kale: 8, img: 'img/tur-gok.jpg', yazi: 'Hepsi uçuyor, kapıya bakmazlar', oner: 'avci', yedek: 'okcu', liste: { kuzgun: 4, yarasa: 3, kartal: 4 }, say: .95, odul: 1.3 },
  sis: { ad: 'Sisli Akın', ikon: '🌫', kale: 8, img: 'img/tur-sis.jpg', yazi: 'Kuleler ve okçular yakını görür', oner: 'kilicli', liste: null, say: .8, menzil: .65, odul: 1.4 },
  kusat: { ad: 'Büyük Kuşatma', ikon: '🪵', kale: 9, img: 'img/tur-kusat.jpg', yazi: 'Kapıya varmadan makineleri durdur', oner: 'kilicli', liste: { koc: 2, mancinik: 2, davulcu: 1, kilicli: 6, buldok: 1 }, say: .75, odul: 1.5 },
  simsek: { ad: 'Şimşek Akını', ikon: '⚡', kale: 10, img: 'img/tur-simsek.jpg', yazi: 'Çok hızlılar, erken yerleş', oner: 'kalkanli', liste: { kopek: 6, tilki: 3, kuzgun: 1 }, say: .9, hiz: 1.35, odul: 1.3 },
  soygun: { ad: 'Büyük Soygun', ikon: '💰', kale: 11, img: 'img/tur-soygun.jpg', yazi: 'Hiçbir şey kaptırmazsan 2 anahtar', oner: 'kazmaci', liste: { rakun: 4, kostebek: 3, tilki: 2, mizrakci: 3 }, say: .8, odul: 1.2 },
  dev: { ad: 'Devler Geçidi', ikon: '🐻', kale: 12, img: 'img/tur-dev.jpg', yazi: 'Az ama dev gibiler', oner: 'mizrakli', liste: { ayi: 1, kaplumbaga: 4, buldok: 3, kirpi: 2 }, say: .35, odul: 1.6 },
};
const buyukPatron = (n, c) => RAID.dragonBoss(n, c) || RAID.wolfBoss(n, c) || RAID.kingBoss(n, c);
export const turu = (n, c, diyar) => {
  const D = DIYAR[diyar]?.tur; // diyarın kendi düşmanları 5. kaleden sonra gelir
  if (n % 3 !== 2 || c < (D ? 5 : 8) || buyukPatron(n, c)) return null; if (D) return D[Math.floor(n / 3) % D.length];
  const L = Object.keys(TUR).filter((k) => c >= TUR[k].kale); return L[Math.floor(n / 3) % L.length];
};
export const TurEko = {
  // Büyük Fener: sıradaki saldırılar
  gelecekSaldiri(adet) {
    const c = this.w.castle, out = [];
    for (let i = 0; i < adet; i++) {
      const n = this.w.raid.n + i, t = turu(n, c, this.diyar), G = Object.entries(RAID.gangs).filter(([, g]) => c >= g.castle), oner = (k) => `${UNITS[k].ad} iyi gelir`;
      if (t) out.push({ img: TUR[t].img, ad: `${TUR[t].ikon} ${TUR[t].ad}`, not: `${TUR[t].yazi} · ${oner(TUR[t].oner)}` });
      else if (buyukPatron(n, c)) { const k = RAID.dragonBoss(n, c) ? 'ejder' : RAID.wolfBoss(n, c) ? 'kurtkral' : 'kralbuldok'; out.push({ ad: `👑 ${ENEMY[k].ad}`, not: oner(RAID.counter[k]) }); }
      else if (G.length && n % 3 === 1) { const g = G[(n + Math.floor(n / 3)) % G.length][1]; out.push({ ad: `⚔ ${g.ad}`, not: oner(g.tip) }); }
      else if (n % 7 === 3) out.push({ ad: '🌙 Gece baskını', not: 'Karanlıkta yarasalar da gelir · ödül +%50' });
      else out.push({ ad: '🐭 Olağan saldırı', not: 'Karışık düşmanlar' });
    }
    return out;
  },
};
export const TurOyun = {
  // saldırı listesini türe göre yeniden kurar
  turListe(plan, list) {
    const id = turu(plan.n, this.eco.w.castle, this.eco.diyar); if (!id) return null; const T = TUR[id]; if (!T.liste) return { id, list: list.slice(0, Math.round(list.length * T.say)) }; // siste menzil kısa: biraz daha az düşman
    const P = [], top = Object.values(T.liste).reduce((a, b) => a + b, 0), say = Math.max(4, Math.round(list.length * T.say));
    for (const [k, v] of Object.entries(T.liste)) for (let i = 0; i < Math.max(1, Math.round(say * v / top)); i++) if (k !== 'ayi' || i < 2) P.push(k);
    // karışık sırayla gelsinler, ağırlar sona kalsın
    const sira = P.map((k, i) => ({ k, s: (i * 7) % P.length + (ENEMY[k].hp > 300 ? P.length * .5 : 0) })).sort((a, b) => a.s - b.s);
    return { id, list: sira.map((x, i) => ({ kind: x.k, side: plan.sides[i % plan.sides.length] })) };
  },
  turNe() { return this.raid?.state === 'raid' && this.raid.tur ? TUR[this.raid.tur] : null; },
  menzilCarpan() { return this.turNe()?.menzil || 1; },
  // savaş bitti: türün ek ödülü
  turOdul(R, reward, kirik) {
    const T = TUR[R.tur]; if (!T || kirik) return; const e = this.eco, ek = Math.round(reward * (T.odul - 1)), od = { konserve: ek };
    if (R.tur === 'soygun' && !R.stolen) od.anahtar = 2; if (R.tur === 'dev') od.parca = 4; if (R.tur === 'kusat') od.h60 = 1;
    e.give(od); const S = (e.w.stats.tur ??= {}); S[R.tur] = (S[R.tur] || 0) + 1;
    setTimeout(() => this.ui.toast(`${T.ikon} ${T.ad} püskürtüldü!`, `Ek ödül: ${ek} konserve${od.anahtar ? ', 2 anahtar' : ''}${od.parca ? ', 4 kahraman parçası' : ''}${od.h60 ? ', 1 saat hızlandırma' : ''}`, T.img), 2600);
  },
};
