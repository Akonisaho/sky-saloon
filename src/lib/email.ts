// Transactional email through Brevo (https://developers.brevo.com/reference/sendtransacemail).
// Needs BREVO_API_KEY and BREVO_SENDER_EMAIL (a sender you verified in Brevo). Without them, emails are
// only logged to the server console, so the whole site still works locally.
import { fullAddress, site, waLink } from "./site";
import { googleCalendarUrl } from "./calendar";
import type { Booking } from "./store";

type Mail = { to: string; toName?: string; subject: string; html: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

async function send(m: Mail): Promise<boolean> {
  const key = process.env.BREVO_API_KEY;
  const from = process.env.BREVO_SENDER_EMAIL;
  if (!key || !from) {
    console.log(`[email:not-configured] to=${m.to} subject="${m.subject}"`);
    return false;
  }
  try {
    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ sender: { name: site.name, email: from }, to: [{ email: m.to, name: m.toName }], replyTo: { email: site.email, name: site.name }, subject: m.subject, htmlContent: m.html }),
    });
    if (!r.ok) console.error(`[email:brevo] ${r.status} ${(await r.text()).slice(0, 200)}`);
    return r.ok;
  } catch (e) {
    console.error("[email:brevo] request failed", e);
    return false;
  }
}

const layout = (title: string, body: string) => `<!doctype html><html><body style="margin:0;background:#fff0f7;font-family:Arial,Helvetica,sans-serif;color:#3a1230">
<div style="max-width:560px;margin:0 auto;padding:24px 16px">
<div style="text-align:center;padding:12px 0"><span style="font-size:34px;color:#ff4f9a;font-style:italic">Sky Saloon</span><br><span style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#9b2a62">Beauty Boutique, Pretoria</span></div>
<div style="background:#fff;border-radius:20px;padding:28px"><h1 style="margin:0 0 12px;font-size:22px">${esc(title)}</h1>${body}</div>
<p style="text-align:center;font-size:12px;color:#8a6a80;margin-top:16px">${esc(fullAddress)}<br>${esc(site.phone)}</p></div></body></html>`;

const btn = (href: string, label: string) =>
  `<p style="margin:20px 0"><a href="${esc(href)}" style="background:#ff4f9a;color:#fff;text-decoration:none;padding:12px 24px;border-radius:999px;display:inline-block;font-size:14px">${esc(label)}</a></p>`;

const money = (n: number) => `R${n.toLocaleString("en-ZA")}`;
const niceDate = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-ZA", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const summary = (b: Booking) => `<table style="width:100%;font-size:14px;border-collapse:collapse">
<tr><td style="padding:4px 0;color:#8a6a80">Reference</td><td><b>${esc(b.code)}</b></td></tr>
<tr><td style="padding:4px 0;color:#8a6a80">When</td><td>${esc(niceDate(b.date))}, ${esc(b.start)}</td></tr>
<tr><td style="padding:4px 0;color:#8a6a80">Services</td><td>${b.serviceNames.map(esc).join(", ")}</td></tr>
<tr><td style="padding:4px 0;color:#8a6a80">Total</td><td>${money(b.total)} (deposit ${money(b.deposit)}, balance ${money(b.total - b.deposit)})</td></tr></table>`;

const bookingLink = (b: Booking) => `${site.url}/book/confirmed?t=${b.token}`;

/** New booking: tell the client it's received (deposit needed) and alert Sky. */
export async function sendBookingEmails(b: Booking) {
  await Promise.all([
    send({
      to: b.email, toName: b.name, subject: `Booking received: ${b.code}`,
      html: layout(`Thank you, ${b.name.split(" ")[0]}!`, `<p>Your time is held for ${Math.round(site.holdMinutes / 60)} hours. To confirm it, pay the <b>${money(b.deposit)}</b> deposit and send the proof of payment on WhatsApp using your reference <b>${esc(b.code)}</b>. The deposit is taken off your final price.</p>${summary(b)}${btn(bookingLink(b), "See banking details & send proof")}`),
    }),
    send({
      to: site.email, toName: site.name, subject: `New booking ${b.code}: ${b.name}`,
      html: layout("New booking", `<p><b>${esc(b.name)}</b><br>${esc(b.phone)} · ${esc(b.email)}</p>${summary(b)}${b.notes ? `<p><b>Notes:</b> ${esc(b.notes)}</p>` : ""}${b.designs.length ? `<p>${b.designs.length} inspiration photo(s) attached. Open the booking in the admin to see them.</p>` : ""}${btn(`${site.url}/admin`, "Open admin")}`),
    }),
  ]);
}

/** Sky confirmed the deposit: the final confirmation with calendar buttons. */
export async function sendDepositConfirmed(b: Booking) {
  await send({
    to: b.email, toName: b.name, subject: `Confirmed: ${niceDate(b.date)} at ${b.start}`,
    html: layout("Your booking is confirmed ✓", `<p>We've received your deposit. See you soon, ${esc(b.name.split(" ")[0])}!</p>${summary(b)}${btn(googleCalendarUrl(b), "Add to Google Calendar")}<p style="font-size:13px">Apple / Outlook: <a href="${esc(`${site.url}/api/bookings/${b.token}/ics`)}">download the calendar file</a>.</p><p style="font-size:13px">Need to change something? <a href="${esc(waLink(`Hi Sky Saloon, about booking ${b.code}: `))}">WhatsApp us</a>.</p>`),
  });
}

export async function sendAdminInvite(to: string, invitedBy: string, link: string) {
  return send({
    to, subject: `You're invited to manage ${site.name}`,
    html: layout("You're invited", `<p>${esc(invitedBy)} invited you to the ${esc(site.name)} admin, where you can manage bookings, prices and pictures.</p>${btn(link, "Create my password")}<p style="font-size:12px;color:#8a6a80">This link works once and expires in 7 days.</p>`),
  });
}

export async function sendPasswordReset(to: string, link: string) {
  return send({
    to, subject: "Reset your admin password",
    html: layout("Reset your password", `<p>Someone asked to reset the password for the ${esc(site.name)} admin. If that was you, use the button below. If not, you can ignore this email.</p>${btn(link, "Choose a new password")}<p style="font-size:12px;color:#8a6a80">This link works once and expires in 1 hour.</p>`),
  });
}

export const emailConfigured = () => Boolean(process.env.BREVO_API_KEY && process.env.BREVO_SENDER_EMAIL);
