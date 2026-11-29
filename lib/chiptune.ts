/**
 * A tiny chiptune player built on the Web Audio API: an original looping tune
 * (square lead, triangle bass, noise hi-hat) plus a few retro sound effects.
 * Nothing is loaded from files. Browser-only; create it after a user gesture.
 */

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

// One step = one 8th note. 0 = rest. 4 bars, 8 steps each.
// prettier-ignore
const LEAD = [
  69, 0, 72, 74, 76, 0, 74, 72,
  69, 0, 67, 69, 72, 0, 0, 0,
  76, 0, 79, 76, 74, 0, 72, 74,
  76, 74, 72, 69, 67, 0, 69, 0,
];
// prettier-ignore
const BASS = [
  45, 57, 45, 57, 45, 57, 45, 57,
  41, 53, 41, 53, 41, 53, 41, 53,
  48, 60, 48, 60, 48, 60, 48, 60,
  43, 55, 43, 55, 43, 55, 45, 57,
];

export class Chiptune {
  private ctx: AudioContext;
  private master: GainNode;
  private noise: AudioBuffer;
  private timer: number | null = null;
  private step = 0;
  private nextTime = 0;
  private bpm = 132;
  private muted = false;

  constructor(muted = false) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = muted ? 0 : 0.5;
    this.master.connect(this.ctx.destination);
    this.muted = muted;

    // one second of white noise, reused for hi-hats and the crash
    this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  /** Start or resume the loop. */
  play() {
    void this.ctx.resume();
    if (this.timer !== null) return;
    this.nextTime = this.ctx.currentTime + 0.05;
    this.timer = window.setInterval(() => this.schedule(), 25);
  }

  /** Stop scheduling; the loop picks up where it left off on play(). */
  pause() {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
  }

  /** Stop and rewind to the start of the tune. */
  stop() {
    this.pause();
    this.step = 0;
    this.bpm = 132;
  }

  /** Speed the tune up a little as the game gets faster. */
  setIntensity(level: number) {
    this.bpm = Math.min(176, 132 + level * 2);
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    const g = this.master.gain;
    g.cancelScheduledValues(this.ctx.currentTime);
    g.setTargetAtTime(muted ? 0 : 0.5, this.ctx.currentTime, 0.03);
  }

  // ---- sound effects
  eat() {
    if (this.muted) return;
    void this.ctx.resume();
    const t = this.ctx.currentTime;
    [76, 81, 88].forEach((n, i) => this.tone("square", midi(n), t + i * 0.045, 0.07, 0.16));
  }

  die() {
    if (this.muted) return;
    void this.ctx.resume();
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(midi(69), t);
    osc.frequency.exponentialRampToValueAtTime(midi(33), t + 0.55);
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + 0.62);
    this.hiss(t, 0.35, 0.22);
  }

  close() {
    this.pause();
    void this.ctx.close();
  }

  // ---- internals
  private schedule() {
    const stepLen = 60 / this.bpm / 2; // 8th notes
    while (this.nextTime < this.ctx.currentTime + 0.12) {
      const i = this.step % LEAD.length;
      const t = this.nextTime;
      if (LEAD[i]) this.tone("square", midi(LEAD[i]), t, stepLen * 0.85, 0.1);
      this.tone("triangle", midi(BASS[i]), t, stepLen * 0.9, 0.22);
      this.hiss(t, 0.03, i % 2 ? 0.05 : 0.025);
      this.nextTime += stepLen;
      this.step++;
    }
  }

  private tone(type: OscillatorType, freq: number, t: number, dur: number, vol: number) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.005);
    g.gain.setValueAtTime(vol, t + dur * 0.7);
    g.gain.linearRampToValueAtTime(0, t + dur);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private hiss(t: number, dur: number, vol: number) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 6000;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(hp).connect(g).connect(this.master);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.02);
  }
}
