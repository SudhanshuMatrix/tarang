import React, { useState } from 'react';
import { Play, Volume2 } from 'lucide-react';
import { portalAudio } from '../utils/portalAudio';

/**
 * TARANG 4.0 - Dynamic Loader & Experience Launcher
 * Features:
 * - Dynamic bouncing football while loading
 * - Replaced with radiant glowing PLAY BUTTON once website is fully loaded
 * - Synchronously triggers Doctor Strange fiery portal ring and sling-ring audio at the exact same instant
 */
export default function FootballLoader({
  isLoading = true,
  onStartPortal = () => {},
  onFinished = () => {},
}) {
  const [shouldRender, setShouldRender] = useState(true);
  const [fadeAlpha, setFadeAlpha] = useState(1);
  const [isEntering, setIsEntering] = useState(false);

  const triggerEntry = () => {
    if (isEntering) return;
    setIsEntering(true);

    // 1. Prime and authorize audio context synchronously on user gesture
    portalAudio.unlockAudio();
    portalAudio.setEnabled(true);

    // 2. Trigger Dr. Strange Portal ring animation and sling-ring sound at the EXACT same instant
    onStartPortal();
    portalAudio.playOnLoopStart();

    // 3. Smooth, swift fade out of the loader overlay
    setFadeAlpha(0);
    setTimeout(() => {
      setShouldRender(false);
      onFinished();
    }, 320);
  };

  const handleInteraction = (e) => {
    if (e && e.stopPropagation) {
      e.stopPropagation();
    }
    if (isLoading) {
      // Early gesture primes Web Audio context so it is ready with 0ms latency
      portalAudio.unlockAudio();
    } else {
      triggerEntry();
    }
  };

  if (!shouldRender) return null;

  return (
    <div
      onClick={handleInteraction}
      onTouchStart={handleInteraction}
      className="fixed inset-0 z-[9999] bg-[#030305] flex flex-col items-center justify-center select-none transition-opacity duration-300 ease-out h-[100dvh] w-full px-4 overflow-hidden cursor-pointer"
      style={{
        opacity: fadeAlpha,
        pointerEvents: isEntering ? 'none' : 'auto',
      }}
    >
      <style>{`
        :root {
          --dribble-h: -60px;
        }
        @media (min-width: 640px) {
          :root {
            --dribble-h: -82px;
          }
        }

        @keyframes basketballDribble {
          0% {
            transform: translateY(var(--dribble-h)) scale(1, 1);
            animation-timing-function: cubic-bezier(0.62, 0.04, 0.82, 0.35);
          }
          45% {
            transform: translateY(0px) scale(0.95, 1.08);
          }
          50% {
            transform: translateY(7px) scale(1.28, 0.72);
          }
          54% {
            transform: translateY(-4px) scale(0.88, 1.16);
            animation-timing-function: cubic-bezier(0.12, 0.72, 0.35, 1);
          }
          90% {
            transform: translateY(var(--dribble-h)) scale(1.02, 0.98);
          }
          100% {
            transform: translateY(var(--dribble-h)) scale(1, 1);
          }
        }

        @keyframes dribbleShadow {
          0%, 100% {
            transform: scale(0.3);
            opacity: 0.18;
          }
          50% {
            transform: scale(1.35);
            opacity: 0.95;
          }
        }

        @keyframes dribbleRipple {
          0%, 46% {
            transform: scale(0.4);
            opacity: 0;
          }
          50% {
            transform: scale(0.85);
            opacity: 0.85;
          }
          78% {
            transform: scale(1.5);
            opacity: 0;
          }
          100% {
            transform: scale(1.7);
            opacity: 0;
          }
        }
      `}</style>

      {/* Atmospheric Ambient Glow Backdrop */}
      <div className="absolute w-[300px] h-[300px] sm:w-[450px] sm:h-[450px] rounded-full bg-gradient-to-r from-orange-600/20 via-amber-500/15 to-transparent blur-3xl pointer-events-none" />

      {/* Central Stage: Dribbling Football while loading -> Replaced by Play Button when loaded */}
      <div className="relative w-36 h-38 sm:w-44 sm:h-48 flex flex-col items-center justify-center">
        {isLoading ? (
          /* ── 1. LOADING STATE: Basketball Dribble Football Animation ── */
          <div className="relative w-full h-full flex flex-col items-center justify-end">
            {/* Dynamic Ground Shockwave Ripple */}
            <div
              className="absolute bottom-1 w-24 sm:w-32 h-6 sm:h-8 rounded-full border border-amber-400/60 pointer-events-none will-change-transform"
              style={{
                animation: 'dribbleRipple 0.48s infinite',
                boxShadow: '0 0 20px rgba(255, 140, 0, 0.6)',
              }}
            />

            {/* Dynamic Shadow on Ground */}
            <div
              className="absolute bottom-2 w-16 sm:w-20 h-4 sm:h-5 rounded-full bg-black/85 blur-[2px] pointer-events-none will-change-transform"
              style={{
                animation: 'dribbleShadow 0.48s infinite',
                boxShadow: '0 0 12px rgba(0, 0, 0, 0.95)',
              }}
            />

            {/* Rhythmic Dribbling Ball with Squash & Rebound */}
            <div
              className="relative z-10 will-change-transform"
              style={{
                animation: 'basketballDribble 0.48s infinite',
                transformOrigin: 'bottom center',
              }}
            >
              <svg
                viewBox="0 0 100 100"
                className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 filter drop-shadow-[0_8px_18px_rgba(255,120,0,0.35)]"
              >
                <defs>
                  <radialGradient id="ballShading" cx="35%" cy="32%" r="68%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="60%" stopColor="#e2e4e8" />
                    <stop offset="85%" stopColor="#b4b8c0" />
                    <stop offset="100%" stopColor="#5a606d" />
                  </radialGradient>
                  <radialGradient id="portalEmber" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(255,140,0,0.35)" />
                    <stop offset="100%" stopColor="transparent" />
                  </radialGradient>
                </defs>

                <circle cx="50" cy="50" r="48" fill="url(#portalEmber)" />
                <circle cx="50" cy="50" r="45" fill="url(#ballShading)" stroke="#0d0e12" strokeWidth="2.5" />
                <polygon
                  points="50,38 61,46 57,59 43,59 39,46"
                  fill="#111317"
                  stroke="#0d0e12"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
                <line x1="50" y1="38" x2="50" y2="24" stroke="#111317" strokeWidth="2.2" strokeLinecap="round" />
                <line x1="61" y1="46" x2="74" y2="42" stroke="#111317" strokeWidth="2.2" strokeLinecap="round" />
                <line x1="57" y1="59" x2="66" y2="72" stroke="#111317" strokeWidth="2.2" strokeLinecap="round" />
                <line x1="43" y1="59" x2="34" y2="72" stroke="#111317" strokeWidth="2.2" strokeLinecap="round" />
                <line x1="39" y1="46" x2="26" y2="42" stroke="#111317" strokeWidth="2.2" strokeLinecap="round" />
                <polygon points="50,24 40,15 60,15" fill="#111317" stroke="#0d0e12" strokeWidth="1.5" strokeLinejoin="round" />
                <polygon points="74,42 85,34 89,48" fill="#111317" stroke="#0d0e12" strokeWidth="1.5" strokeLinejoin="round" />
                <polygon points="66,72 79,75 70,86" fill="#111317" stroke="#0d0e12" strokeWidth="1.5" strokeLinejoin="round" />
                <polygon points="34,72 30,86 21,75" fill="#111317" stroke="#0d0e12" strokeWidth="1.5" strokeLinejoin="round" />
                <polygon points="26,42 11,48 15,34" fill="#111317" stroke="#0d0e12" strokeWidth="1.5" strokeLinejoin="round" />
                <ellipse cx="38" cy="30" rx="14" ry="8" fill="#ffffff" fillOpacity="0.45" transform="rotate(-30 38 30)" />
              </svg>
            </div>
          </div>
        ) : (
          /* ── 2. FULLY LOADED: Radiant Eldritch PLAY BUTTON Replacement ── */
          <div className="relative flex items-center justify-center animate-in zoom-in-75 fade-in duration-500">
            {/* Outer Pulsing Shockwave Rings */}
            <div className="absolute -inset-4 sm:-inset-5 rounded-full border border-amber-400/40 animate-[ping_2.5s_cubic-bezier(0,0,0.2,1)_infinite] pointer-events-none" />
            <div className="absolute -inset-2 rounded-full border border-orange-500/50 animate-pulse pointer-events-none" />

            {/* Radiant Ambient Core Bloom */}
            <div className="absolute w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-gradient-to-r from-orange-600/40 via-amber-400/35 to-yellow-300/20 blur-xl pointer-events-none" />

            {/* Glowing Golden Play Disc */}
            <button
              type="button"
              onClick={handleInteraction}
              className="group relative z-10 w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-tr from-orange-600 via-amber-400 to-yellow-300 p-[3px] shadow-[0_0_40px_rgba(255,140,0,0.85)] hover:shadow-[0_0_65px_rgba(255,180,0,1)] hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer flex items-center justify-center"
            >
              <div className="w-full h-full rounded-full bg-[#08090f] group-hover:bg-[#12111c] flex items-center justify-center transition-colors">
                <Play className="w-9 h-9 sm:w-11 sm:h-11 text-amber-300 fill-amber-300 ml-1.5 filter drop-shadow-[0_0_12px_rgba(255,180,0,0.95)] transform group-hover:scale-110 transition-transform" />
              </div>
            </button>
          </div>
        )}
      </div>

      {/* Responsive Loading / Ready Typography */}
      <div className="text-center mt-4 sm:mt-6 space-y-1.5 sm:space-y-2">
        <h1 className="font-space font-black text-xl sm:text-2xl md:text-3xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-yellow-400">
          TARANG 4.0
        </h1>
        {isLoading ? (
          <div className="flex items-center justify-center gap-2">
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-amber-400 animate-ping" />
            <p className="font-outfit text-[11px] sm:text-xs md:text-sm uppercase tracking-[0.22em] text-neutral-300 font-semibold">
              IGNITING SPORTS ARENA...
            </p>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
            <p className="font-outfit text-[11px] sm:text-xs md:text-sm uppercase tracking-[0.22em] text-emerald-400 font-bold">
              SPORTS ARENA READY
            </p>
          </div>
        )}
      </div>

      {/* Progress Bar Indicator */}
      <div className="w-36 sm:w-48 h-1 bg-white/10 rounded-full mt-3 sm:mt-4 overflow-hidden">
        <div
          className={`h-full bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 rounded-full ${
            isLoading ? 'animate-[pulse_0.8s_ease-in-out_infinite]' : 'shadow-[0_0_12px_rgba(255,180,0,0.9)]'
          }`}
          style={{ width: '100%' }}
        />
      </div>

      {/* Click To Enter Prompt with Sound Cue */}
      {!isLoading && (
        <div className="mt-4 sm:mt-5 animate-in fade-in duration-300 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 font-space text-[11px] sm:text-xs uppercase tracking-wider font-bold shadow-[0_0_20px_rgba(255,140,0,0.3)] animate-pulse">
            <Volume2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>CLICK PLAY TO ENTER WITH SOUND</span>
          </div>
        </div>
      )}
    </div>
  );
}