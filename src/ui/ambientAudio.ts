/**
 * Pure Web Audio API Harmonic Neural Soundscape
 * Muted by default; when enabled by the user, creates a soft, contemplative harmonic resonance
 * tuned to the active emotion or cognitive pathway.
 */
export class NeuralSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private osc3: OscillatorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private enabled = false;

  // Curated gentle harmonic root frequencies (Hz) for emotional moods
  private static readonly MOOD_CHORDS: Record<string, [number, number, number]> = {
    joy: [261.63, 329.63, 392.0],      // C major luminous
    anger: [146.83, 220.0, 233.08],    // D minor tension
    sorrow: [196.0, 233.08, 293.66],   // G minor deep contemplative
    pleasure: [220.0, 277.18, 329.63], // A major warm serene
    love: [246.94, 311.13, 369.99],    // B major gentle radiance
    awe: [174.61, 261.63, 329.63],     // F major7 expansive
    default: [196.0, 293.66, 392.0],   // Open fifth neutral observatory
  };

  public toggle(): boolean {
    if (!this.enabled) {
      this.start();
    } else {
      this.stop();
    }
    return this.enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private start(): void {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 680;
      this.filter.Q.value = 0.8;

      this.filter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.osc1 = this.ctx.createOscillator();
      this.osc2 = this.ctx.createOscillator();
      this.osc3 = this.ctx.createOscillator();

      this.osc1.type = 'sine';
      this.osc2.type = 'triangle';
      this.osc3.type = 'sine';

      const g1 = this.ctx.createGain();
      const g2 = this.ctx.createGain();
      const g3 = this.ctx.createGain();
      g1.gain.value = 0.45;
      g2.gain.value = 0.22;
      g3.gain.value = 0.28;

      this.osc1.connect(g1).connect(this.filter);
      this.osc2.connect(g2).connect(this.filter);
      this.osc3.connect(g3).connect(this.filter);

      const chord = NeuralSoundscape.MOOD_CHORDS.default;
      this.osc1.frequency.value = chord[0];
      this.osc2.frequency.value = chord[1];
      this.osc3.frequency.value = chord[2];

      this.osc1.start();
      this.osc2.start();
      this.osc3.start();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0.055, this.ctx.currentTime, 0.55);
    }
    this.enabled = true;
  }

  private stop(): void {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.35);
    }
    this.enabled = false;
  }

  public setMood(key: string): void {
    if (!this.ctx || !this.osc1 || !this.osc2 || !this.osc3) return;
    const chord = NeuralSoundscape.MOOD_CHORDS[key] ?? NeuralSoundscape.MOOD_CHORDS.default;
    const now = this.ctx.currentTime;
    this.osc1.frequency.setTargetAtTime(chord[0], now, 0.7);
    this.osc2.frequency.setTargetAtTime(chord[1], now, 0.7);
    this.osc3.frequency.setTargetAtTime(chord[2], now, 0.7);
  }
}
