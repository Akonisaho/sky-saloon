# Sky Saloon

Website and booking system for **Sky Saloon**, a nail studio in Pretoria CBD, South Africa.

Clients browse services and prices, pick any time that is free, book, and pay a small EFT deposit. The owner manages everything from a private admin: bookings, prices, pictures, and who else can log in.

## What's in it

**Public site**
- Home, Services, Gallery (tap a photo to open it full size), About, Contact (map and directions), Book
- Mobile first, with SEO built in: page titles and descriptions, `NailSalon` structured data, `sitemap.xml`, `robots.txt`
- Booking in 4 steps: services → date and time → details → review
  - Any free time in 5-minute steps (quick-pick strip plus hour and minute wheels)
  - A booked time can't be taken twice; overlapping bookings are refused on the server
  - Clients can upload up to 3 inspiration photos
  - The deposit is deducted from the final price. The client sees the banking details only after booking, plus a "send proof on WhatsApp" button
  - Add to Google Calendar and Apple/Outlook (.ics) buttons

**Admin** at `/admin`
- Bookings: awaiting deposit, confirmed, history, and a "Deposit received" button
- Services and prices, with the public site updating straight away
- Pictures: the main page images and the gallery
- Settings: deposit amount and banking details
- Team: invite other admins by email, remove them, change your own password
- Sign in with email and password, a show/hide eye, "Forgot password?" by email, single-use expiring invite and reset links

**Emails** (via [Brevo](https://www.brevo.com)): booking received, deposit confirmed with calendar links, an alert to the owner, admin invites and password resets.

## Tech

Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · TypeScript · sharp (image processing)

> This Next.js version has breaking changes from older ones. Before changing framework-level code, read the guides in `node_modules/next/dist/docs/`.

## Run it locally

```bash
npm install
cp .env.example .env.local     # then fill in the two admin values
npm run dev
```

Open http://localhost:3000. For the admin, go to http://localhost:3000/admin. The first visit asks you to create the first admin account, using `ADMIN_SETUP_CODE` from `.env.local`.

Useful commands: `npm run lint`, `npm run build`.

## Configuration

Copy `.env.example` to `.env.local`. Real secrets are never committed.

| Variable | Needed for |
|---|---|
| `ADMIN_SESSION_SECRET` | Signing the admin login cookie (24+ random characters) |
| `ADMIN_SETUP_CODE` | Creating the first admin account (one time) |
| `NEXT_PUBLIC_SITE_URL` | Links in emails and SEO. Set to the live domain on Vercel |
| `BREVO_API_KEY`, `BREVO_SENDER_EMAIL` | Sending real emails. Without them emails are only logged |

Business details (address, phone, hours, booking rules) are in [`src/lib/site.ts`](src/lib/site.ts). Prices, photos, deposit and banking details are edited by the owner in the admin.

## Where data lives (read before deploying)

**Right now everything is stored in local files in `data/`** (bookings, admin accounts, prices, uploaded photos). That is handy for development but **does not work on Vercel**, which has no permanent disk. The storage code is isolated in four files, each of which will be replaced by a Neon Postgres version with the same exports (with Row Level Security on every table and a database rule that makes double-booking impossible):

| File | Holds |
|---|---|
| `src/lib/store.ts` | bookings |
| `src/lib/content-store.ts` | services, gallery, page pictures, settings |
| `src/lib/admin-users.ts` | admin accounts and invite/reset links |
| `src/lib/uploads.ts` | client design photos and admin pictures |

## Security notes

- Admin passwords are hashed with scrypt. Invite and reset links are stored only as hashes, work once, and expire (reset 1 hour, invite 7 days).
- Every admin page, server action and API re-checks the login on the server. A removed admin is signed out immediately.
- Failed logins are rate limited. The forgot-password form answers identically for unknown emails.
- Uploaded images are verified as real images, resized, and stripped of location data.
- Banking details are never on a public page.

## Project layout

```
src/app/(site)/   public pages
src/app/admin/    admin login, setup, invite/reset, and the panel
src/app/api/      booking, availability, upload and media endpoints
src/components/   UI components
src/lib/          site config, stores, scheduling, email, calendar
public/images/    optimised photos used by the site
```
