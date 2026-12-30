// Fundo em canvas 2D: bolhinhas subindo e bandeirinhas caindo, como as da foto.
const FLAGS = ['#f2c14e', '#1e9e8a', '#ff7a59', '#2f6fd6', '#17090c'];

export class Party {
  constructor(canvas) {
    this.canvas = canvas;
    this.g = canvas.getContext('2d');
    this.bubbles = Array.from({ length: 46 }, () => this.bubble(Math.random()));
    this.flags = [];
    this.rain = 0;
  }

  bubble(y = 1.05) { return { x: Math.random(), y, r: 1.5 + Math.random() ** 3 * 9, v: 0.03 + Math.random() * 0.07, p: Math.random() * 6 }; }

  flag(x, y, vx, vy) {
    if (this.flags.length < 260) this.flags.push({ x, y, vx, vy, s: 9 + Math.random() * 13, a: Math.random() * 6, spin: (Math.random() - 0.5) * 4, flip: Math.random() * 6, color: FLAGS[Math.floor(Math.random() * FLAGS.length)] });
  }

  /** Estouro de bandeirinhas a partir de um ponto da página. */
  burst(x, y, n = 40) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 120 + Math.random() * 420;
      this.flag(x, y, Math.cos(a) * v, Math.sin(a) * v - 220);
    }
  }

  step(dt, fizz = 1) {
    const { g, canvas } = this;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = innerWidth;
    const h = innerHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    g.lineWidth = 1.2;
    this.bubbles.forEach((b, i) => {
      b.y -= b.v * dt * fizz;
      if (b.y < -0.05) this.bubbles[i] = this.bubble();
      const x = b.x * w + Math.sin(b.y * 14 + b.p) * 9;
      g.beginPath();
      g.arc(x, b.y * h, b.r, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255,214,140,.16)';
      g.strokeStyle = 'rgba(255,236,200,.5)';
      g.fill();
      g.stroke();
    });
    if (this.rain && Math.random() < dt * this.rain) this.flag(Math.random() * w, -30, (Math.random() - 0.5) * 60, 60 + Math.random() * 60);
    this.flags = this.flags.filter((f) => f.y < h + 40);
    for (const f of this.flags) {
      const drag = Math.exp(-1.5 * dt);
      f.vx = f.vx * drag + Math.sin(f.flip) * 30 * dt;
      f.vy = f.vy * drag + 190 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.a += f.spin * dt;
      f.flip += 3 * dt;
      g.save();
      g.translate(f.x, f.y);
      g.rotate(f.a);
      g.scale(0.35 + 0.65 * Math.abs(Math.cos(f.flip)), 1);
      g.fillStyle = f.color;
      g.beginPath();
      // Bandeirinha de festa: retângulo com o corte em V embaixo.
      g.moveTo(-f.s / 2, -f.s * 0.7);
      g.lineTo(f.s / 2, -f.s * 0.7);
      g.lineTo(f.s / 2, f.s * 0.7);
      g.lineTo(0, f.s * 0.25);
      g.lineTo(-f.s / 2, f.s * 0.7);
      g.fill();
      g.restore();
    }
  }
}
