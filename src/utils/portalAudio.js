/**
 * TARANG 4.0 - Portal Audio Engine
 * Plays the official sling-ring portal sound from /sound/portal.mp3
 * Triggered strictly when the website is fully loaded and the portal begins creating.
 */

class PortalAudioEngine {
  constructor() {
    this.audio = null;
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
      this.audio.volume = 1.0;

      // Handle audio end
      this.audio.addEventListener('ended', () => {
        this.isPlaying = false;
      });
    } catch (e) {
      console.warn('Could not initialize portal audio element:', e);
    }
  }

  /**
   * Plays the portal audio when the portal begins creating.
   */
  playOnLoopStart() {
    if (this.hasPlayed) return;
    this.init();

    if (!this.audio) return;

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
          // Browser Autoplay Policy: audio playback blocked until user interacts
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
  // Pre-load audio in background so it's ready when portal starts
  window.addEventListener('DOMContentLoaded', () => {
    portalAudio.init();
  });
}
