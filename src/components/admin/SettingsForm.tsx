"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveSettings } from "@/app/admin/actions";
import type { Settings } from "@/lib/content-store";

const field = "w-full rounded-xl border-2 border-blush bg-white px-4 py-2.5 outline-none focus:border-hot";
const lab = "mb-1 block text-[11px] uppercase tracking-[0.2em] text-berry";

export default function SettingsForm({ initial }: { initial: Settings }) {
  const router = useRouter();
  const [s, setS] = useState(initial);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, start] = useTransition();
  const bank = (k: keyof Settings["bank"], v: string) => { setS({ ...s, bank: { ...s.bank, [k]: v } }); setMsg(null); };

  const save = () => start(async () => {
    const r = await saveSettings(s);
    if (r.ok) { setMsg({ ok: true, text: "Saved ✓" }); router.refresh(); } else setMsg({ ok: false, text: r.error });
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-[1.75rem] border-4 border-white bg-white p-6 shadow-[0_20px_40px_-26px_rgba(255,79,154,.7)]">
        <h2 className="font-display text-2xl">Deposit</h2>
        <p className="mt-1 mb-4 text-sm text-plum/60">Clients pay this by EFT to secure their slot. It is taken off their final price.</p>
        <label className="block max-w-[12rem]"><span className={lab}>Deposit (R)</span><input className={field} type="number" inputMode="numeric" min={0} value={s.depositAmount} onChange={(e) => { setS({ ...s, depositAmount: Number(e.target.value) }); setMsg(null); }} /></label>
      </section>
      <section className="rounded-[1.75rem] border-4 border-white bg-white p-6 shadow-[0_20px_40px_-26px_rgba(255,79,154,.7)]">
        <h2 className="font-display text-2xl">Banking details</h2>
        <p className="mt-1 mb-4 text-sm text-plum/60">Shown to a client only <strong>after</strong> they make a booking, never on the public pages. Leave empty and clients are told to WhatsApp you for them.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label><span className={lab}>Bank</span><input className={field} value={s.bank.name} onChange={(e) => bank("name", e.target.value)} /></label>
          <label><span className={lab}>Account name</span><input className={field} value={s.bank.accountName} onChange={(e) => bank("accountName", e.target.value)} /></label>
          <label><span className={lab}>Account number</span><input className={field} inputMode="numeric" value={s.bank.accountNumber} onChange={(e) => bank("accountNumber", e.target.value)} /></label>
          <label><span className={lab}>Account type</span><input className={field} placeholder="e.g. Cheque / Savings" value={s.bank.accountType} onChange={(e) => bank("accountType", e.target.value)} /></label>
          <label><span className={lab}>Branch code</span><input className={field} inputMode="numeric" value={s.bank.branchCode} onChange={(e) => bank("branchCode", e.target.value)} /></label>
        </div>
      </section>
      <div className="flex flex-wrap items-center gap-3 lg:col-span-2">
        <button onClick={save} disabled={busy} className="rounded-full bg-gradient-to-r from-hot to-bubble px-8 py-3 text-xs font-medium uppercase tracking-[0.2em] text-white shadow disabled:opacity-50">{busy ? "Saving…" : "Save settings"}</button>
        {msg && <p role="status" className={`text-sm ${msg.ok ? "text-emerald-700" : "text-red-700"}`}>{msg.text}</p>}
      </div>
    </div>
  );
}
