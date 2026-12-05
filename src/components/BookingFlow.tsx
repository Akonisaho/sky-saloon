"use client";
import { EMAIL_OK, normalizePhone } from "@/lib/validate";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { categoriesOf, type Service } from "@/lib/content";
import { site } from "@/lib/site";
import { fromMin, toMin, type Range } from "@/lib/schedule";

const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmtDur = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ""}` : `${m}m`);
const noopSubscribe = () => () => {};
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const localToday = () => iso(new Date());

type Day = { date: string; d: Date };

const Req = () => <span className="text-hot" aria-label="required">*</span>;
const Bad = ({ children }: { children: React.ReactNode }) => <span role="alert" className="mt-1 block text-xs text-red-600">{children}</span>;

export default function BookingFlow({ initial, services, deposit: depositSetting }: { initial?: string; services: Service[]; deposit: number }) {
  const categories = categoriesOf(services);
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [picked, setPicked] = useState<string[]>(initial && services.some((s) => s.slug === initial) ? [initial] : []);
  const [date, setDate] = useState("");
  const [ranges, setRanges] = useState<Range[] | null>(null);
  const [hourSel, setHourSel] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [time, setTime] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", email: "", notes: "", website: "" });
  const [err, setErr] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [designs, setDesigns] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [upErr, setUpErr] = useState("");

  const chosen = useMemo(() => services.filter((s) => picked.includes(s.slug)), [picked, services]);
  const minutes = chosen.reduce((a, s) => a + s.minutes, 0);
  const total = chosen.reduce((a, s) => a + s.price, 0);
  const deposit = Math.min(depositSetting, total);

  // "today" only exists in the browser (server snapshot is empty), so the page prerenders safely
  const today = useSyncExternalStore(noopSubscribe, localToday, () => "");
  const days = useMemo<Day[]>(() => {
    if (!today) return [];
    const [y, m, d0] = today.split("-").map(Number);
    const out: Day[] = [];
    for (let i = 0; i < site.maxDaysAhead; i++) {
      const d = new Date(y, m - 1, d0 + i);
      if (site.schedule[d.getDay()]) out.push({ date: iso(d), d });
    }
    return out;
  }, [today]);
  const day = days.find((x) => x.date === date);

  useEffect(() => {
    if (!date || !minutes) return;
    let live = true;
    fetch(`/api/availability?date=${date}&minutes=${minutes}`)
      .then((r) => r.json())
      .then((j) => live && setRanges(j.ranges ?? []))
      .catch(() => live && setRanges([]));
    return () => { live = false; };
  }, [date, minutes, refresh]);

  const selectDate = (ds: string) => { setDate(ds); setRanges(null); setTime(""); setHourSel(""); setRefresh((n) => n + 1); };

  async function addDesigns(files: FileList | null) {
    if (!files?.length) return;
    setUpErr("");
    setUploading(true);
    let next = [...designs];
    for (const f of Array.from(files)) {
      if (next.length >= 3) { setUpErr("You can add up to 3 photos."); break; }
      const fd = new FormData();
      fd.append("file", f);
      try {
        const r = await fetch("/api/uploads", { method: "POST", body: fd });
        const j = await r.json();
        if (r.ok) next = [...next, j.id]; else setUpErr(j.error ?? "Upload failed.");
      } catch { setUpErr("Upload failed. Check your connection."); }
    }
    setDesigns(next);
    setUploading(false);
  }

  // quick-pick buttons: every 15 minutes inside a free range, plus the first free minute of each range
  const chips = useMemo(() => {
    const set = new Set<string>();
    for (const r of ranges ?? []) {
      const [f, t] = [toMin(r.from), toMin(r.to)];
      set.add(r.from);
      for (let m = Math.ceil(f / site.quickPickStep) * site.quickPickStep; m <= t; m += site.quickPickStep) set.add(fromMin(m));
    }
    return [...set].sort();
  }, [ranges]);

  // every valid start minute, grouped by hour, for the hour/minute scroll wheels
  const starts = useMemo(() => {
    const out: string[] = [];
    for (const r of ranges ?? []) for (let m = toMin(r.from); m <= toMin(r.to); m += site.timeGranularity) out.push(fromMin(m));
    return out;
  }, [ranges]);
  const hours = useMemo(() => [...new Set(starts.map((t) => t.slice(0, 2)))], [starts]);
  const minsFor = (h: string) => starts.filter((t) => t.startsWith(h + ":")).map((t) => t.slice(3));
  const pickHour = (h: string) => {
    setHourSel(h);
    const mins = minsFor(h);
    const keep = time && mins.includes(time.slice(3)) ? time.slice(3) : mins[0];
    setTime(`${h}:${keep}`);
  };

  const toggle = (slug: string) => {
    setPicked((p) => (p.includes(slug) ? p.filter((x) => x !== slug) : [...p, slug]));
    setDate("");
    setRanges(null);
    setTime("");
    setHourSel("");
  };

  async function submit() {
    setBusy(true);
    setErr("");
    try {
      const r = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, services: picked, designs, date, start: time }),
      });
      const j = await r.json();
      if (!r.ok) {
        setErr(j.error ?? "Something went wrong.");
        if (r.status === 409) { setStep(2); selectDate(date); }
        setBusy(false);
        return;
      }
      router.push(`/book/confirmed?t=${j.token}`);
    } catch {
      setErr("Network error. Please try again.");
      setBusy(false);
    }
  }

  const field = "w-full rounded-2xl border-2 border-blush bg-white px-5 py-3.5 text-plum outline-none transition focus:border-hot";
  const label = "mb-1 block text-xs uppercase tracking-[0.2em] text-berry";
  const steps = ["Services", "Date & time", "Your details", "Review"];
  const nextOk =
    step === 1 ? picked.length > 0
    : step === 2 ? !!date && !!time
    : step === 3 ? form.name.trim().length > 1 && normalizePhone(form.phone) !== null && EMAIL_OK.test(form.email.trim())
    : true;

  return (
    <div className="mx-auto max-w-4xl px-4 pb-28 sm:px-6">
      <ol className="mb-10 flex items-center justify-between gap-2">
        {steps.map((s, i) => (
          <li key={s} className="flex flex-1 flex-col items-center gap-2 text-center">
            <span className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-medium transition ${step > i + 1 ? "bg-plum text-white" : step === i + 1 ? "bg-gradient-to-br from-hot to-bubble text-white shadow-lg" : "bg-blush text-berry"}`}>
              {step > i + 1 ? "✓" : i + 1}
            </span>
            <span className={`hidden text-[11px] uppercase tracking-[0.2em] sm:block ${step === i + 1 ? "text-plum" : "text-plum/50"}`}>{s}</span>
          </li>
        ))}
      </ol>

      <div className="rounded-[2rem] border-4 border-white bg-white/80 p-5 shadow-[0_30px_60px_-30px_rgba(255,79,154,.7)] backdrop-blur sm:p-9">
        {step === 1 && (
          <div>
            <h2 className="font-display text-3xl">Choose your services</h2>
            <p className="mt-1 text-sm text-plum/65">Pick one or more. Times add up automatically.</p>
            <p className="mt-3 rounded-2xl bg-blush/60 px-4 py-3 text-sm text-berry">Have your own design in mind? Choose the service closest to it, then upload your inspiration photos on the details step.</p>
            {categories.map((c) => (
              <div key={c} className="mt-8">
                <h3 className="text-xs uppercase tracking-[0.35em] text-hot">{c}</h3>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
                  {services.filter((s) => s.category === c).map((s) => {
                    const on = picked.includes(s.slug);
                    return (
                      <button key={s.slug} type="button" onClick={() => toggle(s.slug)} aria-pressed={on}
                        className={`group overflow-hidden rounded-3xl border-2 bg-white text-left transition ${on ? "border-hot shadow-[0_14px_30px_-12px_rgba(255,79,154,.8)]" : "border-blush hover:border-bubble"}`}>
                        <span className="relative block aspect-[4/5] overflow-hidden">
                          <Image src={s.image} alt={`${s.name} nails`} fill sizes="(min-width:1024px) 220px, 45vw" style={{ objectPosition: s.pos ?? "50% 35%" }} className="object-cover transition duration-700 group-hover:scale-105" />
                          <span className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm shadow ${on ? "border-hot bg-hot text-white" : "border-white bg-white/70 text-transparent backdrop-blur"}`}>✓</span>
                          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-hot px-3 py-1 text-sm font-medium text-white shadow">R{s.price}</span>
                        </span>
                        <span className="block p-3">
                          <span className="block text-sm font-medium leading-snug sm:text-base">{s.name}</span>
                          <span className="text-xs text-plum/60">{fmtDur(s.minutes)}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="font-display text-3xl">Pick a date &amp; time</h2>
            <p className="mt-1 text-sm text-plum/65">Your appointment will take about <strong>{fmtDur(minutes)}</strong>. Only free times are shown.</p>
            <div className="-mx-1 mt-6 flex gap-2 overflow-x-auto px-1 pb-3">
              {days.map(({ date: ds, d }) => (
                <button key={ds} type="button" onClick={() => selectDate(ds)} aria-pressed={date === ds}
                  className={`flex w-16 shrink-0 flex-col items-center rounded-2xl border-2 py-3 transition ${date === ds ? "border-hot bg-gradient-to-b from-hot to-bubble text-white shadow-lg" : "border-blush bg-white hover:border-bubble"}`}>
                  <span className="text-[10px] uppercase tracking-widest opacity-80">{DAY[d.getDay()]}</span>
                  <span className="font-display text-2xl">{d.getDate()}</span>
                  <span className="text-[10px] uppercase opacity-80">{MON[d.getMonth()]}</span>
                </button>
              ))}
            </div>
            <div className="mt-6 min-h-24">
              {!date && <p className="text-sm text-plum/55">Choose a day to see available times.</p>}
              {date && ranges === null && <p className="text-sm text-plum/55">Checking availability…</p>}
              {date && ranges?.length === 0 && <p className="text-sm text-plum/70">No times fit that day. Try another date.</p>}
              {ranges && ranges.length > 0 && (
                <>
                  <p className="mb-3 text-xs uppercase tracking-[0.25em] text-hot">Quick pick <span className="normal-case tracking-normal text-plum/45">· swipe for more →</span></p>
                  <div className="relative -mx-1">
                    <div className="flex snap-x gap-2 overflow-x-auto px-1 pb-3 [scrollbar-width:thin]" role="listbox" aria-label="Quick pick times">
                      {chips.map((t) => (
                        <button key={t} type="button" role="option" aria-selected={time === t} onClick={() => { setTime(t); setHourSel(t.slice(0, 2)); }}
                          className={`w-20 shrink-0 snap-start rounded-xl border-2 py-3 text-sm transition ${time === t ? "border-hot bg-hot text-white shadow" : "border-blush bg-white hover:border-hot"}`}>
                          {t}
                        </button>
                      ))}
                    </div>
                    <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white/90 to-transparent" aria-hidden />
                  </div>

                  <div className="mt-6 rounded-2xl border-2 border-dashed border-bubble bg-blush/40 p-4">
                    <p className="text-xs uppercase tracking-[0.25em] text-berry">Or set your own time</p>
                    <div className="mt-3 flex items-stretch gap-3">
                      <div className="flex-1">
                        <p className="mb-1 text-center text-[11px] uppercase tracking-widest text-plum/55">Hour</p>
                        <ul className="h-44 snap-y snap-mandatory overflow-y-auto rounded-2xl border-2 border-blush bg-white p-1.5 [scrollbar-width:thin]" role="listbox" aria-label="Hour">
                          {hours.map((h) => (
                            <li key={h}><button type="button" role="option" aria-selected={hourSel === h} onClick={() => pickHour(h)}
                              className={`block w-full snap-center rounded-xl py-2.5 text-lg transition ${hourSel === h ? "bg-hot font-medium text-white" : "hover:bg-blush"}`}>{h}</button></li>
                          ))}
                        </ul>
                      </div>
                      <span className="self-center pt-5 font-display text-3xl text-hot">:</span>
                      <div className="flex-1">
                        <p className="mb-1 text-center text-[11px] uppercase tracking-widest text-plum/55">Minutes</p>
                        <ul className="h-44 snap-y snap-mandatory overflow-y-auto rounded-2xl border-2 border-blush bg-white p-1.5 [scrollbar-width:thin]" role="listbox" aria-label="Minutes">
                          {(hourSel ? minsFor(hourSel) : []).map((m) => (
                            <li key={m}><button type="button" role="option" aria-selected={time === `${hourSel}:${m}`} onClick={() => setTime(`${hourSel}:${m}`)}
                              className={`block w-full snap-center rounded-xl py-2.5 text-lg transition ${time === `${hourSel}:${m}` ? "bg-hot font-medium text-white" : "hover:bg-blush"}`}>{m}</button></li>
                          ))}
                          {!hourSel && <li className="px-2 py-6 text-center text-sm text-plum/45">Pick an hour first</li>}
                        </ul>
                      </div>
                    </div>
                    <p className="mt-3 text-xs text-plum/60">Choose any minute, in 5-minute steps. Times that are already booked don&apos;t appear.</p>
                  </div>
                  {time && <p className="mt-5 rounded-xl bg-white px-4 py-3 text-sm">Your time: <strong>{time}</strong> until about <strong>{fromMin(toMin(time) + minutes)}</strong> ({fmtDur(minutes)})</p>}
                </>
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 className="font-display text-3xl">Your details</h2>
            <p className="mt-1 text-sm text-plum/65">Fields marked <Req /> are required. We&apos;ll email your confirmation. We only use your details to manage your booking (<Link href="/privacy" target="_blank" className="underline">privacy policy</Link>).</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block"><span className={label}>Full name <Req /></span><input className={field} required autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} onBlur={() => setTouched((t) => ({ ...t, name: true }))} aria-invalid={touched.name && form.name.trim().length < 2} />{touched.name && form.name.trim().length < 2 && <Bad>Please enter your name.</Bad>}</label>
              <label className="block"><span className={label}>WhatsApp number <Req /></span><input className={field} required type="tel" inputMode="tel" autoComplete="tel" placeholder="060 123 4567" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} onBlur={() => setTouched((t) => ({ ...t, phone: true }))} aria-invalid={touched.phone && normalizePhone(form.phone) === null} />{touched.phone && normalizePhone(form.phone) === null ? <Bad>Enter a cell number WhatsApp can reach, like 060 123 4567.</Bad> : <span className="mt-1 block text-xs text-plum/55">Sky will message you here about your booking.</span>}</label>
              <label className="block sm:col-span-2"><span className={label}>Email <Req /></span><input className={field} required type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} onBlur={() => setTouched((t) => ({ ...t, email: true }))} aria-invalid={touched.email && !EMAIL_OK.test(form.email.trim())} />{touched.email && !EMAIL_OK.test(form.email.trim()) ? <Bad>Please enter a valid email address.</Bad> : <span className="mt-1 block text-xs text-plum/55">Your booking confirmation is emailed here, so double-check it.</span>}</label>
              <div className="sm:col-span-2 rounded-2xl border-2 border-dashed border-bubble bg-blush/40 p-5">
                <p className="font-display text-xl text-berry">Can&apos;t find your style? Show us!</p>
                <p className="mt-1 text-sm text-plum/70">Upload up to 3 photos of the nails you want (Pinterest, Instagram, screenshots). Sky will see them before your appointment.</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  {designs.map((d) => (
                    <div key={d} className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/api/uploads/${d}`} alt="Your design inspiration" className="h-28 w-24 rounded-2xl border-2 border-white object-cover shadow" />
                      <button type="button" onClick={() => setDesigns(designs.filter((x) => x !== d))} aria-label="Remove photo" className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-plum text-sm text-white shadow">×</button>
                    </div>
                  ))}
                  {designs.length < 3 && (
                    <label className={`flex h-28 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-hot bg-white text-center text-xs text-berry transition hover:bg-blush ${uploading ? "pointer-events-none opacity-60" : ""}`}>
                      <span className="text-2xl leading-none">{uploading ? "…" : "+"}</span>
                      <span>{uploading ? "Uploading" : "Add photo"}</span>
                      <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(e) => { addDesigns(e.target.files); e.target.value = ""; }} />
                    </label>
                  )}
                </div>
                {upErr && <p role="alert" className="mt-3 text-sm text-red-700">{upErr}</p>}
              </div>
              <label className="block sm:col-span-2"><span className={label}>Notes or inspiration (optional)</span><textarea className={field} rows={3} maxLength={500} placeholder="Shape, length, colours, or describe the design you want…" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
              <input className="hidden" tabIndex={-1} autoComplete="off" aria-hidden value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
            </div>
          </div>
        )}

        {step === 4 && (
          <div>
            <h2 className="font-display text-3xl">Review &amp; book</h2>
            <dl className="mt-6 divide-y divide-blush rounded-2xl border-2 border-blush bg-white text-sm">
              <div className="flex justify-between gap-4 p-4"><dt className="text-plum/60">When</dt><dd className="text-right font-medium">{day ? `${DAY[day.d.getDay()]} ${day.d.getDate()} ${MON[day.d.getMonth()]}` : date} at {time}</dd></div>
              <div className="flex justify-between gap-4 p-4"><dt className="text-plum/60">Services</dt><dd className="text-right font-medium">{chosen.map((s) => s.name).join(", ")}</dd></div>
              <div className="flex justify-between gap-4 p-4"><dt className="text-plum/60">Duration</dt><dd className="font-medium">{fmtDur(minutes)}</dd></div>
              <div className="flex justify-between gap-4 p-4"><dt className="text-plum/60">Where</dt><dd className="text-right font-medium">{site.streetAddress}, {site.city}</dd></div>
              <div className="flex justify-between gap-4 p-4"><dt className="text-plum/60">Name</dt><dd className="font-medium">{form.name}</dd></div>
              {designs.length > 0 && <div className="flex justify-between gap-4 p-4"><dt className="text-plum/60">Inspiration photos</dt><dd className="font-medium">{designs.length} attached</dd></div>}
            </dl>
            <div className="mt-5 rounded-2xl bg-gradient-to-br from-blush to-petal p-5 text-sm">
              <div className="flex justify-between"><span>Estimated total</span><span className="font-medium">R{total}</span></div>
              <div className="mt-1 flex justify-between text-berry"><span>Deposit to secure your slot</span><span className="font-display text-xl">R{deposit}</span></div>
              <div className="mt-1 flex justify-between text-plum/60"><span>Balance on the day</span><span>R{total - deposit}</span></div>
              <p className="mt-3 text-xs leading-relaxed text-plum/65">Your time is held for {site.holdMinutes / 60} hours while you pay the R{deposit} deposit by EFT and send proof on WhatsApp. The deposit comes off your final price.</p>
            </div>
          </div>
        )}

        {step === 4 && <p className="mt-5 text-center text-xs text-plum/60">By booking you agree that we may use your details to manage your appointment and contact you about it, as explained in our <Link href="/privacy" target="_blank" className="underline">privacy policy</Link>.</p>}
        {err && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}

        <div className="mt-8 flex items-center justify-between gap-4 border-t border-blush pt-6">
          <div className="text-sm">
            {picked.length > 0 ? (
              <><span className="font-display text-2xl text-hot">R{total}</span> <span className="text-plum/60">· {fmtDur(minutes)} · {picked.length} service{picked.length > 1 ? "s" : ""}</span></>
            ) : <span className="text-plum/50">Nothing selected yet</span>}
          </div>
          <div className="flex gap-3">
            {step > 1 && <button type="button" onClick={() => { setErr(""); setStep(step - 1); }} className="rounded-full border-2 border-plum px-6 py-3 text-xs uppercase tracking-[0.25em] transition hover:bg-plum hover:text-white">Back</button>}
            {step < 4 ? (
              <button type="button" disabled={!nextOk} onClick={() => { setErr(""); setStep(step + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="rounded-full bg-gradient-to-r from-hot to-bubble px-8 py-3 text-xs font-medium uppercase tracking-[0.25em] text-white shadow-lg transition enabled:hover:scale-105 disabled:opacity-40">Continue</button>
            ) : (
              <button type="button" disabled={busy} onClick={submit} className="rounded-full bg-gradient-to-r from-hot to-bubble px-8 py-3 text-xs font-medium uppercase tracking-[0.25em] text-white shadow-lg transition enabled:hover:scale-105 disabled:opacity-50">{busy ? "Booking…" : "Book my slot"}</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
