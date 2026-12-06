// Bookings, stored in Neon Postgres (see db/migrations/001_init.sql).
// Double-booking is impossible by construction: the database has an exclusion constraint that rejects
// any two blocking bookings overlapping on the same day, so even a bug in this file can't create one.
//
// Public visitors (role sky_web) reach bookings ONLY through the web_* database functions.
// The signed-in admin (role sky_admin) uses the table directly.
import { randomBytes } from "crypto";
import { admin, web } from "./db";
import { site } from "./site";
import { fromMin, toMin, type Busy } from "./schedule";

export type Booking = {
  id: string; code: string; token: string;
  date: string; start: string; minutes: number;
  serviceSlugs: string[]; serviceNames: string[];
  total: number; deposit: number;
  name: string; phone: string; email: string; notes: string; designs: string[];
  status: "awaiting_deposit" | "confirmed" | "completed" | "cancelled" | "no_show";
  createdAt: number;
};

/** The shape the database functions return (booking_to_json). */
type Row = Omit<Booking, "start" | "createdAt"> & { start_min: number; createdAt: number | string };
const toBooking = ({ start_min, createdAt, ...b }: Row): Booking => ({ ...b, start: fromMin(start_min), createdAt: Number(createdAt) });

const live = (b: Booking) =>
  b.status === "confirmed" || b.status === "completed" ||
  (b.status === "awaiting_deposit" && Date.now() - b.createdAt < site.holdMinutes * 60_000);

export const isLive = live;

export async function busyOn(date: string): Promise<Busy[]> {
  const r = await web().query<{ start_min: number; minutes: number }>("select start_min, minutes from web_busy_on($1::date)", [date]);
  return r.rows.map((x) => ({ start: fromMin(x.start_min), minutes: x.minutes }));
}

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const randomCode = () => "SKY-" + Array.from(randomBytes(5), (x) => alphabet[x % alphabet.length]).join("");

/** SKY-Amahle: the client's first name, so Sky can spot the EFT on her bank statement. If it is already taken the
 *  database adds a number (SKY-Amahle2). Names with no usable letters fall back to a random code. */
export function referenceFor(name: string): string {
  const first = name.trim().split(/\s+/)[0] ?? "";
  const letters = first.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z]/g, "").slice(0, 12);
  return letters.length >= 2 ? "SKY-" + letters[0].toUpperCase() + letters.slice(1).toLowerCase() : randomCode();
}

export async function createBooking(input: Omit<Booking, "id" | "code" | "token" | "status" | "createdAt">): Promise<Booking | "taken"> {
  for (let attempt = 0; attempt < 6; attempt++) {
    const payload = {
      id: randomBytes(8).toString("hex"), code: referenceFor(input.name), token: randomBytes(16).toString("hex"),
      date: input.date, start_min: toMin(input.start), minutes: input.minutes,
      serviceSlugs: input.serviceSlugs, serviceNames: input.serviceNames,
      total: input.total, deposit: input.deposit,
      name: input.name, phone: input.phone, email: input.email, notes: input.notes, designs: input.designs,
      holdMinutes: site.holdMinutes,
    };
    try {
      const r = await web().query<{ r: Row | null }>("select web_create_booking($1::jsonb) as r", [JSON.stringify(payload)]);
      return r.rows[0].r ? toBooking(r.rows[0].r) : "taken";
    } catch (e) {
      if ((e as { code?: string }).code === "23505") continue; // two people with the same name booked at the same instant: the database picks the next number
      throw e;
    }
  }
  throw new Error("Could not create a booking reference.");
}

export async function findByToken(token: string): Promise<Booking | null> {
  const r = await web().query<{ b: Row | null }>("select web_booking_by_token($1) as b", [token]);
  return r.rows[0].b ? toBooking(r.rows[0].b) : null;
}

/** Banking details, only for a booking that is still awaiting its deposit, found by its private link. */
export async function bankByToken(token: string) {
  const r = await web().query<{ b: { name: string; accountName: string; accountNumber: string; accountType: string; branchCode: string } | null }>("select web_bank_for_token($1) as b", [token]);
  return r.rows[0].b;
}

// ---------- admin only ----------
export async function listBookings(): Promise<Booking[]> {
  const r = await admin().query<{ j: Row }>("select booking_to_json(b) as j from bookings b order by b.date, b.start_min");
  return r.rows.map((x) => toBooking(x.j));
}

export async function setBookingStatus(id: string, status: Booking["status"]): Promise<Booking | null> {
  // Cancelled and no-show bookings stop occupying their time.
  const r = await admin().query<{ j: Row }>(
    `update bookings b set status = $2::text, blocking = case when $2::text in ('cancelled','no_show') then false else blocking end
     where id = $1 returning booking_to_json(b) as j`, [id, status]);
  return r.rows[0] ? toBooking(r.rows[0].j) : null;
}

/** Marks a booking confirmed (deposit received). If its hold had expired and someone else took the time, the database refuses. */
export async function confirmBooking(id: string): Promise<Booking | "clash" | null> {
  try {
    const r = await admin().query<{ j: Row }>(
      "update bookings b set status = 'confirmed', blocking = true where id = $1 returning booking_to_json(b) as j", [id]);
    return r.rows[0] ? toBooking(r.rows[0].j) : null;
  } catch (e) {
    if ((e as { code?: string }).code === "23P01") return "clash"; // exclusion_violation: that time is taken now
    throw e;
  }
}

// ---------- daily job (see /api/cron/daily) ----------
const TODAY_SAST = "(now() at time zone 'Africa/Johannesburg')::date";

/** Frees unpaid holds that ran out. The calendar also does this on every availability check; this makes sure it happens
 *  even on a quiet day. */
export async function releaseExpiredHolds(): Promise<void> {
  await admin().query("select release_expired_holds()");
}

/** Confirmed bookings for tomorrow (South African time) that have not been reminded yet. Each one is claimed in the same
 *  statement, so two overlapping runs can never both pick it up. Call unclaim() if the email fails. */
export async function claimReminders(): Promise<Booking[]> {
  const r = await admin().query<{ j: Row }>(
    `update bookings b set reminded_at = now()
     where status = 'confirmed' and reminded_at is null and date = ${TODAY_SAST} + 1
     returning booking_to_json(b) as j`);
  return r.rows.map((x) => toBooking(x.j));
}

/** Unpaid holds that ran out for an appointment that has not happened yet, claimed once so the client is told once. */
export async function claimExpiredHolds(): Promise<Booking[]> {
  const r = await admin().query<{ j: Row }>(
    `update bookings b set expiry_emailed_at = now()
     where status = 'awaiting_deposit' and not blocking and expiry_emailed_at is null and date >= ${TODAY_SAST}
     returning booking_to_json(b) as j`);
  return r.rows.map((x) => toBooking(x.j));
}

export async function unclaim(id: string, what: "reminder" | "expiry"): Promise<void> {
  const col = what === "reminder" ? "reminded_at" : "expiry_emailed_at";
  await admin().query(`update bookings set ${col} = null where id = $1`, [id]);
}
