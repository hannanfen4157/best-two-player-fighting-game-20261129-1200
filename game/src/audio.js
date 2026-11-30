// Ember Clash — sound: every effect is synthesized with WebAudio
// oscillators and noise, so the game ships no audio files at all.
// One clear job: make a thud, a whoosh, a clink and a bell on demand.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = 0;
    this.musicStep = 0;
  }

  ensure() {
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  noise(dur, vol, lowpass) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t);
  }

  hit() { this.noise(0.09, 0.5, 900); this.tone(140, 0.12, 'sine', 0.5, 55); }
  heavyHit() { this.noise(0.16, 0.65, 600); this.tone(90, 0.22, 'sine', 0.65, 40); }
  whiff() { this.noise(0.07, 0.18, 2400); }
  block() { this.tone(1250, 0.07, 'square', 0.16, 900); this.noise(0.05, 0.2, 3200); }
  jump() { this.tone(280, 0.12, 'sine', 0.16, 520); }
  fire() { this.noise(0.22, 0.3, 1600); this.tone(520, 0.22, 'sawtooth', 0.14, 140); }
  ko() { this.noise(0.5, 0.7, 420); this.tone(70, 0.55, 'sine', 0.7, 30); }
  bell() { this.tone(880, 0.5, 'sine', 0.3); this.tone(1318, 0.4, 'sine', 0.16); }
  select() { this.tone(660, 0.08, 'square', 0.14, 990); }

  /** A quiet two-bar bass pulse that walks under the fight. Called per frame. */
  music(dt) {
    if (this.muted) return;
    this.musicTimer -= dt;
    if (this.musicTimer > 0) return;
    this.musicTimer = 0.21;
    const bass = [55, 0, 65.4, 0, 55, 0, 82.4, 73.4];
    const note = bass[this.musicStep % bass.length];
    this.musicStep++;
    if (note) this.tone(note, 0.19, 'triangle', 0.09);
  }
}
