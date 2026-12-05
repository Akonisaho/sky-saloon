import type { Metadata } from "next";
import { Suspense } from "react";
import ConfirmedView from "@/components/ConfirmedView";
import { SparkleField } from "@/components/Art";

export const metadata: Metadata = { title: "Booking received", robots: { index: false, follow: false } };

export default function Confirmed() {
  return (
    <div className="bg-dreamy relative min-h-screen overflow-hidden pt-36">
      <SparkleField />
      <div className="relative">
        <Suspense fallback={<p className="py-24 text-center text-plum/60">Loading…</p>}>
          <ConfirmedView />
        </Suspense>
      </div>
    </div>
  );
}
