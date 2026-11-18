/**
 * TARANG 4.0 - Database & Supabase Adapter
 * Connects to Supabase PostgreSQL when credentials are set,
 * with fallback to local JSON storage for local offline testing.
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '..', 'server', 'data');
const DATA_FILE = path.join(DATA_DIR, 'registrations.json');
const PARTICIPANTS_FILE = path.join(DATA_DIR, 'participants.json');
const JERSEY_ORDERS_FILE = path.join(DATA_DIR, 'jersey_orders.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');

const DEFAULT_SETTINGS = {
  maintenanceMode: false,
  jerseyPurchase: true,
  eventRegistration: true,
  updatedAt: new Date().toISOString(),
  updatedBy: 'admin'
};

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseKey &&
  !supabaseUrl.includes('your-project') &&
  !supabaseKey.includes('your-anon')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false }
    })
  : null;


// Check real connectivity to PostgreSQL / Supabase
export async function checkDatabaseHealth() {
  if (!isSupabaseConfigured) {
    return {
      connected: false,
      mode: 'local',
      storage: 'Local JSON Storage',
      message: 'SUPABASE_URL or SUPABASE_ANON_KEY not configured in environment.'
    };
  }

  try {
    const { count, error } = await supabase
      .from('registrations')
      .select('regId', { count: 'exact', head: true });

    if (error) {
      return {
        connected: false,
        mode: 'error',
        storage: 'Supabase Error',
        error: error.message || error.details || 'PostgreSQL query failed'
      };
    }

    return {
      connected: true,
      mode: 'supabase',
      storage: 'Supabase PostgreSQL Cloud',
      count: count ?? 0
    };
  } catch (err) {
    return {
      connected: false,
      mode: 'error',
      storage: 'Supabase Error',
      error: err.message || 'Connection failed'
    };
  }
}

// ================= Local File Helpers (Fallback) =================
function getLocalRegistrations() {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (err) {
    console.error('Error reading local registrations:', err);
    return [];
  }
}

function saveLocalRegistrations(data) {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = `${DATA_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmp, DATA_FILE);
    return true;
  } catch (err) {
    console.error('Error saving local registrations:', err);
    return false;
  }
}

function getLocalParticipants() {
  try {
    if (!fs.existsSync(PARTICIPANTS_FILE)) return [];
    return JSON.parse(fs.readFileSync(PARTICIPANTS_FILE, 'utf8'));
  } catch (err) {
    console.error('Error reading local participants:', err);
    return [];
  }
}

function saveLocalParticipants(data) {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = `${PARTICIPANTS_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmp, PARTICIPANTS_FILE);
    return true;
  } catch (err) {
    console.error('Error saving local participants:', err);
    return false;
  }
}

function getLocalJerseyOrders() {
  try {
    if (!fs.existsSync(JERSEY_ORDERS_FILE)) return [];
    return JSON.parse(fs.readFileSync(JERSEY_ORDERS_FILE, 'utf8'));
  } catch (err) {
    console.error('Error reading local jersey orders:', err);
    return [];
  }
}

function saveLocalJerseyOrders(data) {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = `${JERSEY_ORDERS_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmp, JERSEY_ORDERS_FILE);
    return true;
  } catch (err) {
    console.error('Error saving local jersey orders:', err);
    return false;
  }
}

function getLocalSettings() {
  try {
    if (!fs.existsSync(SETTINGS_FILE)) {
      return { ...DEFAULT_SETTINGS };
    }
    const data = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'));
    return {
      maintenanceMode: Boolean(data.maintenanceMode),
      jerseyPurchase: data.jerseyPurchase !== false,
      eventRegistration: data.eventRegistration !== false,
      updatedAt: data.updatedAt || new Date().toISOString(),
      updatedBy: data.updatedBy || 'admin'
    };
  } catch (err) {
    console.error('Error reading local settings:', err);
    return { ...DEFAULT_SETTINGS };
  }
}

function saveLocalSettings(data) {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = `${SETTINGS_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmp, SETTINGS_FILE);
    return true;
  } catch (err) {
    console.error('Error saving local settings:', err);
    return false;
  }
}

export async function getSiteSettings() {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .eq('id', 'global')
        .maybeSingle();

      if (!error && data) {
        return {
          maintenanceMode: Boolean(data.maintenanceMode),
          jerseyPurchase: data.jerseyPurchase !== false,
          eventRegistration: data.eventRegistration !== false,
          updatedAt: data.updatedAt || new Date().toISOString(),
          updatedBy: data.updatedBy || 'admin'
        };
      }
    } catch (err) {
      console.warn('Supabase getSiteSettings failed, using local fallback:', err.message);
    }
  }
  return getLocalSettings();
}

export async function updateSiteSettings(patch) {
  const current = await getSiteSettings();
  const updated = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString()
  };

  // Always save locally
  saveLocalSettings(updated);

  if (isSupabaseConfigured) {
    try {
      const { error } = await supabase
        .from('site_settings')
        .upsert({
          id: 'global',
          maintenanceMode: updated.maintenanceMode,
          jerseyPurchase: updated.jerseyPurchase,
          eventRegistration: updated.eventRegistration,
          updatedAt: updated.updatedAt,
          updatedBy: updated.updatedBy || 'admin'
        });

      if (error) {
        console.warn('Supabase updateSiteSettings upsert warning:', error.message);
      }
    } catch (err) {
      console.warn('Supabase updateSiteSettings failed:', err.message);
    }
  }

  return updated;
}

// ================= Duplicate Check Helper =================
export function checkDuplicateRegistration(newRecord, existingRegistrations) {
  const roll = (newRecord.rollNo || '').trim().toLowerCase();
  const em = (newRecord.email || '').trim().toLowerCase();
  const sport = (newRecord.sportTitle || '').trim().toLowerCase();
  const isTeam = Boolean(newRecord.isTeamGame);
  const isAthletics = sport.includes('athletic');
  const newSubs = Array.isArray(newRecord.selectedSubEvents)
    ? newRecord.selectedSubEvents.map(s => String(s).trim().toLowerCase()).filter(Boolean)
    : [];

  // 1. Check intra-roster duplicates (within the newly submitted squad)
  const roster = Array.isArray(newRecord.compiledRoster) ? newRecord.compiledRoster : [];
  const rosterRolls = [];

  for (const player of roster) {
    const pRoll = (player && player.rollNo ? String(player.rollNo) : '').trim().toLowerCase();
    if (pRoll && pRoll !== 'n/a' && pRoll !== 'included') {
      if (roll && pRoll === roll && !player.isLeader) {
        const err = new Error(`Team Leader roll number (${newRecord.rollNo}) cannot be entered as a squad member. The leader is already player #1.`);
        err.code = 'DUPLICATE_REGISTRATION';
        err.status = 409;
        throw err;
      }
      if (rosterRolls.includes(pRoll)) {
        const pName = player.name || pRoll;
        const err = new Error(`Duplicate roll number "${player.rollNo}" (${pName}) found in squad roster. Each player can only be listed once.`);
        err.code = 'DUPLICATE_REGISTRATION';
        err.status = 409;
        throw err;
      }
      rosterRolls.push(pRoll);
    }
  }

  // 2. Check against all existing registrations for this sport
  if (!Array.isArray(existingRegistrations) || existingRegistrations.length === 0) {
    return;
  }

  for (const existing of existingRegistrations) {
    const existingSport = (existing.sportTitle || '').trim().toLowerCase();
    if (existingSport !== sport) continue;

    const existingRoll = (existing.rollNo || '').trim().toLowerCase();
    const existingEmail = (existing.email || '').trim().toLowerCase();
    const existingRoster = Array.isArray(existing.compiledRoster) ? existing.compiledRoster : [];
    const existingSubs = Array.isArray(existing.selectedSubEvents)
      ? existing.selectedSubEvents.map(s => String(s).trim().toLowerCase()).filter(Boolean)
      : [];

    // Calculate sub-event overlap for Athletics
    const overlapping = isAthletics ? newSubs.filter(ns => existingSubs.includes(ns)) : [];
    const hasAthleticsOverlap = isAthletics && (overlapping.length > 0 || (newSubs.length === 0 && existingSubs.length === 0));

    // Check if the primary applicant is already registered
    const isPrimaryRollMatch = roll && existingRoll && roll === existingRoll;
    const isPrimaryEmailMatch = em && existingEmail && em === existingEmail;
    const rosterMatchForPrimary = roll && existingRoster.find(
      p => p && p.rollNo && String(p.rollNo).trim().toLowerCase() === roll
    );

    const isPrimaryMatch = isPrimaryRollMatch || isPrimaryEmailMatch || rosterMatchForPrimary;

    if (isPrimaryMatch) {
      if (isAthletics) {
        // Athletics: allows multiple distinct sub-events (indi and relay). Blocks ONLY if same sub-event is already entered.
        if (hasAthleticsOverlap) {
          const overlapNames = overlapping.length > 0 ? ` for ${overlapping.join(', ')}` : '';
          const teamContext = existing.isTeamGame ? ` in team "${existing.teamName || 'Existing Squad'}"` : '';
          const passInfo = existing.regId ? ` (Pass ID: ${existing.regId})` : '';
          const err = new Error(
            `You are already registered${overlapNames}${teamContext}${passInfo}. You can register for other Athletics sub-events, but cannot re-register for the same sub-event.`
          );
          err.code = 'DUPLICATE_REGISTRATION';
          err.status = 409;
          err.existingPass = existing;
          throw err;
        }
      } else {
        const teamContext = existing.isTeamGame ? ` in team "${existing.teamName || 'Existing Squad'}"` : '';
        const passInfo = existing.regId ? ` (Pass ID: ${existing.regId})` : '';
        const err = new Error(
          `You are already registered for ${newRecord.sportTitle}${teamContext}${passInfo}. Each participant can register only once per event.`
        );
        err.code = 'DUPLICATE_REGISTRATION';
        err.status = 409;
        err.existingPass = existing;
        throw err;
      }
    }

    // If new submission is a team with squad members, check if any squad member is already registered
    if (isTeam && rosterRolls.length > 0) {
      for (const pRoll of rosterRolls) {
        const isRosterPlayerLeaderMatch = existingRoll && pRoll === existingRoll;
        const rosterMatchInExisting = existingRoster.find(
          p => p && p.rollNo && String(p.rollNo).trim().toLowerCase() === pRoll
        );

        if (isRosterPlayerLeaderMatch || rosterMatchInExisting) {
          const matchedPlayer = roster.find(p => p && p.rollNo && String(p.rollNo).trim().toLowerCase() === pRoll);
          const playerName = matchedPlayer ? matchedPlayer.name : 'Squad player';
          const teamContext = existing.isTeamGame ? ` in team "${existing.teamName || 'Existing Squad'}"` : '';
          const passInfo = existing.regId ? ` (Pass ID: ${existing.regId})` : '';

          if (isAthletics) {
            // In Athletics relay teams, squad members cannot be re-entered in the SAME relay sub-event,
            // but can participate in other Athletics sub-events (e.g. 100m individual sprint).
            if (hasAthleticsOverlap) {
              const overlapNames = overlapping.length > 0 ? ` for ${overlapping.join(', ')}` : '';
              const err = new Error(
                `Squad player "${playerName}" (Roll: ${matchedPlayer?.rollNo || pRoll}) is already registered${overlapNames}${teamContext}${passInfo}. Each participant can be registered only once per sub-event.`
              );
              err.code = 'DUPLICATE_REGISTRATION';
              err.status = 409;
              err.existingPass = existing;
              throw err;
            }
          } else {
            const err = new Error(
              `Squad player "${playerName}" (Roll: ${matchedPlayer?.rollNo || pRoll}) is already registered for ${newRecord.sportTitle}${teamContext}${passInfo}. Each participant can be registered only once per event.`
            );
            err.code = 'DUPLICATE_REGISTRATION';
            err.status = 409;
            err.existingPass = existing;
            throw err;
          }
        }
      }
    }
  }
}

// ================= Registrations Operations =================
export async function getRegistrations({ sport, category, department, search } = {}) {
  if (isSupabaseConfigured) {
    let query = supabase.from('registrations').select('*').order('createdAt', { ascending: false });

    if (sport && sport !== 'ALL') {
      query = query.ilike('sportTitle', sport);
    }
    if (category && category !== 'ALL') {
      query = query.ilike('category', category);
    }
    if (department && department !== 'ALL') {
      query = query.ilike('department', `%${department}%`);
    }

    const { data, error } = await query;
    if (error) {
      console.error('Supabase getRegistrations error:', error);
      throw error;
    }

    let results = data || [];
    if (search) {
      const q = search.toLowerCase();
      results = results.filter(r =>
        (r.name && r.name.toLowerCase().includes(q)) ||
        (r.rollNo && r.rollNo.toLowerCase().includes(q)) ||
        (r.regId && r.regId.toLowerCase().includes(q)) ||
        (r.teamName && r.teamName.toLowerCase().includes(q)) ||
        (r.email && r.email.toLowerCase().includes(q)) ||
        (r.phone && r.phone.includes(q))
      );
    }
    return results;
  }

  // Local JSON fallback
  let list = getLocalRegistrations();
  if (sport && sport !== 'ALL') {
    list = list.filter(r => r.sportTitle && r.sportTitle.toLowerCase() === sport.toLowerCase());
  }
  if (category && category !== 'ALL') {
    list = list.filter(r => r.category && r.category.toLowerCase() === category.toLowerCase());
  }
  if (department && department !== 'ALL') {
    list = list.filter(r => r.department && r.department.toLowerCase().includes(department.toLowerCase()));
  }
  if (search) {
    const q = search.toLowerCase();
    list = list.filter(r =>
      (r.name && r.name.toLowerCase().includes(q)) ||
      (r.rollNo && r.rollNo.toLowerCase().includes(q)) ||
      (r.regId && r.regId.toLowerCase().includes(q)) ||
      (r.teamName && r.teamName.toLowerCase().includes(q)) ||
      (r.email && r.email.toLowerCase().includes(q)) ||
      (r.phone && r.phone.includes(q))
    );
  }
  return list;
}

export async function addRegistration(payload) {
  const newRecord = {
    regId: payload.regId || `TRNG-${Math.floor(100000 + Math.random() * 900000)}`,
    timestamp: payload.timestamp || new Date().toLocaleString(),
    createdAt: new Date().toISOString(),
    sportTitle: payload.sportTitle,
    category: payload.category || 'Boys',
    isTeamGame: Boolean(payload.isTeamGame),
    teamName: payload.teamName || '',
    name: payload.name,
    rollNo: payload.rollNo || '',
    department: payload.department || 'General',
    year: payload.year || '1st Year',
    email: payload.email || '',
    phone: payload.phone || '',
    venue: payload.venue || 'Campus Grounds',
    teamSize: payload.teamSize || 'Individual',
    shirtSize: payload.shirtSize || 'L',
    compiledRoster: Array.isArray(payload.compiledRoster) ? payload.compiledRoster : [],
    selectedSubEvents: Array.isArray(payload.selectedSubEvents) ? payload.selectedSubEvents : []
  };

  // Enforce minimum squad members for team games
  if (newRecord.isTeamGame) {
    const sportLower = (newRecord.sportTitle || '').toLowerCase();
    const isRelay = Array.isArray(newRecord.selectedSubEvents) && newRecord.selectedSubEvents.some(s => s.toLowerCase().includes('relay'));
    let minRequired = 2;
    if (isRelay) minRequired = 4;
    else if (sportLower.includes('cricket')) minRequired = 11;
    else if (sportLower.includes('volleyball')) minRequired = 6;
    else if (sportLower.includes('kabaddi')) minRequired = 7;
    else if (sportLower.includes('tug of war')) minRequired = 8;
    else if (sportLower.includes('basketball')) minRequired = 5;
    else if (sportLower.includes('badminton') || sportLower.includes('table tennis')) minRequired = 3;

    if (!newRecord.teamName || !newRecord.teamName.trim()) {
      const err = new Error('Official Team Name is required for team game registration.');
      err.status = 400;
      throw err;
    }

    const currentCount = newRecord.compiledRoster.length;
    if (currentCount < minRequired) {
      const err = new Error(
        `Insufficient team members for ${newRecord.sportTitle}! A minimum of ${minRequired} squad members is required (Leader + ${minRequired - 1} squad members). Your team currently has only ${currentCount} member${currentCount === 1 ? '' : 's'}.`
      );
      err.status = 400;
      throw err;
    }
  }

  if (isSupabaseConfigured) {
    // 1. Comprehensive duplicate check in Supabase
    try {
      const { data: sportRegs, error: fetchErr } = await supabase
        .from('registrations')
        .select('*')
        .ilike('sportTitle', newRecord.sportTitle.trim());

      if (!fetchErr && Array.isArray(sportRegs)) {
        checkDuplicateRegistration(newRecord, sportRegs);
      }
    } catch (dupErr) {
      if (dupErr.code === 'DUPLICATE_REGISTRATION') throw dupErr;
      console.warn('Supabase duplicate check query warning:', dupErr.message);
    }

    // 2. Perform insert into Supabase registrations table
    const isAthletics = (newRecord.sportTitle || '').trim().toLowerCase().includes('athletic');
    let insertResult = await supabase.from('registrations').insert([newRecord]).select();
    
    // Check for PostgreSQL unique constraint violation (error code 23505)
    if (insertResult.error) {
      if (
        insertResult.error.code === '23505' ||
        insertResult.error.message?.toLowerCase().includes('duplicate key') ||
        insertResult.error.message?.toLowerCase().includes('unique constraint')
      ) {
        // If Athletics, student can register in both Relay and Solo sub-events.
        // If database unique constraint on (sportTitle, rollNo) triggers, seamlessly merge into the participant's existing pass!
        if (isAthletics && newRecord.rollNo) {
          try {
            const { data: existingRows } = await supabase
              .from('registrations')
              .select('*')
              .ilike('sportTitle', newRecord.sportTitle.trim())
              .ilike('rollNo', newRecord.rollNo.trim());

            const existingRec = existingRows && existingRows[0];
            if (existingRec) {
              const prevSubs = Array.isArray(existingRec.selectedSubEvents) ? existingRec.selectedSubEvents : [];
              const mergedSubs = Array.from(new Set([...prevSubs, ...newRecord.selectedSubEvents]));
              const isTeam = Boolean(existingRec.isTeamGame || newRecord.isTeamGame);
              const teamName = existingRec.teamName || newRecord.teamName || '';
              const compiledRoster = (Array.isArray(existingRec.compiledRoster) && existingRec.compiledRoster.length > 0)
                ? existingRec.compiledRoster
                : (newRecord.compiledRoster || []);

              const updatePayload = {
                selectedSubEvents: mergedSubs,
                isTeamGame: isTeam,
                teamName,
                compiledRoster
              };

              const { data: updatedRows, error: updateErr } = await supabase
                .from('registrations')
                .update(updatePayload)
                .eq('regId', existingRec.regId)
                .select();

              if (!updateErr && updatedRows && updatedRows[0]) {
                return updatedRows[0];
              }
              return { ...existingRec, ...updatePayload };
            }
          } catch (mergeErr) {
            console.warn('Athletics auto-merge on 23505 error:', mergeErr);
          }
        }

        const err = new Error(
          `You are already registered for ${newRecord.sportTitle}. Each participant can register only once per event.`
        );
        err.code = 'DUPLICATE_REGISTRATION';
        err.status = 409;
        throw err;
      }

      // If SELECT failed (e.g., RLS allows INSERT but not SELECT for public anon key)
      console.warn('Supabase insert with select failed, trying basic insert:', insertResult.error.message);
      const basicInsert = await supabase.from('registrations').insert([newRecord]);
      if (!basicInsert.error) {
        return newRecord;
      }

      // If Postgres unique violation on basicInsert
      if (
        basicInsert.error?.code === '23505' ||
        basicInsert.error?.message?.toLowerCase().includes('duplicate key') ||
        basicInsert.error?.message?.toLowerCase().includes('unique constraint')
      ) {
        if (isAthletics && newRecord.rollNo) {
          try {
            const { data: existingRows } = await supabase
              .from('registrations')
              .select('*')
              .ilike('sportTitle', newRecord.sportTitle.trim())
              .ilike('rollNo', newRecord.rollNo.trim());

            const existingRec = existingRows && existingRows[0];
            if (existingRec) {
              const prevSubs = Array.isArray(existingRec.selectedSubEvents) ? existingRec.selectedSubEvents : [];
              const mergedSubs = Array.from(new Set([...prevSubs, ...newRecord.selectedSubEvents]));
              const isTeam = Boolean(existingRec.isTeamGame || newRecord.isTeamGame);
              const teamName = existingRec.teamName || newRecord.teamName || '';
              const compiledRoster = (Array.isArray(existingRec.compiledRoster) && existingRec.compiledRoster.length > 0)
                ? existingRec.compiledRoster
                : (newRecord.compiledRoster || []);

              const updatePayload = {
                selectedSubEvents: mergedSubs,
                isTeamGame: isTeam,
                teamName,
                compiledRoster
              };

              await supabase
                .from('registrations')
                .update(updatePayload)
                .eq('regId', existingRec.regId);

              return { ...existingRec, ...updatePayload };
            }
          } catch (mergeErr) {
            console.warn('Athletics basicInsert auto-merge on 23505 error:', mergeErr);
          }
        }

        const err = new Error(
          `You are already registered for ${newRecord.sportTitle}. Each participant can register only once per event.`
        );
        err.code = 'DUPLICATE_REGISTRATION';
        err.status = 409;
        throw err;
      }

      // If column mismatch (e.g. older schema missing shirtSize)
      if (basicInsert.error.message?.includes('shirtSize') || basicInsert.error.message?.includes('column')) {
        console.warn('Retrying insert without shirtSize column...');
        const copyWithoutShirt = { ...newRecord };
        delete copyWithoutShirt.shirtSize;
        const retry = await supabase.from('registrations').insert([copyWithoutShirt]);
        if (!retry.error) {
          return newRecord;
        }
      }

      console.error('Supabase addRegistration error details:', basicInsert.error);
      const customErr = new Error(`PostgreSQL error: ${basicInsert.error.message || 'Database insert failed'}`);
      customErr.details = basicInsert.error;
      throw customErr;
    }

    return (insertResult.data && insertResult.data[0]) || newRecord;
  }

  // Local JSON duplicate check
  const list = getLocalRegistrations();
  checkDuplicateRegistration(newRecord, list);

  if (isAthletics && newRecord.rollNo) {
    const existingIdx = list.findIndex(r =>
      (r.sportTitle || '').trim().toLowerCase().includes('athletic') &&
      r.rollNo && r.rollNo.trim().toLowerCase() === newRecord.rollNo.trim().toLowerCase()
    );
    if (existingIdx !== -1) {
      const existingRec = list[existingIdx];
      const prevSubs = Array.isArray(existingRec.selectedSubEvents) ? existingRec.selectedSubEvents : [];
      const mergedSubs = Array.from(new Set([...prevSubs, ...newRecord.selectedSubEvents]));
      list[existingIdx] = {
        ...existingRec,
        selectedSubEvents: mergedSubs,
        isTeamGame: Boolean(existingRec.isTeamGame || newRecord.isTeamGame),
        teamName: existingRec.teamName || newRecord.teamName || '',
        compiledRoster: (Array.isArray(existingRec.compiledRoster) && existingRec.compiledRoster.length > 0)
          ? existingRec.compiledRoster
          : (newRecord.compiledRoster || [])
      };
      saveLocalRegistrations(list);
      return list[existingIdx];
    }
  }

  list.unshift(newRecord);
  saveLocalRegistrations(list);
  return newRecord;
}

export async function deleteRegistration(regId) {
  if (isSupabaseConfigured) {
    const { error } = await supabase
      .from('registrations')
      .delete()
      .eq('regId', regId);

    if (error) {
      console.error('Supabase deleteRegistration error:', error);
      throw error;
    }
    return true;
  }

  let list = getLocalRegistrations();
  const initLen = list.length;
  list = list.filter(r => r.regId !== regId && r._id !== regId);
  if (list.length === initLen) return false;
  saveLocalRegistrations(list);
  return true;
}

// ================= Participant Accounts =================
export async function createParticipantAccount(payload) {
  const { name, rollNo, department, year, email, phone, password } = payload;

  const newParticipant = {
    id: 'PRT-' + Date.now().toString(36).toUpperCase(),
    name,
    rollNo,
    department: department || 'CSE',
    year: year || '1st Year',
    email: email || '',
    phone: phone || '',
    password,
    createdAt: new Date().toISOString()
  };

  if (isSupabaseConfigured) {
    // Check if rollNo or email exists
    let query = supabase.from('participants').select('*');
    if (email) {
      query = query.or(`rollNo.ilike.${rollNo},email.ilike.${email}`);
    } else {
      query = query.ilike('rollNo', rollNo);
    }

    const { data: existing } = await query.maybeSingle();
    if (existing) {
      const err = new Error('An account with this Roll Number or Email already exists. Please log in.');
      err.status = 409;
      throw err;
    }

    const { data, error } = await supabase.from('participants').insert([newParticipant]).select().single();
    if (error) throw error;
    const sanitized = { ...(data || newParticipant) };
    delete sanitized.password;
    return sanitized;
  }

  const participants = getLocalParticipants();
  const existing = participants.find(
    p => (p.rollNo && p.rollNo.toLowerCase() === rollNo.toLowerCase()) ||
         (email && p.email && p.email.toLowerCase() === email.toLowerCase())
  );
  if (existing) {
    const err = new Error('An account with this Roll Number or Email already exists. Please log in.');
    err.status = 409;
    throw err;
  }

  participants.push(newParticipant);
  saveLocalParticipants(participants);
  const sanitized = { ...newParticipant };
  delete sanitized.password;
  return sanitized;
}

export async function loginParticipantAccount(identifier, password) {
  const idLower = identifier.trim().toLowerCase();

  if (isSupabaseConfigured) {
    const { data: user, error } = await supabase
      .from('participants')
      .select('*')
      .or(`rollNo.ilike.${identifier.trim()},email.ilike.${identifier.trim()}`)
      .maybeSingle();

    if (error || !user || user.password !== password) {
      const err = new Error('Invalid Roll Number / Email or Password');
      err.status = 401;
      throw err;
    }

    const sanitized = { ...user };
    delete sanitized.password;
    return sanitized;
  }

  const participants = getLocalParticipants();
  const user = participants.find(
    p => (p.rollNo && p.rollNo.trim().toLowerCase() === idLower) ||
         (p.email && p.email.trim().toLowerCase() === idLower)
  );

  if (!user || user.password !== password) {
    const err = new Error('Invalid Roll Number / Email or Password');
    err.status = 401;
    throw err;
  }

  const sanitized = { ...user };
  delete sanitized.password;
  return sanitized;
}

export async function getParticipantEvents(rollNo, email) {
  const roll = (rollNo || '').trim().toLowerCase();
  const em = (email || '').trim().toLowerCase();

  let allRegistrations = [];
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('registrations').select('*');
    if (error) throw error;
    allRegistrations = data || [];
  } else {
    allRegistrations = getLocalRegistrations();
  }

  const myEvents = allRegistrations.filter(r => {
    const matchRoll = roll && r.rollNo && r.rollNo.trim().toLowerCase() === roll;
    const matchEmail = em && r.email && r.email.trim().toLowerCase() === em;
    const matchRoster = roll && Array.isArray(r.compiledRoster) && r.compiledRoster.some(
      p => p.rollNo && p.rollNo.trim().toLowerCase() === roll
    );
    return matchRoll || matchEmail || matchRoster;
  });

  return myEvents;
}

// ================= Official Jersey Orders =================
export async function getJerseyOrders({ status, category, department, size, search } = {}) {
  if (isSupabaseConfigured) {
    try {
      let query = supabase
        .from('jersey_orders')
        .select('*')
        .order('createdAt', { ascending: false });

      if (status && status !== 'ALL') {
        query = query.eq('paymentStatus', status);
      }
      if (category && category !== 'ALL') {
        query = query.ilike('category', `%${category}%`);
      }
      if (department && department !== 'ALL') {
        query = query.ilike('department', `%${department}%`);
      }
      if (size && size !== 'ALL') {
        query = query.eq('jerseySize', size.toUpperCase());
      }

      const { data, error } = await query;
      if (error) {
        console.warn('Supabase fetch jersey_orders warning, falling back to local:', error.message);
      } else if (Array.isArray(data)) {
        let results = data;
        if (search) {
          const q = search.toLowerCase();
          results = results.filter(r =>
            (r.name && r.name.toLowerCase().includes(q)) ||
            (r.rollNo && r.rollNo.toLowerCase().includes(q)) ||
            (r.orderId && r.orderId.toLowerCase().includes(q)) ||
            (r.transactionId && r.transactionId.toLowerCase().includes(q)) ||
            (r.jerseyName && r.jerseyName.toLowerCase().includes(q)) ||
            (r.phone && r.phone.includes(q)) ||
            (r.email && r.email.toLowerCase().includes(q))
          );
        }
        return results;
      }
    } catch (err) {
      console.warn('Supabase getJerseyOrders failed:', err.message);
    }
  }

  // Local JSON fallback
  let list = getLocalJerseyOrders();
  if (status && status !== 'ALL') {
    list = list.filter(r => r.paymentStatus && r.paymentStatus.toLowerCase() === status.toLowerCase());
  }
  if (category && category !== 'ALL') {
    list = list.filter(r => r.category && r.category.toLowerCase().includes(category.toLowerCase()));
  }
  if (department && department !== 'ALL') {
    list = list.filter(r => r.department && r.department.toLowerCase().includes(department.toLowerCase()));
  }
  if (size && size !== 'ALL') {
    list = list.filter(r => r.jerseySize && r.jerseySize.toUpperCase() === size.toUpperCase());
  }
  if (search) {
    const q = search.toLowerCase();
    list = list.filter(r =>
      (r.name && r.name.toLowerCase().includes(q)) ||
      (r.rollNo && r.rollNo.toLowerCase().includes(q)) ||
      (r.orderId && r.orderId.toLowerCase().includes(q)) ||
      (r.transactionId && r.transactionId.toLowerCase().includes(q)) ||
      (r.jerseyName && r.jerseyName.toLowerCase().includes(q)) ||
      (r.phone && r.phone.includes(q)) ||
      (r.email && r.email.toLowerCase().includes(q))
    );
  }
  return list;
}

export async function addJerseyOrder(payload) {
  if (!payload.name || !payload.rollNo || !payload.transactionId) {
    const err = new Error('Name, College Roll Number, and Payment Transaction ID are required');
    err.status = 400;
    throw err;
  }

  const txnId = (payload.transactionId || '').trim();

  const now = new Date();
  const istDefaultTimestamp = now.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  }) + ' (IST)';

  const newOrder = {
    orderId: payload.orderId || `JRSY-${Math.floor(100000 + Math.random() * 900000)}`,
    timestamp: payload.timestamp || istDefaultTimestamp,
    createdAt: payload.createdAt || now.toISOString(),
    name: payload.name.trim(),
    rollNo: (payload.rollNo || '').trim(),
    department: payload.department || 'General',
    category: payload.category || 'Boys',
    year: payload.year || '1st Year',
    phone: (payload.phone || '').trim(),
    email: (payload.email || '').trim(),
    jerseySize: (payload.jerseySize || 'L').toUpperCase(),
    jerseyName: (payload.jerseyName || '').trim().toUpperCase(),
    jerseyNumber: String(payload.jerseyNumber || '').trim(),
    transactionId: txnId,
    paymentApp: payload.paymentApp || 'PhonePe',
    screenshotUrl: payload.screenshotUrl || '',
    amount: Number(payload.amount) || 399,
    paymentStatus: payload.paymentStatus || 'Pending',
    verificationNote: payload.verificationNote || '',
    verifiedBy: '',
    verifiedAt: null
  };

  if (isSupabaseConfigured) {
    try {
      // 1. Check duplicate transaction ID
      const { data: existingTxn } = await supabase
        .from('jersey_orders')
        .select('orderId, transactionId')
        .ilike('transactionId', txnId)
        .maybeSingle();

      if (existingTxn) {
        const err = new Error(`Transaction ID "${txnId}" has already been submitted for Order ${existingTxn.orderId}. Please check your transaction details.`);
        err.code = 'DUPLICATE_TRANSACTION';
        err.status = 409;
        throw err;
      }

      const { data, error } = await supabase.from('jersey_orders').insert([newOrder]).select().single();
      if (!error && data) {
        return data;
      }
      if (error) {
        if (error.code === '23505' || error.message?.toLowerCase().includes('unique') || error.message?.toLowerCase().includes('duplicate')) {
          const err = new Error(`Transaction ID "${txnId}" has already been submitted. Please check your transaction details.`);
          err.code = 'DUPLICATE_TRANSACTION';
          err.status = 409;
          throw err;
        }
        console.warn('Supabase insert jersey_orders failed, trying local fallback:', error.message);
      }
    } catch (dbErr) {
      if (dbErr.code === 'DUPLICATE_TRANSACTION' || dbErr.status === 409) throw dbErr;
      console.warn('Supabase jersey order warning:', dbErr.message);
    }
  }

  // Local fallback
  const list = getLocalJerseyOrders();
  const dup = list.find(o => o.transactionId && o.transactionId.trim().toLowerCase() === txnId.toLowerCase());
  if (dup) {
    const err = new Error(`Transaction ID "${txnId}" has already been submitted for Order ${dup.orderId}.`);
    err.code = 'DUPLICATE_TRANSACTION';
    err.status = 409;
    throw err;
  }

  list.unshift(newOrder);
  saveLocalJerseyOrders(list);
  return newOrder;
}

export async function updateJerseyOrderStatus(orderId, updateData = {}) {
  const { paymentStatus, verificationNote, verifiedBy } = updateData;

  const patch = {
    paymentStatus: paymentStatus || 'Pending',
    verificationNote: verificationNote !== undefined ? verificationNote : '',
    verifiedBy: verifiedBy || 'Admin Desk',
    verifiedAt: new Date().toISOString()
  };

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('jersey_orders')
        .update(patch)
        .eq('orderId', orderId)
        .select()
        .single();

      if (!error && data) return data;
    } catch (err) {
      console.warn('Supabase updateJerseyOrderStatus failed:', err.message);
    }
  }

  // Local fallback
  const list = getLocalJerseyOrders();
  const idx = list.findIndex(o => o.orderId === orderId);
  if (idx !== -1) {
    list[idx] = { ...list[idx], ...patch };
    saveLocalJerseyOrders(list);
    return list[idx];
  }
  return null;
}

export async function deleteJerseyOrder(orderId) {
  if (isSupabaseConfigured) {
    try {
      const { error } = await supabase
        .from('jersey_orders')
        .delete()
        .eq('orderId', orderId);

      if (!error) return true;
    } catch (err) {
      console.warn('Supabase deleteJerseyOrder failed:', err.message);
    }
  }

  let list = getLocalJerseyOrders();
  const initLen = list.length;
  list = list.filter(o => o.orderId !== orderId);
  if (list.length === initLen) return false;
  saveLocalJerseyOrders(list);
  return true;
}
