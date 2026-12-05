import Link from "next/link";
import AuthCard from "@/components/admin/AuthCard";
import { InviteForm } from "@/components/admin/LoginForm";
import { peekToken } from "@/lib/admin-users";

export const instant = false;

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const t = await peekToken("invite", token);
  return (
    <AuthCard title="You're invited" subtitle={t ? "Create your password to join the Sky Saloon admin." : "This invitation has expired or was already used."}>
      {t ? <InviteForm token={token} email={t.email} /> : (
        <p className="mt-6"><Link href="/admin/login" prefetch={false} className="text-berry underline underline-offset-4">Go to sign in</Link></p>
      )}
    </AuthCard>
  );
}
