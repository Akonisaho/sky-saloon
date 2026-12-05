// Original SVG illustrations drawn for Sky Saloon.
export function Sparkle({ className = "", color = "currentColor", style }: { className?: string; color?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" className={className} style={style} aria-hidden fill={color}>
      <path d="M20 0 C22 13 27 18 40 20 C27 22 22 27 20 40 C18 27 13 22 0 20 C13 18 18 13 20 0Z" />
    </svg>
  );
}

export function Cloud({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 100" className={className} aria-hidden fill="currentColor">
      <path d="M50 90 C20 90 10 62 32 52 C30 28 62 18 78 36 C88 10 135 12 140 44 C172 38 192 70 168 88 C164 90 160 90 156 90Z" />
    </svg>
  );
}

export function SparkleField({ dark = false }: { dark?: boolean }) {
  const pts = [
    ["6%", "18%", 22, 0], ["14%", "70%", 14, 1.2], ["28%", "10%", 12, 2.1], ["46%", "86%", 18, .6],
    ["62%", "8%", 16, 1.8], ["78%", "62%", 24, .3], ["90%", "14%", 14, 2.4], ["94%", "80%", 18, 1.5],
  ] as const;
  return (
    <div className="pointer-events-none absolute inset-0 -z-0 overflow-hidden" aria-hidden>
      {pts.map(([l, t, s, d], i) => (
        <Sparkle key={i} className="twinkle absolute" color={dark ? "#ff9ec9" : i % 2 ? "#d9a441" : "#ff4f9a"} style={{ left: l, top: t, width: s, height: s, animationDelay: `${d}s` }} />
      ))}
    </div>
  );
}

const shapes: { name: string; d: string; note: string }[] = [
  { name: "Square", d: "M10 100 V14 Q10 8 16 8 H44 Q50 8 50 14 V100 Z", note: "Classic and clean" },
  { name: "Round", d: "M10 100 V38 Q10 8 30 8 Q50 8 50 38 V100 Z", note: "Soft and natural" },
  { name: "Oval", d: "M10 100 V45 Q10 6 30 6 Q50 6 50 45 V100 Z", note: "Elegant and flattering" },
  { name: "Almond", d: "M10 100 V55 Q12 25 30 4 Q48 25 50 55 V100 Z", note: "Long, lean, timeless" },
  { name: "Coffin", d: "M10 100 V60 L19 8 H41 L50 60 V100 Z", note: "Bold with flat tips" },
  { name: "Stiletto", d: "M10 100 V60 Q14 30 30 0 Q46 30 50 60 V100 Z", note: "Maximum drama" },
];

export function NailShapes({ dark = false }: { dark?: boolean }) {
  return (
    <ul className="grid grid-cols-3 gap-x-4 gap-y-10 md:grid-cols-6">
      {shapes.map((s, i) => (
        <li key={s.name} className="text-center">
          <svg viewBox="0 0 60 104" className="floaty mx-auto h-36 w-auto drop-shadow-[0_14px_14px_rgba(255,79,154,.35)]" style={{ animationDelay: `${i * 0.4}s` }} role="img" aria-label={`${s.name} nail shape`}>
            <defs>
              <linearGradient id={`g${i}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ffd3e6" /><stop offset=".55" stopColor="#ff7fb5" /><stop offset="1" stopColor="#ff4f9a" />
              </linearGradient>
            </defs>
            <path d={s.d} fill={`url(#g${i})`} />
            <path d={s.d} fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.2" transform="translate(2 2) scale(.93)" />
            <ellipse cx="22" cy="40" rx="3" ry="14" fill="#fff" opacity=".45" />
          </svg>
          <p className={`mt-3 font-display text-lg ${dark ? "text-white" : "text-plum"}`}>{s.name}</p>
          <p className={`text-xs ${dark ? "text-blush/80" : "text-plum/60"}`}>{s.note}</p>
        </li>
      ))}
    </ul>
  );
}

export function RoundBadge({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <defs><path id="circ" d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0" /></defs>
      <circle cx="100" cy="100" r="98" fill="#ff4f9a" />
      <circle cx="100" cy="100" r="92" fill="none" stroke="#fff" strokeDasharray="2 5" />
      <g className="spin-slow" style={{ transformOrigin: "100px 100px" }}>
        <text fontSize="17" letterSpacing="4.5" fill="#fff" fontFamily="var(--font-jost)">
          <textPath href="#circ">LUXURY NAILS · PRETORIA · BOOK NOW · </textPath>
        </text>
      </g>
      <path d="M100 66 C103 88 112 97 134 100 C112 103 103 112 100 134 C97 112 88 103 66 100 C88 97 97 88 100 66Z" fill="#fff" />
    </svg>
  );
}
