import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SparkleField } from "@/components/Art";
import Lightbox from "@/components/Lightbox";
import { categoriesOf } from "@/lib/content";
import { getContent, visibleServices } from "@/lib/content-store";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Nail Services & Prices",
  description: `Acrylic full sets, Gel-X, builder gel, gel polish, 3D nail art and infills in ${site.city}. See the full Sky Saloon menu and prices.`,
  alternates: { canonical: "/services" },
};

const fmt = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}min` : ""}` : `${m} min`);

export default async function Services() {
  const services = visibleServices(await getContent());
  const categories = categoriesOf(services);
  return (
    <>
      <header className="bg-dreamy relative overflow-hidden px-6 pb-16 pt-40 text-center">
        <SparkleField />
        <p className="relative text-xs uppercase tracking-[0.5em] text-hot">The menu</p>
        <h1 className="relative mt-4 font-display text-5xl sm:text-7xl">Services &amp; <em className="pink-text">prices</em></h1>
        <p className="relative mx-auto mt-5 max-w-xl text-plum/75">Every set is custom. Length, shape and extra art are finalised at your appointment.</p>
      </header>
      <div className="mx-auto max-w-5xl px-6 py-16">
        {categories.map((c) => (
          <section key={c} className="mb-14">
            <h2 className="mb-6 text-center font-display text-3xl text-berry">{c}</h2>
            <div className="grid gap-6">
        {services.filter((s) => s.category === c).map((s) => (
          <article key={s.slug} className="flex flex-col items-center gap-6 rounded-[2rem] border-4 border-white bg-white p-5 shadow-[0_24px_50px_-28px_rgba(255,79,154,.7)] sm:flex-row">
            <Lightbox src={s.image} alt={`${s.name} in ${site.city}`} className="group relative h-72 w-full shrink-0 overflow-hidden rounded-3xl sm:h-44 sm:w-36">
              <Image src={s.image} alt={`${s.name} in ${site.city}`} width={240} height={300} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            </Lightbox>
            <div className="flex-1 text-center sm:text-left">
              <h3 className="font-display text-2xl">{s.name}</h3>
              <p className="mt-1 text-sm text-plum/70">{s.blurb}</p>
              <p className="mt-3 inline-block rounded-full bg-blush px-4 py-1 text-xs uppercase tracking-[0.2em] text-berry">{fmt(s.minutes)}</p>
            </div>
            <div className="text-center sm:text-right">
              <p className="font-display text-3xl text-hot">{s.price !== null ? `R${s.price}` : "-"}</p>
              <Link href={`/book?service=${s.slug}`} className="mt-3 inline-block rounded-full bg-plum px-7 py-3 text-xs uppercase tracking-[0.25em] text-white transition hover:bg-hot">Book</Link>
            </div>
          </article>
        ))}
            </div>
          </section>
        ))}
        <section className="mb-10 rounded-[2rem] bg-gradient-to-br from-hot to-bubble p-8 text-center text-white shadow-[0_24px_50px_-24px_rgba(255,79,154,.9)]">
          <h2 className="font-display text-3xl">Can&apos;t find your style?</h2>
          <p className="mx-auto mt-2 max-w-lg text-white/90">Bring your own design. Upload photos of the nails you love when you book and Sky will recreate it for you.</p>
          <Link href="/book" className="mt-5 inline-block rounded-full bg-white px-8 py-3 text-xs font-medium uppercase tracking-[0.25em] text-berry transition hover:scale-105">Book with my own design</Link>
        </section>
        <p className="text-center text-xs text-plum/55">Prices are a guide and may vary with length and detailed art.</p>
      </div>
    </>
  );
}
