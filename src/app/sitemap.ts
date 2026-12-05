import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/services", "/gallery", "/about", "/contact", "/book"].map((p) => ({
    url: `${site.url}${p}`, changeFrequency: "weekly", priority: p === "" ? 1 : 0.8,
  }));
}
