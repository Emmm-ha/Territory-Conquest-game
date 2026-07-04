// 音频管理器（使用Web Audio API生成音效）
export class AudioManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.initialized = false;
  }

  init() {
    if (this.initialized) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.initialized = true;
    } catch (e) {
      console.warn('Web Audio not supported');
      this.enabled = false;
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  playClick() {
    this.playTone(800, 0.1, 'sine', 0.15);
  }

  playSendTroops() {
    this.playTone(400, 0.2, 'sawtooth', 0.1);
  }

  playCapture() {
    this.playTone(600, 0.3, 'sine', 0.2);
    setTimeout(() => this.playTone(800, 0.3, 'sine', 0.2), 100);
  }

  playVictory() {
    this.playTone(523, 0.3, 'sine', 0.3);
    setTimeout(() => this.playTone(659, 0.3, 'sine', 0.3), 150);
    setTimeout(() => this.playTone(784, 0.4, 'sine', 0.3), 300);
  }

  playDefeat() {
    this.playTone(400, 0.4, 'sine', 0.3);
    setTimeout(() => this.playTone(300, 0.4, 'sine', 0.3), 200);
    setTimeout(() => this.playTone(200, 0.5, 'sine', 0.3), 400);
  }

  playTone(freq, duration, type = 'sine', volume = 0.2) {
    if (!this.enabled || !this.ctx) return;
    try {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(volume, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      // 静默处理
    }
  }
}
