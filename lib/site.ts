import type { Locale } from "@/i18n/routing";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://moscowcolors.example").replace(/\/$/, "");

export const routes = [
  "", "/services", "/spa", "/hair", "/skin", "/brows-lips", "/huffs", "/team", "/branches", "/reviews", "/book", "/policy",
] as const;

export const ogFor = (slug: string) => `/og/${slug}.png`;

export function alternates(path: string, locale: Locale) {
  return {
    canonical: `${siteUrl}/${locale}${path}`,
    languages: { en: `${siteUrl}/en${path}`, ar: `${siteUrl}/ar${path}`, "x-default": `${siteUrl}/en${path}` },
  };
}
