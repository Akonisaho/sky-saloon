import { requireAdmin } from "@/lib/admin-auth";
import SettingsForm from "@/components/admin/SettingsForm";
import { getContentAdmin } from "@/lib/content-store";

// Private, per-visitor pages: they are rendered when requested, never ahead of time.
export const instant = false;

export default async function SettingsPage() {
  await requireAdmin();
  const { settings } = await getContentAdmin();
  return (
    <>
      <h1 className="mb-6 font-display text-4xl">Settings</h1>
      <SettingsForm initial={settings} />
    </>
  );
}
