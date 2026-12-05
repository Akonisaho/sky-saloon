"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/admin", label: "Bookings" },
  { href: "/admin/services", label: "Services & prices" },
  { href: "/admin/images", label: "Pictures" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/team", label: "Team" },
];

export default function AdminNav() {
  const path = usePathname();
  return (
    <nav className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-3" aria-label="Admin">
      {tabs.map((t) => {
        const on = t.href === "/admin" ? path === "/admin" : path.startsWith(t.href);
        return (
          <Link key={t.href} href={t.href} prefetch={false} aria-current={on ? "page" : undefined}
            className={`shrink-0 rounded-full px-5 py-2 text-xs uppercase tracking-[0.2em] transition ${on ? "bg-plum text-white shadow" : "bg-white text-plum hover:bg-blush"}`}>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
