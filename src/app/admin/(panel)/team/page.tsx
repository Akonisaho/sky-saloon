import { currentAdmin, requireAdmin } from "@/lib/admin-auth";
import { listAdmins } from "@/lib/admin-users";
import { emailConfigured } from "@/lib/email";
import TeamAdmin from "@/components/admin/TeamAdmin";

// Private, per-visitor pages: they are rendered when requested, never ahead of time.
export const instant = false;

export default async function TeamPage() {
  await requireAdmin();
  const me = await currentAdmin();
  const admins = await listAdmins();
  return (
    <>
      <h1 className="mb-6 font-display text-4xl">Team &amp; password</h1>
      <TeamAdmin admins={admins} meId={me?.id ?? ""} emailReady={emailConfigured()} />
    </>
  );
}
