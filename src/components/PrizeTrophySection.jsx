import React from 'react';

export default function PrizeTrophySection() {
  const departments = [
    'CSE',
    'CSE IoT',
    'ECE',
    'ECE ACT',
    'Mechanical',
    'Civil',
    'MNC',
    'FTM',
    'EE'
  ];

  return (
    <section id="prizes" className="relative z-20 py-12 sm:py-20 md:py-24 px-4 sm:px-6 md:px-12 lg:px-16 overflow-hidden">
      {/* Soft ambient warm glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[500px] bg-amber-500/[0.06] rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10 space-y-8 sm:space-y-12">

        {/* Section Header */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h2 className="font-space font-black text-2xl sm:text-4xl md:text-5xl text-white tracking-tight uppercase leading-tight">
            BEST DEPARTMENT <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-300 bg-clip-text text-transparent">TROPHY & POINTS</span>
          </h2>
          <div className="w-16 sm:w-24 h-[2px] mx-auto bg-gradient-to-r from-transparent via-amber-500 to-transparent" />

          <p className="font-outfit text-neutral-300 text-xs sm:text-sm md:text-base leading-relaxed">
            Every match, race, and podium finish contributes points toward the overall championship trophy awarded to the top-performing engineering department at GEC Vaishali.
          </p>
        </div>

        {/* Minimal 2-Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">

          {/* Left Column: Trophy Photo */}
          <div className="md:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-[340px] rounded-2xl sm:rounded-3xl border border-white/10 bg-white/[0.02] p-3 sm:p-4 backdrop-blur-sm">
              <div className="relative rounded-xl sm:rounded-2xl overflow-hidden bg-black/40 flex items-center justify-center min-h-[320px] sm:min-h-[380px]">
                <img
                  src="/umang-best-department-trophy.jpg"
                  alt="Best Engineering Department Trophy - GEC Vaishali"
                  className="w-full h-full max-h-[380px] object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.6)]"
                />
              </div>

              <div className="mt-3 text-center px-2">
                <p className="font-space text-xs font-semibold uppercase tracking-wider text-amber-300">
                  Best Engineering Department
                </p>
                <p className="font-outfit text-[11px] text-neutral-400 mt-0.5">
                  UMANG 2026 • Rolling Championship Trophy
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Clean Scoring Table */}
          <div className="md:col-span-7 space-y-4 sm:space-y-5">

            {/* Team Sports Card */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:p-6 space-y-3.5 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-space font-bold text-sm sm:text-base text-white uppercase tracking-wide">
                    Team Sports
                  </h3>
                  <p className="font-outfit text-xs text-neutral-400">
                    Cricket, Volleyball, Kabaddi, Tug of War, Basketball, Badminton, Table Tennis
                  </p>
                </div>
                <span className="text-[11px] font-space text-amber-400/80 uppercase">
                  Squad Events
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl border border-white/5 bg-black/40 p-3 sm:p-3.5 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-space uppercase text-neutral-300 block">
                      Winner
                    </span>
                    <span className="text-[11px] font-outfit text-neutral-400">
                      Champions
                    </span>
                  </div>
                  <span className="font-space font-bold text-xl sm:text-2xl text-amber-300">
                    10 <span className="text-[10px] font-normal text-neutral-400">pts</span>
                  </span>
                </div>

                <div className="rounded-xl border border-white/5 bg-black/40 p-3 sm:p-3.5 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-space uppercase text-neutral-300 block">
                      Runner-up
                    </span>
                    <span className="text-[11px] font-outfit text-neutral-400">
                      Finalist
                    </span>
                  </div>
                  <span className="font-space font-bold text-xl sm:text-2xl text-neutral-200">
                    5 <span className="text-[10px] font-normal text-neutral-400">pts</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Individual Sports Card */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:p-6 space-y-3.5 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-space font-bold text-sm sm:text-base text-white uppercase tracking-wide">
                    Individual Sports
                  </h3>
                  <p className="font-outfit text-xs text-neutral-400">
                    Athletics, Chess, Carrom, Weightlifting, Push-Ups
                  </p>
                </div>
                <span className="text-[11px] font-space text-amber-400/80 uppercase">
                  Solo & Pairs
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl border border-white/5 bg-black/40 p-3 sm:p-3.5 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-space uppercase text-neutral-300 block">
                      Winner
                    </span>
                    <span className="text-[11px] font-outfit text-neutral-400">
                      Gold Medal
                    </span>
                  </div>
                  <span className="font-space font-bold text-xl sm:text-2xl text-amber-300">
                    5 <span className="text-[10px] font-normal text-neutral-400">pts</span>
                  </span>
                </div>

                <div className="rounded-xl border border-white/5 bg-black/40 p-3 sm:p-3.5 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-space uppercase text-neutral-300 block">
                      Runner-up
                    </span>
                    <span className="text-[11px] font-outfit text-neutral-400">
                      Silver Medal
                    </span>
                  </div>
                  <span className="font-space font-bold text-xl sm:text-2xl text-neutral-200">
                    2 <span className="text-[10px] font-normal text-neutral-400">pts</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Participating Branches */}
            <div className="rounded-2xl border border-white/5 bg-black/30 p-4 space-y-2">
              <span className="text-[11px] font-space text-neutral-400 uppercase tracking-wider block">
                Participating Engineering Branches
              </span>
              <div className="flex flex-wrap gap-1.5">
                {departments.map((dept) => (
                  <span
                    key={dept}
                    className="px-2.5 py-1 rounded-md bg-white/[0.03] border border-white/5 text-[11px] font-space text-neutral-300"
                  >
                    {dept}
                  </span>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
