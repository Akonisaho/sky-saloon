import { requireAdmin } from "@/lib/admin-auth";
import ServicesAdmin from "@/components/admin/ServicesAdmin";
import { categories, categoriesOf } from "@/lib/content";
import { getContentAdmin } from "@/lib/content-store";

// Private, per-visitor pages: they are rendered when requested, never ahead of time.
export const instant = false;

export default async function ServicesPage() {
  await requireAdmin();
  const { services } = await getContentAdmin();
  const cats = [...new Set([...categories, ...categoriesOf(services)])];
  return (
    <>
      <h1 className="font-display text-4xl">Services &amp; prices</h1>
      <div className="mt-2"><ServicesAdmin services={services} categories={cats} /></div>
    </>
  );
}
