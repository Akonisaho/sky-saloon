import { redirect } from "next/navigation";
import AuthCard from "@/components/admin/AuthCard";
import { SetupForm } from "@/components/admin/LoginForm";
import { hasAdmins } from "@/lib/admin-users";

export const instant = false;

export default async function SetupPage() {
  if (await hasAdmins()) redirect("/admin/login");
  return (
    <AuthCard title="Welcome!" subtitle="Create the first admin account. You can invite more people afterwards.">
      <SetupForm />
    </AuthCard>
  );
}
