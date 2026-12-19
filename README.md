# FORGE GYM

A complete gym website with a working admin dashboard: public marketing site in Arabic and English, real booking and contact intake, member reviews, and a dashboard that runs classes, coaches, memberships, the weekly timetable, bookings, messages and site settings without touching code.

Live: **https://forge-gym-eg.netlify.app**
Dashboard: **https://forge-gym-eg.netlify.app/admin/**

## Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Front end | Vanilla HTML/CSS/JS, one shell per route | No build step, no framework payload, ~30 KB of CSS and ~40 KB of JS for the whole site |
| API | One Netlify Function (`netlify/functions/api.mjs`), Node 20, Web APIs only | Handles every `/api` route; no Express, no cold-start dependencies beyond Blobs |
| Storage | Netlify Blobs, Vercel Blob, or MySQL/TiDB — one interface, three adapters | Same handler on both hosts; `lib/stores.mjs` picks the store from the environment |
| Auth | PBKDF2-SHA256 (120k iterations) passwords, HMAC-signed HttpOnly session cookie, CSRF header on writes | No session library, no JWT secret in the client |
| Hosting | Netlify free plan, `forge-gym-eg.netlify.app` | HTTPS included, no card |

## What is in it

**Public site** (`/`, `/classes/`, `/trainers/`, `/pricing/`, `/schedule/`, `/book/`, `/contact/`)

- Hero, programmes, coaching team, memberships, weekly timetable with day tabs, gallery, member reviews, contact + map, footer.
- Arabic is the default language and the whole layout flips with `dir="rtl"`; the AR/EN switch is instant and remembered.
- Booking form and contact form write to the API with server-side validation (name, phone, email, message length) and per-IP rate limits.
- Members can leave a review; it stays hidden until the dashboard approves it.
- Mobile-first layout, `prefers-reduced-motion` respected, keyboard focus states, no layout shift on images.

**Dashboard** (`/admin/`)

- Sign-in with email + password, 7-day HttpOnly session, sign-out.
- Overview with real counts (classes, coaches, plans, sessions, new bookings, new messages, reviews waiting).
- Full create/edit/delete for classes, coaches, memberships and timetable sessions.
- Bookings with status (new → confirmed / done / cancelled), messages with read/replied/archived, reviews with approve/hide.
- Site settings: gym name and tagline in both languages, about copy, phone, WhatsApp, email, address, hours, map query, socials, currency, default language, hero image, and the demo ribbon switch.

## No invented data

Every number on the site comes from the database. There are no fake member counts, no invented testimonials, no invented prices dressed up as real ones.

- The seeded catalogue (6 classes, 4 coaches, 3 plans, 14 sessions) is clearly labelled **demo**: a ribbon sits at the top of the site until `settings.demoMode` is switched off in the dashboard.
- Reviews start empty and only show after approval.
- Gym name, address, phone, hours and socials start empty and appear only once the owner fills them in. Until then the site shows a designed empty state instead of made-up details.
- Photos are CC0 stock (StockSnap.io) used as placeholders; coaches without a photo get a typographic monogram, not a stranger's face.

## Run it locally

```bash
npm install
npm run dev          # netlify dev → http://localhost:8888
```

The function needs a store and an owner account:

```bash
export FG_LOCAL_STORE=/tmp/forge-store.json   # JSON file instead of Blobs
export ADMIN_EMAIL=you@example.com
export ADMIN_PASSWORD=choose-a-strong-one
```

The first request seeds demo content and creates the owner account from those two variables. Delete the JSON file to start over.

## Tests

```bash
npm test
```

15 API tests run the real handler against a temporary store: seeding, anonymous access rejection, login and cookie flags, CSRF enforcement, class CRUD, booking validation and status changes, message validation, review moderation (pending is not public, approved is), settings patch, forged-cookie rejection, logout, 404s.

Verified against the live deployment on 19 Dec 2026: every page returns 200, `/api/site` returns the seeded catalogue, a booking and a message created through the UI appear in the dashboard, admin login and CRUD work, `/api/admin/*` returns 401 without a session and 403 without the CSRF header.

## Deploy

The app runs on either host from the same handler (`lib/handler.mjs`); only the adapter and the store differ.

**Vercel** (static site in `public/`, API in `api/[...path].mjs`):

1. Import the repo in Vercel (framework preset: Other). `vercel.json` sets the output directory and headers.
2. Add storage, then set the matching environment variable:
   - Vercel Blob → `BLOB_READ_WRITE_TOKEN` (added automatically when the store is connected), or
   - MySQL/TiDB → `DATABASE_URL=mysql://user:pass@host:4000/forge_gym?ssl={"rejectUnauthorized":true}`
3. Deploy. `node scripts/version.mjs` before each push so asset links change.

**Netlify** (same site, Blobs storage):

```bash
node scripts/version.mjs
NETLIFY_AUTH_TOKEN=… npx netlify deploy --prod \
  --dir=public --functions=netlify/functions --site=<site-id>
```

Environment variables (site scope): `ADMIN_EMAIL`, `ADMIN_PASSWORD`. They are read once, on the first request that seeds the store; changing them later does not change the seeded owner (use the dashboard or a fresh store).

`node scripts/push.mjs "message"` pushes the working tree to GitHub through the Git Data API.

## API

Public: `GET /api/site`, `POST /api/bookings`, `POST /api/messages`, `POST /api/reviews`.

Admin (cookie + `x-fg-csrf: 1` on writes): `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/session`, `GET /api/admin/all`, `PATCH /api/admin/settings`, `GET|POST /api/admin/<collection>`, `PATCH|DELETE /api/admin/<collection>/<id>` where collection is `classes`, `trainers`, `plans`, `sessions`, `bookings`, `messages` or `reviews`.

Rate limits: 12 bookings and 12 messages per IP per 10 minutes, 6 reviews per hour, 8 login attempts per 15 minutes.

## Layout

```
public/                 static site (index + one folder per route + /admin)
public/assets/css       app.css (public), admin.css (dashboard)
public/assets/js        app.js (public SPA), admin.js (dashboard)
lib/handler.mjs         every API route, runtime-agnostic
lib/stores.mjs          JSON file / Netlify Blobs / Vercel Blob / MySQL adapters
api/[...path].mjs       Vercel adapter (Node req/res -> Web Request)
netlify/functions/api.mjs  Netlify adapter (Blobs)
netlify.toml, vercel.json  host configuration
scripts/                version.mjs (asset hashes), push.mjs (GitHub API push)
tests/api.test.mjs      API test suite
```

The MySQL adapter creates its `records` table on first use (collection + id + JSON body), so no migration step is needed.

## Credits

Photography: StockSnap.io, CC0. Fonts: Anton, Inter, Cairo (Google Fonts, OFL).
