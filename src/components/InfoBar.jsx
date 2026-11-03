import React from 'react';
import { Calendar, MapPin, Users, ArrowRight } from 'lucide-react';

export default function InfoBar({ onGetReadyClick }) {
  const infoItems = [
    {
      icon: Calendar,
      title: 'SPORTS EVENT',
      subtitle: 'TARANG 4.0',
    },
    {
      icon: MapPin,
      title: 'OUR CAMPUS',
      subtitle: 'PLAY GROUND',
    },
    {
      icon: Users,
      title: 'MULTIPLE GAMES',
      subtitle: 'TEAM & INDIVIDUAL',
    },
  ];

  return (
    <div className="relative z-20 w-full px-3 sm:px-6 md:px-12 lg:px-16 pb-6 sm:pb-8 md:pb-12 pt-2 sm:pt-4">
      <div className="w-full relative flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-5">
        
        {/* On Mobile: Balanced 3-column micro-grid with zero overflow */}
        <div className="w-full md:hidden grid grid-cols-3 gap-1.5 sm:gap-2 px-1 max-w-sm mx-auto">
          {infoItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex flex-col items-center text-center p-1.5 sm:p-2 rounded-xl bg-black/40 border border-white/5 backdrop-blur-sm"
              >
                <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center bg-orange-500/10 border border-orange-500/25 mb-1 sm:mb-1.5 shrink-0">
                  <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-orange-400" strokeWidth={1.8} />
                </div>
                <span className="font-space text-[8.5px] min-[360px]:text-[9.5px] sm:text-[10px] font-bold tracking-wider text-white uppercase leading-tight line-clamp-1">
                  {item.title}
                </span>
                <span className="font-outfit text-[7.5px] min-[360px]:text-[8.5px] sm:text-[9px] tracking-wider text-neutral-400 uppercase font-medium mt-0.5 leading-tight line-clamp-1">
                  {item.subtitle}
                </span>
              </div>
            );
          })}
        </div>

        {/* On Desktop: Original single-row flex with vertical divider lines */}
        <div className="hidden md:flex items-center justify-center mx-auto gap-8 lg:gap-10 whitespace-nowrap">
          {infoItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <React.Fragment key={item.title}>
                <div className="flex items-center gap-3.5 group cursor-default shrink-0">
                  {/* Icon */}
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-orange-500/10 border border-orange-500/25 group-hover:border-orange-500/60 transition-colors duration-300 shrink-0">
                    <Icon
                      className="w-5 h-5 text-orange-400 group-hover:text-amber-300 transition-colors duration-300"
                      strokeWidth={1.8}
                    />
                  </div>

                  {/* Text Details */}
                  <div className="flex flex-col">
                    <span className="font-space text-[13px] md:text-[14px] font-bold tracking-[0.16em] text-white uppercase leading-tight group-hover:text-orange-200 transition-colors">
                      {item.title}
                    </span>
                    <span className="font-outfit text-[11px] md:text-[12px] tracking-[0.18em] text-neutral-400 uppercase font-medium mt-0.5">
                      {item.subtitle}
                    </span>
                  </div>
                </div>

                {/* Vertical Divider between the items */}
                {idx < infoItems.length - 1 && (
                  <div className="w-[1px] h-8 bg-neutral-700/50 shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Right: GET READY Button moved to the far right edge of the layout */}
        <div className="w-full sm:w-auto flex justify-center md:absolute md:right-0 shrink-0">
          <button
            onClick={onGetReadyClick}
            className="group relative inline-flex items-center justify-center gap-2 sm:gap-3 px-6 sm:px-8 py-3 sm:py-3.5 w-full max-w-[280px] sm:w-auto rounded-full font-space font-extrabold text-[12px] sm:text-[13px] tracking-[0.2em] uppercase text-black glow-button transition-all duration-300 active:scale-95"
          >
            <span>GET READY</span>
            <ArrowRight
              className="w-4 h-4 text-black transition-transform duration-300 group-hover:translate-x-1.5"
              strokeWidth={2.5}
            />

            {/* Sheen reflection highlight */}
            <span className="absolute inset-0 rounded-full overflow-hidden pointer-events-none">
              <span className="absolute top-0 left-[-100%] w-[50%] h-full bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-[-20deg] group-hover:left-[200%] transition-all duration-700 ease-out" />
            </span>
          </button>
        </div>

      </div>
    </div>
  );
}
