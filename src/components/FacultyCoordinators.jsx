import React, { useState, useEffect } from 'react';
import defaultCoordinators from '../data/coordinators.json';

export default function FacultyCoordinators() {
  const [faculty, setFaculty] = useState(defaultCoordinators.facultyCoordinators || []);

  useEffect(() => {
    fetch('/data/coordinators.json')
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error('Not found');
      })
      .then((json) => {
        if (json && Array.isArray(json.facultyCoordinators)) {
          setFaculty(json.facultyCoordinators);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section id="faculty-coordinators" className="relative z-20 py-12 sm:py-16 md:py-24 px-4 sm:px-6 md:px-12 lg:px-16 overflow-hidden">
      
      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 sm:space-y-4 mb-8 sm:mb-14">
          <h2 className="font-space font-extrabold text-2xl sm:text-4xl text-white tracking-tight uppercase leading-tight">
            FACULTY <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-400 bg-clip-text text-transparent">SPORTS COUNCIL</span>
          </h2>

          <p className="font-outfit text-neutral-300 text-xs sm:text-base leading-relaxed">
            The dedicated academic faculty advisors leading tournament discipline, inter-collegiate coordination, and overall sports governance.
          </p>
        </div>

        {/* Faculty Grid - Centered 3-column layout on desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto gap-4 sm:gap-6 md:gap-8">
          {faculty.map((member) => (
            <div
              key={member.id}
              className="group relative rounded-2xl sm:rounded-3xl bg-black/50 border border-white/10 hover:border-amber-500/50 backdrop-blur-md overflow-hidden transition-all duration-300 flex flex-col justify-between"
            >
              {/* Top Accent Strip */}
              <div className="h-1 w-full bg-gradient-to-r from-orange-500 to-amber-400 opacity-60 group-hover:opacity-100 transition-opacity" />

              <div className="p-5 sm:p-6 space-y-3.5 sm:space-y-4">
                
                {/* Avatar with Glow Frame */}
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 mx-auto rounded-2xl border-2 border-amber-500/40 overflow-hidden shadow-[0_0_20px_rgba(255,160,0,0.2)] group-hover:scale-105 transition-transform duration-300">
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400";
                    }}
                  />
                </div>

                {/* Member Info */}
                <div className="text-center space-y-1">
                  <h3 className="font-space font-bold text-base sm:text-lg text-white group-hover:text-amber-300 transition-colors">
                    {member.name}
                  </h3>
                  <div className="inline-block px-2.5 py-0.5 rounded-lg border border-amber-500/30 bg-amber-950/40 text-amber-300 text-[10px] sm:text-[11px] font-space font-semibold tracking-wider uppercase">
                    {member.role}
                  </div>
                  <p className="font-outfit text-xs text-neutral-400 pt-1 leading-snug">
                    {member.department}
                  </p>
                </div>

              </div>

              {/* Council Badge Footer */}
              <div className="p-3 sm:p-3.5 bg-white/[0.02] border-t border-white/10 text-center">
                <span className="text-[10px] sm:text-[11px] font-space text-neutral-400 uppercase tracking-wider">
                  Academic Sports Advisory Council
                </span>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
