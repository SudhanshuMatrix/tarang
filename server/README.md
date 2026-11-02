# TARANG 4.0 - Backend & Admin Portal Guide

## 1. Overview
The backend is a lightweight, zero-dependency Node.js HTTP server configured with:
- **Zero external runtime dependencies**: Built using standard Node.js APIs (`http`, `fs`, `path`, `url`). Starts in milliseconds and works on any hosting platform without package installation issues.
- **Persistent Data Store**: Registrations are atomically saved to `server/data/registrations.json`.
- **Full REST API**:
  - `POST /api/register` - Create participant or team registrations
  - `GET /api/registrations` - Retrieve registrations (supports filtering by `sport`, `category`, `department`, and `search`)
  - `POST /api/admin/login` - Authenticate admin credentials
  - `DELETE /api/registrations/:id` - Remove a registration
  - `GET /api/health` - Server status check
- **Single-Port Full-Stack Deployment**: Serves both backend API endpoints and the compiled React production app (`dist/`) on the same port.

---

## 2. Admin Credentials
- **Portal URL**: `http://localhost:3000/#admin` (or `/admin`, or click **Admin Desk** in the footer)
- **Username**: `ravin`
- **Password**: `ravin2024#gecv`

### Admin Features:
- **Live KPI Dashboard**: Total Entries, Total Athletes (including squad members), Team Entries, Individual Entries, and Push-Ups Challenge count.
- **Filters & Search**: Filter by sport, category (Boys/Girls/Faculty), department, or search by athlete name, roll no, team name, email, or registration ID.
- **Squad Roster Inspector**: Click "View Squad" on any team entry to view full squad rosters, roles, and roll numbers.
- **Export as PDF**: Click **EXPORT AS PDF** to generate an official formatted letterhead document with sign-off blocks and save it as PDF directly via print.
- **Export CSV**: Download an Excel-compatible spreadsheet of all registrations.

---

## 3. Running Locally

### Development Mode (Concurrent Frontend & Backend)
1. **Terminal 1 (Backend)**:
   ```bash
   npm run server
   ```
   Runs the API server on `http://localhost:5000`.

2. **Terminal 2 (Frontend)**:
   ```bash
   npm run dev
   ```
   Runs Vite on `http://localhost:3000`. API calls to `/api/...` are automatically proxied to port 5000.

### Production Mode (Single Process)
```bash
npm run build
npm start
```
Starts the full-stack server on `http://localhost:5000`, serving both the React frontend and the backend API!

---

## 4. One-Click Cloud Deployment

### A. Deploy to Render (render.com)
1. Create a **New Web Service** and link your GitHub repository.
2. Configure settings:
   - **Environment**: `Node`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm start`
3. Click **Deploy**. Render will automatically assign a public URL and route requests.

### B. Deploy to Railway (railway.app)
1. Select **New Project** -> **Deploy from GitHub repo**.
2. Railway will detect `package.json` and automatically run `npm run build` and `npm start`.

### C. Deploy to VPS (Ubuntu / Debian)
```bash
git clone <repo-url>
cd tarang
npm install
npm run build
npm start
```
(Optional: use `pm2 start server/index.js --name tarang-backend` for 24/7 background uptime).
