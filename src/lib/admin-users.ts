// Admin accounts in Neon Postgres (tables admin_users and auth_tokens, readable only by role sky_admin).
// Passwords are scrypt-hashed, never stored plain; invite/reset links are stored only as hashes and expire.
// This module always uses the admin database role: it IS the sign-in system, so it runs before anyone is signed in.
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "crypto";
import { admin } from "./db";

export type AdminUser = { id: string; email: string; name: string; hash: string; createdAt: number };
type TokenKind = "invite" | "reset";
type UserRow = { id: string; email: string; name: string; password_hash: string; created_at: Date };
const toUser = (r: UserRow): AdminUser => ({ id: r.id, email: r.email, name: r.name, hash: r.password_hash, createdAt: r.created_at.getTime() });
const COLS = "id, email, name, password_hash, created_at";

const scrypt = (pw: string, salt: Buffer) =>
  new Promise<Buffer>((res, rej) => scryptCb(pw, salt, 64, (e, k) => (e ? rej(e) : res(k))));
async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await scrypt(pw, salt)).toString("hex")}`;
}
async function verifyPassword(pw: string, stored: string) {
  const [s, h] = stored.split(":");
  if (!s || !h) return false;
  const a = await scrypt(pw, Buffer.from(s, "hex"));
  const b = Buffer.from(h, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
const tokenId = (raw: string) => createHash("sha256").update(raw).digest("hex");
export const normEmail = (e: string) => e.trim().toLowerCase();
export const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 120;
export const passwordProblem = (pw: string) =>
  pw.length < 10 ? "Password must be at least 10 characters." : pw.length > 100 ? "Password is too long." : null;

export const hasAdmins = async () => (await admin().query("select 1 from admin_users limit 1")).rowCount! > 0;

export async function getAdminById(id: string): Promise<AdminUser | null> {
  const r = await admin().query<UserRow>(`select ${COLS} from admin_users where id = $1`, [id]);
  return r.rows[0] ? toUser(r.rows[0]) : null;
}

export async function listAdmins() {
  const r = await admin().query<UserRow>(`select ${COLS} from admin_users order by created_at`);
  return r.rows.map((x) => ({ id: x.id, email: x.email, name: x.name, createdAt: x.created_at.getTime() }));
}

export const userByEmail = async (email: string): Promise<AdminUser | null> => {
  const r = await admin().query<UserRow>(`select ${COLS} from admin_users where email = $1`, [normEmail(email)]);
  return r.rows[0] ? toUser(r.rows[0]) : null;
};

/** Returns the user when email + password match. Always does a hash comparison so timing doesn't reveal valid emails. */
export async function checkLogin(email: string, password: string): Promise<AdminUser | null> {
  const u = await userByEmail(email);
  const ok = await verifyPassword(password, u?.hash ?? "00:00");
  return u && ok ? u : null;
}

export async function createAdmin(email: string, name: string, password: string): Promise<AdminUser | "exists"> {
  const e = normEmail(email);
  const hash = await hashPassword(password);
  const client = await admin().connect();
  try {
    await client.query("begin");
    const r = await client.query<UserRow>(
      `insert into admin_users (id, email, name, password_hash) values ($1,$2,$3,$4) on conflict (email) do nothing returning ${COLS}`,
      [randomBytes(8).toString("hex"), e, name.trim().slice(0, 60), hash]);
    if (!r.rows[0]) { await client.query("rollback"); return "exists"; }
    await client.query("delete from auth_tokens where kind = 'invite' and email = $1", [e]);
    await client.query("commit");
    return toUser(r.rows[0]);
  } catch (err) {
    await client.query("rollback").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export async function removeAdmin(id: string): Promise<"ok" | "last" | "missing"> {
  const client = await admin().connect();
  try {
    await client.query("begin");
    await client.query("select pg_advisory_xact_lock(4243)");
    const exists = await client.query("select 1 from admin_users where id = $1", [id]);
    if (!exists.rowCount) { await client.query("rollback"); return "missing"; }
    const n = await client.query("select count(*)::int as n from admin_users");
    if (n.rows[0].n <= 1) { await client.query("rollback"); return "last"; }
    await client.query("delete from admin_users where id = $1", [id]);
    await client.query("commit");
    return "ok";
  } catch (err) {
    await client.query("rollback").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export async function setPassword(id: string, password: string) {
  const r = await admin().query("update admin_users set password_hash = $2 where id = $1", [id, await hashPassword(password)]);
  return r.rowCount! > 0;
}

// ---------- invite / reset links ----------
const TTL_MS: Record<TokenKind, number> = { invite: 7 * 24 * 3600_000, reset: 60 * 60_000 };

/** Creates a single-use link token. Only its hash is saved; the raw token goes in the emailed link. */
export async function makeToken(kind: TokenKind, email: string): Promise<string> {
  const e = normEmail(email);
  const raw = randomBytes(32).toString("hex");
  const client = await admin().connect();
  try {
    await client.query("begin");
    await client.query("delete from auth_tokens where expires_at < now() or (kind = $1 and email = $2)", [kind, e]);
    await client.query("insert into auth_tokens (id, kind, email, expires_at) values ($1,$2,$3, now() + make_interval(secs => $4))", [tokenId(raw), kind, e, TTL_MS[kind] / 1000]);
    await client.query("commit");
    return raw;
  } catch (err) {
    await client.query("rollback").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export async function peekToken(kind: TokenKind, raw: string): Promise<{ email: string } | null> {
  const r = await admin().query<{ email: string }>("select email from auth_tokens where id = $1 and kind = $2 and expires_at > now()", [tokenId(raw), kind]);
  return r.rows[0] ? { email: r.rows[0].email } : null;
}

/** Single use: deleting the row and reading it is one statement, so two clicks can't both succeed. */
export async function consumeToken(kind: TokenKind, raw: string): Promise<{ email: string } | null> {
  const r = await admin().query<{ email: string }>("delete from auth_tokens where id = $1 and kind = $2 and expires_at > now() returning email", [tokenId(raw), kind]);
  return r.rows[0] ? { email: r.rows[0].email } : null;
}
