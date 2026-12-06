// Transactional email through Brevo (https://developers.brevo.com/reference/sendtransacemail).
// Needs BREVO_API_KEY and BREVO_SENDER_EMAIL (a sender you verified in Brevo). Without them, emails are
// only logged to the server console, so the whole site still works locally.
import { fullAddress, site, waLink } from "./site";
import { googleCalendarUrl } from "./calendar";
import type { Booking } from "./store";

type Mail = { to: string; toName?: string; subject: string; html: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

async function send(original: Mail): Promise<boolean> {
  // Test switch: while EMAIL_TEST_RECIPIENT is set, EVERY email goes to that one address instead of the real
  // recipient, with the intended recipient in the subject. Remove it from .env.local to go live.
  const testTo = process.env.EMAIL_TEST_RECIPIENT;
  const m: Mail = testTo ? { ...original, to: testTo, toName: undefined, subject: `[test for ${original.to}] ${original.subject}` } : original;

  if (process.env.EMAIL_DUMP_DIR && process.env.NODE_ENV !== "production") {
    const { writeFile, mkdir } = await import("fs/promises");
    await mkdir(process.env.EMAIL_DUMP_DIR, { recursive: true });
    await writeFile(`${process.env.EMAIL_DUMP_DIR}/${Date.now()}-${original.subject.replace(/[^a-z0-9]+/gi, "-").slice(0, 40)}.html`, m.html);
  }

  // Safety net: on a developer machine, real people are never emailed by accident. Only the test address above,
  // or nobody (the email is just logged). Deployed builds (NODE_ENV=production) send normally.
  if (process.env.NODE_ENV !== "production" && !testTo) {
    console.log(`[email:dev-not-sent] would email ${m.to}: "${m.subject}" (set EMAIL_TEST_RECIPIENT in .env.local to receive test emails yourself)`);
    return false;
  }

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
    else console.log(`[email:brevo] sent "${m.subject}" to ${m.to}`);
    return r.ok;
  } catch (e) {
    console.error("[email:brevo] request failed", e);
    return false;
  }
}

// Email clients ignore web fonts and most CSS, so this is built from inline styles and a table layout.
// Georgia italic stands in for the site's script/serif headings.
// Email apps load images from the internet, so the logo needs a public address. On localhost nothing outside
// this PC can reach it, so until the site is deployed we fall back to the copy on GitHub.
const logoUrl = /localhost|127\.0\.0\.1/.test(site.url)
  ? "https://raw.githubusercontent.com/Akonisaho/sky-saloon/main/public/images/email-logo.png"
  : `${site.url}/images/email-logo.png`;

const SERIF = "Georgia,'Times New Roman',serif";
const SANS = "Arial,Helvetica,sans-serif";

const layout = (title: string, body: string, preheader = "") => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:#ffeef6;font-family:${SANS};color:#3a1230">
<span style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffeef6"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
  <tr><td align="center" style="background:#ff4f9a;background-image:linear-gradient(135deg,#ff7eb6,#ff4f9a);border-radius:24px 24px 0 0;padding:28px 20px 24px">
    <img src="${esc(logoUrl)}" width="64" height="64" alt="" style="border-radius:50%;border:3px solid #fff;display:block;margin:0 auto 10px">
    <div style="font-family:${SERIF};font-style:italic;font-size:36px;line-height:1.1;color:#fff">Sky Saloon</div>
    <div style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#ffe3f0;margin-top:6px">Beauty Boutique &middot; Pretoria</div>
  </td></tr>
  <tr><td style="background:#fff;padding:30px 28px 26px;border-radius:0 0 24px 24px">
    <h1 style="margin:0 0 14px;font-family:${SERIF};font-size:26px;line-height:1.25;font-weight:normal;color:#3a1230">${esc(title)}</h1>
    <div style="font-size:15px;line-height:1.6">${body}</div>
  </td></tr>
  <tr><td align="center" style="padding:18px 10px 0;font-size:12px;line-height:1.7;color:#8a6a80">
    ${esc(fullAddress)}<br>
    <a href="${esc(waLink("Hi Sky Saloon! "))}" style="color:#c2185b;text-decoration:none">WhatsApp ${esc(site.phone)}</a> &middot;
    <a href="${esc(site.instagram)}" style="color:#c2185b;text-decoration:none">${esc(site.instagramHandle)}</a><br>
    <span style="color:#b79aac">Mon&ndash;Sat 09:00&ndash;17:00</span>
  </td></tr>
</table></td></tr></table></body></html>`;

const btn = (href: string, label: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 6px"><tr><td style="background:#ff4f9a;background-image:linear-gradient(135deg,#ff7eb6,#ff4f9a);border-radius:999px"><a href="${esc(href)}" style="display:inline-block;padding:14px 30px;font-size:13px;letter-spacing:1.5px;text-transform:uppercase;color:#fff;text-decoration:none;font-weight:bold">${esc(label)}</a></td></tr></table>`;

const money = (n: number) => `R${n.toLocaleString("en-ZA")}`;
const niceDate = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-ZA", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const row = (k: string, v: string) => `<tr><td style="padding:7px 0;width:96px;vertical-align:top;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#a0708f">${k}</td><td style="padding:7px 0;vertical-align:top;font-size:15px">${v}</td></tr>`;
const summary = (b: Booking) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fff0f7;border-radius:16px;margin:18px 0"><tr><td style="padding:12px 20px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${row("Reference", `<b style="white-space:nowrap;letter-spacing:1px">${esc(b.code)}</b>`)}
${row("When", `<b>${esc(niceDate(b.date))}</b><br>${esc(b.start)}`)}
${row("Services", b.serviceNames.map(esc).join("<br>"))}
${row("Total", `${money(b.total)}<br><span style="font-size:13px;color:#8a6a80">Deposit ${money(b.deposit)} &middot; balance at your appointment ${money(b.total - b.deposit)}</span>`)}
</table></td></tr></table>`;

const holdUntil = (b: Booking) => new Date(b.createdAt + site.holdMinutes * 60_000).toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Johannesburg" });

const bookingLink = (b: Booking) => `${site.url}/book/confirmed?t=${b.token}`;

/** New booking: tell the client it's received (deposit needed) and alert Sky. */
export async function sendBookingEmails(b: Booking) {
  const first = esc(b.name.split(" ")[0]);
  await Promise.all([
    send({
      to: b.email, toName: b.name, subject: `Booking received: ${b.code}`,
      html: layout(`Thank you, ${b.name.split(" ")[0]}!`,
        `<p style="margin:0 0 4px">We've got your booking request, ${first}. Your time is <b>held for ${Math.round(site.holdMinutes / 60)} hours</b> (until ${esc(holdUntil(b))}).</p>
<p style="margin:12px 0 0">To confirm it, pay the <b>${money(b.deposit)} deposit</b> by EFT and send the proof of payment to us on WhatsApp with your reference. The deposit comes off your final price.</p>
${summary(b)}${btn(bookingLink(b), "Banking details & send proof")}
<p style="margin:18px 0 0;font-size:13px;color:#8a6a80">Can't see our emails? Please check your spam or promotions folder and mark us as safe.</p>`,
        `Pay the ${money(b.deposit)} deposit to secure ${niceDate(b.date)} at ${b.start}`),
    }),
    send({
      to: site.email, toName: site.name, subject: `New booking ${b.code}: ${b.name}`,
      html: layout("New booking \u2728",
        `<p style="margin:0"><b style="font-size:17px">${esc(b.name)}</b><br>
<a href="tel:${esc(b.phone)}" style="color:#c2185b;text-decoration:none">${esc(b.phone)}</a> &middot; <a href="mailto:${esc(b.email)}" style="color:#c2185b;text-decoration:none">${esc(b.email)}</a></p>
${summary(b)}
${b.notes ? `<p style="margin:0 0 8px;padding:12px 16px;background:#fff8e6;border-radius:12px;font-size:14px"><b>Notes:</b> ${esc(b.notes)}</p>` : ""}
${b.designs.length ? `<p style="margin:0 0 8px;font-size:14px">&#128247; ${b.designs.length} inspiration photo${b.designs.length > 1 ? "s" : ""} attached. Open the booking in the admin to see ${b.designs.length > 1 ? "them" : "it"}.</p>` : ""}
<p style="margin:12px 0 0;font-size:14px;color:#8a6a80">Status: awaiting deposit. When the EFT lands, tap <b>Deposit received</b> in the admin.</p>
${btn(`${site.url}/admin`, "Open admin")}`,
        `${b.name}, ${niceDate(b.date)} at ${b.start}`),
    }),
  ]);
}

/** Sky confirmed the deposit: the final confirmation with calendar buttons. */
export async function sendDepositConfirmed(b: Booking) {
  const first = esc(b.name.split(" ")[0]);
  await send({
    to: b.email, toName: b.name, subject: `Confirmed: ${niceDate(b.date)} at ${b.start}`,
    html: layout("Your booking is confirmed \u2713",
      `<p style="margin:0">We've received your deposit, ${first}. Your appointment is locked in. We can't wait to see you!</p>
${summary(b)}${btn(googleCalendarUrl(b), "Add to Google Calendar")}
<p style="margin:14px 0 0;font-size:14px">Apple or Outlook calendar? <a href="${esc(`${site.url}/api/bookings/${b.token}/ics`)}" style="color:#c2185b">Download the calendar file</a>.</p>
<p style="margin:14px 0 0;font-size:14px">Running late or need to change something? <a href="${esc(waLink(`Hi Sky Saloon, about booking ${b.code}: `))}" style="color:#c2185b">Message us on WhatsApp</a>.</p>
<p style="margin:14px 0 0;font-size:14px;color:#8a6a80">Find us: ${esc(fullAddress)}.</p>`,
      `${niceDate(b.date)} at ${b.start}, see you then`),
  });
}

/** The day before: a friendly reminder with the details, the balance due and a way to change plans. */
export async function sendReminder(b: Booking): Promise<boolean> {
  const first = esc(b.name.split(" ")[0]);
  return send({
    to: b.email, toName: b.name, subject: `See you tomorrow at ${b.start}, ${b.name.split(" ")[0]}!`,
    html: layout("See you tomorrow \u2728",
      `<p style="margin:0">Just a little reminder, ${first}: your appointment at ${esc(site.name)} is <b>tomorrow at ${esc(b.start)}</b>.</p>
${summary(b)}
<p style="margin:0 0 6px;font-size:14px">Please bring the balance of <b>${money(b.total - b.deposit)}</b> (cash or EFT). Come with clean, bare nails if you can, and arrive a few minutes early.</p>
${btn(googleCalendarUrl(b), "Add to Google Calendar")}
<p style="margin:14px 0 0;font-size:14px">Need to change or cancel? Please tell us as early as you can on <a href="${esc(waLink(`Hi Sky Saloon, about booking ${b.code}: `))}" style="color:#c2185b">WhatsApp</a>.</p>
<p style="margin:14px 0 0;font-size:14px;color:#8a6a80">Find us: ${esc(fullAddress)}.</p>`,
      `Tomorrow at ${b.start}, ${b.serviceNames.join(", ")}`),
  });
}

/** The deposit did not arrive in time, so the held time was given back. */
export async function sendHoldExpired(b: Booking): Promise<boolean> {
  const first = esc(b.name.split(" ")[0]);
  return send({
    to: b.email, toName: b.name, subject: `Your held time was released: ${b.code}`,
    html: layout("Your time was released",
      `<p style="margin:0">Hi ${first}, we didn't receive the deposit for your booking within ${Math.round(site.holdMinutes / 60)} hours, so we released <b>${esc(niceDate(b.date))} at ${esc(b.start)}</b> for other clients.</p>
${summary(b)}
<p style="margin:0 0 6px;font-size:14px"><b>Already paid?</b> Please <a href="${esc(waLink(`Hi Sky Saloon, I paid the deposit for ${b.code}. `))}" style="color:#c2185b">send us the proof on WhatsApp</a> and we'll sort it out straight away.</p>
<p style="margin:0;font-size:14px">Still want it? That time may still be free:</p>
${btn(`${site.url}/book`, "Book again")}`,
      `We released ${niceDate(b.date)} at ${b.start}`),
  });
}

export async function sendAdminInvite(to: string, invitedBy: string, link: string) {
  return send({
    to, subject: `You're invited to manage ${site.name}`,
    html: layout("You're invited",
      `<p style="margin:0"><b>${esc(invitedBy)}</b> invited you to the ${esc(site.name)} admin, where you can manage bookings, prices and pictures.</p>
${btn(link, "Create my password")}
<p style="margin:14px 0 0;font-size:13px;color:#8a6a80">This link works once and expires in 7 days. If you weren't expecting this, you can ignore this email.</p>`,
      `${invitedBy} invited you to manage ${site.name}`),
  });
}

export async function sendPasswordReset(to: string, link: string) {
  return send({
    to, subject: "Reset your admin password",
    html: layout("Reset your password",
      `<p style="margin:0">Someone asked to reset the password for the ${esc(site.name)} admin. If that was you, choose a new one below.</p>
${btn(link, "Choose a new password")}
<p style="margin:14px 0 0;font-size:13px;color:#8a6a80">This link works once and expires in 1 hour. If you didn't ask for this, you can ignore this email and your password stays the same.</p>`,
      "Choose a new admin password"),
  });
}

export const emailConfigured = () => Boolean(process.env.BREVO_API_KEY && process.env.BREVO_SENDER_EMAIL);
