# FaridSeeds

Production-ready plant & seed e-commerce + garden services platform (Ugaoo-parity), built with **Next.js 15**, **MongoDB (Mongoose)**, **Auth.js**, and **Razorpay**.

## Quick start

```bash
# Start MongoDB
docker compose up -d
# or: npm run db:up

cp .env.example .env   # already present for local

npm install
npm run seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Admin control panel (non-technical)

Open [http://localhost:3000/admin](http://localhost:3000/admin) after signing in as admin.

| Task | Where |
|------|--------|
| Add / edit / delete products + photos | **Products** |
| Write / publish blog posts | **Blog** |
| Pack & ship orders | **Orders** |
| Garden service call-backs | **Enquiries** |

Photos upload to `public/uploads` (JPG/PNG/WEBP, max 5 MB).

Demo admin: `admin@faridseeds.com` / `admin123`


## Stack

- Next.js App Router + TypeScript + Tailwind CSS
- MongoDB via Mongoose
- Auth.js (email/password + phone OTP)
- Razorpay (with local mock when keys are placeholders)
- Upstash Redis (in-memory fallback for OTP/rate limits)
- Sentry instrumentation (optional via `SENTRY_DSN`)

## Key routes

- `/` storefront home
- `/plants`, `/seeds`, `/pots`, `/plant-care` catalogs
- `/products/[slug]` PDP
- `/cart`, `/checkout`
- `/garden-services` services landing + lead form
- `/admin` catalog, orders, leads
- `/blog`, `/offers`, `/gift-cards`, `/locate-store`, `/track-order`

## Scripts

- `npm run seed` — seed MongoDB
- `npm test` — unit tests (pricing/stock)
- `npm run test:e2e` — Playwright smoke tests
- `npm run build` — production build

## Environment

See `.env.example` for `MONGODB_URI`, Razorpay, Redis, Resend, MSG91, and Sentry.
