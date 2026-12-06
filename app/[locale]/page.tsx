import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { branches, categories, excerpt, reviewFilters, reviews, servicesIn, t as tr } from "@/lib/content";
import { branchSchema } from "@/lib/schema";
import { Hero } from "@/components/sections/Hero";
import { Signature } from "@/components/sections/Signature";
import { ServicesExplorer } from "@/components/sections/ServicesExplorer";
import { ServiceCard } from "@/components/sections/ServiceCard";
import { HuffsFeature } from "@/components/huffs/HuffsFeature";
import { Specialists } from "@/components/sections/Specialists";
import { ReviewsMarquee } from "@/components/sections/ReviewsMarquee";
import { BranchCard } from "@/components/sections/BranchCard";
import { InstagramGrid } from "@/components/sections/InstagramGrid";
import { Faq } from "@/components/sections/Faq";
import { JsonLd } from "@/components/seo/JsonLd";
import { ArrowIcon, ArrowUpRightIcon } from "@/components/ui/Icons";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: l } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();

  const cats = categories.map((c) => ({ slug: c.slug, label: tr(c.short, locale) }));
  const panels = Object.fromEntries(
    categories.map((c) => [
      c.slug,
      <ul key={c.slug} className="svc-grid" role="list">
        {servicesIn(c.slug).map((s, i) => (
          <li key={s.slug}><ServiceCard service={s} locale={locale} index={i} /></li>
        ))}
      </ul>,
    ]),
  );
  // Trimmed at sentence boundaries on the server, so the client bundle carries no content layer.
  const marquee = reviews.map((r) => ({ ...r, text: excerpt(r.text, 260) }));
  const filters = reviewFilters.map((f) => ({ id: f.id, label: tr(f.label, locale) }));

  return (
    <>
      <Hero locale={locale} />
      <Signature locale={locale} />

      <section className="section section-alt" aria-labelledby="explore-title">
        <div className="wrap">
          <header className="section-head section-head-row">
            <div>
              <p className="eyebrow">{t("explorer.eyebrow")}</p>
              <h2 id="explore-title" className="h1" data-reveal="focus">{t("explorer.title")}</h2>
            </div>
            <Link href="/services" className="btn btn-outline">{t("cta.allServices")} <ArrowIcon /></Link>
          </header>
          <ServicesExplorer cats={cats} panels={panels} />
        </div>
      </section>

      <HuffsFeature locale={locale} />
      <Specialists locale={locale} />

      <section className="section" aria-labelledby="reviews-title">
        <div className="wrap">
          <header className="section-head section-head-row">
            <div>
              <p className="eyebrow">{t("reviews.eyebrow")}</p>
              <h2 id="reviews-title" className="h1" data-reveal="focus">{t("reviews.title")}</h2>
              <p className="lead">{t("reviews.lead")}</p>
            </div>
            <Link href="/reviews" className="btn btn-outline">{t("cta.allReviews")} <ArrowIcon /></Link>
          </header>
          <ReviewsMarquee reviews={marquee} filters={filters} />
          <div className="reviews-links">
            {branches.map((b) => (
              <a key={b.slug} href={b.reviewsUrl} target="_blank" rel="noopener noreferrer" className="more-link" aria-label={`${t("reviews.onGoogle", { branch: tr(b.name, locale) })} (${t("a11y.opensNewTab")})`}>
                {t("reviews.onGoogle", { branch: tr(b.name, locale) })} <ArrowUpRightIcon width={16} height={16} />
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="branches-title">
        <div className="wrap">
          <header className="section-head">
            <p className="eyebrow">{t("branches.eyebrow")}</p>
            <h2 id="branches-title" className="h1" data-reveal="focus">{t("branches.title")}</h2>
            <p className="lead">{t("branches.lead")}</p>
          </header>
          <div className="branch-grid">
            {branches.map((b) => <BranchCard key={b.slug} branch={b} locale={locale} />)}
          </div>
        </div>
      </section>

      <InstagramGrid locale={locale} />
      <Faq locale={locale} withSchema />

      {branches.map((b) => <JsonLd key={b.slug} data={branchSchema(b, locale)} />)}
    </>
  );
}
