import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { branches } from "@/lib/content";
import { pageMeta } from "@/lib/meta";
import { branchSchema } from "@/lib/schema";
import { PageHero } from "@/components/layout/PageHero";
import { BranchCard } from "@/components/sections/BranchCard";
import { OfficialLine } from "@/components/ui/OfficialLine";
import { JsonLd } from "@/components/seo/JsonLd";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  return pageMeta({ locale, path: "/branches", key: "branches", og: "branches" });
}

export default async function BranchesPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();
  return (
    <>
      <PageHero locale={locale} crumbs={[{ href: "/branches", label: t("nav.branches") }]} eyebrow={t("branches.eyebrow")} title={t("branches.title")} lead={t("branches.lead")}>
        <OfficialLine />
      </PageHero>
      <section className="section" aria-label={t("branches.title")} style={{ paddingTop: 0 }}>
        <div className="wrap branch-grid">
          {branches.map((b) => <BranchCard key={b.slug} branch={b} locale={locale} headingLevel={2} />)}
        </div>
      </section>
      {branches.map((b) => <JsonLd key={b.slug} data={branchSchema(b, locale)} />)}
    </>
  );
}
