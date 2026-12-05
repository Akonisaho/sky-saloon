import { redirect } from "next/navigation";
import AuthCard from "@/components/admin/AuthCard";
import LoginForm from "@/components/admin/LoginForm";
import { isAdmin } from "@/lib/admin-auth";
import { hasAdmins } from "@/lib/admin-users";

// Private, per-visitor pages: they are rendered when requested, never ahead of time.
export const instant = false;

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  if (!(await hasAdmins())) redirect("/admin/setup");
  return (
    <AuthCard title="Admin" subtitle="Sign in to manage your bookings, prices and pictures.">
      <LoginForm />
    </AuthCard>
  );
}
