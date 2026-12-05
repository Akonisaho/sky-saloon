import { requireAdmin } from "@/lib/admin-auth";
import ImagesAdmin from "@/components/admin/ImagesAdmin";
import { getContentAdmin, pageImageSlots } from "@/lib/content-store";

// Private, per-visitor pages: they are rendered when requested, never ahead of time.
export const instant = false;

export default async function ImagesPage() {
  await requireAdmin();
  const c = await getContentAdmin();
  return (
    <>
      <h1 className="mb-6 font-display text-4xl">Pictures</h1>
      <ImagesAdmin slots={pageImageSlots} pageImages={c.pageImages} gallery={c.gallery} />
    </>
  );
}
