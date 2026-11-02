# TARANG 4.0 — Hero Section with Dr. Strange Portal

A modern, cinematic, high-performance React.js Hero Section designed for **TARANG 4.0** (National Annual Sports Festival). Features a live, dynamic **Doctor Strange Sling-Ring Eldritch Portal** particle simulation replacing the original static orange loop behind the TARANG 4.0 typography.

---

## ✨ Features

- **Dr. Strange Eldritch Portal Simulation**:
  - Faithful translation of the p5 particle physics model into a 60+ FPS high-DPI HTML5 2D Canvas component.
  - Multi-system tangential particle emitter with centrifugal velocity, downward gravity, and upward heat buoyancy.
  - Dual particle types: incandescent spark particles with Gaussian fade and hot white cores, plus trailing fiery ember streaks.
  - Additive blending (`ctx.globalCompositeOperation = 'lighter'`) for glowing, cinematic Marvel portal aesthetics.
  - Interactive mouse vortex reactivity and live parameter controls (Portal Radius, Spark Velocity, Reactivity toggle).
- **Exact Visual Fidelity & Typography**:
  - Clean TARANG 4.0 typography layered seamlessly in front of the live portal.
  - Curated Google Fonts: **Space Grotesk** (athletic tech nav and taglines), **Outfit** (modern geometric clean copy), and **Rajdhani** / **Cinzel**.
  - Subtitle: `— MORE THAN JUST A GAME` with luminous orange indicator and `Sports. Spirit. Together.`
- **Interactive Audio Ambience**:
  - Web Audio API real-time procedural synthesizer (zero external sound files needed).
  - Simulates the authentic sub-harmonic portal vortex hum (58Hz) and sweeping bandpass flame crackle.
- **Glassmorphic Info & Action Bar**:
  - `SPORTS EVENT` (TARANG 4.0)
  - `OUR CAMPUS` (PLAY GROUND)
  - `MULTIPLE GAMES` (TEAM & INDIVIDUAL)
  - `GET READY →` pill button with glowing amber/orange shadow and sheen reflection.
- **Interactive Modal**:
  - Full registration form, sports roster (Football, Basketball, Badminton, Athletics, Volleyball, Table Tennis), and event schedule.

---

## 🚀 Quick Start with Makefile

You can run and manage the project using the included `Makefile`:

```bash
# Start development server (opens at http://localhost:3000)
make dev

# Build production bundle
make build

# Preview production build locally
make preview

# Install dependencies
make install

# Clean build artifacts
make clean

# Display available commands
make help
```

Or using standard `npm` commands:

```bash
# Development
npm run dev

# Production Build
npm run build

# Preview
npm run preview
```

---

## 📁 Project Architecture

```
d:/Projects/tarang/
├── Makefile                     # Make commands for easy developer workflow
├── package.json                 # React 18, Vite 5, Tailwind CSS, Lucide icons
├── vite.config.js               # Vite bundler configuration
├── tailwind.config.js           # Custom typography, colors, animations & glowing shadows
├── index.html                   # HTML entry point with Google Fonts integration
├── public/
│   ├── hero-bg.jpg              # Original sports sunset silhouette background
│   ├── tarang-logo-transparent.png # Extracted high-res TARANG 4.0 typography
│   └── nav-logo.png             # Golden flame nav icon
└── src/
    ├── App.jsx                  # Main application wrapper
    ├── main.jsx                 # React root DOM mount
    ├── index.css                # Tailwind directives & glow utilities
    ├── components/
    │   ├── DrStrangePortal.jsx  # High-performance Doctor Strange canvas simulation
    │   ├── HeroSection.jsx      # Core hero banner layout & layering
    │   ├── Navbar.jsx           # Top nav with audio toggle & mobile drawer
    │   ├── InfoBar.jsx          # Bottom metrics bar & "GET READY" CTA
    │   ├── RegistrationModal.jsx # Interactive sports roster & registration
    │   └── PortalControls.jsx   # Live parameter adjustment drawer
    └── utils/
        └── portalAudio.js       # Web Audio API synthesizer for portal SFX
```
