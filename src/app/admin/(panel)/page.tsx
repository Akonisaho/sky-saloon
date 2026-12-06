import { requireAdmin } from "@/lib/admin-auth";
import Lightbox from "@/components/Lightbox";
import BookingActions from "@/components/admin/BookingActions";
import { isLive, listBookings, type Booking } from "@/lib/store";
import { getContentAdmin } from "@/lib/content-store";

const pretty = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-ZA", { weekday: "short", day: "numeric", month: "short" });
const badge: Record<Booking["status"], string> = {
  awaiting_deposit: "bg-amber-100 text-amber-800",
  confirmed: "bg-emerald-100 text-emerald-800",
  completed: "bg-plum/10 text-plum",
  cancelled: "bg-red-100 text-red-700",
  no_show: "bg-red-100 text-red-700",
};
const label: Record<Booking["status"], string> = { awaiting_deposit: "Awaiting deposit", confirmed: "Confirmed", completed: "Completed", cancelled: "Cancelled", no_show: "No-show" };

function Card({ b }: { b: Booking }) {
  const expired = b.status === "awaiting_deposit" && !isLive(b);
  const wa = b.phone.replace(/\D/g, "").replace(/^0/, "27");
  return (
    <article className="rounded-[1.75rem] border-4 border-white bg-white p-5 shadow-[0_20px_40px_-26px_rgba(255,79,154,.7)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-display text-2xl">{pretty(b.date)} · {b.start}</p>
          <p className="text-sm text-plum/60">{b.minutes} min · ref {b.code}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${badge[b.status]}`}>{label[b.status]}{expired ? " (hold expired)" : ""}</span>
      </div>
      <p className="mt-3 text-sm"><strong>{b.name}</strong> · {b.serviceNames.join(", ")}</p>
      <p className="mt-1 text-sm text-plum/70">Total R{b.total} · deposit R{b.deposit} · balance R{b.total - b.deposit}</p>
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <a href={`tel:${b.phone}`} className="rounded-full border-2 border-blush px-4 py-2 hover:bg-blush">Call {b.phone}</a>
        <a href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hi ${b.name.split(" ")[0]}, it's Sky Saloon about your booking ${b.code}.`)}`} target="_blank" rel="noopener" className="rounded-full bg-[#25D366] px-4 py-2 text-white">WhatsApp</a>
        <a href={`mailto:${b.email}`} className="rounded-full border-2 border-blush px-4 py-2 hover:bg-blush">{b.email}</a>
      </div>
      {b.notes && <p className="mt-3 rounded-xl bg-petal p-3 text-sm"><span className="text-xs uppercase tracking-widest text-hot">Notes </span>{b.notes}</p>}
      {b.designs?.length > 0 && (
        <div className="mt-3">
          <p className="text-xs uppercase tracking-widest text-hot">Client&apos;s design photos (tap to enlarge)</p>
          <div className="mt-2 flex gap-2">
            {b.designs.map((d) => (
              <Lightbox key={d} src={`/api/uploads/${d}`} alt="Client design inspiration" className="group relative h-24 w-20 overflow-hidden rounded-xl border-2 border-white shadow">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/uploads/${d}`} alt="Client design inspiration" className="h-full w-full object-cover" />
              </Lightbox>
            ))}
          </div>
        </div>
      )}
      <BookingActions id={b.id} status={b.status} />
    </article>
  );
}

function Section({ title, hint, list }: { title: string; hint?: string; list: Booking[] }) {
  return (
    <section className="mt-10 first:mt-0">
      <h2 className="font-display text-2xl">{title} <span className="text-base text-hot">({list.length})</span></h2>
      {hint && <p className="mt-1 text-sm text-plum/60">{hint}</p>}
      {list.length === 0 ? <p className="mt-4 rounded-2xl bg-white/70 p-5 text-sm text-plum/55">Nothing here.</p> : <div className="mt-4 grid gap-5 lg:grid-cols-2">{list.map((b) => <Card key={b.id} b={b} />)}</div>}
    </section>
  );
}

// Private, per-visitor pages: they are rendered when requested, never ahead of time.
export const instant = false;

export default async function Bookings() {
  await requireAdmin(); // check BEFORE reading any data (layout and page render in parallel)
  const [all, { settings }] = await Promise.all([listBookings(), getContentAdmin()]);
  const awaiting = all.filter((b) => b.status === "awaiting_deposit" && isLive(b));
  const lapsed = all.filter((b) => b.status === "awaiting_deposit" && !isLive(b));
  const upcoming = all.filter((b) => b.status === "confirmed");
  const closed = all.filter((b) => ["completed", "cancelled", "no_show"].includes(b.status)).reverse();
  return (
    <>
      <h1 className="font-display text-4xl">Bookings</h1>
      <p className="mt-1 mb-8 text-sm text-plum/60">Deposit R{settings.depositAmount} by EFT, then client sends proof on WhatsApp. Check your bank, then tap <em>Deposit received</em>.</p>
      <Section title="Awaiting deposit" hint="Check your bank app for the reference shown, then confirm." list={awaiting} />
      <Section title="Confirmed" list={upcoming} />
      {lapsed.length > 0 && <Section title="Expired holds" hint="The deposit didn't arrive in time and the time was released. If the client paid late, you can still confirm it while the time is free." list={lapsed} />}
      <Section title="History" list={closed} />
    </>
  );
}
