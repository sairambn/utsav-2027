# UTSAV 2027 — Ramp Walk & Cultural Showcase Website (React + Vite)

Official registration and guidelines website for **UTSAV 2027 (29 January 2027)**, presented by the **Student Affairs Council (SAC)**, **Jeppiaar Engineering College (Autonomous)**.

## Features
- Aligned with the official **UTSAV 2027 Participant Registration & Competition Guidelines** PDF:
  - Event date **29 January 2027** with live countdown
  - All **6 official competition categories** with interactive filters and category focus tags
  - **7 official general rules & regulations**
  - **Department Coordinator instructions** across Categories, Schedule, and Contact pages
  - Registration form matching all required fields (**Individual / Team** toggle, automatic pair/solo rules, draft auto-save, print-ready confirmation receipt with Reference ID)
- Upgraded **Organiser Dashboard** (`/#/admin`) with KPI cards, category breakdown chart, multi-filter search, CSV export, print view, and delete controls
- **Gallery lightbox** with keyboard arrow navigation
- **Print-ready stylesheets** for guidelines, registration receipts, and organiser tables
- **Health endpoint** at `/api/health` and automatic SQLite migration for the `entryType` column

## Run Locally
Requires **Node.js 22.13 or newer**.

```bash
npm install
cp .env.example .env    # Windows: copy .env.example .env
# edit .env and set ADMIN_PASSWORD
npm run dev             # website http://localhost:5173, API on port 3000
```

Production:

```bash
npm run build
npm start               # website and API on http://localhost:3000
```

Tests & single-file preview:

```bash
npm test
npx vite build --mode single
```

## Edit Content
Update `src/data/event.js` when venue, reporting times, registration deadline, fee details, or coordinator contact info are confirmed.

## Deploy
Use a host that runs Node.js 22.13+ with persistent disk storage. Set `DB_PATH` to a persistent path, set a strong `ADMIN_PASSWORD`, and serve over HTTPS.

For static-only hosting (Netlify, GitHub Pages), deploy `server/google-apps-script.js` as a Google Sheets Web App (updated for all 6 UTSAV 2027 categories and `entryType`) and set `VITE_REGISTRATION_ENDPOINT` to its URL before building.
