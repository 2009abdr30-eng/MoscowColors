import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { branches, reviewFilters, reviews, t as tr } from "@/lib/content";
import { pageMeta } from "@/lib/meta";
import { PageHero } from "@/components/layout/PageHero";
import { ReviewsWall } from "@/components/sections/ReviewsWall";
import { BookButtons } from "@/components/ui/BookButtons";
import { ArrowUpRightIcon, StarIcon } from "@/components/ui/Icons";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  return pageMeta({ locale, path: "/reviews", key: "reviews", og: "reviews" });
}

/** Verbatim reviews. No Review / AggregateRating schema (brief). */
export default async function ReviewsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();
  return (
    <>
      <PageHero locale={locale} crumbs={[{ href: "/reviews", label: t("nav.reviews") }]} eyebrow={t("reviews.eyebrow")} title={t("reviews.title")} lead={t("reviews.lead")}>
        <ul className="reviews-links" role="list" style={{ marginTop: 0 }}>
          {branches.map((b) => b.rating && (
            <li key={b.slug}>
              <a href={b.reviewsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                <StarIcon /> <span className="tnum">{b.rating.value}</span> <span className="sr-only">{t("a11y.outOf5")}</span> {t("reviews.onGoogle", { branch: tr(b.name, locale) })} <ArrowUpRightIcon />
                <span className="sr-only"> ({t("a11y.reviewsCount", { count: b.rating.count })}, {t("a11y.opensNewTab")})</span>
              </a>
            </li>
          ))}
        </ul>
      </PageHero>
      <section className="section" aria-label={t("reviews.title")} style={{ paddingTop: 0 }}>
        <div className="wrap stack">
          <ReviewsWall reviews={reviews} filters={reviewFilters.map((f) => ({ id: f.id, label: tr(f.label, locale) }))} />
          <BookButtons size="lg" />
        </div>
      </section>
    </>
  );
}
