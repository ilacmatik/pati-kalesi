// v151: 5 yıldızdan sonrası. Fazla parça Efsane rütbesine, başka kahramana ya da işe yarar eşyaya gider; anahtarla istenen kahramanın parçası alınır.
import { HEROES } from './data.js?v=160';

export const EFS = { max: 30, per: .05, need: (l) => 60 + 15 * l, anahtar: 2, secme: 10, aktarVer: 20, aktarAl: 10 };
export const PARCA_TAKAS = { hiz: { ver: 20, al: { h60: 1 }, ad: '1 saat hızlandırma', img: 'img/i-hizlan.png' }, sofra: { ver: 40, al: { sofra: 1 }, ad: '1 Kral Sofrası', img: 'img/r-sofra.png' } };
export const EfsaneEko = {
  efs(id) { return (this.w.efs || {})[id] || 0; },
  efsMul(id) { return 1 + EFS.per * this.efs(id); },
  efsNeed(id) { return this.star(id) < 5 || this.efs(id) >= EFS.max ? null : EFS.need(this.efs(id)); },
  canEfs(id) { const n = this.efsNeed(id); if (n == null) return { ok: false, why: this.star(id) < 5 ? 'Önce 5 yıldız olmalı' : 'En yüksek rütbe!' }; return this.shards(id) >= n ? { ok: true, n } : { ok: false, why: `${n - this.shards(id)} parça daha gerekli`, n }; },
  upEfs(id) { const c = this.canEfs(id); if (!c.ok) return c; this.w.shards[id] -= c.n; (this.w.efs ??= {})[id] = this.efs(id) + 1; this.gainXp(25); return { ok: true, lv: this.w.efs[id] }; },
  // 5 yıldızlı kahramanların elde duran parçaları
  fazlaParca(haric) { return Object.keys(HEROES).reduce((a, id) => a + (id !== haric && this.star(id) >= 5 ? this.shards(id) : 0), 0); },
  parcaDus(n, haric) { if (this.fazlaParca(haric) < n) return false; while (n > 0) { const id = Object.keys(HEROES).filter((q) => q !== haric && this.star(q) >= 5).sort((a, b) => this.shards(b) - this.shards(a))[0], v = Math.min(n, Math.max(1, Math.ceil(this.shards(id) * .25)), this.shards(id)); this.w.shards[id] -= v; n -= v; } return true; },
  parcaAktar(id) { if (!this.heroLv(id)) return { ok: false, why: 'Önce kahramanı aç' }; if (!this.parcaDus(EFS.aktarVer, id)) return { ok: false, why: 'Yeterli fazla parça yok' }; this.addShard(id, EFS.aktarAl); return { ok: true, n: EFS.aktarAl }; },
  parcaTakas(k) { const T = PARCA_TAKAS[k]; if (!T) return { ok: false }; if (T.al.sofra && (this.res.sofra || 0) + 1 > this.capOf('sofra')) return { ok: false, why: 'Kral Sofrası deposu dolu' }; if (!this.parcaDus(T.ver)) return { ok: false, why: 'Yeterli fazla parça yok' }; return { ok: true, got: this.give(T.al) }; },
  secmeSandik(id) { if (!this.heroAcik(id)) return { ok: false, why: 'Bu kahraman daha gelmedi' }; if (this.item('anahtar') < EFS.anahtar) return { ok: false, why: `${EFS.anahtar} anahtar gerekli` }; this.w.items.anahtar -= EFS.anahtar; this.addShard(id, EFS.secme); this.w.stats.gacha = (this.w.stats.gacha || 0) + EFS.anahtar; return { ok: true, n: EFS.secme }; },
  // bütün anahtarlarla sandık aç: { kahraman: parça }
  topluSandik(now) { const T = {}; let n = 0; while (n < 200 && this.item('anahtar') > 0) { const r = this.openGacha(now, true); if (!r.ok) break; T[r.id] = (T[r.id] || 0) + r.n; n++; } return { n, T }; },
};
