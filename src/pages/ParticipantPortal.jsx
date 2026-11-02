import React, { useState, useEffect } from 'react';
import {
  User,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Trophy,
  Calendar,
  MapPin,
  Users,
  Printer,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  LogOut,
  Plus,
  Eye,
  X,
  FileText,
  Trash2
} from 'lucide-react';

export default function ParticipantPortal({
  participantUser,
  onLoginSuccess = () => {},
  onLogout = () => {},
  onNavigateToRegister = () => {},
  onBackToHome = () => {},
}) {
  const [tab, setTab] = useState('login'); // 'login', 'signup', 'dashboard'
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Signup form state
  const [signupData, setSignupData] = useState({
    name: '',
    rollNo: '',
    department: 'CSE',
    year: '1st Year',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [signupError, setSignupError] = useState('');
  const [signupSuccess, setSignupSuccess] = useState('');
  const [signupLoading, setSignupLoading] = useState(false);

  // Registered events state
  const [myEvents, setMyEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [selectedPass, setSelectedPass] = useState(null);

  // Delete / Deregister participation state
  const [deletingPass, setDeletingPass] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteSuccessMsg, setDeleteSuccessMsg] = useState('');
  const [deleteErrorMsg, setDeleteErrorMsg] = useState('');

  const handleDeleteParticipation = async (pass) => {
    if (!pass || !pass.regId) return;
    setDeleteLoading(true);
    setDeleteErrorMsg('');

    try {
      await fetch(`/api/registrations/${pass.regId}`, {
        method: 'DELETE'
      });
    } catch (err) {
      console.error('Error sending delete request:', err);
    }

    // Update state & local storage
    setMyEvents((prev) => prev.filter((ev) => ev.regId !== pass.regId));
    try {
      const local = JSON.parse(localStorage.getItem('tarang_registrations') || '[]');
      const updatedLocal = local.filter((ev) => ev.regId !== pass.regId);
      localStorage.setItem('tarang_registrations', JSON.stringify(updatedLocal));
    } catch (e) {}

    const isTeam = Boolean(pass.isTeamGame || (pass.teamName && pass.teamName.trim().length > 0));
    setDeletingPass(null);
    setDeleteSuccessMsg(
      isTeam
        ? `Entire team "${pass.teamName || 'Your Team'}" was successfully deregistered from ${pass.sportTitle}.`
        : `Your individual entry for ${pass.sportTitle} was successfully deleted.`
    );
    setDeleteLoading(false);

    setTimeout(() => {
      setDeleteSuccessMsg('');
    }, 5000);
  };

  const branches = [
    'CSE',
    'CSE IoT',
    'ECE',
    'ECE ACT',
    'Mechanical',
    'Civil',
    'MNC',
    'FTM',
    'EE',
    'Faculty'
  ];

  const years = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Faculty'];

  // Switch to dashboard if already logged in
  useEffect(() => {
    if (participantUser) {
      setTab('dashboard');
      fetchMyEvents(participantUser);
    } else {
      setTab('login');
      setMyEvents([]);
    }
  }, [participantUser]);

  // Fetch registered events for this participant
  const fetchMyEvents = async (user) => {
    if (!user || (!user.rollNo && !user.email)) return;
    setEventsLoading(true);

    const userRoll = (user.rollNo || '').trim().toLowerCase();
    const userEmail = (user.email || '').trim().toLowerCase();

    try {
      // 1. Fetch from server
      const res = await fetch(`/api/participant/my-events?rollNo=${encodeURIComponent(user.rollNo || '')}&email=${encodeURIComponent(user.email || '')}`);
      let serverEvents = [];
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.events)) {
          serverEvents = data.events;
        }
      }

      // 2. Fetch from local storage fallback
      let localEvents = [];
      try {
        const local = JSON.parse(localStorage.getItem('tarang_registrations') || '[]');
        localEvents = local.filter((r) => {
          const matchRoll = userRoll && r.rollNo && r.rollNo.trim().toLowerCase() === userRoll;
          const matchEmail = userEmail && r.email && r.email.trim().toLowerCase() === userEmail;
          const matchRoster = userRoll && Array.isArray(r.compiledRoster) && r.compiledRoster.some(
            (p) => p.rollNo && p.rollNo.trim().toLowerCase() === userRoll
          );
          return matchRoll || matchEmail || matchRoster;
        });
      } catch (e) {}

      // Combine by regId
      const combinedMap = new Map();
      serverEvents.forEach((ev) => combinedMap.set(ev.regId, ev));
      localEvents.forEach((ev) => {
        if (!combinedMap.has(ev.regId)) combinedMap.set(ev.regId, ev);
      });

      setMyEvents(Array.from(combinedMap.values()));
    } catch (err) {
      // Offline fallback
      try {
        const local = JSON.parse(localStorage.getItem('tarang_registrations') || '[]');
        const filtered = local.filter((r) => {
          const matchRoll = userRoll && r.rollNo && r.rollNo.trim().toLowerCase() === userRoll;
          const matchEmail = userEmail && r.email && r.email.trim().toLowerCase() === userEmail;
          return matchRoll || matchEmail;
        });
        setMyEvents(filtered);
      } catch (e) {}
    } finally {
      setEventsLoading(false);
    }
  };

  // Handle Login
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    if (!loginIdentifier || !loginPassword) {
      setLoginError('Please enter your College Roll No / Email and Password.');
      return;
    }

    setLoginLoading(true);
    try {
      const res = await fetch('/api/participant/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: loginIdentifier, password: loginPassword }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.participant) {
          localStorage.setItem('tarang_participant_user', JSON.stringify(data.participant));
          onLoginSuccess(data.participant);
          setTab('dashboard');
          setLoginLoading(false);
          return;
        }
      }
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Invalid credentials');
    } catch (err) {
      // Local fallback check
      try {
        const localUsers = JSON.parse(localStorage.getItem('tarang_participants') || '[]');
        const idLower = loginIdentifier.trim().toLowerCase();
        const found = localUsers.find(
          (u) =>
            ((u.rollNo && u.rollNo.trim().toLowerCase() === idLower) ||
              (u.email && u.email.trim().toLowerCase() === idLower)) &&
            u.password === loginPassword
        );
        if (found) {
          const sanitized = { ...found };
          delete sanitized.password;
          localStorage.setItem('tarang_participant_user', JSON.stringify(sanitized));
          onLoginSuccess(sanitized);
          setTab('dashboard');
          setLoginLoading(false);
          return;
        }
      } catch (e) {}

      setLoginError(err.message || 'Login failed. Please verify your Roll No and Password.');
      setLoginLoading(false);
    }
  };

  // Handle Sign-up
  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setSignupError('');
    setSignupSuccess('');

    if (!signupData.name || !signupData.rollNo || !signupData.password) {
      setSignupError('Name, Roll Number, and Password are required.');
      return;
    }

    if (signupData.password.length < 4) {
      setSignupError('Password must be at least 4 characters.');
      return;
    }

    if (signupData.password !== signupData.confirmPassword) {
      setSignupError('Passwords do not match. Please re-enter.');
      return;
    }

    setSignupLoading(true);
    const newParticipantPayload = {
      name: signupData.name.trim(),
      rollNo: signupData.rollNo.trim(),
      department: signupData.department,
      year: signupData.year,
      email: signupData.email.trim(),
      phone: signupData.phone.trim(),
      password: signupData.password,
    };

    try {
      const res = await fetch('/api/participant/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newParticipantPayload),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.participant) {
          // Save in localStorage as well
          saveLocalParticipant(newParticipantPayload);
          localStorage.setItem('tarang_participant_user', JSON.stringify(data.participant));
          setSignupSuccess('Account registered successfully! Logging you in...');
          setTimeout(() => {
            onLoginSuccess(data.participant);
            setTab('dashboard');
            setSignupLoading(false);
          }, 600);
          return;
        }
      }
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Registration failed');
    } catch (err) {
      // Local fallback save
      try {
        saveLocalParticipant(newParticipantPayload);
        const sanitized = { ...newParticipantPayload, id: 'PRT-LOCAL-' + Date.now() };
        delete sanitized.password;
        delete sanitized.confirmPassword;
        localStorage.setItem('tarang_participant_user', JSON.stringify(sanitized));
        setSignupSuccess('Account registered successfully! Welcome to TARANG 4.0.');
        setTimeout(() => {
          onLoginSuccess(sanitized);
          setTab('dashboard');
          setSignupLoading(false);
        }, 600);
        return;
      } catch (e) {}

      setSignupError(err.message || 'Account registration could not be completed.');
      setSignupLoading(false);
    }
  };

  const saveLocalParticipant = (participant) => {
    try {
      const existing = JSON.parse(localStorage.getItem('tarang_participants') || '[]');
      existing.push(participant);
      localStorage.setItem('tarang_participants', JSON.stringify(existing));
    } catch (e) {}
  };

  return (
    <div className="relative min-h-screen w-full bg-[#030305] text-white selection:bg-amber-500 selection:text-black print:bg-white print:text-black print:min-h-0 print:p-0 print:m-0">
      
      {/* Background Decor */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-600/10 via-black to-[#02050e] pointer-events-none print:hidden" />

      {/* Main Container */}
      <div className="pt-28 sm:pt-36 pb-20 px-4 sm:px-6 md:px-12 lg:px-16 max-w-5xl mx-auto relative z-10 print:hidden">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <button
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:border-amber-500/50 hover:bg-amber-950/30 text-neutral-300 hover:text-white text-xs font-space tracking-wider uppercase transition-all group cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-amber-400 group-hover:-translate-x-1 transition-transform" />
            <span>Home Arena</span>
          </button>

          {participantUser && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onNavigateToRegister('Cricket')}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-black font-space font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_20px_rgba(255,140,0,0.3)] hover:scale-105 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Register For Event</span>
              </button>
              <button
                onClick={onLogout}
                className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 transition-colors cursor-pointer"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* ── VIEW 1: PARTICIPANT DASHBOARD (LOGGED IN) ── */}
        {participantUser && tab === 'dashboard' ? (
          <div className="space-y-8 animate-in fade-in duration-300">
            
            {/* Athlete Profile Header Card */}
            <div className="relative rounded-3xl bg-gradient-to-br from-[#0c0d16] via-[#101424] to-[#0c0d16] border border-amber-500/35 p-6 sm:p-8 backdrop-blur-2xl shadow-[0_0_50px_rgba(255,140,0,0.15)] overflow-hidden">
              <div className="h-1.5 w-full absolute top-0 inset-x-0 bg-gradient-to-r from-orange-600 via-amber-400 to-yellow-400" />
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-[0_0_30px_rgba(255,140,0,0.25)] shrink-0">
                    <User className="w-8 h-8" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-space font-black text-xl sm:text-2xl text-white uppercase tracking-tight">
                        {participantUser.name}
                      </h2>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-space font-bold uppercase tracking-wider">
                        Verified Athlete
                      </span>
                    </div>
                    <p className="font-outfit text-xs text-neutral-400 mt-0.5">
                      College Roll No: <strong className="text-amber-300 font-mono">{participantUser.rollNo}</strong>
                    </p>
                    <p className="font-outfit text-xs text-neutral-400">
                      Department: <span className="text-neutral-200">{participantUser.department}</span> • Year: <span className="text-neutral-200">{participantUser.year}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:items-end gap-2 text-xs font-outfit text-neutral-400">
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-amber-400" />
                    <span>{participantUser.email || 'Email not registered'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-amber-400" />
                    <span>{participantUser.phone || 'Phone not registered'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Notification Toast for Deletion / Actions */}
            {deleteSuccessMsg && (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-space flex items-center justify-between gap-3 animate-in fade-in">
                <div className="flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>{deleteSuccessMsg}</span>
                </div>
                <button
                  onClick={() => setDeleteSuccessMsg('')}
                  className="text-emerald-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Registered Events Section Header */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-space font-black text-xl text-white uppercase tracking-tight flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-400" />
                  <span>My Registered Disciplines &amp; Passes</span>
                </h3>
                <p className="font-outfit text-xs text-neutral-400">
                  Official tournament entries and athlete passes linked to Roll No: <strong>{participantUser.rollNo}</strong>
                </p>
              </div>

              <span className="px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 font-space font-bold text-xs uppercase tracking-wider">
                {myEvents.length} Active {myEvents.length === 1 ? 'Entry' : 'Entries'}
              </span>
            </div>

            {/* Registered Events List */}
            {eventsLoading ? (
              <div className="text-center py-12 text-neutral-400 font-space text-sm animate-pulse">
                Loading your official athlete registrations...
              </div>
            ) : myEvents.length === 0 ? (
              <div className="rounded-3xl bg-white/[0.02] border border-white/10 p-10 text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
                  <FileText className="w-8 h-8" />
                </div>
                <h4 className="font-space font-bold text-lg text-white uppercase">
                  No Tournament Registrations Found
                </h4>
                <p className="font-outfit text-xs text-neutral-400 max-w-md mx-auto">
                  You are verified and logged in, but have not registered for any sports events yet. Choose an event now to lock in your squad or single competitor slot!
                </p>
                <button
                  onClick={() => onNavigateToRegister('Cricket')}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-black font-space font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 shadow-[0_0_20px_rgba(255,140,0,0.3)] hover:scale-105 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Register For Your First Sport</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myEvents.map((event) => (
                  <div
                    key={event.regId}
                    className="rounded-2xl bg-gradient-to-br from-[#0c0d15] to-[#121524] border border-white/10 hover:border-amber-500/40 p-5 space-y-4 transition-all group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-space font-extrabold text-lg text-white group-hover:text-amber-300 transition-colors">
                            {event.sportTitle}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-space font-bold uppercase tracking-wider border border-amber-500/30 bg-amber-500/10 text-amber-300">
                            {event.isTeamGame ? 'Team' : 'Individual'}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-neutral-400 block mt-0.5">
                          Pass ID: <strong className="text-amber-400">{event.regId}</strong>
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setSelectedPass(event)}
                          className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-space font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
                          title="View Official Tournament Pass"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                        <button
                          onClick={() => setDeletingPass(event)}
                          className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 transition-colors cursor-pointer"
                          title={event.isTeamGame ? "Delete whole team participation" : "Delete individual sport entry"}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs font-outfit pt-2 border-t border-white/5">
                      <div>
                        <span className="text-neutral-500 text-[10px] font-space uppercase block">Category &amp; Year</span>
                        <span className="text-neutral-200">{event.category} • {event.year}</span>
                      </div>
                      <div>
                        <span className="text-neutral-500 text-[10px] font-space uppercase block">Official Venue</span>
                        <span className="text-neutral-200 truncate block">{event.venue || 'GEC Vaishali'}</span>
                      </div>

                      {event.isTeamGame && (
                        <div className="col-span-2 pt-1">
                          <span className="text-neutral-500 text-[10px] font-space uppercase block">Team Name</span>
                          <span className="font-space font-bold text-amber-300">{event.teamName}</span>
                          <span className="text-[11px] text-neutral-400 block">
                            Squad Size: {event.compiledRoster ? event.compiledRoster.length : 1} Players
                          </span>
                        </div>
                      )}

                      {event.selectedSubEvents && event.selectedSubEvents.length > 0 && (
                        <div className="col-span-2 pt-1">
                          <span className="text-neutral-500 text-[10px] font-space uppercase block">Selected Events</span>
                          <div className="flex flex-wrap gap-1 mt-0.5">
                            {event.selectedSubEvents.map((sub) => (
                              <span key={sub} className="px-2 py-0.5 rounded bg-white/5 text-amber-300 text-[10px] font-space">
                                {sub}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-neutral-500 pt-2 border-t border-white/5 font-mono">
                      <span>Logged: {event.timestamp}</span>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setDeletingPass(event)}
                          className="text-red-400 hover:text-red-300 font-space font-semibold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
                          title={event.isTeamGame ? "Withdraw & delete whole team registration" : "Withdraw & delete individual participation"}
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>{event.isTeamGame ? 'Delete Team' : 'Delete Entry'}</span>
                        </button>
                        <button
                          onClick={() => setSelectedPass(event)}
                          className="text-amber-400 hover:text-amber-300 font-space font-semibold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                        >
                          <Printer className="w-3 h-3" />
                          <span>Print Pass</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        ) : (
          /* ── VIEW 2: PARTICIPANT AUTHENTICATION (LOGIN & SIGN UP) ── */
          <div className="max-w-md mx-auto space-y-6">
            
            {/* Header info */}
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400 shadow-[0_0_25px_rgba(255,140,0,0.2)]">
                <img src="/icons/login.svg" alt="Participant Login" className="w-7 h-7 object-contain" />
              </div>
              <h2 className="font-space font-black text-2xl sm:text-3xl text-white uppercase tracking-tight">
                PARTICIPANT <span className="text-amber-400">PORTAL</span>
              </h2>
              <p className="font-outfit text-xs text-neutral-400">
                Log in or create a participant account to register for TARANG 4.0 events and view your official passes.
              </p>
            </div>

            {/* Auth Tab Switcher */}
            <div className="grid grid-cols-2 p-1 rounded-2xl bg-white/[0.04] border border-white/10 font-space text-xs font-bold uppercase tracking-wider">
              <button
                onClick={() => { setTab('login'); setLoginError(''); }}
                className={`py-2.5 rounded-xl transition-all cursor-pointer ${
                  tab === 'login'
                    ? 'bg-amber-400 text-black shadow-lg font-black'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => { setTab('signup'); setSignupError(''); setSignupSuccess(''); }}
                className={`py-2.5 rounded-xl transition-all cursor-pointer ${
                  tab === 'signup'
                    ? 'bg-amber-400 text-black shadow-lg font-black'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                Register Account
              </button>
            </div>

            {/* ── FORM: SIGN IN ── */}
            {tab === 'login' && (
              <form onSubmit={handleLoginSubmit} className="rounded-3xl bg-black/70 border border-white/10 p-6 sm:p-8 space-y-4 shadow-xl backdrop-blur-xl">
                {loginError && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-outfit flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{loginError}</span>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[11px] font-space uppercase tracking-wider text-neutral-400 block font-semibold">
                    College Roll No / Reg ID or Email
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. 23105128014 or college email"
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.03] border border-white/10 focus:border-amber-400 focus:outline-none text-white text-xs font-space transition-colors placeholder-neutral-600"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-space uppercase tracking-wider text-neutral-400 block font-semibold">
                    Account Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      placeholder="Enter your participant password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.03] border border-white/10 focus:border-amber-400 focus:outline-none text-white text-xs font-space transition-colors placeholder-neutral-600"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-black font-space font-bold text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(255,140,0,0.3)] transition-all cursor-pointer disabled:opacity-50 mt-2"
                >
                  {loginLoading ? 'AUTHENTICATING...' : 'SIGN IN & ACCESS EVENTS'}
                </button>

                <p className="text-center text-[11px] text-neutral-500 font-outfit pt-2">
                  First time participating in TARANG 4.0?{' '}
                  <button
                    type="button"
                    onClick={() => { setTab('signup'); setLoginError(''); }}
                    className="text-amber-400 font-semibold hover:underline cursor-pointer"
                  >
                    Create student account
                  </button>
                </p>
              </form>
            )}

            {/* ── FORM: SIGN UP ── */}
            {tab === 'signup' && (
              <form onSubmit={handleSignupSubmit} className="rounded-3xl bg-black/70 border border-white/10 p-6 sm:p-8 space-y-3.5 shadow-xl backdrop-blur-xl">
                {signupError && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-outfit flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{signupError}</span>
                  </div>
                )}

                {signupSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-outfit flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{signupSuccess}</span>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[11px] font-space uppercase tracking-wider text-neutral-400 block font-semibold">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your full name"
                    value={signupData.name}
                    onChange={(e) => setSignupData({ ...signupData, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 focus:border-amber-400 focus:outline-none text-white text-xs font-space transition-colors placeholder-neutral-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-space uppercase tracking-wider text-neutral-400 block font-semibold">
                    College Roll / Registration Number
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 23105128014"
                    value={signupData.rollNo}
                    onChange={(e) => setSignupData({ ...signupData, rollNo: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 focus:border-amber-400 focus:outline-none text-white text-xs font-space transition-colors placeholder-neutral-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-space uppercase tracking-wider text-neutral-400 block font-semibold">
                      Department / Branch
                    </label>
                    <select
                      value={signupData.department}
                      onChange={(e) => setSignupData({ ...signupData, department: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-neutral-900 border border-white/10 text-white text-xs font-space focus:border-amber-400 focus:outline-none"
                    >
                      {branches.map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-space uppercase tracking-wider text-neutral-400 block font-semibold">
                      Academic Year
                    </label>
                    <select
                      value={signupData.year}
                      onChange={(e) => setSignupData({ ...signupData, year: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-neutral-900 border border-white/10 text-white text-xs font-space focus:border-amber-400 focus:outline-none"
                    >
                      {years.map((y) => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-space uppercase tracking-wider text-neutral-400 block font-semibold">
                      Email
                    </label>
                    <input
                      type="email"
                      placeholder="student@gecvaishali.ac.in"
                      value={signupData.email}
                      onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 focus:border-amber-400 focus:outline-none text-white text-xs font-space transition-colors placeholder-neutral-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-space uppercase tracking-wider text-neutral-400 block font-semibold">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      placeholder="9876543210"
                      value={signupData.phone}
                      onChange={(e) => setSignupData({ ...signupData, phone: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 focus:border-amber-400 focus:outline-none text-white text-xs font-space transition-colors placeholder-neutral-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-space uppercase tracking-wider text-neutral-400 block font-semibold">
                      Set Password
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="Min 4 characters"
                      value={signupData.password}
                      onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 focus:border-amber-400 focus:outline-none text-white text-xs font-space transition-colors"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-space uppercase tracking-wider text-neutral-400 block font-semibold">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="Re-type password"
                      value={signupData.confirmPassword}
                      onChange={(e) => setSignupData({ ...signupData, confirmPassword: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 focus:border-amber-400 focus:outline-none text-white text-xs font-space transition-colors"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={signupLoading}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-black font-space font-bold text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(255,140,0,0.3)] transition-all cursor-pointer disabled:opacity-50 mt-2"
                >
                  {signupLoading ? 'REGISTERING...' : 'CREATE ACCOUNT & PROCEED'}
                </button>
              </form>
            )}

          </div>
        )}

      </div>

      {/* ── PASS VIEWER MODAL ── */}
      {selectedPass && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in print:static print:p-0 print:bg-white print:backdrop-blur-none"
          onClick={() => setSelectedPass(null)}
        >
          <div
            className="relative w-full max-w-2xl my-auto text-left print:max-w-none print:w-full print:m-0"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal close button */}
            <div className="flex justify-end mb-3 print:hidden">
              <button
                onClick={() => setSelectedPass(null)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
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
              <div className="flex items-center justify-between border-b border-white/10 print:border-neutral-300 pb-5 mb-6">
                <div>
                  <span className="text-[10px] font-space font-bold tracking-widest uppercase text-amber-400 print:text-amber-800">
                    {selectedPass.isTeamGame ? 'OFFICIAL TEAM PASS (LEADER REGISTRATION)' : 'OFFICIAL ATHLETE PASS'}
                  </span>
                  <h3 className="font-space font-extrabold text-xl sm:text-2xl text-white print:text-black">TARANG 4.0</h3>
                  <p className="font-outfit text-xs text-neutral-400 print:text-neutral-700">Government Engineering College, Vaishali • Annual Sports Festival</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-space tracking-wider text-neutral-400 print:text-neutral-600 block uppercase font-bold">
                    PASS ID
                  </span>
                  <span className="font-space font-black text-lg sm:text-2xl text-amber-300 print:text-amber-800">
                    {selectedPass.regId}
                  </span>
                </div>
              </div>

              {/* Pass Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-outfit">
                {selectedPass.isTeamGame && (
                  <div className="pass-box-amber p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1 sm:col-span-2">
                    <span className="text-amber-300 print:text-amber-900 text-[11px] uppercase tracking-wider font-space font-bold">Registered Team Name:</span>
                    <p className="font-extrabold text-white print:text-black text-base font-space">{selectedPass.teamName}</p>
                  </div>
                )}

                <div className="pass-box p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
                  <span className="text-neutral-400 print:text-neutral-600 font-semibold">
                    {selectedPass.isTeamGame ? 'Team Leader / Captain:' : 'Participant Name:'}
                  </span>
                  <p className="font-bold text-white print:text-black text-sm">{selectedPass.name}</p>
                </div>

                <div className="pass-box p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
                  <span className="text-neutral-400 print:text-neutral-600 font-semibold">
                    {selectedPass.isTeamGame ? 'Leader Roll No:' : 'College Roll / Reg No:'}
                  </span>
                  <p className="font-bold text-white print:text-black text-sm">{selectedPass.rollNo}</p>
                </div>

                <div className="pass-box p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
                  <span className="text-neutral-400 print:text-neutral-600 font-semibold">Sport &amp; Discipline:</span>
                  <p className="font-bold text-amber-300 print:text-amber-800 text-sm">{selectedPass.sportTitle}</p>
                </div>

                <div className="pass-box p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
                  <span className="text-neutral-400 print:text-neutral-600 font-semibold">Category &amp; Year:</span>
                  <p className="font-bold text-white print:text-black text-sm">
                    {selectedPass.category} • {selectedPass.year}
                  </p>
                </div>

                <div className="pass-box p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1 sm:col-span-2">
                  <span className="text-neutral-400 print:text-neutral-600 font-semibold">Department / Branch:</span>
                  <p className="font-semibold text-neutral-200 print:text-neutral-900">{selectedPass.department}</p>
                </div>

                <div className="pass-box p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1 sm:col-span-2">
                  <span className="text-neutral-400 print:text-neutral-600 font-semibold flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-400 print:text-amber-700" />
                    <span>Official Venue:</span>
                  </span>
                  <p className="font-semibold text-neutral-200 print:text-neutral-900">{selectedPass.venue}</p>
                </div>

                {/* Team Roster on Receipt */}
                {selectedPass.isTeamGame && selectedPass.compiledRoster && selectedPass.compiledRoster.length > 0 && (
                  <div className="pass-box p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2 sm:col-span-2">
                    <div className="flex items-center justify-between">
                      <span className="text-amber-300 print:text-amber-800 font-space font-bold uppercase text-[11px] tracking-wider">
                        Full Registered Squad ({selectedPass.compiledRoster.length} Players)
                      </span>
                      <span className="text-[10px] text-neutral-400 print:text-neutral-600 font-outfit">Verified by Team Leader</span>
                    </div>

                    <div className="divide-y divide-white/5 print:divide-neutral-200">
                      {selectedPass.compiledRoster.map((player, idx) => (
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
                          <span className="text-neutral-400 print:text-neutral-700 font-mono text-[11px]">{player.rollNo}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sub-Events for Athletics & Weightlifting */}
                {Boolean(selectedPass.selectedSubEvents && selectedPass.selectedSubEvents.length > 0) && (
                  <div className="pass-box p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1 sm:col-span-2">
                    <span className="text-neutral-400 print:text-neutral-600 font-semibold">
                      {selectedPass.sportTitle?.toLowerCase().includes('weight')
                        ? 'Entered Weight Category:'
                        : 'Entered Track & Field Events:'}
                    </span>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {selectedPass.selectedSubEvents.map((ev) => (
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
                    <span className="font-bold text-amber-800 truncate block">{selectedPass.venue || 'GEC Vaishali'}</span>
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

              {/* Bottom Print Strip */}
              <div className="mt-6 pt-4 pb-2 border-t border-white/10 print:border-neutral-300 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-neutral-400 print:text-neutral-600 font-mono">
                    Issued: {selectedPass.timestamp}
                  </span>
                  <span className="hidden print:inline-flex items-center px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 print:bg-emerald-100 print:text-emerald-800 text-[10px] font-space font-bold uppercase tracking-wider">
                    Official Verified Entry
                  </span>
                </div>
                <div className="flex items-center gap-2 print:hidden">
                  <button
                    onClick={() => {
                      const passToDelete = selectedPass;
                      setSelectedPass(null);
                      setDeletingPass(passToDelete);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-space uppercase tracking-wider transition-colors cursor-pointer"
                    title={selectedPass.isTeamGame ? "Withdraw & delete whole team registration" : "Withdraw & delete individual participation"}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{selectedPass.isTeamGame ? 'Delete Whole Team' : 'Delete Participation'}</span>
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-space uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Full Page Pass</span>
                  </button>
                </div>
                <div className="hidden print:flex items-center gap-2 text-[10px] text-amber-700 font-space font-bold uppercase tracking-wider">
                  <span>TARANG 4.0 • GEC VAISHALI</span>
                </div>
              </div>

              {/* Bottom decorative accent border */}
              <div className="pass-gradient-accent h-1.5 w-full absolute bottom-0 inset-x-0 bg-gradient-to-r from-orange-600 via-amber-400 to-yellow-400" />
            </div>

          </div>
        </div>
      )}

      {/* ── CONFIRM DELETE / WITHDRAW PARTICIPATION MODAL ── */}
      {deletingPass && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in"
          onClick={() => !deleteLoading && setDeletingPass(null)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl bg-[#0c0d14] border border-red-500/40 p-6 sm:p-7 backdrop-blur-2xl shadow-2xl text-left space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <h3 className="font-space font-black text-xl text-white uppercase tracking-tight">
                {deletingPass.isTeamGame ? 'Delete Whole Team Participation?' : 'Delete Individual Sport Entry?'}
              </h3>
              <div className="font-outfit text-xs text-neutral-300 leading-relaxed space-y-2">
                {deletingPass.isTeamGame ? (
                  <>
                    <p>
                      Are you sure you want to withdraw and delete the official registration for team <strong className="text-amber-300">{deletingPass.teamName || 'Your Team'}</strong> in <strong className="text-white">{deletingPass.sportTitle}</strong> ({deletingPass.category})?
                    </p>
                    <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-[11px] font-space space-y-1">
                      <span className="font-bold block uppercase text-red-400">⚠️ Severe Action:</span>
                      <span>This will permanently deregister the entire squad ({deletingPass.compiledRoster?.length || 1} players) and invalidate Pass ID: <strong className="font-mono text-white">{deletingPass.regId}</strong>.</span>
                    </div>
                  </>
                ) : (
                  <>
                    <p>
                      Are you sure you want to withdraw and delete your individual registration for <strong className="text-white">{deletingPass.sportTitle}</strong> ({deletingPass.category})?
                    </p>
                    <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-[11px] font-space space-y-1">
                      <span className="font-bold block uppercase text-red-400">⚠️ Permanent Removal:</span>
                      <span>Pass ID <strong className="font-mono text-white">{deletingPass.regId}</strong> will be permanently cancelled from tournament rosters.</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {deleteErrorMsg && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-outfit">
                {deleteErrorMsg}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
              <button
                type="button"
                disabled={deleteLoading}
                onClick={() => setDeletingPass(null)}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-space text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteLoading}
                onClick={() => handleDeleteParticipation(deletingPass)}
                className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-space font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer shadow-[0_0_15px_rgba(239,68,68,0.4)] flex items-center gap-1.5 disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{deleteLoading ? 'Deleting...' : (deletingPass.isTeamGame ? 'Delete Whole Team' : 'Delete Participation')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
