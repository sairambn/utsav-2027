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

## Deploy (Vercel + Dual Google Sheets Backup)
For live registrations on Vercel without managing a persistent SQLite host, this repo includes a dual-write Google Apps Script backend in `server/google-apps-script.js` wired to:
- **Primary (`UTSAV 2027 Responses`):** `1_9554lBJnhNP6UQ7JwAkOfESWLJaV2MIY24kQmKypQY`
- **Safety Backup (`UTSAV 2027 Backup`):** `1rpignxHdpKOyFr4E_ob9Mz7Vss4z1L2TTVB1vGUyopE`

Steps to activate:
1. Open **UTSAV 2027 Responses** → **Extensions → Apps Script**, paste the latest `server/google-apps-script.js`, and save.
2. Run `setupSheets` to authorize Sheets and Drive access, refresh both sheet headers, and create the private payment-proof folder.
3. In Apps Script, click **Deploy → Manage deployments → Edit** (pencil) → **Version: New version** → **Deploy**. The script now also requests Google Drive access so it can save payment screenshots.
4. The script stores uploaded JPG, PNG, and WEBP screenshots (maximum 5 MB) in the private Drive folder **UTSAV 2027 Payment Proofs**. Uploaded JPG, PNG, and WEBP screenshots (maximum 5 MB) are saved there; their Drive URLs are recorded in the primary and backup response sheets. Keep the folder restricted to organisers—do not enable public link sharing.
5. Keep `VITE_REGISTRATION_ENDPOINT` set to the deployed `/exec` URL in **Vercel → Project Settings → Environment Variables**, then redeploy production if the endpoint changed.

The script mirrors every registration identically to **UTSAV Backup**, logs `Backup Status`, prevents duplicate `(Register No, Category)` entries, exposes a `doGet()` health endpoint, and includes a `syncPrimaryToBackup()` utility to backfill any missed rows.
