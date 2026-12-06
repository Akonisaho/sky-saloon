// Runs once a day (see vercel.json). Vercel calls it with "Authorization: Bearer <CRON_SECRET>".
//  1. frees unpaid holds that ran out and tells those clients
//  2. reminds everyone confirmed for tomorrow
import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { sendHoldExpired, sendReminder } from "@/lib/email";
import { claimExpiredHolds, claimReminders, releaseExpiredHolds, unclaim, type Booking } from "@/lib/store";

function authorised(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 16) return false; // never open when no secret is configured
  const got = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  return got.length === want.length && timingSafeEqual(got, want);
}

async function run(list: Booking[], what: "reminder" | "expiry", mail: (b: Booking) => Promise<boolean>) {
  let sent = 0, failed = 0;
  for (const b of list) {
    let ok = false;
    try { ok = await mail(b); } catch { /* counted below */ }
    if (ok) sent++; else { failed++; await unclaim(b.id, what); } // try again at the next run
  }
  return { sent, failed };
}

export async function GET(req: Request) {
  if (!authorised(req)) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  await releaseExpiredHolds();
  const expired = await run(await claimExpiredHolds(), "expiry", sendHoldExpired);
  const reminders = await run(await claimReminders(), "reminder", sendReminder);
  console.log(`[cron:daily] holds released/notified ${JSON.stringify(expired)}, reminders ${JSON.stringify(reminders)}`);
  return NextResponse.json({ expired, reminders });
}
