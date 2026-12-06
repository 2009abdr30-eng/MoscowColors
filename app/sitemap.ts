import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { branches, services } from "@/lib/content";
import { routes, siteUrl } from "@/lib/site";

/** Every public page in both languages, each entry carrying its hreflang alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [...routes, ...services.map((s) => `/services/${s.slug}`), ...branches.map((b) => `/branches/${b.slug}`)];
  const lastModified = new Date("2026-12-05");
  return paths.flatMap((p) =>
    routing.locales.map((locale) => ({
      url: `${siteUrl}/${locale}${p}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: p === "" ? 1 : p.startsWith("/services/") || p.startsWith("/branches/") ? 0.7 : 0.8,
      alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, `${siteUrl}/${l}${p}`])) },
    })),
  );
}
