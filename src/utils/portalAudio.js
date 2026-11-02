/**
 * TARANG 4.0 - Portal Audio Engine
 * Plays the official sling-ring portal sound from /sound/portal.mp3
 * at 100% MAXIMUM VOLUME when the portal starts.
 *
 * Implements:
 * 1. Dual playback engine: Web Audio API (decoded buffer) + direct HTML5 Audio fallback
 * 2. Instant gesture unlock on any early user interaction (touch/pointer/key)
 * 3. Autoplay blocked notification listener for UI prompts
 * 4. Automatic resume on first user interaction if blocked by browser policy
 */

class PortalAudioEngine {
  constructor() {
    this.soundUrl = '/sound/portal.mp3';
    this.audio = null;
    this.ctx = null;
    this.audioBuffer = null;
    this.currentSource = null;
    this.hasPlayed = false;
    this.isPlaying = false;
    this.pendingPlay = false;
    this.isAutoplayBlocked = false;
    this.listeners = new Set();
    this.hasUnlocked = false;
    this.isFetchingBuffer = false;
    // Audio is strictly enabled only for the Home Hero section
    this.enabled = typeof window !== 'undefined' ? (
      !window.location.pathname.toLowerCase().startsWith('/admin') &&
      !window.location.pathname.toLowerCase().startsWith('/register') &&
      !window.location.pathname.toLowerCase().startsWith('/team') &&
      !window.location.pathname.toLowerCase().startsWith('/participant') &&
      !window.location.hash.toLowerCase().includes('register') &&
      !window.location.hash.toLowerCase().includes('team') &&
      !window.location.hash.toLowerCase().includes('participant') &&
      !window.location.hash.toLowerCase().includes('admin')
    ) : false;
  }

  setEnabled(enabled) {
    this.enabled = !!enabled;
    if (!this.enabled) {
      this.stop();
    }
  }

  subscribe(listener) {
    this.listeners.add(listener);
    listener({
      isPlaying: this.isPlaying,
      hasPlayed: this.hasPlayed,
      pendingPlay: this.pendingPlay,
      isAutoplayBlocked: this.isAutoplayBlocked
    });
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach((fn) => {
      try {
        fn({
          isPlaying: this.isPlaying,
          hasPlayed: this.hasPlayed,
          pendingPlay: this.pendingPlay,
          isAutoplayBlocked: this.isAutoplayBlocked
        });
      } catch (e) {
        console.error('PortalAudio listener error:', e);
      }
    });
  }

  init() {
    if (typeof window === 'undefined') return;

    // 1. Direct HTML5 Audio initialization (clean, unrouted to avoid suspended context silences)
    if (!this.audio) {
      try {
        this.audio = new Audio(this.soundUrl);
        this.audio.preload = 'auto';
        this.audio.volume = 1.0;
        this.audio.addEventListener('ended', () => {
          this.isPlaying = false;
          this.notify();
        });
      } catch (e) {
        console.warn('Could not initialize HTML5 audio:', e);
      }
    }

    // 2. Pre-fetch and decode for Web Audio API (0ms latency, maximum boost)
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
        } catch (_) {}
      }
    }

    if (this.ctx && !this.audioBuffer && !this.isFetchingBuffer) {
      this.isFetchingBuffer = true;
      fetch(this.soundUrl)
        .then((res) => {
          if (!res.ok) throw new Error('Audio fetch status: ' + res.status);
          return res.arrayBuffer();
        })
        .then((buf) => {
          if (this.ctx) {
            return this.ctx.decodeAudioData(buf);
          }
          throw new Error('No audio context');
        })
        .then((decoded) => {
          this.audioBuffer = decoded;
          this.isFetchingBuffer = false;
        })
        .catch(() => {
          this.isFetchingBuffer = false;
        });
    }

    this.setupEarlyGestureUnlock();
  }

  /**
   * Captures early gestures anywhere on window/document to unlock audio
   * even while the loader is bouncing.
   */
  setupEarlyGestureUnlock() {
    if (typeof window === 'undefined') return;

    const handleUnlock = () => {
      this.unlockAudio();
    };

    window.addEventListener('pointerdown', handleUnlock, { passive: true, capture: true });
    window.addEventListener('touchstart', handleUnlock, { passive: true, capture: true });
    window.addEventListener('mousedown', handleUnlock, { passive: true, capture: true });
    window.addEventListener('keydown', handleUnlock, { passive: true, capture: true });
    window.addEventListener('click', handleUnlock, { passive: true, capture: true });
  }

  /**
   * Called on any user interaction to unlock the audio context.
   */
  unlockAudio() {
    this.hasUnlocked = true;

    // Resume AudioContext if suspended
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    // Prime HTML5 Audio
    if (this.audio) {
      this.audio.load();
    }

    // If audio is pending and enabled, play it now
    if (this.enabled && this.pendingPlay && !this.hasPlayed) {
      this.resumeIfPending();
    }
  }

  /**
   * Plays the portal audio at full volume when the portal begins creating.
   */
  playOnLoopStart() {
    if (!this.enabled) return;
    if (this.hasPlayed) return;
    this.init();

    // Strategy A: Web Audio API (if context is running and buffer is decoded)
    if (this.ctx && this.ctx.state === 'running' && this.audioBuffer) {
      try {
        const source = this.ctx.createBufferSource();
        source.buffer = this.audioBuffer;
        this.currentSource = source;

        const gainNode = this.ctx.createGain();
        gainNode.gain.setValueAtTime(1.0, this.ctx.currentTime);

        const compressor = this.ctx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-4, this.ctx.currentTime);
        compressor.knee.setValueAtTime(15, this.ctx.currentTime);
        compressor.ratio.setValueAtTime(8, this.ctx.currentTime);
        compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
        compressor.release.setValueAtTime(0.15, this.ctx.currentTime);

        source.connect(gainNode);
        gainNode.connect(compressor);
        compressor.connect(this.ctx.destination);

        source.start(0);
        this.hasPlayed = true;
        this.isPlaying = true;
        this.pendingPlay = false;
        this.isAutoplayBlocked = false;
        source.onended = () => {
          if (this.currentSource === source) {
            this.currentSource = null;
          }
          this.isPlaying = false;
          this.notify();
        };
        this.notify();
        return;
      } catch (e) {
        console.warn('Web Audio buffer playback failed, trying HTML5 Audio fallback:', e);
      }
    }

    // Strategy B: Direct HTML5 Audio playback
    if (this.audio) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      this.audio.volume = 1.0;
      this.audio.currentTime = 0;
      const playPromise = this.audio.play();

      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            this.hasPlayed = true;
            this.isPlaying = true;
            this.pendingPlay = false;
            this.isAutoplayBlocked = false;
            this.notify();
          })
          .catch((err) => {
            console.log('Autoplay blocked by browser policy. Queued for user interaction:', err?.name);
            this.pendingPlay = true;
            this.isAutoplayBlocked = true;
            this.notify();
            this.setupEarlyGestureUnlock();
          });
      }
    }
  }

  /**
   * Resumes and plays audio once a user gesture occurs.
   */
  resumeIfPending() {
    if (!this.enabled) return;
    if (this.hasPlayed) return;
    this.init();

    // 1. Resume AudioContext
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    // 2. Play Web Audio buffer if ready
    if (this.ctx && this.audioBuffer) {
      try {
        const source = this.ctx.createBufferSource();
        source.buffer = this.audioBuffer;
        this.currentSource = source;

        const gainNode = this.ctx.createGain();
        gainNode.gain.setValueAtTime(1.0, this.ctx.currentTime);

        const compressor = this.ctx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-4, this.ctx.currentTime);
        compressor.knee.setValueAtTime(15, this.ctx.currentTime);
        compressor.ratio.setValueAtTime(8, this.ctx.currentTime);
        compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
        compressor.release.setValueAtTime(0.15, this.ctx.currentTime);

        source.connect(gainNode);
        gainNode.connect(compressor);
        compressor.connect(this.ctx.destination);

        source.start(0);
        this.hasPlayed = true;
        this.isPlaying = true;
        this.pendingPlay = false;
        this.isAutoplayBlocked = false;
        source.onended = () => {
          if (this.currentSource === source) {
            this.currentSource = null;
          }
          this.isPlaying = false;
          this.notify();
        };
        this.notify();
        return;
      } catch (_) {}
    }

    // 3. Fallback to HTML5 Audio
    if (this.audio) {
      this.audio.volume = 1.0;
      this.audio.currentTime = 0;
      this.audio
        .play()
        .then(() => {
          this.hasPlayed = true;
          this.isPlaying = true;
          this.pendingPlay = false;
          this.isAutoplayBlocked = false;
          this.notify();
        })
        .catch((e) => {
          console.warn('Gesture unlock audio.play error:', e);
        });
    }
  }

  stop() {
    this.pendingPlay = false;
    this.isAutoplayBlocked = false;
    if (this.currentSource) {
      try {
        this.currentSource.stop();
        this.currentSource.disconnect();
      } catch (e) {}
      this.currentSource = null;
    }
    if (this.audio) {
      try {
        this.audio.pause();
        this.audio.currentTime = 0;
      } catch (e) {}
    }
    this.isPlaying = false;
    this.notify();
  }
}

export const portalAudio = new PortalAudioEngine();

// Eager initialization on import / DOMContentLoaded
if (typeof window !== 'undefined') {
  portalAudio.init();
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => portalAudio.init(), { once: true });
  }
}
