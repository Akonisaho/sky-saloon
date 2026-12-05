import { NextResponse } from "next/server";
import { getContentFresh, visibleServices } from "@/lib/content-store";
import { dateInRange, freeRanges, isDate, startOk } from "@/lib/schedule";
import { busyOn, createBooking } from "@/lib/store";
import { sendBookingEmails } from "@/lib/email";
import { UPLOAD_ID, uploadExists } from "@/lib/uploads";
import { EMAIL_OK, normalizePhone } from "@/lib/validate";

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3600_000);
  recent.push(now); hits.set(ip, recent);
  return recent.length > 8;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (limited(ip)) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  if (body.website) return NextResponse.json({ ok: true }); // honeypot

  const str = (k: string, max: number) => String(body[k] ?? "").trim().slice(0, max);
  const name = str("name", 80), rawPhone = str("phone", 30), phone = normalizePhone(rawPhone) ?? "", email = str("email", 120).toLowerCase(), notes = str("notes", 500);
  const date = str("date", 10), start = str("start", 5);
  const slugs = Array.isArray(body.services) ? [...new Set(body.services.map(String))].slice(0, 6) : [];

  const designs = Array.isArray(body.designs) ? [...new Set(body.designs.map(String))].slice(0, 3) : [];
  if (designs.some((d) => !UPLOAD_ID.test(d))) return NextResponse.json({ error: "Invalid design photo." }, { status: 400 });
  for (const d of designs) if (!(await uploadExists(d))) return NextResponse.json({ error: "A design photo was not found. Please upload it again." }, { status: 400 });

  const content = await getContentFresh();
  const available = visibleServices(content);
  const chosen = slugs.map((s) => available.find((x) => x.slug === s));
  if (!slugs.length || chosen.some((c) => !c)) return NextResponse.json({ error: "Please choose valid services." }, { status: 400 });
  if (name.length < 2) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  if (!phone) return NextResponse.json({ error: "Please enter a valid WhatsApp number, for example 060 123 4567." }, { status: 400 });
  if (!EMAIL_OK.test(email)) return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  if (!isDate(date) || !dateInRange(date)) return NextResponse.json({ error: "Please choose a valid date." }, { status: 400 });

  const list = chosen as NonNullable<(typeof chosen)[number]>[];
  const minutes = list.reduce((a, s) => a + s.minutes, 0); // price and time are computed on the server
  const total = list.reduce((a, s) => a + s.price, 0);
  if (!startOk(freeRanges(date, minutes, await busyOn(date)), start)) return NextResponse.json({ error: "Sorry, that time was just taken. Please pick another." }, { status: 409 });

  const result = await createBooking({
    date, start, minutes, serviceSlugs: slugs, serviceNames: list.map((s) => s.name),
    total, deposit: Math.min(content.settings.depositAmount, total), name, phone, email, notes, designs,
  });
  if (result === "taken") return NextResponse.json({ error: "Sorry, that time was just taken. Please pick another." }, { status: 409 });

  await sendBookingEmails(result);
  return NextResponse.json({ token: result.token, code: result.code }, { status: 201 });
}
