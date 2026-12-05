// Database tasks for Neon.  Usage: node scripts/db.mjs <migrate|roles|seed|status>
//   migrate  apply db/migrations/*.sql (as the owner role, DATABASE_URL)
//   roles    give the sky_web / sky_admin roles a password and save their connection strings to .env.local
//   seed     load the starting services, gallery and page pictures (only into empty tables)
//   status   show what is applied
import fs from "fs";
import path from "path";
import { randomBytes } from "crypto";
import { createRequire } from "module";
import { fileURLToPath, pathToFileURL } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(path.join(root, "package.json"));
const { Client } = require("pg");
const ENV_FILE = path.join(root, ".env.local");

// minimal .env loader (does not override variables already set)
if (fs.existsSync(ENV_FILE)) {
  for (const line of fs.readFileSync(ENV_FILE, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].trim();
  }
}

const owner = process.env.DATABASE_URL;
if (!owner) { console.error("DATABASE_URL is not set (see .env.example)."); process.exit(1); }

const connect = async () => {
  const u = new URL(owner);
  u.searchParams.delete("sslmode"); u.searchParams.delete("channel_binding");
  const c = new Client({ connectionString: u.toString(), ssl: { rejectUnauthorized: true }, connectionTimeoutMillis: 20000 });
  await c.connect();
  return c;
};

const cmd = process.argv[2];
const c = await connect();
try {
  if (cmd === "migrate") {
    await c.query("create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())");
    const done = new Set((await c.query("select name from schema_migrations")).rows.map((r) => r.name));
    const dir = path.join(root, "db", "migrations");
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".sql")).sort()) {
      if (done.has(f)) { console.log("skip   ", f); continue; }
      await c.query("begin");
      try {
        await c.query(fs.readFileSync(path.join(dir, f), "utf8"));
        await c.query("insert into schema_migrations (name) values ($1)", [f]);
        await c.query("commit");
        console.log("applied", f);
      } catch (e) { await c.query("rollback"); throw e; }
    }
  } else if (cmd === "roles") {
    const env = fs.existsSync(ENV_FILE) ? fs.readFileSync(ENV_FILE, "utf8") : "";
    const rotate = process.argv.includes("--rotate");
    const lines = [];
    for (const [role, key] of [["sky_web", "DATABASE_URL_WEB"], ["sky_admin", "DATABASE_URL_ADMIN"]]) {
      if (!rotate && new RegExp(`^${key}=.+`, "m").test(env)) { console.log(`${key} already set, leaving it (use --rotate to replace)`); continue; }
      const pw = randomBytes(24).toString("hex");
      await c.query(`alter role ${role} login password '${pw}'`); // pw is hex only, safe to inline
      const u = new URL(owner); u.username = role; u.password = pw;
      lines.push(`${key}=${u.toString()}`);
      console.log(`${role}: password set, ${key} written to .env.local`);
    }
    if (lines.length) {
      let next = env.replace(/\r?\n*$/, "\n");
      for (const l of lines) next = next.replace(new RegExp(`^${l.split("=")[0]}=.*\\r?\\n?`, "m"), "");
      fs.writeFileSync(ENV_FILE, next + lines.join("\n") + "\n");
    }
  } else if (cmd === "seed") {
    const { defaultServices, defaultGallery } = await import(pathToFileURL(path.join(root, "src/lib/content.ts")).href);
    await c.query("begin");
    if ((await c.query("select 1 from services limit 1")).rowCount === 0) {
      let i = 0;
      for (const s of defaultServices)
        await c.query("insert into services (slug, position, name, blurb, category, minutes, price, image, pos) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)", [s.slug, i++, s.name, s.blurb, s.category, s.minutes, s.price, s.image, s.pos ?? null]);
      console.log("seeded", defaultServices.length, "services");
    } else console.log("services already has data, skipped");
    if ((await c.query("select 1 from gallery limit 1")).rowCount === 0) {
      let i = 0;
      for (const p of defaultGallery) await c.query("insert into gallery (position, src, alt, tag, pos) values ($1,$2,$3,$4,$5)", [i++, p.src, p.alt, p.tag, p.pos ?? null]);
      console.log("seeded", defaultGallery.length, "gallery photos");
    } else console.log("gallery already has data, skipped");
    const pics = { homeHero: "/images/pink-aura-pearl-almond-nails.jpg", homeHeroSmall1: "/images/pink-leopard-3d-flower-stiletto-nails.jpg", homeHeroSmall2: "/images/baby-boomer-ombre-almond-nails.jpg", homeAbout: "/images/rose-gold-chrome-3d-flower-almond-nails.jpg", aboutMain: "/images/rose-gold-chrome-3d-flower-almond-nails.jpg" };
    for (const [k, v] of Object.entries(pics)) await c.query("insert into page_images (key, url) values ($1,$2) on conflict do nothing", [k, v]);
    await c.query("insert into settings (id, deposit_amount) values (1, 50) on conflict do nothing");
    await c.query("insert into bank_details (id) values (1) on conflict do nothing");
    await c.query("commit");
  } else if (cmd === "status") {
    const t = await c.query("select table_name, (select relrowsecurity from pg_class where oid = ('public.'||table_name)::regclass) rls from information_schema.tables where table_schema='public' and table_name <> 'schema_migrations' order by 1");
    for (const r of t.rows) console.log((r.rls ? "RLS on  " : "RLS OFF ") + r.table_name);
  } else {
    console.error("usage: node scripts/db.mjs <migrate|roles|seed|status>"); process.exit(1);
  }
} finally { await c.end(); }
