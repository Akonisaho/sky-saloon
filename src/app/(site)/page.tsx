import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import Lightbox from "@/components/Lightbox";
import { Cloud, NailShapes, RoundBadge, Sparkle, SparkleField } from "@/components/Art";
import { getContent, visibleServices } from "@/lib/content-store";
import MapEmbed from "@/components/MapEmbed";
import { fullAddress, site } from "@/lib/site";

const words = ["Acrylics", "Gel-X", "Chrome", "3D Flowers", "Stiletto", "Almond", "Cat-Eye", "French Tips", "Pearls", "Baby Boomer"];

export default async function Home() {
  const content = await getContent();
  const services = visibleServices(content);
  const gallery = content.gallery;
  const pic = content.pageImages;
  return (
    <>
      {/* HERO */}
      <section className="bg-dreamy relative isolate overflow-hidden pt-28">
        <SparkleField />
        <Cloud className="drift absolute -left-10 top-40 -z-0 h-32 w-64 text-white/80" />
        <Cloud className="drift absolute -right-16 bottom-24 -z-0 h-40 w-80 text-white/70 [animation-delay:-6s]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-6 pb-24 pt-8 lg:grid-cols-[1.1fr_.9fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-hot/40 bg-white/70 px-4 py-1.5 text-[11px] uppercase tracking-[0.35em] text-berry backdrop-blur">
              <Sparkle className="h-3 w-3 text-hot" /> {site.city} · Beauty Boutique
            </p>
            <h1 className="mt-7 font-display text-6xl leading-[0.98] text-plum sm:text-7xl xl:text-8xl">
              Pretty nails.<br /><em className="pink-text pr-2">Dramatic</em> energy.
            </h1>
            <p className="mt-7 max-w-lg text-lg leading-relaxed text-plum/80">
              Hand-sculpted, hand-painted and finished to a mirror shine at Sky Saloon. Soft and sweet or loud and extra: your nails, your mood.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/book" className="rounded-full bg-gradient-to-r from-hot to-bubble px-10 py-4 text-xs font-medium uppercase tracking-[0.3em] text-white shadow-[0_14px_30px_-8px_rgba(255,79,154,.9)] transition hover:scale-105">Book your set</Link>
              <Link href="/gallery" className="rounded-full border-2 border-plum px-10 py-4 text-xs uppercase tracking-[0.3em] text-plum transition hover:bg-plum hover:text-white">See the work</Link>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-4 rotate-3 rounded-t-full bg-gradient-to-b from-bubble to-hot opacity-70 blur-[2px]" aria-hidden />
            <Image src={pic.homeHero} alt="Pink aura almond nails with pearls by Sky Saloon" width={900} height={1200} priority sizes="(min-width:1024px) 36vw, 90vw" className="relative aspect-[3/4] w-full rounded-t-full border-[6px] border-white object-cover shadow-2xl" />
            <Image src={pic.homeHeroSmall1} alt="Pink leopard stiletto nails with 3D flower" width={400} height={500} sizes="200px" className="floaty absolute -bottom-8 -left-8 hidden w-36 rounded-2xl border-4 border-white object-cover shadow-xl [--r:-6deg] sm:block" />
            <Image src={pic.homeHeroSmall2} alt="Baby boomer ombre almond nails" width={400} height={500} sizes="200px" className="floaty absolute -right-6 top-24 hidden w-32 rounded-2xl border-4 border-white object-cover shadow-xl [--r:7deg] [animation-delay:-3s] sm:block" />
            <RoundBadge className="absolute -right-4 -top-6 h-28 w-28 sm:h-32 sm:w-32" />
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="overflow-hidden bg-hot py-4 text-white" aria-hidden>
        <div className="marquee flex w-max items-center gap-10 whitespace-nowrap">
          {[...words, ...words].map((w, i) => (
            <span key={i} className="flex items-center gap-10 font-display text-3xl italic">{w}<Sparkle className="h-5 w-5 text-white/80" /></span>
          ))}
        </div>
      </div>

      {/* ABOUT teaser */}
      <section className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-28 md:grid-cols-2">
        <Reveal>
          <div className="relative mx-auto max-w-md">
            <div className="absolute -inset-3 rounded-t-full border-2 border-dashed border-hot/60" aria-hidden />
            <Image src={pic.homeAbout} alt="Rose almond nails with gold chrome lines and sculpted 3D flowers" width={900} height={1200} className="relative rounded-t-full object-cover" sizes="(min-width:768px) 40vw, 90vw" />
          </div>
        </Reveal>
        <Reveal delay={150}>
          <p className="text-xs uppercase tracking-[0.5em] text-hot">The studio</p>
          <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">Art you wear on your <em className="pink-text">fingertips</em>.</h2>
          <p className="mt-6 leading-relaxed text-plum/80">
            Sky Saloon is a one-woman nail studio in {site.city}, built on obsessive detail: a perfect apex, a glassy finish and designs made for you, never copied from a template.
          </p>
          <Link href="/about" className="mt-8 inline-block rounded-full border-2 border-plum px-8 py-3 text-xs uppercase tracking-[0.3em] transition hover:bg-plum hover:text-white">Meet Sky →</Link>
        </Reveal>
      </section>

      {/* SERVICES */}
      <section className="relative bg-blush/60 py-28">
        <div className="mx-auto max-w-7xl px-6">
          <Reveal>
            <p className="text-center text-xs uppercase tracking-[0.5em] text-hot">Menu</p>
            <h2 className="mt-4 text-center font-display text-4xl sm:text-5xl">Choose your <em className="pink-text">moment</em></h2>
          </Reveal>
          <div className="mt-16 grid grid-cols-2 gap-4 sm:gap-8 lg:grid-cols-4">
            {services.slice(0, 4).map((s, i) => (
              <Reveal key={s.slug} delay={i * 100} className="h-full">
                <Link href="/services" className="group flex h-full flex-col overflow-hidden rounded-[2rem] border-4 border-white bg-white shadow-[0_24px_50px_-24px_rgba(255,79,154,.7)] transition hover:-translate-y-2">
                  <div className="relative aspect-[4/5] shrink-0 overflow-hidden rounded-t-[1.6rem]">
                    <Image src={s.image} alt={`${s.name} at Sky Saloon ${site.city}`} fill sizes="(min-width:1024px) 22vw, (min-width:640px) 45vw, 90vw" className="object-cover transition duration-700 group-hover:scale-105" />
                    {s.price !== null && <span className="absolute right-3 top-3 rounded-full bg-hot px-4 py-1.5 text-sm font-medium text-white shadow-lg">R{s.price}</span>}
                  </div>
                  <div className="flex-1 p-3 sm:p-5">
                    <h3 className="font-display text-base leading-snug sm:min-h-[3.5rem] sm:text-xl">{s.name}</h3>
                    <p className="mt-1 hidden text-sm leading-relaxed text-plum/70 sm:line-clamp-3 sm:block">{s.blurb}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
          <div className="mt-14 text-center"><Link href="/services" className="rounded-full bg-plum px-9 py-4 text-xs uppercase tracking-[0.3em] text-white transition hover:bg-hot">Full menu &amp; prices</Link></div>
        </div>
      </section>

      {/* SHAPES */}
      <section className="bg-glam relative overflow-hidden py-28 text-white">
        <SparkleField dark />
        <div className="relative mx-auto max-w-6xl px-6">
          <Reveal>
            <p className="text-center text-xs uppercase tracking-[0.5em] text-bubble">Find your shape</p>
            <h2 className="mt-4 text-center font-display text-4xl sm:text-5xl">Six shapes. <em className="text-bubble">One you.</em></h2>
          </Reveal>
          <div className="mt-16"><NailShapes dark /></div>
        </div>
      </section>

      {/* GALLERY */}
      <section className="bg-dreamy py-28">
        <div className="mx-auto max-w-7xl px-6">
          <Reveal>
            <p className="text-center text-xs uppercase tracking-[0.5em] text-hot">Portfolio</p>
            <h2 className="mt-4 text-center font-display text-4xl sm:text-5xl">Fresh off the <em className="pink-text">table</em></h2>
          </Reveal>
          <div className="mt-14 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
            {gallery.slice(0, 6).map((g, i) => (
              <Reveal key={g.src} delay={(i % 3) * 100}>
                <div className="group relative aspect-[4/5] overflow-hidden rounded-3xl border-4 border-white shadow-lg">
                  <Lightbox src={g.src} alt={g.alt} className="absolute inset-0 block h-full w-full">
                  <Image src={g.src} alt={g.alt} fill sizes="(min-width:768px) 33vw, 50vw" style={{ objectPosition: g.pos ?? "50% 50%" }} className="object-cover" />
                  </Lightbox>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-12 text-center"><Link href="/gallery" className="rounded-full bg-gradient-to-r from-hot to-bubble px-10 py-4 text-xs font-medium uppercase tracking-[0.3em] text-white shadow-lg transition hover:scale-105">View full gallery</Link></div>
        </div>
      </section>

      {/* STEPS */}
      <section className="mx-auto max-w-6xl px-6 py-28">
        <Reveal><h2 className="text-center font-display text-4xl sm:text-5xl">Booking is <em className="pink-text">effortless</em></h2></Reveal>
        <div className="mt-16 grid gap-10 text-center md:grid-cols-4">
          {[["1", "Pick your set", "Choose the services you want."], ["2", "Choose a time", "Only real, free slots are shown."], ["3", "Secure it", "A small deposit, taken off your total."], ["4", "Get confirmed", "Email confirmation and add to your calendar."]].map(([n, t, d], i) => (
            <Reveal key={n} delay={i * 120}>
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-hot to-bubble font-script text-5xl text-white shadow-[0_14px_30px_-10px_rgba(255,79,154,.9)]">{n}</div>
              <h3 className="mt-5 font-display text-xl">{t}</h3>
              <p className="mt-2 text-sm text-plum/70">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* MAP */}
      <section className="bg-dreamy px-6 py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1fr_1.2fr]">
          <Reveal>
            <p className="text-xs uppercase tracking-[0.5em] text-hot">Visit the studio</p>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl">Find <em className="pink-text">Sky</em></h2>
            <p className="mt-5 text-plum/80">{fullAddress}</p>
            <ul className="mt-4 space-y-1 text-sm text-plum/75">{site.hours.map((h) => <li key={h.days}>{h.days}: {h.time}</li>)}</ul>
            <Link href="/contact" className="mt-7 inline-block rounded-full border-2 border-plum px-8 py-3 text-xs uppercase tracking-[0.3em] transition hover:bg-plum hover:text-white">Contact details</Link>
          </Reveal>
          <Reveal delay={150}><MapEmbed className="h-[360px]" /></Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-glam relative isolate overflow-hidden py-28 text-center text-white">
        <SparkleField dark />
        <Reveal>
          <p className="font-script text-8xl text-bubble">Sky</p>
          <h2 className="mt-2 font-display text-4xl sm:text-5xl">Your next set is waiting.</h2>
          <p className="mx-auto mt-5 max-w-md text-blush/80">{site.streetAddress}, {site.city}. Appointments only.</p>
          <div className="mt-10"><Link href="/book" className="rounded-full bg-gradient-to-r from-hot to-bubble px-12 py-4 text-xs font-medium uppercase tracking-[0.3em] text-white shadow-[0_14px_30px_-8px_rgba(255,79,154,.9)] transition hover:scale-105">Book now</Link></div>
        </Reveal>
      </section>
    </>
  );
}
