// Küçük ses motoru: tüm sesler kodla üretilir (dosya yok)
export class Sfx {
  constructor() { this.ctx = null; this.muted = localStorage.getItem('pk_ses') === '0'; this.vol = +(localStorage.getItem('pk_vol') ?? .55); this.last = {}; }
  setVol(v) { this.vol = v; localStorage.setItem('pk_vol', v); if (this.master && !this.muted) this.master.gain.value = v; }
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.ctx = new AC(); this.master = this.ctx.createGain(); this.master.gain.value = this.muted ? 0 : this.vol; this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate * .5; this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }
  toggle() { this.muted = !this.muted; localStorage.setItem('pk_ses', this.muted ? '0' : '1'); if (this.master) this.master.gain.value = this.muted ? 0 : this.vol; return this.muted; }
  tone(f, dur, type = 'sine', vol = .3, f2 = null, delay = 0) {
    const c = this.ctx, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + .02);
  }
  noise(dur, vol, f, f2 = null, q = 1, type = 'bandpass', delay = 0) {
    const c = this.ctx, t = c.currentTime + delay, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(this.master); s.start(t); s.stop(t + dur + .02);
  }
  play(n, gap = .035) {
    if (!this.ctx || this.muted) return;
    const now = performance.now() / 1000; if (this.last[n] && now - this.last[n] < gap) return; this.last[n] = now;
    switch (n) {
      case 'swing': this.noise(.13, .35, 700, 3200, 1.2); break;
      case 'hit': this.tone(170, .11, 'triangle', .45, 55); this.noise(.05, .3, 2500, null, .8); break;
      case 'crit': this.tone(170, .12, 'triangle', .5, 50); this.tone(1200, .08, 'square', .08, 1800); this.noise(.07, .35, 3000, null, .8); break;
      case 'squeak': this.tone(1500, .07, 'sine', .14, 2300); this.tone(2100, .09, 'sine', .1, 1100, .06); break;
      case 'pop': this.noise(.12, .25, 400, 150, 1, 'lowpass'); break;
      case 'pickup': this.tone(620, .07, 'sine', .16, 1150); break;
      case 'drop': this.tone(420, .05, 'triangle', .14, 300); break;
      case 'coin': this.tone(1318, .05, 'square', .05); this.tone(1760, .09, 'square', .05, null, .045); break;
      case 'pay': this.tone(990, .04, 'square', .04); break;
      case 'build': [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .18, 'triangle', .22, null, i * .08)); this.noise(.3, .2, 300, 100, 1, 'lowpass'); break;
      case 'gate': this.noise(.12, .3, 260, 90, 1, 'lowpass'); this.tone(120, .08, 'triangle', .15, 70); break;
      case 'throw': this.noise(.09, .18, 1400, 600, 1); break;
      case 'yarn': this.tone(300, .08, 'sine', .2, 160); break;
      case 'happy': this.tone(880, .08, 'sine', .14, 1320); this.tone(1320, .1, 'sine', .12, 1760, .08); break;
      case 'wave': this.tone(392, .25, 'sawtooth', .07); this.tone(523, .4, 'sawtooth', .07, null, .22); break;
      case 'win': [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, .3, 'triangle', .22, null, i * .12)); break;
      case 'lose': [392, 330, 262, 196].forEach((f, i) => this.tone(f, .35, 'triangle', .2, null, i * .2)); break;
      case 'chop': this.noise(.06, .22, 900, 300, 2); this.tone(180, .05, 'triangle', .1, 120); break;
      case 'miyav': { const k = .9 + Math.random() * .25; this.tone(620 * k, .16, 'triangle', .16, 980 * k); this.tone(980 * k, .26, 'triangle', .14, 560 * k, .15); break; }
      case 'mir': for (let i = 0; i < 5; i++) this.tone(58 + Math.random() * 8, .09, 'sawtooth', .05, 46, i * .11); break;
      case 'em': this.tone(330, .07, 'sine', .1, 210); this.noise(.05, .08, 900, 400, 1); break;
      case 'kukre': this.tone(130, .8, 'sawtooth', .22, 52); this.tone(88, .95, 'square', .12, 40, .05); this.noise(.8, .22, 500, 160, .7); break;
      case 'su': this.noise(.35, .16, 1400, 500, .8); break;
      case 'moo': this.tone(180, .5, 'sawtooth', .05, 140); this.tone(150, .45, 'triangle', .1, 120, .05); break;
      case 'duduk': for (const [f, d, u] of [[466, 0, .34], [466, .46, .95]]) { this.tone(f, u, 'triangle', .16, null, d); this.tone(f * 1.26, u, 'triangle', .12, null, d); this.tone(f * 1.5, u, 'sine', .1, null, d); this.noise(u, .07, 1800, 1200, 1, 'bandpass', d); } break; // tren düdüğü
      case 'cuf': this.noise(.11, .09, 520, 180, 1, 'lowpass'); break;
      case 'cart': [0, .18, .36].forEach((d) => this.noise(.07, .14, 700, 300, 2, 'bandpass', d)); this.tone(880, .25, 'sine', .06, null, .4); break;
      case 'collect': this.tone(784, .06, 'sine', .14, 1175); this.tone(1175, .08, 'sine', .1, 1568, .05); break;
      case 'levelup': [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => this.tone(f, .28, 'triangle', .2, null, i * .09)); this.noise(.6, .08, 4000, 8000, .5, 'highpass', .3); break;
      case 'bark': this.tone(420, .07, 'square', .08, 260); this.tone(380, .09, 'square', .07, 220, .11); this.noise(.08, .12, 900, 400, 1.5); break;
      case 'full': this.tone(220, .1, 'square', .06); break;
    }
  }
}
