import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { NailShapes, SparkleField } from "@/components/Art";
import { getContent } from "@/lib/content-store";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Sky: Nail Technician in Pretoria",
  description: `Meet Sky, the nail technician behind Sky Saloon in ${site.city}. Custom acrylics, Gel-X and 3D nail art, made one set at a time.`,
  alternates: { canonical: "/about" },
};

export default async function About() {
  const { pageImages } = await getContent();
  return (
    <>
      <header className="bg-dreamy relative overflow-hidden px-6 pb-20 pt-40 text-center">
        <SparkleField />
        <p className="relative text-xs uppercase tracking-[0.5em] text-hot">About</p>
        <h1 className="relative mt-4 font-display text-5xl sm:text-7xl">Meet <em className="pink-text">Sky</em></h1>
        <p className="relative mx-auto mt-5 max-w-xl text-plum/75">The girl behind the brush, and the studio where every set is a little masterpiece.</p>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-24 md:grid-cols-2">
        <Reveal>
          <div className="relative mx-auto max-w-md">
            <div className="absolute -inset-3 rounded-t-full border-2 border-dashed border-hot/60" aria-hidden />
            <Image src={pageImages.aboutMain} alt="Rose almond nails with gold chrome lines and sculpted 3D flowers" width={900} height={1200} className="relative rounded-t-full object-cover" sizes="(min-width:768px) 40vw, 90vw" priority />
          </div>
        </Reveal>
        <Reveal delay={150}>
          <p className="text-xs uppercase tracking-[0.5em] text-hot">The studio</p>
          <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">Art you wear on your <em className="pink-text">fingertips</em>.</h2>
          <p className="mt-6 leading-relaxed text-plum/80">
            Sky Saloon is a one-woman nail studio in {site.city}, built on obsessive detail: a perfect apex, a glassy finish and designs made for you, never copied from a template.
          </p>
          <p className="mt-4 leading-relaxed text-plum/80">
            From soft baby-boomer ombré to dramatic chrome stilettos with hand-sculpted flowers, bring your inspiration and leave feeling like the main character.
          </p>
          <Link href="/book" className="mt-8 inline-block rounded-full bg-gradient-to-r from-hot to-bubble px-9 py-4 text-xs font-medium uppercase tracking-[0.3em] text-white shadow-lg transition hover:scale-105">Reserve your appointment</Link>
        </Reveal>
      </section>

      <section className="bg-blush/60 py-24">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 md:grid-cols-3">
          {[["Made for you", "Every design is planned around your hands, your length, your shape and your mood."], ["Premium products", "Quality gels, acrylics and finishes for nails that last and look glossy to the last day."], ["Hygiene first", "Clean tools and a clean station for every single client."]].map(([t, d], i) => (
            <Reveal key={t} delay={i * 120}>
              <div className="h-full rounded-[2rem] border-4 border-white bg-white p-8 text-center shadow-[0_24px_50px_-26px_rgba(255,79,154,.7)]">
                <h3 className="font-display text-2xl text-berry">{t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-plum/75">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-glam relative overflow-hidden py-24 text-white">
        <SparkleField dark />
        <div className="relative mx-auto max-w-6xl px-6">
          <Reveal><h2 className="text-center font-display text-4xl sm:text-5xl">Find your <em className="text-bubble">shape</em></h2></Reveal>
          <div className="mt-14"><NailShapes dark /></div>
          <div className="mt-16 text-center"><Link href="/book" className="rounded-full bg-gradient-to-r from-hot to-bubble px-12 py-4 text-xs font-medium uppercase tracking-[0.3em] text-white shadow-lg transition hover:scale-105">Book now</Link></div>
        </div>
      </section>
    </>
  );
}
