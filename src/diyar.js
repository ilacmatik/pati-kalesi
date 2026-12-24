// v153: Diyarlar: Yeni Krallık kurarken nerede hüküm süreceğini seç. Her diyarın iklimi, üretimi ve düşmanı başka.
// w.diyar: şu anki diyar. prestige.hatira: 10. kaleye ulaşıp devredilen diyarların kalıcı bonusu.
export const HATIRA_KALE = 10;
export const DIYAR = {
  ova: { ad: 'Yeşil Ova', ikon: '🌱', renk: '#4c8a2c', yazi: 'Bildiğin krallık: dört mevsim, her düşmandan biraz.', kural: ['Mevsimler sırayla döner', 'Üretimde fark yok'], pati: 1, tech: {}, hatira: { ad: 'Ova sancağı', yazi: 'asker gücü +%10', tech: { saldiri: .1, zirh: .1 } } },
  kar: { ad: 'Kar Diyarı', ikon: '❄', renk: '#3f7fb8', mevsim: 'kis', yazi: 'Hiç bitmeyen kış. Ormanı ve madeni zengin, toprağı donmuş.', kural: ['Odun, taş ve demir %30 hızlı', 'Tarlalar %25 yavaş', 'Devler ve sisli akınlar sık gelir'], pati: 1.3, tech: { orman: .3, maden: .3 }, tarla: .75, tur: ['dev', 'sis', 'kusat'], hatira: { ad: 'Kar tanesi', yazi: 'odun ve maden +%10', tech: { orman: .1, maden: .1 } } },
  col: { ad: 'Çöl Diyarı', ikon: '☀', renk: '#b9781a', mevsim: 'yaz', yazi: 'Kervan yollarının kalbi. Her şey iyi satılır, ağaç az bulunur.', kural: ['Bütün satışlar %30 kârlı', 'Odun %30 yavaş', 'Büyük soygun ve şimşek akını sık gelir'], pati: 1.3, tech: { ticaret: .3, orman: -.3 }, tur: ['soygun', 'simsek', 'soygun', 'kusat'], hatira: { ad: 'Çöl incisi', yazi: 'satışlar +%10', tech: { ticaret: .1 } } },
  ada: { ad: 'Ada Diyarı', ikon: '⛵', renk: '#1f8a92', yazi: 'Dört yanı deniz. Balık ve süt bol, maden kıt.', kural: ['Balık ve süt %40 hızlı', 'Taş ve demir %25 yavaş', 'Düşmanın çoğu gökten gelir'], pati: 1.3, tech: { tarim: .4, maden: -.25 }, tur: ['gok', 'gok', 'simsek'], hatira: { ad: 'Deniz kabuğu', yazi: 'balık ve süt +%10', tech: { tarim: .1 } } },
};
export const DiyarEko = {
  get diyar() { return DIYAR[this.w.diyar] ? this.w.diyar : 'ova'; },
  diyarTech(t) { let v = DIYAR[this.diyar].tech[t] || 0; const H = this.w.prestige?.hatira; if (H) for (const id in H) v += DIYAR[id]?.hatira.tech[t] || 0; return v; },
  hatiraVar(id) { return !!this.w.prestige?.hatira?.[id]; },
};
