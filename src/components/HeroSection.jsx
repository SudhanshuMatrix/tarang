import React, { useState, useEffect, useCallback, useRef } from 'react';
import InfoBar from './InfoBar';
import DrStrangePortal from './DrStrangePortal';
import { portalAudio } from '../utils/portalAudio';

export default function HeroSection({ onOpenModal = () => {}, isPageReady = true }) {
  const heroRef = useRef(null);
  const [audioPromptVisible, setAudioPromptVisible] = useState(false);
  const [isHeroInView, setIsHeroInView] = useState(true);

  // Play portal sound strictly when website is fully loaded and portal is starting to create
  const handlePortalStart = useCallback(() => {
    portalAudio.setEnabled(true);
    portalAudio.playOnLoopStart();
  }, []);

  // Section Visibility: Audio belongs strictly to the Hero Section.
  // When user scrolls down to other sections (About, Jersey, Events, etc.), stop audio immediately.
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const inView = entry.isIntersecting && entry.intersectionRatio >= 0.2;
        setIsHeroInView(inView);
        if (!inView) {
          portalAudio.setEnabled(false);
        } else {
          portalAudio.setEnabled(true);
        }
      },
      { threshold: [0, 0.2, 0.5] }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      portalAudio.setEnabled(false);
    };
  }, []);

  // Browser Autoplay Fallback (only while Hero section is visible):
  useEffect(() => {
    const unsubscribe = portalAudio.subscribe((state) => {
      setAudioPromptVisible(state.isAutoplayBlocked && !state.hasPlayed && isHeroInView);
    });

    const handleFirstGesture = () => {
      if (isHeroInView) {
        portalAudio.resumeIfPending();
      }
    };

    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('touchstart', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });

    return () => {
      unsubscribe();
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('touchstart', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, [isHeroInView]);

  return (
    <div
      ref={heroRef}
      id="home"
      className="relative min-h-screen w-full bg-[#030305] text-white flex flex-col justify-between overflow-hidden select-none pt-20 sm:pt-24 md:pt-28"
    >
      {/* 1. Main Background: Epic Sports Dusk Sunset & Stadium Silhouettes
          On mobile (< sm), centered strictly at 59% (focal center of the footballer kicking the soccer ball).
          On tablet/desktop, centers horizontally with stadium silhouettes. */}
      <div
        className="absolute inset-0 bg-cover bg-[59%_center] sm:bg-center md:bg-[center_top_20%] bg-no-repeat z-0 transform scale-[1.01]"
        style={{
          backgroundImage: "url('/hero-bg.jpg')",
        }}
      />

      {/* 2. Atmospheric Lighting & Depth Gradients */}
      {/* Top subtle vignette for crisp navbar contrast */}
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#030305]/90 via-[#030305]/40 to-transparent z-10 pointer-events-none" />

      {/* Center atmospheric radial warmth bloom */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full pointer-events-none z-10"
        style={{
          background: 'radial-gradient(circle, rgba(255, 110, 0, 0.18) 0%, rgba(255, 70, 0, 0.05) 50%, transparent 72%)',
        }}
      />

      {/* Bottom vignette for bottom info bar contrast */}
      <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#030305]/95 via-[#030305]/70 to-transparent z-10 pointer-events-none" />

      {/* 3. Center Hero Stage: Doctor Strange Portal + TARANG 4.0 Logo + Centered Typography */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 my-auto -mt-2 sm:-mt-4">
        {/* Unified Logo & Portal Container with locked 16:9 aspect ratio */}
        <div className="relative w-full max-w-[720px] sm:max-w-[780px] md:max-w-[850px] aspect-[1024/576] flex items-center justify-center">
          {/* Doctor Strange Eldritch Portal Layer */}
          <DrStrangePortal onStart={handlePortalStart} active={isPageReady} />

          {/* TARANG 4.0 Logo Image */}
          <img
            src="/tarang-logo-transparent.png"
            alt="TARANG 4.0"
            className="absolute inset-0 w-full h-full object-contain pointer-events-none z-20 drop-shadow-[0_15px_35px_rgba(0,0,0,0.85)] filter contrast-125"
            style={{
              filter: 'drop-shadow(0 0 25px rgba(255, 110, 0, 0.35)) drop-shadow(0 15px 30px rgba(0, 0, 0, 0.9))',
            }}
          />
        </div>

        {/* Hero Tagline & Centered Typography */}
        <div className="relative z-20 text-center -mt-6 sm:-mt-8 md:-mt-10 space-y-1.5 sm:space-y-2 px-2">
          {/* Tagline Header with Orange Dash */}
          <div className="inline-flex items-center justify-center gap-2 sm:gap-3">
            <span className="w-4 sm:w-7 h-[2.5px] bg-gradient-to-r from-orange-500 to-amber-400 rounded-full shadow-[0_0_10px_rgba(255,140,0,0.9)]" />
            <h2 className="font-space font-extrabold text-[11.5px] min-[360px]:text-[13px] sm:text-[15px] md:text-[17px] tracking-[0.14em] min-[380px]:tracking-[0.2em] sm:tracking-[0.24em] text-neutral-100 uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
              MORE THAN JUST A GAME
            </h2>
          </div>

          {/* Secondary Subtitle */}
          <p className="font-outfit font-normal text-[11px] sm:text-sm md:text-[15px] tracking-[0.14em] sm:tracking-[0.16em] text-neutral-300 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
            Sports. Spirit. Together.
          </p>
        </div>
      </main>

      {/* 4. Bottom Info Bar: All 3 Items strictly in ONE ROW + Right-Aligned GET READY Button */}
      <InfoBar onGetReadyClick={() => onOpenModal('REGISTER')} />

      {/* 5. Floating Audio Prompt (Only visible if browser blocked zero-gesture autoplay) */}
      {audioPromptVisible && (
        <div className="fixed bottom-24 sm:bottom-20 left-1/2 -translate-x-1/2 z-50 animate-bounce pointer-events-auto max-w-[90vw]">
          <button
            onClick={(e) => {
              e.stopPropagation();
              portalAudio.resumeIfPending();
            }}
            className="flex items-center gap-2 sm:gap-2.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-gradient-to-r from-orange-600 via-amber-500 to-yellow-400 text-black font-space font-extrabold text-[11px] sm:text-sm tracking-wider shadow-[0_0_25px_rgba(255,140,0,0.95)] cursor-pointer hover:scale-105 active:scale-95 transition-all border border-yellow-200/50 whitespace-nowrap"
          >
            <span className="text-sm sm:text-base animate-pulse">🔊</span>
            <span>TAP FOR SOUND</span>
          </button>
        </div>
      )}
    </div>
  );
}
