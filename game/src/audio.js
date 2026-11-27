// Gobble Dash — every sound is synthesized live with WebAudio.
// No audio files ship with the game: each effect is a short oscillator
// phrase, so the game stays silent on disk and noisy in play.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  // Browsers only let audio start after a gesture; call from the first
  // key press or click, then every effect is free to play.
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.22;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  // One blip: a sine or square tone that slides from f0 to f1.
  blip({ type = 'sine', f0 = 440, f1 = null, dur = 0.12, vol = 1, when = 0 }) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, f0), t0);
    if (f1 !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.9 * vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  // The turkey's gobble: three fast descending clucks.
  gobble() {
    this.blip({ type: 'square', f0: 320, f1: 180, dur: 0.09, vol: 0.7 });
    this.blip({ type: 'square', f0: 300, f1: 160, dur: 0.09, vol: 0.7, when: 0.1 });
    this.blip({ type: 'square', f0: 280, f1: 140, dur: 0.14, vol: 0.7, when: 0.2 });
  }

  jump() {
    this.blip({ type: 'sine', f0: 280, f1: 640, dur: 0.16, vol: 0.8 });
  }

  doubleJump() {
    this.blip({ type: 'sine', f0: 420, f1: 900, dur: 0.14, vol: 0.7 });
  }

  dash() {
    this.blip({ type: 'sawtooth', f0: 180, f1: 520, dur: 0.18, vol: 0.5 });
  }

  corn() {
    this.blip({ type: 'sine', f0: 880, f1: 880, dur: 0.07, vol: 0.6 });
    this.blip({ type: 'sine', f0: 1320, f1: 1320, dur: 0.1, vol: 0.6, when: 0.06 });
  }

  goldenCorn() {
    this.blip({ type: 'sine', f0: 880, f1: 880, dur: 0.07, vol: 0.6 });
    this.blip({ type: 'sine', f0: 1108, f1: 1108, dur: 0.07, vol: 0.6, when: 0.06 });
    this.blip({ type: 'sine', f0: 1318, f1: 1318, dur: 0.14, vol: 0.6, when: 0.12 });
  }

  feather() {
    this.blip({ type: 'triangle', f0: 660, f1: 990, dur: 0.2, vol: 0.6 });
  }

  thud() {
    this.blip({ type: 'sawtooth', f0: 160, f1: 60, dur: 0.25, vol: 0.9 });
    this.blip({ type: 'sine', f0: 90, f1: 45, dur: 0.3, vol: 0.9, when: 0.02 });
  }

  // The farmer's angry shout when he closes in.
  farmerShout() {
    this.blip({ type: 'square', f0: 140, f1: 90, dur: 0.22, vol: 0.8 });
    this.blip({ type: 'square', f0: 160, f1: 110, dur: 0.18, vol: 0.7, when: 0.16 });
  }

  caught() {
    // A sad trombone slide down, then two low thuds.
    this.blip({ type: 'sawtooth', f0: 392, f1: 370, dur: 0.25, vol: 0.7 });
    this.blip({ type: 'sawtooth', f0: 370, f1: 349, dur: 0.25, vol: 0.7, when: 0.28 });
    this.blip({ type: 'sawtooth', f0: 349, f1: 311, dur: 0.25, vol: 0.7, when: 0.56 });
    this.blip({ type: 'sawtooth', f0: 311, f1: 220, dur: 0.55, vol: 0.7, when: 0.84 });
    this.blip({ type: 'sine', f0: 70, f1: 40, dur: 0.3, vol: 0.9, when: 1.45 });
  }

  escaped() {
    // A bright little fanfare: do-mi-sol-do.
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => {
      this.blip({ type: 'triangle', f0: f, f1: f, dur: 0.22, vol: 0.7, when: i * 0.13 });
    });
    this.blip({ type: 'triangle', f0: 1319, f1: 1319, dur: 0.4, vol: 0.6, when: 0.55 });
  }

  zoneChange() {
    this.blip({ type: 'triangle', f0: 523, f1: 784, dur: 0.18, vol: 0.5 });
  }
}
