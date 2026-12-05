// DEV STORE: bookings saved in data/bookings.json so the flow works without a database.
// When Neon is connected this file is replaced by a Postgres version with the same exports,
// where a unique/exclusion constraint makes double-booking impossible at the database level.
import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";
import { site } from "./site";
import { toMin, type Busy } from "./schedule";

export type Booking = {
  id: string; code: string; token: string;
  date: string; start: string; minutes: number;
  serviceSlugs: string[]; serviceNames: string[];
  total: number; deposit: number;
  name: string; phone: string; email: string; notes: string; designs: string[];
  status: "awaiting_deposit" | "confirmed" | "completed" | "cancelled" | "no_show";
  createdAt: number;
};

const FILE = path.join(process.cwd(), "data", "bookings.json");
let chain: Promise<unknown> = Promise.resolve();
const locked = <T,>(fn: () => Promise<T>): Promise<T> => { const r = chain.then(fn, fn); chain = r.catch(() => {}); return r; };

async function read(): Promise<Booking[]> {
  try { return JSON.parse(await fs.readFile(FILE, "utf8")); } catch { return []; }
}
async function write(all: Booking[]) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(all, null, 2));
}

const live = (b: Booking) =>
  b.status === "confirmed" || b.status === "completed" ||
  (b.status === "awaiting_deposit" && Date.now() - b.createdAt < site.holdMinutes * 60_000);

export const busyOn = (date: string): Promise<Busy[]> =>
  locked(async () => (await read()).filter((b) => b.date === date && live(b)).map((b) => ({ start: b.start, minutes: b.minutes })));

export function createBooking(input: Omit<Booking, "id" | "code" | "token" | "status" | "createdAt">): Promise<Booking | "taken"> {
  return locked(async () => {
    const all = await read();
    const s = toMin(input.start);
    const clash = all.some((b) => b.date === input.date && live(b) && s < toMin(b.start) + b.minutes && toMin(b.start) < s + input.minutes);
    if (clash) return "taken" as const;
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const code = "SKY-" + Array.from(randomBytes(5), (x) => alphabet[x % alphabet.length]).join("");
    const b: Booking = { ...input, id: randomBytes(8).toString("hex"), code, token: randomBytes(16).toString("hex"), status: "awaiting_deposit", createdAt: Date.now() };
    await write([...all, b]);
    return b;
  });
}

export const findByToken = (token: string) => locked(async () => (await read()).find((b) => b.token === token) ?? null);

export const listBookings = () => locked(async () => (await read()).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start)));

export function setBookingStatus(id: string, status: Booking["status"]) {
  return locked(async () => {
    const all = await read();
    const b = all.find((x) => x.id === id);
    if (!b) return null;
    b.status = status;
    await write(all);
    return b;
  });
}

export const isLive = live;

/** Marks a booking confirmed (deposit received). If its hold had expired, makes sure nobody took the slot meanwhile. */
export function confirmBooking(id: string): Promise<Booking | "clash" | null> {
  return locked(async () => {
    const all = await read();
    const b = all.find((x) => x.id === id);
    if (!b) return null;
    if (b.status !== "confirmed") {
      const s = toMin(b.start);
      const clash = all.some((o) => o.id !== b.id && o.date === b.date && live(o) && s < toMin(o.start) + o.minutes && toMin(o.start) < s + b.minutes);
      if (clash) return "clash" as const;
      b.status = "confirmed";
      await write(all);
    }
    return b;
  });
}
