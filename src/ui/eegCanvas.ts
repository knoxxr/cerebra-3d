/**
 * Real-time EEG Brainwave Oscilloscope Renderer
 * Synthesizes realistic multi-harmonic cortical oscillations (Theta/Alpha/Beta/Gamma)
 * synchronized to the active neural pathway or emotional state.
 */
export class EEGOscilloscope {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private rafId = 0;
  private phase = 0;
  private hz = 14;
  private amplitude = 0.7;
  private color = '#38bdf8';
  private secondaryColor = '#e8c47a';
  private playing = true;
  private lastTime = performance.now();

  public attach(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.resize();
    if (!this.rafId) {
      this.lastTime = performance.now();
      this.loop(this.lastTime);
    }
  }

  public detach(): void {
    this.canvas = null;
    this.ctx = null;
  }

  public configure(opts: {
    hz: number;
    amplitude: number;
    color: string;
    secondaryColor: string;
  }): void {
    this.hz = opts.hz;
    this.amplitude = opts.amplitude;
    this.color = opts.color;
    this.secondaryColor = opts.secondaryColor;
  }

  public setPlaying(playing: boolean): void {
    this.playing = playing;
  }

  private resize(): void {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(220, Math.floor(rect.width || 280));
    const h = Math.max(56, Math.floor(rect.height || 64));
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
  }

  private loop = (now: number): void => {
    this.rafId = requestAnimationFrame(this.loop);
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    if (!this.canvas || !this.ctx) return;
    if (this.playing) {
      this.phase += dt * (1.8 + this.hz * 0.14);
    }

    this.resize();
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const midY = h * 0.5;

    ctx.clearRect(0, 0, w, h);

    // Subtle baseline reference
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(w, midY);
    ctx.stroke();

    // Secondary harmonic channel (subtle ghost wave)
    ctx.save();
    ctx.beginPath();
    const freqNorm = 0.015 + this.hz * 0.0014;
    for (let x = 0; x <= w; x += 2) {
      const env = Math.sin((x / w) * Math.PI);
      const y =
        midY +
        (Math.sin(x * freqNorm * 0.65 - this.phase * 0.8) * 0.55 +
          Math.sin(x * freqNorm * 1.45 - this.phase * 1.35) * 0.25) *
          (h * 0.26 * this.amplitude) *
          (0.35 + 0.65 * env);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = this.secondaryColor;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    // Primary EEG trace with soft glow
    ctx.save();
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, 'rgba(255,255,255,0.08)');
    grad.addColorStop(0.2, this.color);
    grad.addColorStop(0.8, this.secondaryColor);
    grad.addColorStop(1, 'rgba(255,255,255,0.08)');

    ctx.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const env = Math.sin((x / w) * Math.PI);
      const t = x * freqNorm - this.phase;
      const harmonic =
        Math.sin(t) * 0.58 +
        Math.sin(t * 2.13 + 0.8) * 0.26 +
        Math.sin(t * 3.7 - 0.5) * 0.16;
      const y = midY + harmonic * (h * 0.36 * this.amplitude) * (0.25 + 0.75 * env);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.0;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.restore();
  };
}
