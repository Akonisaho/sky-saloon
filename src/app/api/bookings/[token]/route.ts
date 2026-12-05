import { NextResponse } from "next/server";
import { site } from "@/lib/site";
import { findByToken } from "@/lib/store";
import { getContentFresh } from "@/lib/content-store";

export async function GET(_: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const b = /^[a-f0-9]{32}$/.test(token) ? await findByToken(token) : null;
  if (!b) return NextResponse.json({ error: "Not found" }, { status: 404 });
  // Banking details are only revealed to the person holding their private booking link.
  const { settings } = await getContentFresh();
  const holdUntil = b.createdAt + site.holdMinutes * 60_000;
  return NextResponse.json({
    code: b.code, status: b.status, date: b.date, start: b.start, minutes: b.minutes,
    serviceNames: b.serviceNames, designs: b.designs ?? [], total: b.total, deposit: b.deposit, name: b.name, holdUntil,
    bank: b.status === "awaiting_deposit" ? settings.bank : null,
  });
}
