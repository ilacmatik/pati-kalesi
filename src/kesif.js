// v158: Keşif görevleri. İlk görevler bitince görev çubuğu yenilikleri tek tek gösterir. Sıkmasın diye:
// aynı anda bir tane; iki kez açılıp yapılmayan bir hafta kenara çekilir; biten bir daha gelmez.
export const KESIF = [
  { id: 'yol', t: 'Bir binanın yolunu seç', why: 'Hızlı mı üretsin, pahalı mı satsın?', acik: (e) => e.yolBekleyen().length > 0, ok: (e) => Object.keys(e.w.yol || {}).length > 0, r: { h5: 2 }, open: 'yollar' },
  { id: 'fetih', t: 'İlk bölgeni fethet', why: 'Haritayı aç, ordunu yolla', acik: (e) => e.w.castle >= 8 && !e.w.fetih?.yol, ok: (e) => e.bolgeSay >= 1, r: { h60: 1 }, open: 'fetih' },
  { id: 'hedef', t: 'Aile hedefine katıl', why: 'Payının %10\'unu yap, sandığa hak kazan', acik: (e) => e.cevrimici && e.w.castle >= 3, ok: (e) => e.cevrimici && e.hedefPay() >= 10, r: { anahtar: 1 }, open: 'aile' },
  { id: 'sovalye', t: 'Şövalye Kedi eğit', why: 'Kışlada, kapının en sağlam askeri', acik: (e) => e.w.castle >= 26 && e.done('kisla').length > 0, ok: (e) => (e.army.sovalye || 0) > 0, r: { h5: 3 }, git: 'kisla' },
  { id: 'cini', t: 'Çini Atölyesi kur', why: 'Krallığın en pahalı malı burada yapılır', acik: (e) => e.w.castle >= 28, ok: (e) => e.list('cini').length > 0, r: { h60: 1 }, open: 'insa', arg: 'cini' },
  { id: 'uc', t: 'Üç bölgen olsun', why: 'Her bölge ordu yerini 5 artırır', acik: (e) => e.bolgeSay >= 1 && !e.w.fetih?.yol, ok: (e) => e.bolgeSay >= 3, r: { anahtar: 1 }, open: 'fetih' },
];
const HAFTA = 7 * 864e5;
export const KesifEko = {
  kesifSira(now = Date.now()) {
    const K = (this.w.kesif ??= {}); let ilk = null;
    for (const q of KESIF) { const d = (K[q.id] ??= {}); if (d.al) continue; if (q.ok(this)) return { ...q, kesif: true, done: true }; if (!ilk && !(d.ara > now) && q.acik(this)) ilk = { ...q, kesif: true, done: false }; } return ilk;
  },
  kesifAc(id, now = Date.now()) { const d = ((this.w.kesif ??= {})[id] ??= {}); d.n = (d.n || 0) + 1; if (d.n >= 2) { d.n = 0; d.ara = now + HAFTA; } },
};
