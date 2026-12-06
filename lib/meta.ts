import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { alternates, ogFor, siteUrl } from "@/lib/site";

type MetaKey = "services" | "huffs" | "team" | "branches" | "reviews" | "book" | "policy" | "styleguide";

/** Per-page metadata: title, description, canonical + hreflang, and the page's own OG card. */
export async function pageMeta({
  locale, path, key, og, title, description, noindex = false,
}: { locale: Locale; path: string; key?: MetaKey; og: string; title?: string; description?: string; noindex?: boolean }): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "meta" });
  const ti = title ?? (key ? t(`${key}Title`) : t("siteName"));
  const de = description ?? (key && key !== "styleguide" ? t(`${key}Description`) : t("homeDescription"));
  return {
    title: ti,
    description: de,
    alternates: alternates(path, locale),
    openGraph: {
      type: "website",
      siteName: t("siteName"),
      locale: locale === "ar" ? "ar_EG" : "en_EG",
      title: ti,
      description: de,
      url: `${siteUrl}/${locale}${path}`,
      images: [{ url: ogFor(og), width: 1200, height: 630 }],
    },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
  };
}
