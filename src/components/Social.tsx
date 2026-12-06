import { site } from "@/lib/site";

const p = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

const Instagram = () => (
  <svg {...p}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
);
const Facebook = () => (
  <svg {...p}><path d="M14 8.5h3V4.5h-3a4 4 0 0 0-4 4V11H7v4h3v6h4v-6h3l1-4h-4V9a.5.5 0 0 1 .5-.5z" /></svg>
);
const TikTok = () => (
  <svg {...p}><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" /><path d="M14 3c.3 2.6 2 4.4 5 4.6" /></svg>
);

const links = [
  { name: "Instagram", handle: site.instagramHandle, href: site.instagram, Icon: Instagram },
  { name: "TikTok", handle: site.tiktokHandle, href: site.tiktok, Icon: TikTok },
  { name: "Facebook", handle: site.facebookName, href: site.facebook, Icon: Facebook },
];

const tones = {
  dark: "border-white/25 text-blush hover:bg-white hover:text-berry",
  light: "border-plum/25 text-plum hover:bg-plum hover:text-white",
};

/** One social profile as a pill with the platform icon and the account name. */
export function SocialLink({ name, tone = "light" }: { name: "Instagram" | "TikTok" | "Facebook"; tone?: "light" | "dark" }) {
  const { handle, href, Icon } = links.find((l) => l.name === name)!;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${name}: ${handle}`}
      className={`inline-flex items-center gap-3 rounded-full border px-4 py-2 text-sm transition ${tones[tone]}`}>
      <Icon />
      <span><span className="font-medium">{name}</span> <span className="opacity-70">{handle}</span></span>
    </a>
  );
}

/** All three, stacked. */
export default function Social({ tone = "light" }: { tone?: "light" | "dark" }) {
  return (
    <ul className="flex flex-col gap-2">
      {links.map((l) => <li key={l.name}><SocialLink name={l.name as "Instagram"} tone={tone} /></li>)}
    </ul>
  );
}
