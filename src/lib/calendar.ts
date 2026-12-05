import { fullAddress, site } from "./site";

// South Africa is UTC+2 all year. Convert local date/time to UTC stamp "YYYYMMDDTHHMMSSZ".
export function utcStamp(date: string, time: string, addMinutes = 0) {
  const [y, mo, d] = date.split("-").map(Number);
  const [h, mi] = time.split(":").map(Number);
  const dt = new Date(Date.UTC(y, mo - 1, d, h - 2, mi + addMinutes));
  return dt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export type CalBooking = { code: string; date: string; start: string; minutes: number; serviceNames: string[] };

const details = (b: CalBooking) => `Booking ${b.code}: ${b.serviceNames.join(", ")}. Questions? WhatsApp ${site.phone}.`;

export function googleCalendarUrl(b: CalBooking) {
  const q = new URLSearchParams({
    action: "TEMPLATE", text: "Nails at Sky Saloon",
    dates: `${utcStamp(b.date, b.start)}/${utcStamp(b.date, b.start, b.minutes)}`,
    details: details(b), location: fullAddress,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function icsFile(b: CalBooking) {
  const esc = (s: string) => s.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Sky Saloon//Booking//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT", `UID:${b.code}@skysaloon`, `DTSTAMP:${utcStamp(b.date, b.start)}`,
    `DTSTART:${utcStamp(b.date, b.start)}`, `DTEND:${utcStamp(b.date, b.start, b.minutes)}`,
    "SUMMARY:Nails at Sky Saloon", `DESCRIPTION:${esc(details(b))}`, `LOCATION:${esc(fullAddress)}`,
    "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:Nail appointment tomorrow", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
}
