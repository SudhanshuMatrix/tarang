import React, { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import defaultCoordinators from '../data/coordinators.json';

export default function StudentCoordinators({ showOnlyFeatured = true, onNavigate = () => {} }) {
  const [secretaries, setSecretaries] = useState(
    defaultCoordinators.secretaries || defaultCoordinators.studentCoordinators || []
  );

  useEffect(() => {
    fetch('/data/coordinators.json')
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error('Not found');
      })
      .then((json) => {
        if (json && Array.isArray(json.secretaries)) {
          setSecretaries(json.secretaries);
        } else if (json && Array.isArray(json.studentCoordinators)) {
          setSecretaries(json.studentCoordinators.filter(s => s.showOnHome));
        }
      })
      .catch(() => {});
  }, []);

  const displayedStudents = secretaries;

  return (
    <section id="student-coordinators" className="relative z-20 py-16 md:py-24 px-4 sm:px-6 md:px-12 lg:px-16 overflow-hidden">
      
      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-14">
          <h2 className="font-space font-extrabold text-3xl sm:text-4xl text-white tracking-tight uppercase leading-tight">
            STUDENT <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-400 bg-clip-text text-transparent">SPORTS SECRETARIES</span>
          </h2>

          <p className="font-outfit text-neutral-300 text-sm sm:text-base leading-relaxed">
            The central student leadership spearheading TARANG 4.0 tournament governance, logistics, and athlete operations.
          </p>
        </div>

        {/* Student Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedStudents.map((member) => {
            const isSudhanshu = member.name.toLowerCase().includes('sudhanshu');

            return (
              <div
                key={member.id}
                className="group relative rounded-3xl bg-black/50 border border-white/10 hover:border-amber-500/50 backdrop-blur-md overflow-hidden transition-all duration-300 flex flex-col justify-between"
              >
                {/* Top Accent Strip */}
                <div
                  className={`h-1 w-full bg-gradient-to-r ${
                    isSudhanshu
                      ? 'from-amber-400 via-orange-500 to-yellow-400'
                      : 'from-orange-500 to-amber-500'
                  }`}
                />

                <div className="p-6 space-y-4">
                  
                  {/* Avatar & Role Badge */}
                  <div className="flex items-center gap-4">
                    <div className="relative w-16 h-16 rounded-2xl border-2 border-amber-500/50 overflow-hidden shadow-[0_0_15px_rgba(255,160,0,0.25)] shrink-0 group-hover:scale-105 transition-transform duration-300">
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400";
                        }}
                      />
                    </div>

                    <div className="space-y-1">
                      <h3 className="font-space font-bold text-lg text-white group-hover:text-amber-300 transition-colors">
                        {member.name}
                      </h3>
                      <div className="inline-block px-2.5 py-0.5 rounded-lg border border-amber-500/30 bg-amber-950/40 text-amber-300 text-[11px] font-space font-semibold tracking-wider uppercase">
                        {member.role}
                      </div>
                    </div>
                  </div>

                  {/* Branch & Year */}
                  <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 text-xs font-outfit text-neutral-300">
                    <span className="text-neutral-400">Department:</span>{' '}
                    <span className="font-semibold text-white">{member.branch}</span>
                  </div>

                </div>

                {/* Footer Badge */}
                <div className="p-3.5 bg-white/[0.02] border-t border-white/10 text-center">
                  <span className="text-[11px] font-space text-neutral-400 uppercase tracking-wider">
                    TARANG 4.0 Executive Council
                  </span>
                </div>

              </div>
            );
          })}
        </div>

        {/* View All Coordinators Link */}
        <div className="mt-12 text-center">
          <button
            onClick={() => onNavigate('team', '#team')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 hover:bg-amber-500/10 border border-white/10 hover:border-amber-500/40 text-neutral-300 hover:text-amber-300 font-space font-bold text-xs uppercase tracking-widest transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <span>EXPLORE FULL COMMITTEE &amp; ALL COORDINATORS</span>
            <ArrowRight className="w-4 h-4 text-amber-400" />
          </button>
        </div>

      </div>
    </section>
  );
}
