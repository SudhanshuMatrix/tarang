import React, { useState, useEffect } from 'react';

/**
 * TARANG 4.0 - Football Bouncing Loader
 * Features:
 * - Physics-based bounce with squash & stretch on impact
 * - Synchronized ground impact shadow and fiery portal energy ring
 * - Smooth fade out transition when page is fully loaded
 */
export default function FootballLoader({ isLoading = true, onFinished = () => {} }) {
  const [shouldRender, setShouldRender] = useState(true);
  const [fadeAlpha, setFadeAlpha] = useState(1);

  useEffect(() => {
    if (!isLoading) {
      // Begin smooth fade-out
      setFadeAlpha(0);
      const timer = setTimeout(() => {
        setShouldRender(false);
        onFinished();
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [isLoading, onFinished]);

  if (!shouldRender) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] bg-[#030305] flex flex-col items-center justify-center select-none transition-opacity duration-500 ease-out"
      style={{
        opacity: fadeAlpha,
        pointerEvents: isLoading ? 'auto' : 'none'
      }}
    >
      <style>{`
        @keyframes footballBounce {
          0% {
            transform: translateY(-85px) rotate(-15deg) scale(1, 1);
            animation-timing-function: cubic-bezier(0.55, 0.055, 0.675, 0.19);
          }
          46% {
            transform: translateY(0px) rotate(45deg) scale(1, 1);
          }
          50% {
            transform: translateY(10px) rotate(60deg) scale(1.22, 0.78);
          }
          55% {
            transform: translateY(0px) rotate(75deg) scale(0.88, 1.14);
            animation-timing-function: cubic-bezier(0.215, 0.61, 0.355, 1);
          }
          100% {
            transform: translateY(-85px) rotate(165deg) scale(1, 1);
          }
        }

        @keyframes shadowPulse {
          0%, 100% {
            transform: scale(0.35);
            opacity: 0.2;
          }
          50% {
            transform: scale(1.3);
            opacity: 0.85;
          }
        }

        @keyframes ringEnergy {
          0%, 100% {
            transform: scale(0.6);
            opacity: 0.15;
          }
          50% {
            transform: scale(1.4);
            opacity: 0.7;
          }
        }
      `}</style>

      {/* Atmospheric Orange Glow Backdrop */}
      <div className="absolute w-[450px] h-[450px] rounded-full bg-gradient-to-r from-orange-600/20 via-amber-500/10 to-transparent blur-3xl pointer-events-none" />

      {/* Football Bouncing Stage */}
      <div className="relative w-44 h-48 flex flex-col items-center justify-end">
        
        {/* Dynamic Portal Ground Ring */}
        <div
          className="absolute bottom-2 w-28 h-7 rounded-full border border-amber-500/40 pointer-events-none"
          style={{
            animation: 'ringEnergy 0.75s infinite',
            boxShadow: '0 0 25px rgba(255, 120, 0, 0.5)'
          }}
        />

        {/* Dynamic Shadow on Ground */}
        <div
          className="absolute bottom-3 w-20 h-5 rounded-full bg-black/80 blur-xs pointer-events-none"
          style={{
            animation: 'shadowPulse 0.75s infinite',
            boxShadow: '0 0 15px rgba(0, 0, 0, 0.9)'
          }}
        />

        {/* Bouncing Soccer Ball */}
        <div
          className="relative z-10"
          style={{
            animation: 'footballBounce 0.75s infinite',
            transformOrigin: 'bottom center'
          }}
        >
          <svg
            viewBox="0 0 100 100"
            className="w-20 h-20 sm:w-24 sm:h-24 filter drop-shadow-[0_8px_20px_rgba(255,120,0,0.35)]"
          >
            <defs>
              <radialGradient id="footballShade" cx="35%" cy="32%" r="68%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="60%" stopColor="#e2e4e8" />
                <stop offset="85%" stopColor="#b4b8c0" />
                <stop offset="100%" stopColor="#5a606d" />
              </radialGradient>
              <radialGradient id="portalEmberGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(255,140,0,0.35)" />
                <stop offset="100%" stopColor="transparent" />
              </radialGradient>
            </defs>

            {/* Ember Atmosphere behind Ball */}
            <circle cx="50" cy="50" r="48" fill="url(#portalEmberGlow)" />

            {/* Main Ball Sphere */}
            <circle cx="50" cy="50" r="45" fill="url(#footballShade)" stroke="#0d0e12" strokeWidth="2.5" />

            {/* Classic Central Black Pentagon */}
            <polygon
              points="50,38 61,46 57,59 43,59 39,46"
              fill="#111317"
              stroke="#0d0e12"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />

            {/* Seams from Center to Outer Patches */}
            <line x1="50" y1="38" x2="50" y2="24" stroke="#111317" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="61" y1="46" x2="74" y2="42" stroke="#111317" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="57" y1="59" x2="66" y2="72" stroke="#111317" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="43" y1="59" x2="34" y2="72" stroke="#111317" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="39" y1="46" x2="26" y2="42" stroke="#111317" strokeWidth="2.2" strokeLinecap="round" />

            {/* Top Patch */}
            <polygon points="50,24 40,15 60,15" fill="#111317" stroke="#0d0e12" strokeWidth="1.5" strokeLinejoin="round" />
            {/* Top-Right Patch */}
            <polygon points="74,42 85,34 89,48" fill="#111317" stroke="#0d0e12" strokeWidth="1.5" strokeLinejoin="round" />
            {/* Bottom-Right Patch */}
            <polygon points="66,72 79,75 70,86" fill="#111317" stroke="#0d0e12" strokeWidth="1.5" strokeLinejoin="round" />
            {/* Bottom-Left Patch */}
            <polygon points="34,72 30,86 21,75" fill="#111317" stroke="#0d0e12" strokeWidth="1.5" strokeLinejoin="round" />
            {/* Top-Left Patch */}
            <polygon points="26,42 11,48 15,34" fill="#111317" stroke="#0d0e12" strokeWidth="1.5" strokeLinejoin="round" />

            {/* Specular 3D Highlight Sheen */}
            <ellipse cx="38" cy="30" rx="14" ry="8" fill="#ffffff" fillOpacity="0.45" transform="rotate(-30 38 30)" />
          </svg>
        </div>
      </div>

      {/* Loading Branding & Subtitle */}
      <div className="text-center mt-6 space-y-2">
        <h1 className="font-space font-black text-2xl sm:text-3xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-yellow-400">
          TARANG 4.0
        </h1>
        <div className="flex items-center justify-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          <p className="font-outfit text-xs sm:text-sm uppercase tracking-[0.22em] text-neutral-300 font-semibold">
            IGNITING SPORTS ARENA...
          </p>
        </div>
      </div>

      {/* Subtle Progress Bar */}
      <div className="w-48 h-1 bg-white/10 rounded-full mt-4 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 rounded-full animate-[pulse_1s_ease-in-out_infinite]"
          style={{ width: '100%' }}
        />
      </div>
    </div>
  );
}
