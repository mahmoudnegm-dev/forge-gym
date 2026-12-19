# FORGE GYM

Gym site with a real member area and a dashboard the gym owner runs without touching code.

Live: **https://forge-gym-teal-iota.vercel.app**
Dashboard: **https://forge-gym-teal-iota.vercel.app/admin/**

## Stack

| Layer | What it is |
| --- | --- |
| Front end | Plain HTML shells, one per route, plus `public/assets/css/app.css` and `public/assets/js/app.js`. No build step, no framework. |
| API | One serverless function. Every `/api/*` request is rewritten by `vercel.json` to `api/index.mjs`, which rebuilds the path and dispatches it. |
| Storage | `lib/stores.mjs` picks an adapter from the environment: Vercel Blob, Netlify Blobs, or MySQL/TiDB. |
| Auth | PBKDF2-SHA256 passwords, HMAC-signed HttpOnly session cookie, same-origin check on writes. No JWT, no session library. |
| Hosting | Vercel free plan. No paid services, no card. |

## Routes

Public: `/` `/programs/` `/equipment/` `/trainers/` `/memberships/` (`/pricing/` is an alias) `/videos/` `/schedule/` `/classes/` `/book/` `/contact/`

Members: `/register/` `/login/` `/account/` — overview, membership, bookings, profile.

Owner: `/admin/` — dashboard.

## Data

Twelve collections, all editable from the dashboard and served from `/api/site`:

`programs` `equipment` `trainers` `plans` `videos` `classes` `sessions` `bookings` `messages` `reviews` `members` `memberships`

Seed content is demo data and is marked as such (`demo: true`). Every number the site prints — session counts, equipment units, plan prices — is read from the store, not typed into the HTML.

## Member journey

1. Register with name, phone, email and password. The password is hashed server-side; the session is an HttpOnly cookie.
2. Pick a plan on `/memberships/` or in the account area. The request is written as a `memberships` record with `status: "pending"`.
3. The owner activates it in the dashboard. Activation sets `startedAt` and computes `endsAt` from the plan's months.
4. The member area then shows the active membership, days left, chosen programme and bookings.

Nothing returns a fake success: a membership request only exists once the store holds it.

## Dashboard

Sign-in with email and password (7-day session). Overview counts come from the store. Tabs: programmes, equipment, videos, trainers, plans, classes, sessions, bookings, messages, reviews, members, memberships, settings. Memberships can be activated or expired; members' password hashes are never returned by the API.

## Security

- Every write goes through the same server-side handler: session check, same-origin check, per-IP rate limits, field length limits, and a per-collection field allowlist.
- Admin routes reject anything without an admin session before touching data.
- Secrets live in environment variables only. Nothing sensitive is committed.
- `tests/api.test.mjs` and `tests/member.test.mjs` assert the rejections, not just the happy path: no session, wrong origin, bad payloads, and cross-member access.

## Run it locally

```bash
npm install
node scripts/serve.mjs 4173     # static files + the real handler + a JSON file store
node --test tests/*.test.mjs    # 30 tests
```

`scripts/pages.mjs` regenerates the page shells, `scripts/version.mjs` rewrites the `?v=` asset hash, `scripts/push.mjs "message"` commits through the GitHub API.

## Environment

See `.env.example`. `ADMIN_EMAIL` and `ADMIN_PASSWORD` bootstrap the dashboard account on a fresh store; `BLOB_READ_WRITE_TOKEN` is injected by the Vercel Blob store; `DATABASE_URL` switches to MySQL/TiDB.

## Assets

- Photos: Unsplash (free licence), downloaded, resized to webp. Credits in `public/assets/img/CREDITS.json`.
- Video clips: Wikimedia Commons, CC BY 3.0, two 10-second clips with attribution.
- Fonts: Cairo and Bebas Neue, self-hosted woff2 in `public/assets/fonts/`.
- Motion: GSAP and ScrollTrigger, vendored locally in `public/assets/vendor/`.

## Demo content

The coach profiles, programme descriptions and plan copy are placeholders for the owner to replace from the dashboard. They are labelled as demo content, not presented as real claims. Reviews start empty and only appear after the owner approves them.
