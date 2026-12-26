// v153: Büyük Eserler sayfası (Panels'e karışır)
import { RES } from './data.js?v=170';
import { ESER, ESER_MAX, GOSTERI } from './eserler.js?v=170';

const say = (n) => Math.floor(n).toLocaleString('tr-TR'), kisa = (v) => v >= 1e6 ? (v / 1e6).toFixed(1).replace('.0', '').replace('.', ',') + 'M' : v >= 1e4 ? Math.round(v / 1000) + 'B' : say(v);
export const EserSayfa = {
  vEser(id) { return id && ESER[id] ? this.vEserTek(id) : this.vEserler(); },
  vEserler() {
    const e = this.eco;
    return ['🏛 Büyük Eserler', `<img class="es-sahne" src="img/sahne-eserler.jpg" alt=""><p class="desc">Biriken ürün ve konservenle dev eserler yap. Her biri krallığının bir kuralını kalıcı olarak değiştirir.</p><div class="es-liste">${Object.entries(ESER).map(([id, E]) => {
      const lv = e.eserLv(id), ac = e.eserAcik(id), o = lv >= ESER_MAX ? 1 : e.eserOran(id);
      return `<button class="es-kart ${ac ? '' : 'kilitli'}" data-act="eser-ac" data-arg="${id}"><img src="img/m3/eser-${id}.webp" alt=""><span><b>${E.ad}</b><small>${E.kisa}</small>${ac ? `<i class="pbar"><i style="width:${o * 100}%"></i></i>` : ''}</span><em>${!ac ? `🔒 ${E.kale}. kale` : lv >= ESER_MAX ? 'Tamam' : `${lv}/${ESER_MAX}`}</em></button>`; }).join('')}</div>`];
  },
  vEserTek(id) {
    const e = this.eco, E = ESER[id], lv = e.eserLv(id), ac = e.eserAcik(id);
    let h = `<div class="es-ust"><img src="img/m3/eser-${id}.webp" alt=""><div><b>${lv ? `${lv}. aşama` : 'Henüz başlanmadı'}</b><small>${E.kisa}</small><div class="es-nk">${Array.from({ length: ESER_MAX }, (_, i) => `<i class="${i < lv ? 'dolu' : ''}"></i>`).join('')}</div></div></div>`;
    if (!ac) return [`${E.ikon} ${E.ad}`, h + `<div class="sec"><b>🔒 ${E.kale}. kalede açılır</b><small>Tamamlanınca: ${E.etki(1)}.</small></div>`];
    h += `<div class="sec es-etki">${lv ? `<div><small>Şimdi</small><b>${E.etki(lv)}</b></div>` : ''}${lv < ESER_MAX ? `<div class="sonra"><small>${lv ? 'Sonraki aşama' : 'İlk aşama bitince'}</small><b>${E.etki(lv + 1)}</b></div>` : ''}</div>`;
    if (lv) h += this.eserOzel(id);
    const N = e.eserIhtiyac(id); if (!N) return [`${E.ikon} ${E.ad}`, h + '<div class="sec"><b>👑 Eser tamamlandı</b><small>Altın süsleriyle krallığının gururu.</small></div>'];
    const top = Object.keys(N.need).some((k) => e.eserVerilir(id, k) > 0);
    h += `<div class="sec"><b>${lv + 1}. aşamanın malzemesi</b><div class="es-mal">${Object.entries(N.need).map(([k, v]) => { const g = Math.min(v, N.ver[k] || 0), son = g >= v, var1 = Math.floor(e.res[k] || 0), verir = e.eserVerilir(id, k, true);
      return `<div class="es-m ${son ? 'tam' : ''}"><img src="${RES[k].img}" alt=""><div><span><b>${RES[k].ad}</b><em>${kisa(g)} / ${kisa(v)}</em></span><i class="pbar"><i style="width:${g / v * 100}%"></i></i><small>${son ? 'Tamam' : `Elinde ${kisa(var1)}`}${!son && !['konserve', 'odun', 'tas'].includes(k) && !N.degis ? ` <button class="es-degis" data-act="eser-degis" data-arg="${id}:${k}">Değiştir</button>` : ''}</small></div>${son ? '<b class="es-ok">✓</b>' : `<button class="btn kucuk2 ikincil" data-act="eser-ver" data-arg="${id}:${k}" ${verir > 0 ? '' : 'disabled'} aria-label="${RES[k].ad} ver">Ver<small>${kisa(verir)}</small></button>`}</div>`; }).join('')}</div>
      <button class="btn buyuk" data-act="eser-ver" data-arg="${id}" ${top ? '' : 'disabled'}>${top ? '📦 Fazla olanların hepsini ver' : 'Şu an fazlan yok'}</button><small class="es-not">Siparişlerin istediği ürün, deponun beşte biri ve konservenin yarısı sende kalır.</small>
      <button class="es-oto ${e.w.eserOto === id ? 'acik' : ''}" data-act="eser-oto" data-arg="${id}" aria-pressed="${e.w.eserOto === id}"><i></i><span><b>Taşan ürün kendiliğinden buraya gelsin</b><small>Deponun %80'ini geçen ürün dakikada bir eklenir</small></span></button></div>`;
    return [`${E.ikon} ${E.ad}`, h];
  },
  // eserin kendi düğmeleri
  eserOzel(id) {
    const e = this.eco, now = Date.now(), l = e.eserLv(id);
    if (id === 'ambar') { const A = e.w.ambarSat, k = !e.w.ambarKapali; return `<div class="sec"><button class="es-oto ${k ? 'acik' : ''}" data-act="ambar-ac" aria-pressed="${k}"><i></i><span><b>Taşan ürünü sat</b><small>${A?.n ? `Bugün ${kisa(A.n)} konserve kazandırdı` : 'Depo dolunca çalışır'}</small></span></button></div>`; }
    if (id === 'fener') { const L = e.gelecekSaldiri?.(1 + Math.ceil(l / 2)) || [], hak = e.ertelemeHak(now); return `<div class="sec"><b>Ufuktaki saldırılar</b><div class="es-ufuk">${L.map((x, i) => `<div><i>${i ? `${i + 1}.` : 'Sıradaki'}</i>${x.img ? `<img src="${x.img}" alt="">` : ''}<b>${x.ad}</b><small>${x.not}</small></div>`).join('')}</div><button class="btn" data-act="saldiri-ertele" ${hak > 0 ? '' : 'disabled'}>⏳ ${hak > 0 ? `Saldırıyı ${10 + 2 * l} dk ertele (${hak} hak)` : 'Bugünkü hakkın bitti'}</button></div>`; }
    if (id === 'tiyatro') { const g = e.gosteri(now), y = Math.round((.1 + .02 * l) * 100); return `<div class="sec"><b>${g ? 'Bugünün gösterisi' : 'Bugünün gösterisini seç'}</b><div class="es-gos">${Object.entries(GOSTERI).map(([k, G]) => `<button class="${g === k ? 'secili' : ''}" data-act="gosteri" data-arg="${k}" ${g ? 'disabled' : ''}><span>${G.ikon}</span><b>${G.ad}</b><small>%${y} ${G.yazi}</small></button>`).join('')}</div><small>${g ? 'Yarın yeniden seçersin.' : 'Gece yarısına kadar sürer.'}</small></div>`; }
    return '';
  },
};
