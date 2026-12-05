// DEV CONTENT STORE: everything Sky edits in the admin (services & prices, gallery, page pictures,
// deposit and banking details) lives in data/content.json, seeded from lib/content.ts on first use.
// When Neon is connected this becomes Postgres tables (with RLS) behind the same functions.
import { promises as fs } from "fs";
import path from "path";
import { cacheTag } from "next/cache";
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

const FILE = path.join(process.cwd(), "data", "content.json");
let chain: Promise<unknown> = Promise.resolve();
const locked = <T,>(fn: () => Promise<T>): Promise<T> => { const r = chain.then(fn, fn); chain = r.catch(() => {}); return r; };

async function readRaw(): Promise<Content> {
  const d = defaults();
  try {
    const saved = JSON.parse(await fs.readFile(FILE, "utf8")) as Partial<Content>;
    return {
      services: saved.services ?? d.services,
      gallery: saved.gallery ?? d.gallery,
      pageImages: { ...d.pageImages, ...(saved.pageImages ?? {}) },
      settings: { ...d.settings, ...(saved.settings ?? {}), bank: { ...d.settings.bank, ...(saved.settings?.bank ?? {}) } },
    };
  } catch {
    return d;
  }
}

/** Always reads the latest saved content. Used by the admin and by booking APIs (prices must never be stale). */
export const getContentFresh = (): Promise<Content> => locked(readRaw);

/** Cached for the public pages. The admin calls updateTag("content") after every save so changes show immediately. */
export async function getContent(): Promise<Content> {
  "use cache";
  cacheTag("content");
  return readRaw();
}

export function updateContent(mutate: (c: Content) => void): Promise<Content> {
  return locked(async () => {
    const c = await readRaw();
    mutate(c);
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(c, null, 2));
    return c;
  });
}

export const visibleServices = (c: Content) => c.services.filter((s) => s.visible !== false);
