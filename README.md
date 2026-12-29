# Subbu Men's Parlour

Luxury React.js web application for **Subbu Men's Parlour** featuring a custom editorial aesthetic, Framer Motion animations, booking management, a hidden OTP-protected Administration Cockpit, and real **Meta WhatsApp Cloud API** (plus optional Twilio) integration.

## Local Project Path
`D:\subbu-mens-parlour`

## Quick Start

### Option 1: Double-Click Launcher (Windows)
Double-click **`START_APP.bat`** in the project root. It launches both:
- Backend API: `http://localhost:3001`
- Frontend Website: `http://localhost:5173`
- Admin Cockpit (OTP protected): `http://localhost:5173/admin`

### Option 2: Manual Terminal Commands
Open two terminals inside this folder:

**Terminal 1 — Backend API (WhatsApp & Admin OTP)**
```bash
cd server
npm install   # only needed the first time
npm start
```

**Terminal 2 — React Frontend**
```bash
npm install   # only needed the first time
npm run dev
```

## WhatsApp Integration Setup (`server/.env`)
Your Meta Graph API version (`v25.0`) and Phone Number ID (`1595883096941792`) are pre-filled inside **`server/.env`**.
Paste your Meta access token on this line:
```env
META_WHATSAPP_TOKEN=your_access_token_here
```
Then restart the backend server (`npm start` inside `server/`).

Check status anytime at: `http://localhost:5173/api/health`

## Pages
- `/` — Home (Welcome Hero, 3 Featured Services, Gallery Preview, Footer)
- `/services` — Service Menu Cards (Category Filter + Search + Book Appointment)
- `/gallery` — Photo Lookbook & Native Lightbox
- `/book` — Appointment Booking Form (triggers automatic WhatsApp confirmations)
- `/about` — Service Track Record, Milestones, Owner Profile & Team
- `/admin` — Hidden Administration Cockpit protected by Phone Number + OTP

## Build for Production
```bash
npm run build
```
