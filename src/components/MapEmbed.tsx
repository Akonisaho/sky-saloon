import { fullAddress, mapEmbedSrc, mapLink } from "@/lib/site";

export default function MapEmbed({ className = "h-[420px]" }: { className?: string }) {
  return (
    <div className="overflow-hidden rounded-[2rem] border-4 border-white shadow-[0_30px_60px_-30px_rgba(255,79,154,.7)]">
      <iframe title={`Map to Sky Saloon, ${fullAddress}`} src={mapEmbedSrc} className={`w-full ${className}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      <a href={mapLink} target="_blank" rel="noopener" className="block bg-plum py-3 text-center text-xs uppercase tracking-[0.3em] text-white transition hover:bg-hot">Get directions →</a>
    </div>
  );
}
