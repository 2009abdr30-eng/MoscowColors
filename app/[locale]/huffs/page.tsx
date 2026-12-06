import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { formatPrice, formatVolume, huffs, serviceBySlug, t as tr } from "@/lib/content";
import { pageMeta } from "@/lib/meta";
import { Breadcrumbs } from "@/components/layout/PageHero";
import { Picture } from "@/components/visual/Picture";
import { RoutineToggle } from "@/components/huffs/RoutineToggle";
import { BeforeAfter } from "@/components/huffs/BeforeAfter";
import { BookButtons } from "@/components/ui/BookButtons";
import { ArrowUpRightIcon, ArrowIcon, MailIcon, PhoneIcon, ShieldCheckIcon } from "@/components/ui/Icons";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  return pageMeta({ locale, path: "/huffs", key: "huffs", og: "huffs" });
}

/**
 * HUFFS story page. The pinned story is CSS only: a sticky stage plus a scroll-driven timeline
 * (no GSAP shipped; see DECISIONS.md). Browsers without scroll timelines get a still stage.
 * No Product schema (brief): the product is sold on huffs.net.
 */
export default async function HuffsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();
  const routines = (["salon", "home"] as const).map((k) => {
    const r = huffs.routines[k]!;
    return { key: k, label: tr(r.label, locale), title: tr(r.title, locale), promise: tr(r.promise, locale), steps: r.steps.map((s) => tr(s, locale)), note: tr(r.note, locale) };
  });
  const salon = serviceBySlug("hair-treatments");
  const shopLabel = `${t("cta.shopHuffs")} (${t("a11y.opensNewTab")})`;

  return (
    <>
      <section className="page-hero" aria-labelledby="page-title">
        <div className="page-hero-bg" aria-hidden />
        <div className="wrap huffs-hero">
          <div className="page-hero-inner" data-enter>
            <div style={{ ["--i" as string]: 0 }}><Breadcrumbs locale={locale} crumbs={[{ href: "/huffs", label: "HUFFS" }]} /></div>
            <p className="eyebrow" style={{ ["--i" as string]: 1 }}>{t("huffs.eyebrow")}</p>
            <h1 id="page-title" className="display" style={{ ["--i" as string]: 2 }}>{t("huffs.title")}</h1>
            <p className="huffs-claim" lang="en" dir="ltr" style={{ ["--i" as string]: 3 }}>
              <span aria-hidden>“</span>{huffs.claim.en}<span aria-hidden>”</span>
            </p>
            {locale === "ar" && <p className="meta" lang="ar" style={{ ["--i" as string]: 3 }}>{huffs.claim.ar}</p>}
            <p className="lead" style={{ ["--i" as string]: 4 }}>{t("huffs.lead")}</p>
            {huffs.fromPrice ? (
              <p className="huffs-price" style={{ ["--i" as string]: 5 }}>
                <span className="huffs-price-value tnum">{t("huffs.from", { price: formatPrice(huffs.fromPrice, locale) })}</span>
                <span className="meta">
                  {huffs.variants.map((v) => `${formatVolume(v.size, locale)} · ${formatPrice(v.price, locale)}`).join("  ·  ")} · {t("huffs.priceChecked")}
                </span>
              </p>
            ) : null}
            <div className="huffs-actions" style={{ ["--i" as string]: 6 }}>
              <a href={huffs.productUrl} target="_blank" rel="noopener" className="btn btn-primary btn-lg" aria-label={shopLabel}>
                {t("cta.shopHuffs")} <ArrowUpRightIcon />
              </a>
              <a href={huffs.howToUrl} target="_blank" rel="noopener" className="btn btn-outline btn-lg" aria-label={`${t("cta.howToUse")} (${t("a11y.opensNewTab")})`}>
                {t("cta.howToUse")} <ArrowUpRightIcon />
              </a>
            </div>
          </div>
          <div className="huffs-hero-media">
            <Picture id="huffs-1000" locale={locale} priority sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
        </div>
      </section>

      <section className="section story" aria-labelledby="story-title">
        <div className="wrap">
          <header className="section-head">
            <p className="eyebrow">HUFFS</p>
            <h2 id="story-title" className="h1">{t("huffs.storyTitle")}</h2>
            <p className="lead" lang="en" dir="ltr">{huffs.tagline.en}</p>
          </header>
          <div className="story-grid">
            <div className="story-stage" aria-hidden>
              <div className="story-jar">
                <Picture id="huffs-cutout-1000" locale={locale} sizes="(min-width: 1024px) 260px, 46vw" alt="" fit="contain" />
              </div>
            </div>
            <ol className="story-points" role="list">
              {huffs.keyPoints.map((k, i) => (
                <li key={k.en} className="story-point">
                  <span className="story-n tnum" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                  <p>{tr(k, locale)}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="steps-title">
        <div className="wrap detail-grid">
          <header className="section-head" style={{ marginBottom: 0 }}>
            <p className="eyebrow">{t("huffs.routineLabel")}</p>
            <h2 id="steps-title" className="h1">{t("huffs.stepsTitle")}</h2>
          </header>
          <RoutineToggle routines={routines} label={t("huffs.routineLabel")} showSteps />
        </div>
      </section>

      <section className="section" aria-labelledby="results-title">
        <div className="wrap">
          <header className="section-head">
            <h2 id="results-title" className="h1">{t("huffs.beforeAfterTitle")}</h2>
            <p className="meta">{t("huffs.resultsLead")}</p>
          </header>
          <ul className="ba-grid" role="list">
            {huffs.beforeAfter.map((_, i) => i + 1).map((n) => (
              <li key={n}>
                <BeforeAfter
                  before={<Picture id={`ba-${n}-before`} locale={locale} sizes="(min-width: 1100px) 25vw, (min-width: 560px) 46vw, 92vw" />}
                  after={<Picture id={`ba-${n}-after`} locale={locale} sizes="(min-width: 1100px) 25vw, (min-width: 560px) 46vw, 92vw" />}
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="promises-title">
        <div className="wrap stack">
          <h2 id="promises-title" className="h2">{t("huffs.promisesTitle")}</h2>
          <ul className="promises" role="list">
            {huffs.storePromises.map((p) => (
              <li key={p.en}><ShieldCheckIcon /><span>{tr(p, locale)}</span></li>
            ))}
          </ul>
          <div className="contact-row">
            <a href={huffs.productUrl} target="_blank" rel="noopener" className="btn btn-primary" aria-label={shopLabel}>{t("cta.shopHuffs")} <ArrowUpRightIcon /></a>
          </div>
          <div className="stack" style={{ gap: 12 }}>
            <h3 className="h3">{t("huffs.contactTitle")}</h3>
            <div className="contact-row">
              <a href={huffs.contact.tel} className="btn btn-outline btn-sm"><PhoneIcon /><span className="ltr tnum">{huffs.contact.phoneDisplay}</span></a>
              <a href={`mailto:${huffs.contact.email}`} className="btn btn-outline btn-sm"><MailIcon /><span>{huffs.contact.email}</span></a>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="salon-title">
        <div className="wrap stack">
          <p className="eyebrow">{t("huffs.routineLabel")}</p>
          <h2 id="salon-title" className="h1">{t("huffs.inSalonCta")}</h2>
          <BookButtons size="lg" service="hair-treatments" />
          {salon && <Link href="/services/hair-treatments" className="more-link">{tr(salon.name, locale)} <ArrowIcon width={18} height={18} /></Link>}
        </div>
      </section>
    </>
  );
}
