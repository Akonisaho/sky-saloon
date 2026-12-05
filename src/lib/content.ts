export type Service = {
  slug: string; name: string; blurb: string; minutes: number;
  price: number; // rand, ESTIMATE. Sky edits real prices in the admin.
  image: string; category: string; pos?: string; visible?: boolean; // pos = focal point so the nails stay visible in crops
};
const img = (n: string) => `/images/${n}.jpg`;

export const categories = ["Extensions", "Overlays & Gel", "Nail Art", "Hands & Feet", "Maintenance"];

// ESTIMATED Pretoria prices. Sky will manage the real menu from the admin.
export const defaultServices: Service[] = [
  { slug: "acrylic-full-set", category: "Extensions", name: "Acrylic Full Set", blurb: "Sculpted strength in your length and shape: almond, coffin, square or stiletto.", minutes: 150, price: 450, image: img("red-cow-print-stiletto-nails") },
  { slug: "gel-x-extensions", category: "Extensions", name: "Gel-X / Soft Gel Extensions", blurb: "Lightweight, flexible extensions with a glass-like finish.", minutes: 120, price: 500, image: img("baby-boomer-ombre-almond-nails") },
  { slug: "polygel-extensions", category: "Extensions", name: "Polygel Extensions", blurb: "The best of acrylic and gel: light, strong and beautifully smooth.", minutes: 150, price: 480, image: img("pink-aura-pearl-almond-nails") },
  { slug: "stiletto-set", category: "Extensions", name: "Stiletto Statement Set", blurb: "Long, sharp and unapologetic. Built for maximum drama.", minutes: 180, price: 550, image: img("chrome-silver-stiletto-nails") },
  { slug: "press-on-custom", category: "Extensions", name: "Custom Press-On Set", blurb: "Made-to-measure reusable press-ons, designed just for you.", minutes: 60, price: 400, image: img("pastel-rainbow-3d-charms-square-nails") },
  { slug: "builder-gel-overlay", category: "Overlays & Gel", name: "Builder Gel Overlay (BIAB)", blurb: "Reinforce your natural nails and grow them out beautifully.", minutes: 90, price: 350, image: img("white-french-short-square-nails") },
  { slug: "acrylic-overlay", category: "Overlays & Gel", name: "Acrylic Overlay", blurb: "A strong acrylic layer over your own nails for lasting length.", minutes: 90, price: 350, image: img("rose-cat-eye-gold-trim-square-nails") },
  { slug: "dip-powder", category: "Overlays & Gel", name: "Dip Powder Overlay", blurb: "Colourful, lightweight and long-wearing.", minutes: 75, price: 300, image: img("red-leopard-french-almond-nails") },
  { slug: "gel-polish", category: "Overlays & Gel", name: "Gel Polish Manicure", blurb: "Chip-free colour that lasts for weeks, on short or natural nails.", minutes: 60, price: 200, image: img("coral-red-gel-polish-short-nails") },
  { slug: "3d-nail-art", category: "Nail Art", name: "3D Nail Art & Charms", blurb: "Hand-sculpted flowers, pearls and gold detailing. Wearable art.", minutes: 45, price: 150, image: img("pink-leopard-3d-flower-stiletto-nails") },
  { slug: "chrome-cat-eye", category: "Nail Art", name: "Chrome & Cat-Eye Finish", blurb: "Mirror chrome, velvet cat-eye and gold foil for a statement set.", minutes: 45, price: 120, image: img("rose-gold-chrome-3d-flower-almond-nails") },
  { slug: "french-tips", category: "Nail Art", name: "French Tip Upgrade", blurb: "Classic, coloured or leopard French tips added to any set.", minutes: 30, price: 60, image: img("red-leopard-3d-flower-square-nails") },
  { slug: "hand-painted-art", category: "Nail Art", name: "Hand-Painted Design", blurb: "Swirls, animal print and one-off art painted freehand.", minutes: 45, price: 100, image: img("burgundy-green-gold-swirl-almond-nails") },
  { slug: "classic-manicure", category: "Hands & Feet", name: "Classic Manicure", blurb: "Shape, cuticle care, scrub and polish.", minutes: 45, price: 150, image: img("coral-red-gel-polish-short-nails") },
  { slug: "spa-manicure", category: "Hands & Feet", name: "Spa Manicure", blurb: "Soak, exfoliate, mask and massage with a polish of your choice.", minutes: 75, price: 230, image: img("white-french-short-square-nails") },
  { slug: "classic-pedicure", category: "Hands & Feet", name: "Classic Pedicure", blurb: "Soak, scrub, cuticle care, shaping and polish.", minutes: 60, price: 250, image: img("pink-aura-pearl-almond-nails") },
  { slug: "gel-pedicure", category: "Hands & Feet", name: "Gel Pedicure", blurb: "Our classic pedicure finished with long-lasting gel colour.", minutes: 75, price: 330, image: img("rose-cat-eye-gold-trim-square-nails") },
  { slug: "infills-refills", category: "Maintenance", name: "Infills / Refills", blurb: "Keep your set fresh every 2–3 weeks.", minutes: 90, price: 320, image: img("baby-boomer-ombre-almond-nails") },
  { slug: "nail-repair", category: "Maintenance", name: "Nail Repair (per nail)", blurb: "Broken or lifted nail? We'll get it fixed.", minutes: 15, price: 30, image: img("red-leopard-french-almond-nails") },
  { slug: "soak-off", category: "Maintenance", name: "Soak-off & Removal", blurb: "Gentle removal that protects your natural nails.", minutes: 30, price: 100, image: img("pink-aura-pearl-almond-nails") },
];

export type Photo = { src: string; alt: string; tag: string; pos?: string };
const p = (n: string, alt: string, tag: string, pos?: string): Photo => ({ src: img(n), alt, tag, pos });

export const defaultGallery: Photo[] = [
  p("red-cow-print-stiletto-nails", "Red French and cow print stiletto nails with gold bead charms, Pretoria", "Stiletto"),
  p("pink-aura-pearl-almond-nails", "Pink aura gradient almond nails with pearl detail", "Almond"),
  p("rose-gold-chrome-3d-flower-almond-nails", "Rose cat-eye almond nails with gold chrome lines and 3D white flowers", "3D Art"),
  p("chrome-silver-stiletto-nails", "Silver chrome French stiletto nails with crystals", "Chrome"),
  p("red-leopard-3d-flower-square-nails", "Red leopard print square nails with 3D red flower", "3D Art"),
  p("baby-boomer-ombre-almond-nails", "Baby boomer ombré almond nails, soft pink to white", "Almond"),
  p("pastel-rainbow-3d-charms-square-nails", "Pastel rainbow square nails with 3D rings and charms", "Colour"),
  p("burgundy-green-gold-swirl-almond-nails", "Burgundy and green almond nails with gold swirl art and a 3D flower", "3D Art"),
  p("pink-leopard-3d-flower-stiletto-nails", "Pink leopard stiletto nails with 3D pink flower", "Stiletto"),
  p("red-leopard-french-almond-nails", "Red French almond nails with leopard accent and gold gem", "Almond", "50% 62%"),
  p("white-french-short-square-nails", "Short white French square acrylic nails", "Classic"),
  p("rose-cat-eye-gold-trim-square-nails", "Rose cat-eye square nails with gold foil edges", "Square"),
  p("coral-red-gel-polish-short-nails", "Coral red gel polish on short natural nails", "Gel Polish"),
];

/** Category order: the default order first, then any categories Sky adds. Empty ones are hidden. */
export const categoriesOf = (list: Service[]) =>
  [...new Set([...categories.filter((c) => list.some((s) => s.category === c)), ...list.map((s) => s.category)])];
