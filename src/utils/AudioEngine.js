/**
 * AudioEngine.js
 * High-end Web Audio API synthesizer for cinematic ambient background sound and spatial UI cues.
 */

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = localStorage.getItem('ascend_muted') === 'true';
    this.ambientGain = null;
    this.ambientOscillators = [];
    this.initialized = false;
  }

  init() {
    if (this.initialized) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.initialized = true;

      // Master Mute / Volume node
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.25, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.startAmbient();
    } catch (e) {
      console.warn("AudioContext failed to initialize:", e);
    }
  }

  startAmbient() {
    if (!this.ctx || this.ambientGain) return;

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    this.ambientGain.connect(this.masterGain);

    // Warm futuristic chord (F# minor 9 ambient chord)
    const freqs = [92.50, 138.59, 220.00, 329.63, 415.30];

    freqs.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(0.1 + idx * 0.05, this.ctx.currentTime);
      lfoGain.gain.setValueAtTime(3.0, this.ctx.currentTime);
      lfo.connect(filter.frequency);
      lfo.start();

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(350 + idx * 100, this.ctx.currentTime);

      oscGain.gain.setValueAtTime(0.12 / freqs.length, this.ctx.currentTime);

      osc.connect(filter);
      filter.connect(oscGain);
      oscGain.connect(this.ambientGain);

      osc.start();
      this.ambientOscillators.push(osc);
    });
  }

  playHoverSound() {
    if (!this.ctx || this.isMuted) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, now);

    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.16);
  }

  playClickSound() {
    if (!this.ctx || this.isMuted) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(1046.50, now);
    osc1.frequency.exponentialRampToValueAtTime(523.25, now + 0.3);
    gain1.gain.setValueAtTime(0.08, now);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(130.81, now);
    osc2.frequency.exponentialRampToValueAtTime(65.41, now + 0.4);
    gain2.gain.setValueAtTime(0.12, now);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);

    osc1.connect(gain1);
    gain1.connect(this.masterGain);
    osc2.connect(gain2);
    gain2.connect(this.masterGain);

    osc1.start(now);
    osc1.stop(now + 0.35);
    osc2.start(now);
    osc2.stop(now + 0.4);
  }

  /**
   * Cinematic Booming Ascent SFX for Unity Formation Transition
   */
  playUnityBoomSound() {
    if (!this.ctx || this.isMuted) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const now = this.ctx.currentTime;

    // 1. Heavy Sub Boom Drop (180Hz down to 30Hz)
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(180, now);
    subOsc.frequency.exponentialRampToValueAtTime(32, now + 1.2);

    subGain.gain.setValueAtTime(0.35, now);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    subOsc.start(now);
    subOsc.stop(now + 1.8);

    // 2. Ascending Riser Sweep (220Hz up to 1760Hz)
    const riseOsc = this.ctx.createOscillator();
    const riseGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    riseOsc.type = 'sawtooth';
    riseOsc.frequency.setValueAtTime(220, now);
    riseOsc.frequency.exponentialRampToValueAtTime(1760, now + 1.6);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, now);
    filter.frequency.exponentialRampToValueAtTime(4000, now + 1.5);

    riseGain.gain.setValueAtTime(0.02, now);
    riseGain.gain.linearRampToValueAtTime(0.18, now + 1.3);
    riseGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

    riseOsc.connect(filter);
    filter.connect(riseGain);
    riseGain.connect(this.masterGain);

    riseOsc.start(now);
    riseOsc.stop(now + 1.8);

    // 3. Shimmer Metallic Burst (High Frequency Pulse)
    const shimOsc = this.ctx.createOscillator();
    const shimGain = this.ctx.createGain();
    shimOsc.type = 'triangle';
    shimOsc.frequency.setValueAtTime(880, now + 0.3);
    shimOsc.frequency.exponentialRampToValueAtTime(3520, now + 1.4);

    shimGain.gain.setValueAtTime(0.0001, now);
    shimGain.gain.setValueAtTime(0.12, now + 0.3);
    shimGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

    shimOsc.connect(shimGain);
    shimGain.connect(this.masterGain);

    shimOsc.start(now + 0.3);
    shimOsc.stop(now + 1.6);
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    localStorage.setItem('ascend_muted', this.isMuted.toString());
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.25, this.ctx.currentTime);
    }
    return this.isMuted;
  }
}

export const audioEngine = new AudioEngine();
