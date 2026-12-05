// Postgres (Neon) connections. Two pools, two database roles, on purpose:
//   web()   role sky_web:   the public site. Can read public content and add client photos, and reach
//                           booking data only through a few narrow database functions.
//   admin() role sky_admin: signed-in admins, plus the sign-in / invite / reset flows.
// Both roles are subject to Row Level Security. The owner role is never used by the running site.
import { Pool } from "pg";

type G = typeof globalThis & { __skyPools?: Partial<Record<string, Pool>> };

function pool(envName: "DATABASE_URL_WEB" | "DATABASE_URL_ADMIN"): Pool {
  const g = globalThis as G; // survive hot reloads in dev
  g.__skyPools ??= {};
  const have = g.__skyPools[envName];
  if (have) return have;
  const raw = process.env[envName];
  if (!raw) throw new Error(`${envName} is not set. Add it to .env.local (run: npm run db:setup).`);
  const u = new URL(raw);
  u.searchParams.delete("sslmode");
  u.searchParams.delete("channel_binding");
  const local = u.hostname === "localhost" || u.hostname === "127.0.0.1";
  const p = new Pool({
    connectionString: u.toString(),
    ssl: local ? false : { rejectUnauthorized: true },
    max: 5,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 20_000,
  });
  p.on("error", () => {}); // an idle connection dropped by the server must not crash the process
  g.__skyPools[envName] = p;
  return p;
}

export const web = () => pool("DATABASE_URL_WEB");
export const admin = () => pool("DATABASE_URL_ADMIN");
