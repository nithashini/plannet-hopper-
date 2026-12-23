/**
 * Synthesized Web Audio API sound effects for Planet Hopper G0185.
 */
class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, duration, type = "sine", volume = 0.15, slideTo = null) {
    if (this.muted || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, this.ctx.currentTime + duration);
    }
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  launch() {
    this.playTone(220, 0.25, "triangle", 0.2, 520);
  }

  land() {
    this.playTone(300, 0.15, "sine", 0.15, 180);
  }

  warp() {
    this.playTone(440, 0.35, "sine", 0.2, 880);
    setTimeout(() => this.playTone(660, 0.35, "triangle", 0.15, 1320), 100);
  }

  crash() {
    this.playTone(150, 0.3, "sawtooth", 0.2, 45);
  }
}

window.SoundManager = SoundManager;
