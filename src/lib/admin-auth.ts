// Admin login: email + password is exchanged for a signed, httpOnly session cookie. Every admin page, server action and admin API re-checks it on the server.
import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAdminById } from "./admin-users";

const COOKIE = "sky_admin";
const MAX_AGE = 60 * 60 * 12; // 12 hours

const secret = () => {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < 24) throw new Error("ADMIN_SESSION_SECRET is not set (see .env.local)");
  return s;
};
const sign = (exp: string) => createHmac("sha256", secret()).update(exp).digest("hex");

/** The one-time key that lets the first admin create their account (ADMIN_SETUP_CODE in .env.local / Vercel). */
export function setupCodeOk(input: string) {
  const real = process.env.ADMIN_SETUP_CODE || process.env.ADMIN_PASSWORD;
  if (!real) return false;
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(real).digest();
  return timingSafeEqual(a, b);
}

export async function startSession(userId: string) {
  const exp = String(Date.now() + MAX_AGE * 1000);
  const payload = `${userId}.${exp}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

/** The signed-in admin, or null. A removed admin is signed out immediately because we look them up every time. */
export async function currentAdmin() {
  await connection(); // login state is per-visitor: always decided at request time, never prerendered
  try {
    const v = (await cookies()).get(COOKIE)?.value;
    if (!v) return null;
    const [uid, exp, mac] = v.split(".");
    if (!uid || !exp || !mac || Number(exp) < Date.now()) return null;
    const want = Buffer.from(sign(`${uid}.${exp}`));
    const got = Buffer.from(mac);
    if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
    return await getAdminById(uid);
  } catch {
    return null;
  }
}

export const isAdmin = async () => (await currentAdmin()) !== null;

/** For pages: redirects to the login screen when not signed in. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

/** For server actions / route handlers: throws instead of redirecting. */
export async function assertAdmin() {
  if (!(await isAdmin())) throw new Error("Not authorised");
}
