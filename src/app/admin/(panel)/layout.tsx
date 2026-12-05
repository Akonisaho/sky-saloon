import Link from "next/link";
import AdminNav from "@/components/admin/AdminNav";
import { logout } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin-auth";

// Private, per-visitor pages: they are rendered when requested, never ahead of time.
export const instant = false;

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white bg-petal/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/admin" prefetch={false} className="font-script text-4xl leading-none text-berry">Sky <span className="font-sans text-[10px] uppercase tracking-[0.3em] text-hot">Admin</span></Link>
          <div className="flex items-center gap-2">
            <Link href="/" target="_blank" className="hidden rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em] text-plum/70 hover:bg-blush sm:block">View site ↗</Link>
            <form action={logout}><button className="rounded-full border-2 border-plum px-4 py-2 text-xs uppercase tracking-[0.2em] hover:bg-plum hover:text-white">Log out</button></form>
          </div>
        </div>
        <AdminNav />
      </header>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">{children}</div>
    </>
  );
}
