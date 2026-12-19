<div align="center">

# FORGE GYM

**Gym website with a real member area and an owner dashboard.**
Arabic-first, bilingual, no framework, no paid services.

[![Live Demo](https://img.shields.io/badge/View_Live-forge--gym--teal--iota.vercel.app-ff4d14?style=for-the-badge&logo=vercel&logoColor=white)](https://forge-gym-teal-iota.vercel.app)
[![Source](https://img.shields.io/badge/View_Source-mahmoudnegm--dev%2Fforge--gym-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/mahmoudnegm-dev/forge-gym)

[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)](#tech-stack)
[![Vercel](https://img.shields.io/badge/Vercel-serverless-000000?logo=vercel&logoColor=white)](#deployment)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-f7df1e?logo=javascript&logoColor=black)](#tech-stack)
[![Tests](https://img.shields.io/badge/tests-30_passing-2ea44f)](#tests)
[![No build step](https://img.shields.io/badge/build_step-none-555)](#tech-stack)

</div>

---

## What this is

A gym site that does more than look good: visitors browse programmes, equipment, coaches, plans and real video clips; they can register, log in, request a membership and see their status, days left, programme and bookings in a member area. The gym owner runs every piece of content from a dashboard, with no code and no redeploys.

Everything the site prints comes from the database. Nothing is faked: a membership request is a real record with `status: pending`, and it only becomes active when the owner activates it.

## Screenshots

Taken from the live deployment at 1440px wide.

| Home | Programmes |
| --- | --- |
| ![Home](docs/screenshots/home.jpg) | ![Programmes](docs/screenshots/programs.jpg) |

| Equipment | Coaches |
| --- | --- |
| ![Equipment](docs/screenshots/equipment.jpg) | ![Coaches](docs/screenshots/trainers.jpg) |

| Memberships | Videos |
| --- | --- |
| ![Memberships](docs/screenshots/memberships.jpg) | ![Videos](docs/screenshots/videos.jpg) |

| Weekly schedule | Member sign-in |
| --- | --- |
| ![Schedule](docs/screenshots/schedule.jpg) | ![Sign in](docs/screenshots/login.jpg) |

| Owner dashboard |
| --- |
| ![Dashboard](docs/screenshots/admin-dashboard.jpg) |

## Features

**Public site**

- Home with a hero, programme cards, real counters pulled from the database, equipment, coaches, plans, videos and reviews.
- Programmes: strength, Olympic lifting, cardio and fat loss, hypertrophy, functional, beginners, conditioning, each with duration, days per week, level and tools.
- Equipment: nine categories with unit counts (treadmills, bikes, dumbbells, barbells, machines, cable, squat racks, benches, functional).
- Coaches: profile cards with photo, role, bio and specialities.
- Memberships: monthly, quarterly, half-yearly and yearly in EGP, plus a single-visit pass, each with its own benefits and freeze allowance.
- Videos: two real MP4 clips that open in a lightbox, not buttons that lead nowhere.
- Weekly timetable with day tabs, class list and booking.
- Booking and contact forms that write to the API with server-side validation and rate limits.
- Arabic by default with full RTL, plus an instant Arabic/English switch that is remembered.

**Member area** (`/register/`, `/login/`, `/account/`)

- Register, sign in, sign out. Passwords are hashed server-side, the session is an HttpOnly cookie.
- Overview with membership status and days left, programme, bookings and profile tabs.
- Request a membership from a plan; it lands in the dashboard as pending.

**Owner dashboard** (`/admin/`)

- Email and password sign-in, 7-day session.
- Live counts for classes, coaches, plans, sessions, bookings, messages, reviews, members and memberships.
- Full create/edit/delete for programmes, equipment, videos, coaches, plans, classes and the timetable.
- Members and memberships: activate (which starts the clock and computes the end date) or expire.
- Bookings, messages and reviews with status workflows.
- Site settings: gym name and tagline in both languages, phone, WhatsApp, email, address, hours, socials and hero image.

## Tech stack

| Layer | Choice | Notes |
| --- | --- | --- |
| Front end | Plain HTML shells, one CSS file, one JS file | No build step, no framework, ~52 KB CSS and ~116 KB JS unminified |
| Router | Client-side router in `app.js` | 13 routes, each with its own static shell so direct links and refreshes work |
| Motion | GSAP + ScrollTrigger + Lenis, vendored locally | Respects `prefers-reduced-motion`, no CDN |
| API | One serverless function (`api/index.mjs`) | Every `/api/*` request is rewritten to it and the path is rebuilt from `__route` |
| Storage | Vercel Blob, MySQL/TiDB, or a local JSON file | One four-method interface in `lib/stores.mjs` |
| Auth | PBKDF2-SHA256 + HMAC-signed HttpOnly cookie | No JWT, no session library, no client-side secrets |
| Fonts | Cairo + Bebas Neue, self-hosted woff2 | No external font requests |
| Hosting | Vercel free tier | No card, no paid add-ons |

## Architecture

```
api/index.mjs          entry point: picks the store, hands the request to the handler
lib/handler.mjs        routing, seeding and migrations, admin routes, content validation
lib/member-api.mjs     register/login/session, member routes, membership windows
lib/core.mjs           responses, ids, guards, PBKDF2, HMAC sessions, rate limiting
lib/content.mjs        canonical demo content (programmes, equipment, videos, plans)
lib/stores.mjs         Blob / MySQL / JSON store adapters behind one interface
public/                the site: one folder per route, shared assets under /assets
scripts/               page shells, asset hashing, local server, image pipeline, push
tests/                 API and member-flow tests (node:test)
```

Request flow: the browser calls `/api/site`, `vercel.json` rewrites it to `/api/index?__route=site`, `api/index.mjs` rebuilds the path, and `lib/handler.mjs` dispatches. No request reaches a second function.

## Data model

Twelve collections, all editable from the dashboard:

`programs` · `equipment` · `trainers` · `plans` · `videos` · `classes` · `sessions` · `bookings` · `messages` · `reviews` · `members` · `memberships`

- Keys look like `classes:cls_abc`; the MySQL adapter splits them into `(collection, id)` in one table.
- Seeded content is marked `demo: true`. Migrations are versioned (`CONTENT_VERSION`) and only touch demo rows, so anything the owner edits is left alone.
- Memberships store a plan snapshot (name, price, months) at request time, so a later price change never rewrites history.

## API

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/site` | public | Approved reviews, public settings and every public collection |
| POST | `/api/bookings` | public | Booking request |
| POST | `/api/messages` | public | Contact message |
| POST | `/api/reviews` | public | Review, held for approval |
| POST | `/api/auth/register` | public | Create a member account |
| POST | `/api/auth/login` · `/api/auth/logout` | public / member | Session |
| GET | `/api/auth/session` | member | Current member |
| GET | `/api/member/overview` | member | Membership, plan, programme, bookings, days left |
| PATCH | `/api/member/profile` | member | Name, phone, programme |
| POST | `/api/member/memberships` | member | Request a membership |
| POST | `/api/admin/login` · `/api/admin/logout` | public / admin | Dashboard session |
| GET | `/api/admin/all` | admin | Every collection plus live counts |
| PATCH | `/api/admin/settings` | admin | Site settings |
| GET/POST/PATCH/DELETE | `/api/admin/:collection[/:id]` | admin | Content CRUD |

## Security

- Every write runs the same server-side pipeline: session check, same-origin check, per-IP rate limit, field length limits, per-collection field allowlist. The client cannot widen any of it.
- Admin routes verify an admin session before they touch data; member routes only ever see that member's own records.
- Passwords: PBKDF2-SHA256 with a per-user salt, never returned by the API. Sessions: HMAC-signed HttpOnly cookie, `SameSite=Lax`, `Secure` on HTTPS.
- Response headers set in `vercel.json`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` denying geolocation, microphone and camera.
- No secrets in the repository: no `.env`, no tokens, no keys, checked across the full commit history. Configuration lives in environment variables only.
- The tests assert the rejections, not just the happy path.

## Tests

```bash
npm test        # node --test tests/*.test.mjs -> 30 passing
```

`tests/api.test.mjs` covers public endpoints, validation, rate limits, origin checks, the admin session gate and content CRUD. `tests/member.test.mjs` covers registration, duplicate emails, login, session, profile updates, membership requests and cross-member isolation.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:4173 - static site + the real handler + a JSON file store
npm test
```

`scripts/pages.mjs` regenerates the page shells, `scripts/version.mjs` rewrites the `?v=` asset hash, `scripts/push.mjs "message"` commits through the GitHub API, and `scripts/fetch-images.mjs` documents how the photo set was produced.

## Environment variables

Copy `.env.example` to `.env.local` for local work.

| Variable | Required | Purpose |
| --- | --- | --- |
| `ADMIN_EMAIL` | production | Dashboard account email, created on first boot |
| `ADMIN_PASSWORD` | production | Dashboard password, created on first boot |
| `BLOB_READ_WRITE_TOKEN` | production | Injected by the Vercel Blob store |
| `DATABASE_URL` | optional | Switches storage to MySQL/TiDB |
| `FG_LOCAL_STORE` | optional | Path for the local JSON store |

## Deployment

Vercel, free tier, connected to `main`: every push builds and deploys. `vercel.json` holds the output directory, the `/api/*` rewrite and the security headers. No environment is required beyond the four above, and no paid service is used anywhere in the stack.

## Demo content

Coach profiles, programme copy, plan benefits and the two video clips are placeholders, labelled as demo content and editable from the dashboard. The gym's real name, phone, address and opening hours are intentionally empty until the owner fills them in, and the site shows a designed empty state instead of invented details. Reviews start empty and only appear after approval.

## Credits

- Photos: Unsplash (free licence), downloaded and resized to webp. Source list in [`public/assets/img/CREDITS.json`](public/assets/img/CREDITS.json).
- Video clips: Wikimedia Commons, CC BY 3.0.
- Fonts: Cairo and Bebas Neue (SIL Open Font License), self-hosted.
- Motion libraries: GSAP, ScrollTrigger and Lenis, vendored under `public/assets/vendor/`.

---

<div align="center">

Designed and built by **Eng. Mahmoud Negm**

</div>
