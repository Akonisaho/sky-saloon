// Shared by the booking form (browser) and the booking API (server), so both agree.
export const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * A number WhatsApp can reach, in international form (+27821234567), or null.
 * South African mobiles (06x, 07x, 08x, or +27 / 27 versions) or any other international +number.
 * Landlines (012...) are refused because clients can't be messaged on them.
 */
export function normalizePhone(input: string): string | null {
  const raw = input.trim().replace(/[\s\-().]/g, "");
  const sa = raw.match(/^(?:\+27|0027|27|0)([6-8]\d{8})$/);
  if (sa) return `+27${sa[1]}`;
  return /^\+[1-9]\d{7,14}$/.test(raw) ? raw : null;
}
