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

      // Master Gain setting at 0.25 (25% volume standard)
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
    // Ambient Music: 35% on mobile devices, 22% on desktops
    const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
    const volume = isMobile ? 0.35 : 0.22;
    this.ambientGain.gain.setValueAtTime(volume, this.ctx.currentTime);
    this.ambientGain.connect(this.masterGain);

    // Warm F# minor 9 chord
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

    // Hover volume set at 55%
    gain.gain.setValueAtTime(0.55, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.2);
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
    // Click sound set at 65% volume
    gain1.gain.setValueAtTime(0.65, now);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(130.81, now);
    osc2.frequency.exponentialRampToValueAtTime(65.41, now + 0.4);
    gain2.gain.setValueAtTime(0.4, now);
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
   * Transition Sound played during card fly-in focus zoom (70% volume)
   */
  playTransitionSound() {
    if (!this.ctx || this.isMuted) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.8);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(200, now);
    filter.frequency.exponentialRampToValueAtTime(1500, now + 0.8);

    gain.gain.setValueAtTime(0.70, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 1.0);
  }

  /**
   * Massive Cinematic Bass Sweep for Ending Pulse (100% volume)
   */
  playEndingBoomSound() {
    if (!this.ctx || this.isMuted) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const now = this.ctx.currentTime;

    // Heavy Sub-Bass Boom (180Hz down to 25Hz)
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(180, now);
    subOsc.frequency.exponentialRampToValueAtTime(25, now + 2.5);

    // Full 100% volume output
    subGain.gain.setValueAtTime(1.0, now);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.0);

    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    subOsc.start(now);
    subOsc.stop(now + 3.0);

    // Sweep Riser Shimmer
    const riseOsc = this.ctx.createOscillator();
    const riseGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    riseOsc.type = 'sawtooth';
    riseOsc.frequency.setValueAtTime(110, now);
    riseOsc.frequency.exponentialRampToValueAtTime(1500, now + 2.0);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(150, now);
    filter.frequency.exponentialRampToValueAtTime(3500, now + 1.8);

    riseGain.gain.setValueAtTime(0.3, now);
    riseGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

    riseOsc.connect(filter);
    filter.connect(riseGain);
    riseGain.connect(this.masterGain);

    riseOsc.start(now);
    riseOsc.stop(now + 2.2);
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
