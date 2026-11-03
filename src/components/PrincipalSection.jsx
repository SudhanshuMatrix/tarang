import React, { useState, useEffect } from 'react';
import { Quote, Building2 } from 'lucide-react';
import defaultCoordinators from '../data/coordinators.json';

export default function PrincipalSection() {
  const [data, setData] = useState(defaultCoordinators.principal);

  useEffect(() => {
    fetch('/data/coordinators.json')
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error('Not found');
      })
      .then((json) => {
        if (json && json.principal) {
          setData(json.principal);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section id="principal" className="relative z-20 py-12 sm:py-20 md:py-28 px-4 sm:px-6 md:px-12 lg:px-16 overflow-hidden">
      
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* Section Header */}
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="font-space font-extrabold text-2xl sm:text-4xl md:text-5xl text-white tracking-tight uppercase leading-tight">
            VISION &amp; PATRONAGE <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-400 bg-clip-text text-transparent">FOR TARANG 4.0</span>
          </h2>
        </div>

        {/* Feature Patron Card */}
        <div className="relative rounded-2xl sm:rounded-3xl bg-gradient-to-br from-black/80 via-[#0a0d14]/90 to-black/80 border border-amber-500/30 p-5 sm:p-8 md:p-12 lg:p-16 backdrop-blur-xl shadow-[0_0_60px_rgba(255,165,0,0.15)] overflow-hidden">
          
          {/* Subtle Corner Glow Accent */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-amber-500/20 to-transparent rounded-bl-full pointer-events-none" />
          <div className="h-1.5 w-full absolute top-0 inset-x-0 bg-gradient-to-r from-orange-600 via-amber-400 to-yellow-400" />

          <div className="flex flex-col lg:flex-row items-center gap-6 sm:gap-8 lg:gap-14">
            
            {/* Principal Portrait Frame */}
            <div className="relative shrink-0 group">
              <div className="relative w-36 h-36 min-[380px]:w-44 min-[380px]:h-44 sm:w-56 sm:h-56 md:w-64 md:h-64 rounded-2xl sm:rounded-3xl border-2 border-amber-500/60 overflow-hidden shadow-[0_0_35px_rgba(255,140,0,0.3)] bg-slate-900 group-hover:scale-[1.02] transition-transform duration-300">
                <img
                  src={data.avatar}
                  alt={data.name}
                  className="w-full h-full object-cover object-top filter brightness-95 contrast-105"
                  onError={(e) => {
                    // Fallback to high quality academic portrait if URL changes
                    e.target.src = "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=500";
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              </div>
            </div>

            {/* Principal Statement */}
            <div className="flex-1 space-y-4 sm:space-y-6 text-center lg:text-left">
              <Quote className="w-8 h-8 sm:w-10 sm:h-10 text-amber-400/40 mx-auto lg:mx-0" />
              
              <blockquote className="font-outfit text-sm sm:text-lg md:text-xl text-neutral-200 leading-relaxed italic">
                "{data.quote}"
              </blockquote>

              <div className="pt-3 sm:pt-4 border-t border-white/10 space-y-1 sm:space-y-1.5">
                <h3 className="font-space font-extrabold text-xl sm:text-2xl md:text-3xl text-white tracking-wide uppercase">
                  {data.name}
                </h3>
                <p className="font-space text-xs sm:text-base font-bold text-amber-400 tracking-wider uppercase">
                  {data.role}
                </p>
                <p className="font-outfit text-xs sm:text-sm text-neutral-400 flex items-center justify-center lg:justify-start gap-1.5 sm:gap-2">
                  <Building2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />
                  <span>{data.institution}</span>
                </p>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
