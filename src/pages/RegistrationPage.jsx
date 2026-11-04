import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  CheckCircle,
  Trophy,
  Flame,
  Calendar,
  MapPin,
  Users,
  ShieldCheck,
  Printer,
  ChevronRight,
  Plus,
  Trash2,
  ListOrdered,
  UserCheck,
  Lock,
  FileText,
  ExternalLink,
  BookOpen,
  AlertCircle,
} from 'lucide-react';
import defaultEvents from '../data/events.json';

export default function RegistrationPage({
  initialSport = 'Cricket',
  onBackToEvents = () => {},
  onBackToHome = () => {},
  participantUser = null,
  onRequireLogin = () => {},
  onNavigateToMyEvents = () => {},
}) {
  const [eventsList, setEventsList] = useState(defaultEvents);
  const [selectedSportName, setSelectedSportName] = useState(initialSport || 'Cricket');
  const [submitted, setSubmitted] = useState(false);
  const [duplicateError, setDuplicateError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [registrationReceipt, setRegistrationReceipt] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '', // Participant or Team Leader name
    rollNo: '', // Participant or Team Leader roll
    department: 'Computer Science & Engineering (CSE)',
    year: '1st Year',
    category: 'Boys',
    shirtSize: 'L',
    email: '',
    phone: '',
    teamName: '',
    selectedSubEvents: (initialSport && initialSport.toLowerCase().includes('athletics'))
      ? ['100m Sprint']
      : (initialSport && (initialSport.toLowerCase().includes('weight') || initialSport.toLowerCase().includes('push-up')))
      ? ['Men: Below 59.0 kg']
      : [],
    agreeTerms: false,
  });

  // Team Players Roster (Registered by the Team Leader)
  const [rosterMode, setRosterMode] = useState('slots'); // 'slots' or 'paste'
  const [rosterText, setRosterText] = useState('');
  const [teamPlayers, setTeamPlayers] = useState([
    { name: '', rollNo: '', role: 'Vice Captain', shirtSize: 'L' },
    { name: '', rollNo: '', role: 'Player 3', shirtSize: 'L' },
    { name: '', rollNo: '', role: 'Player 4', shirtSize: 'L' },
    { name: '', rollNo: '', role: 'Player 5', shirtSize: 'L' },
    { name: '', rollNo: '', role: 'Player 6', shirtSize: 'L' },
  ]);

  // Attempt to load live events from public/data/events.json if available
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
      .catch(() => {});
  }, []);

  // Update selected sport if prop changes
  useEffect(() => {
    if (initialSport) {
      setSelectedSportName(initialSport);
      const isAthletics = initialSport.toLowerCase().includes('athletics');
      const isWeightOrPushups = initialSport.toLowerCase().includes('weight') || initialSport.toLowerCase().includes('push-up');
      setFormData((prev) => ({
        ...prev,
        selectedSubEvents: isAthletics
          ? (prev.selectedSubEvents.length > 0 ? prev.selectedSubEvents : ['100m Sprint'])
          : isWeightOrPushups
          ? (prev.selectedSubEvents.length > 0 ? prev.selectedSubEvents : ['Men: Below 59.0 kg'])
          : [],
      }));
    }
  }, [initialSport]);

  // Pre-fill authenticated participant credentials
  useEffect(() => {
    if (participantUser) {
      setFormData((prev) => ({
        ...prev,
        name: participantUser.name || prev.name,
        rollNo: participantUser.rollNo || prev.rollNo,
        department: participantUser.department || prev.department,
        year: participantUser.year || prev.year,
        email: participantUser.email || prev.email,
        phone: participantUser.phone || prev.phone,
      }));
    }
  }, [participantUser]);

  // Current sport details
  const currentSport =
    eventsList.find(
      (e) =>
        e.title.toLowerCase() === selectedSportName.toLowerCase() ||
        e.id.toLowerCase() === selectedSportName.toLowerCase()
    ) || eventsList[0];

  // Determine if this is a team game
  const isTeamGame = Boolean(
    currentSport.category.toLowerCase().includes('team') ||
    currentSport.title.toLowerCase() === 'cricket' ||
    currentSport.title.toLowerCase() === 'volleyball' ||
    currentSport.title.toLowerCase() === 'kabaddi' ||
    currentSport.title.toLowerCase() === 'basketball' ||
    currentSport.title.toLowerCase().includes('tug of war')
  );

  const handleSubEventToggle = (sub) => {
    setFormData((prev) => {
      const isSingleSelect = currentSport.title.toLowerCase().includes('weight') || currentSport.title.toLowerCase().includes('push-up');
      if (isSingleSelect) {
        return {
          ...prev,
          selectedSubEvents: [sub],
        };
      }
      const exists = prev.selectedSubEvents.includes(sub);
      return {
        ...prev,
        selectedSubEvents: exists
          ? prev.selectedSubEvents.filter((item) => item !== sub)
          : [...prev.selectedSubEvents, sub],
      };
    });
  };

  const handleAddPlayer = () => {
    setTeamPlayers((prev) => [
      ...prev,
      { name: '', rollNo: '', role: `Player ${prev.length + 2}`, shirtSize: 'L' },
    ]);
  };

  const handleRemovePlayer = (index) => {
    setTeamPlayers((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handlePlayerChange = (index, field, value) => {
    setTeamPlayers((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setDuplicateError('');
    setSubmitError('');

    if (!participantUser) {
      alert('Participant login required. Only logged-in participants can register for events.');
      onRequireLogin();
      return;
    }

    if (!formData.agreeTerms) {
      alert('Please agree to the festival sportsmanship & conduct guidelines.');
      return;
    }

    if (isTeamGame && !formData.teamName.trim()) {
      alert('Please provide your official Team Name.');
      return;
    }

    // ── Local Duplicate Check (Fast feedback) ──
    const existingRegs = JSON.parse(localStorage.getItem('tarang_registrations') || '[]');
    const roll = (formData.rollNo || '').trim().toLowerCase();
    const em = (formData.email || '').trim().toLowerCase();
    const sport = (currentSport.title || '').trim().toLowerCase();
    if (roll || em) {
      const alreadyRegistered = existingRegs.some(r => {
        const sameRoll = roll && r.rollNo && r.rollNo.trim().toLowerCase() === roll;
        const sameEmail = em && r.email && r.email.trim().toLowerCase() === em;
        const sameSport = r.sportTitle && r.sportTitle.trim().toLowerCase() === sport;
        return sameSport && (sameRoll || sameEmail);
      });
      if (alreadyRegistered) {
        setDuplicateError(`You are already registered for ${currentSport.title}. Each participant can only register once per event.`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }

    // Compile squad roster for team games
    let compiledRoster = [];
    if (isTeamGame) {
      // Leader is always Player 1 / Captain
      const leaderEntry = {
        name: formData.name,
        rollNo: formData.rollNo,
        role: 'Team Captain & Leader',
        shirtSize: formData.shirtSize || 'L',
        isLeader: true,
      };

      if (rosterMode === 'slots') {
        const otherPlayers = teamPlayers
          .filter((p) => p.name.trim() !== '')
          .map((p, idx) => ({
            name: p.name.trim(),
            rollNo: p.rollNo.trim() || 'N/A',
            role: p.role || `Player ${idx + 2}`,
            shirtSize: p.shirtSize || 'L',
          }));
        compiledRoster = [leaderEntry, ...otherPlayers];
      } else {
        // From pasted text
        const lines = rosterText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);
        compiledRoster = [
          leaderEntry,
          ...lines.map((l, idx) => ({
            name: l,
            rollNo: 'Included',
            role: `Player ${idx + 2}`,
            shirtSize: 'L',
          })),
        ];
      }
    }

    const hasSubEvents = Boolean(
      (currentSport.subEvents && currentSport.subEvents.length > 0) ||
      currentSport.title.toLowerCase().includes('athletics') ||
      currentSport.title.toLowerCase().includes('weight')
    );
    const finalSubEvents = hasSubEvents ? formData.selectedSubEvents : [];

    const regId = `TRNG-${Math.floor(100000 + Math.random() * 900000)}`;
    const newReceipt = {
      regId,
      timestamp: new Date().toLocaleString(),
      isTeamGame,
      ...formData,
      sportTitle: currentSport.title,
      selectedSubEvents: finalSubEvents,
      category: formData.category,
      shirtSize: formData.shirtSize || 'L',
      venue: currentSport.venue,
      teamSize: currentSport.teamSize,
      compiledRoster,
    };

    setIsSubmitting(true);

    try {
      // Send to backend server / PostgreSQL
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReceipt),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 409 || data.duplicate) {
          setDuplicateError(data.error || `You are already registered for ${currentSport.title}.`);
        } else {
          setSubmitError(data.error || 'Server registration failed. Please check connection and try again.');
        }
        setIsSubmitting(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // Success: Save receipt locally
      const savedReceipt = data.registration || newReceipt;
      try {
        const existing = JSON.parse(localStorage.getItem('tarang_registrations') || '[]');
        const filtered = existing.filter(r => r.regId !== savedReceipt.regId);
        filtered.unshift(savedReceipt);
        localStorage.setItem('tarang_registrations', JSON.stringify(filtered));
      } catch (e) {
        console.warn('Local storage write warning:', e);
      }

      setRegistrationReceipt(savedReceipt);
      setSubmitted(true);
      setIsSubmitting(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (networkErr) {
      console.warn('Network / API error:', networkErr);
      // Fallback save locally if offline
      try {
        const existing = JSON.parse(localStorage.getItem('tarang_registrations') || '[]');
        existing.unshift(newReceipt);
        localStorage.setItem('tarang_registrations', JSON.stringify(existing));
      } catch (e) {}

      setRegistrationReceipt(newReceipt);
      setSubmitted(true);
      setIsSubmitting(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleResetForNew = () => {
    setSubmitted(false);
    setRegistrationReceipt(null);
    setFormData({
      name: '',
      rollNo: '',
      department: 'Computer Science & Engineering (CSE)',
      year: '1st Year',
      category: 'Boys',
      shirtSize: 'L',
      email: '',
      phone: '',
      teamName: '',
      selectedSubEvents: (initialSport && initialSport.toLowerCase().includes('athletics')) ? ['100m Sprint'] : [],
      agreeTerms: false,
    });
    setTeamPlayers([
      { name: '', rollNo: '', role: 'Vice Captain', shirtSize: 'L' },
      { name: '', rollNo: '', role: 'Player 3', shirtSize: 'L' },
      { name: '', rollNo: '', role: 'Player 4', shirtSize: 'L' },
      { name: '', rollNo: '', role: 'Player 5', shirtSize: 'L' },
      { name: '', rollNo: '', role: 'Player 6', shirtSize: 'L' },
    ]);
    setRosterText('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen w-full bg-cover bg-center text-white select-none print:min-h-0 print:p-0 print:bg-transparent print:bg-none">
      
      {/* Top Banner Spacing for Fixed Navbar */}
      <div className="pt-24 sm:pt-36 pb-16 sm:pb-20 px-3 sm:px-6 md:px-12 lg:px-16 max-w-7xl mx-auto relative z-10 print:p-0 print:m-0 print:max-w-none print:bg-transparent">
        
        {/* Breadcrumb Navigation Buttons */}
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap mb-6 sm:mb-8 print:hidden">
          <button
            onClick={onBackToEvents}
            className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:border-amber-500/50 hover:bg-amber-950/30 text-neutral-300 hover:text-white text-xs font-space tracking-wider uppercase transition-all group cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-amber-400 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Events</span>
          </button>

          <span className="text-neutral-600">/</span>

          <button
            onClick={onBackToHome}
            className="text-xs font-space tracking-wider text-neutral-400 hover:text-amber-300 uppercase transition-colors cursor-pointer"
          >
            Home Arena
          </button>
        </div>

        {/* ── SUCCESS SCREEN ── */}
        {submitted && registrationReceipt ? (
          <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in zoom-in-95 duration-300 print:max-w-none print:w-full print:m-0 print:space-y-0 print:bg-transparent">
            
            {/* Header Success Message */}
            <div className="text-center space-y-3 print:hidden">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border-2 border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h2 className="font-space font-black text-2xl sm:text-4xl text-white uppercase tracking-tight">
                REGISTRATION CONFIRMED!
              </h2>
              <p className="font-outfit text-neutral-300 text-sm sm:text-base">
                {registrationReceipt.isTeamGame ? (
                  <>Your team entry <strong className="text-amber-300">"{registrationReceipt.teamName}"</strong> has been successfully registered for <strong className="text-amber-300">{registrationReceipt.sportTitle}</strong> by Team Leader {registrationReceipt.name}.</>
                ) : (
                  <>Your athlete entry has been officially registered for <strong className="text-amber-300">{registrationReceipt.sportTitle}</strong> at TARANG 4.0.</>
                )}
              </p>
            </div>

            {/* Official Athlete / Team Card Pass */}
            <div
              id="athlete-pass-card"
              className="relative rounded-3xl bg-gradient-to-br from-[#07090e] via-[#0d1117] to-[#07090e] border border-amber-500/40 p-6 sm:p-8 backdrop-blur-xl shadow-[0_0_60px_rgba(255,140,0,0.2)] overflow-hidden print:m-0 print:border-2 print:border-amber-600 print:shadow-none print:w-full print:max-w-none print:rounded-xl print:bg-white print:text-black"
              style={{
                WebkitPrintColorAdjust: 'exact',
                printColorAdjust: 'exact',
              }}
            >
              <div className="pass-gradient-accent h-1.5 w-full absolute top-0 inset-x-0 bg-gradient-to-r from-orange-600 via-amber-400 to-yellow-400" />

              {/* Pass Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 print:border-neutral-300 pb-4 sm:pb-5 mb-5 sm:mb-6">
                <div>
                  <span className="text-[10px] font-space font-bold tracking-widest uppercase text-amber-400 print:text-amber-800 block">
                    {registrationReceipt.isTeamGame ? 'OFFICIAL TEAM PASS (LEADER REGISTRATION)' : 'OFFICIAL ATHLETE PASS'}
                  </span>
                  <h3 className="font-space font-extrabold text-xl sm:text-2xl text-white print:text-black">TARANG 4.0</h3>
                  <p className="font-outfit text-xs text-neutral-400 print:text-neutral-700">Government Engineering College, Vaishali • Annual Sports Festival</p>
                </div>
                <div className="flex sm:flex-col items-baseline sm:items-end justify-between sm:justify-start pt-1 sm:pt-0 border-t border-white/5 sm:border-0">
                  <span className="text-[10px] font-space tracking-wider text-neutral-400 print:text-neutral-600 block uppercase font-bold">
                    PASS ID
                  </span>
                  <span className="font-space font-black text-lg sm:text-2xl text-amber-300 print:text-amber-800">
                    {registrationReceipt.regId}
                  </span>
                </div>
              </div>

              {/* Pass Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-outfit">
                {registrationReceipt.isTeamGame && (
                  <div className="pass-box-amber p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1 sm:col-span-2">
                    <span className="text-amber-300 print:text-amber-900 text-[11px] uppercase tracking-wider font-space font-bold">Registered Team Name:</span>
                    <p className="font-extrabold text-white print:text-black text-base font-space">{registrationReceipt.teamName}</p>
                  </div>
                )}

                <div className="pass-box p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
                  <span className="text-neutral-400 print:text-neutral-600 font-semibold">
                    {registrationReceipt.isTeamGame ? 'Team Leader / Captain:' : 'Participant Name:'}
                  </span>
                  <p className="font-bold text-white print:text-black text-sm">{registrationReceipt.name}</p>
                </div>

                <div className="pass-box p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
                  <span className="text-neutral-400 print:text-neutral-600 font-semibold">
                    {registrationReceipt.isTeamGame ? 'Leader Roll No:' : 'College Roll / Reg No:'}
                  </span>
                  <p className="font-bold text-white print:text-black text-sm">{registrationReceipt.rollNo}</p>
                </div>

                <div className="pass-box p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
                  <span className="text-neutral-400 print:text-neutral-600 font-semibold">Sport &amp; Discipline:</span>
                  <p className="font-bold text-amber-300 print:text-amber-800 text-sm">{registrationReceipt.sportTitle}</p>
                </div>

                <div className="pass-box p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
                  <span className="text-neutral-400 print:text-neutral-600 font-semibold">Category &amp; Year:</span>
                  <p className="font-bold text-white print:text-black text-sm">
                    {registrationReceipt.category} • {registrationReceipt.year}
                  </p>
                </div>

                <div className="pass-box p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
                  <span className="text-neutral-400 print:text-neutral-600 font-semibold">
                    {registrationReceipt.isTeamGame ? "Leader's Shirt / Jersey Size:" : "Shirt / Jersey Size:"}
                  </span>
                  <p className="font-bold text-amber-300 print:text-amber-800 text-sm">
                    Size {registrationReceipt.shirtSize || 'L'} (Sublimated Mesh)
                  </p>
                </div>

                <div className="pass-box p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1 sm:col-span-2">
                  <span className="text-neutral-400 print:text-neutral-600 font-semibold">Department / Branch:</span>
                  <p className="font-semibold text-neutral-200 print:text-neutral-900">{registrationReceipt.department}</p>
                </div>

                <div className="pass-box p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1 sm:col-span-2">
                  <span className="text-neutral-400 print:text-neutral-600 font-semibold flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-400 print:text-amber-700" />
                    <span>Official Venue:</span>
                  </span>
                  <p className="font-semibold text-neutral-200 print:text-neutral-900">{registrationReceipt.venue}</p>
                </div>

                {/* Team Roster on Receipt */}
                {registrationReceipt.isTeamGame && registrationReceipt.compiledRoster && registrationReceipt.compiledRoster.length > 0 && (
                  <div className="pass-box p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2 sm:col-span-2">
                    <div className="flex items-center justify-between">
                      <span className="text-amber-300 print:text-amber-800 font-space font-bold uppercase text-[11px] tracking-wider">
                        Full Registered Squad ({registrationReceipt.compiledRoster.length} Players)
                      </span>
                      <span className="text-[10px] text-neutral-400 print:text-neutral-600 font-outfit">Verified by Team Leader</span>
                    </div>

                    <div className="divide-y divide-white/5 print:divide-neutral-200">
                      {registrationReceipt.compiledRoster.map((player, idx) => (
                        <div key={idx} className="py-1.5 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span className="w-5 text-neutral-500 print:text-neutral-700 font-mono text-[11px]">#{idx + 1}</span>
                            <span className={`font-semibold ${player.isLeader ? 'text-amber-300 print:text-amber-800' : 'text-neutral-200 print:text-black'}`}>
                              {player.name}
                            </span>
                            {player.isLeader && (
                              <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 print:bg-amber-100 print:text-amber-800 text-[10px] font-space font-bold">
                                LEADER
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-300 print:text-amber-900 font-mono text-[10px] font-bold">
                              Size {player.shirtSize || (player.isLeader ? registrationReceipt.shirtSize || 'L' : 'L')}
                            </span>
                            <span className="text-neutral-400 print:text-neutral-700 font-mono text-[11px]">{player.rollNo}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sub-Events for Athletics & Weightlifting */}
                {Boolean(registrationReceipt.selectedSubEvents && registrationReceipt.selectedSubEvents.length > 0) && (
                  <div className="pass-box p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1 sm:col-span-2">
                    <span className="text-neutral-400 print:text-neutral-600 font-semibold">
                      {registrationReceipt.sportTitle?.toLowerCase().includes('weight')
                        ? 'Entered Weight Category:'
                        : 'Entered Track & Field Events:'}
                    </span>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {registrationReceipt.selectedSubEvents.map((ev) => (
                        <span key={ev} className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 print:bg-amber-100 print:text-amber-800 text-[11px] font-space font-semibold">
                          {ev}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Full Page Official Signatures & Accreditation Footer (visible in print) */}
              <div className="hidden print:block pt-6 border-t-2 border-neutral-300 mt-6 space-y-6">
                <div className="grid grid-cols-4 gap-2 text-center text-[10px]">
                  <div className="p-2 rounded border border-neutral-300 bg-neutral-50">
                    <span className="font-bold block text-neutral-600 uppercase">Verification</span>
                    <span className="font-bold text-emerald-700">OFFICIAL LOGGED</span>
                  </div>
                  <div className="p-2 rounded border border-neutral-300 bg-neutral-50">
                    <span className="font-bold block text-neutral-600 uppercase">ID Requirement</span>
                    <span className="font-bold text-neutral-900">COLLEGE ID CARD</span>
                  </div>
                  <div className="p-2 rounded border border-neutral-300 bg-neutral-50">
                    <span className="font-bold block text-neutral-600 uppercase">Reporting Time</span>
                    <span className="font-bold text-neutral-900">30 MIN PRIOR MATCH</span>
                  </div>
                  <div className="p-2 rounded border border-neutral-300 bg-neutral-50">
                    <span className="font-bold block text-neutral-600 uppercase">Authorized Arena</span>
                    <span className="font-bold text-amber-800 truncate block">{registrationReceipt.venue || 'GEC Vaishali'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-8 pt-8 text-center text-xs">
                  <div className="border-t-2 border-neutral-900 pt-1">
                    <span className="font-bold uppercase block text-[11px] text-black">Sports Secretary (Ravin)</span>
                    <span className="text-[9px] text-neutral-600 block">TARANG 4.0 Organizing Council</span>
                  </div>
                  <div className="border-t-2 border-neutral-900 pt-1">
                    <span className="font-bold uppercase block text-[11px] text-black">Tournament Chief Referee</span>
                    <span className="text-[9px] text-neutral-600 block">Match Official &amp; Scorer Desk</span>
                  </div>
                  <div className="border-t-2 border-neutral-900 pt-1">
                    <span className="font-bold uppercase block text-[11px] text-black">Faculty In-Charge / Principal</span>
                    <span className="text-[9px] text-neutral-600 block">Government Engineering College, Vaishali</span>
                  </div>
                </div>
              </div>

              {/* Print / Save button & Verified Footer */}
              <div className="mt-6 pt-4 pb-2 border-t border-white/10 print:border-neutral-300 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-neutral-400 print:text-neutral-600 font-mono">
                    Issued: {registrationReceipt.timestamp}
                  </span>
                  <span className="hidden print:inline-flex items-center px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 print:bg-emerald-100 print:text-emerald-800 text-[10px] font-space font-bold uppercase tracking-wider">
                    Official Verified Entry
                  </span>
                </div>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-space uppercase tracking-wider transition-colors cursor-pointer print:hidden"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Full Page Pass</span>
                </button>
                <div className="hidden print:flex items-center gap-2 text-[10px] text-amber-700 font-space font-bold uppercase tracking-wider">
                  <span>TARANG 4.0 • GEC VAISHALI</span>
                </div>
              </div>

              {/* Bottom decorative accent border */}
              <div className="pass-gradient-accent h-1.5 w-full absolute bottom-0 inset-x-0 bg-gradient-to-r from-orange-600 via-amber-400 to-yellow-400" />

            </div>

            {/* Back to Events / Register Another */}
            <div className="flex items-center justify-center gap-4 pt-4 print:hidden">
              <button
                onClick={handleResetForNew}
                className="px-6 py-3 rounded-xl bg-white/5 border border-white/10 hover:border-amber-500/40 text-neutral-300 hover:text-white text-xs font-space uppercase tracking-wider transition-all cursor-pointer"
              >
                Register Another Entry
              </button>
              <button
                onClick={onBackToEvents}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-black font-space font-bold text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(255,140,0,0.3)] transition-all cursor-pointer"
              >
                Back to All Events
              </button>
            </div>

          </div>
        ) : (
          /* ── MAIN REGISTRATION EXPERIENCE ── */
          <div className="space-y-8 max-w-3xl mx-auto w-full print:hidden">
            
            {/* Header */}
            <div className="text-center space-y-4">
              <h1 className="font-space font-black text-3xl sm:text-5xl md:text-6xl text-white tracking-tight uppercase leading-tight">
                TOURNAMENT <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-300 bg-clip-text text-transparent">REGISTRATION</span>
              </h1>
              <p className="font-outfit text-neutral-300 text-sm sm:text-base md:text-lg leading-relaxed">
                Step up to represent your department at TARANG 4.0. Fill in your credentials below and claim your official athlete pass.
              </p>
            </div>

            {/* Auth Gate Check: Only Logged-in Participants Can Register */}
            {!participantUser ? (
              <div className="p-5 sm:p-10 rounded-3xl bg-gradient-to-br from-[#0c0d16] via-[#111424] to-[#0c0d16] border border-amber-500/40 text-center space-y-6 shadow-2xl backdrop-blur-xl">
                <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/40 flex items-center justify-center mx-auto text-amber-400 shadow-[0_0_25px_rgba(255,140,0,0.25)]">
                  <Lock className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-space font-black text-2xl sm:text-3xl text-white uppercase tracking-tight">
                    PARTICIPANT LOGIN REQUIRED
                  </h3>
                  <p className="font-outfit text-sm text-neutral-300 max-w-lg mx-auto leading-relaxed">
                    Only authenticated participants can submit tournament entries. Please log in with your College Roll Number or register your participant account to register for <strong className="text-amber-300">{currentSport.title}</strong>.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <button
                    onClick={onRequireLogin}
                    className="w-full sm:w-auto px-2 sm:px-8 py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-black font-space font-bold text-[10px] min-[360px]:text-[11px] sm:text-xs uppercase tracking-normal sm:tracking-wider whitespace-nowrap shadow-[0_0_25px_rgba(255,140,0,0.35)] hover:scale-105 transition-all cursor-pointer text-center"
                  >
                    SIGN IN / CREATE PARTICIPANT ACCOUNT
                  </button>
                  <button
                    onClick={onBackToEvents}
                    className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 text-neutral-300 text-xs font-space uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer text-center"
                  >
                    Back to Events Grid
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Authenticated Athlete Bar */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-[#101422] to-amber-500/10 border border-amber-500/40 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 flex items-center justify-center shrink-0">
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-space font-bold uppercase tracking-wider text-amber-400">
                          Authenticated Athlete:
                        </span>
                        <span className="font-space font-bold text-white text-sm">
                          {participantUser.name}
                        </span>
                        <span className="px-2 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-space font-bold uppercase">
                          Verified
                        </span>
                      </div>
                      <p className="text-xs text-neutral-300 font-outfit">
                        Roll: <span className="font-mono text-amber-300 font-semibold">{participantUser.rollNo}</span> • Branch: {participantUser.department} ({participantUser.year})
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onNavigateToMyEvents}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-space font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                  >
                    <Trophy className="w-3.5 h-3.5 text-amber-400" />
                    <span>My Passes</span>
                  </button>
                </div>

                {/* 2. Selected Sport Spotlight Card */}
            <div className="relative w-full rounded-3xl bg-gradient-to-br from-black/90 via-[#0d121c]/95 to-black/90 border border-amber-500/35 backdrop-blur-xl shadow-[0_0_40px_rgba(255,140,0,0.15)] overflow-hidden">
              {currentSport.image && (
                <div className="absolute right-0 top-0 bottom-0 w-1/2 md:w-1/3 opacity-20 pointer-events-none overflow-hidden">
                  <img
                    src={currentSport.image}
                    alt={currentSport.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0d121c] via-[#0d121c]/70 to-transparent" />
                </div>
              )}
              {/* Top Gradient Accent Strip */}
              <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-400" />

              <div className="p-4 sm:p-8 space-y-5 sm:space-y-6">
                {/* Header: Icon + Title + Category + Open To */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
                  <div className="flex items-center gap-4 min-w-0">
                    {currentSport.iconUrl ? (
                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-amber-500/20 via-black/60 to-orange-500/10 border border-amber-500/40 p-2.5 flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(255,140,0,0.25)]">
                        <img
                          src={currentSport.iconUrl}
                          alt={currentSport.title}
                          className="w-full h-full object-contain filter drop-shadow-[0_2px_8px_rgba(255,160,0,0.5)]"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                    ) : (
                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
                        <Trophy className="w-7 h-7" />
                      </div>
                    )}

                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                        <h2 className="font-space font-black text-xl sm:text-2xl md:text-3xl text-white uppercase tracking-tight">
                          {currentSport.title}
                        </h2>
                        <span className="px-2.5 sm:px-3 py-0.5 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-300 text-xs font-space font-bold uppercase tracking-wider">
                          {currentSport.category}
                        </span>
                      </div>
                      {currentSport.tagline && (
                        <p className="font-outfit text-xs sm:text-sm text-neutral-400 font-normal">
                          {currentSport.tagline}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Eligibility Badges */}
                  <div className="flex items-center gap-1.5 shrink-0 flex-wrap sm:self-start pt-1">
                    <span className="text-[11px] font-space text-neutral-400 uppercase tracking-wider mr-1">
                      Open To:
                    </span>
                    {currentSport.eligibility.map((group) => (
                      <span
                        key={group}
                        className="px-2.5 py-0.5 rounded-md border border-amber-500/40 bg-amber-950/40 text-amber-300 text-xs font-space font-semibold"
                      >
                        {group}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Event Description */}
                <p className="font-outfit text-sm sm:text-base text-neutral-300 leading-relaxed">
                  {currentSport.description}
                </p>

                {/* Team Format & Official Venue - Clean 2-column info strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                  <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                      <Users className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] font-space text-neutral-400 uppercase tracking-wider">
                        Team Format / Squad
                      </span>
                      <span className="block font-space font-bold text-sm text-white truncate">
                        {currentSport.teamSize}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] font-space text-neutral-400 uppercase tracking-wider">
                        Official Arena / Venue
                      </span>
                      <span className="block font-space font-bold text-sm text-white truncate">
                        {currentSport.venue}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Official Tournament Rulebook Banner */}
                {currentSport.rulebookUrl && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/5 border border-amber-500/35 shadow-[0_0_20px_rgba(255,140,0,0.1)]">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0 shadow-sm">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="block text-xs font-space font-bold text-amber-300 uppercase tracking-wider">
                            Official Tournament Rulebook
                          </span>
                          <span className="px-2 py-0.5 rounded bg-amber-400/20 border border-amber-400/30 text-amber-300 text-[10px] font-space font-bold uppercase tracking-wider">
                            OFFICIAL PDF
                          </span>
                        </div>
                        <span className="block font-outfit text-xs text-neutral-300 truncate mt-0.5">
                          Read match regulations, tournament guidelines, and scoring criteria
                        </span>
                      </div>
                    </div>
                    <a
                      href={encodeURI(currentSport.rulebookUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-black font-space font-bold text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(255,160,0,0.3)] active:scale-95 shrink-0"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Open Rulebook</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}

                {/* Official Rules & Regulations Summary */}
                {currentSport.rules && currentSport.rules.length > 0 && (
                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-2.5">
                    <div className="flex items-center gap-2 text-amber-400">
                      <BookOpen className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-space font-bold uppercase tracking-wider text-neutral-200">
                        Key Tournament Regulations & Standards:
                      </span>
                    </div>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-neutral-300 font-outfit">
                      {currentSport.rules.map((rule, idx) => (
                        <li key={idx} className="flex items-start gap-2 p-2.5 rounded-xl bg-black/40 border border-white/5">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                          <span className="leading-relaxed">{rule}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Sub-Events Checkboxes / Weight Classes */}
                {currentSport.subEvents && (
                  <div className="pt-4 border-t border-white/10 space-y-3">
                    <label className="block text-xs font-space font-bold tracking-wider uppercase text-amber-400">
                      {currentSport.title.toLowerCase().includes('weight') || currentSport.title.toLowerCase().includes('push-up')
                        ? 'Select Weight Category to Compete In:'
                        : currentSport.title.toLowerCase().includes('badminton')
                        ? 'Select Badminton Event(s) to Compete In:'
                        : 'Select Track & Field Events to Compete In:'}
                    </label>
                    <div className="grid grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-2.5">
                      {currentSport.subEvents.map((sub) => {
                        const isChecked = formData.selectedSubEvents.includes(sub);
                        return (
                          <button
                            key={sub}
                            type="button"
                            onClick={() => handleSubEventToggle(sub)}
                            className={`p-2.5 sm:p-3 rounded-xl border text-left text-xs font-space transition-all cursor-pointer flex items-center justify-between gap-2 ${
                              isChecked
                                ? 'border-amber-400 bg-amber-500/15 text-amber-300 font-bold shadow-[0_0_15px_rgba(255,165,0,0.2)]'
                                : 'border-white/10 bg-black/40 text-neutral-300 hover:border-white/30'
                            }`}
                          >
                            <span className="truncate">{sub}</span>
                            <span className={`w-3.5 h-3.5 rounded flex items-center justify-center border text-[10px] shrink-0 ${isChecked ? 'border-amber-400 bg-amber-400 text-black' : 'border-neutral-500'}`}>
                              {isChecked && '✓'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 3. Official Registration Form */}
            <form onSubmit={handleSubmit} className="space-y-8 w-full">

              {/* Duplicate Registration Error Banner */}
              {duplicateError && (
                <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/40 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400 shrink-0 mt-0.5">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-space font-bold text-sm text-red-400 uppercase tracking-wide">Already Registered</h3>
                    <p className="font-outfit text-xs text-neutral-300 mt-0.5 leading-relaxed">{duplicateError}</p>
                  </div>
                </div>
              )}

              {submitError && (
                <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/40 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400 shrink-0 mt-0.5">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-space font-bold text-sm text-red-400 uppercase tracking-wide">Registration Failed</h3>
                    <p className="font-outfit text-xs text-neutral-300 mt-0.5 leading-relaxed">{submitError}</p>
                  </div>
                </div>
              )}

              {/* Team Registration Mode Banner for Team Games */}
              {isTeamGame ? (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-space font-bold text-sm text-amber-300 uppercase tracking-wide">
                      TEAM LEADER REGISTRATION MODE
                    </h3>
                    <p className="font-outfit text-xs text-neutral-300 mt-0.5 leading-relaxed">
                      For team games ({currentSport.title}), the <strong>Team Leader / Captain registers on behalf of all squad players</strong>. Fill in your details below as Team Leader, and register all squad members in the roster section.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 flex items-center gap-3">
                  <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
                  <p className="font-outfit text-xs text-neutral-300">
                    Individual discipline registration. Fill in your college credentials to claim your athlete pass.
                  </p>
                </div>
              )}

              {/* Team Name Input (Required for Team Games) */}
              {isTeamGame && (
                <div className="p-5 rounded-2xl bg-white/[0.03] border border-amber-500/30 space-y-2">
                  <label className="block text-xs font-space tracking-wider uppercase text-amber-400 font-bold">
                    Official Team Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CSE Titans / Mechanical Strikers"
                    value={formData.teamName}
                    onChange={(e) => setFormData({ ...formData, teamName: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-black/60 border border-amber-500/40 text-white placeholder-neutral-500 focus:border-amber-400 focus:outline-none font-space text-sm font-semibold transition-colors"
                  />
                  <p className="text-[11px] font-outfit text-neutral-400">
                    Your squad will compete and be recognized in official tournament fixtures under this name.
                  </p>
                </div>
              )}
              
              {/* Leader / Participant Details */}
              <div className="space-y-4">
                <h4 className="font-space font-bold text-xs uppercase tracking-widest text-neutral-400 flex items-center gap-2">
                  <span>{isTeamGame ? '1. TEAM LEADER / CAPTAIN CREDENTIALS' : '1. PARTICIPANT CREDENTIALS'}</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-space tracking-wider uppercase text-neutral-300 font-semibold">
                      {isTeamGame ? "Team Leader / Captain's Full Name" : 'Full Name'} <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Aryan Kumar"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-white placeholder-neutral-500 focus:border-amber-500 focus:outline-none font-outfit text-sm transition-colors"
                    />
                  </div>

                  {/* Roll No */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-space tracking-wider uppercase text-neutral-300 font-semibold">
                      {isTeamGame ? "Team Leader's Roll / Reg No." : 'College Roll / Registration No.'} <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 23105128001"
                      value={formData.rollNo}
                      onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-white placeholder-neutral-500 focus:border-amber-500 focus:outline-none font-outfit text-sm transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {/* Department */}
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="block text-xs font-space tracking-wider uppercase text-neutral-300 font-semibold">
                      Branch / Department <span className="text-red-400">*</span>
                    </label>
                    <select
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-black/70 border border-white/15 text-white focus:border-amber-500 focus:outline-none font-outfit text-sm transition-colors cursor-pointer"
                    >
                      <option value="Computer Science & Engineering (CSE)" className="bg-neutral-900 text-white">CSE - Computer Science & Engineering</option>
                      <option value="CSE - Internet of Things (CSE IoT)" className="bg-neutral-900 text-white">CSE IoT - Internet of Things</option>
                      <option value="Electronics & Communication (ECE)" className="bg-neutral-900 text-white">ECE - Electronics & Communication</option>
                      <option value="ECE - Advanced Communication Technology (ECE ACT)" className="bg-neutral-900 text-white">ECE ACT - Advanced Communication Technology</option>
                      <option value="Mechanical Engineering (ME)" className="bg-neutral-900 text-white">Mechanical Engineering (ME)</option>
                      <option value="Civil Engineering (CE)" className="bg-neutral-900 text-white">Civil Engineering (CE)</option>
                      <option value="Mathematics and Computing (MNC)" className="bg-neutral-900 text-white">MNC - Mathematics and Computing</option>
                      <option value="Food Technology and Management (FTM)" className="bg-neutral-900 text-white">FTM - Food Technology and Management</option>
                      <option value="Electrical Engineering (EE)" className="bg-neutral-900 text-white">EE - Electrical Engineering</option>
                      <option value="Faculty / Staff Member" className="bg-neutral-900 text-white">Faculty / Staff Member</option>
                    </select>
                  </div>

                  {/* Year */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-space tracking-wider uppercase text-neutral-300 font-semibold">
                      Academic Year <span className="text-red-400">*</span>
                    </label>
                    <select
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-black/70 border border-white/15 text-white focus:border-amber-500 focus:outline-none font-outfit text-sm transition-colors cursor-pointer"
                    >
                      <option value="1st Year" className="bg-neutral-900 text-white">1st Year</option>
                      <option value="2nd Year" className="bg-neutral-900 text-white">2nd Year</option>
                      <option value="3rd Year" className="bg-neutral-900 text-white">3rd Year</option>
                      <option value="4th Year" className="bg-neutral-900 text-white">4th Year</option>
                      <option value="Faculty" className="bg-neutral-900 text-white">Faculty Member</option>
                    </select>
                  </div>
                </div>

                {/* Email Address & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-space tracking-wider uppercase text-neutral-300 font-semibold">
                      {isTeamGame ? "Leader's Email Address" : 'Email Address'} <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="leader@gecvaishali.ac.in"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-white placeholder-neutral-500 focus:border-amber-500 focus:outline-none font-outfit text-sm transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-space tracking-wider uppercase text-neutral-300 font-semibold">
                      {isTeamGame ? "Leader's WhatsApp / Phone" : 'Phone / WhatsApp'} <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-white placeholder-neutral-500 focus:border-amber-500 focus:outline-none font-outfit text-sm transition-colors"
                    />
                  </div>
                </div>

                {/* Category & Shirt / Jersey Size */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
                  {/* Participation Category */}
                  <div className="space-y-1.5 sm:col-span-5">
                    <label className="block text-xs font-space tracking-wider uppercase text-neutral-300 font-semibold">
                      Category <span className="text-red-400">*</span>
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-black/70 border border-white/15 text-white focus:border-amber-500 focus:outline-none font-outfit text-sm transition-colors cursor-pointer"
                    >
                      <option value="Boys" className="bg-neutral-900 text-white">Boys (Student)</option>
                      <option value="Girls" className="bg-neutral-900 text-white">Girls (Student)</option>
                      <option value="Faculty" className="bg-neutral-900 text-white">Faculty Member</option>
                    </select>
                  </div>

                  {/* Shirt / Jersey Size */}
                  <div className="space-y-1.5 sm:col-span-7">
                    <label className="block text-xs font-space tracking-wider uppercase text-neutral-300 font-semibold flex items-center justify-between">
                      <span>{isTeamGame ? "Captain's Shirt / Jersey Size" : 'Shirt / Jersey Size'} <span className="text-red-400">*</span></span>
                      <span className="text-[11px] text-amber-400 font-normal">
                        Selected: <strong className="text-white font-mono">{formData.shirtSize || 'L'}</strong>
                        {formData.shirtSize === 'S' && ' (38")'}
                        {formData.shirtSize === 'M' && ' (40")'}
                        {formData.shirtSize === 'L' && ' (42")'}
                        {formData.shirtSize === 'XL' && ' (44")'}
                        {formData.shirtSize === 'XXL' && ' (46")'}
                      </span>
                    </label>
                    <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                      {[
                        { size: 'S', label: 'S (38)' },
                        { size: 'M', label: 'M (40)' },
                        { size: 'L', label: 'L (42)' },
                        { size: 'XL', label: 'XL (44)' },
                        { size: 'XXL', label: 'XXL (46)' },
                      ].map((item) => {
                        const isSelected = (formData.shirtSize || 'L') === item.size;
                        return (
                          <button
                            key={item.size}
                            type="button"
                            onClick={() => setFormData({ ...formData, shirtSize: item.size })}
                            className={`py-2.5 sm:py-3 rounded-xl border text-center font-space text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                              isSelected
                                ? 'border-amber-400 bg-amber-400 text-black shadow-[0_0_15px_rgba(255,180,0,0.35)] scale-[1.02]'
                                : 'border-white/15 bg-black/60 text-neutral-300 hover:border-amber-400/50 hover:text-white'
                            }`}
                          >
                            <span className="block">{item.size}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* ── 2. TEAM PLAYER ROSTER (REGISTERED BY TEAM LEADER) ── */}
              {isTeamGame && (
                <div className="p-4 sm:p-6 rounded-3xl bg-white/[0.02] border border-amber-500/30 space-y-4 sm:space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <h4 className="font-space font-extrabold text-sm text-amber-300 uppercase tracking-wider flex items-center gap-2">
                        <Users className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>2. SQUAD PLAYERS ROSTER (ENTERED BY LEADER)</span>
                      </h4>
                      <p className="font-outfit text-xs text-neutral-400 mt-1">
                        Register all team players who will compete in this tournament.
                      </p>
                    </div>

                    {/* Mode Toggle (Full-width 2-column segmented control on mobile) */}
                    <div className="grid grid-cols-2 gap-1 bg-black/60 p-1 rounded-xl border border-white/10 w-full sm:w-auto shrink-0">
                      <button
                        type="button"
                        onClick={() => setRosterMode('slots')}
                        className={`py-2 px-3 sm:py-1 rounded-lg text-xs font-space uppercase tracking-wider text-center transition-all cursor-pointer ${
                          rosterMode === 'slots'
                            ? 'bg-amber-400 text-black font-bold shadow-sm'
                            : 'text-neutral-400 hover:text-white'
                        }`}
                      >
                        Player Slots
                      </button>
                      <button
                        type="button"
                        onClick={() => setRosterMode('paste')}
                        className={`py-2 px-3 sm:py-1 rounded-lg text-xs font-space uppercase tracking-wider text-center transition-all cursor-pointer ${
                          rosterMode === 'paste'
                            ? 'bg-amber-400 text-black font-bold shadow-sm'
                            : 'text-neutral-400 hover:text-white'
                        }`}
                      >
                        Paste List
                      </button>
                    </div>
                  </div>

                  {/* Player 1 Card (Leader - Locked) */}
                  <div className="p-3 sm:p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                        #1
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-space font-bold text-sm text-white truncate">
                            {formData.name || 'Team Leader / Captain'}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-amber-400 text-black text-[10px] font-space font-bold uppercase tracking-wider">
                            Captain
                          </span>
                        </div>
                        <span className="text-neutral-400 text-xs font-outfit block mt-0.5">
                          {formData.rollNo ? `Roll: ${formData.rollNo}` : 'Roll no as filled above'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-center">
                      <span className="px-2.5 py-1 rounded-lg bg-amber-400/15 border border-amber-400/30 text-[11px] text-amber-300 font-space uppercase tracking-wider font-bold">
                        Jersey: {formData.shirtSize || 'L'}
                      </span>
                      <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-[11px] text-amber-300 font-space uppercase tracking-wider font-semibold shrink-0">
                        Registered as Leader
                      </span>
                    </div>
                  </div>

                  {rosterMode === 'slots' ? (
                    /* Dynamic Player Rows */
                    <div className="space-y-3">
                      {teamPlayers.map((player, idx) => (
                        <div
                          key={idx}
                          className="p-3 sm:p-3.5 rounded-2xl bg-black/40 border border-white/10 space-y-2.5 group hover:border-amber-500/30 transition-colors"
                        >
                          {/* Card Header: Slot #, Role label, and Remove button aligned cleanly on the right */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-md bg-white/5 border border-white/10 text-neutral-400 font-mono text-[11px] font-bold flex items-center justify-center">
                                #{idx + 2}
                              </span>
                              <span className="text-xs font-space font-bold text-neutral-300">
                                {player.role || `Player ${idx + 2}`}
                              </span>
                            </div>

                            {teamPlayers.length > 2 && (
                              <button
                                type="button"
                                onClick={() => handleRemovePlayer(idx)}
                                className="p-1.5 rounded-lg text-neutral-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                                title="Remove player slot"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>

                          {/* Inputs: Full Name, Roll No, and Jersey Size */}
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                            <div className="sm:col-span-5">
                              <input
                                type="text"
                                placeholder={`Player ${idx + 2} Full Name`}
                                value={player.name}
                                onChange={(e) => handlePlayerChange(idx, 'name', e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white placeholder-neutral-500 focus:border-amber-500 focus:outline-none font-outfit text-xs transition-colors"
                              />
                            </div>
                            <div className="sm:col-span-4">
                              <input
                                type="text"
                                placeholder="Roll No / Staff ID"
                                value={player.rollNo}
                                onChange={(e) => handlePlayerChange(idx, 'rollNo', e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white placeholder-neutral-500 focus:border-amber-500 focus:outline-none font-outfit text-xs transition-colors"
                              />
                            </div>
                            <div className="sm:col-span-3">
                              <select
                                value={player.shirtSize || 'L'}
                                onChange={(e) => handlePlayerChange(idx, 'shirtSize', e.target.value)}
                                className="w-full px-3 py-2.5 rounded-xl bg-black/70 border border-white/15 text-amber-300 focus:border-amber-500 focus:outline-none font-space font-semibold text-xs transition-colors cursor-pointer"
                                title="Jersey / Shirt Size"
                              >
                                <option value="S" className="bg-neutral-900 text-white">Size S (38)</option>
                                <option value="M" className="bg-neutral-900 text-white">Size M (40)</option>
                                <option value="L" className="bg-neutral-900 text-white">Size L (42)</option>
                                <option value="XL" className="bg-neutral-900 text-white">Size XL (44)</option>
                                <option value="XXL" className="bg-neutral-900 text-white">Size XXL (46)</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      ))}

                      {/* Add Player Slot Button */}
                      <button
                        type="button"
                        onClick={handleAddPlayer}
                        className="w-full py-3 rounded-xl border border-dashed border-amber-500/40 hover:border-amber-400 text-amber-400 hover:text-amber-300 font-space text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 bg-amber-500/5 hover:bg-amber-500/10 transition-all cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Another Player Slot</span>
                      </button>
                    </div>
                  ) : (
                    /* Paste List Textarea */
                    <div className="space-y-2">
                      <label className="block text-xs font-space tracking-wider uppercase text-neutral-300">
                        Paste Full Squad List (One player per line)
                      </label>
                      <textarea
                        rows={6}
                        placeholder={"Rahul Sharma (Roll: 23105128002)\nAman Kumar (Roll: 23105128003)\nVivek Singh (Roll: 23105128004)..."}
                        value={rosterText}
                        onChange={(e) => setRosterText(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-black/60 border border-white/15 text-white placeholder-neutral-500 focus:border-amber-500 focus:outline-none font-mono text-xs leading-relaxed"
                      />
                      <p className="text-[11px] font-outfit text-neutral-400">
                        Tip: You can paste the roster directly from WhatsApp, Excel, or Google Docs.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Agreement Checkbox */}
              <div className="flex items-start gap-3 p-4 rounded-xl bg-white/[0.02] border border-white/10">
                <input
                  type="checkbox"
                  id="agreeTerms"
                  required
                  checked={formData.agreeTerms}
                  onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
                  className="mt-1 w-4 h-4 rounded border-amber-500/50 bg-black/50 text-amber-500 focus:ring-amber-400 cursor-pointer"
                />
                <label htmlFor="agreeTerms" className="text-xs font-outfit text-neutral-300 leading-relaxed cursor-pointer">
                  {isTeamGame ? (
                    <>I, as the registered Team Leader / Captain, certify that all squad player details entered above are bona fide students/faculty of GEC Vaishali, and our team pledges to uphold fair play, discipline, and sportsmanship throughout TARANG 4.0.</>
                  ) : (
                    <>I hereby confirm that all entered details are accurate, I am an active student/faculty of GEC Vaishali, and I pledge to uphold fair play, discipline, and the true spirit of sportsmanship throughout TARANG 4.0.</>
                  )}
                </label>
              </div>

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-4 px-4 rounded-xl font-space font-bold text-xs sm:text-sm tracking-wider uppercase text-black bg-amber-400 hover:bg-amber-300 transition-colors flex items-center justify-center gap-2.5 cursor-pointer leading-tight text-center"
                >
                  <Flame className="w-4 h-4 text-black shrink-0" />
                  <span>
                    {isTeamGame
                      ? `REGISTER TEAM FOR ${currentSport.title.toUpperCase()}`
                      : `CONFIRM & REGISTER FOR ${currentSport.title.toUpperCase()}`}
                  </span>
                </button>
              </div>

            </form>
            </>
            )}
          </div>
        )}

      </div>
    </div>
  );
}