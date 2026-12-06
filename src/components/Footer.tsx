import Link from "next/link";
import { fullAddress, mapLink, site, waLink } from "@/lib/site";
import { Sparkle } from "./Art";

export default function Footer() {
  return (
    <footer className="bg-glam relative overflow-hidden text-blush">
      <Sparkle className="twinkle absolute right-10 top-10 h-8 w-8 text-bubble" />
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-3">
        <div>
          <p className="font-script text-6xl text-white">Sky</p>
          <p className="mt-1 text-xs uppercase tracking-[0.4em] text-bubble">{site.tagline}</p>
          <p className="mt-5 max-w-xs text-sm leading-relaxed">Luxury nails, hand-crafted in {site.city}. Every set is a one-of-one.</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-bubble">Explore</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/services" className="hover:text-white">Services &amp; prices</Link></li>
            <li><Link href="/gallery" className="hover:text-white">Gallery</Link></li>
            <li><Link href="/about" className="hover:text-white">About Sky</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact &amp; map</Link></li>
            <li><Link href="/book" className="hover:text-white">Book an appointment</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-bubble">Visit</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li><a className="hover:text-white" href={mapLink} target="_blank" rel="noopener">{fullAddress}</a></li>
            {site.hours.map((h) => <li key={h.days} className="text-blush/80">{h.days}: {h.time}</li>)}
            <li><a className="hover:text-white" href={waLink("Hi Sky Saloon!")}>WhatsApp {site.phone}</a></li>
            <li><a className="hover:text-white" href={`mailto:${site.email}`}>{site.email}</a></li>
            <li><a className="hover:text-white" href={site.instagram} rel="noopener">Instagram {site.instagramHandle}</a></li>
            <li><a className="hover:text-white" href={site.tiktok} target="_blank" rel="noopener">TikTok {site.tiktokHandle}</a></li>
            <li><a className="hover:text-white" href={site.facebook} target="_blank" rel="noopener">Facebook {site.facebookName}</a></li>
          </ul>
        </div>
      </div>
      <p className="border-t border-white/10 py-5 text-center text-xs tracking-widest text-blush/50">
        © {site.name}. All rights reserved. <span aria-hidden="true">·</span>{" "}
        <Link href="/privacy" className="underline underline-offset-4 hover:text-white">Privacy Policy</Link>
      </p>
    </footer>
  );
}
