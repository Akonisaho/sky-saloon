"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { saveGallery, savePageImage } from "@/app/admin/actions";
import type { Photo } from "@/lib/content";
import type { PageImageKey } from "@/lib/content-store";
import { uploadImage } from "./upload";

type Slot = { key: PageImageKey; page: string; label: string; hint: string };

function PageSlot({ slot, url }: { slot: Slot; url: string }) {
  const router = useRouter();
  const [cur, setCur] = useState(url);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  async function pick(f?: File) {
    if (!f) return;
    setBusy(true); setMsg(null);
    try {
      const u = await uploadImage(f);
      const r = await savePageImage(slot.key, u);
      if (r.ok) { setCur(u); setMsg({ ok: true, text: "Updated ✓ live on the website" }); router.refresh(); } else setMsg({ ok: false, text: r.error });
    } catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
    setBusy(false);
  }

  return (
    <div className="rounded-[1.5rem] border-4 border-white bg-white p-4 shadow-[0_20px_40px_-26px_rgba(255,79,154,.7)]">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border-2 border-blush">
        <Image src={cur} alt={slot.label} fill sizes="(min-width:1024px) 20vw, 45vw" className="object-cover" />
      </div>
      <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-hot">{slot.page} page</p>
      <p className="font-display text-lg leading-tight">{slot.label}</p>
      <p className="mt-1 text-xs text-plum/60">{slot.hint}</p>
      <button disabled={busy} onClick={() => file.current?.click()} className="mt-3 w-full rounded-full bg-plum py-2.5 text-xs uppercase tracking-[0.2em] text-white hover:bg-hot disabled:opacity-50">{busy ? "Uploading…" : "Replace picture"}</button>
      <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
      {msg && <p role="status" className={`mt-2 text-xs ${msg.ok ? "text-emerald-700" : "text-red-700"}`}>{msg.text}</p>}
    </div>
  );
}

function GalleryManager({ initial }: { initial: Photo[] }) {
  const router = useRouter();
  const [list, setList] = useState<Photo[]>(initial);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, start] = useTransition();
  const [uploading, setUploading] = useState(0);
  const file = useRef<HTMLInputElement>(null);

  const change = (next: Photo[]) => { setList(next); setDirty(true); setMsg(null); };
  const edit = (i: number, p: Partial<Photo>) => change(list.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const move = (i: number, d: -1 | 1) => { const j = i + d; if (j < 0 || j >= list.length) return; const n = [...list]; [n[i], n[j]] = [n[j], n[i]]; change(n); };

  async function add(files: FileList | null) {
    if (!files?.length) return;
    const added: Photo[] = [];
    for (const f of Array.from(files)) {
      setUploading((n) => n + 1);
      try { added.push({ src: await uploadImage(f), alt: "Nail art by Sky Saloon, Pretoria", tag: "New" }); }
      catch (e) { setMsg({ ok: false, text: `${f.name}: ${(e as Error).message}` }); }
      setUploading((n) => n - 1);
    }
    if (added.length) change([...added, ...list]);
  }

  const save = () => start(async () => {
    const r = await saveGallery(list);
    if (r.ok) { setDirty(false); setMsg({ ok: true, text: "Gallery saved ✓ live on the website" }); router.refresh(); } else setMsg({ ok: false, text: r.error });
  });

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => file.current?.click()} disabled={uploading > 0} className="rounded-full bg-plum px-6 py-3 text-xs uppercase tracking-[0.2em] text-white hover:bg-hot disabled:opacity-50">{uploading > 0 ? `Uploading ${uploading}…` : "+ Add photos"}</button>
        <input ref={file} type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        <button onClick={save} disabled={!dirty || saving} className="rounded-full bg-gradient-to-r from-hot to-bubble px-7 py-3 text-xs font-medium uppercase tracking-[0.2em] text-white shadow disabled:opacity-40">{saving ? "Saving…" : "Save gallery"}</button>
        {dirty && <span className="text-sm text-amber-700">Unsaved changes</span>}
        {msg && <span role="status" className={`text-sm ${msg.ok ? "text-emerald-700" : "text-red-700"}`}>{msg.text}</span>}
      </div>
      <p className="mt-2 text-sm text-plum/60">Photos show on the Gallery page in this order (the first six also appear on the home page). New photos are added at the front.</p>
      <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {list.map((p, i) => (
          <li key={p.src} className="rounded-2xl border-4 border-white bg-white p-2.5 shadow-[0_16px_30px_-22px_rgba(255,79,154,.7)]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl">
              <Image src={p.src} alt={p.alt} fill sizes="(min-width:1024px) 22vw, 45vw" style={{ objectPosition: p.pos ?? "50% 50%" }} className="object-cover" />
              <button onClick={() => change(list.filter((_, j) => j !== i))} aria-label="Remove photo" className="absolute right-1.5 top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-red-500 text-lg text-white shadow">×</button>
            </div>
            <input aria-label="Label" value={p.tag} maxLength={24} onChange={(e) => edit(i, { tag: e.target.value })} className="mt-2 w-full rounded-lg border-2 border-blush px-2.5 py-1.5 text-sm outline-none focus:border-hot" placeholder="Label e.g. Stiletto" />
            <div className="mt-2 flex items-center justify-between">
              <button onClick={() => move(i, -1)} disabled={i === 0} className="rounded-full bg-blush px-3 py-1 text-sm disabled:opacity-30" aria-label="Move earlier">◀</button>
              <span className="text-xs text-plum/50">{i + 1}</span>
              <button onClick={() => move(i, 1)} disabled={i === list.length - 1} className="rounded-full bg-blush px-3 py-1 text-sm disabled:opacity-30" aria-label="Move later">▶</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ImagesAdmin({ slots, pageImages, gallery }: { slots: Slot[]; pageImages: Record<PageImageKey, string>; gallery: Photo[] }) {
  return (
    <>
      <h2 className="font-display text-2xl">Page pictures</h2>
      <p className="mb-5 text-sm text-plum/60">Replace the main pictures on the Home and About pages. Changes go live straight away. Service pictures are changed on the Services &amp; prices tab.</p>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {slots.map((s) => <PageSlot key={s.key} slot={s} url={pageImages[s.key]} />)}
      </div>
      <h2 className="mt-14 mb-1 font-display text-2xl">Gallery</h2>
      <GalleryManager initial={gallery} />
    </>
  );
}
