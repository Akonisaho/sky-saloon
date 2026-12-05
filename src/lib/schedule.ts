import { site } from "./site";

export const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
export const fromMin = (n: number) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
export const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T00:00:00Z"));
export const weekday = (date: string) => new Date(date + "T00:00:00Z").getUTCDay();

/** "Now" in South Africa (UTC+2, no DST) as {date, minutes}. */
export function nowSAST() {
  const d = new Date(Date.now() + 2 * 3600_000);
  return { date: d.toISOString().slice(0, 10), minutes: d.getUTCHours() * 60 + d.getUTCMinutes() };
}

export type Busy = { start: string; minutes: number };
/** Any start time from `from` to `to` (inclusive, in `site.timeGranularity` steps) is free for this booking. */
export type Range = { from: string; to: string };

/** Free start-time ranges on a date for a booking that lasts `minutes`. */
export function freeRanges(date: string, minutes: number, busy: Busy[]): Range[] {
  const day = site.schedule[weekday(date)];
  if (!day) return [];
  const G = site.timeGranularity;
  const open = toMin(day[0]);
  const close = toMin(day[1]);
  const now = nowSAST();
  const earliest = date < now.date ? Infinity : date === now.date ? now.minutes + site.minLeadMinutes : 0;
  const out: Range[] = [];
  let cur: { from: number; to: number } | null = null;
  for (let s = open; s + minutes <= close; s += G) {
    const clash = busy.some((b) => { const bs = toMin(b.start); return s < bs + b.minutes && bs < s + minutes; });
    if (!clash && s >= earliest) {
      if (cur && s - cur.to === G) cur.to = s;
      else { if (cur) out.push({ from: fromMin(cur.from), to: fromMin(cur.to) }); cur = { from: s, to: s }; }
    }
  }
  if (cur) out.push({ from: fromMin(cur.from), to: fromMin(cur.to) });
  return out;
}

export function startOk(ranges: Range[], start: string) {
  if (!/^\d{2}:\d{2}$/.test(start)) return false;
  const s = toMin(start);
  if (s % site.timeGranularity !== 0) return false;
  return ranges.some((r) => s >= toMin(r.from) && s <= toMin(r.to));
}

export function dateInRange(date: string) {
  const now = nowSAST();
  const max = new Date(Date.parse(now.date + "T00:00:00Z") + site.maxDaysAhead * 86400_000).toISOString().slice(0, 10);
  return date >= now.date && date <= max;
}
