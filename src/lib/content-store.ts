// Everything Sky edits in the admin (services & prices, gallery, page pictures, deposit and banking details)
// lives in Neon Postgres. The public site reads it as role sky_web, which can see only visible services,
// the gallery, page pictures and the deposit amount. Banking details are readable by admins only.
import type { Pool } from "pg";
import { cacheTag } from "next/cache";
import { admin, web } from "./db";
import { defaultGallery, defaultServices, type Photo, type Service } from "./content";
import { site } from "./site";

export type PageImageKey = "homeHero" | "homeHeroSmall1" | "homeHeroSmall2" | "homeAbout" | "aboutMain";

export const pageImageSlots: { key: PageImageKey; page: string; label: string; hint: string }[] = [
  { key: "homeHero", page: "Home", label: "Main hero picture", hint: "The big arched picture at the top of the home page (portrait works best)." },
  { key: "homeHeroSmall1", page: "Home", label: "Small hero picture (bottom left)", hint: "The little floating picture on the left of the hero." },
  { key: "homeHeroSmall2", page: "Home", label: "Small hero picture (right)", hint: "The little floating picture on the right of the hero." },
  { key: "homeAbout", page: "Home", label: "Studio picture", hint: "The arched picture in the studio section." },
  { key: "aboutMain", page: "About", label: "About page picture", hint: "The arched picture on the About page." },
];

export type Settings = {
  depositAmount: number;
  bank: { name: string; accountName: string; accountNumber: string; accountType: string; branchCode: string };
};

export type Content = {
  services: Service[];
  gallery: Photo[];
  pageImages: Record<PageImageKey, string>;
  settings: Settings;
};

const defaults = (): Content => ({
  services: defaultServices.map((s) => ({ ...s, visible: true })),
  gallery: defaultGallery,
  pageImages: {
    homeHero: "/images/pink-aura-pearl-almond-nails.jpg",
    homeHeroSmall1: "/images/pink-leopard-3d-flower-stiletto-nails.jpg",
    homeHeroSmall2: "/images/baby-boomer-ombre-almond-nails.jpg",
    homeAbout: "/images/rose-gold-chrome-3d-flower-almond-nails.jpg",
    aboutMain: "/images/rose-gold-chrome-3d-flower-almond-nails.jpg",
  },
  settings: { depositAmount: site.depositAmount, bank: { ...site.bank } },
});

type Q = Pick<Pool, "query">;

async function load(db: Q, withBank: boolean): Promise<Content> {
  const d = defaults();
  const [sv, gl, pi, st, bk] = await Promise.all([
    db.query("select slug, name, blurb, category, minutes, price, image, pos, visible from services order by position, name"),
    db.query("select src, alt, tag, pos from gallery order by position, id"),
    db.query("select key, url from page_images"),
    db.query("select deposit_amount from settings where id = 1"),
    withBank ? db.query("select bank_name, account_name, account_number, account_type, branch_code from bank_details where id = 1") : Promise.resolve({ rows: [] as Record<string, string>[] }),
  ]);
  const pageImages = { ...d.pageImages };
  for (const r of pi.rows) if (r.key in pageImages) pageImages[r.key as PageImageKey] = r.url;
  const b = bk.rows[0];
  return {
    services: sv.rows.map((r) => ({ slug: r.slug, name: r.name, blurb: r.blurb, category: r.category, minutes: r.minutes, price: r.price, image: r.image, ...(r.pos ? { pos: r.pos } : {}), visible: r.visible })),
    gallery: gl.rows.map((r) => ({ src: r.src, alt: r.alt, tag: r.tag, ...(r.pos ? { pos: r.pos } : {}) })),
    pageImages,
    settings: {
      depositAmount: st.rows[0]?.deposit_amount ?? d.settings.depositAmount,
      bank: b ? { name: b.bank_name, accountName: b.account_name, accountNumber: b.account_number, accountType: b.account_type, branchCode: b.branch_code } : d.settings.bank,
    },
  };
}

/** Public, always the latest: used by the booking APIs (prices must never be stale). No banking details. */
export const getContentFresh = (): Promise<Content> => load(web(), false);

/** Public pages. Cached; the admin calls updateTag("content") after every save so changes show immediately. */
export async function getContent(): Promise<Content> {
  "use cache";
  cacheTag("content");
  return load(web(), false);
}

/** Admin only: everything, including hidden services and banking details. */
export const getContentAdmin = (): Promise<Content> => load(admin(), true);

// ---------- admin writes ----------
// Each save is one small statement (not "rewrite everything"), so it stays fast even though every
// round trip to the database takes time.

/** Slugs already used, so a new service gets a free one. */
export async function takenSlugs(base: string): Promise<Set<string>> {
  const r = await admin().query<{ slug: string }>("select slug from services where slug = $1 or slug like $1 || '-%'", [base]);
  return new Set(r.rows.map((x) => x.slug));
}

/** Insert or update one service. New services go to the end of their list. */
export async function upsertService(s: Service): Promise<void> {
  await admin().query(
    `insert into services (slug, position, name, blurb, category, minutes, price, image, pos, visible)
     values ($1, (select coalesce(max(position), -1) + 1 from services), $2,$3,$4,$5,$6,$7,$8,$9)
     on conflict (slug) do update set name = excluded.name, blurb = excluded.blurb, category = excluded.category,
       minutes = excluded.minutes, price = excluded.price, image = excluded.image, visible = excluded.visible`,
    [s.slug, s.name, s.blurb, s.category, s.minutes, s.price, s.image, s.pos ?? null, s.visible !== false]);
}

export async function removeService(slug: string): Promise<void> {
  await admin().query("delete from services where slug = $1", [slug]);
}

/** Replace the whole gallery (order included) in one statement, so it is all-or-nothing. */
export async function replaceGallery(list: Photo[]): Promise<void> {
  await admin().query(
    `with gone as (delete from gallery)
     insert into gallery (position, src, alt, tag, pos)
     select i - 1, src, alt, tag, nullif(pos, '') from unnest($1::text[], $2::text[], $3::text[], $4::text[]) with ordinality as t(src, alt, tag, pos, i)`,
    [list.map((p) => p.src), list.map((p) => p.alt), list.map((p) => p.tag), list.map((p) => p.pos ?? "")]);
}

export async function setPageImage(key: PageImageKey, url: string): Promise<void> {
  await admin().query("insert into page_images (key, url) values ($1,$2) on conflict (key) do update set url = excluded.url", [key, url]);
}

export async function saveSettingsRow(deposit: number, bk: Settings["bank"]): Promise<void> {
  await admin().query(
    `with s as (insert into settings (id, deposit_amount) values (1, $1) on conflict (id) do update set deposit_amount = excluded.deposit_amount)
     insert into bank_details (id, bank_name, account_name, account_number, account_type, branch_code) values (1,$2,$3,$4,$5,$6)
     on conflict (id) do update set bank_name = excluded.bank_name, account_name = excluded.account_name,
       account_number = excluded.account_number, account_type = excluded.account_type, branch_code = excluded.branch_code`,
    [deposit, bk.name, bk.accountName, bk.accountNumber, bk.accountType, bk.branchCode]);
}

export const visibleServices = (c: Content) => c.services.filter((s) => s.visible !== false);
