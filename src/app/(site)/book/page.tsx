import type { Metadata } from "next";
import { Suspense } from "react";
import BookingFlow from "@/components/BookingFlow";
import { getContent, visibleServices } from "@/lib/content-store";
import { SparkleField } from "@/components/Art";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Book a Nail Appointment",
  description: `Book your nail appointment online at Sky Saloon, ${site.city}. Choose your services, pick a free time and secure it with a small deposit.`,
  alternates: { canonical: "/book" },
};

type SP = Promise<{ service?: string }>;

async function Flow({ searchParams }: { searchParams: SP }) {
  const { service } = await searchParams;
  const c = await getContent();
  return <BookingFlow initial={service} services={visibleServices(c)} deposit={c.settings.depositAmount} />;
}

export default function Book({ searchParams }: { searchParams: SP }) {
  return (
    <div className="bg-dreamy min-h-screen">
      <header className="relative overflow-hidden px-6 pb-12 pt-36 text-center">
        <SparkleField />
        <p className="relative text-xs uppercase tracking-[0.5em] text-hot">Reserve</p>
        <h1 className="relative mt-4 font-display text-5xl sm:text-6xl">Book your <em className="pink-text">set</em></h1>
      </header>
      <Suspense fallback={<p className="pb-24 text-center text-plum/60">Loading…</p>}>
        <Flow searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
