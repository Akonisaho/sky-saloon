import Link from "next/link";
import AuthCard from "@/components/admin/AuthCard";
import { ResetForm } from "@/components/admin/LoginForm";
import { peekToken } from "@/lib/admin-users";

export const instant = false;

export default async function ResetPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const ok = await peekToken("reset", token);
  return (
    <AuthCard title="New password" subtitle={ok ? "Choose a new password for your admin account." : "This link has expired or was already used."}>
      {ok ? <ResetForm token={token} /> : (
        <p className="mt-6"><Link href="/admin/forgot" prefetch={false} className="text-berry underline underline-offset-4">Ask for a new link</Link></p>
      )}
    </AuthCard>
  );
}
