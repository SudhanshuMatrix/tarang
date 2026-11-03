import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import defaultCoordinators from '../data/coordinators.json';

export default function TeamPage({ onBackToHome = () => {}, onOpenModal = () => {} }) {
  const [coordinatorsData, setCoordinatorsData] = useState(defaultCoordinators);
  const [activeFilter, setActiveFilter] = useState('ALL');

  useEffect(() => {
    fetch('/data/coordinators.json')
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error('Not found');
      })
      .then((json) => {
        if (json) setCoordinatorsData(json);
      })
      .catch(() => {});
  }, []);

  const secretaries = coordinatorsData.secretaries || defaultCoordinators.secretaries || [];
  const websiteManagement = coordinatorsData.websiteManagement || defaultCoordinators.websiteManagement || [];
  const mentors = coordinatorsData.mentors || defaultCoordinators.mentors || [];

  const filters = [
    { label: 'All Members', key: 'ALL' },
    { label: 'Secretaries', key: 'SECRETARIES' },
    { label: 'Website Management', key: 'WEBSITE' },
    { label: 'Mentors', key: 'MENTORS' },
  ];

  return (
    <div className="relative min-h-screen w-full bg-cover bg-center text-white select-none">
      
      {/* Top Banner Space for Fixed Navbar */}
      <div className="pt-24 sm:pt-36 pb-12 sm:pb-16 px-4 sm:px-6 md:px-12 lg:px-16 max-w-7xl mx-auto relative z-10 space-y-10 sm:space-y-16">
        
        {/* Breadcrumb Navigation */}
        <div>
          <button
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:border-amber-500/50 hover:bg-amber-950/30 text-neutral-300 hover:text-white text-xs font-space tracking-wider uppercase transition-all group cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-amber-400 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Home Arena</span>
          </button>
        </div>

        {/* Page Title & Filter Bar */}
        <div className="text-center max-w-3xl mx-auto space-y-3 sm:space-y-4">
          <h1 className="font-space font-black text-2xl sm:text-4xl md:text-5xl lg:text-6xl text-white tracking-tight uppercase leading-tight">
            ORGANIZING TEAM <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-300 bg-clip-text text-transparent">TARANG 4.0</span>
          </h1>

          <p className="font-outfit text-neutral-300 text-xs sm:text-base md:text-lg leading-relaxed">
            From student organizing secretaries to technical management and discipline sports mentors — meet the team orchestrating Government Engineering College, Vaishali's premier annual festival.
          </p>

          {/* Filter Pills */}
          <div className="flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap pt-2 sm:pt-4">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setActiveFilter(f.key)}
                className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-space font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                  activeFilter === f.key
                    ? 'bg-amber-400 text-black shadow-md'
                    : 'bg-black/40 border border-white/10 text-neutral-400 hover:text-white hover:border-white/30'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            1. SECRETARIES SECTION ("Secretories - all sectorries")
        ───────────────────────────────────────────────────────────── */}
        {(activeFilter === 'ALL' || activeFilter === 'SECRETARIES') && (
          <section className="space-y-8">
            <div className="text-center space-y-2">
              <h2 className="font-space font-extrabold text-2xl sm:text-3xl md:text-4xl text-white uppercase tracking-tight">
                ORGANIZING <span className="text-amber-400">SECRETARIES</span>
              </h2>
              <p className="font-outfit text-xs sm:text-sm text-neutral-400 max-w-xl mx-auto">
                The core student secretaries leading inter-branch coordination, fixtures, festival logistics, and tournament administration.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 max-w-5xl mx-auto">
              {secretaries.map((sec) => (
                <div
                  key={sec.id}
                  className="group relative rounded-2xl sm:rounded-3xl bg-black/60 border border-white/10 hover:border-amber-500/50 backdrop-blur-md overflow-hidden transition-all duration-300 flex flex-col justify-between"
                >
                  <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 via-orange-500 to-amber-300" />

                  <div className="p-5 sm:p-7 space-y-4 sm:space-y-5">
                    {/* Portrait Frame */}
                    <div className="relative w-28 h-28 sm:w-32 sm:h-32 mx-auto rounded-2xl border-2 border-amber-500/40 overflow-hidden shadow-[0_0_20px_rgba(255,160,0,0.25)] group-hover:scale-105 transition-transform duration-300 bg-neutral-900">
                      <img
                        src={sec.avatar}
                        alt={sec.name}
                        className="w-full h-full object-cover object-top"
                        onError={(e) => {
                          e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400";
                        }}
                      />
                    </div>

                    {/* Member Details */}
                    <div className="text-center space-y-1.5 sm:space-y-2">
                      <h3 className="font-space font-extrabold text-lg sm:text-xl text-white group-hover:text-amber-300 transition-colors">
                        {sec.name}
                      </h3>
                      <div className="inline-block px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-lg border border-amber-500/30 bg-amber-950/40 text-amber-300 text-[10.5px] sm:text-xs font-space font-bold tracking-wider uppercase">
                        {sec.role}
                      </div>
                      <p className="font-outfit text-xs text-neutral-400 pt-0.5 sm:pt-1">
                        {sec.branch}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="p-3 sm:p-3.5 bg-white/[0.02] border-t border-white/10 text-center">
                    <span className="text-[10px] sm:text-[11px] font-space text-neutral-400 uppercase tracking-wider">
                      TARANG 4.0 Executive Council
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ─────────────────────────────────────────────────────────────
            2. WEBSITE MANAGEMENT ("Website Management - Shudhanshu Kumar")
            Aligned to left, compact small section, no pills or long descriptions
        ───────────────────────────────────────────────────────────── */}
        {(activeFilter === 'ALL' || activeFilter === 'WEBSITE') && (
          <section className="space-y-4 max-w-5xl mx-auto w-full">
            <div className="text-left">
              <h2 className="font-space font-extrabold text-2xl sm:text-3xl text-white uppercase tracking-tight">
                WEBSITE <span className="text-amber-400">MANAGEMENT</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {websiteManagement.map((web) => (
                <div
                  key={web.id}
                  className="group relative rounded-2xl sm:rounded-3xl bg-black/60 border border-white/10 hover:border-amber-500/50 backdrop-blur-md overflow-hidden transition-all duration-300 flex flex-col justify-between"
                >
                  <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 via-orange-500 to-yellow-300" />

                  <div className="p-5 sm:p-7 space-y-4 sm:space-y-5">
                    {/* Portrait Frame */}
                    <div className="relative w-28 h-28 sm:w-32 sm:h-32 mx-auto rounded-2xl border-2 border-amber-500/40 overflow-hidden shadow-[0_0_20px_rgba(255,160,0,0.25)] group-hover:scale-105 transition-transform duration-300 bg-neutral-900">
                      <img
                        src={web.avatar}
                        alt={web.name}
                        className="w-full h-full object-cover object-top"
                        onError={(e) => {
                          e.target.src = "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400";
                        }}
                      />
                    </div>

                    {/* Member Details */}
                    <div className="text-center space-y-1.5 sm:space-y-2">
                      <h3 className="font-space font-extrabold text-lg sm:text-xl text-white group-hover:text-amber-300 transition-colors">
                        {web.name}
                      </h3>
                      <div className="inline-block px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-lg border border-amber-500/30 bg-amber-950/40 text-amber-300 text-[10.5px] sm:text-xs font-space font-bold tracking-wider uppercase">
                        {web.role}
                      </div>
                      <p className="font-outfit text-xs text-neutral-400 pt-0.5 sm:pt-1">
                        {web.branch || 'Website Architect & Technical Lead'}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="p-3 sm:p-3.5 bg-white/[0.02] border-t border-white/10 text-center">
                    <span className="text-[10px] sm:text-[11px] font-space text-neutral-400 uppercase tracking-wider">
                      TARANG 4.0 Technical Infrastructure
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ─────────────────────────────────────────────────────────────
            3. MENTORS SECTION ("Mentors - All other")
        ───────────────────────────────────────────────────────────── */}
        {(activeFilter === 'ALL' || activeFilter === 'MENTORS') && (
          <section className="space-y-8">
            <div className="text-center space-y-2">
              <h2 className="font-space font-extrabold text-2xl sm:text-3xl md:text-4xl text-white uppercase tracking-tight">
                DISCIPLINE <span className="text-amber-400">MENTORS &amp; COORDINATORS</span>
              </h2>
              <p className="font-outfit text-xs sm:text-sm text-neutral-400 max-w-xl mx-auto">
                Game mentors providing on-field technical guidance, referee coordination, and sport-specific tournament fixtures.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {mentors.map((men) => (
                <div
                  key={men.id}
                  className="group relative rounded-2xl sm:rounded-3xl bg-black/50 border border-white/10 hover:border-amber-500/40 backdrop-blur-md overflow-hidden transition-all duration-300 flex flex-col justify-between"
                >
                  <div className="h-1 w-full bg-gradient-to-r from-orange-500 to-amber-500" />

                  <div className="p-4 sm:p-5 space-y-3.5 sm:space-y-4">
                    {/* Mentor Portrait Frame */}
                    <div className="relative w-24 h-24 sm:w-28 sm:h-28 mx-auto rounded-2xl border-2 border-amber-500/30 overflow-hidden shadow-[0_0_15px_rgba(255,140,0,0.18)] group-hover:scale-105 transition-transform duration-300 bg-neutral-900">
                      <img
                        src={men.avatar}
                        alt={men.name}
                        className="w-full h-full object-cover object-top"
                        onError={(e) => {
                          e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400";
                        }}
                      />
                    </div>

                    {/* Member Details */}
                    <div className="text-center space-y-1 sm:space-y-1.5">
                      <h4 className="font-space font-bold text-sm sm:text-base text-white group-hover:text-amber-300 transition-colors">
                        {men.name}
                      </h4>
                      <div className="inline-block px-2.5 py-0.5 rounded-md border border-amber-500/30 bg-amber-950/40 text-amber-300 text-[10.5px] sm:text-[11px] font-space font-semibold tracking-wider uppercase">
                        {men.role}
                      </div>
                      <p className="font-outfit text-xs text-neutral-400 pt-0.5">
                        Game: <strong className="text-white">{men.game}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="p-2.5 sm:p-3 bg-white/[0.02] border-t border-white/10 text-center">
                    <span className="text-[10px] font-space text-neutral-500 uppercase tracking-wider">
                      Sports Mentors Council
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  );
}
