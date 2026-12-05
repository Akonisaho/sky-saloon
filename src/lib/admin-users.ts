// DEV ADMIN ACCOUNTS: stored in data/admins.json (passwords are scrypt-hashed, never stored plain;
// invite/reset links are stored only as hashes and expire). When Neon is connected this becomes
// an admins table behind the same functions.
import { promises as fs } from "fs";
import path from "path";
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "crypto";

export type AdminUser = { id: string; email: string; name: string; hash: string; createdAt: number };
type TokenKind = "invite" | "reset";
type TokenRow = { id: string; kind: TokenKind; email: string; exp: number };
type Db = { users: AdminUser[]; tokens: TokenRow[] };

const FILE = path.join(process.cwd(), "data", "admins.json");
let chain: Promise<unknown> = Promise.resolve();
const locked = <T,>(fn: () => Promise<T>): Promise<T> => { const r = chain.then(fn, fn); chain = r.catch(() => {}); return r; };

const read = async (): Promise<Db> => {
  try {
    const d = JSON.parse(await fs.readFile(FILE, "utf8")) as Partial<Db>;
    return { users: d.users ?? [], tokens: d.tokens ?? [] };
  } catch {
    return { users: [], tokens: [] };
  }
};
const write = async (db: Db) => {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(db, null, 2));
};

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

export const hasAdmins = () => locked(async () => (await read()).users.length > 0);
export const getAdminById = (id: string) => locked(async () => (await read()).users.find((u) => u.id === id) ?? null);
export const listAdmins = () => locked(async () => (await read()).users.map((u) => ({ id: u.id, email: u.email, name: u.name, createdAt: u.createdAt })));

/** Returns the user when email + password match. Always does a hash comparison so timing doesn't reveal valid emails. */
export async function checkLogin(email: string, password: string): Promise<AdminUser | null> {
  const db = await locked(read);
  const u = db.users.find((x) => x.email === normEmail(email));
  const ok = await verifyPassword(password, u?.hash ?? "00:00");
  return u && ok ? u : null;
}

export function createAdmin(email: string, name: string, password: string): Promise<AdminUser | "exists"> {
  return locked(async () => {
    const db = await read();
    const e = normEmail(email);
    if (db.users.some((u) => u.email === e)) return "exists" as const;
    const user: AdminUser = { id: randomBytes(8).toString("hex"), email: e, name: name.trim().slice(0, 60), hash: await hashPassword(password), createdAt: Date.now() };
    db.users.push(user);
    db.tokens = db.tokens.filter((t) => !(t.kind === "invite" && t.email === e));
    await write(db);
    return user;
  });
}

export function removeAdmin(id: string): Promise<"ok" | "last" | "missing"> {
  return locked(async () => {
    const db = await read();
    if (!db.users.some((u) => u.id === id)) return "missing" as const;
    if (db.users.length <= 1) return "last" as const;
    db.users = db.users.filter((u) => u.id !== id);
    await write(db);
    return "ok" as const;
  });
}

export function setPassword(id: string, password: string) {
  return locked(async () => {
    const db = await read();
    const u = db.users.find((x) => x.id === id);
    if (!u) return false;
    u.hash = await hashPassword(password);
    await write(db);
    return true;
  });
}

// ---------- invite / reset links ----------
const TTL: Record<TokenKind, number> = { invite: 7 * 24 * 3600_000, reset: 60 * 60_000 };

/** Creates a single-use link token. Only its hash is saved; the raw token goes in the emailed link. */
export function makeToken(kind: TokenKind, email: string): Promise<string> {
  return locked(async () => {
    const db = await read();
    const e = normEmail(email);
    const now = Date.now();
    db.tokens = db.tokens.filter((t) => t.exp > now && !(t.kind === kind && t.email === e));
    const raw = randomBytes(32).toString("hex");
    db.tokens.push({ id: tokenId(raw), kind, email: e, exp: now + TTL[kind] });
    await write(db);
    return raw;
  });
}

export const peekToken = (kind: TokenKind, raw: string) =>
  locked(async () => {
    const t = (await read()).tokens.find((x) => x.id === tokenId(raw) && x.kind === kind && x.exp > Date.now());
    return t ? { email: t.email } : null;
  });

export function consumeToken(kind: TokenKind, raw: string): Promise<{ email: string } | null> {
  return locked(async () => {
    const db = await read();
    const t = db.tokens.find((x) => x.id === tokenId(raw) && x.kind === kind && x.exp > Date.now());
    if (!t) return null;
    db.tokens = db.tokens.filter((x) => x !== t);
    await write(db);
    return { email: t.email };
  });
}

export const userByEmail = (email: string) => locked(async () => (await read()).users.find((u) => u.email === normEmail(email)) ?? null);
