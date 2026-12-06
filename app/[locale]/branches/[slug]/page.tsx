import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";
import { branchBySlug, branches, excerpt, reviews, showTeam, team, t as tr } from "@/lib/content";
import { pageMeta } from "@/lib/meta";
import { branchSchema } from "@/lib/schema";
import { PageHero } from "@/components/layout/PageHero";
import { BranchCard } from "@/components/sections/BranchCard";
import { ReviewCard } from "@/components/sections/ReviewCard";
import { PersonCard } from "@/components/sections/Specialists";
import { JsonLd } from "@/components/seo/JsonLd";

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => branches.map((b) => ({ locale, slug: b.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  const b = branchBySlug(slug);
  if (!b) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMeta({ locale, path: `/branches/${slug}`, og: "branches", title: `${tr(b.name, locale)} · ${t("branchesTitle")}`, description: `${t("siteName")}: ${tr(b.address, locale)}` });
}

export default async function BranchPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const b = branchBySlug(slug);
  if (!b) notFound();
  const t = await getTranslations();
  const name = tr(b.name, locale);
  const local = reviews.filter((r) => r.branch === b.slug).map((r) => ({ ...r, text: excerpt(r.text, 300) }));
  const people = showTeam ? team.filter((p) => p.branch === b.slug) : [];

  return (
    <>
      <PageHero
        locale={locale}
        crumbs={[{ href: "/branches", label: t("nav.branches") }, { href: `/branches/${b.slug}`, label: name }]}
        eyebrow={t("branches.eyebrow")}
        title={name}
        lead={tr(b.address, locale)}
      />
      <section className="section" aria-label={name} style={{ paddingTop: 0 }}>
        <div className="wrap">
          <BranchCard branch={b} locale={locale} headingLevel={2} showDetailsLink={false} heading={t("footer.visit")} />
        </div>
      </section>

      {local.length > 0 && (
        <section className="section section-alt" aria-labelledby="branch-reviews">
          <div className="wrap">
            <header className="section-head">
              <p className="eyebrow">{t("reviews.eyebrow")}</p>
              <h2 id="branch-reviews" className="h1">{t("reviews.title")}</h2>
            </header>
            <ul className="quote-grid" role="list">
              {local.map((r) => <li key={r.id}><ReviewCard r={r} localGuide={t("reviews.localGuide")} source={t("reviews.fromGoogle")} /></li>)}
            </ul>
          </div>
        </section>
      )}

      {people.length > 0 && (
        <section className="section" aria-labelledby="branch-team">
          <div className="wrap">
            <header className="section-head">
              <p className="eyebrow">{t("team.eyebrow")}</p>
              <h2 id="branch-team" className="h1">{t("team.title")}</h2>
              <p className="meta">{t("team.approval")}</p>
            </header>
            <ul className="people-grid" role="list">
              {people.map((p) => <li key={p.id}><PersonCard person={p} locale={locale} quoteLabel={t("reviews.fromGoogle")} /></li>)}
            </ul>
          </div>
        </section>
      )}

      <JsonLd data={branchSchema(b, locale)} />
    </>
  );
}
