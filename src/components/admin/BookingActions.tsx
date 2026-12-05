"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { changeBookingStatus } from "@/app/admin/actions";
import type { Booking } from "@/lib/store";

type Act = { status: Booking["status"]; label: string; style: string; confirm?: string };

const ACTIONS: Record<string, Act[]> = {
  awaiting_deposit: [
    { status: "confirmed", label: "Deposit received: confirm", style: "bg-gradient-to-r from-hot to-bubble text-white shadow" },
    { status: "cancelled", label: "Cancel", style: "border-2 border-plum", confirm: "Cancel this booking and free the slot?" },
  ],
  confirmed: [
    { status: "completed", label: "Mark completed", style: "bg-plum text-white" },
    { status: "no_show", label: "No-show", style: "border-2 border-plum", confirm: "Mark this client as a no-show?" },
    { status: "cancelled", label: "Cancel", style: "border-2 border-plum", confirm: "Cancel this booking and free the slot?" },
  ],
};

export default function BookingActions({ id, status }: { id: string; status: Booking["status"] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [err, setErr] = useState("");
  const acts = ACTIONS[status] ?? [];
  if (!acts.length) return null;

  const run = (a: Act) => {
    if (a.confirm && !window.confirm(a.confirm)) return;
    setErr("");
    start(async () => {
      const r = await changeBookingStatus(id, a.status);
      if (!r.ok) setErr(r.error); else router.refresh();
    });
  };

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2">
        {acts.map((a) => (
          <button key={a.status} disabled={pending} onClick={() => run(a)} className={`rounded-full px-5 py-2.5 text-xs uppercase tracking-[0.15em] transition hover:scale-[1.03] disabled:opacity-50 ${a.style}`}>{a.label}</button>
        ))}
      </div>
      {err && <p role="alert" className="mt-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}
    </div>
  );
}
