/**
 * TARANG 4.0 - Portal Audio Engine
 * Plays the official sling-ring portal sound from /sound/portal.mp3
 * at FULL MAXIMUM VOLUME (100%), triggered when the website is fully loaded
 * and the portal begins creating.
 */

class PortalAudioEngine {
  constructor() {
    this.audio = null;
    this.ctx = null;
    this.gainNode = null;
    this.hasPlayed = false;
    this.isPlaying = false;
    this.pendingPlay = false;
    this.soundUrl = '/sound/portal.mp3';
  }

  init() {
    if (typeof window === 'undefined') return;
    if (this.audio) return;

    try {
      this.audio = new Audio(this.soundUrl);
      this.audio.preload = 'auto';
      // Strictly set to 100% maximum volume
      this.audio.volume = 1.0;

      // Web Audio API routing for maximum boost and pristine dynamics
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
          const source = this.ctx.createMediaElementSource(this.audio);
          this.gainNode = this.ctx.createGain();
          // Boost gain to maximum full volume
          this.gainNode.gain.setValueAtTime(1.0, this.ctx.currentTime);

          const compressor = this.ctx.createDynamicsCompressor();
          compressor.threshold.setValueAtTime(-4, this.ctx.currentTime);
          compressor.knee.setValueAtTime(15, this.ctx.currentTime);
          compressor.ratio.setValueAtTime(8, this.ctx.currentTime);
          compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
          compressor.release.setValueAtTime(0.15, this.ctx.currentTime);

          source.connect(this.gainNode);
          this.gainNode.connect(compressor);
          compressor.connect(this.ctx.destination);
        } catch (_) {
          // Fallback to direct HTML5 Audio output
        }
      }

      this.audio.addEventListener('ended', () => {
        this.isPlaying = false;
      });
    } catch (e) {
      console.warn('Could not initialize portal audio element:', e);
    }
  }

  /**
   * Plays the portal audio at full volume when the portal begins creating.
   */
  playOnLoopStart() {
    if (this.hasPlayed) return;
    this.init();

    if (!this.audio) return;

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    // Force 100% volume
    this.audio.volume = 1.0;
    this.audio.currentTime = 0;
    const playPromise = this.audio.play();

    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          this.hasPlayed = true;
          this.isPlaying = true;
          this.pendingPlay = false;
        })
        .catch((err) => {
          console.log('Autoplay restriction encountered. Audio queued for first user interaction.');
          this.pendingPlay = true;
          this.setupGestureUnlock();
        });
    }
  }

  setupGestureUnlock() {
    if (typeof window === 'undefined') return;

    const unlock = () => {
      if (this.pendingPlay && !this.hasPlayed) {
        this.resumeIfPending();
      }
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('click', unlock);
      window.removeEventListener('keydown', unlock);
    };

    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('touchstart', unlock, { once: true, passive: true });
    window.addEventListener('click', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true, passive: true });
  }

  resumeIfPending() {
    if (this.pendingPlay && !this.hasPlayed && this.audio) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.audio.volume = 1.0;
      this.audio.currentTime = 0;
      this.audio
        .play()
        .then(() => {
          this.hasPlayed = true;
          this.isPlaying = true;
          this.pendingPlay = false;
        })
        .catch((e) => {
          console.warn('Gesture unlock play error:', e);
        });
    }
  }

  stop() {
    if (this.audio) {
      try {
        this.audio.pause();
        this.audio.currentTime = 0;
      } catch (e) {}
    }
    this.isPlaying = false;
    this.pendingPlay = false;
  }
}

export const portalAudio = new PortalAudioEngine();

if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    portalAudio.init();
  });
}
