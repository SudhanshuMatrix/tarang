import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Play, Pause, Maximize2, X } from 'lucide-react';

const slides = [
  {
    id: 1,
    image: '/slider/slide-1.jpg',
    title: 'Clash of Champions',
    tag: 'Athletic Spirit',
    caption: 'Moments of unyielding determination and intense athletic battles from previous TARANG editions.',
  },
  {
    id: 2,
    image: '/slider/slide-2.jpg',
    title: 'Courts of Fire',
    tag: 'Team Synergy',
    caption: 'High-energy team action, electrifying rallies, and roaring cheers echoing across campus grounds.',
  },
  {
    id: 3,
    image: '/slider/slide-3.jpg',
    title: 'The Sprint for Glory',
    tag: 'Track & Field',
    caption: 'Athletes exploding off the starting blocks in pursuit of gold and athletic immortality.',
  },
  {
    id: 4,
    image: '/slider/slide-4.jpg',
    title: 'Unshakable Focus',
    tag: 'Precision & Power',
    caption: 'Calculated moves, nerves of steel, and flawless technique under high-stakes tournament pressure.',
  },
  {
    id: 5,
    image: '/slider/slide-5.jpg',
    title: 'Campus Brotherhood',
    tag: 'Sportsmanship',
    caption: 'Celebrating shared victory, mutual respect, and the unbreakable bond of sportsmanship.',
  },
  {
    id: 6,
    image: '/slider/slide-6.jpg',
    title: 'The Triumphant Stand',
    tag: 'Victory Podium',
    caption: 'Lifting the championship trophy high under the golden lights of GEC Vaishali.',
  },
];

export default function TextImagesSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [lightboxImg, setLightboxImg] = useState(null);
  const timerRef = useRef(null);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      nextSlide();
    }, 4500);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, currentIndex]);

  // Lock body scroll and listen for Escape key when lightbox is open
  useEffect(() => {
    if (lightboxImg) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const handleKeyDown = (e) => {
        if (e.key === 'Escape') setLightboxImg(null);
      };
      window.addEventListener('keydown', handleKeyDown);

      return () => {
        document.body.style.overflow = originalOverflow;
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [lightboxImg]);

  return (
    <section id="gallery" className="relative z-20 py-12 sm:py-16 md:py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4">
          <div>
            <h2 className="font-space font-extrabold text-2xl sm:text-3xl md:text-4xl text-white tracking-tight uppercase">
              VISUAL REEL OF <span className="text-orange-400">CHAMPIONS</span>
            </h2>
            <p className="font-outfit text-neutral-400 text-xs sm:text-base mt-1">
              Glimpses of high-flying action, victorious cheers, and memorable moments from the campus arenas.
            </p>
          </div>

          {/* Slider Controls */}
          <div className="flex items-center gap-2 self-end md:self-auto">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-2 sm:p-2.5 rounded-xl border border-white/10 bg-black/40 text-neutral-300 hover:text-white hover:border-amber-500/50 transition-colors cursor-pointer"
              title={isPlaying ? 'Pause auto-slide' : 'Resume auto-slide'}
            >
              {isPlaying ? <Pause className="w-4 h-4 text-amber-400" /> : <Play className="w-4 h-4 text-amber-400" />}
            </button>
            <button
              onClick={prevSlide}
              className="p-2 sm:p-2.5 rounded-xl border border-white/10 bg-black/40 text-neutral-300 hover:text-white hover:border-amber-500/50 transition-colors cursor-pointer"
              title="Previous slide"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button
              onClick={nextSlide}
              className="p-2 sm:p-2.5 rounded-xl border border-white/10 bg-black/40 text-neutral-300 hover:text-white hover:border-amber-500/50 transition-colors cursor-pointer"
              title="Next slide"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        {/* ── 2. Featured Main Showcase Slide ── */}
        <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] md:aspect-[16/9] rounded-2xl sm:rounded-3xl overflow-hidden border border-white/15 bg-black shadow-[0_0_50px_rgba(255,140,0,0.2)] group">
          
          {slides.map((slide, idx) => {
            const isActive = idx === currentIndex;
            return (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                  isActive ? 'opacity-100 z-10 scale-100' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="w-full h-full object-cover object-top transform transition-transform duration-1000 group-hover:scale-105"
                />

                {/* Vignettes for crisp contrast */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-transparent hidden md:block" />

                {/* Slide Caption Box */}
                <div className="absolute bottom-3 left-3 right-3 sm:bottom-6 sm:left-6 sm:right-6 md:bottom-10 md:left-10 md:max-w-xl z-20 space-y-1 sm:space-y-2">
                  <div className="inline-block px-2 sm:px-3 py-0.5 sm:py-1 rounded-lg border border-amber-400/50 bg-black/70 backdrop-blur-md font-space text-[10px] sm:text-[11px] font-bold tracking-widest text-amber-300 uppercase">
                    {slide.tag}
                  </div>
                  <h3 className="font-space font-extrabold text-lg min-[360px]:text-xl sm:text-3xl md:text-4xl text-white tracking-wide uppercase drop-shadow-md">
                    {slide.title}
                  </h3>
                  <p className="font-outfit text-[11px] sm:text-sm text-neutral-300 line-clamp-2 drop-shadow">
                    {slide.caption}
                  </p>
                </div>

                {/* Fullscreen Zoom Action */}
                <button
                  onClick={() => setLightboxImg(slide.image)}
                  className="absolute top-3 right-3 sm:top-6 sm:right-6 z-20 p-2 sm:p-2.5 rounded-full bg-black/60 border border-white/20 text-white hover:bg-amber-500 hover:text-black transition-all duration-200 cursor-pointer"
                  title="View full image"
                >
                  <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>
            );
          })}

          {/* Slide Indicator Progress Bars */}
          <div className="absolute top-3 left-4 sm:top-4 sm:left-6 z-20 flex gap-1.5 sm:gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`h-1 sm:h-1.5 rounded-full transition-all duration-300 ${
                  i === currentIndex ? 'w-6 sm:w-8 bg-amber-400' : 'w-2 bg-white/30 hover:bg-white/60'
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </div>

        {/* ── 3. Thumbnail Reel Strip ── */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-4 mt-3 sm:mt-6">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              onClick={() => setCurrentIndex(idx)}
              className={`relative aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all duration-300 group ${
                idx === currentIndex
                  ? 'border-amber-400 ring-2 ring-amber-400/40 scale-105'
                  : 'border-white/10 opacity-60 hover:opacity-100 hover:border-white/40'
              }`}
            >
              <img
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/20" />
            </button>
          ))}
        </div>

      </div>

      {/* ── Lightbox Modal for High-Resolution View ── */}
      {lightboxImg && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[99999] bg-black/95 backdrop-blur-lg flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setLightboxImg(null)}
        >
          <button
            onClick={() => setLightboxImg(null)}
            className="absolute top-6 right-6 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxImg}
            alt="Enlarged festival memory"
            className="max-w-full max-h-[90vh] object-contain rounded-2xl border border-white/20 shadow-[0_0_80px_rgba(255,140,0,0.3)] animate-in zoom-in-95 duration-200"
          />
        </div>,
        document.body
      )}

    </section>
  );
}
