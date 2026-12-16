// Web Audio API procedural lo-fi synth for energy charge & release
// Safely no-ops on environments without Web Audio (e.g. native without expo-av)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private subOsc: OscillatorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private masterGain: GainNode | null = null;
  private isCharging = false;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  startCharge(durationMs: number) {
    const ctx = this.getContext();
    if (!ctx) return;

    this.stopCharge(true);
    this.isCharging = true;

    const now = ctx.currentTime;
    const dur = durationMs / 1000;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.18, now + dur * 0.85);
    masterGain.gain.linearRampToValueAtTime(0.24, now + dur);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.setValueAtTime(3.2, now);
    filter.frequency.setValueAtTime(160, now);
    filter.frequency.exponentialRampToValueAtTime(1800, now + dur);

    // Warm base tone (D3 -> A3)
    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(146.83, now);
    osc1.frequency.exponentialRampToValueAtTime(220.0, now + dur);

    // Detuned shimmer harmonic (A3 -> E4)
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(220.5, now);
    osc2.frequency.exponentialRampToValueAtTime(329.63, now + dur);

    // Deep lo-fi sub-bass (D2 -> D2)
    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(73.42, now);
    subOsc.frequency.exponentialRampToValueAtTime(110.0, now + dur);

    osc1.connect(filter);
    osc2.connect(filter);
    subOsc.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    subOsc.start(now);

    this.osc1 = osc1;
    this.osc2 = osc2;
    this.subOsc = subOsc;
    this.filter = filter;
    this.masterGain = masterGain;
  }

  stopCharge(immediate = false) {
    if (!this.isCharging && !immediate) return;
    this.isCharging = false;

    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const fade = immediate ? 0.03 : 0.28;

    try {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(
        Math.max(this.masterGain.gain.value, 0.001),
        now
      );
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + fade);

      if (this.filter) {
        this.filter.frequency.cancelScheduledValues(now);
        this.filter.frequency.setValueAtTime(
          Math.max(this.filter.frequency.value, 100),
          now
        );
        this.filter.frequency.exponentialRampToValueAtTime(100, now + fade);
      }

      const o1 = this.osc1;
      const o2 = this.osc2;
      const sub = this.subOsc;

      setTimeout(() => {
        try {
          o1?.stop();
          o2?.stop();
          sub?.stop();
          o1?.disconnect();
          o2?.disconnect();
          sub?.disconnect();
        } catch {
          // ignore already stopped
        }
      }, fade * 1000 + 40);
    } catch {
      // ignore
    }

    this.osc1 = null;
    this.osc2 = null;
    this.subOsc = null;
    this.filter = null;
    this.masterGain = null;
  }

  playReleaseChord() {
    const ctx = this.getContext();
    if (!ctx) return;

    this.stopCharge(true);

    const now = ctx.currentTime;
    // Ethereal melancholic lo-fi chord: D3, A3, E4, F#4
    const notes = [146.83, 220.0, 329.63, 369.99, 587.33];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, now);
      filter.frequency.exponentialRampToValueAtTime(320, now + 1.8);

      const peak = i === 0 ? 0.14 : 0.07;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.06 + i * 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 2.0);
    });
  }

  playMessageSound() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now); // D5
    osc.frequency.exponentialRampToValueAtTime(880.0, now + 0.09); // A5
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playChatOpenSound() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [329.63, 440.0].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      gain.gain.setValueAtTime(0.0001, now + i * 0.07);
      gain.gain.linearRampToValueAtTime(0.1, now + i * 0.07 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.38);
    });
  }

  playChatCloseSound() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [392.0, 293.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      gain.gain.setValueAtTime(0.0001, now + i * 0.07);
      gain.gain.linearRampToValueAtTime(0.09, now + i * 0.07 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.35);
    });
  }
}

export const soundEngine = new SoundEngine();
