"use client";
import Link from "next/link";
import { useActionState } from "react";
import { acceptInvite, forgotPassword, login, resetPassword, setupFirstAdmin } from "@/app/admin/actions";
import PasswordField, { inputCls } from "./PasswordField";

type State = { error?: string; message?: string } | undefined;
const label = "mb-1 block text-xs uppercase tracking-[0.2em] text-berry";

function Shell({ state, pending, button, children }: { state: State; pending: boolean; button: string; children: React.ReactNode }) {
  return (
    <>
      {children}
      {state?.error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      {state?.message && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{state.message}</p>}
      <button disabled={pending} className="w-full rounded-full bg-gradient-to-r from-hot to-bubble py-3.5 text-xs font-medium uppercase tracking-[0.25em] text-white shadow-lg disabled:opacity-60">
        {pending ? "Please wait…" : button}
      </button>
    </>
  );
}

const Email = ({ autoFocus, value }: { autoFocus?: boolean; value?: string }) => (
  <label className="block">
    <span className={label}>Email</span>
    <input name="email" type="email" required autoComplete="email" autoFocus={autoFocus} defaultValue={value} className={inputCls} />
  </label>
);
const Name = ({ value }: { value?: string }) => (
  <label className="block">
    <span className={label}>Your name</span>
    <input name="name" required minLength={2} maxLength={60} autoComplete="name" defaultValue={value} className={inputCls} />
  </label>
);
const Hint = () => <p className="text-xs text-plum/60">At least 10 characters. A few random words works well.</p>;

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="mt-6 space-y-4 text-left">
      <Shell state={state} pending={pending} button="Sign in">
        <Email autoFocus value={state?.email} />
        <PasswordField name="password" label="Password" autoComplete="current-password" />
        <p className="text-right text-sm"><Link href="/admin/forgot" prefetch={false} className="text-berry underline underline-offset-4 hover:text-hot">Forgot password?</Link></p>
      </Shell>
    </form>
  );
}

export function SetupForm() {
  const [state, action, pending] = useActionState(setupFirstAdmin, undefined);
  return (
    <form action={action} className="mt-6 space-y-4 text-left">
      <Shell state={state} pending={pending} button="Create admin account">
        <Name value={state?.name} />
        <Email value={state?.email} />
        <PasswordField name="password" label="Choose a password" autoComplete="new-password" minLength={10} />
        <PasswordField name="confirm" label="Repeat password" autoComplete="new-password" minLength={10} />
        <Hint />
        <PasswordField name="code" label="Setup code" autoComplete="off" />
        <p className="text-xs text-plum/60">The setup code is the <code>ADMIN_SETUP_CODE</code> line in your <code>.env.local</code> file.</p>
      </Shell>
    </form>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState(forgotPassword, undefined);
  return (
    <form action={action} className="mt-6 space-y-4 text-left">
      <Shell state={state} pending={pending} button="Email me a reset link">
        <Email autoFocus value={state?.email} />
      </Shell>
      <p className="text-center text-sm"><Link href="/admin/login" prefetch={false} className="text-berry underline underline-offset-4 hover:text-hot">Back to sign in</Link></p>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPassword.bind(null, token), undefined);
  return (
    <form action={action} className="mt-6 space-y-4 text-left">
      <Shell state={state} pending={pending} button="Save new password">
        <PasswordField name="password" label="New password" autoComplete="new-password" autoFocus minLength={10} />
        <PasswordField name="confirm" label="Repeat new password" autoComplete="new-password" minLength={10} />
        <Hint />
      </Shell>
    </form>
  );
}

export function InviteForm({ token, email }: { token: string; email: string }) {
  const [state, action, pending] = useActionState(acceptInvite.bind(null, token), undefined);
  return (
    <form action={action} className="mt-6 space-y-4 text-left">
      <p className="rounded-xl bg-blush/50 p-3 text-center text-sm">Creating an account for <b>{email}</b></p>
      <Shell state={state} pending={pending} button="Create my account">
        <Name value={state?.name} />
        <PasswordField name="password" label="Choose a password" autoComplete="new-password" minLength={10} />
        <PasswordField name="confirm" label="Repeat password" autoComplete="new-password" minLength={10} />
        <Hint />
      </Shell>
    </form>
  );
}
