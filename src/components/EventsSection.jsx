import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Trophy,
  Flame,
  Zap,
  Target,
  Shield,
  Crown,
  Crosshair,
  Gauge,
  Activity,
  Dumbbell,
  Users,
  Search,
  Filter,
  ArrowRight,
  Sparkles,
  ChevronDown,
  FileText,
  ExternalLink,
  CheckCircle,
  Lock,
  AlertCircle,
  X
} from 'lucide-react';
import defaultEvents from '../data/events.json';

// Icon mapping
const iconMap = {
  Trophy: Trophy,
  Flame: Flame,
  Zap: Zap,
  Target: Target,
  Shield: Shield,
  Crown: Crown,
  Crosshair: Crosshair,
  Gauge: Gauge,
  Activity: Activity,
  Dumbbell: Dumbbell,
  Users: Users,
};

// Custom icons provided in public/events/
const defaultEventIcons = {
  cricket: '/events/cricket-game-svgrepo-com.svg',
  volleyball: '/events/volleyball-svgrepo-com.svg',
  badminton: '/events/badminton-svgrepo-com.svg',
  'table-tennis': '/events/table-tennis-racket-and-ball-svgrepo-com.svg',
  kabaddi: '/events/kabaddi.png',
  chess: '/events/chess-chess-piece-svgrepo-com.svg',
  carrom: '/events/carrom.png',
  athletics: '/events/athletics-svgrepo-com.svg',
  basketball: '/events/basketball-svgrepo-com.svg',
  weightlifting: '/events/biceps.png',
  'tug-of-war': '/events/struggle.png',
  'push-ups': '/events/push-up.png',
  'push-up': '/events/push-up.png',
};

export default function EventsSection({
  onSelectEventForRegister = () => { },
  participantUser = null,
  isRegistrationOpen = true,
}) {
  const [eventsList, setEventsList] = useState(defaultEvents);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedEligibility, setSelectedEligibility] = useState('ALL');
  const [registeredSports, setRegisteredSports] = useState([]);
  const [userRegisteredRecords, setUserRegisteredRecords] = useState([]);
  const [showClosedModal, setShowClosedModal] = useState(false);

  useEffect(() => {
    if (showClosedModal) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e) => {
        if (e.key === 'Escape') setShowClosedModal(false);
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = prevOverflow;
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [showClosedModal]);

  // Fetch registered events if participant is logged in
  useEffect(() => {
    const roll = (participantUser?.rollNo || '').trim().toLowerCase();
    const email = (participantUser?.email || '').trim().toLowerCase();

    const loadRegs = async () => {
      let records = [];

      // Check local storage
      try {
        const local = JSON.parse(localStorage.getItem('tarang_registrations') || '[]');
        local.forEach((r) => {
          const matchRoll = roll && r.rollNo && r.rollNo.trim().toLowerCase() === roll;
          const matchEmail = email && r.email && r.email.trim().toLowerCase() === email;
          const matchRoster = roll && Array.isArray(r.compiledRoster) && r.compiledRoster.some(
            (p) => p && p.rollNo && String(p.rollNo).trim().toLowerCase() === roll
          );
          if (matchRoll || matchEmail || matchRoster || (!roll && !email && r.sportTitle)) {
            records.push(r);
          }
        });
      } catch (e) { }

      // Check server API
      if (participantUser && (roll || email)) {
        try {
          const res = await fetch(`/api/participant/my-events?rollNo=${encodeURIComponent(participantUser.rollNo || '')}&email=${encodeURIComponent(participantUser.email || '')}`);
          if (res.ok) {
            const data = await res.json();
            if (data.success && Array.isArray(data.events)) {
              data.events.forEach((ev) => {
                if (!records.some(r => r.regId === ev.regId)) {
                  records.push(ev);
                }
              });
            }
          }
        } catch (e) { }
      }

      setUserRegisteredRecords(records);
      const regTitles = records.map(r => (r.sportTitle || '').trim().toLowerCase()).filter(Boolean);
      setRegisteredSports([...new Set(regTitles)]);
    };

    loadRegs();
    window.addEventListener('storage', loadRegs);
    window.addEventListener('focus', loadRegs);
    return () => {
      window.removeEventListener('storage', loadRegs);
      window.removeEventListener('focus', loadRegs);
    };
  }, [participantUser]);

  // Attempt to fetch fresh data from public/data/events.json if available
  useEffect(() => {
    fetch('/data/events.json')
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error('Not found');
      })
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setEventsList(data);
        }
      })
      .catch(() => {
        // Fallback to imported defaultEvents
      });
  }, []);

  const categories = [
    'ALL',
    'Team Sport',
    'Track & Field',
    'Mind Sports',
    'Board & Precision',
    'Strength & Power',
  ];

  const eligibilityFilters = ['ALL', 'Boys', 'Girls', 'Faculty'];

  // Filter events
  const filteredEvents = eventsList.filter((event) => {
    const matchesSearch =
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.tagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (event.subEvents &&
        event.subEvents.some((sub) => sub.toLowerCase().includes(searchQuery.toLowerCase())));

    const matchesCategory =
      selectedCategory === 'ALL' ||
      event.category.toLowerCase() === selectedCategory.toLowerCase();

    const matchesEligibility =
      selectedEligibility === 'ALL' ||
      event.eligibility.some((e) =>
        e.toLowerCase().includes(selectedEligibility.toLowerCase())
      );

    return matchesSearch && matchesCategory && matchesEligibility;
  });

  return (
    <section id="events" className="relative z-20 py-12 sm:py-20 md:py-28 px-4 sm:px-6 md:px-12 lg:px-16 overflow-hidden">

      {/* Ambient background glows */}
      <div className="absolute top-1/4 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-0 w-96 h-96 bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 sm:space-y-4 mb-8 sm:mb-12">
          <h2 className="font-space font-extrabold text-2xl sm:text-4xl md:text-5xl text-white tracking-tight uppercase leading-tight">
            OFFICIAL <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-400 bg-clip-text text-transparent">CHAMPIONSHIP DISCIPLINES</span>
          </h2>

          <p className="font-outfit text-neutral-300 text-xs sm:text-base md:text-lg leading-relaxed">
            Every participant must registor in events before <b>15</b> November to compete in TARANG 4.0.
          </p>
        </div>

        {/* ── Search & Filter Controls ── */}
        <div className="space-y-3 sm:space-y-4 mb-8 sm:mb-10">

          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative w-full md:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                placeholder="Search games, sprints, rules..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-black/60 border border-white/10 focus:border-amber-500/60 focus:outline-none text-white text-sm placeholder-neutral-500 font-outfit transition-colors shadow-inner"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-neutral-400 hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Desktop Eligibility Pills (Boys / Girls / Faculty) */}
            <div className="hidden md:flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <span className="text-xs text-neutral-400 font-space tracking-wider uppercase mr-1">
                Category:
              </span>
              {eligibilityFilters.map((elig) => (
                <button
                  key={elig}
                  onClick={() => setSelectedEligibility(elig)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-space font-semibold tracking-wide transition-all ${selectedEligibility === elig
                    ? 'bg-amber-500 text-black shadow-[0_0_15px_rgba(255,165,0,0.4)]'
                    : 'bg-white/5 text-neutral-300 hover:bg-white/10 hover:text-white border border-white/10'
                    }`}
                >
                  {elig}
                </button>
              ))}
            </div>
          </div>

          {/* ── MOBILE VERSION: ELEGANT FILTER DROPDOWNS (< md) ── */}
          <div className="grid grid-cols-2 gap-2.5 md:hidden pt-1">
            {/* 1. Discipline Category Dropdown */}
            <div className="space-y-1">
              <span className="text-[10px] text-neutral-400 font-space uppercase tracking-wider block">
                Discipline:
              </span>
              <div className="relative">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full appearance-none pl-3 pr-8 py-2.5 rounded-xl bg-black/80 border border-amber-500/40 text-amber-300 font-space text-xs font-semibold focus:border-amber-400 focus:outline-none cursor-pointer shadow-sm truncate"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat} className="bg-neutral-900 text-white">
                      {cat === 'ALL' ? 'All Disciplines' : cat}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-amber-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* 2. Open To / Eligibility Dropdown */}
            <div className="space-y-1">
              <span className="text-[10px] text-neutral-400 font-space uppercase tracking-wider block">
                Open To:
              </span>
              <div className="relative">
                <select
                  value={selectedEligibility}
                  onChange={(e) => setSelectedEligibility(e.target.value)}
                  className="w-full appearance-none pl-3 pr-8 py-2.5 rounded-xl bg-black/80 border border-amber-500/40 text-amber-300 font-space text-xs font-semibold focus:border-amber-400 focus:outline-none cursor-pointer shadow-sm truncate"
                >
                  {eligibilityFilters.map((elig) => (
                    <option key={elig} value={elig} className="bg-neutral-900 text-white">
                      {elig === 'ALL' ? 'All Categories' : elig}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-amber-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Desktop Category Tabs (>= md) */}
          <div className="hidden md:flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none font-space text-xs">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl whitespace-nowrap transition-all duration-200 uppercase tracking-wider font-semibold ${selectedCategory === cat
                  ? 'border border-orange-500/60 bg-gradient-to-r from-orange-500/20 to-amber-500/20 text-amber-300 shadow-[0_0_15px_rgba(255,120,0,0.2)]'
                  : 'border border-white/10 bg-black/30 text-neutral-400 hover:text-white hover:border-white/25'
                  }`}
              >
                {cat === 'ALL' ? 'All Disciplines' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* ── Paused Registrations Notice ── */}
        {!isRegistrationOpen && (
          <div className="mb-6 sm:mb-8 mx-auto max-w-2xl px-4 py-2.5 sm:px-5 sm:py-3 rounded-full sm:rounded-2xl bg-gradient-to-r from-red-950/40 via-red-900/20 to-red-950/40 border border-red-500/35 flex items-center justify-center gap-2 sm:gap-2.5 text-center shadow-lg shadow-red-950/20">
            <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-red-500/20 border border-red-500/35 flex items-center justify-center text-red-400 shrink-0">
              <Lock className="w-3 h-3" />
            </div>
            <p className="font-space text-xs tracking-wide leading-none whitespace-nowrap sm:whitespace-normal">
              <span className="font-bold text-red-300 uppercase">
                Registration Closed
              </span>
              <span className="hidden sm:inline font-outfit text-neutral-300 text-xs ml-2">
                — Registered athletes can still view official passes
              </span>
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
          {filteredEvents.map((event) => {
            const FallbackIcon = iconMap[event.icon] || Trophy;
            const customIconSrc = event.iconUrl || defaultEventIcons[event.id];
            const eventSportTitleLower = (event.title || '').trim().toLowerCase();
            const isRegistered = registeredSports.includes(eventSportTitleLower);
            const isAthletics = event.id === 'athletics' || eventSportTitleLower.includes('athletic');

            // Collect all sub-events registered for this sport
            const userRegisteredSubEvents = new Set();
            userRegisteredRecords.forEach((r) => {
              if ((r.sportTitle || '').trim().toLowerCase() === eventSportTitleLower) {
                if (Array.isArray(r.selectedSubEvents)) {
                  r.selectedSubEvents.forEach((s) => {
                    if (s) userRegisteredSubEvents.add(s.trim().toLowerCase());
                  });
                }
              }
            });

            return (
              <div
                key={event.id}
                className={`group relative flex flex-col justify-between rounded-2xl sm:rounded-3xl bg-black/50 border ${isRegistered ? 'border-emerald-500/40 shadow-[0_0_20px_rgba(16,185,129,0.15)]' : 'border-white/10 hover:border-amber-500/40'
                  } backdrop-blur-md overflow-hidden transition-all duration-300 h-full`}
              >
                {/* Top Glowing Header Strip */}
                <div className={`h-1.5 w-full bg-gradient-to-r ${isRegistered ? 'from-emerald-500 to-teal-400' : event.color || 'from-amber-500 to-orange-500'}`} />

                <div className="p-4 sm:p-6 md:p-7 space-y-4 sm:space-y-5 flex-1 flex flex-col">

                  {/* Top Bar: Dedicated Custom Icon from public/events/ + Category Badge */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-amber-500/20 via-black/50 to-orange-500/10 border border-orange-500/35 p-2 sm:p-2.5 flex items-center justify-center group-hover:scale-110 transition-transform shadow-[0_0_20px_rgba(255,140,0,0.25)] shrink-0 bg-black/40 backdrop-blur-sm overflow-hidden">
                      {customIconSrc ? (
                        <img
                          src={customIconSrc}
                          alt={event.title}
                          className="w-full h-full object-contain filter drop-shadow-[0_2px_8px_rgba(255,165,0,0.45)]"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      ) : (
                        <FallbackIcon className="w-5 h-5 sm:w-6 sm:h-6 text-amber-400" />
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      {isRegistered && (
                        <span className="text-[10px] font-space font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.3)]">
                          ✓ {isAthletics && userRegisteredSubEvents.size > 0 ? `${userRegisteredSubEvents.size} Enrolled` : 'Registered'}
                        </span>
                      )}
                      <span className="text-[10px] sm:text-[11px] font-space font-bold uppercase tracking-wider px-2 sm:px-2.5 py-1 rounded-lg border border-white/10 bg-white/5 text-neutral-300">
                        {event.category}
                      </span>
                    </div>
                  </div>

                  {/* Title & Tagline */}
                  <div className="space-y-1">
                    <h3 className="font-space font-extrabold text-xl sm:text-2xl text-white group-hover:text-amber-300 transition-colors uppercase tracking-tight min-h-[28px] sm:min-h-[32px] flex items-center">
                      {event.title}
                    </h3>
                    <p className="font-outfit text-xs text-amber-400/90 font-medium">
                      {event.tagline}
                    </p>
                  </div>

                  {/* Eligibility Badges */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] sm:text-[11px] text-neutral-400 font-space uppercase">Open To:</span>
                    {event.eligibility.map((group) => (
                      <span
                        key={group}
                        className="px-2 sm:px-2.5 py-0.5 rounded-md border border-amber-500/30 bg-amber-950/30 text-amber-300 text-[10.5px] sm:text-[11px] font-space font-semibold tracking-wide"
                      >
                        {group}
                      </span>
                    ))}
                  </div>

                  {/* Description */}
                  <p className="font-outfit text-xs sm:text-sm text-neutral-400 leading-relaxed flex-1">
                    {event.description}
                  </p>

                  {/* Sub-events for Athletics */}
                  {event.subEvents && (
                    <div className="space-y-2 pt-2 border-t border-white/10">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] sm:text-xs font-space font-bold text-amber-300 uppercase tracking-wider block">
                          Included Track &amp; Field Events:
                        </span>
                        {isAthletics && userRegisteredSubEvents.size > 0 && (
                          <span className="text-[10px] font-space text-emerald-400 font-bold shrink-0">
                            {userRegisteredSubEvents.size} Enrolled ✓
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {event.subEvents.map((sub) => {
                          const isSubEnrolled = userRegisteredSubEvents.has(sub.trim().toLowerCase());
                          return (
                            <span
                              key={sub}
                              className={`px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg text-[10.5px] sm:text-[11px] font-space flex items-center gap-1 transition-all ${
                                isSubEnrolled
                                  ? 'bg-emerald-500/25 border border-emerald-500/50 text-emerald-300 font-bold shadow-[0_0_10px_rgba(16,185,129,0.25)]'
                                  : 'bg-orange-500/10 border border-orange-500/25 text-orange-200'
                              }`}
                            >
                              {isSubEnrolled && <span className="text-emerald-400 font-bold text-[10px]">✓</span>}
                              <span>{sub}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}

                </div>

                {/* Card Footer Action */}
                <div className="p-3 sm:p-4 md:p-5 bg-black/40 border-t border-white/10 flex flex-wrap items-center justify-between mt-auto gap-2">
                  {event.rulebookUrl ? (
                    <a
                      href={encodeURI(event.rulebookUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-amber-500/35 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 hover:text-amber-200 text-[10.5px] sm:text-xs font-space font-semibold tracking-wide transition-all active:scale-95 group/rule shadow-sm shrink-0"
                      title={`View ${event.title} Official Rulebook (PDF)`}
                    >
                      <FileText className="w-3.5 h-3.5 text-amber-400 group-hover/rule:scale-110 transition-transform shrink-0" />
                      <span>Rulebook</span>
                      <ExternalLink className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-400/70 shrink-0" />
                    </a>
                  ) : (
                    <span className="text-[10px] sm:text-[11px] text-neutral-400 font-space tracking-wider uppercase shrink-0">
                      Registration Open
                    </span>
                  )}

                  <div className="flex items-center gap-1.5 sm:gap-2 ml-auto shrink-0 flex-wrap justify-end">
                    {isRegistered && (
                      <button
                        type="button"
                        onClick={() => onSelectEventForRegister(event.title)}
                        className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-space font-bold text-[10.5px] sm:text-xs uppercase tracking-wider transition-colors cursor-pointer active:scale-95 shadow-[0_0_12px_rgba(16,185,129,0.2)] shrink-0"
                        title="View your registered official tournament pass"
                      >
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>View Pass</span>
                      </button>
                    )}

                    {isRegistrationOpen ? (
                      <button
                        type="button"
                        onClick={() => onSelectEventForRegister(event.title)}
                        className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl font-space font-bold text-[10.5px] sm:text-xs uppercase tracking-wider transition-all cursor-pointer active:scale-95 shrink-0 ${
                          isRegistered
                            ? 'bg-amber-400/15 hover:bg-amber-400 text-amber-300 hover:text-black border border-amber-400/50 hover:border-amber-400 shadow-[0_0_12px_rgba(255,180,0,0.15)]'
                            : 'bg-amber-400 hover:bg-amber-300 text-black shadow-[0_0_15px_rgba(255,180,0,0.25)]'
                        }`}
                        title={isRegistered ? (isAthletics ? 'Register for additional Athletics sub-events' : 'Submit another entry / re-register') : `Register for ${event.title}`}
                      >
                        <span>{isRegistered ? (isAthletics ? '+ Register More' : 'Re-Register') : 'Register'}</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </button>
                    ) : !isRegistered ? (
                      <button
                        type="button"
                        onClick={() => setShowClosedModal(true)}
                        className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-neutral-900 border border-red-500/40 text-neutral-400 font-space font-semibold text-[10.5px] sm:text-xs uppercase tracking-wider transition-colors cursor-pointer hover:bg-neutral-800 shrink-0"
                        title="Registrations Closed"
                      >
                        <Lock className="w-3.5 h-3.5 text-red-400 shrink-0" />
                        <span className="text-red-300">Closed</span>
                      </button>
                    ) : null}
                  </div>
                </div>

              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredEvents.length === 0 && (
          <div className="text-center py-16 px-4 rounded-3xl bg-black/40 border border-white/10 max-w-lg mx-auto">
            <Filter className="w-10 h-10 text-neutral-500 mx-auto mb-3" />
            <h3 className="font-space font-bold text-lg text-white">No matching events found</h3>
            <p className="font-outfit text-xs text-neutral-400 mt-1">
              Try adjusting your search query or reset the category filters.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('ALL');
                setSelectedEligibility('ALL');
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-space text-white uppercase tracking-wider transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )}

      </div>

      {/* Minimal Event Registrations Paused Popup Modal (Mounted to document.body via Portal) */}
      {showClosedModal && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setShowClosedModal(false)}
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
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-space font-bold text-base text-white uppercase tracking-wide">
                    Registrations Paused
                  </h3>
                  <span className="text-[11px] font-space text-amber-400 uppercase tracking-wider">
                    TARANG 4.0 Tournament
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowClosedModal(false)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs sm:text-sm font-outfit text-neutral-200 leading-relaxed">
              Online tournament registrations for championship disciplines are currently paused by the Sports Council.
              Athletes who have already registered can continue to view and download their official passes anytime.
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowClosedModal(false)}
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
