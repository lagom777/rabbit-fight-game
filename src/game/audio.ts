export class GameAudio {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  sfx: GainNode | null = null;
  music: GainNode | null = null;
  muted = false;
  private drone: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;

  unlock() {
    if (!this.ctx) {
      const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new C({ latencyHint: "interactive" });
      this.master = this.ctx.createGain();
      this.sfx = this.ctx.createGain();
      this.music = this.ctx.createGain();
      this.sfx.gain.value = 0.28;
      this.music.gain.value = 0.12;
      this.master.gain.value = this.muted ? 0 : 0.7;
      this.sfx.connect(this.master);
      this.music.connect(this.master);
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }

  setMuted(v: boolean) {
    this.muted = v;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(v ? 0 : 0.7, this.ctx.currentTime, 0.03);
    }
  }

  private tone(freq: number, dur: number, type: OscillatorType, gain: number, dest: GainNode | null) {
    if (!this.ctx || !dest || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  shoot() {
    const f = 680 + Math.random() * 80;
    this.tone(f, 0.07, "triangle", 0.12, this.sfx);
    this.tone(f * 0.5, 0.05, "sine", 0.06, this.sfx);
  }

  hit() {
    this.tone(220 + Math.random() * 40, 0.06, "square", 0.07, this.sfx);
  }

  pickup() {
    this.tone(740, 0.08, "sine", 0.08, this.sfx);
    this.tone(980, 0.1, "sine", 0.06, this.sfx);
  }

  hurt() {
    this.tone(90, 0.18, "sawtooth", 0.1, this.sfx);
  }

  level() {
    this.tone(392, 0.12, "triangle", 0.1, this.sfx);
    this.tone(523, 0.16, "triangle", 0.09, this.sfx);
    this.tone(659, 0.22, "sine", 0.08, this.sfx);
  }

  death() {
    this.tone(160, 0.35, "sawtooth", 0.12, this.sfx);
    this.tone(80, 0.45, "sine", 0.1, this.sfx);
  }

  win() {
    this.tone(523, 0.2, "triangle", 0.1, this.sfx);
    this.tone(659, 0.24, "triangle", 0.09, this.sfx);
    this.tone(784, 0.4, "sine", 0.1, this.sfx);
  }

  startDrone() {
    if (!this.ctx || !this.music || this.drone) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "sine";
    o.frequency.value = 55;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.18, t + 1.4);
    o.connect(g);
    g.connect(this.music);
    o.start(t);
    this.drone = o;
    this.droneGain = g;
  }

  stopDrone() {
    if (!this.ctx || !this.drone || !this.droneGain) return;
    const t = this.ctx.currentTime;
    this.droneGain.gain.setTargetAtTime(0.0001, t, 0.2);
    this.drone.stop(t + 0.6);
    this.drone = null;
    this.droneGain = null;
  }
}
