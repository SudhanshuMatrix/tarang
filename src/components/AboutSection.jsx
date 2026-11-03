import React from 'react';

export default function AboutSection() {
  return (
    <section id="about" className="relative z-20 py-12 sm:py-20 md:py-28 px-4 sm:px-6 md:px-12 lg:px-16 overflow-hidden">
      {/* Subtle atmospheric ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-yellow-500/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-4xl lg:max-w-5xl mx-auto relative z-10 text-center space-y-6 sm:space-y-10">
        
        {/* Main Section Heading */}
        <div className="space-y-2.5 sm:space-y-3">
          <h2 className="font-space font-black text-2xl sm:text-4xl md:text-5xl lg:text-6xl text-white tracking-tight uppercase leading-tight">
            ABOUT <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-300 bg-clip-text text-transparent drop-shadow-[0_0_25px_rgba(255,160,0,0.3)]">TARANG 4.0</span>
          </h2>
          <div className="w-16 sm:w-24 h-[2px] mx-auto bg-gradient-to-r from-transparent via-amber-500 to-transparent" />
        </div>

        {/* 3 Paragraphs with Large, Editorial Typography */}
        <div className="space-y-4 sm:space-y-6 md:space-y-8 text-neutral-300 font-outfit text-sm sm:text-base md:text-lg lg:text-[20px] leading-[1.7] sm:leading-[1.85] font-normal tracking-wide text-center">
          
          <p className="text-neutral-200">
            <strong className="text-white font-semibold">TARANG 4.0</strong> is the premier annual sports festival of <span className="text-amber-300 font-medium">Government Engineering College, Vaishali</span> — a grand collegiate celebration uniting students and faculty across campus. Designed to ignite athletic passion, campus brotherhood, and the spirit of healthy competition, TARANG transforms our grounds into an arena of relentless grit, teamwork, and sporting glory across 12 competitive disciplines.
          </p>

          <p className="text-neutral-300">
            Beyond the engineering lecture halls and laboratory benches, the festival provides an electrifying proving ground where discipline meets raw talent. From boundary-smashing clashes on the cricket pitch to high-flying spikes on the volleyball court and tactical calculations on the chess board, every contest is an embodiment of physical fortitude, strategic brilliance, and mutual respect.
          </p>

          <p className="text-neutral-400">
            More than just an athletic tournament, TARANG is the living pulse of our institution's spirit. It is where lifelong friendships are forged, champions rise under stadium lights, and every participant carries forward the enduring values of perseverance, sportsmanship, and pride for GEC Vaishali.
          </p>

        </div>

      </div>
    </section>
  );
}
