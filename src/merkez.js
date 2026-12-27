// v175: mahallelerin ortasındaki merkez binalar: çevresindekilerden uzun, büyük ve başka biçimde
import { P, S, C, B, K, T, Cap, COL } from './models.js?v=175';
const PI = Math.PI, TAS = 0xcfc3a8, TAS2 = 0xb3a78d, AH = 0x9a6236, AH2 = 0x7a4e2a, CAM = 0xffe08a;
const pencere = (p, x, y, z, w = .34, h = .46, a = 0) => p.push(P(B(w + .1, h + .1, .05), 0xf5efe2, [x, y, z], [0, a, 0]), P(B(w, h, .07), CAM, [x, y, z], [0, a, 0]));
const kapi = (p, y, z, w = .7, h = 1.0) => p.push(P(B(w + .18, h + .1, .06), 0xf5efe2, [0, y + h / 2, z]), P(C((w + .18) / 2, (w + .18) / 2, .06, 16), 0xf5efe2, [0, y + h, z], [PI / 2, 0, 0]), P(B(w, h, .08), 0x6b4122, [0, y + h / 2, z + .01]), P(C(w / 2, w / 2, .08, 16), 0x6b4122, [0, y + h, z + .01], [PI / 2, 0, 0]), P(S(.05, 6, 4), COL.gold, [w * .28, y + h * .5, z + .07]));
export const MERKEZ_BINA = {
  // Kereste Atölyesi: taş zemin katlı, kuleli hızar evi; önünde dev testere, yanında su çarkı
  kereste(lv) {
    const p = [P(B(3.3, .16, 2.7), TAS2, [0, .08, 0]), P(B(2.3, 1.15, 1.7), TAS, [-.1, .72, -.25]), P(B(2.55, .14, 1.95), AH2, [-.1, 1.36, -.25]), P(B(2.2, 1.05, 1.6), 0xc08a50, [-.1, 1.95, -.25])];
    for (let i = 0; i < 6; i++) p.push(P(B(.09, 1.05, .06), AH2, [-1.15 + i * .42, 1.95, .57]));
    for (const s of [-1, 1]) p.push(P(B(2.7, .14, 1.5), 0x4f8a35, [-.1, 2.86, -.25 + s * .56], [s * .82, 0, 0])); p.push(P(B(2.76, .16, .2), 0x3d6d28, [-.1, 3.4, -.25]));
    for (const s of [-1, 1]) p.push(P(K(1.0, 1.05, 4), 0xb57a42, [-.1 + s * .62, 2.95, -.25], [0, PI / 4, 0], [.55, 1, .8]));
    // köşe kulesi ve bayrak
    p.push(P(C(.46, .54, 3.5, 12), 0xb57a42, [.98, 1.85, -.85]), P(C(.56, .56, .12, 12), AH2, [.98, 3.0, -.85]), P(K(.72, 1.15, 12), 0x3d6d28, [.98, 4.15, -.85]), P(S(.1, 8, 6), COL.gold, [.98, 4.76, -.85])); pencere(p, .98, 2.5, -.36, .24, .36);
    kapi(p, .16, .62, .62, .72); pencere(p, -.85, .85, .62); pencere(p, -.7, 2.02, .57); pencere(p, .3, 2.02, .57);
    // dev testere: işaret gibi çatının önünde
    p.push(P(C(.62, .62, .07, 26), 0xdfe5ec, [-.2, 2.78, .82], [PI / 2, 0, 0]), P(C(.15, .15, .12, 12), COL.gold, [-.2, 2.78, .85], [PI / 2, 0, 0])); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; p.push(P(K(.1, .17, 4), 0xc3cbd5, [-.2 + Math.cos(a) * .67, 2.78 + Math.sin(a) * .67, .82], [0, 0, a - PI / 2 + .35], [1, 1, .35])); }
    // su çarkı
    p.push(P(T(.74, .07, 6, 22), AH, [-1.45, .92, -.3], [0, PI / 2, 0]), P(T(.74, .07, 6, 22), AH, [-1.72, .92, -.3], [0, PI / 2, 0]), P(C(.1, .1, .5, 8), AH2, [-1.55, .92, -.3], [0, 0, PI / 2])); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; p.push(P(B(.34, .06, .3), 0xb57a42, [-1.58, .92 + Math.sin(a) * .74, -.3 + Math.cos(a) * .74], [-a, 0, 0]), P(B(.05, .74, .06), AH2, [-1.58, .92 + Math.sin(a) * .37, -.3 + Math.cos(a) * .37], [PI / 2 - a, 0, 0])); }
    // tomruk ve kalas yığını
    for (let i = 0; i < 6; i++) { const r = i < 3 ? 0 : i < 5 ? 1 : 2, x = 1.05 + (i - [0, 3, 5][r]) * .3 + r * .15; p.push(P(C(.15, .15, 1.0, 9), AH2, [x, .3 + r * .26, .72], [PI / 2, 0, 0]), P(C(.115, .115, 1.02, 9), 0xe8c48a, [x, .3 + r * .26, .72], [PI / 2, 0, 0])); }
    for (let i = 0; i < 3 + lv; i++) p.push(P(B(.95, .08, .2), 0xe2b77a, [-1.05, .2 + Math.floor(i / 2) * .09, .92 + (i % 2) * .23])); return p;
  },
  // Arıcı: dev sepet kovan, çevresinde küçük kovanlar ve arılar
  arici(lv) {
    const p = [P(C(1.75, 1.85, .16, 24), TAS2, [0, .08, 0]), P(C(1.45, 1.5, .2, 24), AH, [0, .24, 0])], R = [1.16, 1.24, 1.24, 1.17, 1.04, .86, .62, .34];
    R.forEach((r, i) => p.push(P(T(r - .17, .235, 8, 26), i % 2 ? 0xe2a52e : 0xf3c04a, [0, .54 + i * .37, 0], [PI / 2, 0, 0]), P(C(r - .15, r - .15, .36, 18), 0xd9962a, [0, .54 + i * .37, 0])));
    p.push(P(S(.24, 12, 9), 0xf3c04a, [0, 3.4, 0]), P(C(.03, .03, .5, 6), AH2, [0, 3.75, 0]), P(S(.17, 10, 8), 0xffd84a, [0, 4.05, 0], [0, 0, 0], [1.35, 1, 1]), P(B(.06, .3, .3), 0x3a2a1a, [0, 4.05, 0]), P(S(.14, 8, 6), 0xffffff, [-.05, 4.2, .15], [.5, 0, 0], [.8, .25, 1.3]), P(S(.14, 8, 6), 0xffffff, [-.05, 4.2, -.15], [-.5, 0, 0], [.8, .25, 1.3]));
    // kapı, bal damlası, pencereler
    p.push(P(C(.46, .46, .2, 18), 0xfff3d0, [0, .9, 1.2], [PI / 2, 0, 0]), P(B(.92, .6, .2), 0xfff3d0, [0, .6, 1.2]), P(C(.36, .36, .22, 18), 0x6b4122, [0, .9, 1.21], [PI / 2, 0, 0]), P(B(.72, .56, .22), 0x6b4122, [0, .62, 1.21]), P(S(.05, 6, 4), COL.gold, [.2, .75, 1.34]));
    for (const s of [-1, 1]) p.push(P(C(.2, .2, .16, 6), 0xffe9a0, [s * .52, 2.0, 1.02], [PI / 2, 0, s * .1]), P(C(.27, .27, .1, 6), AH, [s * .52, 2.0, 1.0], [PI / 2, 0, s * .1]));
    for (const [x, y, z, h] of [[-.25, 2.75, .82, .45], [.1, 2.62, .9, .7], [.42, 2.78, .78, .4]]) p.push(P(Cap(.1, h), 0xff9d1e, [x, y - h * .2, z]));
    for (const [x, z] of [[-1.5, .75], [1.5, .75], [-1.55, -.5], [1.55, -.5]].slice(0, 2 + Math.min(2, lv))) p.push(P(B(.5, .1, .5), AH2, [x, .2, z]), P(B(.44, .26, .44), 0xffffff, [x, .38, z]), P(B(.44, .22, .44), 0xf2c14e, [x, .62, z]), P(B(.52, .07, .52), AH2, [x, .76, z]), P(B(.16, .04, .03), 0x3a2a1a, [x, .3, z + .23]));
    for (let i = 0; i < 7; i++) { const a = i * 1.7, y = 1.3 + (i % 4) * .6, r = 1.55 + (i % 2) * .15; p.push(P(S(.075, 7, 5), 0xffd84a, [Math.cos(a) * r, y, Math.sin(a) * r], [0, -a, 0], [1, .9, 1.4]), P(S(.07, 6, 4), 0xffffff, [Math.cos(a) * r, y + .09, Math.sin(a) * r], [0, 0, 0], [1.6, .2, .7])); }
    return p;
  },
  // Yel Değirmeni: balkonlu yüksek taş kule, büyük beyaz kanatlar
  degirmen() {
    const p = [P(C(1.5, 1.6, .18, 20), TAS2, [0, .09, 0]), P(C(.92, 1.25, 1.5, 16), TAS, [0, .9, 0]), P(C(1.45, 1.3, .12, 18), AH, [0, 1.7, 0]), P(C(.66, .92, 2.1, 16), 0xf6ecd8, [0, 2.75, 0]), P(C(.78, .7, .16, 16), AH2, [0, 3.84, 0]), P(K(.92, 1.05, 16), 0xc4322c, [0, 4.42, 0]), P(S(.12, 8, 6), COL.gold, [0, 5.0, 0])];
    for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; p.push(P(C(.03, .03, .42, 5), 0xffffff, [Math.sin(a) * 1.38, 1.96, Math.cos(a) * 1.38])); } p.push(P(T(1.38, .035, 5, 28), 0xffffff, [0, 2.17, 0], [PI / 2, 0, 0]));
    for (let i = 0; i < 9; i++) { const a = i * 2.1, y = .4 + (i * .31) % 1.1; p.push(P(B(.32, .17, .06), i % 2 ? 0xdcd0b6 : 0xbdb094, [Math.sin(a) * (1.24 - y * .2), y, Math.cos(a) * (1.24 - y * .2)], [0, a, 0])); }
    kapi(p, .18, 1.16, .58, .72); pencere(p, 0, 2.45, .86, .3, .4);
    p.push(P(C(.13, .13, .5, 10), AH2, [0, 3.35, .85], [PI / 2, 0, 0]), P(S(.17, 10, 8), COL.gold, [0, 3.35, 1.14]));
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .45, s = Math.sin(a), c = Math.cos(a), q = (u, v) => [s * u + c * v, 3.35 + c * u - s * v, 1.08]; p.push(P(B(.08, 1.95, .06), AH2, q(.98, 0), [0, 0, -a]), P(B(.44, 1.45, .03), 0xfffaf0, q(1.18, .24), [0, 0, -a])); for (let k = 0; k < 5; k++) p.push(P(B(.46, .035, .05), AH, q(.55 + k * .32, .24), [0, 0, -a])); }
    for (const [x, z, h] of [[1.3, .8, .34], [1.5, .45, .3], [-1.35, .75, .32]]) p.push(P(S(.24, 9, 7), 0xe8d3a2, [x, h - .02, z], [0, 0, 0], [.9, 1.15, .8]), P(C(.08, .11, .1, 7), 0xc9a86a, [x, h + .26, z])); return p;
  },
  // Kahramanlar Salonu: iki katlı sütunlu saray, kırmızı kubbe ve altın kalkan
  salon() {
    const p = [P(B(3.5, .2, 2.9), TAS2, [0, .1, 0]), P(B(3.15, .2, 2.6), TAS, [0, .3, 0]), P(B(2.4, 1.6, 1.7), 0xf3e6cc, [0, 1.2, -.2]), P(B(2.85, .2, 2.2), COL.gold, [0, 2.1, -.05]), P(B(1.7, 1.0, 1.25), 0xf3e6cc, [0, 2.7, -.2]), P(B(1.95, .14, 1.5), COL.gold, [0, 3.25, -.2]), P(C(.78, .84, .28, 20), 0xf3e6cc, [0, 3.45, -.2]), P(S(.82, 18, 12), 0xc4242e, [0, 3.58, -.2], [0, 0, 0], [1, .95, 1]), P(T(.82, .06, 6, 24), COL.gold, [0, 3.62, -.2], [PI / 2, 0, 0]), P(C(.05, .07, .5, 7), COL.gold, [0, 4.55, -.2]), P(S(.12, 8, 6), COL.gold, [0, 4.82, -.2])];
    for (const x of [-1.2, -.72, .72, 1.2]) p.push(P(C(.12, .14, 1.6, 12), 0xffffff, [x, 1.2, .88]), P(B(.34, .1, .34), COL.gold, [x, 1.97, .88]), P(B(.34, .1, .34), TAS, [x, .43, .88]));
    kapi(p, .4, .68, .72, .9); for (const s of [-1, 1]) { pencere(p, s * .5, 2.7, .45, .28, .46); p.push(P(C(.4, .46, 2.9, 12), 0xf3e6cc, [s * 1.35, 1.65, -.85]), P(C(.52, .46, .16, 12), COL.gold, [s * 1.35, 3.1, -.85]), P(K(.6, 1.0, 12), 0xc4242e, [s * 1.35, 3.68, -.85]), P(S(.08, 7, 5), COL.gold, [s * 1.35, 4.2, -.85]), P(B(.36, .95, .05), 0xb81e2a, [s * .97, 1.3, .7]), P(B(.38, .07, .06), COL.gold, [s * .97, .85, .7])); }
    p.push(P(S(.36, 14, 10), COL.gold, [0, 2.25, 1.05], [0, 0, 0], [1, 1.15, .3]), P(S(.26, 14, 10), 0x2f5fc4, [0, 2.25, 1.1], [0, 0, 0], [1, 1.15, .3])); for (const s of [-1, 1]) p.push(P(B(.06, 1.0, .04), 0xe2e7ee, [0, 2.27, 1.03], [0, 0, s * .8]));
    p.push(P(B(1.1, .04, .8), 0xb81e2a, [0, .42, 1.0])); return p;
  },
  // Gözlemevi: denizdeki kayalıkta fener kulesi biçiminde; uzun iskeleyle kıyıya bağlı, dev dürbünü açık denize bakar
  gozlem(lv) {
    const p = [P(S(2.7, 14, 9), 0x8e8a80, [0, -.55, 0], [0, 0, 0], [1.1, .36, 1]), P(C(2.05, 2.35, .3, 18), 0xe3cf98, [0, .42, 0]), P(C(1.6, 1.75, .2, 18), TAS, [0, .62, 0])];
    for (let i = 0; i < 11; i++) { const a = i * .57 + .3; if (Math.cos(a) < -.86) continue; p.push(P(S(.5 + (i % 3) * .16, 6, 5), [0x9a958a, 0x7f7a70, 0xaaa598][i % 3], [Math.sin(a) * 2.5, .1, Math.cos(a) * 2.3], [i, i * 2, 0], [1.2, .8, 1])); }
    p.push(P(C(.92, 1.22, 2.7, 16), 0xf7f1e4, [0, 2.05, 0]), P(C(1.06, 1.14, .5, 16), 0x2f5fc4, [0, 1.75, 0]), P(C(.97, 1.03, .4, 16), 0x2f5fc4, [0, 2.85, 0]), P(C(1.42, 1.2, .16, 18), COL.gold, [0, 3.45, 0]), P(S(1.12, 18, 10), 0x2b3a86, [0, 3.52, 0], [0, 0, 0], [1, .95, 1]), P(T(1.12, .06, 6, 24), COL.gold, [0, 3.55, 0], [PI / 2, 0, 0]));
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; p.push(P(C(.03, .03, .4, 5), 0xffffff, [Math.sin(a) * 1.34, 3.72, Math.cos(a) * 1.34])); } p.push(P(T(1.34, .035, 5, 26), 0xffffff, [0, 3.92, 0], [PI / 2, 0, 0]));
    for (let i = 0; i < 7; i++) { const a = i * 1.9, y = 3.8 + (i % 3) * .26, r = 1.12 * Math.cos((y - 3.52) / 1.1) + .02; p.push(P(S(.07, 6, 4), 0xffe27a, [Math.sin(a) * r, y, Math.cos(a) * r])); }
    // açık denize bakan dürbün
    p.push(P(C(.2, .3, 1.9, 12), COL.gold, [.25, 4.35, .95], [1.15, 0, -.2]), P(C(.36, .33, .3, 14), 0x6b4122, [.42, 4.72, 1.8], [1.15, 0, -.2]), P(C(.3, .3, .05, 14), 0x8fe3ff, [.45, 4.79, 1.95], [1.15, 0, -.2]));
    kapi(p, .72, 1.12, .56, .7); pencere(p, 0, 2.35, 1.03, .3, .4); if (lv >= 3) p.push(P(S(.13, 8, 6), COL.gold, [0, 4.66, -.1]));
    // iskele: kıyıya kadar
    p.push(P(B(1.15, .1, 5.6), 0xb57a42, [0, .44, -4.6])); for (let i = 0; i < 14; i++) p.push(P(B(1.25, .05, .28), i % 2 ? 0xc79056 : 0xa86c38, [0, .51, -2.1 - i * .4])); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) p.push(P(C(.08, .1, 1.3, 7), AH2, [s * .6, .35, -2.3 - i * 1.6]), P(S(.1, 6, 4), COL.gold, [s * .6, 1.03, -2.3 - i * 1.6]));
    for (const s of [-1, 1]) p.push(P(B(.05, .05, 4.9), AH, [s * .6, .85, -4.7])); return p;
  },
};
export const MERKEZ_OLCEK = { anit: 1.38 }; // anıtın biçimi zaten kendine özgü, yalnız büyür
