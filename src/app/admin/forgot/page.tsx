import AuthCard from "@/components/admin/AuthCard";
import { ForgotForm } from "@/components/admin/LoginForm";

export const instant = false;

export default function ForgotPage() {
  return (
    <AuthCard title="Forgot password?" subtitle="Enter your admin email and we'll send you a link to choose a new one.">
      <ForgotForm />
    </AuthCard>
  );
}
