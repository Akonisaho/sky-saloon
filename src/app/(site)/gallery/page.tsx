import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SparkleField } from "@/components/Art";
import Lightbox from "@/components/Lightbox";
import { getContent } from "@/lib/content-store";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Nail Art Gallery",
  description: `Browse Sky Saloon's nail gallery: stiletto, almond and square acrylics, chrome, cat-eye and 3D flower nail art in ${site.city}.`,
  alternates: { canonical: "/gallery" },
};

export default async function Gallery() {
  const { gallery } = await getContent();
  return (
    <>
      <header className="bg-dreamy relative overflow-hidden px-6 pb-14 pt-40 text-center">
        <SparkleField />
        <p className="relative text-xs uppercase tracking-[0.5em] text-hot">Portfolio</p>
        <h1 className="relative mt-4 font-display text-5xl sm:text-7xl">The <em className="pink-text">gallery</em></h1>
      </header>
      <div className="bg-dreamy">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 pb-16 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {gallery.map((g) => (
            <figure key={g.src} className="group relative aspect-[4/5] overflow-hidden rounded-3xl border-4 border-white shadow-lg">
              <Lightbox src={g.src} alt={g.alt} className="absolute inset-0 block h-full w-full">
                <Image src={g.src} alt={g.alt} fill sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw" style={{ objectPosition: g.pos ?? "50% 50%" }} className="object-cover transition duration-700 group-hover:scale-105" />
              </Lightbox>
              <figcaption className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-white/85 px-3 py-1 text-[10px] uppercase tracking-[0.25em] text-berry backdrop-blur">{g.tag}</figcaption>
            </figure>
          ))}
        </div>
        <div className="pb-24 text-center"><Link href="/book" className="rounded-full bg-gradient-to-r from-hot to-bubble px-12 py-4 text-xs font-medium uppercase tracking-[0.3em] text-white shadow-lg transition hover:scale-105">Book yours</Link></div>
      </div>
    </>
  );
}
