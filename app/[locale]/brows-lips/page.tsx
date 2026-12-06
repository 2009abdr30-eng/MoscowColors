import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { categoryBySlug, t as tr } from "@/lib/content";
import { pageMeta } from "@/lib/meta";
import { CategoryPage } from "@/components/pages/CategoryPage";

const slug = "brows-lips" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const c = categoryBySlug(slug)!;
  return pageMeta({ locale, path: "/brows-lips", og: "brows-lips", title: tr(c.name, locale), description: tr(c.intro, locale) });
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  return <CategoryPage locale={locale} slug={slug} />;
}
