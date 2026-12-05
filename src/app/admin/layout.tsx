import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: { absolute: "Sky Saloon Admin" },
  robots: { index: false, follow: false, nocache: true },
};

// Private, per-visitor pages: they are rendered when requested, never ahead of time.
export const instant = false;

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-petal to-blush/50 text-plum">
      <Suspense fallback={<p className="p-10 text-center text-plum/60">Loading…</p>}>{children}</Suspense>
    </div>
  );
}
