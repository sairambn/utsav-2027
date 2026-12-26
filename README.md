# UTSAV 2027 — Ramp Walk & Cultural Showcase

Official website for **UTSAV 2027 (29 January 2027)**, presented by the **Student Affairs Council (SAC)**, **Jeppiaar Engineering College (Autonomous)**.

Live site: **https://utsav-2027.vercel.app**

## Key Features
- **Google Form–Only Registration & Payment:** All registrations, College ID card uploads, optional music tracks, bank transfer details, and payment screenshots are submitted exclusively via the official Google Form configured as `REGISTER_URL` in `src/data/event.js`.
- **No Sensitive Bank Details on Site:** Bank transfer instructions, UTR entry, and payment screenshots are kept strictly inside the official Google Form.
- **Official Poster with Crisp Logos & QR:** Features the single official Ramp Walk poster with verified JEC, Educity, and SAC logos and an ISO 4-module Level-H QR code linking to `https://utsav-2027.vercel.app` (`public/posters/UTSAV-2027-Official-Poster.jpg`).
- **Kanchipuram Silk 3D Hero Walk:** Scroll-driven perspective walk through six silk-themed gates (`src/hero/scene.js`, `src/styles/depth.css`), with full reduced-motion fallback.
- **Mobile & Desktop Optimized:** Self-hosted `Eczar` and `Mukta` fonts, `>=44px` touch targets, safe-area insets, zero horizontal overflow, print-ready guidelines, and full OpenGraph / Event JSON-LD SEO.

## Run Locally
Requires **Node.js 22.13+**.

```bash
npm install
npm run dev:web
```

Production build:

```bash
npm run build
```

## Edit Content
Update `src/data/event.js` to change `REGISTER_URL`, event date/venue, fees, rules, schedule, or coordinator contacts.
