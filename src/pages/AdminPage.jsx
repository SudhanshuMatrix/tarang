import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  User,
  LogOut,
  Download,
  Printer,
  Search,
  Filter,
  Users,
  Trophy,
  Flame,
  Calendar,
  Phone,
  Mail,
  Trash2,
  Eye,
  RefreshCw,
  ArrowLeft,
  CheckCircle,
  FileText,
  AlertCircle,
  X,
  Database,
  HardDrive,
  WifiOff
} from 'lucide-react';

export default function AdminPage({ onBackToHome = () => {} }) {
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('tarang_admin_auth') === 'true';
  });
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Data states
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSport, setSelectedSport] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedDepartment, setSelectedDepartment] = useState('ALL');

  // Detail Modal state
  const [selectedReg, setSelectedReg] = useState(null);

  // Print Mode state
  const [isPrintPreview, setIsPrintPreview] = useState(false);

  // DB connection status: 'supabase' | 'local' | 'offline' | null
  const [dbStatus, setDbStatus] = useState(null);

  // Sports list for filter
  const sports = [
    'ALL',
    'Cricket',
    'Volleyball',
    'Badminton',
    'Table Tennis',
    'Kabaddi',
    'Chess',
    'Carrom',
    'Athletics',
    'Basketball',
    'Weightlifting',
    'Tug of War',
  ];

  const categories = ['ALL', 'Boys', 'Girls', 'Faculty'];
  const departments = [
    'ALL',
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

  // Fetch registrations from backend, with localStorage fallback
  const fetchRegistrations = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/registrations');
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.registrations)) {
          // Merge with any local offline registrations
          const local = JSON.parse(localStorage.getItem('tarang_registrations') || '[]');
          const combinedMap = new Map();
          // Backend first
          data.registrations.forEach(r => combinedMap.set(r.regId, r));
          // Local fallback items
          local.forEach(r => {
            if (!combinedMap.has(r.regId)) {
              combinedMap.set(r.regId, r);
            }
          });
          const merged = Array.from(combinedMap.values());
          setRegistrations(merged);
          setLoading(false);
          return;
        }
      }
      throw new Error('API request failed');
    } catch (err) {
      // Fallback to local data
      const local = JSON.parse(localStorage.getItem('tarang_registrations') || '[]');
      setRegistrations(local);
      setLoading(false);
    }
  };

  const fetchDbStatus = async () => {
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data = await res.json();
        if (data.connected === true) {
          setDbStatus({
            type: 'supabase',
            label: `PostgreSQL Live (${data.count ?? 0} in cloud)`
          });
        } else if (data.mode === 'error') {
          setDbStatus({
            type: 'error',
            label: `DB Error: ${data.error || 'Check Supabase'}`
          });
        } else if (data.mode === 'local' || (data.storage || '').toLowerCase().includes('local')) {
          setDbStatus({
            type: 'local',
            label: 'Local JSON Mode'
          });
        } else {
          setDbStatus({
            type: 'supabase',
            label: data.storage || 'PostgreSQL Connected'
          });
        }
      } else {
        setDbStatus({ type: 'offline', label: 'Backend Offline' });
      }
    } catch {
      setDbStatus({ type: 'offline', label: 'Backend Offline' });
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchRegistrations();
      fetchDbStatus();
    }
  }, [isAuthenticated]);

  // Handle Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);

    try {
      // Attempt backend verification
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          localStorage.setItem('tarang_admin_auth', 'true');
          localStorage.setItem('tarang_admin_user', username);
          setIsAuthenticated(true);
          setIsLoggingIn(false);
          return;
        }
      }
    } catch (err) {
      // Fallback local verification if server is unreachable
    }

    // Direct credential check as requested: username 'ravin' and password 'ravin2024#gecv'
    if (username === 'ravin' && password === 'ravin2024#gecv') {
      localStorage.setItem('tarang_admin_auth', 'true');
      localStorage.setItem('tarang_admin_user', username);
      setIsAuthenticated(true);
    } else {
      setLoginError('Invalid credentials. Please verify your administrative username & password.');
    }
    setIsLoggingIn(false);
  };

  // Handle Logout
  const handleLogout = () => {
    localStorage.removeItem('tarang_admin_auth');
    localStorage.removeItem('tarang_admin_user');
    setIsAuthenticated(false);
    setUsername('');
    setPassword('');
  };

  // Handle Delete (Team vs Individual)
  const handleDeleteRegistration = async (target) => {
    const reg = typeof target === 'object' && target !== null
      ? target
      : registrations.find(r => r.regId === target) || { regId: target };

    const regId = reg.regId;
    const isTeam = Boolean(reg.isTeamGame || (reg.teamName && reg.teamName.trim().length > 0));
    const title = isTeam ? (reg.teamName || 'Team') : reg.name;
    const sport = reg.sportTitle || 'Sport Event';
    const squadCount = Array.isArray(reg.compiledRoster) && reg.compiledRoster.length > 0
      ? reg.compiledRoster.length
      : 1;

    const confirmMsg = isTeam
      ? `⚠️ DEREGISTER ENTIRE TEAM?\n\nAre you sure you want to permanently delete the whole team registration for "${title}" in ${sport}?\n\n• Reference Pass ID: ${regId}\n• Squad Members: ${squadCount} athletes will be deregistered.\n\nThis action cannot be undone.`
      : `⚠️ DELETE INDIVIDUAL PARTICIPATION?\n\nAre you sure you want to permanently remove "${title}" from ${sport} (${reg.category || 'Individual'})?\n\n• Reference Pass ID: ${regId}\n\nThis action cannot be undone.`;

    if (!window.confirm(confirmMsg)) {
      return;
    }

    try {
      await fetch(`/api/registrations/${regId}`, { method: 'DELETE' });
    } catch (err) {
      console.error('Delete registration error:', err);
    }

    // Remove from local storage & state
    const updated = registrations.filter(r => r.regId !== regId);
    setRegistrations(updated);
    try {
      const local = JSON.parse(localStorage.getItem('tarang_registrations') || '[]');
      const filteredLocal = local.filter(r => r.regId !== regId);
      localStorage.setItem('tarang_registrations', JSON.stringify(filteredLocal));
    } catch (e) {}

    if (selectedReg && selectedReg.regId === regId) {
      setSelectedReg(null);
    }
  };

  // Filter logic
  const filteredRegistrations = registrations.filter((reg) => {
    const matchesSearch =
      !searchQuery ||
      (reg.name && reg.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (reg.rollNo && reg.rollNo.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (reg.regId && reg.regId.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (reg.teamName && reg.teamName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (reg.email && reg.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (reg.phone && reg.phone.includes(searchQuery));

    const matchesSport =
      selectedSport === 'ALL' ||
      (reg.sportTitle && reg.sportTitle.toLowerCase() === selectedSport.toLowerCase());

    const matchesCategory =
      selectedCategory === 'ALL' ||
      (reg.category && reg.category.toLowerCase().includes(selectedCategory.toLowerCase()));

    const matchesDepartment =
      selectedDepartment === 'ALL' ||
      (reg.department &&
        (reg.department.toLowerCase().includes(selectedDepartment.toLowerCase()) ||
         (selectedDepartment === 'CSE' && (reg.department.includes('CSE') || reg.department.toLowerCase().includes('computer science'))) ||
         (selectedDepartment === 'CSE IoT' && (reg.department.includes('IoT') || reg.department.toLowerCase().includes('iot'))) ||
         (selectedDepartment === 'ECE' && (reg.department.includes('ECE') || reg.department.toLowerCase().includes('electronics'))) ||
         (selectedDepartment === 'ECE ACT' && (reg.department.includes('ACT') || reg.department.toLowerCase().includes('act'))) ||
         (selectedDepartment === 'EE' && (reg.department.includes('EE') || reg.department.toLowerCase().includes('electrical'))) ||
         (selectedDepartment === 'MNC' && (reg.department.includes('MNC') || reg.department.toLowerCase().includes('mathematics'))) ||
         (selectedDepartment === 'FTM' && (reg.department.includes('FTM') || reg.department.toLowerCase().includes('food'))) ||
         (selectedDepartment === 'Civil' && reg.department.toLowerCase().includes('civil')) ||
         (selectedDepartment === 'Mechanical' && reg.department.toLowerCase().includes('mechanical')) ||
         (selectedDepartment === 'Faculty' && reg.department.toLowerCase().includes('faculty'))
        ));

    return matchesSearch && matchesSport && matchesCategory && matchesDepartment;
  });

  // Separate subsets for reporting
  const teamRegistrationsList = filteredRegistrations.filter(
    (reg) => reg.isTeamGame || (reg.teamName && reg.teamName.trim().length > 0)
  );

  const facultyRegistrationsList = filteredRegistrations.filter(
    (reg) => !reg.isTeamGame && (reg.category?.toLowerCase() === 'faculty' || reg.year?.toLowerCase() === 'faculty' || reg.department?.toLowerCase().includes('faculty'))
  );

  const individualRegistrationsList = filteredRegistrations.filter(
    (reg) => !reg.isTeamGame && reg.category?.toLowerCase() !== 'faculty' && reg.year?.toLowerCase() !== 'faculty' && !reg.department?.toLowerCase().includes('faculty')
  );

  // Master Export to Excel (.csv with UTF-8 BOM for Microsoft Excel)
  const handleExportExcel = () => {
    if (filteredRegistrations.length === 0) {
      alert('No registrations available to export.');
      return;
    }

    const headers = [
      'Registration ID',
      'Date & Time',
      'Entry Type',
      'Discipline',
      'Category',
      'Shirt / Jersey Size',
      'Team / Club Name',
      'Participant / Captain Name',
      'Roll Number / Staff ID',
      'Department / Branch',
      'Academic Year',
      'Contact Phone',
      'Email',
      'Official Venue',
      'Squad Player Count',
      'Full Squad Roster / Event Details'
    ];

    const escapeField = (val) => {
      if (val === null || val === undefined) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = filteredRegistrations.map((r) => {
      const isFaculty = r.category?.toLowerCase() === 'faculty' || r.year?.toLowerCase() === 'faculty' || r.department?.toLowerCase().includes('faculty');
      const entryType = r.isTeamGame ? 'Team' : isFaculty ? 'Faculty' : 'Individual';

      let detailsStr = '';
      if (r.isTeamGame && Array.isArray(r.compiledRoster) && r.compiledRoster.length > 0) {
        detailsStr = r.compiledRoster
          .map((p, idx) => `${idx + 1}. ${p.name || ''} (${p.rollNo || 'N/A'}${p.shirtSize ? ' - Size ' + p.shirtSize : ''}${p.role ? ' - ' + p.role : ''})`)
          .join('; ');
      } else if (r.selectedSubEvents && r.selectedSubEvents.length > 0) {
        detailsStr = r.sportTitle?.toLowerCase().includes('weight')
          ? `Weight Category: ${r.selectedSubEvents.join(', ')}`
          : `Track & Field: ${r.selectedSubEvents.join(', ')}`;
      } else {
        detailsStr = entryType === 'Faculty' ? 'Faculty Single Competitor' : 'Individual Competitor';
      }

      return [
        escapeField(r.regId),
        escapeField(r.timestamp),
        escapeField(entryType),
        escapeField(r.sportTitle),
        escapeField(r.category),
        escapeField(r.shirtSize || 'L'),
        escapeField(r.teamName || 'N/A'),
        escapeField(r.name),
        escapeField(r.rollNo),
        escapeField(r.department),
        escapeField(r.year),
        escapeField(r.phone),
        escapeField(r.email),
        escapeField(r.venue),
        r.isTeamGame && r.compiledRoster ? r.compiledRoster.length : 1,
        escapeField(detailsStr)
      ].join(',');
    });

    const csvData = [headers.join(','), ...rows].join('\r\n');
    // Prepend UTF-8 BOM (\uFEFF) so Microsoft Excel opens it cleanly with all characters and formatting
    const blob = new Blob(['\uFEFF' + csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `TARANG_4.0_Official_Registrations_Excel_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = handleExportExcel;

  // Calculate statistics
  const totalRegistrations = registrations.length;
  const totalAthletes = registrations.reduce((acc, r) => {
    if (r.isTeamGame && Array.isArray(r.compiledRoster) && r.compiledRoster.length > 0) {
      return acc + r.compiledRoster.length;
    }
    return acc + 1;
  }, 0);
  const teamRegistrations = registrations.filter(r => r.isTeamGame).length;
  const individualRegistrations = registrations.filter(r => !r.isTeamGame).length;

  // ─────────────────────────────────────────────────────────────
  // 1. LOGIN SCREEN (Unauthenticated)
  // ─────────────────────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-[#050508] via-black to-[#0a0c14] text-white print:hidden">
        <div className="w-full max-w-md rounded-3xl bg-black/80 border border-amber-500/30 p-8 sm:p-10 backdrop-blur-2xl shadow-[0_0_60px_rgba(255,140,0,0.15)] relative overflow-hidden">
          
          {/* Top glowing strip */}
          <div className="h-1.5 w-full absolute top-0 inset-x-0 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-400" />

          {/* Logo & Header */}
          <div className="text-center space-y-3 mb-8">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/40 flex items-center justify-center mx-auto text-amber-400 shadow-[0_0_25px_rgba(255,160,0,0.25)]">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h1 className="font-space font-black text-2xl uppercase tracking-tight text-white">
              TARANG 4.0 <span className="text-amber-400">ADMIN DESK</span>
            </h1>
            <p className="font-outfit text-xs text-neutral-400">
              Government Engineering College, Vaishali
              <br />
              Central Festival Sports Council &amp; Registration Portal
            </p>
          </div>

          {/* Error Message */}
          {loginError && (
            <div className="mb-6 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-3 text-red-300 text-xs font-outfit">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{loginError}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-space font-bold uppercase tracking-wider text-neutral-300">
                Admin Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="ravin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 focus:border-amber-400 focus:outline-none text-white text-sm font-space placeholder-neutral-500 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-space font-bold uppercase tracking-wider text-neutral-300">
                Security Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 focus:border-amber-400 focus:outline-none text-white text-sm font-space placeholder-neutral-500 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3.5 rounded-xl font-space font-bold text-sm tracking-wider uppercase text-black bg-amber-400 hover:bg-amber-300 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
            >
              <Lock className="w-4 h-4" />
              <span>{isLoggingIn ? 'AUTHENTICATING...' : 'ACCESS CONTROL DESK'}</span>
            </button>
          </form>

          {/* Back to Home Arena Link */}
          <div className="mt-8 pt-6 border-t border-white/10 text-center">
            <button
              onClick={onBackToHome}
              className="text-xs font-space text-neutral-400 hover:text-amber-300 uppercase tracking-wider transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Public Festival Site</span>
            </button>
          </div>

        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // 2. AUTHENTICATED ADMIN DASHBOARD
  // ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen w-full bg-[#030305] text-white selection:bg-amber-500 selection:text-black print:bg-white print:text-black print:min-h-0 print:p-0 print:m-0">
      
      {/* ── TOP CONTROL BAR ── */}
      <header className="sticky top-0 z-40 bg-black/90 border-b border-amber-500/20 backdrop-blur-xl px-4 sm:px-8 py-4 print:hidden">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-space font-black text-lg sm:text-xl uppercase tracking-tight text-white">
                  TARANG 4.0 <span className="text-amber-400">ADMIN CONTROL</span>
                </h1>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-space font-bold uppercase tracking-wider">
                  Live
                </span>
              </div>
              <p className="font-outfit text-xs text-neutral-400">
                Logged in as: <strong className="text-amber-300">ravin</strong> (Sports Convener Desk)
              </p>
            </div>
          </div>


          {/* DB Connection Status Pill */}
          {dbStatus && (
            <div className={
              (dbStatus.type === 'supabase' || dbStatus === 'supabase')
                ? 'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-space font-bold uppercase tracking-wider border bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : (dbStatus.type === 'local' || dbStatus === 'local')
                ? 'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-space font-bold uppercase tracking-wider border bg-amber-500/10 border-amber-500/30 text-amber-300'
                : 'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-space font-bold uppercase tracking-wider border bg-red-500/10 border-red-500/30 text-red-400'
            } title={typeof dbStatus === 'object' ? dbStatus.label : dbStatus}>
              {(dbStatus.type === 'supabase' || dbStatus === 'supabase') && <><Database className="w-3.5 h-3.5" /><span>{typeof dbStatus === 'object' ? dbStatus.label : 'PostgreSQL Connected'}</span></>}
              {(dbStatus.type === 'local' || dbStatus === 'local')       && <><HardDrive className="w-3.5 h-3.5" /><span>{typeof dbStatus === 'object' ? dbStatus.label : 'Local JSON Mode'}</span></>}
              {(dbStatus.type === 'error')                               && <><AlertCircle className="w-3.5 h-3.5" /><span className="truncate max-w-[220px]">{dbStatus.label}</span></>}
              {(dbStatus.type === 'offline' || dbStatus === 'offline')   && <><WifiOff className="w-3.5 h-3.5" /><span>{typeof dbStatus === 'object' ? dbStatus.label : 'Backend Offline'}</span></>}
            </div>
          )}

          {/* Action CTAs: Export to Excel */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={handleExportExcel}
              className="px-4 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-space font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer shadow-lg shadow-emerald-500/20"
              title="Export Master Registrations to Excel (.csv)"
            >
              <Download className="w-4 h-4" />
              <span>EXPORT EXCEL</span>
            </button>

            <button
              onClick={fetchRegistrations}
              className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-amber-500/40 text-neutral-200 transition-all cursor-pointer"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-400' : ''}`} />
            </button>

            <button
              onClick={onBackToHome}
              className="px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-white/30 text-neutral-300 text-xs font-space uppercase tracking-wider transition-all cursor-pointer"
            >
              Public Site
            </button>

            <button
              onClick={handleLogout}
              className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-all cursor-pointer"
              title="Log Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

        </div>
      </header>

      {/* ── MAIN DASHBOARD CONTAINER (Website UI hidden during export print) ── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8 print:hidden">
        
        {/* ── KPI STATISTICS CARDS ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          
          <div className="p-4 rounded-2xl bg-black/60 border border-white/10 space-y-1">
            <span className="text-[11px] font-space text-neutral-400 uppercase tracking-wider block">
              Total Entries
            </span>
            <div className="flex items-baseline justify-between">
              <span className="font-space font-black text-2xl sm:text-3xl text-white">
                {totalRegistrations}
              </span>
              <FileText className="w-4 h-4 text-amber-400" />
            </div>
            <span className="text-[10px] text-neutral-500 block font-outfit">Official registration slips</span>
          </div>

          <div className="p-4 rounded-2xl bg-black/60 border border-amber-500/30 bg-amber-500/[0.02] space-y-1">
            <span className="text-[11px] font-space text-amber-400 uppercase tracking-wider block">
              Total Athletes
            </span>
            <div className="flex items-baseline justify-between">
              <span className="font-space font-black text-2xl sm:text-3xl text-amber-300">
                {totalAthletes}
              </span>
              <Users className="w-4 h-4 text-amber-400" />
            </div>
            <span className="text-[10px] text-neutral-500 block font-outfit">Including full team rosters</span>
          </div>

          <div className="p-4 rounded-2xl bg-black/60 border border-white/10 space-y-1">
            <span className="text-[11px] font-space text-neutral-400 uppercase tracking-wider block">
              Team Squads
            </span>
            <div className="flex items-baseline justify-between">
              <span className="font-space font-black text-2xl sm:text-3xl text-white">
                {teamRegistrations}
              </span>
              <Trophy className="w-4 h-4 text-orange-400" />
            </div>
            <span className="text-[10px] text-neutral-500 block font-outfit">Cricket, Kabaddi, etc.</span>
          </div>

          <div className="p-4 rounded-2xl bg-black/60 border border-white/10 space-y-1">
            <span className="text-[11px] font-space text-neutral-400 uppercase tracking-wider block">
              Individual Sports
            </span>
            <div className="flex items-baseline justify-between">
              <span className="font-space font-black text-2xl sm:text-3xl text-white">
                {individualRegistrations}
              </span>
              <Flame className="w-4 h-4 text-yellow-400" />
            </div>
            <span className="text-[10px] text-neutral-500 block font-outfit">Athletics, Chess, etc.</span>
          </div>

        </div>

        {/* ── FILTER & SEARCH TOOLBAR ── */}
        <div className="p-4 sm:p-5 rounded-2xl bg-black/50 border border-white/10 space-y-3 sm:space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3.5">
            
            {/* Search Input */}
            <div className="relative sm:col-span-2 md:col-span-1">
              <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search athlete, roll no, team..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white placeholder-neutral-500 text-xs font-space focus:border-amber-400 focus:outline-none"
              />
            </div>

            {/* Sport Filter */}
            <div>
              <select
                value={selectedSport}
                onChange={(e) => setSelectedSport(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white text-xs font-space focus:border-amber-400 focus:outline-none cursor-pointer"
              >
                {sports.map(s => (
                  <option key={s} value={s} className="bg-neutral-900 text-white">
                    {s === 'ALL' ? 'All Disciplines' : s}
                  </option>
                ))}
              </select>
            </div>

            {/* Category Filter */}
            <div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white text-xs font-space focus:border-amber-400 focus:outline-none cursor-pointer"
              >
                {categories.map(c => (
                  <option key={c} value={c} className="bg-neutral-900 text-white">
                    {c === 'ALL' ? 'All Categories' : `Category: ${c}`}
                  </option>
                ))}
              </select>
            </div>

            {/* Department Filter */}
            <div>
              <select
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white text-xs font-space focus:border-amber-400 focus:outline-none cursor-pointer"
              >
                {departments.map(d => (
                  <option key={d} value={d} className="bg-neutral-900 text-white">
                    {d === 'ALL' ? 'All Departments' : d}
                  </option>
                ))}
              </select>
            </div>

          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs font-outfit text-neutral-400 pt-1 gap-1">
            <span>
              Showing <strong className="text-white">{filteredRegistrations.length}</strong> of{' '}
              <strong className="text-white">{totalRegistrations}</strong> entries
            </span>
            {(searchQuery || selectedSport !== 'ALL' || selectedCategory !== 'ALL' || selectedDepartment !== 'ALL') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedSport('ALL');
                  setSelectedCategory('ALL');
                  setSelectedDepartment('ALL');
                }}
                className="text-amber-400 hover:underline font-space text-[11px] uppercase tracking-wider self-start sm:self-auto cursor-pointer"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* ── REGISTRATIONS TABLE ── */}
        <div className="rounded-2xl bg-black/60 border border-white/10 overflow-hidden shadow-2xl">
          {filteredRegistrations.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <AlertCircle className="w-10 h-10 text-neutral-600 mx-auto" />
              <h3 className="font-space font-bold text-neutral-300 text-base uppercase">
                No matching registrations found
              </h3>
              <p className="font-outfit text-xs text-neutral-500 max-w-sm mx-auto">
                Try adjusting your search criteria or register a new participant from the public registration page.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[760px]">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.02] text-[11px] font-space font-bold uppercase tracking-wider text-neutral-400">
                    <th className="py-4 px-4 sm:px-6">Registration ID</th>
                    <th className="py-4 px-4">Discipline &amp; Category</th>
                    <th className="py-4 px-4">Participant / Team Leader</th>
                    <th className="py-4 px-4">Department &amp; Year</th>
                    <th className="py-4 px-4">Team / Squad Details</th>
                    <th className="py-4 px-4">Contact</th>
                    <th className="py-4 px-4 sm:px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs font-outfit">
                  {filteredRegistrations.map((reg) => (
                    <tr key={reg.regId} className="hover:bg-white/[0.02] transition-colors">
                      
                      {/* Reg ID & Time */}
                      <td className="py-4 px-4 sm:px-6 whitespace-nowrap">
                        <span className="font-mono font-bold text-amber-400 text-xs block">
                          {reg.regId}
                        </span>
                        <span className="text-[10px] text-neutral-500 font-outfit block mt-0.5">
                          {reg.timestamp}
                        </span>
                      </td>

                      {/* Sport & Category */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="font-space font-bold text-white text-sm">
                            {reg.sportTitle}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="px-2 py-0.5 rounded text-[10px] font-space font-semibold border border-amber-500/30 bg-amber-950/40 text-amber-300">
                            {reg.category}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-space border border-white/10 bg-white/5 text-neutral-400">
                            {reg.isTeamGame ? 'Team' : 'Individual'}
                          </span>
                        </div>
                      </td>

                      {/* Participant / Captain */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="font-bold text-white block text-sm">
                          {reg.name}
                        </span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="font-mono text-neutral-400 text-[11px]">
                            Roll: {reg.rollNo || 'N/A'}
                          </span>
                          <span className="px-1.5 py-0.2 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 font-mono text-[9px] font-bold">
                            Size: {reg.shirtSize || 'L'}
                          </span>
                        </div>
                      </td>

                      {/* Department & Year */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="text-neutral-200 block">
                          {reg.department}
                        </span>
                        <span className="text-neutral-500 text-[11px] block mt-0.5">
                          {reg.year}
                        </span>
                      </td>

                      {/* Team / Squad */}
                      <td className="py-4 px-4">
                        {reg.isTeamGame ? (
                          <div className="space-y-1">
                            <span className="font-space font-bold text-amber-300 block text-xs">
                              {reg.teamName || 'Squad Entry'}
                            </span>
                            <button
                              onClick={() => setSelectedReg(reg)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-space uppercase tracking-wider transition-colors cursor-pointer"
                            >
                              <Users className="w-3 h-3" />
                              <span>View Squad ({reg.compiledRoster ? reg.compiledRoster.length : 0})</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-neutral-400 text-xs italic">
                            Individual Athlete
                          </span>
                        )}
                      </td>

                      {/* Contact */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="text-neutral-300 font-mono text-[11px] block">
                          {reg.phone || 'N/A'}
                        </span>
                        <span className="text-neutral-500 text-[11px] block mt-0.5">
                          {reg.email || 'N/A'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 sm:px-6 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => setSelectedReg(reg)}
                            className="p-2 rounded-lg bg-white/5 hover:bg-amber-500/20 text-neutral-300 hover:text-amber-300 transition-colors cursor-pointer"
                            title="Inspect Full Receipt & Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteRegistration(reg)}
                            className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-neutral-400 hover:text-red-400 transition-colors cursor-pointer"
                            title={reg.isTeamGame ? `Delete Whole Team (${reg.teamName || 'Team'})` : `Delete Individual Entry (${reg.name})`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </main>

      {/* ─────────────────────────────────────────────────────────────
          3. REGISTRATION DETAILS & SQUAD ROSTER MODAL
      ───────────────────────────────────────────────────────────── */}
      {selectedReg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-in fade-in print:hidden"
          onClick={() => setSelectedReg(null)}
        >
          <div
            className="relative w-full max-w-2xl rounded-3xl bg-[#0c0d14] border border-amber-500/35 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl my-auto text-left space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <span className="px-2.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-space font-bold uppercase tracking-wider">
                  Registration Pass Details
                </span>
                <h3 className="font-space font-black text-2xl text-white uppercase mt-1">
                  {selectedReg.sportTitle}
                </h3>
                <span className="text-xs text-neutral-400 font-mono">
                  Ref ID: {selectedReg.regId} • Logged: {selectedReg.timestamp}
                </span>
              </div>
              <button
                onClick={() => setSelectedReg(null)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* General Info Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-outfit">
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10">
                <span className="text-neutral-400 text-[10px] font-space uppercase block">Participant / Leader</span>
                <span className="font-bold text-white text-sm block mt-0.5">{selectedReg.name}</span>
                <span className="text-neutral-400 font-mono text-[11px]">Roll: {selectedReg.rollNo}</span>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10">
                <span className="text-neutral-400 text-[10px] font-space uppercase block">Jersey / Shirt Size</span>
                <span className="font-bold text-amber-300 text-sm block mt-0.5 font-mono">Size {selectedReg.shirtSize || 'L'}</span>
                <span className="text-neutral-400 text-[11px]">Official Tournament Kit</span>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10">
                <span className="text-neutral-400 text-[10px] font-space uppercase block">Academic Branch</span>
                <span className="font-bold text-white text-sm block mt-0.5">{selectedReg.department}</span>
                <span className="text-neutral-400 text-[11px]">{selectedReg.year}</span>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10">
                <span className="text-neutral-400 text-[10px] font-space uppercase block">Category &amp; Venue</span>
                <span className="font-bold text-amber-300 text-sm block mt-0.5">{selectedReg.category}</span>
                <span className="text-neutral-400 text-[11px] truncate block">{selectedReg.venue}</span>
              </div>
            </div>

            {/* Team Specific Info */}
            {selectedReg.isTeamGame && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-space font-bold text-xs uppercase tracking-wider text-amber-300">
                    Official Registered Squad Roster ({selectedReg.compiledRoster ? selectedReg.compiledRoster.length : 0} Players)
                  </h4>
                  <span className="text-xs font-space font-bold text-white">
                    Team: {selectedReg.teamName}
                  </span>
                </div>

                <div className="max-h-60 overflow-y-auto rounded-xl bg-black/40 border border-white/10 p-2 space-y-1.5">
                  {selectedReg.compiledRoster && selectedReg.compiledRoster.map((player, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] text-xs font-outfit"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-5 text-neutral-500 font-mono text-[11px]">#{idx + 1}</span>
                        <span className="font-bold text-white">{player.name}</span>
                        {player.isLeader && (
                          <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[9px] font-space uppercase font-bold">
                            Leader
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-300 font-mono text-[10px] font-bold">
                          Size {player.shirtSize || (player.isLeader ? selectedReg.shirtSize || 'L' : 'L')}
                        </span>
                        <span className="text-neutral-400 font-mono text-[11px]">{player.rollNo}</span>
                        <span className="text-neutral-500 font-space text-[10px] uppercase">{player.role}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Contact details */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-xs">
              <div className="flex items-center gap-2 text-neutral-300">
                <Phone className="w-3.5 h-3.5 text-amber-400" />
                <span>{selectedReg.phone || 'No phone provided'}</span>
              </div>
              <div className="flex items-center gap-2 text-neutral-300">
                <Mail className="w-3.5 h-3.5 text-amber-400" />
                <span>{selectedReg.email || 'No email provided'}</span>
              </div>
            </div>

            {/* Footer buttons */}
            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                onClick={() => handleDeleteRegistration(selectedReg)}
                className="px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 font-space text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
                title={selectedReg.isTeamGame ? "Permanently deregister this whole team" : "Permanently remove this individual entry"}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{selectedReg.isTeamGame ? `Delete Whole Team (${selectedReg.teamName || 'Team'})` : 'Delete Individual Entry'}</span>
              </button>

              <button
                onClick={() => setSelectedReg(null)}
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-space text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          4. OFFICIAL PRINTABLE MASTER PDF ROSTER (Triggered on Print / Save as PDF)
          Exports EVERYTHING: Single athletes, Teams (with complete squad rosters), and Faculty
      ───────────────────────────────────────────────────────────── */}
      <div id="print-roster-document" className="hidden print:block p-8 bg-white text-black text-xs font-sans leading-relaxed">
        
        {/* Print Letterhead Header */}
        <div className="border-b-2 border-black pb-4 mb-6 text-center space-y-1">
          <h1 className="text-xl font-bold uppercase tracking-widest text-black">
            GOVERNMENT ENGINEERING COLLEGE, VAISHALI
          </h1>
          <h2 className="text-base font-extrabold uppercase text-black">
            TARANG 4.0 - OFFICIAL ANNUAL SPORTS FESTIVAL
          </h2>
          <p className="text-xs uppercase tracking-wider font-bold text-neutral-800">
            MASTER REGISTRATION ROSTER &amp; COMPLETE ATHLETE DIRECTORY
          </p>
          <div className="flex items-center justify-between text-[10px] text-neutral-700 pt-2 border-t border-neutral-300 mt-2">
            <span>Generated Date: {new Date().toLocaleString()}</span>
            <span>Sports Secretary Desk: <strong>ravin</strong></span>
            <span>
              Total Entries: <strong>{filteredRegistrations.length}</strong> (Teams: <strong>{teamRegistrationsList.length}</strong> | Singles: <strong>{individualRegistrationsList.length}</strong> | Faculty: <strong>{facultyRegistrationsList.length}</strong>)
            </span>
          </div>
        </div>

        {/* ── SECTION 1: MASTER TOURNAMENT REGISTRATION DIRECTORY (EVERY REGISTRATION) ── */}
        <div className="mb-8">
          <h3 className="text-xs font-bold uppercase tracking-wider mb-2 border-b border-black pb-1">
            1. Master Registration Directory (All {filteredRegistrations.length} Entries)
          </h3>
          <table className="w-full border-collapse border border-neutral-800 text-[10px]">
            <thead>
              <tr className="bg-neutral-200 border-b border-neutral-800 font-bold uppercase text-neutral-900">
                <th className="border border-neutral-800 p-1.5 text-center w-7">#</th>
                <th className="border border-neutral-800 p-1.5 text-left w-24">Reg ID</th>
                <th className="border border-neutral-800 p-1.5 text-left">Discipline</th>
                <th className="border border-neutral-800 p-1.5 text-center w-16">Type</th>
                <th className="border border-neutral-800 p-1.5 text-left w-20">Category</th>
                <th className="border border-neutral-800 p-1.5 text-left">Participant / Team Name</th>
                <th className="border border-neutral-800 p-1.5 text-left">Roll / Staff ID</th>
                <th className="border border-neutral-800 p-1.5 text-left">Department</th>
                <th className="border border-neutral-800 p-1.5 text-left">Contact Phone</th>
                <th className="border border-neutral-800 p-1.5 text-left">Squad / Event Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredRegistrations.map((reg, idx) => {
                const isFaculty = reg.category?.toLowerCase() === 'faculty' || reg.year?.toLowerCase() === 'faculty' || reg.department?.toLowerCase().includes('faculty');
                const entryType = reg.isTeamGame ? 'Team' : isFaculty ? 'Faculty' : 'Individual';

                return (
                  <tr key={reg.regId} className="border-b border-neutral-800">
                    <td className="border border-neutral-800 p-1 text-center font-bold">{idx + 1}</td>
                    <td className="border border-neutral-800 p-1 font-mono text-[9px]">{reg.regId}</td>
                    <td className="border border-neutral-800 p-1 font-bold">{reg.sportTitle}</td>
                    <td className="border border-neutral-800 p-1 text-center font-semibold">
                      <span className={`px-1.5 py-0.2 rounded text-[9px] ${
                        entryType === 'Team' ? 'bg-amber-100 font-bold' : entryType === 'Faculty' ? 'bg-blue-100 font-bold' : 'bg-neutral-100'
                      }`}>
                        {entryType}
                      </span>
                    </td>
                    <td className="border border-neutral-800 p-1">{reg.category}</td>
                    <td className="border border-neutral-800 p-1 font-semibold">
                      {reg.isTeamGame ? (
                        <span><strong>{reg.teamName}</strong> <span className="font-normal text-[9px] text-neutral-600 block">(Capt: {reg.name})</span></span>
                      ) : (
                        reg.name
                      )}
                    </td>
                    <td className="border border-neutral-800 p-1 font-mono text-[9px]">{reg.rollNo}</td>
                    <td className="border border-neutral-800 p-1 text-[9px]">{reg.department}</td>
                    <td className="border border-neutral-800 p-1 font-mono text-[9px]">{reg.phone}</td>
                    <td className="border border-neutral-800 p-1 text-[9px]">
                      {reg.isTeamGame ? (
                        <span>{reg.compiledRoster ? reg.compiledRoster.length : 1} Squad Members</span>
                      ) : reg.selectedSubEvents && reg.selectedSubEvents.length > 0 ? (
                        <span>{reg.sportTitle?.toLowerCase().includes('weight') ? 'Weight Class: ' : 'Track: '}{reg.selectedSubEvents.join(', ')}</span>
                      ) : (
                        <span>Single Entry ({reg.venue || 'Arena'})</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* ── SECTION 2: OFFICIAL TEAM SQUAD ROSTERS & COMPLETE TEAM DATA ── */}
        {teamRegistrationsList.length > 0 && (
          <div className="space-y-6 mb-8 break-before-page">
            <h3 className="text-xs font-bold uppercase tracking-wider mb-2 border-b border-black pb-1">
              2. Registered Team Squad Rosters &amp; Complete Player Data ({teamRegistrationsList.length} Teams)
            </h3>

            {teamRegistrationsList.map((team, tIdx) => (
              <div key={team.regId} className="border border-neutral-800 p-4 rounded-lg break-inside-avoid mb-6 bg-white">
                {/* Team Banner */}
                <div className="flex items-start justify-between border-b border-neutral-400 pb-2 mb-3">
                  <div>
                    <div className="text-[10px] text-neutral-600 uppercase font-mono">
                      Team #{tIdx + 1} • Registration ID: {team.regId}
                    </div>
                    <h4 className="text-sm font-black uppercase tracking-wide text-black">
                      {team.teamName || 'Team'}
                    </h4>
                    <div className="text-[11px] font-semibold text-neutral-800">
                      Discipline: {team.sportTitle} ({team.category}) • Venue: {team.venue || 'Campus Grounds'}
                    </div>
                  </div>

                  <div className="text-right text-[10px] space-y-0.5">
                    <div><strong>Captain / Leader:</strong> {team.name}</div>
                    <div><strong>Roll No:</strong> <span className="font-mono">{team.rollNo}</span></div>
                    <div><strong>Department:</strong> {team.department} ({team.year})</div>
                    <div><strong>Contact Phone:</strong> <span className="font-mono">{team.phone}</span></div>
                    {team.email && <div><strong>Email:</strong> {team.email}</div>}
                  </div>
                </div>

                {/* Player Squad Table */}
                <table className="w-full border-collapse border border-neutral-700 text-[10px]">
                  <thead>
                    <tr className="bg-neutral-100 border-b border-neutral-700 font-bold uppercase text-neutral-800">
                      <th className="border border-neutral-700 p-1 text-center w-8">#</th>
                      <th className="border border-neutral-700 p-1 text-left">Player Full Name</th>
                      <th className="border border-neutral-700 p-1 text-left">University Roll No / Staff ID</th>
                      <th className="border border-neutral-700 p-1 text-left">Department / Branch</th>
                      <th className="border border-neutral-700 p-1 text-center w-28">Squad Role</th>
                      <th className="border border-neutral-700 p-1 text-center w-28">Verification Signature</th>
                    </tr>
                  </thead>
                  <tbody>
                    {team.compiledRoster && team.compiledRoster.length > 0 ? (
                      team.compiledRoster.map((player, pIdx) => (
                        <tr key={pIdx} className="border-b border-neutral-300">
                          <td className="border border-neutral-700 p-1 text-center font-bold">{pIdx + 1}</td>
                          <td className="border border-neutral-700 p-1 font-semibold">{player.name || `Player ${pIdx + 1}`}</td>
                          <td className="border border-neutral-700 p-1 font-mono">{player.rollNo || '—'}</td>
                          <td className="border border-neutral-700 p-1">{player.branch || team.department}</td>
                          <td className="border border-neutral-700 p-1 text-center font-medium">
                            {pIdx === 0 ? 'Captain & Leader' : player.role || 'Playing Member'}
                          </td>
                          <td className="border border-neutral-700 p-1"></td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="p-2 text-center text-neutral-500 italic">
                          No additional player roster entered. Captain ({team.name}) is registered as team lead.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        )}

        {/* ── SECTION 3: INDIVIDUAL STUDENT COMPETITORS DIRECTORY ── */}
        {individualRegistrationsList.length > 0 && (
          <div className="mb-8 break-inside-avoid">
            <h3 className="text-xs font-bold uppercase tracking-wider mb-2 border-b border-black pb-1">
              3. Individual Student Competitors Directory ({individualRegistrationsList.length} Athletes)
            </h3>
            <table className="w-full border-collapse border border-neutral-800 text-[10px]">
              <thead>
                <tr className="bg-neutral-100 border-b border-neutral-800 font-bold uppercase text-neutral-900">
                  <th className="border border-neutral-800 p-1.5 text-center w-7">#</th>
                  <th className="border border-neutral-800 p-1.5 text-left w-24">Reg ID</th>
                  <th className="border border-neutral-800 p-1.5 text-left">Athlete Name</th>
                  <th className="border border-neutral-800 p-1.5 text-left">Roll Number</th>
                  <th className="border border-neutral-800 p-1.5 text-left">Department</th>
                  <th className="border border-neutral-800 p-1.5 text-left">Year</th>
                  <th className="border border-neutral-800 p-1.5 text-left">Discipline</th>
                  <th className="border border-neutral-800 p-1.5 text-left">Category</th>
                  <th className="border border-neutral-800 p-1.5 text-left">Contact</th>
                  <th className="border border-neutral-800 p-1.5 text-left">Track / Event Specs</th>
                </tr>
              </thead>
              <tbody>
                {individualRegistrationsList.map((ind, idx) => (
                  <tr key={ind.regId} className="border-b border-neutral-800">
                    <td className="border border-neutral-800 p-1 text-center font-bold">{idx + 1}</td>
                    <td className="border border-neutral-800 p-1 font-mono text-[9px]">{ind.regId}</td>
                    <td className="border border-neutral-800 p-1 font-bold">{ind.name}</td>
                    <td className="border border-neutral-800 p-1 font-mono text-[9px]">{ind.rollNo}</td>
                    <td className="border border-neutral-800 p-1">{ind.department}</td>
                    <td className="border border-neutral-800 p-1">{ind.year}</td>
                    <td className="border border-neutral-800 p-1 font-semibold">{ind.sportTitle}</td>
                    <td className="border border-neutral-800 p-1">{ind.category}</td>
                    <td className="border border-neutral-800 p-1 font-mono text-[9px]">{ind.phone}</td>
                    <td className="border border-neutral-800 p-1 text-[9px]">
                      {ind.selectedSubEvents && ind.selectedSubEvents.length > 0 ? (
                        ind.selectedSubEvents.join(', ')
                      ) : (
                        ind.venue || 'Standard Arena'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── SECTION 4: FACULTY SPORTS PARTICIPANTS DIRECTORY ── */}
        {facultyRegistrationsList.length > 0 && (
          <div className="mb-8 break-inside-avoid">
            <h3 className="text-xs font-bold uppercase tracking-wider mb-2 border-b border-black pb-1">
              4. Faculty Sports Participants Directory ({facultyRegistrationsList.length} Participants)
            </h3>
            <table className="w-full border-collapse border border-neutral-800 text-[10px]">
              <thead>
                <tr className="bg-neutral-100 border-b border-neutral-800 font-bold uppercase text-neutral-900">
                  <th className="border border-neutral-800 p-1.5 text-center w-7">#</th>
                  <th className="border border-neutral-800 p-1.5 text-left w-24">Reg ID</th>
                  <th className="border border-neutral-800 p-1.5 text-left">Faculty / Staff Name</th>
                  <th className="border border-neutral-800 p-1.5 text-left">Staff ID / Designation</th>
                  <th className="border border-neutral-800 p-1.5 text-left">Department</th>
                  <th className="border border-neutral-800 p-1.5 text-left">Discipline</th>
                  <th className="border border-neutral-800 p-1.5 text-left">Category</th>
                  <th className="border border-neutral-800 p-1.5 text-left">Contact Phone</th>
                  <th className="border border-neutral-800 p-1.5 text-left">Email</th>
                </tr>
              </thead>
              <tbody>
                {facultyRegistrationsList.map((fac, idx) => (
                  <tr key={fac.regId} className="border-b border-neutral-800">
                    <td className="border border-neutral-800 p-1 text-center font-bold">{idx + 1}</td>
                    <td className="border border-neutral-800 p-1 font-mono text-[9px]">{fac.regId}</td>
                    <td className="border border-neutral-800 p-1 font-bold">{fac.name}</td>
                    <td className="border border-neutral-800 p-1 font-mono text-[9px]">{fac.rollNo || 'Faculty'}</td>
                    <td className="border border-neutral-800 p-1">{fac.department}</td>
                    <td className="border border-neutral-800 p-1 font-semibold">{fac.sportTitle}</td>
                    <td className="border border-neutral-800 p-1">Faculty Member</td>
                    <td className="border border-neutral-800 p-1 font-mono text-[9px]">{fac.phone}</td>
                    <td className="border border-neutral-800 p-1 text-[9px]">{fac.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Official Sign-off lines */}
        <div className="grid grid-cols-3 gap-8 pt-12 mt-8 text-center text-xs break-inside-avoid">
          <div className="border-t border-black pt-2">
            <span className="font-bold uppercase block text-[11px]">Sports Secretary (Ravin)</span>
            <span className="text-[9px] text-neutral-600 block">TARANG 4.0 Organizing Council</span>
          </div>
          <div className="border-t border-black pt-2">
            <span className="font-bold uppercase block text-[11px]">Tournament Chief Referee</span>
            <span className="text-[9px] text-neutral-600 block">Match Official &amp; Scorer Desk</span>
          </div>
          <div className="border-t border-black pt-2">
            <span className="font-bold uppercase block text-[11px]">Faculty Sports In-Charge / Principal</span>
            <span className="text-[9px] text-neutral-600 block">Government Engineering College, Vaishali</span>
          </div>
        </div>

      </div>

    </div>
  );
}
