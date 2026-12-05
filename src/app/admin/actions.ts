"use server";
import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { assertAdmin, currentAdmin, endSession, setupCodeOk, startSession } from "@/lib/admin-auth";
import { checkLogin, consumeToken, createAdmin, hasAdmins, makeToken, normEmail, passwordProblem, peekToken, removeAdmin, setPassword, userByEmail, validEmail } from "@/lib/admin-users";
import { updateContent, type PageImageKey, type Settings } from "@/lib/content-store";
import type { Photo, Service } from "@/lib/content";
import { confirmBooking, setBookingStatus, type Booking } from "@/lib/store";
import { emailConfigured, sendAdminInvite, sendDepositConfirmed, sendPasswordReset } from "@/lib/email";
import { site } from "@/lib/site";

const IMG_OK = /^\/(images\/[\w.-]+\.(jpg|jpeg|png|webp)|api\/media\/[a-f0-9]{32}\.jpg)$/;
const PAGE_KEYS: PageImageKey[] = ["homeHero", "homeHeroSmall1", "homeHeroSmall2", "homeAbout", "aboutMain"];
type Result = { ok: true } | { ok: false; error: string };
const fail = (error: string): Result => ({ ok: false, error });

// ---------- login & accounts ----------
type FormState = { error?: string; message?: string; email?: string; name?: string } | undefined;
const attempts = new Map<string, number[]>();
/** Returns true (and records the attempt) when this visitor has tried too often. */
async function throttled(bucket: string, max: number) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const recent = (attempts.get(key) ?? []).filter((t) => now - t < 15 * 60_000);
  attempts.set(key, [...recent, now]);
  return recent.length >= max;
}
/** A success wipes the slate, so only failed or repeated attempts count against the limit. */
async function forgive(bucket: string) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  attempts.delete(`${bucket}:${ip}`);
}
const str = (f: FormData, k: string) => String(f.get(k) ?? "");
/** An error that also hands back the non-secret fields, so the form can refill them (React clears the form after every submit). */
const bad = (f: FormData, error: string): FormState => ({ error, email: str(f, "email").slice(0, 120), name: str(f, "name").slice(0, 60) });
const TOO_MANY = "Too many attempts. Please wait 15 minutes.";

export async function login(_: FormState, form: FormData): Promise<FormState> {
  if (await throttled("login", 8)) return bad(form, TOO_MANY);
  const user = await checkLogin(str(form, "email"), str(form, "password"));
  if (!user) return bad(form, "Wrong email or password.");
  await forgive("login");
  await startSession(user.id);
  redirect("/admin");
}

/** First-time setup: the very first admin account, protected by the setup code. Closed once an admin exists. */
export async function setupFirstAdmin(_: FormState, form: FormData): Promise<FormState> {
  if (await throttled("setup", 8)) return bad(form, TOO_MANY);
  if (await hasAdmins()) return bad(form, "Setup is already done. Please sign in.");
  if (!setupCodeOk(str(form, "code"))) return bad(form, "That setup code is not right.");
  const email = normEmail(str(form, "email"));
  const name = str(form, "name").trim();
  const pw = str(form, "password");
  if (!validEmail(email)) return bad(form, "Please enter a valid email address.");
  if (name.length < 2) return bad(form, "Please enter your name.");
  const problem = passwordProblem(pw);
  if (problem) return bad(form, problem);
  if (pw !== str(form, "confirm")) return bad(form, "The two passwords don't match.");
  const u = await createAdmin(email, name, pw);
  if (u === "exists") return bad(form, "Setup is already done. Please sign in.");
  await forgive("setup");
  await startSession(u.id);
  redirect("/admin");
}

/** Always answers the same way, so nobody can use this form to find out which emails are admins. */
export async function forgotPassword(_: FormState, form: FormData): Promise<FormState> {
  if (await throttled("forgot", 5)) return bad(form, TOO_MANY);
  const email = normEmail(str(form, "email"));
  if (!validEmail(email)) return bad(form, "Please enter a valid email address.");
  const u = await userByEmail(email);
  if (u) {
    const link = `${site.url}/admin/reset/${await makeToken("reset", email)}`;
    const sent = await sendPasswordReset(email, link);
    if (!sent && process.env.NODE_ENV !== "production") console.log(`[dev] password reset link for ${email}: ${link}`);
  }
  return { message: "If that email belongs to an admin, we've sent a link to reset the password. It expires in 1 hour." };
}

export async function resetPassword(token: string, _: FormState, form: FormData): Promise<FormState> {
  if (await throttled("reset", 10)) return bad(form, TOO_MANY);
  const pw = str(form, "password");
  const problem = passwordProblem(pw);
  if (problem) return bad(form, problem);
  if (pw !== str(form, "confirm")) return bad(form, "The two passwords don't match.");
  const t = await consumeToken("reset", token);
  if (!t) return bad(form, "This link has expired or was already used. Please ask for a new one.");
  const u = await userByEmail(t.email);
  if (!u) return bad(form, "This account no longer exists.");
  await setPassword(u.id, pw);
  await forgive("reset");
  await startSession(u.id);
  redirect("/admin");
}

export async function acceptInvite(token: string, _: FormState, form: FormData): Promise<FormState> {
  if (await throttled("invite", 10)) return bad(form, TOO_MANY);
  const name = str(form, "name").trim();
  const pw = str(form, "password");
  if (name.length < 2) return bad(form, "Please enter your name.");
  const problem = passwordProblem(pw);
  if (problem) return bad(form, problem);
  if (pw !== str(form, "confirm")) return bad(form, "The two passwords don't match.");
  if (!(await peekToken("invite", token))) return bad(form, "This invitation has expired or was already used. Ask for a new one.");
  const t = await consumeToken("invite", token);
  if (!t) return bad(form, "This invitation has expired or was already used. Ask for a new one.");
  const u = await createAdmin(t.email, name, pw);
  if (u === "exists") return bad(form, "An admin with this email already exists. Please sign in.");
  await forgive("invite");
  await startSession(u.id);
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

/** Invite someone by email. Also returns the link so it can be sent by WhatsApp if email isn't set up yet. */
export async function inviteAdmin(email: string): Promise<Result & { link?: string; emailed?: boolean }> {
  const me = await currentAdmin();
  if (!me) throw new Error("Not authorised");
  const e = normEmail(email);
  if (!validEmail(e)) return fail("Please enter a valid email address.");
  if (await userByEmail(e)) return fail("That person is already an admin.");
  const link = `${site.url}/admin/invite/${await makeToken("invite", e)}`;
  const emailed = await sendAdminInvite(e, me.name, link);
  return { ok: true, link, emailed };
}

export async function removeAdminUser(id: string): Promise<Result> {
  const me = await currentAdmin();
  if (!me) throw new Error("Not authorised");
  if (me.id === id) return fail("You can't remove your own account. Ask another admin to do it.");
  const r = await removeAdmin(id);
  return r === "ok" ? { ok: true } : fail(r === "last" ? "You can't remove the last admin." : "Admin not found.");
}

export async function changeMyPassword(_: FormState, form: FormData): Promise<FormState> {
  const me = await currentAdmin();
  if (!me) throw new Error("Not authorised");
  if (await throttled("chpw", 8)) return bad(form, TOO_MANY);
  if (!(await checkLogin(me.email, str(form, "current")))) return bad(form, "Your current password is not right.");
  const pw = str(form, "password");
  const problem = passwordProblem(pw);
  if (problem) return bad(form, problem);
  if (pw !== str(form, "confirm")) return bad(form, "The two new passwords don't match.");
  await setPassword(me.id, pw);
  await forgive("chpw");
  return { message: "Password changed." };
}

export async function mailStatus() {
  await assertAdmin();
  return emailConfigured();
}

// ---------- services & prices ----------
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "service";

export async function saveService(input: Service & { isNew?: boolean }): Promise<Result & { slug?: string }> {
  await assertAdmin();
  const name = String(input.name ?? "").trim().slice(0, 80);
  const blurb = String(input.blurb ?? "").trim().slice(0, 200);
  const category = String(input.category ?? "").trim().slice(0, 40);
  const price = Math.round(Number(input.price));
  const minutes = Math.round(Number(input.minutes));
  if (name.length < 2) return fail("Please enter a name.");
  if (!category) return fail("Please choose a category.");
  if (!Number.isFinite(price) || price < 0 || price > 20000) return fail("Price must be between R0 and R20 000.");
  if (!Number.isFinite(minutes) || minutes < 5 || minutes > 600) return fail("Duration must be between 5 and 600 minutes.");
  if (!IMG_OK.test(input.image)) return fail("Please add a picture for this service.");

  let slug = input.slug;
  await updateContent((c) => {
    const existing = input.isNew ? undefined : c.services.find((s) => s.slug === input.slug);
    if (existing) {
      Object.assign(existing, { name, blurb, category, price, minutes, image: input.image, visible: input.visible !== false });
    } else {
      const base = slugify(name);
      let n = 2;
      slug = base;
      while (c.services.some((s) => s.slug === slug)) slug = `${base}-${n++}`;
      c.services.push({ slug, name, blurb, category, price, minutes, image: input.image, visible: input.visible !== false });
    }
  });
  updateTag("content");
  return { ok: true, slug };
}

export async function deleteService(slug: string): Promise<Result> {
  await assertAdmin();
  await updateContent((c) => { c.services = c.services.filter((s) => s.slug !== slug); });
  updateTag("content");
  return { ok: true };
}

// ---------- pictures ----------
export async function savePageImage(key: PageImageKey, url: string): Promise<Result> {
  await assertAdmin();
  if (!PAGE_KEYS.includes(key) || !IMG_OK.test(url)) return fail("Invalid picture.");
  await updateContent((c) => { c.pageImages[key] = url; });
  updateTag("content");
  return { ok: true };
}

export async function saveGallery(list: Photo[]): Promise<Result> {
  await assertAdmin();
  if (!Array.isArray(list) || list.length > 200) return fail("Invalid gallery.");
  const clean: Photo[] = [];
  for (const p of list) {
    if (!IMG_OK.test(p.src)) return fail("Invalid picture in the gallery.");
    clean.push({ src: p.src, alt: String(p.alt ?? "").trim().slice(0, 160) || "Nail art by Sky Saloon, Pretoria", tag: String(p.tag ?? "").trim().slice(0, 24) || "Nails", ...(p.pos ? { pos: String(p.pos).slice(0, 20) } : {}) });
  }
  await updateContent((c) => { c.gallery = clean; });
  updateTag("content");
  return { ok: true };
}

// ---------- settings ----------
export async function saveSettings(input: Settings): Promise<Result> {
  await assertAdmin();
  const deposit = Math.round(Number(input.depositAmount));
  if (!Number.isFinite(deposit) || deposit < 0 || deposit > 2000) return fail("Deposit must be between R0 and R2 000.");
  const t = (v: unknown, n = 60) => String(v ?? "").trim().slice(0, n);
  const bank = { name: t(input.bank?.name), accountName: t(input.bank?.accountName), accountNumber: t(input.bank?.accountNumber, 20), accountType: t(input.bank?.accountType, 20), branchCode: t(input.bank?.branchCode, 12) };
  await updateContent((c) => { c.settings = { depositAmount: deposit, bank }; });
  updateTag("content");
  return { ok: true };
}

// ---------- bookings ----------
export async function changeBookingStatus(id: string, status: Booking["status"]): Promise<Result> {
  await assertAdmin();
  if (!["confirmed", "completed", "cancelled", "no_show"].includes(status)) return fail("Invalid status.");
  if (status === "confirmed") {
    const r = await confirmBooking(id);
    if (r === "clash") return fail("That time has since been booked by someone else. Please arrange a new time with the client.");
    if (!r) return fail("Booking not found.");
    await sendDepositConfirmed(r);
    return { ok: true };
  }
  const b = await setBookingStatus(id, status);
  return b ? { ok: true } : fail("Booking not found.");
}
