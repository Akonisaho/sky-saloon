"use client";
import { useState } from "react";

export const inputCls = "w-full rounded-2xl border-2 border-blush bg-white px-5 py-3.5 outline-none focus:border-hot";

/** Password box with an eye button to show or hide what you typed. */
export default function PasswordField({ name, label, autoComplete, autoFocus, minLength }: {
  name: string; label: string; autoComplete: string; autoFocus?: boolean; minLength?: number;
}) {
  const [show, setShow] = useState(false);
  return (
    <label className="block">
      <span className="mb-1 block text-xs uppercase tracking-[0.2em] text-berry">{label}</span>
      <span className="relative block">
        <input name={name} type={show ? "text" : "password"} required autoComplete={autoComplete} autoFocus={autoFocus} minLength={minLength}
          className={`${inputCls} pr-14`} />
        <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show}
          className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-plum/60 hover:bg-blush hover:text-plum">
          {show ? (
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 3l18 18" /><path d="M10.6 6.1A9.7 9.7 0 0 1 12 6c5.5 0 9 6 9 6a15.6 15.6 0 0 1-3.2 3.9M6.6 7.6C4.3 9.2 3 12 3 12s3.5 6 9 6c1.5 0 2.8-.4 4-1" /><path d="M9.9 10a3 3 0 0 0 4.1 4.1" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z" /><circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </span>
    </label>
  );
}
