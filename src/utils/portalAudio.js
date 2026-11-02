/**
 * High-performance Web Audio API synthesizer for Doctor Strange Sling-Ring Portal
 * Zero latency, pre-warmed audio engine with pre-allocated noise buffers.
 * Plays instantly when the portal loop starts drawing.
 */
class PortalAudioEngine {
  constructor() {
    this.ctx = null;
    this.noiseBuffer = null;
    this.hasPlayed = false;
    this.isPlaying = false;
    this.pendingPlay = false;
    this.stopTimeout = null;
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.ctx = new AudioContext();

      // Pre-generate a 1.5s seamless looping noise buffer once ahead of time at full resolution
      const length = Math.floor(this.ctx.sampleRate * 1.5);
      this.noiseBuffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      let b0 = 0.0, b1 = 0.0, b2 = 0.0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        data[i] = (b0 + b1 + b2 + white * 0.5362) * 0.85;
      }
    } catch (e) {
      // AudioContext unavailable
    }
  }

  /**
   * Starts portal audio INSTANTLY when the loop starts drawing (0ms lag).
   */
  playOnLoopStart(duration = 4.2) {
    if (this.hasPlayed) return;
    this.init();

    if (!this.ctx) return;

    if (this.ctx.state === 'suspended') {
      this.pendingPlay = true;
      this.ctx.resume().then(() => {
        if (this.pendingPlay && !this.hasPlayed) {
          this.executeImmediate(duration);
        }
      }).catch(() => {});
      return;
    }

    this.executeImmediate(duration);
  }

  resumeIfPending() {
    if (this.pendingPlay && !this.hasPlayed) {
      this.init();
      if (!this.ctx) return;
      this.ctx.resume().then(() => {
        if (!this.hasPlayed) {
          this.executeImmediate(4.2);
        }
      }).catch(() => {});
    }
  }

  executeImmediate(duration) {
    if (this.hasPlayed) return;
    this.hasPlayed = true;
    this.pendingPlay = false;
    this.isPlaying = true;

    try {
      const now = this.ctx.currentTime;

      // Dynamics compressor for clean, powerful, non-distorted playback at 100% full volume
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-6, now);
      compressor.knee.setValueAtTime(20, now);
      compressor.ratio.setValueAtTime(8, now);
      compressor.attack.setValueAtTime(0.003, now);
      compressor.release.setValueAtTime(0.2, now);
      compressor.connect(this.ctx.destination);

      const masterGain = this.ctx.createGain();
      masterGain.connect(compressor);

      // Instant attack to 100% FULL VOLUME (1.0)
      masterGain.gain.setValueAtTime(0.001, now);
      masterGain.gain.linearRampToValueAtTime(1.0, now + 0.08); // 80ms snappy full-power attack
      masterGain.gain.setValueAtTime(1.0, now + (duration - 1.2));
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      // 1. Instant Sling-Ring Ignition Pulse (Boosted to full power)
      const sparkOsc = this.ctx.createOscillator();
      sparkOsc.type = 'sawtooth';
      sparkOsc.frequency.setValueAtTime(180, now);
      sparkOsc.frequency.exponentialRampToValueAtTime(58, now + 0.4);

      const sparkGain = this.ctx.createGain();
      sparkGain.gain.setValueAtTime(0.9, now);
      sparkGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      sparkOsc.connect(sparkGain);
      sparkGain.connect(masterGain);
      sparkOsc.start(now);
      sparkOsc.stop(now + 0.55);

      // 2. Continuous Sub-Harmonic Portal Vortex Hum (Deep cinematic rumble at full volume)
      const humOsc = this.ctx.createOscillator();
      humOsc.type = 'sawtooth';
      humOsc.frequency.setValueAtTime(62, now);

      const humFilter = this.ctx.createBiquadFilter();
      humFilter.type = 'lowpass';
      humFilter.frequency.setValueAtTime(160, now);

      const humGain = this.ctx.createGain();
      humGain.gain.setValueAtTime(0.75, now);

      humOsc.connect(humFilter);
      humFilter.connect(humGain);
      humGain.connect(masterGain);
      humOsc.start(now);
      humOsc.stop(now + duration + 0.1);

      // 3. Pre-allocated Swept Bandpass Noise for Fiery Crackles
      if (this.noiseBuffer) {
        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = this.noiseBuffer;
        whiteNoise.loop = true;

        const bandpass = this.ctx.createBiquadFilter();
        bandpass.type = 'bandpass';
        bandpass.frequency.setValueAtTime(650, now);
        bandpass.Q.setValueAtTime(2.5, now);

        const lfo = this.ctx.createOscillator();
        lfo.frequency.setValueAtTime(0.65, now);
        const lfoGain = this.ctx.createGain();
        lfoGain.gain.setValueAtTime(320, now);
        lfo.connect(lfoGain);
        lfoGain.connect(bandpass.frequency);
        lfo.start(now);
        lfo.stop(now + duration + 0.1);

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.6, now);

        whiteNoise.connect(bandpass);
        bandpass.connect(noiseGain);
        noiseGain.connect(masterGain);
        whiteNoise.start(now);
        whiteNoise.stop(now + duration + 0.1);
      }

      this.stopTimeout = setTimeout(() => {
        this.isPlaying = false;
        try {
          sparkOsc.disconnect();
          humOsc.disconnect();
          masterGain.disconnect();
        } catch (e) {}
      }, (duration + 0.2) * 1000);

    } catch (e) {
      console.warn('Portal audio play error:', e);
    }
  }

  stop() {
    if (this.stopTimeout) clearTimeout(this.stopTimeout);
    this.isPlaying = false;
    this.pendingPlay = false;
  }
}

export const portalAudio = new PortalAudioEngine();
// Pre-initialize engine on load so context is warm
if (typeof window !== 'undefined') {
  portalAudio.init();
}
