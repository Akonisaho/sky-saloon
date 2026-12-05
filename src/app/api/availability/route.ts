import { NextResponse } from "next/server";
import { dateInRange, freeRanges, isDate } from "@/lib/schedule";
import { busyOn } from "@/lib/store";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const date = u.searchParams.get("date") ?? "";
  const minutes = Number(u.searchParams.get("minutes"));
  if (!isDate(date) || !dateInRange(date) || !Number.isInteger(minutes) || minutes < 15 || minutes > 600)
    return NextResponse.json({ ranges: [] }, { status: 400 });
  return NextResponse.json({ ranges: freeRanges(date, minutes, await busyOn(date)) });
}
