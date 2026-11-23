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
  WifiOff,
  Shirt,
  CreditCard,
  Image as ImageIcon,
  ExternalLink,
  CheckCircle2,
  XCircle,
  FileSpreadsheet,
  Layers,
  ZoomIn,
  Copy,
  Clock,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Wrench,
  Sliders,
  Power,
  Loader2,
  Globe
} from 'lucide-react';
import { useSiteSettings } from '../utils/useSiteSettings';
import { formatJerseyTime, TIMEZONE_OPTIONS, getDateKey, formatDateFilterLabel, getTodayKey } from '../utils/timeFormat';

export default function AdminPage({ onBackToHome = () => {} }) {
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('tarang_admin_auth') === 'true';
  });
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Active Tab: 'registrations' | 'jerseys'
  const [activeTab, setActiveTab] = useState('registrations');

  // ── Tournament Registrations States ──
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSport, setSelectedSport] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedDepartment, setSelectedDepartment] = useState('ALL');
  const [regDateFilter, setRegDateFilter] = useState('');
  const [selectedReg, setSelectedReg] = useState(null);
  const [regSortField, setRegSortField] = useState('default'); // 'default' | 'branch' | 'year' | 'name'
  const [regSortOrder, setRegSortOrder] = useState('asc'); // 'asc' | 'desc'

  // ── Official Jersey Orders States ──
  const [jerseyOrders, setJerseyOrders] = useState([]);
  const [jerseyLoading, setJerseyLoading] = useState(false);
  const [jerseySearchQuery, setJerseySearchQuery] = useState('');
  const [jerseyStatusFilter, setJerseyStatusFilter] = useState('ALL');
  const [jerseyCategoryFilter, setJerseyCategoryFilter] = useState('ALL');
  const [jerseyDepartmentFilter, setJerseyDepartmentFilter] = useState('ALL');
  const [jerseySizeFilter, setJerseySizeFilter] = useState('ALL');
  const [jerseyDateFilter, setJerseyDateFilter] = useState('');
  const [jerseySortField, setJerseySortField] = useState('default'); // 'default' | 'branch' | 'year' | 'name'
  const [jerseySortOrder, setJerseySortOrder] = useState('asc'); // 'asc' | 'desc'
  const [selectedJerseyOrder, setSelectedJerseyOrder] = useState(null);
  const [zoomScreenshotUrl, setZoomScreenshotUrl] = useState(null);
  const [isJerseyDossierPreview, setIsJerseyDossierPreview] = useState(false);
  const [copiedTxnId, setCopiedTxnId] = useState('');
  const [jerseyTimezone, setJerseyTimezone] = useState(() => {
    try {
      return localStorage.getItem('tarang_jersey_tz') || 'Asia/Kolkata';
    } catch (e) {
      return 'Asia/Kolkata';
    }
  });

  const handleJerseyTimezoneChange = (newTz) => {
    setJerseyTimezone(newTz);
    try {
      localStorage.setItem('tarang_jersey_tz', newTz);
    } catch (e) {}
  };

  // Print Mode state
  const [isPrintPreview, setIsPrintPreview] = useState(false);

  // DB connection status
  const [dbStatus, setDbStatus] = useState(null);

  // ── Site Feature Toggles (Maintenance, Jersey Purchase, Event Registration) ──
  const {
    settings,
    loading: settingsLoading,
    updateSetting,
    refreshSettings
  } = useSiteSettings();
  const [togglingKey, setTogglingKey] = useState(null);
  const [toggleToast, setToggleToast] = useState(null);

  const handleToggle = async (key, label) => {
    try {
      setTogglingKey(key);
      const nextVal = !settings[key];
      await updateSetting(key, nextVal);
      setToggleToast({
        message: `${label} turned ${nextVal ? 'ON' : 'OFF'}`,
        subtext: key === 'maintenanceMode'
          ? (nextVal ? 'Public site is now offline' : 'Public site is now live')
          : (nextVal ? 'Submissions are now open' : 'Submissions are now paused'),
        type: nextVal ? 'success' : 'warn'
      });
      setTimeout(() => {
        setToggleToast(null);
      }, 3500);
    } finally {
      setTogglingKey(null);
    }
  };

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
    'Push-Ups',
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

  const jerseySizes = ['ALL', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

  // Fetch registrations from backend, with localStorage fallback
  const fetchRegistrations = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/registrations');
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.registrations)) {
          const local = JSON.parse(localStorage.getItem('tarang_registrations') || '[]');
          const combinedMap = new Map();
          data.registrations.forEach(r => combinedMap.set(r.regId, r));
          local.forEach(r => {
            if (!combinedMap.has(r.regId)) combinedMap.set(r.regId, r);
          });
          setRegistrations(Array.from(combinedMap.values()));
          setLoading(false);
          return;
        }
      }
      throw new Error('API request failed');
    } catch (err) {
      const local = JSON.parse(localStorage.getItem('tarang_registrations') || '[]');
      setRegistrations(local);
      setLoading(false);
    }
  };

  // Fetch Jersey Orders from backend, with localStorage fallback
  const fetchJerseyOrders = async () => {
    setJerseyLoading(true);
    try {
      const res = await fetch('/api/jersey-orders');
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.orders)) {
          const local = JSON.parse(localStorage.getItem('tarang_jersey_orders') || '[]');
          const combinedMap = new Map();
          data.orders.forEach(o => combinedMap.set(o.orderId, o));
          local.forEach(o => {
            if (!combinedMap.has(o.orderId)) combinedMap.set(o.orderId, o);
          });
          setJerseyOrders(Array.from(combinedMap.values()));
          setJerseyLoading(false);
          return;
        }
      }
      throw new Error('API request failed');
    } catch (err) {
      const local = JSON.parse(localStorage.getItem('tarang_jersey_orders') || '[]');
      setJerseyOrders(local);
      setJerseyLoading(false);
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

  const refreshAllData = () => {
    fetchRegistrations();
    fetchJerseyOrders();
    fetchDbStatus();
    refreshSettings();
  };

  useEffect(() => {
    if (isAuthenticated) {
      refreshAllData();
    }
  }, [isAuthenticated]);

  // Handle Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);

    try {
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
    } catch (err) {}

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

  // Handle Delete Registration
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

    if (!window.confirm(confirmMsg)) return;

    try {
      await fetch(`/api/registrations/${regId}`, { method: 'DELETE' });
    } catch (err) {
      console.error('Delete registration error:', err);
    }

    const updated = registrations.filter(r => r.regId !== regId);
    setRegistrations(updated);
    try {
      const local = JSON.parse(localStorage.getItem('tarang_registrations') || '[]');
      localStorage.setItem('tarang_registrations', JSON.stringify(local.filter(r => r.regId !== regId)));
    } catch (e) {}

    if (selectedReg && selectedReg.regId === regId) {
      setSelectedReg(null);
    }
  };

  // Handle Update Jersey Status (Verify / Reject)
  const handleUpdateJerseyStatus = async (orderId, newStatus) => {
    try {
      await fetch(`/api/jersey-orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentStatus: newStatus, verifiedBy: 'ravin' })
      });
    } catch (err) {
      console.error('Jersey status update error:', err);
    }

    setJerseyOrders(prev => prev.map(o => o.orderId === orderId ? { ...o, paymentStatus: newStatus, verifiedBy: 'ravin' } : o));
    try {
      const local = JSON.parse(localStorage.getItem('tarang_jersey_orders') || '[]');
      const updated = local.map(o => o.orderId === orderId ? { ...o, paymentStatus: newStatus, verifiedBy: 'ravin' } : o);
      localStorage.setItem('tarang_jersey_orders', JSON.stringify(updated));
    } catch (e) {}

    if (selectedJerseyOrder && selectedJerseyOrder.orderId === orderId) {
      setSelectedJerseyOrder(prev => ({ ...prev, paymentStatus: newStatus, verifiedBy: 'ravin' }));
    }
  };

  // Handle Delete Jersey Order
  const handleDeleteJerseyOrder = async (orderId, name) => {
    if (!window.confirm(`⚠️ DELETE JERSEY ORDER?\n\nPermanently remove order ${orderId} for "${name}"?\n\nThis cannot be undone.`)) {
      return;
    }

    try {
      await fetch(`/api/jersey-orders/${orderId}`, { method: 'DELETE' });
    } catch (err) {
      console.error('Delete jersey error:', err);
    }

    setJerseyOrders(prev => prev.filter(o => o.orderId !== orderId));
    try {
      const local = JSON.parse(localStorage.getItem('tarang_jersey_orders') || '[]');
      localStorage.setItem('tarang_jersey_orders', JSON.stringify(local.filter(o => o.orderId !== orderId)));
    } catch (e) {}

    if (selectedJerseyOrder && selectedJerseyOrder.orderId === orderId) {
      setSelectedJerseyOrder(null);
    }
    if (zoomScreenshotUrl) {
      setZoomScreenshotUrl(null);
    }
  };

  // Copy to clipboard helper
  const copyTxn = (txn) => {
    if (!txn) return;
    navigator.clipboard.writeText(txn);
    setCopiedTxnId(txn);
    setTimeout(() => setCopiedTxnId(''), 2500);
  };

  // ── Helper: Academic Year Rank for natural sorting ──
  const getYearRank = (yearStr) => {
    if (!yearStr) return 99;
    const s = String(yearStr).toLowerCase().trim();
    if (s.includes('1st') || s === '1' || s.startsWith('1')) return 1;
    if (s.includes('2nd') || s === '2' || s.startsWith('2')) return 2;
    if (s.includes('3rd') || s === '3' || s.startsWith('3')) return 3;
    if (s.includes('4th') || s === '4' || s.startsWith('4')) return 4;
    if (s.includes('fac') || s.includes('staff')) return 5;
    return 10;
  };

  // ── Helper: Generic Sorter by Branch (Department), Year, or Name ──
  const sortItems = (items, sortField, sortOrder) => {
    if (!sortField || sortField === 'default') {
      return items;
    }

    return [...items].sort((a, b) => {
      let comparison = 0;

      if (sortField === 'branch') {
        const branchA = (a.department || '').trim();
        const branchB = (b.department || '').trim();
        comparison = branchA.localeCompare(branchB, undefined, { numeric: true, sensitivity: 'base' });
        // Secondary tie-breaker by year, then name
        if (comparison === 0) {
          comparison = getYearRank(a.year) - getYearRank(b.year);
        }
        if (comparison === 0) {
          comparison = (a.name || '').localeCompare(b.name || '');
        }
      } else if (sortField === 'year') {
        const rankA = getYearRank(a.year);
        const rankB = getYearRank(b.year);
        comparison = rankA - rankB;
        if (comparison === 0) {
          comparison = (a.year || '').localeCompare(b.year || '');
        }
        // Secondary tie-breaker by branch, then name
        if (comparison === 0) {
          comparison = (a.department || '').localeCompare(b.department || '');
        }
        if (comparison === 0) {
          comparison = (a.name || '').localeCompare(b.name || '');
        }
      } else if (sortField === 'name') {
        const nameA = (a.name || '').trim();
        const nameB = (b.name || '').trim();
        comparison = nameA.localeCompare(nameB, undefined, { sensitivity: 'base' });
      }

      return sortOrder === 'desc' ? -comparison : comparison;
    });
  };

  // ── Filter & Sort Logic: Registrations ──
  const filteredRegistrations = sortItems(
    registrations.filter((reg) => {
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
        (reg.sportTitle &&
          (reg.sportTitle.toLowerCase() === selectedSport.toLowerCase() ||
           reg.sportTitle.toLowerCase().includes(selectedSport.toLowerCase()) ||
           selectedSport.toLowerCase().includes(reg.sportTitle.toLowerCase())));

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

      const matchesDate =
        !regDateFilter ||
        getDateKey(reg.timestamp, null, 'Asia/Kolkata') === regDateFilter;

      return matchesSearch && matchesSport && matchesCategory && matchesDepartment && matchesDate;
    }),
    regSortField,
    regSortOrder
  );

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

  // ── Filter & Sort Logic: Jersey Orders ──
  const filteredJerseyOrders = sortItems(
    jerseyOrders.filter((order) => {
      const q = jerseySearchQuery.toLowerCase();
      const matchesSearch =
        !jerseySearchQuery ||
        (order.name && order.name.toLowerCase().includes(q)) ||
        (order.rollNo && order.rollNo.toLowerCase().includes(q)) ||
        (order.orderId && order.orderId.toLowerCase().includes(q)) ||
        (order.transactionId && order.transactionId.toLowerCase().includes(q)) ||
        (order.jerseyName && order.jerseyName.toLowerCase().includes(q)) ||
        (order.phone && order.phone.includes(q)) ||
        (order.email && order.email.toLowerCase().includes(q));

      const matchesStatus =
        jerseyStatusFilter === 'ALL' ||
        (order.paymentStatus && order.paymentStatus.toLowerCase() === jerseyStatusFilter.toLowerCase());

      const matchesCategory =
        jerseyCategoryFilter === 'ALL' ||
        (order.category && order.category.toLowerCase().includes(jerseyCategoryFilter.toLowerCase()));

      const matchesDept =
        jerseyDepartmentFilter === 'ALL' ||
        (order.department && order.department.toLowerCase().includes(jerseyDepartmentFilter.toLowerCase()));

      const matchesSize =
        jerseySizeFilter === 'ALL' ||
        (order.jerseySize && order.jerseySize.toUpperCase() === jerseySizeFilter.toUpperCase());

      const matchesDate =
        !jerseyDateFilter ||
        getDateKey(order.timestamp, order.createdAt, jerseyTimezone) === jerseyDateFilter;

      return matchesSearch && matchesStatus && matchesCategory && matchesDept && matchesSize && matchesDate;
    }),
    jerseySortField,
    jerseySortOrder
  );

  // ─────────────────────────────────────────────────────────────
  // EXPORT FUNCTIONS
  // ─────────────────────────────────────────────────────────────

  // 1. Export Master Passes Excel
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
    const blob = new Blob(['\uFEFF' + csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `TARANG_4.0_Official_Passes_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // 2. Export Players Roster Excel (Flattened individual athlete rows with Men/Women/Faculty/Discipline filters)
  const handleExportPlayersExcel = () => {
    const playerRows = [];

    filteredRegistrations.forEach((r) => {
      const isFaculty = r.category?.toLowerCase() === 'faculty' || r.year?.toLowerCase() === 'faculty' || r.department?.toLowerCase().includes('faculty');
      const sport = r.sportTitle || 'Sport';
      const category = isFaculty ? 'Faculty' : r.category || 'Boys';
      const dept = r.department || 'General';
      const yr = r.year || '';
      const passId = r.regId || '';
      const dt = r.timestamp || '';

      if (r.isTeamGame && Array.isArray(r.compiledRoster) && r.compiledRoster.length > 0) {
        r.compiledRoster.forEach((p, idx) => {
          playerRows.push({
            name: p.name || r.name,
            rollNo: p.rollNo || (idx === 0 ? r.rollNo : 'N/A'),
            role: p.isLeader || idx === 0 ? 'Team Leader / Captain' : (p.role || 'Player'),
            teamName: r.teamName || 'Squad',
            discipline: (r.selectedSubEvents && r.selectedSubEvents.length > 0)
              ? `${sport} (${r.selectedSubEvents.join(', ')})`
              : sport,
            category: category,
            department: p.department || dept,
            year: p.year || yr,
            shirtSize: p.shirtSize || r.shirtSize || 'L',
            phone: p.phone || r.phone || '',
            email: p.email || r.email || '',
            entryType: 'Team Athlete',
            passId: passId,
            timestamp: dt
          });
        });
      } else {
        playerRows.push({
          name: r.name,
          rollNo: r.rollNo || (isFaculty ? 'Faculty Member' : ''),
          role: isFaculty ? 'Faculty Competitor' : 'Individual Competitor',
          teamName: 'N/A (Individual)',
          discipline: (r.selectedSubEvents && r.selectedSubEvents.length > 0)
            ? `${sport} (${r.selectedSubEvents.join(', ')})`
            : sport,
          category: category,
          department: dept,
          year: yr,
          shirtSize: r.shirtSize || 'L',
          phone: r.phone || '',
          email: r.email || '',
          entryType: isFaculty ? 'Faculty' : 'Individual',
          passId: passId,
          timestamp: dt
        });
      }
    });

    if (playerRows.length === 0) {
      alert('No players available matching the current filters.');
      return;
    }

    const headers = [
      'Sl. No',
      'Player / Athlete Name',
      'Roll Number / Staff ID',
      'Squad Role',
      'Team Name',
      'Discipline / Sport',
      'Category (Men / Women / Faculty)',
      'Department / Branch',
      'Academic Year',
      'Jersey / Shirt Size',
      'Contact Phone',
      'Email',
      'Entry Type',
      'Pass Registration ID',
      'Registration Date'
    ];

    const escapeField = (val) => {
      if (val === null || val === undefined) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = playerRows.map((p, idx) => [
      idx + 1,
      escapeField(p.name),
      escapeField(p.rollNo),
      escapeField(p.role),
      escapeField(p.teamName),
      escapeField(p.discipline),
      escapeField(p.category),
      escapeField(p.department),
      escapeField(p.year),
      escapeField(p.shirtSize),
      escapeField(p.phone),
      escapeField(p.email),
      escapeField(p.entryType),
      escapeField(p.passId),
      escapeField(p.timestamp)
    ].join(','));

    const csvData = [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob(['\uFEFF' + csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const catLabel = selectedCategory !== 'ALL' ? `_${selectedCategory}` : '';
    const sportLabel = selectedSport !== 'ALL' ? `_${selectedSport}` : '';
    link.setAttribute('download', `TARANG_4.0_Players_Directory${sportLabel}${catLabel}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // 3. Export Jersey Orders Excel
  const handleExportJerseyExcel = () => {
    if (filteredJerseyOrders.length === 0) {
      alert('No jersey orders available to export.');
      return;
    }

    const activeTzShort = TIMEZONE_OPTIONS.find(t => t.value === jerseyTimezone)?.short || 'IST';
    const headers = [
      'Sl. No',
      'Order ID',
      `Order Date & Time (${activeTzShort})`,
      'Full Name',
      'Roll Number / Staff ID',
      'Department / Branch',
      'Academic Year',
      'Category (Men / Women / Faculty)',
      'Contact Phone',
      'Email',
      'Jersey Size',
      'Customized Print Name',
      'Jersey Number',
      'Amount (INR)',
      'UPI Transaction ID / UTR',
      'Payment App',
      'Verification Status',
      'Verification Note',
      'Verified By',
      'Screenshot URL / Storage Link'
    ];

    const escapeField = (val) => {
      if (val === null || val === undefined) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = filteredJerseyOrders.map((o, idx) => [
      idx + 1,
      escapeField(o.orderId),
      escapeField(formatJerseyTime(o.timestamp, o.createdAt, jerseyTimezone)),
      escapeField(o.name),
      escapeField(o.rollNo),
      escapeField(o.department),
      escapeField(o.year),
      escapeField(o.category),
      escapeField(o.phone),
      escapeField(o.email),
      escapeField(o.jerseySize),
      escapeField(o.jerseyName),
      escapeField(o.jerseyNumber),
      o.amount || 399,
      escapeField(o.transactionId),
      escapeField(o.paymentApp || 'PhonePe'),
      escapeField(o.paymentStatus || 'Pending'),
      escapeField(o.verificationNote || ''),
      escapeField(o.verifiedBy || ''),
      escapeField(o.screenshotUrl || 'No image')
    ].join(','));

    const csvData = [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob(['\uFEFF' + csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `TARANG_4.0_Jersey_Orders_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // 4. Download All Screenshots Batch
  const handleDownloadAllScreenshots = () => {
    const ordersWithScreenshots = filteredJerseyOrders.filter(o => o.screenshotUrl);
    if (ordersWithScreenshots.length === 0) {
      alert('No payment screenshots found in current filtered orders.');
      return;
    }

    ordersWithScreenshots.forEach((order, i) => {
      setTimeout(() => {
        const link = document.createElement('a');
        link.href = order.screenshotUrl;
        const safeName = `${order.orderId}_${order.name.replace(/[^a-zA-Z0-9]/g, '_')}_${order.transactionId}.jpg`;
        link.download = safeName;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }, i * 350);
    });
  };

  // Helper to escape HTML characters
  const escapeHtml = (str) => {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

  // 5. Generate Standalone HTML-to-PDF Document for Jersey Orders & Payment Dossier
  const generateJerseyDossierHtml = (orders) => {
    const currentDate = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

    const pagesHtml = orders.map((order, idx) => {
      const statusText = order.paymentStatus || 'Pending';
      const statusClass = statusText === 'Verified' ? 'status-verified' : statusText === 'Rejected' ? 'status-rejected' : 'status-pending';

      return `
        <div class="dossier-page">
          <div>
            <!-- Page Header -->
            <div class="page-header">
              <div>
                <h1 class="inst-title">GOVERNMENT ENGINEERING COLLEGE, VAISHALI</h1>
                <h2 class="fest-title">TARANG 4.0 — ANNUAL SPORTS FESTIVAL</h2>
                <p class="doc-type">OFFICIAL JERSEY ORDER &amp; PAYMENT VERIFICATION DOSSIER</p>
              </div>
              <div class="meta-box">
                <div class="order-idx">PAGE ${idx + 1} OF ${orders.length}</div>
                <div class="order-id-badge">ORDER REF: ${escapeHtml(order.orderId || 'N/A')}</div>
                <div class="order-time">${escapeHtml(formatJerseyTime(order.timestamp, order.createdAt, jerseyTimezone))}</div>
              </div>
            </div>

            <!-- Main Data Table: First Name, then all details, last payments screenshot -->
            <table class="dossier-table">
              <!-- SECTION 1: ATHLETE INFORMATION (FIRST: ATHLETE NAME) -->
              <tr>
                <th colspan="4" class="section-th">1. ATHLETE INFORMATION</th>
              </tr>
              <tr>
                <td class="lbl">Athlete Full Name</td>
                <td colspan="3" class="val val-name">${escapeHtml(order.name || 'N/A')}</td>
              </tr>
              <tr>
                <td class="lbl">Roll / Reg Number</td>
                <td class="val font-mono">${escapeHtml(order.rollNo || 'N/A')}</td>
                <td class="lbl">Department / Branch</td>
                <td class="val">${escapeHtml(order.department || 'N/A')}</td>
              </tr>
              <tr>
                <td class="lbl">Academic Year</td>
                <td class="val">${escapeHtml(order.year || 'N/A')}</td>
                <td class="lbl">Category</td>
                <td class="val">${escapeHtml(order.category || 'N/A')}</td>
              </tr>
              <tr>
                <td class="lbl">Contact Phone</td>
                <td class="val font-mono">${escapeHtml(order.phone || 'N/A')}</td>
                <td class="lbl">Email Address</td>
                <td class="val font-mono">${escapeHtml(order.email || 'N/A')}</td>
              </tr>

              <!-- SECTION 2: JERSEY SPECIFICATIONS -->
              <tr>
                <th colspan="4" class="section-th">2. JERSEY SPECIFICATIONS</th>
              </tr>
              <tr>
                <td class="lbl">Custom Print Name</td>
                <td class="val val-jersey-name">"${escapeHtml(order.jerseyName || 'N/A')}"</td>
                <td class="lbl">Jersey Number</td>
                <td class="val val-jersey-num">#${escapeHtml(String(order.jerseyNumber ?? 'N/A'))}</td>
              </tr>
              <tr>
                <td class="lbl">Jersey Size</td>
                <td class="val font-bold">${escapeHtml(order.jerseySize || 'N/A')}</td>
                <td class="lbl">Order Reference ID</td>
                <td class="val font-mono font-bold">${escapeHtml(order.orderId || 'N/A')}</td>
              </tr>

              <!-- SECTION 3: PAYMENT & VERIFICATION DETAILS -->
              <tr>
                <th colspan="4" class="section-th">3. PAYMENT &amp; VERIFICATION DETAILS</th>
              </tr>
              <tr>
                <td class="lbl">Payable Amount</td>
                <td class="val font-bold">₹${escapeHtml(String(order.amount || 399))}</td>
                <td class="lbl">Payment Application</td>
                <td class="val">${escapeHtml(order.paymentApp || 'PhonePe / UPI')}</td>
              </tr>
              <tr>
                <td class="lbl">UPI Transaction ID / UTR</td>
                <td colspan="3" class="val val-utr">${escapeHtml(order.transactionId || 'N/A')}</td>
              </tr>
              <tr>
                <td class="lbl">Verification Status</td>
                <td class="val">
                  <span class="status-badge ${statusClass}">${statusText}</span>
                </td>
                <td class="lbl">Verification Remarks</td>
                <td class="val text-xs">${escapeHtml(order.verificationNote || (order.paymentStatus === 'Verified' ? 'Payment Verified by Desk' : 'Pending Verification'))}</td>
              </tr>

              <!-- SECTION 4: UPI PAYMENT RECEIPT SCREENSHOT (LAST IN TABLE) -->
              <tr>
                <th colspan="4" class="section-th">4. UPI PAYMENT RECEIPT SCREENSHOT</th>
              </tr>
              <tr>
                <td colspan="4" class="screenshot-cell">
                  ${order.screenshotUrl ? `
                    <div class="screenshot-box">
                      <img src="${escapeHtml(order.screenshotUrl)}" alt="Payment Receipt for Order ${escapeHtml(order.orderId)}" class="screenshot-img" />
                    </div>
                  ` : `
                    <div class="no-img-box">
                      ⚠️ No payment receipt screenshot uploaded for this order.
                    </div>
                  `}
                </td>
              </tr>
            </table>
          </div>

          <!-- Page Footer Signatures -->
          <div class="page-footer">
            <div>
              TARANG 4.0 Sports Festival • GEC Vaishali Official Dossier • Document Page ${idx + 1} of ${orders.length}
            </div>
            <div style="display: flex; gap: 24px;">
              <div class="signature-slot">Sports Secretary Desk</div>
              <div class="signature-slot">Payment Verification Desk</div>
            </div>
          </div>
        </div>
      `;
    }).join('\n');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>TARANG 4.0 - Official Jersey Orders &amp; Payment Dossier (${orders.length} Orders)</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 8mm 10mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #f1f5f9;
      color: #0f172a;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-size: 11px;
      line-height: 1.35;
    }
    .no-print {
      display: flex;
    }
    .controls-header {
      position: sticky;
      top: 0;
      z-index: 1000;
      background: #0f172a;
      color: #ffffff;
      padding: 12px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 4px 14px rgba(0,0,0,0.3);
    }
    .controls-btn {
      background: #f59e0b;
      color: #000000;
      border: none;
      font-weight: 800;
      font-size: 12px;
      padding: 8px 18px;
      border-radius: 6px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      box-shadow: 0 2px 6px rgba(245, 158, 11, 0.4);
      transition: all 0.2s ease;
    }
    .controls-btn:hover {
      background: #d97706;
    }
    .dossier-container {
      max-width: 210mm;
      margin: 20px auto;
    }
    .dossier-page {
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
      width: 100%;
      height: 280mm;
      max-height: 280mm;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      margin-bottom: 24px;
      padding: 8mm 10mm;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      box-shadow: 0 10px 25px rgba(0,0,0,0.1);
    }
    .dossier-page:last-child {
      page-break-after: auto;
      break-after: auto;
      margin-bottom: 0;
    }
    @media print {
      html, body {
        background: #ffffff !important;
        padding: 0 !important;
        margin: 0 !important;
      }
      .no-print {
        display: none !important;
      }
      .dossier-container {
        margin: 0 !important;
        max-width: 100% !important;
      }
      .dossier-page {
        margin: 0 !important;
        padding: 0 !important;
        border: none !important;
        box-shadow: none !important;
        width: 100% !important;
        height: 280mm !important;
        max-height: 280mm !important;
      }
    }

    /* Page Header */
    .page-header {
      border-bottom: 2px solid #000000;
      padding-bottom: 4px;
      margin-bottom: 6px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .inst-title {
      font-size: 13px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #000000;
      margin: 0;
    }
    .fest-title {
      font-size: 11px;
      font-weight: 800;
      color: #ea580c;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin: 1px 0 0 0;
    }
    .doc-type {
      font-size: 9.5px;
      font-weight: 700;
      color: #4b5563;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      margin: 1px 0 0 0;
    }
    .meta-box {
      text-align: right;
    }
    .order-idx {
      font-size: 11px;
      font-weight: 800;
      color: #000000;
      font-family: monospace;
    }
    .order-id-badge {
      font-size: 10px;
      font-weight: 700;
      color: #2563eb;
      font-family: monospace;
    }
    .order-time {
      font-size: 8.5px;
      color: #64748b;
    }

    /* Main Data Table */
    .dossier-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      font-size: 10px;
      margin-bottom: 4px;
    }
    .dossier-table th, .dossier-table td {
      border: 1px solid #1e293b;
      padding: 3.5px 6px;
      vertical-align: middle;
      word-wrap: break-word;
    }
    .section-th {
      background-color: #0f172a;
      color: #ffffff;
      font-size: 9.5px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      padding: 3.5px 6px;
      text-align: left;
    }
    .lbl {
      width: 23%;
      font-weight: 700;
      background-color: #f1f5f9;
      color: #334155;
      text-transform: uppercase;
      font-size: 8.5px;
      letter-spacing: 0.3px;
    }
    .val {
      width: 27%;
      color: #0f172a;
    }
    .val-name {
      font-size: 13px;
      font-weight: 800;
      color: #000000;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .val-jersey-name {
      font-size: 11.5px;
      font-weight: 800;
      color: #c2410c;
    }
    .val-jersey-num {
      font-size: 11.5px;
      font-weight: 800;
      font-family: monospace;
      color: #1d4ed8;
    }
    .val-utr {
      font-family: monospace;
      font-weight: 700;
      font-size: 10.5px;
      color: #047857;
      letter-spacing: 0.5px;
    }
    .status-badge {
      display: inline-block;
      padding: 1px 5px;
      border-radius: 3px;
      font-size: 8.5px;
      font-weight: 700;
      text-transform: uppercase;
    }
    .status-verified {
      background: #dcfce7;
      color: #15803d;
      border: 1px solid #86efac;
    }
    .status-rejected {
      background: #fee2e2;
      color: #b91c1c;
      border: 1px solid #fca5a5;
    }
    .status-pending {
      background: #fef3c7;
      color: #b45309;
      border: 1px solid #fcd34d;
    }

    /* Screenshot Table Row */
    .screenshot-cell {
      background: #f8fafc;
      text-align: center;
      vertical-align: middle;
      padding: 6px !important;
      height: 440px;
    }
    .screenshot-box {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      max-height: 440px;
    }
    .screenshot-img {
      max-height: 420px;
      max-width: 100%;
      width: auto;
      height: auto;
      object-fit: contain;
      border: 1px solid #94a3b8;
      border-radius: 4px;
      background: #ffffff;
      box-shadow: 0 1px 4px rgba(0,0,0,0.12);
    }
    .no-img-box {
      padding: 30px;
      color: #64748b;
      font-style: italic;
      font-size: 11px;
    }

    /* Footer Sign-off */
    .page-footer {
      border-top: 1px solid #94a3b8;
      padding-top: 4px;
      margin-top: 4px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      font-size: 8.5px;
      color: #475569;
    }
    .signature-slot {
      text-align: center;
      width: 150px;
      border-top: 1px dashed #64748b;
      padding-top: 2px;
      font-weight: 700;
      text-transform: uppercase;
      color: #0f172a;
      font-size: 8px;
    }
  </style>
</head>
<body>
  <div class="controls-header no-print">
    <div>
      <strong style="font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">TARANG 4.0 — Jersey Payments Verification Dossier</strong>
      <span style="font-size: 11px; color: #94a3b8; margin-left: 12px;">Total: ${orders.length} orders • Format: HTML Tables (1 Person Per A4 Page)</span>
    </div>
    <div style="display: flex; gap: 10px;">
      <button class="controls-btn" onclick="window.print()">
        🖨️ PRINT / SAVE AS PDF (A4)
      </button>
      <button class="controls-btn" style="background: #334155; color: #ffffff;" onclick="window.close()">
        ✕ CLOSE WINDOW
      </button>
    </div>
  </div>

  <div class="dossier-container">
    ${pagesHtml}
  </div>
</body>
</html>`;
  };

  // 6. Handle Standalone Print / Save as PDF
  const handlePrintJerseyDossierHtml = () => {
    if (filteredJerseyOrders.length === 0) {
      alert('No jersey orders available to print.');
      return;
    }
    const htmlContent = generateJerseyDossierHtml(filteredJerseyOrders);
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      // If popup blocker blocked the window, fall back to native print
      window.print();
      return;
    }
    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      try {
        printWindow.print();
      } catch (e) {
        console.error('Print trigger failed:', e);
      }
    }, 700);
  };

  // 7. Open Standalone HTML in New Tab
  const handleOpenJerseyDossierHtmlWindow = () => {
    if (filteredJerseyOrders.length === 0) {
      alert('No jersey orders available to view.');
      return;
    }
    const htmlContent = generateJerseyDossierHtml(filteredJerseyOrders);
    const win = window.open('', '_blank');
    if (!win) {
      alert('Please allow popups in your browser to view the HTML dossier.');
      return;
    }
    win.document.open();
    win.document.write(htmlContent);
    win.document.close();
    win.focus();
  };

  // 8. Download Standalone HTML File
  const handleDownloadJerseyDossierHtml = () => {
    if (filteredJerseyOrders.length === 0) {
      alert('No jersey orders available to download.');
      return;
    }
    const htmlContent = generateJerseyDossierHtml(filteredJerseyOrders);
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `TARANG_4.0_Jersey_Payments_Dossier_${new Date().toISOString().split('T')[0]}.html`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Statistics
  const totalRegistrations = registrations.length;
  const totalAthletes = registrations.reduce((acc, r) => {
    if (r.isTeamGame && Array.isArray(r.compiledRoster) && r.compiledRoster.length > 0) {
      return acc + r.compiledRoster.length;
    }
    return acc + 1;
  }, 0);
  const teamRegistrations = registrations.filter(r => r.isTeamGame).length;
  const individualRegistrations = registrations.filter(r => !r.isTeamGame).length;

  const totalJerseyOrders = jerseyOrders.length;
  const verifiedJerseyOrders = jerseyOrders.filter(o => o.paymentStatus === 'Verified').length;
  const pendingJerseyOrders = jerseyOrders.filter(o => o.paymentStatus === 'Pending' || !o.paymentStatus).length;
  const totalJerseyRevenue = jerseyOrders.reduce((sum, o) => sum + (Number(o.amount) || 399), 0);

  // ─────────────────────────────────────────────────────────────
  // 1. LOGIN SCREEN (Unauthenticated)
  // ─────────────────────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-[#050508] via-black to-[#0a0c14] text-white print:hidden">
        <div className="w-full max-w-md rounded-3xl bg-black/80 border border-amber-500/30 p-8 sm:p-10 backdrop-blur-2xl shadow-[0_0_60px_rgba(255,140,0,0.15)] relative overflow-hidden">
          <div className="h-1.5 w-full absolute top-0 inset-x-0 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-400" />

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

          {loginError && (
            <div className="mb-6 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-3 text-red-300 text-xs font-outfit">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{loginError}</span>
            </div>
          )}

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

          {/* Action CTAs */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {activeTab === 'registrations' ? (
              <>
                <button
                  onClick={handleExportPlayersExcel}
                  className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-space font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-emerald-500/20"
                  title="Export Players Roster with Men/Women/Faculty Filters (.csv)"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>EXPORT PLAYERS ROSTER</span>
                </button>

                <button
                  onClick={handleExportExcel}
                  className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-space font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer"
                  title="Export Master Registration Passes (.csv)"
                >
                  <Download className="w-4 h-4" />
                  <span>PASSES MASTER</span>
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={handleExportJerseyExcel}
                  className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-space font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-emerald-500/20"
                  title="Export All Jersey Orders to Excel (.csv)"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>EXPORT JERSEY EXCEL</span>
                </button>

                <button
                  onClick={() => setIsJerseyDossierPreview(true)}
                  className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 hover:from-orange-400 hover:to-amber-300 text-black font-space font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-amber-500/20"
                  title="Export Data with Screenshot Images in Printable Dossier"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>DOSSIER + SCREENSHOTS</span>
                </button>

                <button
                  onClick={handleDownloadAllScreenshots}
                  className="px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-space font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Batch Download Screenshot Files"
                >
                  <Download className="w-4 h-4" />
                  <span>DOWNLOAD IMAGES</span>
                </button>
              </>
            )}

            <button
              onClick={refreshAllData}
              className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-amber-500/40 text-neutral-200 transition-all cursor-pointer"
              title="Refresh All Database Records"
            >
              <RefreshCw className={`w-4 h-4 ${(loading || jerseyLoading) ? 'animate-spin text-amber-400' : ''}`} />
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

      {/* ── MAIN DASHBOARD CONTAINER ── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6 print:hidden">

        {/* ── LIVE FEATURE TOGGLES & PLATFORM CONTROLS ── */}
        <section className="relative rounded-2xl sm:rounded-3xl bg-[#0b0d14] border border-amber-500/25 p-4 sm:p-6 shadow-[0_0_35px_rgba(255,140,0,0.08)] overflow-hidden">
          {/* Subtle ambient accent line */}
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-400" />

          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-400 shrink-0 shadow-inner">
                <Sliders className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-space font-black text-sm sm:text-base uppercase tracking-tight text-white">
                    LIVE SYSTEM CONTROLS &amp; FEATURE TOGGLES
                  </h2>
                  <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-space font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Instant Sync
                  </span>
                </div>
                <p className="font-outfit text-xs text-neutral-400">
                  Turn platform features on or off in real-time across public pages and backend endpoints.
                </p>
              </div>
            </div>

            {settings.updatedAt && (
              <div className="text-[11px] font-space text-neutral-400 self-start sm:self-center">
                Last updated:{' '}
                <span className="text-amber-300 font-mono">
                  {new Date(settings.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              </div>
            )}
          </div>

          {/* 3 Interactive Toggle Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-5">

            {/* Toggle 1: Maintenance Mode */}
            <div className={`relative flex flex-col justify-between p-4 sm:p-5 rounded-2xl border transition-all duration-300 ${
              settings.maintenanceMode
                ? 'bg-red-950/20 border-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.15)]'
                : 'bg-black/50 border-white/10 hover:border-white/20'
            }`}>
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    settings.maintenanceMode
                      ? 'bg-red-500/20 border border-red-500/40 text-red-400'
                      : 'bg-amber-500/15 border border-amber-500/30 text-amber-400'
                  }`}>
                    <Wrench className="w-4 h-4" />
                  </div>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-space font-bold uppercase tracking-wider border ${
                    settings.maintenanceMode
                      ? 'bg-red-500/20 text-red-300 border-red-500/40 animate-pulse'
                      : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${settings.maintenanceMode ? 'bg-red-400' : 'bg-emerald-400'}`} />
                    {settings.maintenanceMode ? 'Site Offline' : 'Site Live'}
                  </span>
                </div>

                <div>
                  <h3 className="font-space font-bold text-sm text-white uppercase tracking-wide">
                    Maintenance Mode
                  </h3>
                  <p className="font-outfit text-xs text-neutral-400 mt-1 leading-relaxed">
                    Take public portal offline with a maintenance screen. Admin panel remains accessible.
                  </p>
                </div>
              </div>

              {/* Toggle Button */}
              <div className="pt-4 mt-3 border-t border-white/5 flex items-center justify-between">
                <span className="font-space text-[11px] uppercase tracking-wider text-neutral-400">
                  Status: <strong className={settings.maintenanceMode ? 'text-red-400' : 'text-emerald-400'}>
                    {settings.maintenanceMode ? 'Active (ON)' : 'Disabled (OFF)'}
                  </strong>
                </span>

                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.maintenanceMode}
                  disabled={togglingKey === 'maintenanceMode'}
                  onClick={() => handleToggle('maintenanceMode', 'Maintenance Mode')}
                  className={`relative inline-flex items-center h-7 w-14 shrink-0 cursor-pointer rounded-full transition-colors duration-300 ease-in-out focus:outline-none border ${
                    settings.maintenanceMode
                      ? 'bg-red-600 border-red-400 shadow-[0_0_12px_rgba(239,68,68,0.5)]'
                      : 'bg-neutral-800 border-neutral-700 hover:border-neutral-500'
                  }`}
                  title={settings.maintenanceMode ? 'Turn OFF Maintenance Mode' : 'Turn ON Maintenance Mode'}
                >
                  <span
                    className={`pointer-events-none inline-flex items-center justify-center h-5 w-5 transform rounded-full bg-white shadow-md transition duration-300 ease-in-out ${
                      settings.maintenanceMode ? 'translate-x-7 text-red-600' : 'translate-x-1 text-neutral-400'
                    }`}
                  >
                    {togglingKey === 'maintenanceMode' ? (
                      <Loader2 className="w-3 h-3 animate-spin text-black" />
                    ) : (
                      <Power className="w-2.5 h-2.5" />
                    )}
                  </span>
                </button>
              </div>
            </div>

            {/* Toggle 2: Jersey Purchases */}
            <div className={`relative flex flex-col justify-between p-4 sm:p-5 rounded-2xl border transition-all duration-300 ${
              settings.jerseyPurchase
                ? 'bg-emerald-950/15 border-emerald-500/35 shadow-[0_0_20px_rgba(16,185,129,0.1)]'
                : 'bg-red-950/20 border-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.15)]'
            }`}>
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    settings.jerseyPurchase
                      ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400'
                      : 'bg-red-500/20 border border-red-500/40 text-red-400'
                  }`}>
                    <Shirt className="w-4 h-4" />
                  </div>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-space font-bold uppercase tracking-wider border ${
                    settings.jerseyPurchase
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-red-500/20 text-red-300 border-red-500/40'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${settings.jerseyPurchase ? 'bg-emerald-400' : 'bg-red-400'}`} />
                    {settings.jerseyPurchase ? 'Accepting Orders' : 'Orders Paused'}
                  </span>
                </div>

                <div>
                  <h3 className="font-space font-bold text-sm text-white uppercase tracking-wide">
                    Jersey Purchase
                  </h3>
                  <p className="font-outfit text-xs text-neutral-400 mt-1 leading-relaxed">
                    Allow students to order, customize, and submit ₹399 payment proofs for official tournament jerseys.
                  </p>
                </div>
              </div>

              {/* Toggle Button */}
              <div className="pt-4 mt-3 border-t border-white/5 flex items-center justify-between">
                <span className="font-space text-[11px] uppercase tracking-wider text-neutral-400">
                  Status: <strong className={settings.jerseyPurchase ? 'text-emerald-400' : 'text-red-400'}>
                    {settings.jerseyPurchase ? 'Enabled (ON)' : 'Disabled (OFF)'}
                  </strong>
                </span>

                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.jerseyPurchase}
                  disabled={togglingKey === 'jerseyPurchase'}
                  onClick={() => handleToggle('jerseyPurchase', 'Jersey Purchases')}
                  className={`relative inline-flex items-center h-7 w-14 shrink-0 cursor-pointer rounded-full transition-colors duration-300 ease-in-out focus:outline-none border ${
                    settings.jerseyPurchase
                      ? 'bg-emerald-500 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                      : 'bg-neutral-800 border-neutral-700 hover:border-neutral-500'
                  }`}
                  title={settings.jerseyPurchase ? 'Pause Jersey Purchases' : 'Open Jersey Purchases'}
                >
                  <span
                    className={`pointer-events-none inline-flex items-center justify-center h-5 w-5 transform rounded-full bg-white shadow-md transition duration-300 ease-in-out ${
                      settings.jerseyPurchase ? 'translate-x-7 text-emerald-600' : 'translate-x-1 text-neutral-400'
                    }`}
                  >
                    {togglingKey === 'jerseyPurchase' ? (
                      <Loader2 className="w-3 h-3 animate-spin text-black" />
                    ) : (
                      <Power className="w-2.5 h-2.5" />
                    )}
                  </span>
                </button>
              </div>
            </div>

            {/* Toggle 3: Event Registration */}
            <div className={`relative flex flex-col justify-between p-4 sm:p-5 rounded-2xl border transition-all duration-300 ${
              settings.eventRegistration
                ? 'bg-emerald-950/15 border-emerald-500/35 shadow-[0_0_20px_rgba(16,185,129,0.1)]'
                : 'bg-red-950/20 border-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.15)]'
            }`}>
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    settings.eventRegistration
                      ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400'
                      : 'bg-red-500/20 border border-red-500/40 text-red-400'
                  }`}>
                    <Trophy className="w-4 h-4" />
                  </div>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-space font-bold uppercase tracking-wider border ${
                    settings.eventRegistration
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-red-500/20 text-red-300 border-red-500/40'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${settings.eventRegistration ? 'bg-emerald-400' : 'bg-red-400'}`} />
                    {settings.eventRegistration ? 'Open / Accepting' : 'Closed / Paused'}
                  </span>
                </div>

                <div>
                  <h3 className="font-space font-bold text-sm text-white uppercase tracking-wide">
                    Event Registration
                  </h3>
                  <p className="font-outfit text-xs text-neutral-400 mt-1 leading-relaxed">
                    Allow athlete entries and team rosters to be submitted across all 12 festival tournament sports.
                  </p>
                </div>
              </div>

              {/* Toggle Button */}
              <div className="pt-4 mt-3 border-t border-white/5 flex items-center justify-between">
                <span className="font-space text-[11px] uppercase tracking-wider text-neutral-400">
                  Status: <strong className={settings.eventRegistration ? 'text-emerald-400' : 'text-red-400'}>
                    {settings.eventRegistration ? 'Enabled (ON)' : 'Disabled (OFF)'}
                  </strong>
                </span>

                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.eventRegistration}
                  disabled={togglingKey === 'eventRegistration'}
                  onClick={() => handleToggle('eventRegistration', 'Event Registration')}
                  className={`relative inline-flex items-center h-7 w-14 shrink-0 cursor-pointer rounded-full transition-colors duration-300 ease-in-out focus:outline-none border ${
                    settings.eventRegistration
                      ? 'bg-emerald-500 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                      : 'bg-neutral-800 border-neutral-700 hover:border-neutral-500'
                  }`}
                  title={settings.eventRegistration ? 'Close Event Registrations' : 'Open Event Registrations'}
                >
                  <span
                    className={`pointer-events-none inline-flex items-center justify-center h-5 w-5 transform rounded-full bg-white shadow-md transition duration-300 ease-in-out ${
                      settings.eventRegistration ? 'translate-x-7 text-emerald-600' : 'translate-x-1 text-neutral-400'
                    }`}
                  >
                    {togglingKey === 'eventRegistration' ? (
                      <Loader2 className="w-3 h-3 animate-spin text-black" />
                    ) : (
                      <Power className="w-2.5 h-2.5" />
                    )}
                  </span>
                </button>
              </div>
            </div>

          </div>
        </section>

        {/* Floating Toast Notification for Toggles */}
        {toggleToast && (
          <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-3 duration-200 pointer-events-auto">
            <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-2xl backdrop-blur-xl ${
              toggleToast.type === 'success'
                ? 'bg-[#0a1a12]/95 border-emerald-500/50 text-white'
                : 'bg-[#1a0e0a]/95 border-amber-500/50 text-white'
            }`}>
              <CheckCircle2 className={`w-5 h-5 shrink-0 ${toggleToast.type === 'success' ? 'text-emerald-400' : 'text-amber-400'}`} />
              <div>
                <p className="font-space font-bold text-xs uppercase tracking-wider">{toggleToast.message}</p>
                {toggleToast.subtext && <p className="font-outfit text-[11px] text-neutral-300 mt-0.5">{toggleToast.subtext}</p>}
              </div>
            </div>
          </div>
        )}

        {/* ── TAB SELECTOR ── */}
        <div className="flex items-center gap-2 border-b border-white/10 pb-3 flex-wrap">
          <button
            onClick={() => setActiveTab('registrations')}
            className={`px-5 py-3 rounded-2xl font-space font-black text-xs uppercase tracking-wider flex items-center gap-2.5 transition-all cursor-pointer ${
              activeTab === 'registrations'
                ? 'bg-amber-400 text-black shadow-lg shadow-amber-500/25 scale-[1.02]'
                : 'bg-white/5 text-neutral-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>TOURNAMENT REGISTRATIONS</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
              activeTab === 'registrations' ? 'bg-black/25 text-black' : 'bg-white/10 text-neutral-300'
            }`}>
              {totalRegistrations}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('jerseys')}
            className={`px-5 py-3 rounded-2xl font-space font-black text-xs uppercase tracking-wider flex items-center gap-2.5 transition-all cursor-pointer ${
              activeTab === 'jerseys'
                ? 'bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 text-black shadow-lg shadow-orange-500/25 scale-[1.02]'
                : 'bg-white/5 text-neutral-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Shirt className="w-4 h-4" />
            <span>OFFICIAL JERSEY ORDERS &amp; PAYMENTS</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
              activeTab === 'jerseys' ? 'bg-black/25 text-black' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
            }`}>
              {totalJerseyOrders}
            </span>
          </button>
        </div>

        {/* ══════════════════════════════════════════════════════════════
            TAB 1: TOURNAMENT REGISTRATIONS
        ══════════════════════════════════════════════════════════════ */}
        {activeTab === 'registrations' && (
          <div className="space-y-6">
            
            {/* KPI STATS CARDS */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
              <div className="p-4 rounded-2xl bg-black/60 border border-white/10 space-y-1">
                <span className="text-[11px] font-space text-neutral-400 uppercase tracking-wider block">
                  Total Passes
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
                <span className="text-[10px] text-neutral-500 block font-outfit">Including full squad rosters</span>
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
                  Individual Entries
                </span>
                <div className="flex items-baseline justify-between">
                  <span className="font-space font-black text-2xl sm:text-3xl text-white">
                    {individualRegistrations}
                  </span>
                  <Flame className="w-4 h-4 text-yellow-400" />
                </div>
                <span className="text-[10px] text-neutral-500 block font-outfit">Athletics, Chess, Faculty</span>
              </div>
            </div>

            {/* FILTER & SEARCH TOOLBAR */}
            <div className="p-4 sm:p-5 rounded-2xl bg-black/50 border border-white/10 space-y-3 sm:space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
                <div className="relative sm:col-span-2 md:col-span-1 lg:col-span-1">
                  <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search athlete, roll no, team..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white placeholder-neutral-500 text-xs font-space focus:border-amber-400 focus:outline-none"
                  />
                </div>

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

                <div>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white text-xs font-space focus:border-amber-400 focus:outline-none cursor-pointer"
                  >
                    {categories.map(c => (
                      <option key={c} value={c} className="bg-neutral-900 text-white">
                        {c === 'ALL' ? 'All Categories (Men / Women / Faculty)' : `Category: ${c}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <select
                    value={selectedDepartment}
                    onChange={(e) => setSelectedDepartment(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white text-xs font-space focus:border-amber-400 focus:outline-none cursor-pointer"
                  >
                    {departments.map(d => (
                      <option key={d} value={d} className="bg-neutral-900 text-white">
                        {d === 'ALL' ? 'All Departments (Filter)' : d}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Date-wise Filter */}
                <div className="relative">
                  <div className="flex items-center w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 focus-within:border-amber-400 transition-colors">
                    <Calendar className="w-3.5 h-3.5 text-neutral-400 mr-2 shrink-0" />
                    <input
                      type="date"
                      value={regDateFilter}
                      onChange={(e) => setRegDateFilter(e.target.value)}
                      className="w-full bg-transparent text-white text-xs font-space focus:outline-none cursor-pointer [color-scheme:dark]"
                      title="Filter registrations by registration date"
                    />
                    {regDateFilter && (
                      <button
                        type="button"
                        onClick={() => setRegDateFilter('')}
                        className="text-neutral-400 hover:text-white transition-colors cursor-pointer pl-1 shrink-0"
                        title="Clear date filter"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <select
                    value={`${regSortField}-${regSortOrder}`}
                    onChange={(e) => {
                      const [field, order] = e.target.value.split('-');
                      setRegSortField(field);
                      setRegSortOrder(order);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-amber-500/40 text-amber-300 text-xs font-space font-semibold focus:border-amber-400 focus:outline-none cursor-pointer"
                    title="Sort Registrations by Branch, Year, or Name"
                  >
                    <option value="default-asc" className="bg-neutral-900 text-white">Sort: Default (Entry Time)</option>
                    <option value="branch-asc" className="bg-neutral-900 text-white">Sort by Branch (A → Z)</option>
                    <option value="branch-desc" className="bg-neutral-900 text-white">Sort by Branch (Z → A)</option>
                    <option value="year-asc" className="bg-neutral-900 text-white">Sort by Year (1st → 4th Year)</option>
                    <option value="year-desc" className="bg-neutral-900 text-white">Sort by Year (4th → 1st Year)</option>
                    <option value="name-asc" className="bg-neutral-900 text-white">Sort by Name (A → Z)</option>
                    <option value="name-desc" className="bg-neutral-900 text-white">Sort by Name (Z → A)</option>
                  </select>
                </div>
              </div>

              {/* Quick Filter & Quick Sort Badges */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 text-xs font-outfit text-neutral-400 border-t border-white/5 pt-2">
                <div className="flex items-center gap-3 flex-wrap">
                  {/* Category Pills */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-space text-[10px] uppercase text-neutral-500 mr-1">Filter:</span>
                    {[
                      { label: 'All', val: 'ALL' },
                      { label: 'Men (Boys)', val: 'Boys' },
                      { label: 'Women (Girls)', val: 'Girls' },
                      { label: 'Faculty / Staff', val: 'Faculty' },
                    ].map(b => (
                      <button
                        key={b.val}
                        onClick={() => setSelectedCategory(b.val)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-space font-bold uppercase transition-all cursor-pointer ${
                          selectedCategory === b.val
                            ? 'bg-amber-400 text-black shadow-sm'
                            : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                        }`}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>

                  {/* Quick Sort Pills */}
                  <div className="flex items-center gap-1.5 flex-wrap pl-2 border-l border-white/10">
                    <span className="font-space text-[10px] uppercase text-neutral-500 mr-1 flex items-center gap-1">
                      <ArrowUpDown className="w-3 h-3 text-amber-400" /> Sort:
                    </span>
                    <button
                      onClick={() => {
                        if (regSortField === 'branch') {
                          setRegSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
                        } else {
                          setRegSortField('branch');
                          setRegSortOrder('asc');
                        }
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-space font-bold uppercase flex items-center gap-1 transition-all cursor-pointer ${
                        regSortField === 'branch'
                          ? 'bg-amber-400 text-black shadow-sm'
                          : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                      }`}
                      title="Sort by Branch (Click to toggle A-Z / Z-A)"
                    >
                      <span>By Branch</span>
                      {regSortField === 'branch' && (regSortOrder === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />)}
                    </button>
                    <button
                      onClick={() => {
                        if (regSortField === 'year') {
                          setRegSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
                        } else {
                          setRegSortField('year');
                          setRegSortOrder('asc');
                        }
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-space font-bold uppercase flex items-center gap-1 transition-all cursor-pointer ${
                        regSortField === 'year'
                          ? 'bg-amber-400 text-black shadow-sm'
                          : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                      }`}
                      title="Sort by Academic Year (Click to toggle 1st-4th / 4th-1st)"
                    >
                      <span>By Year</span>
                      {regSortField === 'year' && (regSortOrder === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />)}
                    </button>
                    {regSortField !== 'default' && (
                      <button
                        onClick={() => {
                          setRegSortField('default');
                          setRegSortOrder('asc');
                        }}
                        className="text-neutral-400 hover:text-amber-300 text-[10px] font-mono underline ml-1 cursor-pointer"
                        title="Reset to default registration order"
                      >
                        Reset Sort
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  <span>
                    Showing <strong className="text-white">{filteredRegistrations.length}</strong> passes •{' '}
                    <strong className="text-amber-300">
                      {filteredRegistrations.reduce((acc, r) => acc + (r.isTeamGame && Array.isArray(r.compiledRoster) && r.compiledRoster.length > 0 ? r.compiledRoster.length : 1), 0)}
                    </strong> players
                  </span>

                  {regDateFilter && (
                    <span className="px-2.5 py-0.5 rounded-lg bg-amber-400/20 border border-amber-400/40 text-amber-300 font-mono text-[10.5px] font-bold flex items-center gap-1.5 shadow-sm">
                      <Calendar className="w-3 h-3 text-amber-400" />
                      <span>{formatDateFilterLabel(regDateFilter)}</span>
                      <button
                        type="button"
                        onClick={() => setRegDateFilter('')}
                        className="hover:text-white cursor-pointer ml-0.5 text-xs leading-none"
                        title="Remove date filter"
                      >
                        ✕
                      </button>
                    </span>
                  )}
                </div>

                {(searchQuery || selectedSport !== 'ALL' || selectedCategory !== 'ALL' || selectedDepartment !== 'ALL' || regDateFilter || regSortField !== 'default') && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedSport('ALL');
                      setSelectedCategory('ALL');
                      setSelectedDepartment('ALL');
                      setRegDateFilter('');
                      setRegSortField('default');
                      setRegSortOrder('asc');
                    }}
                    className="text-amber-400 hover:underline font-space text-[11px] uppercase tracking-wider cursor-pointer"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            </div>

            {/* REGISTRATIONS TABLE */}
            <div className="rounded-2xl bg-black/60 border border-white/10 overflow-hidden shadow-2xl">
              {filteredRegistrations.length === 0 ? (
                <div className="text-center py-16 space-y-3">
                  <AlertCircle className="w-10 h-10 text-neutral-600 mx-auto" />
                  <h3 className="font-space font-bold text-neutral-300 text-base uppercase">
                    No matching registrations found
                  </h3>
                  <p className="font-outfit text-xs text-neutral-500 max-w-sm mx-auto">
                    Try adjusting search criteria or category filter.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[760px]">
                    <thead>
                      <tr className="border-b border-white/10 bg-white/[0.02] text-[11px] font-space font-bold uppercase tracking-wider text-neutral-400">
                        <th className="py-4 px-4 sm:px-6">Registration ID</th>
                        <th className="py-4 px-4">Discipline &amp; Category</th>
                        <th className="py-4 px-4">
                          <button
                            onClick={() => {
                              if (regSortField === 'name') {
                                setRegSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
                              } else {
                                setRegSortField('name');
                                setRegSortOrder('asc');
                              }
                            }}
                            className="flex items-center gap-1.5 hover:text-amber-400 transition-colors cursor-pointer"
                            title="Sort by Athlete Name"
                          >
                            <span>Participant / Team Leader</span>
                            {regSortField === 'name' ? (
                              regSortOrder === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-amber-400" /> : <ArrowDown className="w-3.5 h-3.5 text-amber-400" />
                            ) : (
                              <ArrowUpDown className="w-3 h-3 text-neutral-500 opacity-60" />
                            )}
                          </button>
                        </th>
                        <th className="py-4 px-4">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span>Department &amp; Year</span>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => {
                                  if (regSortField === 'branch') {
                                    setRegSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
                                  } else {
                                    setRegSortField('branch');
                                    setRegSortOrder('asc');
                                  }
                                }}
                                className={`px-1.5 py-0.5 rounded text-[9px] font-space uppercase transition-all cursor-pointer flex items-center gap-0.5 ${
                                  regSortField === 'branch'
                                    ? 'bg-amber-400 text-black font-black shadow-sm'
                                    : 'bg-white/10 text-neutral-300 hover:bg-white/20'
                                }`}
                                title="Sort by Branch / Department"
                              >
                                <span>Branch</span>
                                {regSortField === 'branch' && (regSortOrder === 'asc' ? <ArrowUp className="w-2.5 h-2.5" /> : <ArrowDown className="w-2.5 h-2.5" />)}
                              </button>
                              <button
                                onClick={() => {
                                  if (regSortField === 'year') {
                                    setRegSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
                                  } else {
                                    setRegSortField('year');
                                    setRegSortOrder('asc');
                                  }
                                }}
                                className={`px-1.5 py-0.5 rounded text-[9px] font-space uppercase transition-all cursor-pointer flex items-center gap-0.5 ${
                                  regSortField === 'year'
                                    ? 'bg-amber-400 text-black font-black shadow-sm'
                                    : 'bg-white/10 text-neutral-300 hover:bg-white/20'
                                }`}
                                title="Sort by Academic Year"
                              >
                                <span>Year</span>
                                {regSortField === 'year' && (regSortOrder === 'asc' ? <ArrowUp className="w-2.5 h-2.5" /> : <ArrowDown className="w-2.5 h-2.5" />)}
                              </button>
                            </div>
                          </div>
                        </th>
                        <th className="py-4 px-4">Team / Squad Details</th>
                        <th className="py-4 px-4">Contact</th>
                        <th className="py-4 px-4 sm:px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-xs font-outfit">
                      {filteredRegistrations.map((reg) => (
                        <tr key={reg.regId} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-4 px-4 sm:px-6 whitespace-nowrap">
                            <span className="font-mono font-bold text-amber-400 text-xs block">
                              {reg.regId}
                            </span>
                            <span className="text-[10px] text-neutral-500 font-outfit block mt-0.5">
                              {reg.timestamp}
                            </span>
                          </td>

                          <td className="py-4 px-4">
                            <span className="font-space font-bold text-white text-sm block">
                              {reg.sportTitle}
                            </span>
                            <div className="flex items-center gap-1.5 mt-1">
                              <span className="px-2 py-0.5 rounded text-[10px] font-space font-semibold border border-amber-500/30 bg-amber-950/40 text-amber-300">
                                {reg.category}
                              </span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-space border border-white/10 bg-white/5 text-neutral-400">
                                {reg.isTeamGame ? 'Team' : 'Individual'}
                              </span>
                            </div>
                            {Boolean(reg.selectedSubEvents && reg.selectedSubEvents.length > 0) && (
                              <div className="flex flex-wrap gap-1 mt-1.5 max-w-[260px]">
                                {reg.selectedSubEvents.map((sub, sIdx) => (
                                  <span
                                    key={sIdx}
                                    className="px-2 py-0.5 rounded-md bg-amber-400/15 border border-amber-400/30 text-amber-300 text-[10px] font-space font-bold truncate max-w-[240px]"
                                    title={sub}
                                  >
                                    {sub}
                                  </span>
                                ))}
                              </div>
                            )}
                          </td>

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

                          <td className="py-4 px-4 whitespace-nowrap">
                            <span className="text-neutral-200 block">
                              {reg.department}
                            </span>
                            <span className="text-neutral-500 text-[11px] block mt-0.5">
                              {reg.year}
                            </span>
                          </td>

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
                              <div className="space-y-1">
                                <span className="text-neutral-400 text-xs italic block">
                                  Individual Athlete
                                </span>
                                {Boolean(reg.selectedSubEvents && reg.selectedSubEvents.length > 0) && (
                                  <div className="flex flex-wrap items-center gap-1 pt-0.5">
                                    <span className="text-[10px] font-space font-bold uppercase text-amber-400/80">
                                      {reg.sportTitle?.toLowerCase().includes('weight') || reg.sportTitle?.toLowerCase().includes('push') ? 'Weight:' : 'Sub:'}
                                    </span>
                                    <span className="text-amber-200 text-[11px] font-space font-semibold">
                                      {reg.selectedSubEvents.join(', ')}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}
                          </td>

                          <td className="py-4 px-4 whitespace-nowrap">
                            <span className="text-neutral-300 font-mono text-[11px] block">
                              {reg.phone || 'N/A'}
                            </span>
                            <span className="text-neutral-500 text-[11px] block mt-0.5">
                              {reg.email || 'N/A'}
                            </span>
                          </td>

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
                                title="Delete"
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

          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            TAB 2: OFFICIAL JERSEY ORDERS & PAYMENTS
        ══════════════════════════════════════════════════════════════ */}
        {activeTab === 'jerseys' && (
          <div className="space-y-6">

            {/* JERSEY KPI STATS CARDS */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
              <div className="p-4 rounded-2xl bg-black/60 border border-white/10 space-y-1">
                <span className="text-[11px] font-space text-neutral-400 uppercase tracking-wider block">
                  Total Jersey Orders
                </span>
                <div className="flex items-baseline justify-between">
                  <span className="font-space font-black text-2xl sm:text-3xl text-white">
                    {totalJerseyOrders}
                  </span>
                  <Shirt className="w-4 h-4 text-amber-400" />
                </div>
                <span className="text-[10px] text-neutral-500 block font-outfit">Orders placed online</span>
              </div>

              <div className="p-4 rounded-2xl bg-black/60 border border-emerald-500/30 bg-emerald-500/[0.02] space-y-1">
                <span className="text-[11px] font-space text-emerald-400 uppercase tracking-wider block">
                  Total Collected
                </span>
                <div className="flex items-baseline justify-between">
                  <span className="font-space font-black text-2xl sm:text-3xl text-emerald-300">
                    ₹{totalJerseyRevenue}
                  </span>
                  <CreditCard className="w-4 h-4 text-emerald-400" />
                </div>
                <span className="text-[10px] text-neutral-500 block font-outfit">₹399 per official kit</span>
              </div>

              <div className="p-4 rounded-2xl bg-black/60 border border-emerald-500/30 space-y-1">
                <span className="text-[11px] font-space text-emerald-400 uppercase tracking-wider block">
                  Verified Payments
                </span>
                <div className="flex items-baseline justify-between">
                  <span className="font-space font-black text-2xl sm:text-3xl text-emerald-400">
                    {verifiedJerseyOrders}
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
                <span className="text-[10px] text-neutral-500 block font-outfit">UTR &amp; screenshot confirmed</span>
              </div>

              <div className="p-4 rounded-2xl bg-black/60 border border-amber-500/30 space-y-1">
                <span className="text-[11px] font-space text-amber-400 uppercase tracking-wider block">
                  Pending Verification
                </span>
                <div className="flex items-baseline justify-between">
                  <span className="font-space font-black text-2xl sm:text-3xl text-amber-300">
                    {pendingJerseyOrders}
                  </span>
                  <Clock className="w-4 h-4 text-amber-400" />
                </div>
                <span className="text-[10px] text-neutral-500 block font-outfit">Awaiting Sports Desk review</span>
              </div>
            </div>

            {/* JERSEY FILTER TOOLBAR */}
            <div className="p-4 sm:p-5 rounded-2xl bg-black/50 border border-white/10 space-y-3 sm:space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-2.5 sm:gap-3.5">
                <div className="relative sm:col-span-2 md:col-span-1">
                  <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search name, roll no, txn ID..."
                    value={jerseySearchQuery}
                    onChange={(e) => setJerseySearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white placeholder-neutral-500 text-xs font-space focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div>
                  <select
                    value={jerseyStatusFilter}
                    onChange={(e) => setJerseyStatusFilter(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white text-xs font-space focus:border-amber-400 focus:outline-none cursor-pointer"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="Pending">Pending Only</option>
                    <option value="Verified">Verified Only</option>
                    <option value="Rejected">Rejected Only</option>
                  </select>
                </div>

                <div>
                  <select
                    value={jerseyCategoryFilter}
                    onChange={(e) => setJerseyCategoryFilter(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white text-xs font-space focus:border-amber-400 focus:outline-none cursor-pointer"
                  >
                    <option value="ALL">All Categories (Men / Women / Faculty)</option>
                    <option value="Boys">Men (Boys)</option>
                    <option value="Girls">Women (Girls)</option>
                    <option value="Faculty">Faculty / Staff</option>
                  </select>
                </div>

                <div>
                  <select
                    value={jerseyDepartmentFilter}
                    onChange={(e) => setJerseyDepartmentFilter(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white text-xs font-space focus:border-amber-400 focus:outline-none cursor-pointer"
                  >
                    {departments.map(d => (
                      <option key={d} value={d} className="bg-neutral-900 text-white">
                        {d === 'ALL' ? 'All Departments (Filter)' : d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <select
                    value={jerseySizeFilter}
                    onChange={(e) => setJerseySizeFilter(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white text-xs font-space focus:border-amber-400 focus:outline-none cursor-pointer"
                  >
                    {jerseySizes.map(sz => (
                      <option key={sz} value={sz} className="bg-neutral-900 text-white">
                        {sz === 'ALL' ? 'All Sizes' : `Size: ${sz}`}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Date-wise Filter */}
                <div className="relative">
                  <div className="flex items-center w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 focus-within:border-amber-400 transition-colors">
                    <Calendar className="w-3.5 h-3.5 text-neutral-400 mr-2 shrink-0" />
                    <input
                      type="date"
                      value={jerseyDateFilter}
                      onChange={(e) => setJerseyDateFilter(e.target.value)}
                      className="w-full bg-transparent text-white text-xs font-space focus:outline-none cursor-pointer [color-scheme:dark]"
                      title="Filter jersey orders by order date"
                    />
                    {jerseyDateFilter && (
                      <button
                        type="button"
                        onClick={() => setJerseyDateFilter('')}
                        className="text-neutral-400 hover:text-white transition-colors cursor-pointer pl-1 shrink-0"
                        title="Clear date filter"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <select
                    value={`${jerseySortField}-${jerseySortOrder}`}
                    onChange={(e) => {
                      const [field, order] = e.target.value.split('-');
                      setJerseySortField(field);
                      setJerseySortOrder(order);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-amber-500/40 text-amber-300 text-xs font-space font-semibold focus:border-amber-400 focus:outline-none cursor-pointer"
                    title="Sort Jersey Orders by Branch, Year, or Name"
                  >
                    <option value="default-asc" className="bg-neutral-900 text-white">Sort: Default (Order Time)</option>
                    <option value="branch-asc" className="bg-neutral-900 text-white">Sort by Branch (A → Z)</option>
                    <option value="branch-desc" className="bg-neutral-900 text-white">Sort by Branch (Z → A)</option>
                    <option value="year-asc" className="bg-neutral-900 text-white">Sort by Year (1st → 4th Year)</option>
                    <option value="year-desc" className="bg-neutral-900 text-white">Sort by Year (4th → 1st Year)</option>
                    <option value="name-asc" className="bg-neutral-900 text-white">Sort by Name (A → Z)</option>
                    <option value="name-desc" className="bg-neutral-900 text-white">Sort by Name (Z → A)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 text-xs font-outfit text-neutral-400 border-t border-white/5 pt-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <span>
                    Showing <strong className="text-white">{filteredJerseyOrders.length}</strong> of{' '}
                    <strong className="text-white">{totalJerseyOrders}</strong> orders •{' '}
                    <strong className="text-emerald-400">{filteredJerseyOrders.filter(o => o.paymentStatus === 'Verified').length}</strong> verified
                  </span>

                  {jerseyDateFilter && (
                    <span className="px-2.5 py-0.5 rounded-lg bg-amber-400/20 border border-amber-400/40 text-amber-300 font-mono text-[10.5px] font-bold flex items-center gap-1.5 shadow-sm">
                      <Calendar className="w-3 h-3 text-amber-400" />
                      <span>{formatDateFilterLabel(jerseyDateFilter)}</span>
                      <button
                        type="button"
                        onClick={() => setJerseyDateFilter('')}
                        className="hover:text-white cursor-pointer ml-0.5 text-xs leading-none"
                        title="Remove date filter"
                      >
                        ✕
                      </button>
                    </span>
                  )}

                  {/* Quick Sort Pills */}
                  <div className="flex items-center gap-1.5 flex-wrap pl-2 border-l border-white/10">
                    <span className="font-space text-[10px] uppercase text-neutral-500 mr-1 flex items-center gap-1">
                      <ArrowUpDown className="w-3 h-3 text-amber-400" /> Sort:
                    </span>
                    <button
                      onClick={() => {
                        if (jerseySortField === 'branch') {
                          setJerseySortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
                        } else {
                          setJerseySortField('branch');
                          setJerseySortOrder('asc');
                        }
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-space font-bold uppercase flex items-center gap-1 transition-all cursor-pointer ${
                        jerseySortField === 'branch'
                          ? 'bg-amber-400 text-black shadow-sm'
                          : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                      }`}
                      title="Sort by Branch (Click to toggle A-Z / Z-A)"
                    >
                      <span>By Branch</span>
                      {jerseySortField === 'branch' && (jerseySortOrder === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />)}
                    </button>
                    <button
                      onClick={() => {
                        if (jerseySortField === 'year') {
                          setJerseySortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
                        } else {
                          setJerseySortField('year');
                          setJerseySortOrder('asc');
                        }
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-space font-bold uppercase flex items-center gap-1 transition-all cursor-pointer ${
                        jerseySortField === 'year'
                          ? 'bg-amber-400 text-black shadow-sm'
                          : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                      }`}
                      title="Sort by Academic Year (Click to toggle 1st-4th / 4th-1st)"
                    >
                      <span>By Year</span>
                      {jerseySortField === 'year' && (jerseySortOrder === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />)}
                    </button>
                    {jerseySortField !== 'default' && (
                      <button
                        onClick={() => {
                          setJerseySortField('default');
                          setJerseySortOrder('asc');
                        }}
                        className="text-neutral-400 hover:text-amber-300 text-[10px] font-mono underline ml-1 cursor-pointer"
                        title="Reset to default order sequence"
                      >
                        Reset Sort
                      </button>
                    )}
                  </div>

                  {/* Timezone Switcher */}
                  <div className="flex items-center gap-1.5 pl-2 border-l border-white/10">
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 hover:border-amber-400/40 transition-colors">
                      <Globe className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span className="font-space text-[10px] uppercase text-neutral-400 hidden sm:inline">TZ:</span>
                      <select
                        value={jerseyTimezone}
                        onChange={(e) => handleJerseyTimezoneChange(e.target.value)}
                        className="bg-transparent text-amber-300 text-[11px] font-space font-bold focus:outline-none cursor-pointer"
                        title="Display timezone for jersey orders (Default: IST Indian Time)"
                      >
                        {TIMEZONE_OPTIONS.map(tz => (
                          <option key={tz.value} value={tz.value} className="bg-[#0c0d16] text-white">
                            {tz.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {(jerseySearchQuery || jerseyStatusFilter !== 'ALL' || jerseyCategoryFilter !== 'ALL' || jerseyDepartmentFilter !== 'ALL' || jerseySizeFilter !== 'ALL' || jerseyDateFilter || jerseySortField !== 'default') && (
                  <button
                    onClick={() => {
                      setJerseySearchQuery('');
                      setJerseyStatusFilter('ALL');
                      setJerseyCategoryFilter('ALL');
                      setJerseyDepartmentFilter('ALL');
                      setJerseySizeFilter('ALL');
                      setJerseyDateFilter('');
                      setJerseySortField('default');
                      setJerseySortOrder('asc');
                    }}
                    className="text-amber-400 hover:underline font-space text-[11px] uppercase tracking-wider cursor-pointer"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            </div>

            {/* JERSEY ORDERS TABLE */}
            <div className="rounded-2xl bg-black/60 border border-white/10 overflow-hidden shadow-2xl">
              {filteredJerseyOrders.length === 0 ? (
                <div className="text-center py-16 space-y-3">
                  <Shirt className="w-10 h-10 text-neutral-600 mx-auto" />
                  <h3 className="font-space font-bold text-neutral-300 text-base uppercase">
                    No jersey orders found
                  </h3>
                  <p className="font-outfit text-xs text-neutral-500 max-w-sm mx-auto">
                    No orders match your filter criteria. New orders placed via the jersey payment page will appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[920px]">
                    <thead>
                      <tr className="border-b border-white/10 bg-white/[0.02] text-[11px] font-space font-bold uppercase tracking-wider text-neutral-400">
                        <th className="py-4 px-4 sm:px-6">
                          <div className="flex items-center gap-1.5">
                            <span>Order ID &amp; Time</span>
                            <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 font-mono text-[9px] font-bold">
                              {TIMEZONE_OPTIONS.find(t => t.value === jerseyTimezone)?.short || 'IST'}
                            </span>
                          </div>
                        </th>
                        <th className="py-4 px-4">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span>Athlete Details</span>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => {
                                  if (jerseySortField === 'branch') {
                                    setJerseySortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
                                  } else {
                                    setJerseySortField('branch');
                                    setJerseySortOrder('asc');
                                  }
                                }}
                                className={`px-1.5 py-0.5 rounded text-[9px] font-space uppercase transition-all cursor-pointer flex items-center gap-0.5 ${
                                  jerseySortField === 'branch'
                                    ? 'bg-amber-400 text-black font-black shadow-sm'
                                    : 'bg-white/10 text-neutral-300 hover:bg-white/20'
                                }`}
                                title="Sort by Branch / Department"
                              >
                                <span>Branch</span>
                                {jerseySortField === 'branch' && (jerseySortOrder === 'asc' ? <ArrowUp className="w-2.5 h-2.5" /> : <ArrowDown className="w-2.5 h-2.5" />)}
                              </button>
                              <button
                                onClick={() => {
                                  if (jerseySortField === 'year') {
                                    setJerseySortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
                                  } else {
                                    setJerseySortField('year');
                                    setJerseySortOrder('asc');
                                  }
                                }}
                                className={`px-1.5 py-0.5 rounded text-[9px] font-space uppercase transition-all cursor-pointer flex items-center gap-0.5 ${
                                  jerseySortField === 'year'
                                    ? 'bg-amber-400 text-black font-black shadow-sm'
                                    : 'bg-white/10 text-neutral-300 hover:bg-white/20'
                                }`}
                                title="Sort by Academic Year"
                              >
                                <span>Year</span>
                                {jerseySortField === 'year' && (jerseySortOrder === 'asc' ? <ArrowUp className="w-2.5 h-2.5" /> : <ArrowDown className="w-2.5 h-2.5" />)}
                              </button>
                            </div>
                          </div>
                        </th>
                        <th className="py-4 px-4">Jersey Customization</th>
                        <th className="py-4 px-4">Payment &amp; UTR</th>
                        <th className="py-4 px-4 text-center">Screenshot</th>
                        <th className="py-4 px-4">Status</th>
                        <th className="py-4 px-4 sm:px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-xs font-outfit">
                      {filteredJerseyOrders.map((order) => {
                        const isVerified = order.paymentStatus === 'Verified';
                        const isRejected = order.paymentStatus === 'Rejected';

                        return (
                          <tr key={order.orderId} className="hover:bg-white/[0.02] transition-colors">
                            
                            {/* Order ID & Time */}
                            <td className="py-4 px-4 sm:px-6 whitespace-nowrap">
                              <span className="font-mono font-bold text-amber-400 text-xs block">
                                {order.orderId}
                              </span>
                              <span className="text-[10px] text-neutral-400 font-outfit block mt-0.5">
                                {formatJerseyTime(order.timestamp, order.createdAt, jerseyTimezone)}
                              </span>
                            </td>

                            {/* Athlete */}
                            <td className="py-4 px-4 whitespace-nowrap">
                              <span className="font-bold text-white block text-sm">
                                {order.name}
                              </span>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="font-mono text-neutral-400 text-[11px]">
                                  Roll: {order.rollNo}
                                </span>
                                <span className="px-1.5 py-0.2 rounded bg-white/5 text-neutral-300 text-[10px]">
                                  {order.category}
                                </span>
                              </div>
                              <span className="text-neutral-400 text-[10.5px] block mt-0.5">
                                {order.department} • {order.year}
                              </span>
                            </td>

                            {/* Jersey Details */}
                            <td className="py-4 px-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded-lg bg-amber-400/20 border border-amber-400/40 text-amber-300 font-mono font-black text-xs">
                                  Size {order.jerseySize}
                                </span>
                                <span className="font-space font-black text-white text-sm tracking-wider">
                                  "{order.jerseyName}"
                                </span>
                                <span className="font-mono font-bold text-amber-400 text-xs">
                                  #{order.jerseyNumber}
                                </span>
                              </div>
                              <span className="text-[10px] text-neutral-500 block mt-1 font-outfit">
                                Sublimated Back Print
                              </span>
                            </td>

                            {/* Payment Info */}
                            <td className="py-4 px-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <span className="font-space font-bold text-emerald-300 text-sm">
                                  ₹{order.amount || 399}
                                </span>
                                <span className="px-1.5 py-0.2 rounded bg-white/10 text-neutral-300 text-[10px] font-space uppercase">
                                  {order.paymentApp || 'PhonePe'}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 mt-1">
                                <span className="font-mono text-neutral-300 text-[11px]">
                                  UTR: {order.transactionId}
                                </span>
                                <button
                                  onClick={() => copyTxn(order.transactionId)}
                                  className="text-neutral-500 hover:text-amber-300 transition-colors cursor-pointer"
                                  title="Copy Transaction ID"
                                >
                                  <Copy className="w-3 h-3" />
                                </button>
                                {copiedTxnId === order.transactionId && (
                                  <span className="text-[9px] text-emerald-400 font-mono">Copied!</span>
                                )}
                              </div>
                              <span className="text-[10px] text-neutral-500 font-mono block">
                                Ph: {order.phone}
                              </span>
                            </td>

                            {/* Screenshot Thumbnail */}
                            <td className="py-4 px-4 text-center whitespace-nowrap">
                              {order.screenshotUrl ? (
                                <button
                                  type="button"
                                  onClick={() => setZoomScreenshotUrl(order.screenshotUrl)}
                                  className="relative group/thumb inline-block rounded-xl overflow-hidden border border-white/20 hover:border-amber-400 transition-all cursor-pointer shadow-md"
                                  title="Click to view full screenshot"
                                >
                                  <img
                                    src={order.screenshotUrl}
                                    alt="Payment receipt thumbnail"
                                    className="w-14 h-14 object-cover object-top"
                                  />
                                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/thumb:opacity-100 flex items-center justify-center transition-opacity">
                                    <ZoomIn className="w-4 h-4 text-white" />
                                  </div>
                                </button>
                              ) : (
                                <span className="text-[10px] text-neutral-600 italic font-mono">
                                  No screenshot
                                </span>
                              )}
                            </td>

                            {/* Status */}
                            <td className="py-4 px-4 whitespace-nowrap">
                              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-space font-bold uppercase tracking-wider border ${
                                isVerified
                                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                                  : isRejected
                                  ? 'bg-red-500/15 border-red-500/40 text-red-300'
                                  : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                              }`}>
                                {isVerified && <CheckCircle2 className="w-3 h-3" />}
                                {isRejected && <XCircle className="w-3 h-3" />}
                                {!isVerified && !isRejected && <Clock className="w-3 h-3" />}
                                <span>{order.paymentStatus || 'Pending'}</span>
                              </span>
                              {order.verifiedBy && (
                                <span className="text-[9px] text-neutral-500 block mt-0.5">
                                  by {order.verifiedBy}
                                </span>
                              )}
                            </td>

                            {/* Actions */}
                            <td className="py-4 px-4 sm:px-6 whitespace-nowrap text-right">
                              <div className="inline-flex items-center gap-1.5">
                                {!isVerified && (
                                  <button
                                    onClick={() => handleUpdateJerseyStatus(order.orderId, 'Verified')}
                                    className="p-2 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 transition-colors cursor-pointer"
                                    title="Verify & Confirm Payment"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                {!isRejected && (
                                  <button
                                    onClick={() => handleUpdateJerseyStatus(order.orderId, 'Rejected')}
                                    className="p-2 rounded-lg bg-red-500/15 hover:bg-red-500/30 text-red-400 border border-red-500/30 transition-colors cursor-pointer"
                                    title="Reject Payment"
                                  >
                                    <XCircle className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                <button
                                  onClick={() => setSelectedJerseyOrder(order)}
                                  className="p-2 rounded-lg bg-white/5 hover:bg-amber-500/20 text-neutral-300 hover:text-amber-300 transition-colors cursor-pointer"
                                  title="Inspect Full Order Details"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteJerseyOrder(order.orderId, order.name)}
                                  className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-neutral-400 hover:text-red-400 transition-colors cursor-pointer"
                                  title="Delete Order"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>

                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}

      </main>

      {/* ─────────────────────────────────────────────────────────────
          3. REGISTRATION DETAILS MODAL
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
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <span className="px-2.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-space font-bold uppercase tracking-wider">
                  Registration Pass Details
                </span>
                <h3 className="font-space font-black text-2xl text-white uppercase mt-1">
                  {selectedReg.sportTitle}
                </h3>
                {Boolean(selectedReg.selectedSubEvents && selectedReg.selectedSubEvents.length > 0) && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {selectedReg.selectedSubEvents.map((sub, sIdx) => (
                      <span
                        key={sIdx}
                        className="px-2.5 py-0.5 rounded-lg bg-amber-400/20 border border-amber-400/40 text-amber-300 font-space font-bold text-xs"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                )}
                <span className="text-xs text-neutral-400 font-mono block mt-1">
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

            {/* Sub-Events / Weight Category Details Card */}
            {Boolean(selectedReg.selectedSubEvents && selectedReg.selectedSubEvents.length > 0) && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-yellow-500/10 to-amber-500/5 border border-amber-500/35 space-y-2.5 shadow-lg shadow-amber-500/5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-amber-400" />
                    <span className="text-amber-300 text-xs font-space font-bold uppercase tracking-wider">
                      {selectedReg.sportTitle?.toLowerCase().includes('weight') || selectedReg.sportTitle?.toLowerCase().includes('push')
                        ? 'Registered Weight Category'
                        : 'Registered Sub Events / Disciplines'}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-amber-300 bg-black/40 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                    {selectedReg.selectedSubEvents.length} {selectedReg.selectedSubEvents.length === 1 ? 'Event Selected' : 'Events Selected'}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {selectedReg.selectedSubEvents.map((sub, sIdx) => (
                    <span
                      key={sIdx}
                      className="px-3 py-1.5 rounded-xl bg-black/60 border border-amber-400/40 text-amber-200 font-space font-bold text-xs tracking-wide shadow-sm flex items-center gap-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                      <span>{sub}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {selectedReg.isTeamGame && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-space font-bold text-xs uppercase tracking-wider text-amber-300">
                    Official Squad Roster ({selectedReg.compiledRoster ? selectedReg.compiledRoster.length : 0} Players)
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

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                onClick={() => handleDeleteRegistration(selectedReg)}
                className="px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 font-space text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Entry</span>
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
          4. JERSEY ORDER DETAILS & SCREENSHOT INSPECTION MODAL
      ───────────────────────────────────────────────────────────── */}
      {selectedJerseyOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in print:hidden"
          onClick={() => setSelectedJerseyOrder(null)}
        >
          <div
            className="relative w-full max-w-2xl rounded-3xl bg-[#0c0d16] border border-amber-500/40 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl my-auto text-left space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <span className="px-2.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-space font-bold uppercase tracking-wider">
                  Official Jersey Order Review
                </span>
                <h3 className="font-space font-black text-2xl text-white uppercase mt-1">
                  Order {selectedJerseyOrder.orderId}
                </h3>
                <span className="text-xs text-neutral-400 font-mono">
                  Submitted: {formatJerseyTime(selectedJerseyOrder.timestamp, selectedJerseyOrder.createdAt, jerseyTimezone)}
                </span>
              </div>
              <button
                onClick={() => setSelectedJerseyOrder(null)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-outfit">
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10">
                <span className="text-neutral-400 text-[10px] font-space uppercase block">Athlete Name</span>
                <span className="font-bold text-white text-sm block mt-0.5">{selectedJerseyOrder.name}</span>
                <span className="text-neutral-400 font-mono text-[11px]">Roll: {selectedJerseyOrder.rollNo}</span>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10">
                <span className="text-neutral-400 text-[10px] font-space uppercase block">Printed On Back</span>
                <span className="font-space font-black text-amber-300 text-sm block mt-0.5">"{selectedJerseyOrder.jerseyName}"</span>
                <span className="text-neutral-300 font-mono text-[11px]">Number: #{selectedJerseyOrder.jerseyNumber}</span>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10">
                <span className="text-neutral-400 text-[10px] font-space uppercase block">Kit Size</span>
                <span className="font-mono font-black text-white text-base block mt-0.5">Size {selectedJerseyOrder.jerseySize}</span>
                <span className="text-neutral-400 text-[11px]">{selectedJerseyOrder.category}</span>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10">
                <span className="text-neutral-400 text-[10px] font-space uppercase block">Payment Verification</span>
                <span className="font-space font-black text-emerald-400 text-sm block mt-0.5">₹{selectedJerseyOrder.amount || 399}</span>
                <span className="font-mono text-neutral-300 text-[10px] truncate block">{selectedJerseyOrder.transactionId}</span>
              </div>
            </div>

            {/* Screenshot preview block */}
            {selectedJerseyOrder.screenshotUrl ? (
              <div className="rounded-2xl border border-white/15 bg-black/40 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-space text-neutral-300">
                  <span className="flex items-center gap-1.5 font-bold uppercase text-amber-300">
                    <ImageIcon className="w-3.5 h-3.5" /> Attached UPI Payment Screenshot
                  </span>
                  <a
                    href={selectedJerseyOrder.screenshotUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-400 hover:underline flex items-center gap-1 text-[11px]"
                  >
                    <span>Open Original</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="max-h-72 overflow-y-auto rounded-xl bg-black/60 flex items-center justify-center p-2">
                  <img
                    src={selectedJerseyOrder.screenshotUrl}
                    alt="Payment Screenshot"
                    className="max-h-64 object-contain rounded-lg"
                  />
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 text-center text-xs text-neutral-500">
                No screenshot uploaded for this order.
              </div>
            )}

            {/* Contact details */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-xs">
              <div className="flex items-center gap-2 text-neutral-300">
                <Phone className="w-3.5 h-3.5 text-amber-400" />
                <span>{selectedJerseyOrder.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-neutral-300">
                <Mail className="w-3.5 h-3.5 text-amber-400" />
                <span>{selectedJerseyOrder.email || 'No email provided'}</span>
              </div>
            </div>

            {/* Status change actions */}
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/10">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleUpdateJerseyStatus(selectedJerseyOrder.orderId, 'Verified')}
                  className="px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 font-space text-xs uppercase font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Mark Verified</span>
                </button>
                <button
                  onClick={() => handleUpdateJerseyStatus(selectedJerseyOrder.orderId, 'Rejected')}
                  className="px-4 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40 font-space text-xs uppercase font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Mark Rejected</span>
                </button>
              </div>

              <button
                onClick={() => setSelectedJerseyOrder(null)}
                className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-space text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          5. FULL-SCREEN IMAGE ZOOM MODAL
      ───────────────────────────────────────────────────────────── */}
      {zoomScreenshotUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in cursor-zoom-out"
          onClick={() => setZoomScreenshotUrl(null)}
        >
          <div className="relative max-w-3xl max-h-[90vh] flex flex-col items-center">
            <button
              onClick={() => setZoomScreenshotUrl(null)}
              className="absolute -top-12 right-0 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={zoomScreenshotUrl}
              alt="Payment Screenshot Zoom"
              className="max-w-full max-h-[85vh] object-contain rounded-2xl border border-white/20 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          6. DOSSIER + SCREENSHOTS EXPORT / PRINT MODAL
          HTML to PDF: 1 Person Per A4 Page, Tables (First Name, Details, Screenshot)
      ───────────────────────────────────────────────────────────── */}
      {isJerseyDossierPreview && (
        <div className="fixed inset-0 z-50 bg-[#090d16] text-white overflow-y-auto p-3 sm:p-6">
          {/* Print Style Injector for Clean A4 One-Page-Per-Person PDF */}
          <style>{`
            @page {
              size: A4 portrait;
              margin: 8mm 10mm;
            }
            @media print {
              body * {
                visibility: hidden !important;
              }
              #jersey-dossier-print-container,
              #jersey-dossier-print-container * {
                visibility: visible !important;
              }
              #jersey-dossier-print-container {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                background: #ffffff !important;
                color: #000000 !important;
                padding: 0 !important;
                margin: 0 !important;
              }
              .dossier-no-print {
                display: none !important;
              }
              .dossier-print-page {
                page-break-after: always !important;
                break-after: page !important;
                page-break-inside: avoid !important;
                break-inside: avoid !important;
                width: 100% !important;
                height: 278mm !important;
                max-height: 278mm !important;
                padding: 6mm 8mm !important;
                margin: 0 !important;
                box-shadow: none !important;
                border: none !important;
                box-sizing: border-box !important;
                display: flex !important;
                flex-direction: column !important;
                justify-content: space-between !important;
                overflow: hidden !important;
                background: #ffffff !important;
                color: #000000 !important;
              }
              .dossier-print-page:last-child {
                page-break-after: auto !important;
                break-after: auto !important;
              }
            }
          `}</style>

          <div className="max-w-5xl mx-auto space-y-6">
            
            {/* Control Bar (Hidden during Print) */}
            <div className="dossier-no-print flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/15 sticky top-0 bg-[#090d16]/95 backdrop-blur-xl z-20 py-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-space font-black uppercase bg-amber-400 text-black">
                    HTML TO PDF
                  </span>
                  <h2 className="font-space font-black text-lg sm:text-xl text-white uppercase tracking-wide">
                    Official Jersey Orders &amp; Payment Dossier
                  </h2>
                </div>
                <p className="text-xs font-outfit text-neutral-400 mt-0.5">
                  {filteredJerseyOrders.length} orders matching current filter • Format: HTML Tables (1 Person Per A4 Page, All Visible)
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={handlePrintJerseyDossierHtml}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 text-black font-space font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg shadow-amber-500/25 hover:scale-[1.02] transition-all"
                  title="Direct A4 HTML-to-PDF Print Dialog"
                >
                  <Printer className="w-4 h-4" />
                  <span>PRINT / SAVE AS PDF</span>
                </button>

                <button
                  onClick={handleOpenJerseyDossierHtmlWindow}
                  className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-space font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
                  title="Open standalone HTML dossier in new tab"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>STANDALONE HTML</span>
                </button>

                <button
                  onClick={handleDownloadJerseyDossierHtml}
                  className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-space font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
                  title="Download offline .html dossier document"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>DOWNLOAD .HTML</span>
                </button>

                <button
                  onClick={() => setIsJerseyDossierPreview(false)}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-neutral-300 hover:text-white cursor-pointer transition-colors"
                  title="Close Dossier Preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Printable Container: 1 Person Per A4 Page in HTML Tables */}
            <div id="jersey-dossier-print-container" className="space-y-8 pb-16">
              {filteredJerseyOrders.map((order, idx) => {
                const statusText = order.paymentStatus || 'Pending';
                return (
                  <div
                    key={order.orderId || idx}
                    className="dossier-print-page bg-white text-black rounded-xl p-6 sm:p-8 max-w-4xl mx-auto shadow-2xl border border-neutral-300 flex flex-col justify-between"
                    style={{ minHeight: '275mm', maxHeight: '280mm', overflow: 'hidden' }}
                  >
                    <div>
                      {/* Document Header */}
                      <div className="border-b-2 border-black pb-2 mb-3 flex items-start justify-between">
                        <div>
                          <h1 className="font-sans font-black text-sm uppercase tracking-wider text-black">
                            GOVERNMENT ENGINEERING COLLEGE, VAISHALI
                          </h1>
                          <h2 className="font-sans font-extrabold text-xs uppercase tracking-wide text-orange-600">
                            TARANG 4.0 — ANNUAL SPORTS FESTIVAL
                          </h2>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-600">
                            OFFICIAL JERSEY ORDER &amp; PAYMENT VERIFICATION DOSSIER
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="font-mono font-black text-xs text-black">
                            PAGE {idx + 1} OF {filteredJerseyOrders.length}
                          </div>
                          <div className="font-mono font-bold text-[11px] text-blue-600">
                            ORDER REF: {order.orderId || 'N/A'}
                          </div>
                          <div className="text-[9px] text-neutral-500 font-mono">
                            {formatJerseyTime(order.timestamp, order.createdAt, jerseyTimezone)}
                          </div>
                        </div>
                      </div>

                      {/* Main HTML Data Table: First Name, then all details, last payments screenshot */}
                      <table className="w-full border-collapse border border-neutral-800 text-[10px] table-fixed mb-2">
                        <tbody>
                          {/* 1. ATHLETE INFORMATION (First Name) */}
                          <tr>
                            <th colSpan={4} className="bg-neutral-900 text-white font-bold uppercase text-left p-1.5 text-[9.5px] tracking-wider border border-neutral-800">
                              1. ATHLETE INFORMATION
                            </th>
                          </tr>
                          <tr className="border-b border-neutral-800">
                            <td className="w-[23%] bg-neutral-100 font-bold uppercase p-1.5 text-[9px] text-neutral-700 border border-neutral-800">
                              Athlete Full Name
                            </td>
                            <td colSpan={3} className="p-1.5 font-black text-sm uppercase text-black border border-neutral-800 tracking-wide">
                              {order.name || 'N/A'}
                            </td>
                          </tr>
                          <tr className="border-b border-neutral-800">
                            <td className="w-[23%] bg-neutral-100 font-bold uppercase p-1.5 text-[9px] text-neutral-700 border border-neutral-800">
                              Roll / Reg Number
                            </td>
                            <td className="w-[27%] p-1.5 font-mono text-[10px] font-bold text-neutral-900 border border-neutral-800">
                              {order.rollNo || 'N/A'}
                            </td>
                            <td className="w-[23%] bg-neutral-100 font-bold uppercase p-1.5 text-[9px] text-neutral-700 border border-neutral-800">
                              Department / Branch
                            </td>
                            <td className="w-[27%] p-1.5 text-[10px] text-neutral-900 border border-neutral-800">
                              {order.department || 'N/A'}
                            </td>
                          </tr>
                          <tr className="border-b border-neutral-800">
                            <td className="w-[23%] bg-neutral-100 font-bold uppercase p-1.5 text-[9px] text-neutral-700 border border-neutral-800">
                              Academic Year
                            </td>
                            <td className="w-[27%] p-1.5 text-[10px] text-neutral-900 border border-neutral-800">
                              {order.year || 'N/A'}
                            </td>
                            <td className="w-[23%] bg-neutral-100 font-bold uppercase p-1.5 text-[9px] text-neutral-700 border border-neutral-800">
                              Category
                            </td>
                            <td className="w-[27%] p-1.5 text-[10px] text-neutral-900 border border-neutral-800">
                              {order.category || 'N/A'}
                            </td>
                          </tr>
                          <tr className="border-b border-neutral-800">
                            <td className="w-[23%] bg-neutral-100 font-bold uppercase p-1.5 text-[9px] text-neutral-700 border border-neutral-800">
                              Contact Phone
                            </td>
                            <td className="w-[27%] p-1.5 font-mono text-[10px] text-neutral-900 border border-neutral-800">
                              {order.phone || 'N/A'}
                            </td>
                            <td className="w-[23%] bg-neutral-100 font-bold uppercase p-1.5 text-[9px] text-neutral-700 border border-neutral-800">
                              Email Address
                            </td>
                            <td className="w-[27%] p-1.5 font-mono text-[10px] text-neutral-900 border border-neutral-800 truncate" title={order.email}>
                              {order.email || 'N/A'}
                            </td>
                          </tr>

                          {/* 2. JERSEY SPECIFICATIONS */}
                          <tr>
                            <th colSpan={4} className="bg-neutral-900 text-white font-bold uppercase text-left p-1.5 text-[9.5px] tracking-wider border border-neutral-800">
                              2. JERSEY SPECIFICATIONS
                            </th>
                          </tr>
                          <tr className="border-b border-neutral-800">
                            <td className="w-[23%] bg-neutral-100 font-bold uppercase p-1.5 text-[9px] text-neutral-700 border border-neutral-800">
                              Custom Print Name
                            </td>
                            <td className="w-[27%] p-1.5 font-black text-xs text-orange-600 border border-neutral-800">
                              "{order.jerseyName || 'N/A'}"
                            </td>
                            <td className="w-[23%] bg-neutral-100 font-bold uppercase p-1.5 text-[9px] text-neutral-700 border border-neutral-800">
                              Jersey Number
                            </td>
                            <td className="w-[27%] p-1.5 font-mono font-black text-xs text-blue-700 border border-neutral-800">
                              #{order.jerseyNumber ?? 'N/A'}
                            </td>
                          </tr>
                          <tr className="border-b border-neutral-800">
                            <td className="w-[23%] bg-neutral-100 font-bold uppercase p-1.5 text-[9px] text-neutral-700 border border-neutral-800">
                              Jersey Size
                            </td>
                            <td className="w-[27%] p-1.5 font-bold text-[10px] text-neutral-900 border border-neutral-800">
                              {order.jerseySize || 'N/A'}
                            </td>
                            <td className="w-[23%] bg-neutral-100 font-bold uppercase p-1.5 text-[9px] text-neutral-700 border border-neutral-800">
                              Order Reference ID
                            </td>
                            <td className="w-[27%] p-1.5 font-mono font-bold text-[10px] text-neutral-900 border border-neutral-800">
                              {order.orderId || 'N/A'}
                            </td>
                          </tr>

                          {/* 3. PAYMENT & VERIFICATION DETAILS */}
                          <tr>
                            <th colSpan={4} className="bg-neutral-900 text-white font-bold uppercase text-left p-1.5 text-[9.5px] tracking-wider border border-neutral-800">
                              3. PAYMENT &amp; VERIFICATION DETAILS
                            </th>
                          </tr>
                          <tr className="border-b border-neutral-800">
                            <td className="w-[23%] bg-neutral-100 font-bold uppercase p-1.5 text-[9px] text-neutral-700 border border-neutral-800">
                              Payable Amount
                            </td>
                            <td className="w-[27%] p-1.5 font-black text-[11px] text-emerald-700 border border-neutral-800">
                              ₹{order.amount || 399}
                            </td>
                            <td className="w-[23%] bg-neutral-100 font-bold uppercase p-1.5 text-[9px] text-neutral-700 border border-neutral-800">
                              Payment Application
                            </td>
                            <td className="w-[27%] p-1.5 text-[10px] text-neutral-900 border border-neutral-800">
                              {order.paymentApp || 'PhonePe / UPI'}
                            </td>
                          </tr>
                          <tr className="border-b border-neutral-800">
                            <td className="w-[23%] bg-neutral-100 font-bold uppercase p-1.5 text-[9px] text-neutral-700 border border-neutral-800">
                              UPI Txn ID / UTR
                            </td>
                            <td colSpan={3} className="p-1.5 font-mono font-bold text-[10.5px] text-emerald-800 border border-neutral-800 break-all">
                              {order.transactionId || 'N/A'}
                            </td>
                          </tr>
                          <tr className="border-b border-neutral-800">
                            <td className="w-[23%] bg-neutral-100 font-bold uppercase p-1.5 text-[9px] text-neutral-700 border border-neutral-800">
                              Verification Status
                            </td>
                            <td className="w-[27%] p-1.5 border border-neutral-800">
                              <span className={`inline-block px-2 py-0.5 rounded text-[8.5px] font-bold uppercase border ${
                                statusText === 'Verified'
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                  : statusText === 'Rejected'
                                  ? 'bg-red-100 text-red-800 border-red-300'
                                  : 'bg-amber-100 text-amber-800 border-amber-300'
                              }`}>
                                {statusText}
                              </span>
                            </td>
                            <td className="w-[23%] bg-neutral-100 font-bold uppercase p-1.5 text-[9px] text-neutral-700 border border-neutral-800">
                              Verification Remarks
                            </td>
                            <td className="w-[27%] p-1.5 text-[9.5px] text-neutral-800 border border-neutral-800">
                              {order.verificationNote || (statusText === 'Verified' ? 'Payment Verified by Desk' : 'Pending Verification')}
                            </td>
                          </tr>

                          {/* 4. PAYMENT RECEIPT SCREENSHOT (LAST IN TABLE) */}
                          <tr>
                            <th colSpan={4} className="bg-neutral-900 text-white font-bold uppercase text-left p-1.5 text-[9.5px] tracking-wider border border-neutral-800">
                              4. UPI PAYMENT RECEIPT SCREENSHOT
                            </th>
                          </tr>
                          <tr>
                            <td colSpan={4} className="p-2 text-center bg-neutral-50 border border-neutral-800" style={{ height: '420px', verticalAlign: 'middle' }}>
                              {order.screenshotUrl ? (
                                <div className="flex items-center justify-center h-full max-h-[420px] overflow-hidden">
                                  <img
                                    src={order.screenshotUrl}
                                    alt={`Payment screenshot for order ${order.orderId}`}
                                    className="max-h-[410px] max-w-full object-contain mx-auto rounded border border-neutral-300 shadow-sm"
                                  />
                                </div>
                              ) : (
                                <div className="p-8 text-neutral-400 italic text-xs">
                                  ⚠️ No payment screenshot uploaded for this order.
                                </div>
                              )}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Footer */}
                    <div className="border-t border-neutral-400 pt-2 flex items-end justify-between text-[8.5px] text-neutral-600">
                      <div>
                        TARANG 4.0 Sports Festival • Government Engineering College, Vaishali • Page {idx + 1} of {filteredJerseyOrders.length}
                      </div>
                      <div className="flex gap-6">
                        <div className="text-center w-36 border-t border-dashed border-neutral-600 pt-1 font-bold uppercase text-black text-[8px]">
                          Sports Secretary Desk
                        </div>
                        <div className="text-center w-36 border-t border-dashed border-neutral-600 pt-1 font-bold uppercase text-black text-[8px]">
                          Payment Verification Desk
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          7. OFFICIAL PRINTABLE MASTER PDF ROSTER (For Registrations)
      ───────────────────────────────────────────────────────────── */}
      <div id="print-roster-document" className={`p-8 bg-white text-black text-xs font-sans leading-relaxed ${isJerseyDossierPreview ? 'hidden' : 'hidden print:block'}`}>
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
              Total Entries: <strong>{filteredRegistrations.length}</strong>
            </span>
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-xs font-bold uppercase tracking-wider mb-2 border-b border-black pb-1">
            Master Registration Directory (All {filteredRegistrations.length} Entries)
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
              </tr>
            </thead>
            <tbody>
              {filteredRegistrations.map((reg, idx) => (
                <tr key={reg.regId} className="border-b border-neutral-800">
                  <td className="border border-neutral-800 p-1 text-center font-bold">{idx + 1}</td>
                  <td className="border border-neutral-800 p-1 font-mono text-[9px]">{reg.regId}</td>
                  <td className="border border-neutral-800 p-1 font-semibold">
                    <div>{reg.sportTitle}</div>
                    {Boolean(reg.selectedSubEvents && reg.selectedSubEvents.length > 0) && (
                      <div className="text-[8.5px] font-normal text-neutral-700 font-mono mt-0.5">
                        Sub: {reg.selectedSubEvents.join(', ')}
                      </div>
                    )}
                  </td>
                  <td className="border border-neutral-800 p-1 text-center">{reg.isTeamGame ? 'Team' : 'Individual'}</td>
                  <td className="border border-neutral-800 p-1">{reg.category}</td>
                  <td className="border border-neutral-800 p-1 font-bold">{reg.isTeamGame ? reg.teamName : reg.name}</td>
                  <td className="border border-neutral-800 p-1 font-mono text-[9px]">{reg.rollNo}</td>
                  <td className="border border-neutral-800 p-1">{reg.department}</td>
                  <td className="border border-neutral-800 p-1 font-mono text-[9px]">{reg.phone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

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
