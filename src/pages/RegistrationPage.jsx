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
  ChevronDown,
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
import { useSiteSettings } from '../utils/useSiteSettings';

// Helper for minimum and maximum team sizes
export const getTeamRequirements = (sport, isRelay = false) => {
  if (isRelay) {
    return {
      minMembers: 4,
      maxMembers: 4,
      requiredExtra: 3, // excluding leader
      roles: ['Runner 2', 'Runner 3', 'Runner 4 (Anchor)'],
      label: '4 Runners required (1 Leader + 3 Squad Runners)',
      minLabel: 'exactly 4 runners (Leader + 3 squad runners)',
    };
  }

  const id = (sport?.id || '').toLowerCase();
  const title = (sport?.title || '').toLowerCase();

  if (title.includes('cricket') || id === 'cricket') {
    return {
      minMembers: 11,
      maxMembers: 15,
      requiredExtra: 10,
      roles: [
        'Vice Captain',
        'Wicket Keeper',
        'Player 4 (Batsman)',
        'Player 5 (All-Rounder)',
        'Player 6 (All-Rounder)',
        'Player 7 (Bowler)',
        'Player 8 (Bowler)',
        'Player 9 (Bowler)',
        'Player 10 (Bowler)',
        'Player 11 (Fielder)',
      ],
      label: '11 to 15 Players (Minimum 11 required to field a squad)',
      minLabel: 'at least 11 players (Leader + 10 squad members)',
    };
  }

  if (title.includes('volleyball') || id === 'volleyball') {
    return {
      minMembers: 6,
      maxMembers: 9,
      requiredExtra: 5,
      roles: ['Vice Captain', 'Setter', 'Attacker / Spiker', 'Libero / Defender', 'Blocker'],
      label: '6 to 9 Players (Minimum 6 on court)',
      minLabel: 'at least 6 players (Leader + 5 squad members)',
    };
  }

  if (title.includes('kabaddi') || id === 'kabaddi') {
    return {
      minMembers: 7,
      maxMembers: 10,
      requiredExtra: 6,
      roles: ['Vice Captain / Raider', 'Left Corner', 'Right Corner', 'Left Cover', 'Right Cover', 'Raider'],
      label: '7 to 10 Players (Minimum 7 on mat)',
      minLabel: 'at least 7 players (Leader + 6 squad members)',
    };
  }

  if (title.includes('basketball') || id === 'basketball') {
    return {
      minMembers: 5,
      maxMembers: 10,
      requiredExtra: 4,
      roles: ['Vice Captain', 'Point Guard', 'Shooting Guard', 'Forward / Center'],
      label: '5 to 10 Players (Minimum 5 on court)',
      minLabel: 'at least 5 players (Leader + 4 squad members)',
    };
  }

  if (title.includes('tug of war') || id === 'tug-of-war') {
    return {
      minMembers: 8,
      maxMembers: 10,
      requiredExtra: 7,
      roles: [
        'Vice Captain / Puller 2',
        'Puller 3',
        'Puller 4',
        'Puller 5',
        'Puller 6',
        'Puller 7',
        'Anchor Puller',
      ],
      label: '8 to 10 Pullers (Minimum 8 active pullers required)',
      minLabel: 'at least 8 pullers (Leader + 7 squad pullers)',
    };
  }

  if (title.includes('badminton') || id === 'badminton') {
    return {
      minMembers: 3,
      maxMembers: 5,
      requiredExtra: 2,
      roles: ['Vice Captain (Singles/Doubles)', 'Player 3 (Singles/Doubles)'],
      label: '3 to 5 Players (Leader + 2 to 4 squad members)',
      minLabel: 'at least 3 players (Leader + 2 squad members)',
    };
  }

  if (title.includes('table tennis') || id === 'table-tennis') {
    return {
      minMembers: 3,
      maxMembers: 5,
      requiredExtra: 2,
      roles: ['Vice Captain', 'Player 3'],
      label: '3 to 5 Players (Leader + 2 to 4 squad members)',
      minLabel: 'at least 3 players (Leader + 2 squad members)',
    };
  }

  return {
    minMembers: 2,
    maxMembers: 20,
    requiredExtra: 1,
    roles: ['Vice Captain'],
    label: 'Minimum 2 Players',
    minLabel: 'at least 2 players',
  };
};

export const generateDefaultSlots = (teamReq) => {
  return (teamReq.roles || []).map((role) => ({
    name: '',
    rollNo: '',
    role: role,
    shirtSize: 'L',
  }));
};

export default function RegistrationPage({
  initialSport = 'Cricket',
  onBackToEvents = () => {},
  onBackToHome = () => {},
  participantUser = null,
  onRequireLogin = () => {},
  onNavigateToMyEvents = () => {},
}) {
  const { settings } = useSiteSettings();
  const [eventsList, setEventsList] = useState(defaultEvents);
  const [selectedSportName, setSelectedSportName] = useState(initialSport || 'Cricket');
  const [submitted, setSubmitted] = useState(false);
  const [duplicateError, setDuplicateError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [registrationReceipt, setRegistrationReceipt] = useState(null);
  const [userEvents, setUserEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [eventDropdownOpen, setEventDropdownOpen] = useState(false);

  // Current sport details
  const currentSport =
    eventsList.find(
      (e) =>
        e.title.toLowerCase() === selectedSportName.toLowerCase() ||
        e.id.toLowerCase() === selectedSportName.toLowerCase()
    ) || eventsList[0];

  // Relay sub-events config
  const relaySubEvents = currentSport.relaySubEvents || [];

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
    selectedSubEvents: [],
    agreeTerms: false,
  });

  // Determine if this is a team game
  // For Athletics: only relay sub-events make it a team game (leader + 3 squad runners)
  const isRelayOnly = relaySubEvents.length > 0 &&
    formData.selectedSubEvents.length > 0 &&
    formData.selectedSubEvents.every(s => relaySubEvents.includes(s));

  const isAthleticsRelay = currentSport.id === 'athletics' && isRelayOnly;

  const isTeamGame = Boolean(
    isAthleticsRelay ||
    currentSport.category.toLowerCase().includes('team') ||
    currentSport.title.toLowerCase() === 'cricket' ||
    currentSport.title.toLowerCase() === 'volleyball' ||
    currentSport.title.toLowerCase() === 'kabaddi' ||
    currentSport.title.toLowerCase() === 'basketball' ||
    currentSport.title.toLowerCase().includes('tug of war') ||
    currentSport.title.toLowerCase() === 'badminton' ||
    currentSport.title.toLowerCase() === 'table tennis'
  );

  // Relay teams need exactly 4 runners (leader is #1 + 3 more slots)
  const isRelay = isAthleticsRelay;
  const relayTeamSize = 4;
  const teamReq = getTeamRequirements(currentSport, isRelay);

  // Team Players Roster (Registered by the Team Leader)
  const [rosterMode, setRosterMode] = useState('slots'); // 'slots' or 'paste'
  const [rosterText, setRosterText] = useState('');
  const [teamPlayers, setTeamPlayers] = useState(() => {
    const initialSportObj = defaultEvents.find(
      (e) =>
        e.title.toLowerCase() === (initialSport || 'cricket').toLowerCase() ||
        e.id.toLowerCase() === (initialSport || 'cricket').toLowerCase()
    ) || defaultEvents[0];
    const initialReq = getTeamRequirements(initialSportObj, false);
    return generateDefaultSlots(initialReq);
  });

  // Check if current participant has already registered for the active sport
  const [allowReRegister, setAllowReRegister] = useState(false);
  const userRoll = (formData.rollNo || participantUser?.rollNo || '').trim().toLowerCase();
  const userEmail = (formData.email || participantUser?.email || '').trim().toLowerCase();
  const currentSportTitleLower = (currentSport.title || '').trim().toLowerCase();
  const isAthleticsSport = currentSport.id === 'athletics' || currentSportTitleLower.includes('athletic');

  // Find all existing registrations this student has for Athletics
  const userAthleticsRegistrations = isAthleticsSport
    ? userEvents.filter((ev) => {
        const sameSport = (ev.sportTitle || '').trim().toLowerCase().includes('athletic');
        if (!sameSport) return false;
        const matchRoll = userRoll && ev.rollNo && ev.rollNo.trim().toLowerCase() === userRoll;
        const matchEmail = userEmail && ev.email && ev.email.trim().toLowerCase() === userEmail;
        const matchRoster = userRoll && Array.isArray(ev.compiledRoster) && ev.compiledRoster.some(
          (p) => p && p.rollNo && String(p.rollNo).trim().toLowerCase() === userRoll
        );
        return matchRoll || matchEmail || matchRoster;
      })
    : [];

  const registeredAthleticsSubEvents = new Set();
  userAthleticsRegistrations.forEach((reg) => {
    if (Array.isArray(reg.selectedSubEvents)) {
      reg.selectedSubEvents.forEach((sub) => {
        if (sub) registeredAthleticsSubEvents.add(sub.trim());
      });
    }
  });

  const existingRegistrationForCurrentSport = userEvents.find((ev) => {
    const sameSport = (ev.sportTitle || '').trim().toLowerCase() === currentSportTitleLower;
    if (!sameSport) return false;
    const matchRoll = userRoll && ev.rollNo && ev.rollNo.trim().toLowerCase() === userRoll;
    const matchEmail = userEmail && ev.email && ev.email.trim().toLowerCase() === userEmail;
    const matchRoster = userRoll && Array.isArray(ev.compiledRoster) && ev.compiledRoster.some(
      (p) => p && p.rollNo && String(p.rollNo).trim().toLowerCase() === userRoll
    );
    return matchRoll || matchEmail || matchRoster;
  });

  // For Athletics: participant can enroll in both individual and team (relay) events across multiple passes.
  // The sport is only locked overall if all available sub-events are already registered.
  const allAthleticsSubEventsRegistered = isAthleticsSport &&
    Array.isArray(currentSport.subEvents) &&
    currentSport.subEvents.length > 0 &&
    currentSport.subEvents.every((sub) => registeredAthleticsSubEvents.has(sub.trim()));

  const isAlreadyRegistered = allowReRegister
    ? false
    : isAthleticsSport
    ? allAthleticsSubEventsRegistered
    : Boolean(existingRegistrationForCurrentSport);

  // Fetch registered events for the logged-in student
  const fetchUserEvents = async (user) => {
    if (!user || (!user.rollNo && !user.email)) return;
    setEventsLoading(true);

    const uRoll = (user.rollNo || '').trim().toLowerCase();
    const uEmail = (user.email || '').trim().toLowerCase();

    try {
      let serverEvents = [];
      const res = await fetch(`/api/participant/my-events?rollNo=${encodeURIComponent(user.rollNo || '')}&email=${encodeURIComponent(user.email || '')}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.events)) {
          serverEvents = data.events;
        }
      }

      let localEvents = [];
      try {
        const local = JSON.parse(localStorage.getItem('tarang_registrations') || '[]');
        localEvents = local.filter((r) => {
          const matchRoll = uRoll && r.rollNo && r.rollNo.trim().toLowerCase() === uRoll;
          const matchEmail = uEmail && r.email && r.email.trim().toLowerCase() === uEmail;
          const matchRoster = uRoll && Array.isArray(r.compiledRoster) && r.compiledRoster.some(
            (p) => p && p.rollNo && String(p.rollNo).trim().toLowerCase() === uRoll
          );
          return matchRoll || matchEmail || matchRoster;
        });
      } catch (e) {}

      const combinedMap = new Map();
      serverEvents.forEach((ev) => combinedMap.set(ev.regId, ev));
      localEvents.forEach((ev) => {
        if (!combinedMap.has(ev.regId)) combinedMap.set(ev.regId, ev);
      });

      setUserEvents(Array.from(combinedMap.values()));
    } catch (err) {
      console.warn('Error fetching student registered events:', err);
      try {
        const local = JSON.parse(localStorage.getItem('tarang_registrations') || '[]');
        const filtered = local.filter((r) => {
          const matchRoll = uRoll && r.rollNo && r.rollNo.trim().toLowerCase() === uRoll;
          const matchEmail = uEmail && r.email && r.email.trim().toLowerCase() === uEmail;
          return matchRoll || matchEmail;
        });
        setUserEvents(filtered);
      } catch (e) {}
    } finally {
      setEventsLoading(false);
    }
  };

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
        selectedSubEvents: [],
      }));
    }
  }, [initialSport]);

  // Pre-fill authenticated participant credentials and fetch user events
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
      fetchUserEvents(participantUser);
    } else {
      setUserEvents([]);
    }
  }, [participantUser]);

  // Reset team players roster when switching sports or relay mode
  useEffect(() => {
    if (isTeamGame) {
      const req = getTeamRequirements(currentSport, isRelay);
      setTeamPlayers(generateDefaultSlots(req));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSport.id, isRelay, isTeamGame]);

  // Reset category to first valid option when sport changes and current category isn't eligible
  useEffect(() => {
    const eligibility = (currentSport.eligibility || []).map(e => e.toLowerCase());
    const catMap = { boys: 'Boys', girls: 'Girls', faculty: 'Faculty' };
    const currentCatLower = (formData.category || 'boys').toLowerCase();
    if (!eligibility.includes(currentCatLower)) {
      // Find first eligible category in priority order
      const firstValid = ['boys', 'girls', 'faculty'].find(c => eligibility.includes(c));
      if (firstValid) {
        setFormData(prev => ({ ...prev, category: catMap[firstValid] }));
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSport.id]);

  const handleSubEventToggle = (sub) => {
    setDuplicateError(null);
    if (isAthleticsSport && registeredAthleticsSubEvents.has(sub.trim())) {
      return;
    }
    setFormData((prev) => {
      const title = currentSport.title.toLowerCase();
      const isSingleSelect = title.includes('weight') || title.includes('push-up');

      if (isSingleSelect) {
        const alreadySelected = prev.selectedSubEvents.includes(sub);
        const nextSubEvents = alreadySelected ? [] : [sub];

        const isWomenEvent = sub.toLowerCase().startsWith("women's") || sub.toLowerCase().startsWith("women:");
        const isMenEvent = sub.toLowerCase().startsWith("men's") || sub.toLowerCase().startsWith("men:");
        let newCategory = prev.category;
        if (!alreadySelected) {
          if (isWomenEvent && prev.category === 'Boys') {
            newCategory = 'Girls';
          } else if (isMenEvent && prev.category === 'Girls') {
            newCategory = 'Boys';
          }
        }
        return { ...prev, selectedSubEvents: nextSubEvents, category: newCategory };
      }

      // Gender-lock logic for gendered sub-events (Athletics etc.)
      const isMenEvent = sub.toLowerCase().startsWith("men's") || sub.toLowerCase().startsWith("men:");
      const isWomenEvent = sub.toLowerCase().startsWith("women's") || sub.toLowerCase().startsWith("women:");
      const isMixedEvent = sub.toLowerCase().startsWith("mixed");

      if (isMenEvent || isWomenEvent || isMixedEvent) {
        const prevSelected = prev.selectedSubEvents;
        const alreadySelected = prevSelected.includes(sub);

        if (alreadySelected) {
          // Deselect
          return { ...prev, selectedSubEvents: prevSelected.filter(s => s !== sub) };
        }

        // Check gender conflict: if selecting a men's event, disallow women's and vice versa
        const hasWomensSelected = prevSelected.some(s => s.toLowerCase().startsWith("women's") || s.toLowerCase().startsWith("women:"));
        const hasMensSelected = prevSelected.some(s => s.toLowerCase().startsWith("men's") || s.toLowerCase().startsWith("men:"));

        if (isMenEvent && hasWomensSelected) {
          // Block: can't mix men's and women's events
          alert("You cannot combine Men's and Women's events. Please deselect Women's events first.");
          return prev;
        }
        if (isWomenEvent && hasMensSelected) {
          alert("You cannot combine Women's and Men's events. Please deselect Men's events first.");
          return prev;
        }

        return { ...prev, selectedSubEvents: [...prevSelected, sub] };
      }

      // ── Relay sub-events: only one relay per registration (can't mix relay and non-relay in athletics) ──
      const relayEvs = currentSport.relaySubEvents || [];
      const isSubRelay = relayEvs.includes(sub);

      if (currentSport.id === 'athletics') {
        const prevSelected = prev.selectedSubEvents;
        const alreadySelected = prevSelected.includes(sub);

        if (alreadySelected) {
          return { ...prev, selectedSubEvents: prevSelected.filter(s => s !== sub) };
        }

        const hasRelaySelected = prevSelected.some(s => relayEvs.includes(s));
        const hasNonRelaySelected = prevSelected.some(s => !relayEvs.includes(s));

        if (isSubRelay && hasNonRelaySelected) {
          alert("Relay events require team leader registration. Please deselect individual track/field events before selecting a relay.");
          return prev;
        }
        if (!isSubRelay && hasRelaySelected) {
          alert("Individual events cannot be combined with relay events. Please deselect relay events first.");
          return prev;
        }

        return { ...prev, selectedSubEvents: [...prevSelected, sub] };
      }

      // Default toggle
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
    const req = getTeamRequirements(currentSport, isRelay);
    if (teamPlayers.length >= req.maxMembers - 1) {
      alert(`${currentSport.title} allows a maximum squad size of ${req.maxMembers} players (Leader + ${req.maxMembers - 1} squad members). You have reached the maximum squad limit.`);
      return;
    }
    setTeamPlayers((prev) => [
      ...prev,
      {
        name: '',
        rollNo: '',
        role: isRelay ? `Runner ${prev.length + 2}` : `Substitute / Player ${prev.length + 2}`,
        shirtSize: 'L',
      },
    ]);
  };

  const handleRemovePlayer = (index) => {
    const req = getTeamRequirements(currentSport, isRelay);
    if (isRelay && teamPlayers.length <= req.requiredExtra) {
      alert(`Relay teams require exactly 4 runners. You cannot remove runners below the minimum.`);
      return;
    }
    setTeamPlayers((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handlePlayerChange = (index, field, value) => {
    setTeamPlayers((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  // ── Roster duplicate-roll validation (live feedback) ──
  const getRosterRollConflicts = () => {
    const conflicts = new Set();
    const leaderRoll = (formData.rollNo || '').trim().toLowerCase();
    const rollsSeen = leaderRoll ? [leaderRoll] : [];

    teamPlayers.forEach((p, idx) => {
      const pRoll = (p.rollNo || '').trim().toLowerCase();
      if (!pRoll || pRoll === 'n/a') return;
      if (rollsSeen.includes(pRoll)) {
        conflicts.add(idx);
      } else {
        rollsSeen.push(pRoll);
      }
    });
    return conflicts;
  };
  const rosterRollConflicts = isTeamGame ? getRosterRollConflicts() : new Set();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setDuplicateError('');
    setSubmitError('');

    if (!settings.eventRegistration) {
      setSubmitError('Online registrations are currently paused or closed by the tournament organizers.');
      return;
    }

    if (!participantUser) {
      alert('Participant login required. Only logged-in participants can register for events.');
      onRequireLogin();
      return;
    }

    if (!formData.agreeTerms) {
      alert('Please agree to the festival sportsmanship & conduct guidelines.');
      return;
    }

    if (isTeamGame) {
      if (!formData.teamName.trim()) {
        alert('Please provide your official Team Name.');
        return;
      }

      // ── Enforce Minimum Squad Members ──
      const req = getTeamRequirements(currentSport, isRelay);

      if (rosterMode === 'slots') {
        const filledPlayers = teamPlayers.filter((p) => p.name && p.name.trim().length > 0);
        const totalMembers = 1 + filledPlayers.length; // Leader + filled squad members

        if (totalMembers < req.minMembers) {
          const missing = req.minMembers - totalMembers;
          const errorMsg = `Cannot register team: Minimum squad requirement not met! ${currentSport.title} requires ${req.minLabel}. Your team currently has only ${totalMembers} member${totalMembers === 1 ? '' : 's'} (including Team Leader). Please fill details for at least ${missing} more squad member${missing === 1 ? '' : 's'}.`;
          setSubmitError(errorMsg);
          alert(errorMsg);
          const el = document.getElementById('squad-roster-section');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
          return;
        }

        if (totalMembers > req.maxMembers) {
          const errorMsg = `Team roster exceeds maximum allowed squad size! ${currentSport.title} allows a maximum of ${req.maxMembers} players. Your squad has ${totalMembers} players.`;
          setSubmitError(errorMsg);
          alert(errorMsg);
          return;
        }

        // Validate that every filled player has a roll number
        for (let i = 0; i < filledPlayers.length; i++) {
          const p = filledPlayers[i];
          if (!p.rollNo || !p.rollNo.trim() || p.rollNo.trim().toLowerCase() === 'n/a') {
            const errorMsg = `Squad player #${i + 2} ("${p.name}") is missing a valid College Roll Number. Every squad member must have a valid Roll Number to register.`;
            setSubmitError(errorMsg);
            alert(errorMsg);
            const el = document.getElementById('squad-roster-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
            return;
          }
        }
      } else {
        // Paste list mode
        const pastedLines = rosterText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);
        const totalMembers = 1 + pastedLines.length;

        if (totalMembers < req.minMembers) {
          const missing = req.minMembers - totalMembers;
          const errorMsg = `Cannot register team: Minimum squad requirement not met! ${currentSport.title} requires ${req.minLabel}. Your pasted roster currently has only ${totalMembers} member${totalMembers === 1 ? '' : 's'} (including Team Leader). Please list at least ${missing} more squad member${missing === 1 ? '' : 's'}.`;
          setSubmitError(errorMsg);
          alert(errorMsg);
          const el = document.getElementById('squad-roster-section');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
          return;
        }

        if (totalMembers > req.maxMembers) {
          const errorMsg = `Team roster exceeds maximum allowed squad size! ${currentSport.title} allows a maximum of ${req.maxMembers} players. Your pasted list has ${totalMembers} players.`;
          setSubmitError(errorMsg);
          alert(errorMsg);
          return;
        }
      }
    }

    // ── Sub-event validation ──
    const _hasSubEventsEarly = Boolean(
      (currentSport.subEvents && currentSport.subEvents.length > 0) ||
      currentSport.title.toLowerCase().includes('athletics') ||
      currentSport.title.toLowerCase().includes('weight')
    );
    if (_hasSubEventsEarly && formData.selectedSubEvents.length === 0) {
      const msg = currentSport.title.toLowerCase().includes('weight') || currentSport.title.toLowerCase().includes('push-up')
        ? 'Please select your weight category before registering.'
        : 'Please select at least one sub-event or category before registering.';
      setSubmitError(msg);
      alert(msg);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // ── Roster duplicate roll-number check ──
    if (isTeamGame && rosterMode === 'slots') {
      const leaderRoll = (formData.rollNo || '').trim().toLowerCase();
      const rollsSeen = leaderRoll ? [leaderRoll] : [];
      for (let i = 0; i < teamPlayers.length; i++) {
        const p = teamPlayers[i];
        if (!p.name.trim()) continue; // Skip empty slots
        const pRoll = (p.rollNo || '').trim().toLowerCase();
        if (!pRoll || pRoll === 'n/a') continue;
        if (rollsSeen.includes(pRoll)) {
          const conflictSource = pRoll === leaderRoll
            ? 'the Team Leader'
            : `Player #${rollsSeen.indexOf(pRoll) + 1} (${teamPlayers[rollsSeen.indexOf(pRoll) - (leaderRoll ? 1 : 0)]?.name || 'earlier slot'})`;
          alert(`Duplicate roll number detected: "${p.rollNo}" for ${p.name || `Player #${i + 2}`} conflicts with ${conflictSource}. Each squad member must have a unique roll number.`);
          return;
        }
        rollsSeen.push(pRoll);
      }
    }

    if (isAlreadyRegistered) {
      if (isAthleticsSport) {
        setDuplicateError(
          `You have already registered for all available Athletics events.`
        );
      } else {
        setDuplicateError(
          `You are already registered for ${currentSport.title}${existingRegistrationForCurrentSport?.regId ? ` (Pass ID: ${existingRegistrationForCurrentSport.regId})` : ''}. Each participant can register only once per event.`
        );
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // In Athletics: participant can enroll in both individual and relay events, but cannot re-register for the same sub-event
    if (isAthleticsSport) {
      const alreadyRegSub = formData.selectedSubEvents.find((s) => registeredAthleticsSubEvents.has(s.trim()));
      if (alreadyRegSub) {
        setDuplicateError(
          `You are already registered for "${alreadyRegSub}" in Athletics. You can register for other sub-events, but cannot re-register for the same sub-event.`
        );
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }

    // ── Local Duplicate Check (Fast feedback) ──
    const existingRegs = JSON.parse(localStorage.getItem('tarang_registrations') || '[]');
    const roll = (formData.rollNo || '').trim().toLowerCase();
    const em = (formData.email || '').trim().toLowerCase();
    const sport = (currentSport.title || '').trim().toLowerCase();
    if ((roll || em) && !allowReRegister) {
      const alreadyRegistered = existingRegs.some(r => {
        const sameRoll = roll && r.rollNo && r.rollNo.trim().toLowerCase() === roll;
        const sameEmail = em && r.email && r.email.trim().toLowerCase() === em;
        const sameSport = r.sportTitle && r.sportTitle.trim().toLowerCase() === sport;
        // Also check if present in existing team rosters
        const inExistingRoster = roll && Array.isArray(r.compiledRoster) &&
          r.compiledRoster.some(p => p && p.rollNo && p.rollNo.trim().toLowerCase() === roll);
        if (!sameSport || (!sameRoll && !sameEmail && !inExistingRoster)) return false;

        // If it's Athletics, allow distinct sub-events (e.g. 100m indi + 4x100m relay)
        if (isAthleticsSport) {
          const existingSubs = Array.isArray(r.selectedSubEvents) ? r.selectedSubEvents.map(s => String(s).trim().toLowerCase()) : [];
          const newSubs = Array.isArray(formData.selectedSubEvents) ? formData.selectedSubEvents.map(s => String(s).trim().toLowerCase()) : [];
          return newSubs.some(ns => existingSubs.includes(ns)) || (newSubs.length === 0 && existingSubs.length === 0);
        }

        return true;
      });
      if (alreadyRegistered) {
        if (isAthleticsSport) {
          setDuplicateError(`You are already registered for one or more selected Athletics sub-events. Please choose distinct sub-events.`);
        } else {
          setDuplicateError(`You are already registered for ${currentSport.title}. Each participant can only register once per event.`);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }

    // Compile squad roster for team games
    let compiledRoster = [];
    if (isTeamGame) {
      // Leader is always Player 1 / Captain (or Lead Runner for relay)
      const leaderEntry = {
        name: formData.name,
        rollNo: formData.rollNo,
        role: isRelay ? 'Lead Runner (Relay Captain)' : 'Team Captain & Leader',
        shirtSize: formData.shirtSize || 'L',
        isLeader: true,
      };

      if (rosterMode === 'slots') {
        const otherPlayers = teamPlayers
          .filter((p) => p.name.trim() !== '')
          .map((p, idx) => ({
            name: p.name.trim(),
            rollNo: p.rollNo.trim() || 'N/A',
            role: p.role || (isRelay ? `Runner ${idx + 2}` : `Player ${idx + 2}`),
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
            role: isRelay ? `Runner ${idx + 2}` : `Player ${idx + 2}`,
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

      setUserEvents((prev) => [savedReceipt, ...prev.filter(ev => ev.regId !== savedReceipt.regId)]);
      setRegistrationReceipt(savedReceipt);
      setSubmitted(true);
      setIsSubmitting(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (networkErr) {
      console.warn('Network / API error:', networkErr);
      // Fallback save locally if offline
      try {
        const existing = JSON.parse(localStorage.getItem('tarang_registrations') || '[]');
        const isOfflineDup = existing.some(r => {
          const sameSport = (r.sportTitle || '').trim().toLowerCase() === (currentSport.title || '').trim().toLowerCase();
          const sameRoll = roll && r.rollNo && r.rollNo.trim().toLowerCase() === roll;
          const sameEmail = em && r.email && r.email.trim().toLowerCase() === em;
          if (!sameSport || (!sameRoll && !sameEmail)) return false;
          if (isAthleticsSport) {
            const existingSubs = Array.isArray(r.selectedSubEvents) ? r.selectedSubEvents.map(s => String(s).trim().toLowerCase()) : [];
            const newSubs = Array.isArray(formData.selectedSubEvents) ? formData.selectedSubEvents.map(s => String(s).trim().toLowerCase()) : [];
            return newSubs.some(ns => existingSubs.includes(ns)) || (newSubs.length === 0 && existingSubs.length === 0);
          }
          return true;
        });
        if (isOfflineDup) {
          setDuplicateError(isAthleticsSport ? `You are already registered for one or more selected Athletics sub-events.` : `You are already registered for ${currentSport.title}.`);
          setIsSubmitting(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        existing.unshift(newReceipt);
        localStorage.setItem('tarang_registrations', JSON.stringify(existing));
      } catch (e) {}

      setUserEvents((prev) => [newReceipt, ...prev.filter(ev => ev.regId !== newReceipt.regId)]);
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
      selectedSubEvents: [],
      agreeTerms: false,
    });
    const req = getTeamRequirements(currentSport, isRelay);
    setTeamPlayers(generateDefaultSlots(req));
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
                {/* Authenticated Athlete Bar (Clean, compact, mobile-friendly) */}
                <div className="p-3 sm:p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-[#0e121c] to-black/80 border border-amber-500/30 flex items-center justify-between gap-3 shadow-md">
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 flex items-center justify-center shrink-0">
                      <UserCheck className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-space font-bold text-white text-xs sm:text-sm truncate">
                          {participantUser.name}
                        </span>
                        <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[9px] font-space font-bold uppercase shrink-0">
                          Verified
                        </span>
                      </div>
                      <p className="text-[11px] sm:text-xs text-neutral-400 font-outfit truncate mt-0.5">
                        <span className="font-mono text-neutral-200">{participantUser.rollNo}</span>
                        <span className="mx-1 text-neutral-600">•</span>
                        <span>{participantUser.department}</span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onNavigateToMyEvents}
                    className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[11px] sm:text-xs font-space font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                  >
                    <Trophy className="w-3.5 h-3.5 text-amber-400" />
                    <span className="hidden min-[380px]:inline">My Passes</span>
                    <span className="min-[380px]:hidden">Passes</span>
                  </button>
                </div>

                {/* Tournament Event Selection Dropdown (Clutter-free on mobile & desktop) */}
                <div className="relative p-3 sm:p-4 rounded-2xl bg-gradient-to-br from-black/80 via-[#0e131f] to-black/80 border border-white/10 shadow-lg space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-space">
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                      <span className="text-neutral-300 uppercase tracking-wider font-bold">
                        Select Tournament Event:
                      </span>
                    </div>
                    <span className="text-[11px] font-mono shrink-0">
                      {userEvents.length > 0 ? (
                        <span className="text-emerald-400 font-semibold">{userEvents.length} Enrolled</span>
                      ) : (
                        <span className="text-neutral-500">12 Events</span>
                      )}
                    </span>
                  </div>

                  {/* Dropdown Trigger Button */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setEventDropdownOpen(!eventDropdownOpen)}
                      className={`w-full p-2.5 sm:p-3.5 rounded-xl border text-left font-space transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                        eventDropdownOpen
                          ? 'border-amber-400 bg-amber-500/10 shadow-[0_0_20px_rgba(255,180,0,0.2)]'
                          : 'border-white/15 bg-black/60 hover:border-amber-400/50 hover:bg-black/80'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 flex items-center justify-center shrink-0">
                          <Trophy className="w-4 h-4 text-amber-400" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-white text-xs sm:text-base tracking-tight truncate">
                              {currentSport.title}
                            </span>
                            <span className="text-[10px] font-space px-2 py-0.5 rounded-md border border-white/10 bg-white/5 text-neutral-300 shrink-0">
                              {currentSport.category}
                            </span>
                            {userEvents.some(ev => (ev.sportTitle || '').trim().toLowerCase() === (currentSport.title || '').trim().toLowerCase()) && (
                              <span className="text-[10px] font-space font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 shrink-0">
                                ✓ Enrolled
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-neutral-400 font-outfit truncate mt-0.5 hidden min-[360px]:block">
                            {currentSport.tagline || currentSport.description?.slice(0, 50)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="hidden sm:inline-block text-[11px] text-amber-400 font-space uppercase tracking-wider font-bold">
                          {eventDropdownOpen ? 'Close' : 'Change Event'}
                        </span>
                        <div className={`w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center transition-transform duration-200 ${eventDropdownOpen ? 'rotate-180 bg-amber-500/20 text-amber-300' : 'text-neutral-400'}`}>
                          <ChevronDown className="w-4 h-4" />
                        </div>
                      </div>
                    </button>

                    {/* Dropdown Menu Overlay / Popover List */}
                    {eventDropdownOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-40"
                          onClick={() => setEventDropdownOpen(false)}
                        />
                        <div className="absolute left-0 right-0 top-full mt-2 z-50 rounded-2xl bg-[#0c101a] border border-amber-500/40 shadow-[0_15px_50px_rgba(0,0,0,0.9)] max-h-80 overflow-y-auto divide-y divide-white/5 backdrop-blur-xl">
                          <div className="p-2.5 bg-black/60 text-[10.5px] font-space text-neutral-400 uppercase tracking-wider flex items-center justify-between sticky top-0 backdrop-blur-md z-10 border-b border-white/10">
                            <span>Select Event From Roster</span>
                            <span className="text-amber-400 font-mono">12 Disciplines</span>
                          </div>
                          {eventsList.map((sport) => {
                            const isSportActive = (currentSport.title || '').toLowerCase() === (sport.title || '').toLowerCase();
                            const isSportReg = userEvents.some(
                              (ev) => (ev.sportTitle || '').trim().toLowerCase() === (sport.title || '').trim().toLowerCase()
                            );
                            return (
                              <button
                                key={sport.id}
                                type="button"
                                onClick={() => {
                                  setSelectedSportName(sport.title);
                                  setAllowReRegister(false);
                                  setDuplicateError('');
                                  setSubmitError('');
                                  setFormData((prev) => ({
                                    ...prev,
                                    selectedSubEvents: [],
                                  }));
                                  setEventDropdownOpen(false);
                                }}
                                className={`w-full p-2.5 sm:p-3 text-left font-space transition-colors flex items-center justify-between gap-2.5 cursor-pointer ${
                                  isSportActive
                                    ? 'bg-amber-500/15 text-white font-bold'
                                    : 'hover:bg-white/5 text-neutral-300'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className={`w-2 h-2 rounded-full shrink-0 ${isSportActive ? 'bg-amber-400' : isSportReg ? 'bg-emerald-400' : 'bg-neutral-600'}`} />
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                      <span className={`text-xs sm:text-sm font-bold truncate ${isSportActive ? 'text-amber-300' : 'text-white'}`}>
                                        {sport.title}
                                      </span>
                                      <span className="text-[10px] text-neutral-400 border border-white/10 px-1.5 py-0.2 rounded font-normal shrink-0">
                                        {sport.category}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  {isSportReg && (
                                    <span className="text-[10px] font-space font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300">
                                      ✓ Enrolled
                                    </span>
                                  )}
                                  {isSportActive && (
                                    <span className="text-amber-400 text-xs font-bold">Selected</span>
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Already Registered Notification Banner */}
                {isAlreadyRegistered && (existingRegistrationForCurrentSport || (isAthleticsSport && userAthleticsRegistrations.length > 0)) && (
                  <div className="p-4 sm:p-6 rounded-3xl bg-gradient-to-r from-emerald-950/60 via-[#0e1713] to-black border-2 border-emerald-500/50 shadow-[0_0_35px_rgba(16,185,129,0.2)] space-y-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0 shadow-lg">
                          <CheckCircle className="w-6 h-6" />
                        </div>
                        <div>
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[10px] font-space font-bold uppercase tracking-wider">
                            Registration Confirmed
                          </span>
                          <h3 className="font-space font-black text-lg sm:text-xl text-white uppercase tracking-tight mt-1">
                            YOU ARE ALREADY REGISTERED FOR {isAthleticsSport ? 'ALL ATHLETICS EVENTS' : currentSport.title.toUpperCase()}
                          </h3>
                        </div>
                      </div>
                      <div className="text-left sm:text-right">
                        <span className="text-[10px] font-space text-neutral-400 uppercase tracking-wider block font-bold">
                          OFFICIAL PASS ID
                        </span>
                        <span className="font-space font-black text-base sm:text-lg text-amber-300 font-mono">
                          {existingRegistrationForCurrentSport?.regId || userAthleticsRegistrations[0]?.regId}
                        </span>
                      </div>
                    </div>

                    <p className="font-outfit text-xs sm:text-sm text-neutral-300 leading-relaxed">
                      {isAthleticsSport ? (
                        <>
                          You have officially registered for all eligible sub-events in <strong>Athletics</strong>. Per festival guidelines, each student cannot re-register for the same event.
                        </>
                      ) : existingRegistrationForCurrentSport?.isTeamGame ? (
                        <>
                          You are already registered for <strong>{currentSport.title}</strong> in team{' '}
                          <span className="text-amber-300 font-bold">"{existingRegistrationForCurrentSport.teamName || 'Your Team'}"</span>. Per festival rules, students can register only once per event.
                        </>
                      ) : (
                        <>
                          Your official athlete entry for <strong>{currentSport.title}</strong> has already been confirmed. Per festival rules, each student can only register once per discipline.
                        </>
                      )}
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          const passToOpen = existingRegistrationForCurrentSport || userAthleticsRegistrations[0];
                          if (passToOpen) {
                            setRegistrationReceipt(passToOpen);
                            setSubmitted(true);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }
                        }}
                        className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-amber-500 hover:from-emerald-400 hover:to-amber-400 text-black font-space font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_20px_rgba(16,185,129,0.3)] cursor-pointer"
                      >
                        <Trophy className="w-4 h-4 text-black" />
                        <span>View My Official Pass</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setAllowReRegister(true);
                          setDuplicateError(null);
                        }}
                        className="px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-space font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
                        title="Unlock form to register another participant or submit a new entry"
                      >
                        <Plus className="w-4 h-4 text-amber-400" />
                        <span>Re-Register / New Entry</span>
                      </button>

                      <button
                        type="button"
                        onClick={onNavigateToMyEvents}
                        className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-neutral-200 hover:text-white font-space text-xs uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        <span>All My Passes &amp; Dashboard</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Athletics Active Sub-Events Enrollment Banner (Clean, mobile-responsive, no color clash) */}
                {isAthleticsSport && !isAlreadyRegistered && userAthleticsRegistrations.length > 0 && (
                  <div className="p-3.5 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-[#0e1614] to-black border border-emerald-500/35 shadow-[0_0_20px_rgba(16,185,129,0.12)] space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
                          <Trophy className="w-4 h-4 text-emerald-400" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] font-space font-bold uppercase tracking-wider text-emerald-300 block">
                            Athletics Enrollment ({userAthleticsRegistrations.length} Active Pass{userAthleticsRegistrations.length > 1 ? 'es' : ''})
                          </span>
                          <h4 className="font-space font-bold text-xs sm:text-sm text-white truncate">
                            You're registered! Additional sub-events are open below.
                          </h4>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={onNavigateToMyEvents}
                        className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-neutral-200 hover:text-white font-space text-[10px] sm:text-[11px] uppercase tracking-wider transition-colors shrink-0 cursor-pointer"
                      >
                        All Passes
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                      {userAthleticsRegistrations.map((reg, idx) => (
                        <button
                          key={reg.regId || idx}
                          type="button"
                          onClick={() => {
                            setRegistrationReceipt(reg);
                            setSubmitted(true);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="w-full p-2.5 rounded-xl bg-black/60 border border-emerald-500/30 hover:border-emerald-400/60 text-left font-space transition-colors cursor-pointer flex items-center justify-between gap-2 shadow-sm"
                          title="Click to view pass"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-bold shrink-0">
                              ✓
                            </span>
                            <div className="min-w-0">
                              <span className="font-bold text-white text-xs block truncate">
                                {Array.isArray(reg.selectedSubEvents) && reg.selectedSubEvents.length > 0 ? reg.selectedSubEvents.join(', ') : 'Athletics Entry'}
                              </span>
                              {reg.isTeamGame && reg.teamName && (
                                <span className="text-[11px] text-emerald-300/80 font-outfit block truncate">
                                  Team: {reg.teamName}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[10px] font-mono text-emerald-300/90 bg-emerald-500/15 px-2 py-0.5 rounded border border-emerald-500/30">
                              {reg.regId}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>

                    <p className="text-[11px] font-outfit text-neutral-400 leading-snug">
                      Per tournament guidelines, athletes can register for multiple distinct track, field, or relay events. Sub-events already registered are locked below.
                    </p>
                  </div>
                )}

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
                        : 'Select Track & Field Events to Compete In:'}
                    </label>
                    <div className="grid grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-2.5">
                      {formData.selectedSubEvents.length === 0 && (
                        <div className="col-span-full text-[11px] font-outfit text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3.5 py-2.5 mb-1 flex items-center gap-2">
                          <span className="font-space font-bold uppercase text-[10px] bg-amber-500/20 border border-amber-500/40 text-amber-300 px-2 py-0.5 rounded shrink-0">REQUIRED</span>
                          <span>Select your sub-category below. Registration cannot be submitted without selecting a sub-category.</span>
                        </div>
                      )}
                      {currentSport.subEvents.map((sub) => {
                        const isChecked = formData.selectedSubEvents.includes(sub);
                        const isMen = sub.toLowerCase().startsWith("men's") || sub.toLowerCase().startsWith("men:");
                        const isWomen = sub.toLowerCase().startsWith("women's") || sub.toLowerCase().startsWith("women:");
                        const hasMens = formData.selectedSubEvents.some(s => s.toLowerCase().startsWith("men's") || s.toLowerCase().startsWith("men:"));
                        const hasWomens = formData.selectedSubEvents.some(s => s.toLowerCase().startsWith("women's") || s.toLowerCase().startsWith("women:"));
                        const relayEvs = currentSport.relaySubEvents || [];
                        const isRelayItem = relayEvs.includes(sub);
                        const hasRelay = currentSport.id === 'athletics' && formData.selectedSubEvents.some(s => relayEvs.includes(s));
                        const hasNonRelay = currentSport.id === 'athletics' && formData.selectedSubEvents.some(s => !relayEvs.includes(s));

                        const isSingle = currentSport.title.toLowerCase().includes('weight') || currentSport.title.toLowerCase().includes('push-up');
                        const isGirlsCat = formData.category?.toLowerCase() === 'girls';

                        const isAlreadyRegisteredSub = isAthleticsSport && registeredAthleticsSubEvents.has(sub.trim());

                        const isLocked = (!isChecked) && (
                          isAlreadyRegisteredSub ||
                          (isSingle
                            ? (isMen && isGirlsCat)
                            : (
                              (isMen && isGirlsCat) ||
                              (isMen && hasWomens) ||
                              (isWomen && hasMens) ||
                              (currentSport.id === 'athletics' && ((isRelayItem && hasNonRelay) || (!isRelayItem && hasRelay)))
                            ))
                        );

                        const lockReason = isAlreadyRegisteredSub
                          ? "Already Registered"
                          : (isMen && isGirlsCat)
                          ? "Locked for Girls category"
                          : (isMen && hasWomens)
                          ? "Women's selected"
                          : (isWomen && hasMens)
                          ? "Men's selected"
                          : (isRelayItem && hasNonRelay)
                          ? "Individual selected"
                          : (hasRelay && !isRelayItem)
                          ? "Relay selected"
                          : null;

                        return (
                          <button
                            key={sub}
                            type="button"
                            disabled={isLocked}
                            onClick={() => !isLocked && handleSubEventToggle(sub)}
                            className={`p-2.5 sm:p-3 rounded-xl border text-left text-xs font-space transition-all flex flex-col justify-between gap-1.5 ${
                              isChecked
                                ? 'border-amber-400 bg-amber-500/15 text-amber-300 font-bold shadow-[0_0_15px_rgba(255,165,0,0.2)] cursor-pointer'
                                : isAlreadyRegisteredSub
                                ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300/90 cursor-not-allowed shadow-[0_0_12px_rgba(16,185,129,0.15)]'
                                : isLocked
                                ? 'border-white/5 bg-black/20 text-neutral-500 opacity-40 cursor-not-allowed'
                                : 'border-white/10 bg-black/40 text-neutral-300 hover:border-white/30 cursor-pointer'
                            }`}
                            title={lockReason || sub}
                          >
                            <div className="flex items-center justify-between gap-2 w-full">
                              <span className="truncate">{sub}</span>
                              <span className={`w-3.5 h-3.5 rounded flex items-center justify-center border text-[10px] shrink-0 ${
                                isChecked
                                  ? 'border-amber-400 bg-amber-400 text-black'
                                  : isAlreadyRegisteredSub
                                  ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-300 font-bold'
                                  : 'border-neutral-500'
                              }`}>
                                {(isChecked || isAlreadyRegisteredSub) && '✓'}
                              </span>
                            </div>
                            {isAlreadyRegisteredSub ? (
                              <span className="text-[9px] text-emerald-400 font-mono tracking-tight font-bold flex items-center gap-1">
                                Registered ✓
                              </span>
                            ) : isLocked && lockReason ? (
                              <span className="text-[9px] text-amber-500/80 font-mono tracking-tight block">
                                Locked: {lockReason}
                              </span>
                            ) : null}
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

              {/* Event Registrations Closed Banner */}
              {!settings.eventRegistration && (
                <div className="p-4 sm:p-5 rounded-2xl bg-red-500/15 border border-red-500/40 flex items-start gap-3 shadow-lg shadow-red-500/10">
                  <div className="w-9 h-9 rounded-xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400 shrink-0 mt-0.5">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-space font-bold text-sm text-red-300 uppercase tracking-wide">
                      Registrations Currently Closed
                    </h3>
                    <p className="font-outfit text-xs text-neutral-300 mt-1 leading-relaxed">
                      Online tournament registrations for sports disciplines are currently paused or closed by the Sports Council.
                    </p>
                  </div>
                </div>
              )}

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
                      onChange={(e) => {
                        const newCat = e.target.value;
                        setFormData((prev) => {
                          let updatedSubs = prev.selectedSubEvents;
                          if (newCat === 'Girls') {
                            updatedSubs = updatedSubs.filter(s => !(s.toLowerCase().startsWith("men's") || s.toLowerCase().startsWith("men:")));
                          }
                          return { ...prev, category: newCat, selectedSubEvents: updatedSubs };
                        });
                      }}
                      className="w-full px-4 py-3 rounded-xl bg-black/70 border border-white/15 text-white focus:border-amber-500 focus:outline-none font-outfit text-sm transition-colors cursor-pointer"
                    >
                      {currentSport.eligibility.some(e => e.toLowerCase() === 'boys') && (
                        <option value="Boys" className="bg-neutral-900 text-white">Boys (Student)</option>
                      )}
                      {currentSport.eligibility.some(e => e.toLowerCase() === 'girls') && (
                        <option value="Girls" className="bg-neutral-900 text-white">Girls (Student)</option>
                      )}
                      {currentSport.eligibility.some(e => e.toLowerCase() === 'faculty') && (
                        <option value="Faculty" className="bg-neutral-900 text-white">Faculty Member</option>
                      )}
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
              {isTeamGame && (() => {
                const currentFilledCount = 1 + (
                  rosterMode === 'slots'
                    ? teamPlayers.filter(p => p.name && p.name.trim().length > 0).length
                    : rosterText.split('\n').map(l => l.trim()).filter(Boolean).length
                );
                const isMinMet = currentFilledCount >= teamReq.minMembers;

                return (
                  <div id="squad-roster-section" className="p-4 sm:p-6 rounded-3xl bg-white/[0.02] border border-amber-500/30 space-y-4 sm:space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h4 className="font-space font-extrabold text-sm text-amber-300 uppercase tracking-wider flex items-center gap-2">
                            <Users className="w-4 h-4 text-amber-400 shrink-0" />
                            <span>2. SQUAD PLAYERS ROSTER (ENTERED BY LEADER)</span>
                          </h4>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-space font-bold uppercase tracking-wider border ${
                            isMinMet
                              ? 'border-emerald-500/40 bg-emerald-500/20 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                              : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                          }`}>
                            {isMinMet
                              ? `✓ Minimum Met: ${currentFilledCount} / ${teamReq.minMembers} Players`
                              : `Squad: ${currentFilledCount} / ${teamReq.minMembers} Min Required (${teamReq.minMembers - currentFilledCount} more needed)`}
                          </span>
                        </div>
                        <p className="font-outfit text-xs text-neutral-400">
                          {teamReq.label}. All squad members will be officially issued tournament passes under this squad.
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

                    {/* Minimum Squad Requirement Alert Notice */}
                    <div className={`p-3 sm:p-3.5 rounded-2xl border text-xs font-outfit flex items-start gap-2.5 transition-all ${
                      isMinMet
                        ? 'border-emerald-500/30 bg-emerald-950/20 text-emerald-200'
                        : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                    }`}>
                      {isMinMet ? (
                        <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-0.5">
                        <span className="font-space font-bold uppercase text-[11px] block tracking-wider text-white">
                          {isMinMet ? 'Squad Size Requirement Satisfied' : 'Minimum Squad Rule Enforced'}
                        </span>
                        <p className="text-neutral-300 text-xs leading-relaxed">
                          {isMinMet
                            ? `You have reached the minimum required squad size of ${teamReq.minMembers} players for ${currentSport.title}. You may add up to ${teamReq.maxMembers} players.`
                            : `Per tournament rules, teams cannot register with fewer than ${teamReq.minMembers} players for ${currentSport.title} (1 Team Leader + at least ${teamReq.minMembers - 1} squad members). Please complete at least ${teamReq.minMembers - currentFilledCount} more squad member slot(s).`}
                        </p>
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
                        {teamPlayers.map((player, idx) => {
                          const hasConflict = rosterRollConflicts.has(idx);
                          const roleTitle = isRelay
                            ? idx === 0
                              ? 'Runner 2'
                              : idx === 1
                              ? 'Runner 3'
                              : 'Runner 4 (Anchor)'
                            : player.role || `Player ${idx + 2}`;

                          return (
                            <div
                              key={idx}
                              className={`p-3 sm:p-3.5 rounded-2xl ${
                                hasConflict
                                  ? 'bg-red-950/30 border-2 border-red-500/80 shadow-[0_0_15px_rgba(239,68,68,0.25)]'
                                  : 'bg-black/40 border border-white/10'
                              } space-y-2.5 group hover:border-amber-500/30 transition-colors`}
                            >
                              {/* Card Header: Slot #, Role label, and Remove button */}
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <span className={`w-6 h-6 rounded-md font-mono text-[11px] font-bold flex items-center justify-center ${
                                    hasConflict ? 'bg-red-500/20 text-red-300 border border-red-500/40' : 'bg-white/5 border border-white/10 text-neutral-400'
                                  }`}>
                                    #{idx + 2}
                                  </span>
                                  <span className={`text-xs font-space font-bold ${hasConflict ? 'text-red-300' : 'text-neutral-300'}`}>
                                    {roleTitle}
                                  </span>
                                  {idx < teamReq.requiredExtra && (
                                    <span className="text-[9px] font-space uppercase tracking-wider px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                      Mandatory
                                    </span>
                                  )}
                                </div>

                                {teamPlayers.length > teamReq.requiredExtra && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemovePlayer(idx)}
                                    className="p-1.5 rounded-lg text-neutral-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                                    title="Remove extra player slot"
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
                                    placeholder={isRelay ? `Runner ${idx + 2} Full Name` : `Player ${idx + 2} Full Name`}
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
                                    className={`w-full px-3.5 py-2.5 rounded-xl bg-black/60 border ${
                                      hasConflict ? 'border-red-500/80 text-red-200' : 'border-white/15 text-white'
                                    } placeholder-neutral-500 focus:border-amber-500 focus:outline-none font-outfit text-xs transition-colors`}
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

                              {/* Duplicate Conflict Warning Notice */}
                              {hasConflict && (
                                <p className="text-xs text-red-400 font-space font-semibold flex items-center gap-1.5 pt-0.5">
                                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                  <span>Duplicate player roll number! This student is already entered in this squad or is the team leader.</span>
                                </p>
                              )}
                            </div>
                          );
                        })}

                        {/* Add Player Slot Button */}
                        {teamPlayers.length < teamReq.maxMembers - 1 ? (
                          <button
                            type="button"
                            onClick={handleAddPlayer}
                            className="w-full py-3 rounded-xl border border-dashed border-amber-500/40 hover:border-amber-400 text-amber-400 hover:text-amber-300 font-space text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 bg-amber-500/5 hover:bg-amber-500/10 transition-all cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                            <span>{isRelay ? 'Add Runner Slot' : 'Add Another Player Slot'}</span>
                          </button>
                        ) : (
                          <p className="text-center text-[11px] font-space text-amber-400/80 uppercase tracking-wider py-1">
                            ✓ Maximum squad capacity reached ({teamReq.maxMembers} total players: Leader + {teamReq.maxMembers - 1} squad members)
                          </p>
                        )}
                      </div>
                    ) : (
                      /* Paste List Textarea */
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="block text-xs font-space tracking-wider uppercase text-neutral-300">
                            Paste Full Squad List (One player per line)
                          </label>
                          <span className={`text-[11px] font-space font-bold ${isMinMet ? 'text-emerald-400' : 'text-amber-400'}`}>
                            {currentFilledCount} / {teamReq.minMembers} Players ({isMinMet ? 'Minimum Met ✓' : `${teamReq.minMembers - currentFilledCount} more needed`})
                          </span>
                        </div>
                        <textarea
                          rows={6}
                          placeholder={"Rahul Sharma (Roll: 23105128002)\nAman Kumar (Roll: 23105128003)\nVivek Singh (Roll: 23105128004)..."}
                          value={rosterText}
                          onChange={(e) => setRosterText(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl bg-black/60 border border-white/15 text-white placeholder-neutral-500 focus:border-amber-500 focus:outline-none font-mono text-xs leading-relaxed"
                        />
                        <p className="text-[11px] font-outfit text-neutral-400">
                          Tip: Paste at least {teamReq.minMembers - 1} squad member names (one per line) plus Leader #1 above to meet the {teamReq.minMembers}-member minimum.
                        </p>
                      </div>
                    )}
                  </div>
                );
              })()}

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
                {isAlreadyRegistered ? (
                  <div className="space-y-2">
                    <button
                      type="button"
                      disabled
                      className="w-full py-4 px-4 rounded-xl font-space font-bold text-xs sm:text-sm tracking-wider uppercase text-neutral-400 bg-neutral-900 border border-neutral-700/80 cursor-not-allowed flex items-center justify-center gap-2.5 shadow-inner"
                    >
                      <Lock className="w-4 h-4 text-amber-500/80 shrink-0" />
                      <span>
                        ALREADY REGISTERED FOR {isAthleticsSport ? 'ALL ATHLETICS EVENTS' : currentSport.title.toUpperCase()} {existingRegistrationForCurrentSport?.regId ? `(PASS: ${existingRegistrationForCurrentSport.regId})` : ''}
                      </span>
                    </button>
                    <p className="text-center text-[11px] font-outfit text-neutral-400">
                      You are already officially enrolled for this event. Click{' '}
                      <button
                        type="button"
                        onClick={() => {
                          const passToShow = existingRegistrationForCurrentSport || userAthleticsRegistrations[0];
                          if (passToShow) {
                            setRegistrationReceipt(passToShow);
                            setSubmitted(true);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }
                        }}
                        className="text-amber-400 underline font-semibold hover:text-amber-300 cursor-pointer"
                      >
                        "View My Official Pass"
                      </button>{' '}
                      to view or print your tournament credential.
                    </p>
                    <div className="pt-1.5 text-center">
                      <button
                        type="button"
                        onClick={() => {
                          setAllowReRegister(true);
                          setDuplicateError(null);
                        }}
                        className="text-xs font-space text-amber-400 hover:text-amber-300 underline font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Submit Another Entry / Re-Register for {currentSport.title}</span>
                      </button>
                    </div>
                  </div>
                ) : !settings.eventRegistration ? (
                  <button
                    type="button"
                    disabled
                    className="w-full py-4 px-4 rounded-xl font-space font-bold text-xs sm:text-sm tracking-wider uppercase text-red-400 bg-neutral-900 border border-red-500/40 flex items-center justify-center gap-2.5 cursor-not-allowed leading-tight text-center opacity-85"
                  >
                    <Lock className="w-4 h-4 text-red-400 shrink-0" />
                    <span>REGISTRATIONS CLOSED BY SPORTS COUNCIL</span>
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitting || rosterRollConflicts.size > 0}
                    className={`w-full py-4 px-4 rounded-xl font-space font-bold text-xs sm:text-sm tracking-wider uppercase text-black bg-amber-400 hover:bg-amber-300 transition-colors flex items-center justify-center gap-2.5 cursor-pointer leading-tight text-center ${
                      isSubmitting || rosterRollConflicts.size > 0 ? 'opacity-60 cursor-not-allowed' : ''
                    }`}
                  >
                    <Flame className="w-4 h-4 text-black shrink-0" />
                    <span>
                      {isSubmitting
                        ? 'RECORDING REGISTRATION...'
                        : isRelay
                        ? `REGISTER 4-RUNNER RELAY TEAM FOR ${currentSport.title.toUpperCase()}`
                        : isTeamGame
                        ? `REGISTER TEAM FOR ${currentSport.title.toUpperCase()}`
                        : `CONFIRM & REGISTER FOR ${currentSport.title.toUpperCase()}`}
                    </span>
                  </button>
                )}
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