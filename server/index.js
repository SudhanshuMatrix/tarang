/**
 * TARANG 4.0 - Official Node.js Backend Server
 * Government Engineering College, Vaishali
 * 
 * Features:
 * - ES Module architecture compatible with Node 18+ and Vercel
 * - Supabase PostgreSQL cloud integration with automatic fallback to local JSON
 * - Full REST API for registrations, participants, and admin portal
 * - Production static file serving for React single-page app (SPA)
 */

import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  getRegistrations,
  addRegistration,
  deleteRegistration,
  createParticipantAccount,
  loginParticipantAccount,
  getParticipantEvents,
  getJerseyOrders,
  addJerseyOrder,
  updateJerseyOrderStatus,
  deleteJerseyOrder,
  isSupabaseConfigured,
  checkDatabaseHealth,
  getSiteSettings,
  updateSiteSettings
} from '../api/_supabase.js';
import { handleCors, sendJson, parseBody } from '../api/_utils.js';

// Load .env or .env.local file if present
function loadEnv() {
  const envFiles = ['.env.local', '.env'];
  for (const file of envFiles) {
    const envPath = path.resolve(process.cwd(), file);
    if (fs.existsSync(envPath)) {
      try {
        const content = fs.readFileSync(envPath, 'utf8');
        content.split(/\r?\n/).forEach(line => {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#')) return;
          const idx = trimmed.indexOf('=');
          if (idx > 0) {
            const key = trimmed.slice(0, idx).trim();
            const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
            if (!process.env[key]) {
              process.env[key] = val;
            }
          }
        });
      } catch (e) {
        console.warn(`Could not load ${file}:`, e.message);
      }
    }
  }
}
loadEnv();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 5000;
const DIST_DIR = path.join(__dirname, '..', 'dist');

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

const server = http.createServer(async (req, res) => {
  if (handleCors(req, res)) return;

  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = urlObj.pathname;
  const searchParams = urlObj.searchParams;

  // ── 1. API: Health Check ──
  if (pathname === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, {
      status: 'online',
      festival: 'TARANG 4.0',
      institution: 'Government Engineering College, Vaishali',
      storage: isSupabaseConfigured ? 'Supabase PostgreSQL Cloud' : 'Local JSON Storage',
      time: new Date().toISOString()
    });
  }

  // ── 1.5 API: Platform Settings & Feature Toggles ──
  if (pathname === '/api/settings' && req.method === 'GET') {
    try {
      const settings = await getSiteSettings();
      return sendJson(res, 200, { success: true, settings });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  if (pathname === '/api/settings' && (req.method === 'POST' || req.method === 'PATCH')) {
    try {
      const body = await parseBody(req);
      const patch = {};
      if (typeof body.maintenanceMode === 'boolean') patch.maintenanceMode = body.maintenanceMode;
      if (typeof body.jerseyPurchase === 'boolean') patch.jerseyPurchase = body.jerseyPurchase;
      if (typeof body.eventRegistration === 'boolean') patch.eventRegistration = body.eventRegistration;
      if (body.updatedBy) patch.updatedBy = String(body.updatedBy);

      const updated = await updateSiteSettings(patch);
      return sendJson(res, 200, {
        success: true,
        message: 'Settings updated successfully',
        settings: updated
      });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  // ── 2. API: Admin Login ──
  if (pathname === '/api/admin/login' && req.method === 'POST') {
    try {
      const { username, password } = await parseBody(req);
      const expectedUser = process.env.ADMIN_USERNAME || 'ravin';
      const expectedPass = process.env.ADMIN_PASSWORD || 'ravin2024#gecv';

      if (username === expectedUser && password === expectedPass) {
        const token = 'trng-admin-token-' + Date.now();
        return sendJson(res, 200, {
          success: true,
          token,
          user: {
            username: expectedUser,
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
      const { name, rollNo, password } = payload;
      if (!name || !rollNo || !password) {
        return sendJson(res, 400, {
          success: false,
          error: 'Name, College Roll Number, and Password are required'
        });
      }

      const participant = await createParticipantAccount(payload);
      return sendJson(res, 201, {
        success: true,
        message: 'Participant account registered successfully',
        participant
      });
    } catch (err) {
      const status = err.status || 400;
      return sendJson(res, status, { success: false, error: err.message });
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

      const participant = await loginParticipantAccount(identifier, password);
      return sendJson(res, 200, {
        success: true,
        message: 'Login successful',
        participant
      });
    } catch (err) {
      const status = err.status || 400;
      return sendJson(res, status, { success: false, error: err.message });
    }
  }

  if (pathname === '/api/participant/my-events' && req.method === 'GET') {
    const rollNo = searchParams.get('rollNo');
    const email = searchParams.get('email');

    if (!rollNo && !email) {
      return sendJson(res, 400, { success: false, error: 'Roll number or email parameter is required' });
    }

    try {
      const events = await getParticipantEvents(rollNo, email);
      return sendJson(res, 200, {
        success: true,
        count: events.length,
        events
      });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  // ── 3. API: Register Athlete / Team ──
  if (pathname === '/api/register' && req.method === 'POST') {
    try {
      const settings = await getSiteSettings();
      if (settings.maintenanceMode) {
        return sendJson(res, 503, {
          success: false,
          error: 'Portal is currently undergoing scheduled maintenance. Registrations are temporarily paused.'
        });
      }
      if (!settings.eventRegistration) {
        return sendJson(res, 403, {
          success: false,
          error: 'Tournament event registrations are currently closed by the organizers.'
        });
      }

      const payload = await parseBody(req);
      if (!payload.name || !payload.sportTitle) {
        return sendJson(res, 400, {
          success: false,
          error: 'Participant name and sport title are required'
        });
      }

      const registration = await addRegistration(payload);
      return sendJson(res, 201, {
        success: true,
        message: 'Registration recorded successfully',
        registration
      });
    } catch (err) {
      console.error('Registration error:', err);
      const isDuplicate = err.code === 'DUPLICATE_REGISTRATION' || err.status === 409;
      return sendJson(res, isDuplicate ? 409 : 400, {
        success: false,
        duplicate: isDuplicate,
        error: err.message
      });
    }
  }

  // ── 4. API: Get Registrations ──
  if (pathname === '/api/registrations' && req.method === 'GET') {
    try {
      const sport = searchParams.get('sport');
      const category = searchParams.get('category');
      const department = searchParams.get('department');
      const search = searchParams.get('search');

      const list = await getRegistrations({ sport, category, department, search });
      return sendJson(res, 200, {
        success: true,
        count: list.length,
        registrations: list
      });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  // ── 5. API: Delete Registration ──
  if (pathname.startsWith('/api/registrations/') && req.method === 'DELETE') {
    const regIdToDelete = pathname.replace('/api/registrations/', '');
    try {
      const deleted = await deleteRegistration(regIdToDelete);
      if (!deleted) {
        return sendJson(res, 404, { success: false, error: 'Registration not found' });
      }

      return sendJson(res, 200, {
        success: true,
        message: `Registration ${regIdToDelete} successfully deleted`
      });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  // ── 6. API: Jersey Orders ──
  if (pathname === '/api/jersey-orders' && req.method === 'GET') {
    try {
      const status = searchParams.get('status');
      const category = searchParams.get('category');
      const department = searchParams.get('department');
      const size = searchParams.get('size');
      const search = searchParams.get('search');
      const orders = await getJerseyOrders({ status, category, department, size, search });
      return sendJson(res, 200, { success: true, count: orders.length, orders });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  if (pathname === '/api/jersey-orders' && req.method === 'POST') {
    try {
      const settings = await getSiteSettings();
      if (settings.maintenanceMode) {
        return sendJson(res, 503, {
          success: false,
          error: 'Portal is currently undergoing scheduled maintenance. Jersey orders are temporarily paused.'
        });
      }
      if (!settings.jerseyPurchase) {
        return sendJson(res, 403, {
          success: false,
          error: 'Official jersey orders and purchases are currently closed by the organizers.'
        });
      }

      const payload = await parseBody(req);
      if (!payload.name || !payload.rollNo || !payload.transactionId) {
        return sendJson(res, 400, { success: false, error: 'Name, Roll Number, and Transaction ID are required.' });
      }
      const order = await addJerseyOrder(payload);
      return sendJson(res, 201, { success: true, order });
    } catch (err) {
      const isDup = err.code === 'DUPLICATE_TRANSACTION' || err.status === 409;
      return sendJson(res, isDup ? 409 : 400, { success: false, duplicate: isDup, error: err.message });
    }
  }

  if (pathname.startsWith('/api/jersey-orders/') && req.method === 'PATCH') {
    const orderId = pathname.replace('/api/jersey-orders/', '');
    try {
      const body = await parseBody(req);
      const updated = await updateJerseyOrderStatus(orderId, body);
      if (!updated) return sendJson(res, 404, { success: false, error: 'Order not found.' });
      return sendJson(res, 200, { success: true, order: updated });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  if (pathname.startsWith('/api/jersey-orders/') && req.method === 'DELETE') {
    const orderId = pathname.replace('/api/jersey-orders/', '');
    try {
      const deleted = await deleteJerseyOrder(orderId);
      if (!deleted) return sendJson(res, 404, { success: false, error: 'Order not found.' });
      return sendJson(res, 200, { success: true, message: `Order ${orderId} deleted.` });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  // ── 7. Production Static File Serving (dist directory) ──
  if (fs.existsSync(DIST_DIR)) {
    let filePath = path.join(DIST_DIR, pathname === '/' ? 'index.html' : pathname);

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
  console.log(`  URL: http://localhost:${PORT}`);
  console.log(`  Storage: ${isSupabaseConfigured ? 'Supabase PostgreSQL Cloud' : 'Local JSON'}`);
  console.log(`  Admin User: ${process.env.ADMIN_USERNAME || 'ravin'}`);
  console.log(`===============================================`);
});
