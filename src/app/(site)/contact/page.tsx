import type { Metadata } from "next";
import Link from "next/link";
import MapEmbed from "@/components/MapEmbed";
import { SparkleField } from "@/components/Art";
import { fullAddress, site, waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact & Location",
  description: `Find Sky Saloon at ${fullAddress}. Call, WhatsApp or email to book your nails in ${site.city}.`,
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  const card = "rounded-[2rem] border-4 border-white bg-white p-6 text-center shadow-[0_24px_50px_-28px_rgba(255,79,154,.7)]";
  return (
    <>
      <header className="bg-dreamy relative overflow-hidden px-6 pb-14 pt-40 text-center">
        <SparkleField />
        <p className="relative text-xs uppercase tracking-[0.5em] text-hot">Visit</p>
        <h1 className="relative mt-4 font-display text-5xl sm:text-7xl">Find <em className="pink-text">us</em></h1>
        <p className="relative mx-auto mt-4 max-w-md text-plum/75">{fullAddress}</p>
      </header>
      <section className="bg-dreamy px-6 pb-24">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1.3fr_1fr]">
          <MapEmbed className="h-[460px]" />
          <div className="grid content-start gap-5">
            <div className={card}>
              <h2 className="font-display text-xl text-berry">Opening hours</h2>
              <ul className="mt-3 space-y-1 text-sm">
                {site.hours.map((h) => <li key={h.days} className="flex justify-between"><span>{h.days}</span><span className="text-plum/70">{h.time}</span></li>)}
              </ul>
              <p className="mt-3 text-xs text-plum/55">Appointments only.</p>
            </div>
            <div className={card}>
              <h2 className="font-display text-xl text-berry">Get in touch</h2>
              <div className="mt-4 flex flex-col gap-3 text-sm">
                <a className="rounded-full bg-[#25D366] py-3 text-xs font-medium uppercase tracking-[0.2em] text-white" href={waLink("Hi Sky Saloon!")} target="_blank" rel="noopener">WhatsApp {site.phone}</a>
                <a className="rounded-full border-2 border-plum py-3 text-xs uppercase tracking-[0.2em] hover:bg-plum hover:text-white" href={`tel:${site.phoneRaw}`}>Call {site.phone}</a>
                <a className="break-all text-plum/80 underline" href={`mailto:${site.email}`}>{site.email}</a>
                <a className="text-plum/80 underline" href={site.instagram} target="_blank" rel="noopener">Instagram {site.instagramHandle}</a>
                <a className="text-plum/80 underline" href={site.tiktok} target="_blank" rel="noopener">TikTok {site.tiktokHandle}</a>
                <a className="text-plum/80 underline" href={site.facebook} target="_blank" rel="noopener">Facebook {site.facebookName}</a>
              </div>
            </div>
            <Link href="/book" className="rounded-full bg-gradient-to-r from-hot to-bubble py-4 text-center text-xs font-medium uppercase tracking-[0.3em] text-white shadow-lg transition hover:scale-105">Book now</Link>
          </div>
        </div>
      </section>
    </>
  );
}
