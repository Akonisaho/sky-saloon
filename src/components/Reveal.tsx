import type { ReactNode } from "react";

/** Scroll-in effect done in pure CSS (see .reveal in globals.css).
 *  Content is always in the HTML and visible; browsers that support scroll-driven animations just fade it in. */
export default function Reveal({ children, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return <div className={`reveal ${className}`}>{children}</div>;
}
