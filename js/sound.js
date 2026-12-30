// Sons sintetizados: rolha, espuma, taças e "Auld Lang Syne" (tradicional) em caixinha de música.
const N = { G4: 392, A4: 440, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880 };
const TUNE = 'G4:1 C5:1.5 C5:.5 C5:1 E5:1 D5:1.5 C5:.5 D5:1 E5:1 C5:1.5 C5:.5 E5:1 G5:1 A5:3 A5:1 G5:1.5 E5:.5 E5:1 C5:1 D5:1.5 C5:.5 D5:1 E5:1 C5:1.5 A4:.5 A4:1 G4:1 C5:3'
  .split(' ').map((s) => { const [n, b] = s.split(':'); return [N[n], Number(b)]; });
const BEAT = 0.56;

export class Sound {
  constructor() { this.on = true; }

  unlock() {
    if (!this.ctx) {
      const ctx = this.ctx = new AudioContext();
      this.out = ctx.createGain();
      this.out.gain.value = this.on ? 0.8 : 0;
      this.out.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
      this.noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  }

  toggle() {
    this.on = !this.on;
    if (this.ctx) this.out.gain.setTargetAtTime(this.on ? 0.8 : 0, this.ctx.currentTime, 0.05);
    return this.on;
  }

  hiss(type, from, to, peak, attack, decay, delay = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    src.buffer = this.noise;
    f.type = type;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + attack + decay);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    src.connect(f).connect(g).connect(this.out);
    src.start(t, Math.random());
    src.stop(t + attack + decay + 0.05);
  }

  tone(hz, peak, decay, delay = 0, partials = [[1, 1], [3.01, 0.2]]) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    for (const [ratio, level] of partials) {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.frequency.value = hz * ratio;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak * level, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay / Math.sqrt(ratio));
      o.connect(g).connect(this.out);
      o.start(t);
      o.stop(t + decay + 0.05);
    }
  }

  fizz() { this.hiss('highpass', 5000, 7000, 0.05, 0.02, 0.12); }
  pop() {
    this.tone(170, 0.8, 0.14, 0, [[1, 1], [2.1, 0.5]]);
    this.hiss('lowpass', 2600, 200, 0.9, 0.002, 0.14);
    this.hiss('highpass', 3000, 6500, 0.22, 0.08, 3);
  }
  clink(i = 0) { this.tone(1900 + i * 210, 0.16, 1.5, 0, [[1, 1], [1.51, 0.6], [2.63, 0.35]]); this.tone(2350 + i * 210, 0.1, 1.2, 0.05); }
  tune() {
    let at = 0.1;
    for (const [hz, beats] of TUNE) {
      this.tone(hz, 0.13, 1.7, at);
      if (beats >= 1) this.tone(hz / 2, 0.05, 1.4, at);
      at += beats * BEAT;
    }
  }
}
