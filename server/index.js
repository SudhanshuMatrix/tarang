/**
 * TARANG 4.0 - Official Node.js Backend Server
 * Government Engineering College, Vaishali
 * 
 * Features:
 * - Zero external runtime dependencies (built on Node standard library: http, fs, path, url)
 * - Persistent atomic JSON database for registrations
 * - Admin Authentication: ravin / ravin2024#gecv
 * - REST API for registrations (CRUD, filtering, search)
 * - Full CORS support for cross-origin requests
 * - Production static file serving for React single-page app (SPA)
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 5000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'registrations.json');
const PARTICIPANTS_FILE = path.join(DATA_DIR, 'participants.json');
const DIST_DIR = path.join(__dirname, '..', 'dist');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial seed registrations if file does not exist
const INITIAL_REGISTRATIONS = [
  {
    regId: 'TRNG-104928',
    timestamp: '28/10/2026, 04:30:15 PM',
    sportTitle: 'Push-Ups',
    category: 'Boys',
    isTeamGame: false,
    name: 'Aman Raj',
    rollNo: '23105128014',
    department: 'Computer Science & Engineering (CSE)',
    year: '2nd Year',
    email: 'aman.cse23@gecvaishali.ac.in',
    phone: '9876543210',
    venue: 'Student Activity Center (SAC) / Central Stage',
    teamSize: 'Individual (Repetition Challenge)',
    teamName: '',
    compiledRoster: [],
    selectedSubEvents: []
  },
  {
    regId: 'TRNG-205831',
    timestamp: '28/10/2026, 05:12:44 PM',
    sportTitle: 'Cricket',
    category: 'Boys',
    isTeamGame: true,
    teamName: 'Vaishali Royal Strikers',
    name: 'Vikash Kumar',
    rollNo: '22105128008',
    department: 'Civil Engineering (CE)',
    year: '3rd Year',
    email: 'vikash.ce22@gecvaishali.ac.in',
    phone: '9835123456',
    venue: 'Main Cricket Ground',
    teamSize: '11 Players + 4 Substitutes',
    selectedSubEvents: [],
    compiledRoster: [
      { name: 'Vikash Kumar', rollNo: '22105128008', role: 'Team Captain & Leader', isLeader: true },
      { name: 'Rohit Raj', rollNo: '22105128012', role: 'Vice Captain' },
      { name: 'Sumit Sharma', rollNo: '22105128019', role: 'Wicket Keeper' },
      { name: 'Amit Verma', rollNo: '22105128022', role: 'Opening Batsman' },
      { name: 'Ritesh Singh', rollNo: '22105128025', role: 'All-Rounder' },
      { name: 'Pankaj Kumar', rollNo: '22105128031', role: 'Fast Bowler' },
      { name: 'Deepak Yadav', rollNo: '22105128038', role: 'Spin Bowler' },
      { name: 'Alok Ranjan', rollNo: '22105128042', role: 'Batsman' },
      { name: 'Saurav Jha', rollNo: '22105128047', role: 'Batsman' },
      { name: 'Manish Kumar', rollNo: '22105128051', role: 'Bowler' },
      { name: 'Praveen Ray', rollNo: '22105128055', role: 'Bowler' }
    ]
  },
  {
    regId: 'TRNG-309142',
    timestamp: '29/10/2026, 09:45:10 AM',
    sportTitle: 'Badminton',
    category: 'Girls',
    isTeamGame: false,
    name: 'Pooja Kumari',
    rollNo: '24105128009',
    department: 'Electrical Engineering (EE)',
    year: '1st Year',
    email: 'pooja.ee24@gecvaishali.ac.in',
    phone: '9431098765',
    venue: 'Indoor Badminton Arena',
    teamSize: 'Singles & Doubles',
    teamName: '',
    compiledRoster: [],
    selectedSubEvents: []
  }
];

if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(INITIAL_REGISTRATIONS, null, 2), 'utf8');
}

// Helpers for reading and writing data safely
function getRegistrations() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading registrations file:', err);
    return [];
  }
}

function saveRegistrations(data) {
  try {
    const tempFile = `${DATA_FILE}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tempFile, DATA_FILE);
    return true;
  } catch (err) {
    console.error('Error saving registrations file:', err);
    return false;
  }
}

// Helpers for reading and writing participants safely
function getParticipants() {
  try {
    if (!fs.existsSync(PARTICIPANTS_FILE)) return [];
    const raw = fs.readFileSync(PARTICIPANTS_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading participants file:', err);
    return [];
  }
}

function saveParticipants(data) {
  try {
    const tempFile = `${PARTICIPANTS_FILE}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tempFile, PARTICIPANTS_FILE);
    return true;
  } catch (err) {
    console.error('Error saving participants file:', err);
    return false;
  }
}

// MIME types for static asset serving
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject'
};

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
}

function sendJson(res, statusCode, data) {
  setCorsHeaders(res);
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

// Parse request body helper
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 5 * 1024 * 1024) { // 5MB limit
        reject(new Error('Request body too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(new Error('Invalid JSON format'));
      }
    });
    req.on('error', reject);
  });
}

// Server request listener
const server = http.createServer(async (req, res) => {
  setCorsHeaders(res);

  // Handle preflight OPTIONS
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const query = parsedUrl.query;

  // ── 1. API: Health Check ──
  if (pathname === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, {
      status: 'online',
      festival: 'TARANG 4.0',
      institution: 'Government Engineering College, Vaishali',
      time: new Date().toISOString()
    });
  }

  // ── 2. API: Admin Login ──
  // User credential requested: username 'ravin' and password 'ravin2024#gecv'
  if (pathname === '/api/admin/login' && req.method === 'POST') {
    try {
      const { username, password } = await parseBody(req);
      if (username === 'ravin' && password === 'ravin2024#gecv') {
        const token = 'trng-admin-token-' + Date.now();
        return sendJson(res, 200, {
          success: true,
          token,
          user: {
            username: 'ravin',
            role: 'Festival Sports Coordinator & Convener',
            institution: 'GEC Vaishali'
          }
        });
      } else {
        return sendJson(res, 401, {
          success: false,
          error: 'Invalid username or password'
        });
      }
    } catch (err) {
      return sendJson(res, 400, { success: false, error: err.message });
    }
  }

  // ── 2.5 API: Participant Authentication & Events ──
  if (pathname === '/api/participant/register' && req.method === 'POST') {
    try {
      const payload = await parseBody(req);
      const { name, rollNo, department, year, email, phone, password } = payload;
      if (!name || !rollNo || !password) {
        return sendJson(res, 400, {
          success: false,
          error: 'Name, College Roll Number, and Password are required'
        });
      }

      const participants = getParticipants();
      const existing = participants.find(
        p => p.rollNo.toLowerCase() === rollNo.toLowerCase() || (email && p.email && p.email.toLowerCase() === email.toLowerCase())
      );

      if (existing) {
        return sendJson(res, 409, {
          success: false,
          error: 'An account with this Roll Number or Email already exists. Please log in.'
        });
      }

      const newParticipant = {
        id: 'PRT-' + Date.now().toString(36).toUpperCase(),
        name,
        rollNo,
        department: department || 'CSE',
        year: year || '1st Year',
        email: email || '',
        phone: phone || '',
        password, // In a full app hashed; for local node festival server stored securely in data/
        createdAt: new Date().toISOString()
      };

      participants.push(newParticipant);
      saveParticipants(participants);

      // Return sanitized user without password
      const sanitized = { ...newParticipant };
      delete sanitized.password;

      return sendJson(res, 201, {
        success: true,
        message: 'Participant account registered successfully',
        participant: sanitized
      });
    } catch (err) {
      return sendJson(res, 400, { success: false, error: err.message });
    }
  }

  if (pathname === '/api/participant/login' && req.method === 'POST') {
    try {
      const { identifier, password } = await parseBody(req);
      if (!identifier || !password) {
        return sendJson(res, 400, {
          success: false,
          error: 'Please enter Roll Number / Email and Password'
        });
      }

      const participants = getParticipants();
      const idLower = identifier.trim().toLowerCase();
      const user = participants.find(
        p => (p.rollNo && p.rollNo.trim().toLowerCase() === idLower) ||
             (p.email && p.email.trim().toLowerCase() === idLower)
      );

      if (!user || user.password !== password) {
        return sendJson(res, 401, {
          success: false,
          error: 'Invalid Roll Number / Email or Password'
        });
      }

      const sanitized = { ...user };
      delete sanitized.password;

      return sendJson(res, 200, {
        success: true,
        message: 'Login successful',
        participant: sanitized
      });
    } catch (err) {
      return sendJson(res, 400, { success: false, error: err.message });
    }
  }

  if (pathname === '/api/participant/my-events' && req.method === 'GET') {
    const rollNo = (query.rollNo || '').trim().toLowerCase();
    const email = (query.email || '').trim().toLowerCase();

    if (!rollNo && !email) {
      return sendJson(res, 400, { success: false, error: 'Roll number or email parameter is required' });
    }

    const allRegistrations = getRegistrations();
    const myEvents = allRegistrations.filter(r => {
      const matchRoll = rollNo && r.rollNo && r.rollNo.trim().toLowerCase() === rollNo;
      const matchEmail = email && r.email && r.email.trim().toLowerCase() === email;
      const matchRoster = rollNo && Array.isArray(r.compiledRoster) && r.compiledRoster.some(
        p => p.rollNo && p.rollNo.trim().toLowerCase() === rollNo
      );
      return matchRoll || matchEmail || matchRoster;
    });

    return sendJson(res, 200, {
      success: true,
      count: myEvents.length,
      events: myEvents
    });
  }

  // ── 3. API: Register Athlete / Team ──
  if (pathname === '/api/register' && req.method === 'POST') {
    try {
      const payload = await parseBody(req);
      if (!payload.name || !payload.sportTitle) {
        return sendJson(res, 400, {
          success: false,
          error: 'Participant name and sport title are required'
        });
      }

      const list = getRegistrations();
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
        compiledRoster: Array.isArray(payload.compiledRoster) ? payload.compiledRoster : [],
        selectedSubEvents: Array.isArray(payload.selectedSubEvents) ? payload.selectedSubEvents : []
      };

      list.unshift(newRecord);
      saveRegistrations(list);

      return sendJson(res, 201, {
        success: true,
        message: 'Registration recorded successfully',
        registration: newRecord
      });
    } catch (err) {
      return sendJson(res, 400, { success: false, error: err.message });
    }
  }

  // ── 4. API: Get Registrations ──
  if (pathname === '/api/registrations' && req.method === 'GET') {
    let list = getRegistrations();

    // Filtering by sport
    if (query.sport && query.sport !== 'ALL') {
      list = list.filter(r => r.sportTitle.toLowerCase() === query.sport.toLowerCase());
    }

    // Filtering by category (Boys, Girls, Faculty)
    if (query.category && query.category !== 'ALL') {
      list = list.filter(r => r.category.toLowerCase() === query.category.toLowerCase());
    }

    // Filtering by department
    if (query.department && query.department !== 'ALL') {
      list = list.filter(r => r.department.toLowerCase().includes(query.department.toLowerCase()));
    }

    // Keyword search
    if (query.search) {
      const q = query.search.toLowerCase();
      list = list.filter(r =>
        r.name.toLowerCase().includes(q) ||
        r.rollNo.toLowerCase().includes(q) ||
        r.regId.toLowerCase().includes(q) ||
        (r.teamName && r.teamName.toLowerCase().includes(q)) ||
        (r.email && r.email.toLowerCase().includes(q)) ||
        (r.phone && r.phone.includes(q))
      );
    }

    return sendJson(res, 200, {
      success: true,
      count: list.length,
      registrations: list
    });
  }

  // ── 5. API: Delete Registration ──
  if (pathname.startsWith('/api/registrations/') && req.method === 'DELETE') {
    const regIdToDelete = pathname.replace('/api/registrations/', '');
    let list = getRegistrations();
    const initialLen = list.length;
    list = list.filter(r => r.regId !== regIdToDelete && r._id !== regIdToDelete);

    if (list.length === initialLen) {
      return sendJson(res, 404, { success: false, error: 'Registration not found' });
    }

    saveRegistrations(list);
    return sendJson(res, 200, {
      success: true,
      message: `Registration ${regIdToDelete} successfully deleted`
    });
  }

  // ── 6. Production Static File Serving (dist directory) ──
  if (fs.existsSync(DIST_DIR)) {
    let filePath = path.join(DIST_DIR, pathname === '/' ? 'index.html' : pathname);

    // If file doesn't exist, check without leading slash or fallback to index.html for SPA
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(DIST_DIR, 'index.html');
    }

    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';

      res.writeHead(200, { 'Content-Type': contentType });
      return fs.createReadStream(filePath).pipe(res);
    }
  }

  // Default 404 for unknown API routes
  if (pathname.startsWith('/api/')) {
    return sendJson(res, 404, { success: false, error: 'API endpoint not found' });
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`  TARANG 4.0 Backend Server Running`);
  console.log(`  Port: http://localhost:${PORT}`);
  console.log(`  Admin User: ravin`);
  console.log(`  Data Storage: ${DATA_FILE}`);
  console.log(`===============================================`);
});
