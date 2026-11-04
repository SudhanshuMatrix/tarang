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

  const roll = (newRecord.rollNo || '').trim().toLowerCase();
  const em = (newRecord.email || '').trim().toLowerCase();
  const sport = (newRecord.sportTitle || '').trim().toLowerCase();

  if (isSupabaseConfigured) {
    // 1. Duplicate check (only if roll or email is provided)
    if (roll || em) {
      try {
        let dupQuery = supabase
          .from('registrations')
          .select('regId, rollNo, email')
          .ilike('sportTitle', newRecord.sportTitle);

        if (roll && em) {
          dupQuery = dupQuery.or(`rollNo.ilike.${newRecord.rollNo},email.ilike.${newRecord.email}`);
        } else if (roll) {
          dupQuery = dupQuery.ilike('rollNo', newRecord.rollNo);
        } else if (em) {
          dupQuery = dupQuery.ilike('email', newRecord.email);
        }

        const { data: dups } = await dupQuery.limit(1);
        if (dups && dups.length > 0) {
          const err = new Error(`You are already registered for ${newRecord.sportTitle}. Each participant can register only once per event.`);
          err.code = 'DUPLICATE_REGISTRATION';
          throw err;
        }
      } catch (dupErr) {
        if (dupErr.code === 'DUPLICATE_REGISTRATION') throw dupErr;
        // Non-blocking if dup query syntax fails
        console.warn('Supabase duplicate check notice:', dupErr.message);
      }
    }

    // 2. Perform insert into Supabase registrations table
    let insertResult = await supabase.from('registrations').insert([newRecord]).select();
    
    // If SELECT failed (e.g., RLS allows INSERT but not SELECT for public anon key)
    if (insertResult.error) {
      console.warn('Supabase insert with select failed, trying basic insert:', insertResult.error.message);
      const basicInsert = await supabase.from('registrations').insert([newRecord]);
      if (!basicInsert.error) {
        return newRecord;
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
  if (roll || em) {
    const isDuplicate = list.some(r => {
      const sameRoll = roll && r.rollNo && r.rollNo.trim().toLowerCase() === roll;
      const sameEmail = em && r.email && r.email.trim().toLowerCase() === em;
      const sameSport = r.sportTitle && r.sportTitle.trim().toLowerCase() === sport;
      return sameSport && (sameRoll || sameEmail);
    });
    if (isDuplicate) {
      const err = new Error(`You are already registered for ${newRecord.sportTitle}. Each participant can register only once per event.`);
      err.code = 'DUPLICATE_REGISTRATION';
      throw err;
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
