import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/services", "/gallery", "/about", "/contact", "/book", "/privacy"].map((p) => ({
    url: `${site.url}${p}`, changeFrequency: p === "/privacy" ? "yearly" : "weekly", priority: p === "" ? 1 : p === "/privacy" ? 0.3 : 0.8,
  }));
}
