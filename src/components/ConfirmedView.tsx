"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { googleCalendarUrl } from "@/lib/calendar";
import { site, waLink } from "@/lib/site";

type B = {
  code: string; status: string; date: string; start: string; minutes: number;
  serviceNames: string[]; designs: string[]; total: number; deposit: number; name: string; holdUntil: number;
  bank: Record<string, string> | null;
};

export default function ConfirmedView() {
  const t = useSearchParams().get("t") ?? "";
  const [b, setB] = useState<B | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "missing">("loading");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`/api/bookings/${t}`)
      .then(async (r) => { if (!r.ok) throw new Error("nf"); setB(await r.json()); setState("ok"); })
      .catch(() => setState("missing"));
  }, [t]);

  if (state === "loading") return <p className="py-24 text-center text-plum/60">Loading your booking…</p>;
  if (state === "missing" || !b) return <p className="py-24 text-center text-plum/70">We couldn&apos;t find that booking. <Link className="underline" href="/book">Make a new one</Link>.</p>;

  const pretty = new Date(b.date + "T00:00:00").toLocaleDateString("en-ZA", { weekday: "long", day: "numeric", month: "long" });
  const msg = `Hi Sky Saloon! Booking ${b.code} for ${pretty} at ${b.start}. Here is my R${b.deposit} deposit proof of payment. Name: ${b.name}`;
  const bankSet = !!b.bank && Object.values(b.bank).some(Boolean);
  const cal = { code: b.code, date: b.date, start: b.start, minutes: b.minutes, serviceNames: b.serviceNames };
  const copy = async () => { await navigator.clipboard.writeText(b.code); setCopied(true); setTimeout(() => setCopied(false), 1800); };

  return (
    <div className="mx-auto max-w-2xl px-4 pb-28 sm:px-6">
      <div className="rounded-[2rem] border-4 border-white bg-white/85 p-6 text-center shadow-[0_30px_60px_-30px_rgba(255,79,154,.7)] sm:p-10">
        <p className="font-script text-7xl text-hot">Yay!</p>
        <h1 className="font-display text-3xl sm:text-4xl">Your slot is held, {b.name.split(" ")[0]}.</h1>
        <p className="mt-3 text-plum/75">{pretty} at <strong>{b.start}</strong><br />{b.serviceNames.join(", ")}</p>

        {b.status === "awaiting_deposit" ? (
          <div className="mt-8 rounded-2xl bg-gradient-to-br from-blush to-petal p-6 text-left">
            <h2 className="font-display text-xl text-berry">Last step: pay your R{b.deposit} deposit</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-plum/80">
              <li>Pay <strong>R{b.deposit}</strong> by EFT using <strong>{b.code}</strong> as the reference.</li>
              <li>Send your proof of payment to Sky on WhatsApp (button below).</li>
              <li>Sky confirms your booking and you get your final confirmation email.</li>
            </ol>
            {bankSet ? (
              <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-xl bg-white p-4 text-sm">
                {b.bank!.name && <><dt className="text-plum/55">Bank</dt><dd>{b.bank!.name}</dd></>}
                {b.bank!.accountName && <><dt className="text-plum/55">Account name</dt><dd>{b.bank!.accountName}</dd></>}
                {b.bank!.accountNumber && <><dt className="text-plum/55">Account no.</dt><dd>{b.bank!.accountNumber}</dd></>}
                {b.bank!.accountType && <><dt className="text-plum/55">Type</dt><dd>{b.bank!.accountType}</dd></>}
                {b.bank!.branchCode && <><dt className="text-plum/55">Branch code</dt><dd>{b.bank!.branchCode}</dd></>}
                <dt className="text-plum/55">Reference</dt><dd className="font-medium">{b.code}</dd>
              </dl>
            ) : (
              <p className="mt-4 rounded-xl bg-white p-4 text-sm text-plum/75">Tap the WhatsApp button and Sky will send you her banking details right away. Use <strong>{b.code}</strong> as your reference.</p>
            )}
            <p className="mt-3 text-xs text-plum/60">Your time is held until {new Date(b.holdUntil).toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit" })}. After that it is released.</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <a href={waLink(msg)} target="_blank" rel="noopener" className="flex-1 rounded-full bg-[#25D366] px-6 py-3.5 text-center text-xs font-medium uppercase tracking-[0.2em] text-white shadow-lg transition hover:scale-[1.03]">Send proof on WhatsApp</a>
              <button onClick={copy} className="rounded-full border-2 border-plum px-6 py-3.5 text-xs uppercase tracking-[0.2em] transition hover:bg-plum hover:text-white">{copied ? "Copied!" : `Copy ${b.code}`}</button>
            </div>
          </div>
        ) : (
          <p className="mt-6 rounded-xl bg-blush p-4 text-sm">Status: <strong>{b.status.replace("_", " ")}</strong></p>
        )}

        {b.designs.length > 0 && (
          <div className="mt-8">
            <p className="text-xs uppercase tracking-[0.3em] text-hot">Your inspiration photos</p>
            <div className="mt-3 flex justify-center gap-3">
              {b.designs.map((d) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={d} src={`/api/uploads/${d}`} alt="Your design inspiration" className="h-24 w-20 rounded-xl border-2 border-white object-cover shadow" />
              ))}
            </div>
            <p className="mt-2 text-xs text-plum/60">Sky will see these before your appointment.</p>
          </div>
        )}

        <div className="mt-8">
          <p className="text-xs uppercase tracking-[0.3em] text-hot">Add to your calendar</p>
          <div className="mt-3 flex flex-wrap justify-center gap-3">
            <a href={googleCalendarUrl(cal)} target="_blank" rel="noopener" className="rounded-full bg-plum px-6 py-3 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-hot">Google Calendar</a>
            <a href={`/api/bookings/${t}/ics`} className="rounded-full border-2 border-plum px-6 py-3 text-xs uppercase tracking-[0.2em] transition hover:bg-plum hover:text-white">Apple / Outlook (.ics)</a>
          </div>
        </div>
        <p className="mt-8 text-sm text-plum/65">{site.streetAddress}, {site.city} · <Link className="underline" href="/contact">map &amp; directions</Link></p>
      </div>
    </div>
  );
}
