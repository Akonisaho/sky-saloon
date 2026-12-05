"use client";
import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { changeMyPassword, inviteAdmin, removeAdminUser } from "@/app/admin/actions";
import PasswordField, { inputCls } from "./PasswordField";

type Admin = { id: string; email: string; name: string; createdAt: number };
const card = "rounded-[1.75rem] border-4 border-white bg-white p-6 shadow-[0_20px_40px_-26px_rgba(255,79,154,.7)]";
const lab = "mb-1 block text-[11px] uppercase tracking-[0.2em] text-berry";
const btn = "rounded-full bg-gradient-to-r from-hot to-bubble px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] text-white shadow disabled:opacity-60";

export default function TeamAdmin({ admins, meId, emailReady }: { admins: Admin[]; meId: string; emailReady: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [res, setRes] = useState<{ ok: boolean; text: string; link?: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, start] = useTransition();
  const [pwState, pwAction, pwPending] = useActionState(changeMyPassword, undefined);

  const invite = () => start(async () => {
    const r = await inviteAdmin(email);
    if (!r.ok) return setRes({ ok: false, text: r.error });
    setRes({ ok: true, link: r.link, text: r.emailed ? `Invitation emailed to ${email}.` : "Email isn't set up yet, so send this link to them yourself (for example on WhatsApp):" });
    setEmail(""); setCopied(false);
  });
  const remove = (a: Admin) => {
    if (!confirm(`Remove ${a.name} (${a.email})? They will be signed out straight away.`)) return;
    start(async () => {
      const r = await removeAdminUser(a.id);
      if (r.ok) router.refresh(); else setRes({ ok: false, text: r.error });
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className={`${card} lg:col-span-2`}>
        <h2 className="font-display text-2xl">Admins</h2>
        <p className="mt-1 mb-4 text-sm text-plum/60">Everyone here can sign in and manage bookings, prices and pictures.</p>
        <ul className="divide-y divide-blush">
          {admins.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-3 py-3">
              <span className="min-w-0"><b className="block truncate">{a.name}{a.id === meId && <span className="ml-2 rounded-full bg-blush px-2 py-0.5 text-[10px] uppercase tracking-widest text-berry">You</span>}</b><span className="block truncate text-sm text-plum/60">{a.email}</span></span>
              {a.id !== meId && <button disabled={busy} onClick={() => remove(a)} className="shrink-0 rounded-full border-2 border-plum/30 px-4 py-1.5 text-xs uppercase tracking-widest hover:border-red-500 hover:text-red-600">Remove</button>}
            </li>
          ))}
        </ul>
      </section>

      <section className={card}>
        <h2 className="font-display text-2xl">Invite someone</h2>
        <p className="mt-1 mb-4 text-sm text-plum/60">Enter their email. They get a link to create their own password. The link works once and lasts 7 days.</p>
        {!emailReady && <p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Email sending isn&apos;t connected yet (Brevo), so you&apos;ll get a link to pass on yourself.</p>}
        <label className="block"><span className={lab}>Their email</span><input className={inputCls} type="email" value={email} onChange={(e) => { setEmail(e.target.value); setRes(null); }} /></label>
        <button disabled={busy || !email} onClick={invite} className={`${btn} mt-4`}>{busy ? "Please wait…" : "Send invitation"}</button>
        {res && <div role="status" className={`mt-4 rounded-xl p-3 text-sm ${res.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}>
          {res.text}
          {res.link && <><input readOnly value={res.link} onFocus={(e) => e.currentTarget.select()} className="mt-2 w-full rounded-lg border border-green-300 bg-white px-3 py-2 text-xs text-plum" />
            <button onClick={() => { navigator.clipboard.writeText(res.link!); setCopied(true); }} className="mt-2 rounded-full border-2 border-green-700 px-4 py-1 text-xs uppercase tracking-widest">{copied ? "Copied ✓" : "Copy link"}</button></>}
        </div>}
      </section>

      <section className={card}>
        <h2 className="font-display text-2xl">Change my password</h2>
        <form action={pwAction} className="mt-4 space-y-4">
          <PasswordField name="current" label="Current password" autoComplete="current-password" />
          <PasswordField name="password" label="New password" autoComplete="new-password" minLength={10} />
          <PasswordField name="confirm" label="Repeat new password" autoComplete="new-password" minLength={10} />
          {pwState?.error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{pwState.error}</p>}
          {pwState?.message && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{pwState.message}</p>}
          <button disabled={pwPending} className={btn}>{pwPending ? "Please wait…" : "Change password"}</button>
        </form>
      </section>
    </div>
  );
}
