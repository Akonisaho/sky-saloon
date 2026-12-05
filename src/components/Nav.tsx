"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/60 bg-petal/80 shadow-[0_10px_40px_-20px_rgba(255,79,154,.6)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-2.5">
        <Link href="/" className="flex items-center gap-3" aria-label="Sky Saloon home">
          <Image src="/images/sky-saloon-logo.png" alt="Sky Saloon logo" width={46} height={46} className="h-11 w-11 rounded-full border-2 border-hot object-cover" priority />
          <span className="font-script text-4xl leading-none text-berry">Sky <span className="font-sans text-[10px] uppercase tracking-[0.35em] text-hot">Saloon</span></span>
        </Link>
        <nav className="hidden items-center gap-2 md:flex" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} aria-current={active(l.href) ? "page" : undefined}
              className={`rounded-full px-5 py-2 text-xs uppercase tracking-[0.22em] transition ${active(l.href) ? "bg-plum text-white shadow-lg" : "text-plum hover:bg-blush"}`}>
              {l.label}
            </Link>
          ))}
          <Link href="/book" className="ml-2 rounded-full bg-gradient-to-r from-hot to-bubble px-7 py-3 text-xs font-medium uppercase tracking-[0.25em] text-white shadow-[0_8px_24px_-6px_rgba(255,79,154,.8)] transition hover:scale-105">Book now</Link>
        </nav>
        <button className="md:hidden text-plum" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">
          <span className="block h-0.5 w-7 bg-current" /><span className="mt-1.5 block h-0.5 w-7 bg-current" /><span className="mt-1.5 block h-0.5 w-5 bg-current" />
        </button>
      </div>
      {open && (
        <nav className="flex flex-col gap-3 border-t border-white bg-petal px-6 py-6 md:hidden" aria-label="Mobile">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} aria-current={active(l.href) ? "page" : undefined}
              className={`rounded-2xl px-4 py-3 font-display text-2xl ${active(l.href) ? "bg-plum text-white" : "text-plum"}`}>{l.label}</Link>
          ))}
          <Link href="/book" onClick={() => setOpen(false)} className="mt-2 rounded-full bg-gradient-to-r from-hot to-bubble py-3.5 text-center text-xs font-medium uppercase tracking-[0.25em] text-white">Book now</Link>
        </nav>
      )}
    </header>
  );
}
