// Central business details. Later these become editable in the admin (database).
export const site = {
  name: "Sky Saloon",
  tagline: "Beauty Boutique",
  city: "Pretoria",
  region: "Gauteng",
  country: "ZA",
  area: "Pretoria CBD",
  streetAddress: "Navy House Building, 293 Madiba Street",
  postalCode: "0002",
  phone: "+27 60 699 5612",
  phoneRaw: "0606995612",
  whatsapp: "27606995612",
  email: "skybeauty.studio20@gmail.com",
  instagram: "https://instagram.com/skybe_autystudio",
  instagramHandle: "skybe_autystudio",
  tiktok: "https://www.tiktok.com/@sky.nails238",
  tiktokHandle: "sky.nails238",
  facebookName: "Sky Nails",
  facebook: "https://www.facebook.com/share/1HrqLaW3tx/",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  // Working hours (0 = Sunday). null = closed.
  schedule: { 0: null, 1: ["09:00", "17:00"], 2: ["09:00", "17:00"], 3: ["09:00", "17:00"], 4: ["09:00", "17:00"], 5: ["09:00", "17:00"], 6: ["09:00", "17:00"] } as Record<number, [string, string] | null>,
  hours: [
    { days: "Monday – Saturday", time: "09:00 – 17:00" },
    { days: "Sunday", time: "Closed" },
  ],
  // Booking rules (will be editable in the admin)
  depositAmount: 50,
  holdMinutes: 120,
  maxDaysAhead: 45,
  minLeadMinutes: 120,
  timeGranularity: 5, // clients can start at any 5-minute mark (10:05, 10:20, ...)
  quickPickStep: 15, // quick-pick buttons shown every 15 minutes
  // TODO: Sky's banking details (shown only AFTER a booking is made)
  bank: { name: "", accountName: "", accountNumber: "", accountType: "", branchCode: "" },
};

export const fullAddress = `${site.streetAddress}, ${site.city}, ${site.region}, ${site.postalCode}`;
export const mapEmbedSrc = `https://www.google.com/maps?q=${encodeURIComponent(fullAddress)}&output=embed`;
export const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;
export const waLink = (msg: string) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg)}`;
