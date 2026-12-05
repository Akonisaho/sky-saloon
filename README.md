<div align="center">

# Sky Saloon

**A booking website and admin dashboard for a nail studio in Pretoria, South Africa.**

Clients pick their services and *any* free time, pay a small EFT deposit, and get a confirmation by email.
The owner runs the whole business from her phone.

![Next.js](https://img.shields.io/badge/Next.js_16-000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232a?logo=react&logoColor=61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS_4-0f172a?logo=tailwindcss&logoColor=38bdf8)
![Postgres](https://img.shields.io/badge/Neon_Postgres-RLS-00e599?logo=postgresql&logoColor=white)
![Status](https://img.shields.io/badge/status-pre--launch-ff4f9a)

<img src="docs/screenshots/home.jpg" alt="Sky Saloon home page" width="860">

</div>

---

## The problem

Small beauty businesses in South Africa mostly take bookings over WhatsApp: a stream of messages, double-booked afternoons, no-shows, and a calendar that lives in someone's head. Sky Saloon replaces that with a site that:

- shows **only genuinely free times**, so a slot can't be sold twice
- takes a **R50 deposit** by EFT (the common local method) to cut no-shows, deducted from the final price
- lets clients **send their own inspiration photos**, because nail clients rarely find exactly what they want in a menu
- gives the owner an **admin she can use one-handed on a phone**, with no developer needed to change a price or a photo

## Screens

<table>
<tr>
<td width="50%"><img src="docs/screenshots/booking-time.jpg" alt="Booking: date and time"><br><sub><b>Booking</b>: pick a day, then a quick-pick time or set an exact time with the hour/minute wheels.</sub></td>
<td width="50%"><img src="docs/screenshots/services.jpg" alt="Services and prices"><br><sub><b>Services</b>: photo cards with prices and durations, tap a photo to view it full size.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/admin-bookings.jpg" alt="Admin bookings"><br><sub><b>Admin &rarr; Bookings</b>: tap to call or WhatsApp the client, then confirm once the deposit lands.</sub></td>
<td><img src="docs/screenshots/admin-services.jpg" alt="Admin services and prices"><br><sub><b>Admin &rarr; Prices</b>: edit prices, durations and photos; the public site updates immediately.</sub></td>
</tr>
</table>

<div align="center">
<img src="docs/screenshots/mobile-home.jpg" alt="Mobile home" width="260">&nbsp;&nbsp;
<img src="docs/screenshots/mobile-book.jpg" alt="Mobile booking" width="260">
<br><sub>Designed mobile-first: most clients book from their phones.</sub>
</div>

## Features

### For clients
- **Flexible booking** in four steps (services &rarr; date and time &rarr; details &rarr; review) with a live running total and duration
- **Any free minute, not fixed slots**: quick-pick every 15 minutes, or scroll to an exact time in 5-minute steps. Back-to-back appointments just work
- **Inspiration uploads**: up to 3 photos per booking, verified, resized and stripped of location data
- **Add to calendar**: Google Calendar link and an `.ics` file (with a reminder the day before) for Apple and Outlook
- **Deposit flow built for South Africa**: EFT reference, banking details shown only *after* booking, and a one-tap "send proof on WhatsApp" with the message pre-written
- **Local SEO**: per-page metadata, `NailSalon` structured data, sitemap and `robots.txt`, tuned for "nails Pretoria" searches

### For the owner
- **Bookings** grouped as awaiting deposit, confirmed and history, with call, WhatsApp and email buttons and the client's photos
- **Prices and services**: add, edit, hide or remove, with changes live straight away
- **Pictures**: swap the main page images and manage the gallery from her phone
- **Settings**: deposit amount and banking details
- **Team**: invite another admin by email, remove admins, change your own password
- **Proper accounts**: email and password, show/hide eye, "forgot password" by email, single-use expiring links

## How a booking works

```mermaid
sequenceDiagram
    autonumber
    actor C as Client
    participant S as Site (Next.js)
    participant DB as Store
    participant E as Email (Brevo)
    actor O as Owner

    C->>S: Choose services, day and time
    S->>DB: Is this window still free?
    alt taken a moment ago
        S-->>C: "That time was just taken", closest free times shown
    else free
        S->>DB: Create booking (awaiting deposit) and hold the slot
        S->>E: Booking received (client) + new booking alert (owner)
        S-->>C: Confirmation page: reference, EFT details, WhatsApp proof, calendar
    end
    C->>O: Pays R50, sends proof on WhatsApp
    O->>S: Admin: "Deposit received"
    S->>E: Final confirmation with calendar links
    Note over S,DB: Unpaid holds expire automatically and free the slot
```

## Engineering notes

A few decisions worth calling out:

- **Double-booking is impossible by construction.** The database has an exclusion constraint (`btree_gist`) that rejects any two blocking bookings overlapping on the same day. Even if the app code had a bug, two people can't both get a slot: in the test suite, 15 simultaneous requests for the same minute produce exactly one booking.
- **Least privilege with Row Level Security.** Every table has RLS on. The public site connects as a role that can read public content and add a photo, and nothing else. It has no access at all to bookings, banking details or admin accounts, and reaches booking data only through a few narrow `SECURITY DEFINER` functions (free times for a day, create a booking, look up *your own* booking by its secret link). The signed-in admin uses a second role, and the owner role is used only for migrations.
- **The client never decides the price.** Totals and durations are computed server-side from the live service list; the browser only sends service identifiers.
- **Pricing and photos are data, not code.** The owner edits them in the admin, and Next.js cache tags invalidate the public pages the moment she saves.
- **Security by default.**
  - Passwords are hashed with scrypt. Invite and reset links are stored only as hashes, work once and expire.
  - Every admin page, server action and API re-checks the session on the server. Removing an admin signs them out immediately.
  - Failed logins are rate limited, and the forgot-password form answers identically for unknown emails so it can't be used to discover accounts.
  - Uploads are checked as real images, re-encoded, and have EXIF/location data removed. Banking details never appear on a public page.
- **Graceful without third parties.** With no email key configured the whole site still works and emails are logged, so it runs end to end on a laptop.
- **Tested end to end in a real browser**, including the admin account flows (setup, invites, resets, removal, rate limiting) and the booking validation.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, server actions, cache tags), React 19 |
| Language | TypeScript (strict), ESLint |
| Styling | Tailwind CSS 4, custom pink design system, hand-drawn SVG accents |
| Images | `sharp` for resizing, re-encoding and metadata stripping |
| Email | Brevo transactional API |
| Database | Neon Postgres (Frankfurt), Row Level Security, `btree_gist` exclusion constraint, SQL migrations |
| Hosting | Vercel |

## Getting started

You need Node 20+ and a free [Neon](https://neon.tech) project (pick a region near you; Frankfurt is closest to South Africa).

```bash
git clone https://github.com/Akonisaho/sky-saloon.git
cd sky-saloon
npm install
cp .env.example .env.local
```

Fill in `.env.local`: your Neon connection string as `DATABASE_URL` (use the **pooled** one), plus `ADMIN_SESSION_SECRET` and `ADMIN_SETUP_CODE`. Then:

```bash
npm run db:setup     # creates the tables and RLS, sets up the two app roles, loads starter content
npm run dev
```

Open <http://localhost:3000>. For the admin, go to <http://localhost:3000/admin>; the first visit asks you to create the first account using your `ADMIN_SETUP_CODE`.

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon **owner** connection. Used only by `npm run db:*` (migrations). Not needed by the running site |
| `DATABASE_URL_WEB` | Public-site role (`sky_web`). Written to `.env.local` by `npm run db:roles` |
| `DATABASE_URL_ADMIN` | Admin role (`sky_admin`). Written to `.env.local` by `npm run db:roles` |
| `ADMIN_SESSION_SECRET` | Signs the admin session cookie (24+ random characters) |
| `ADMIN_SETUP_CODE` | One-time key to create the first admin |
| `NEXT_PUBLIC_SITE_URL` | Public URL used in emails and SEO |
| `BREVO_API_KEY`, `BREVO_SENDER_EMAIL` | Real email delivery (optional locally) |

| Command | What it does |
|---|---|
| `npm run db:migrate` | Applies `db/migrations/*.sql` (idempotent, tracked in `schema_migrations`) |
| `npm run db:roles` | Gives `sky_web` and `sky_admin` generated passwords and saves their connection strings |
| `npm run db:seed` | Loads the starter services, gallery and page pictures into empty tables |
| `npm run db:status` | Lists tables and whether RLS is on |

Business details (address, hours, booking rules) live in [`src/lib/site.ts`](src/lib/site.ts).

## Database

Schema and security live in [`db/migrations/001_init.sql`](db/migrations/001_init.sql).

| Role | Used by | Can |
|---|---|---|
| `sky_web` | the public site | read visible services, gallery, page pictures and the deposit amount; add a client photo; call the `web_*` functions |
| `sky_admin` | signed-in admins, and the sign-in / invite / reset flows | everything, under RLS policies |
| owner | migrations only | everything, never used by the running site |

Tables: `services`, `gallery`, `page_images`, `settings`, `bank_details`, `media`, `uploads`, `bookings`, `admin_users`, `auth_tokens`. Photos are stored as compact re-encoded JPEGs in Postgres, which keeps the stack to a single service.

## Deploying

1. Push to GitHub and import the repo in Vercel.
2. Add the environment variables above, except `DATABASE_URL` (the owner string stays on your machine). `DATABASE_URL_WEB` and `DATABASE_URL_ADMIN` are needed at build time as well as runtime, because public pages are prerendered from the database.
3. Set the function region to `fra1` so the site sits next to the Neon database.

## Project structure

```
src/
  app/(site)/     public pages: home, services, gallery, about, contact, book
  app/admin/      login, setup, invites, password reset, and the dashboard
  app/api/        availability, bookings, uploads and media endpoints
  components/     booking flow, lightbox, admin screens
  lib/            scheduling engine, Postgres stores, auth, email, calendar, validation
db/migrations/    SQL schema, RLS policies and database functions
scripts/          database tasks (migrate, roles, seed)
docs/screenshots/ images used in this README
```

## Roadmap

- [x] Public site, responsive and SEO-ready
- [x] Booking flow with flexible times, deposit instructions, calendar links and photo uploads
- [x] Admin dashboard with accounts, invites and password reset
- [x] Transactional email integration (Brevo)
- [x] **Neon Postgres** with Row Level Security, least-privilege roles and a database-level no-overlap rule
- [ ] Production email: verified sender domain and DNS records
- [ ] Deploy to Vercel on a custom domain; Google Search Console and Business Profile
- [ ] 24-hour reminder emails and automatic release of expired deposit holds
- [ ] Optional online card/instant-EFT payments

---

<div align="center"><sub>Built for Sky Saloon, Navy House, 293 Madiba Street, Pretoria. All rights reserved.</sub></div>
