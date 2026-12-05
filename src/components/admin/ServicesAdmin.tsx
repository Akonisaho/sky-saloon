"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { deleteService, saveService } from "@/app/admin/actions";
import type { Service } from "@/lib/content";
import { uploadImage } from "./upload";

type Draft = Service & { isNew?: boolean };
const field = "w-full rounded-xl border-2 border-blush bg-white px-4 py-2.5 outline-none focus:border-hot";
const lab = "mb-1 block text-[11px] uppercase tracking-[0.2em] text-berry";
const PLACEHOLDER = "/images/pink-aura-pearl-almond-nails.jpg";

function Row({ initial, categories }: { initial: Draft; categories: string[] }) {
  const router = useRouter();
  const [s, setS] = useState<Draft>(initial);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, start] = useTransition();
  const [uploading, setUploading] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => { setS({ ...s, [k]: v }); setMsg(null); };

  async function pick(f?: File) {
    if (!f) return;
    setUploading(true);
    try { const url = await uploadImage(f); set("image", url); } catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
    setUploading(false);
  }

  const save = () => start(async () => {
    const r = await saveService(s);
    if (r.ok) { setMsg({ ok: true, text: "Saved ✓ live on the website" }); setS((p) => ({ ...p, slug: r.slug ?? p.slug, isNew: false })); router.refresh(); }
    else setMsg({ ok: false, text: r.error });
  });
  const remove = () => {
    if (s.isNew) { router.refresh(); return; }
    if (!window.confirm(`Delete "${s.name}"? It will disappear from the website and the booking page.`)) return;
    start(async () => { await deleteService(s.slug); router.refresh(); });
  };

  const cats = categories.includes(s.category) || !s.category ? categories : [...categories, s.category];

  return (
    <article className={`rounded-[1.75rem] border-4 bg-white p-4 shadow-[0_20px_40px_-26px_rgba(255,79,154,.7)] sm:p-5 ${s.visible === false ? "border-plum/10 opacity-80" : "border-white"}`}>
      <div className="grid gap-4 sm:grid-cols-[9rem_1fr]">
        <div className="mx-auto w-full max-w-[9rem] sm:max-w-none">
          <button type="button" onClick={() => file.current?.click()} className="group relative block aspect-[4/5] w-full overflow-hidden rounded-2xl border-2 border-blush" aria-label="Change picture">
            <Image src={s.image || PLACEHOLDER} alt="" fill sizes="144px" className="object-cover" />
            <span className="absolute inset-x-0 bottom-0 bg-plum/80 py-1.5 text-center text-[11px] uppercase tracking-widest text-white">{uploading ? "Uploading…" : "Change picture"}</span>
          </button>
          <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
        </div>
        <div className="grid gap-3 sm:grid-cols-6">
          <label className="sm:col-span-4"><span className={lab}>Name</span><input className={field} value={s.name} onChange={(e) => set("name", e.target.value)} /></label>
          <label className="sm:col-span-2"><span className={lab}>Category</span>
            <select className={field} value={s.category} onChange={(e) => set("category", e.target.value)}>{!s.category && <option value="">Choose…</option>}{cats.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label className="sm:col-span-2"><span className={lab}>Price (R)</span><input className={field} type="number" inputMode="numeric" min={0} value={s.price} onChange={(e) => set("price", Number(e.target.value))} /></label>
          <label className="sm:col-span-2"><span className={lab}>Duration (minutes)</span><input className={field} type="number" inputMode="numeric" min={5} step={5} value={s.minutes} onChange={(e) => set("minutes", Number(e.target.value))} /></label>
          <label className="flex items-end gap-2 pb-2.5 sm:col-span-2"><input type="checkbox" className="h-5 w-5 accent-[#ff4f9a]" checked={s.visible !== false} onChange={(e) => set("visible", e.target.checked)} /><span className="text-sm">Show on website</span></label>
          <label className="sm:col-span-6"><span className={lab}>Short description</span><textarea className={field} rows={2} maxLength={200} value={s.blurb} onChange={(e) => set("blurb", e.target.value)} /></label>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button onClick={save} disabled={busy || uploading} className="rounded-full bg-gradient-to-r from-hot to-bubble px-7 py-2.5 text-xs font-medium uppercase tracking-[0.2em] text-white shadow disabled:opacity-50">{busy ? "Saving…" : "Save"}</button>
        <button onClick={remove} disabled={busy} className="rounded-full border-2 border-red-300 px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-red-600 hover:bg-red-50">{s.isNew ? "Discard" : "Delete"}</button>
        {msg && <p role="status" className={`text-sm ${msg.ok ? "text-emerald-700" : "text-red-700"}`}>{msg.text}</p>}
      </div>
    </article>
  );
}

export default function ServicesAdmin({ services, categories }: { services: Service[]; categories: string[] }) {
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const add = () => setDrafts((d) => [{ slug: `new-${Date.now()}`, name: "", blurb: "", minutes: 60, price: 0, image: PLACEHOLDER, category: categories[0] ?? "", visible: true, isNew: true }, ...d]);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-plum/65">Change a price or time and press <strong>Save</strong>. It goes live on the website and booking page straight away.</p>
        <button onClick={add} className="rounded-full bg-plum px-6 py-3 text-xs uppercase tracking-[0.2em] text-white hover:bg-hot">+ Add a service</button>
      </div>
      <div className="grid gap-5">
        {drafts.map((d) => <Row key={d.slug} initial={d} categories={categories} />)}
        {services.map((s) => <Row key={s.slug} initial={s} categories={categories} />)}
      </div>
    </>
  );
}
