import type { Metadata, Viewport } from "next";
import { Playfair_Display, Jost, Pinyon_Script } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";

const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], style: ["normal", "italic"] });
const jost = Jost({ variable: "--font-jost", subsets: ["latin"] });
const script = Pinyon_Script({ variable: "--font-script", subsets: ["latin"], weight: "400" });

export const viewport: Viewport = { themeColor: "#ff4f9a" };

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `Sky Saloon | Luxury Nail Studio in ${site.city}`,
    template: `%s | Sky Saloon ${site.city}`,
  },
  description: `Sky Saloon is a luxury nail studio in ${site.city}. Acrylics, Gel-X, builder gel, gel polish and hand-crafted 3D nail art. Book your appointment online.`,
  keywords: ["nail salon Pretoria", "acrylic nails Pretoria", "gel nails Pretoria", "nail technician Pretoria", "nail art Pretoria", "Gel-X Pretoria", "Sky Saloon"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website", locale: "en_ZA", siteName: site.name, url: "/",
    title: `Sky Saloon | Luxury Nail Studio in ${site.city}`,
    description: "Hand-crafted acrylics, Gel-X and 3D nail art. Book online.",
    images: [{ url: "/images/red-cow-print-stiletto-nails.jpg", width: 1400, height: 1867, alt: "Red stiletto nails by Sky Saloon" }],
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": ["NailSalon", "BeautySalon"],
  name: site.name,
  description: `Luxury nail studio in ${site.city}: acrylics, Gel-X, builder gel, gel polish and 3D nail art.`,
  url: site.url,
  image: `${site.url}/images/sky-saloon-logo.png`,
  telephone: site.phone, email: site.email,
  sameAs: [site.instagram, site.facebook, site.tiktok],
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "09:00", closes: "17:00" },
  ],
  address: {
    "@type": "PostalAddress",
    streetAddress: site.streetAddress, postalCode: site.postalCode,
    addressLocality: site.city, addressRegion: site.region, addressCountry: site.country,
  },
  areaServed: site.city,
  priceRange: "$$",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-ZA" className={`${playfair.variable} ${jost.variable} ${script.variable}`}>
      <body className="flex min-h-screen flex-col antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
