import React, { useState, useEffect } from 'react';
import { portalAudio } from '../utils/portalAudio';

/**
 * TARANG 4.0 - Dynamic Ball Loader (Basketball Dribble Physics)
 * Features:
 * - Snappy, rhythmic basketball dribble cadence (~0.5s cycle)
 * - Palm-push acceleration, crisp court impact compression, and elastic snap rebound
 * - Synchronized floor contact shadow and radiating amber shockwave ripple
 * - Fully responsive for mobile (dvh support, adaptive travel height, compact typography)
 * - Early audio gesture unlock on touch/click
 */
export default function FootballLoader({ isLoading = true, onFinished = () => {} }) {
  const [shouldRender, setShouldRender] = useState(true);
  const [fadeAlpha, setFadeAlpha] = useState(1);
  const [isEntering, setIsEntering] = useState(false);
  const [earlyClick, setEarlyClick] = useState(false);

  const triggerEntry = () => {
    if (isEntering) return;
    setIsEntering(true);

    // 1. Activate audio on this exact user gesture
    portalAudio.unlockAudio();
    portalAudio.playOnLoopStart();

    // 2. Smoothly fade out the loader overlay
    setFadeAlpha(0);
    setTimeout(() => {
      setShouldRender(false);
      onFinished();
    }, 450);
  };

  const handleInteraction = (e) => {
    if (e && e.stopPropagation) {
      e.stopPropagation();
    }
    if (isLoading) {
      // Unlock audio early and remember user wanted to start
      portalAudio.unlockAudio();
      setEarlyClick(true);
    } else {
      triggerEntry();
    }
  };

  // If user clicked while still loading, proceed automatically as soon as loading completes
  useEffect(() => {
    if (!isLoading && earlyClick && !isEntering) {
      triggerEntry();
    }
  }, [isLoading, earlyClick, isEntering]);

  if (!shouldRender) return null;

  return (
    <div
      onClick={handleInteraction}
      onTouchStart={handleInteraction}
      className="fixed inset-0 z-[9999] bg-[#030305] flex flex-col items-center justify-center select-none transition-opacity duration-500 ease-out h-[100dvh] w-screen px-4 overflow-hidden cursor-pointer"
      style={{
        opacity: fadeAlpha,
        pointerEvents: shouldRender ? 'auto' : 'none'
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
            /* 90-degree perpendicular collision flush against the surface */
            transform: translateY(7px) scale(1.28, 0.72);
          }
          54% {
            /* Instant elastic vertical rebound straight up at 90 degrees */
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
      <div className="absolute w-[300px] h-[300px] sm:w-[450px] sm:h-[450px] rounded-full bg-gradient-to-r from-orange-600/20 via-amber-500/10 to-transparent blur-3xl pointer-events-none" />

      {/* Ball Dribble Arena Stage */}
      <div className="relative w-36 h-38 sm:w-44 sm:h-48 flex flex-col items-center justify-end">
        
        {/* Dynamic Ground Shockwave Ripple (triggers on each floor impact) */}
        <div
          className="absolute bottom-1 w-24 sm:w-32 h-6 sm:h-8 rounded-full border border-amber-400/60 pointer-events-none will-change-transform"
          style={{
            animation: 'dribbleRipple 0.48s infinite',
            boxShadow: '0 0 20px rgba(255, 140, 0, 0.6)'
          }}
        />

        {/* Dynamic Shadow on Ground (synchronously expands on impact) */}
        <div
          className="absolute bottom-2 w-16 sm:w-20 h-4 sm:h-5 rounded-full bg-black/85 blur-[2px] pointer-events-none will-change-transform"
          style={{
            animation: 'dribbleShadow 0.48s infinite',
            boxShadow: '0 0 12px rgba(0, 0, 0, 0.95)'
          }}
        />

        {/* Rhythmic Dribbling Ball with Squash & Rebound */}
        <div
          className="relative z-10 will-change-transform"
          style={{
            animation: 'basketballDribble 0.48s infinite',
            transformOrigin: 'bottom center'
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

            {/* Ember Atmosphere Glow */}
            <circle cx="50" cy="50" r="48" fill="url(#portalEmber)" />

            {/* Main Ball Sphere */}
            <circle cx="50" cy="50" r="45" fill="url(#ballShading)" stroke="#0d0e12" strokeWidth="2.5" />

            {/* Central Black Pentagon */}
            <polygon
              points="50,38 61,46 57,59 43,59 39,46"
              fill="#111317"
              stroke="#0d0e12"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />

            {/* Connecting Seams */}
            <line x1="50" y1="38" x2="50" y2="24" stroke="#111317" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="61" y1="46" x2="74" y2="42" stroke="#111317" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="57" y1="59" x2="66" y2="72" stroke="#111317" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="43" y1="59" x2="34" y2="72" stroke="#111317" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="39" y1="46" x2="26" y2="42" stroke="#111317" strokeWidth="2.2" strokeLinecap="round" />

            {/* Outer Patches */}
            <polygon points="50,24 40,15 60,15" fill="#111317" stroke="#0d0e12" strokeWidth="1.5" strokeLinejoin="round" />
            <polygon points="74,42 85,34 89,48" fill="#111317" stroke="#0d0e12" strokeWidth="1.5" strokeLinejoin="round" />
            <polygon points="66,72 79,75 70,86" fill="#111317" stroke="#0d0e12" strokeWidth="1.5" strokeLinejoin="round" />
            <polygon points="34,72 30,86 21,75" fill="#111317" stroke="#0d0e12" strokeWidth="1.5" strokeLinejoin="round" />
            <polygon points="26,42 11,48 15,34" fill="#111317" stroke="#0d0e12" strokeWidth="1.5" strokeLinejoin="round" />

            {/* Specular 3D Highlight Reflection */}
            <ellipse cx="38" cy="30" rx="14" ry="8" fill="#ffffff" fillOpacity="0.45" transform="rotate(-30 38 30)" />
          </svg>
        </div>
      </div>

      {/* Responsive Loading Typography */}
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

      {/* Responsive Sleek Progress Indicator */}
      <div className="w-36 sm:w-48 h-1 bg-white/10 rounded-full mt-3 sm:mt-4 overflow-hidden">
        <div
          className={`h-full bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 rounded-full ${
            isLoading ? 'animate-[pulse_0.8s_ease-in-out_infinite]' : 'shadow-[0_0_12px_rgba(255,180,0,0.9)]'
          }`}
          style={{ width: '100%' }}
        />
      </div>

      {/* Interactive Sound & Arena Entry State */}
      {isLoading ? (
        <div className="mt-4 flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] sm:text-xs font-outfit tracking-wider animate-pulse">
          <span>🔊</span>
          <span>Preparing sound & arena...</span>
        </div>
      ) : (
        <div className="mt-5 sm:mt-6 flex flex-col items-center gap-2 animate-in fade-in duration-300">
          <button
            type="button"
            onClick={handleInteraction}
            className="group relative px-6 py-3 sm:px-8 sm:py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 text-black font-space font-black text-xs sm:text-sm tracking-wider uppercase shadow-[0_0_30px_rgba(255,140,0,0.85)] hover:shadow-[0_0_50px_rgba(255,160,0,1)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer flex items-center gap-2.5 animate-bounce"
          >
            <span className="text-base sm:text-lg animate-pulse">🔊</span>
            <span>CLICK TO START YOUR JOURNEY</span>
            <span className="text-sm sm:text-base group-hover:translate-x-1 transition-transform">➔</span>
          </button>
          <p className="font-outfit text-[11px] sm:text-xs text-amber-300/80 tracking-widest uppercase font-medium">
            Tap anywhere to enter with sound
          </p>
        </div>
      )}
    </div>
  );
}
