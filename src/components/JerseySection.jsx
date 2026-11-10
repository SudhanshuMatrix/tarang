import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  ArrowRight,
  Flame,
  Check,
  Lock,
  Shirt,
  X,
} from 'lucide-react';

export default function JerseySection({
  onRegister = () => { },
  onOrderJersey = null,
  isJerseyPurchaseOpen = true
}) {
  const [showPausedModal, setShowPausedModal] = useState(false);
  const handleOrder = onOrderJersey || onRegister;

  const handleOrderClick = () => {
    if (!isJerseyPurchaseOpen) {
      setShowPausedModal(true);
      return;
    }
    handleOrder();
  };

  useEffect(() => {
    if (showPausedModal) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e) => {
        if (e.key === 'Escape') setShowPausedModal(false);
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = prevOverflow;
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [showPausedModal]);
  const points = [
    { title: 'Mandatory Rule', desc: 'Must be purchased & worn to participate in any of the 12 events.' },
    { title: 'Customized Print', desc: 'Your personalized Name and Squad Number #26 printed on back.' },
    { title: 'Official Emblems', desc: 'Features official GEC Vaishali crest and Sports Club insignia.' },
    { title: 'Pro Dry-Fit Fabric', desc: 'Breathable, lightweight sublimated performance athletic mesh.' },
    { title: 'Desk Pickup', desc: 'Collect your official tournament kit at GECV Sports Council Desk.' },
  ];

  return (
    <section
      id="jersey"
      className="relative z-20 py-12 sm:py-20 md:py-28 px-4 sm:px-6 md:px-12 lg:px-16 overflow-hidden select-none"
    >
      {/* Ambient Atmospheric Radial Glow */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-tr from-orange-600/15 via-amber-500/10 to-transparent rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 -translate-y-1/2 w-[450px] h-[450px] bg-gradient-to-bl from-amber-500/10 via-orange-600/10 to-transparent rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10 space-y-6 sm:space-y-12">

        {/* Section Header */}
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <h2 className="font-space font-black text-2xl sm:text-4xl md:text-5xl text-white tracking-tight uppercase leading-tight">
            OFFICIAL TARANG <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-300 bg-clip-text text-transparent">SPORTS JERSEY</span>
          </h2>
          <div className="w-16 sm:w-24 h-[2px] mx-auto bg-gradient-to-r from-transparent via-amber-500 to-transparent" />

          <p className="font-outfit text-neutral-300 text-xs sm:text-sm md:text-base leading-relaxed">
            The official battle armor for every athlete representing their department at TARANG 4.0.
          </p>
        </div>

        {/* Symmetrical 2-Card Showcase on PC & Mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 lg:gap-8 items-stretch">

          {/* Card 1: Official Jersey Visual */}
          <div
            onClick={handleOrderClick}
            className="relative group flex flex-col cursor-pointer"
            role="button"
            tabIndex={0}
            title={isJerseyPurchaseOpen ? "Click to Order & Customize Official Jersey" : "Jersey purchases currently paused"}
          >
            {/* Glowing Backdrop */}
            <div className="absolute -inset-1 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-orange-500/20 via-amber-500/25 to-yellow-500/15 blur-lg opacity-70 group-hover:opacity-100 transition duration-500 pointer-events-none" />

            {/* Jersey Card */}
            <div className="relative flex-1 flex flex-col rounded-2xl sm:rounded-3xl overflow-hidden border border-amber-500/40 group-hover:border-amber-400 bg-[#0c0d16] shadow-[0_0_40px_rgba(255,140,0,0.2)] transition-all">
              {/* Top Accent Gradient Line */}
              <div className="h-1 w-full bg-gradient-to-r from-orange-600 via-amber-400 to-yellow-400 shrink-0" />

              {/* Jersey Photo Preview - Fitted to container without cropping */}
              <div className="relative flex-1 w-full flex items-center justify-center min-h-[260px] sm:min-h-[340px] md:min-h-[380px] bg-gradient-to-b from-black/80 via-[#0a0b12] to-black/95 overflow-hidden">
                <img src="/tarang-official-jersey.jpeg"
                  alt="Official TARANG 26 Sports Jersey"
                  className="w-full h-full object-fit object-center drop-shadow-[0_12px_28px_rgba(0,0,0,0.8)] transform group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                />

                {/* Sleek Floating Price Tag */}
                <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10">
                  <span className="px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-xl bg-black/85 backdrop-blur-md border border-amber-400/50 shadow-lg text-amber-300 font-space font-black text-xs sm:text-base tracking-wide">
                    ₹399
                  </span>
                </div>
              </div>

              {/* Specs Strip */}
              <div className="px-4 sm:px-5 py-3 sm:py-3.5 bg-black/80 border-t border-white/10 flex items-center justify-between flex-wrap gap-2 text-[10.5px] sm:text-xs font-space text-neutral-300 shrink-0">
                <span className="text-neutral-200">
                  Sublimated Breathable Dry-Fit Mesh
                </span>
                <span className="text-amber-400 font-semibold">
                  Sizes: S • M • L • XL • XXL
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Tournament Participation Rule & Specifications */}
          <div className="relative group flex flex-col">
            {/* Glowing Backdrop */}
            <div className="absolute -inset-1 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-amber-500/20 via-orange-500/25 to-yellow-500/15 blur-lg opacity-70 group-hover:opacity-100 transition duration-500 pointer-events-none" />

            {/* Information Card */}
            <div className="relative flex-1 flex flex-col justify-between p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl overflow-hidden border border-amber-500/40 bg-[#0c0d16] shadow-[0_0_40px_rgba(255,140,0,0.2)]">
              {/* Top Accent Gradient Line */}
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-600" />

              <div className="space-y-4 sm:space-y-5 pt-1">
                {/* Rule Header Bar */}
                <div className="flex items-center justify-between gap-2.5 pb-3 sm:pb-4 border-b border-white/10 flex-wrap">
                  <div className="flex items-center gap-2 text-amber-400">
                    <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 shrink-0" />
                    <span className="font-space font-black text-xs sm:text-sm uppercase tracking-wider text-amber-300">
                      MANDATORY TOURNAMENT RULE
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-lg bg-amber-400/15 border border-amber-400/40 text-amber-300 font-space font-extrabold text-[11px] sm:text-xs tracking-wider shrink-0 shadow-sm">
                    ₹399 / ATHLETE
                  </span>
                </div>

                {/* Direct, Less-Text Notice */}
                <div className="p-3 sm:p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
                  <p className="font-space font-bold text-xs sm:text-sm text-neutral-100 uppercase tracking-wide leading-relaxed">
                    MANDATORY: <span className="text-amber-300 font-normal normal-case font-outfit text-xs sm:text-sm">Every participant must purchase this jersey before 9 November and wear this official jersey to compete in TARANG 4.0 .</span>
                  </p>
                </div>

                {/* Key Points List */}
                <div className="space-y-2.5 sm:space-y-3">
                  <span className="text-[11px] sm:text-xs font-space font-bold uppercase tracking-wider text-amber-400 block">
                    Key Specifications &amp; Details:
                  </span>
                  <div className="space-y-2 sm:space-y-2.5">
                    {points.map((pt, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm font-outfit text-neutral-300">
                        <div className="w-4 h-4 rounded-full bg-amber-400/20 border border-amber-400/40 flex items-center justify-center shrink-0 mt-0.5 text-amber-400">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <div className="leading-snug">
                          <strong className="text-neutral-100 font-semibold">{pt.title}: </strong>
                          <span className="text-neutral-300">{pt.desc}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Button at Bottom */}
              <div className="pt-5 sm:pt-7 space-y-2 border-t border-white/10 mt-5 sm:mt-6">
                {isJerseyPurchaseOpen ? (
                  <button
                    type="button"
                    onClick={handleOrderClick}
                    className="w-full py-3.5 sm:py-4 px-3 rounded-xl bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 hover:from-orange-400 hover:to-amber-300 text-black font-space font-black text-xs sm:text-sm uppercase tracking-wider shadow-[0_0_25px_rgba(255,140,0,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Flame className="w-4 h-4 text-black shrink-0" />
                    <span>BUY JERSEY • ₹399</span>
                    <ArrowRight className="w-4 h-4 text-black shrink-0" />
                  </button>
                ) : (
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={handleOrderClick}
                      className="w-full py-3.5 sm:py-4 px-3 rounded-xl bg-neutral-900 border border-red-500/40 text-neutral-300 font-space font-bold text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-neutral-800/80 transition-all cursor-pointer"
                    >
                      <Lock className="w-4 h-4 text-red-400 shrink-0" />
                      <span className="text-red-300">PURCHASES TEMPORARILY PAUSED</span>
                    </button>
                    <p className="text-[10.5px] text-center text-red-400/90 font-space uppercase">
                      Online jersey orders closed by Sports Council
                    </p>
                  </div>
                )}

                <p className="text-[10px] sm:text-[11px] font-space text-neutral-400 uppercase tracking-wider text-center">
                  Distribution at GECV Sports Council Desk
                </p>
              </div>

            </div>
          </div>

        </div>

      </div>

      {/* Minimal Jersey Orders Paused Popup Modal (Mounted to document.body via Portal) */}
      {showPausedModal && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setShowPausedModal(false)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl bg-[#0c0d16] border border-amber-500/40 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.95),0_0_40px_rgba(255,140,0,0.3)] text-left space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Accent Gradient Line */}
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-400 rounded-t-2xl" />

            <div className="flex items-start justify-between gap-3 pt-1">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-400 shrink-0">
                  <Shirt className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-space font-bold text-base text-white uppercase tracking-wide">
                    Jersey Bookings Paused
                  </h3>
                  <span className="text-[11px] font-space text-amber-400 uppercase tracking-wider">
                    TARANG 4.0 Official Kit
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowPausedModal(false)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs sm:text-sm font-outfit text-neutral-200 leading-relaxed">
              Online jersey bookings and customizations are currently paused by the Sports Council.
              For inquiries regarding offline desk allocations or pending orders, please visit the <strong className="text-amber-300 font-semibold">GECV Sports Council Desk</strong>.
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowPausedModal(false)}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 hover:from-orange-400 hover:to-amber-300 text-black font-space font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 active:scale-95 transition-all cursor-pointer"
              >
                Understood
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}