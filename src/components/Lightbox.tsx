"use client";
import { useRef, useState, type ReactNode } from "react";

/** Wraps a thumbnail. Click/tap opens the picture full size in a modal (Esc, click outside or × closes). */
export default function Lightbox({ src, alt, children, className = "" }: { src: string; alt: string; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => { setOpen(true); ref.current?.showModal(); }} className={`cursor-zoom-in ${className}`} aria-label={`View full size: ${alt}`}>
        {children}
        <span aria-hidden className="pointer-events-none absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/85 text-berry opacity-0 shadow transition group-hover:opacity-100 focus-visible:opacity-100 max-sm:opacity-100">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" /></svg>
        </span>
      </button>
      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}
        className="m-auto max-h-[96vh] max-w-[96vw] overflow-visible bg-transparent p-0 backdrop:bg-plum/90 backdrop:backdrop-blur-sm"
      >
        {open && (
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={alt} className="max-h-[90vh] max-w-[92vw] rounded-3xl border-4 border-white object-contain shadow-2xl" />
            <button type="button" onClick={() => ref.current?.close()} aria-label="Close" className="absolute -right-3 -top-3 flex h-11 w-11 items-center justify-center rounded-full bg-hot text-2xl text-white shadow-lg transition hover:scale-110">×</button>
          </div>
        )}
      </dialog>
    </>
  );
}
