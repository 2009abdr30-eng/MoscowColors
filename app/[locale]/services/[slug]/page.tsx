import type { Metadata } from "next";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";
import {
  categoryBySlug, excerpt, isTodo, personById, reviewsFor, serviceBySlug, services, servicesIn, showTeam, t as tr,
} from "@/lib/content";
import { pageMeta } from "@/lib/meta";
import { Breadcrumbs } from "@/components/layout/PageHero";
import { ServiceMedia } from "@/components/visual/ServiceMedia";
import { ServiceCard } from "@/components/sections/ServiceCard";
import { ReviewCard } from "@/components/sections/ReviewCard";
import { PersonCard } from "@/components/sections/Specialists";
import { BookButtons } from "@/components/ui/BookButtons";
import { OfficialLine } from "@/components/ui/OfficialLine";
import { ClockIcon, SparkleIcon } from "@/components/ui/Icons";

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => services.map((s) => ({ locale, slug: s.slug })));
}

const ogByCategory: Record<string, string> = { spa: "spa", hair: "hair", skin: "skin", "brows-lips": "brows-lips" };

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  const s = serviceBySlug(slug);
  if (!s) return {};
  return pageMeta({ locale, path: `/services/${slug}`, og: ogByCategory[s.category] ?? "services", title: tr(s.name, locale), description: tr(s.summary, locale) });
}

export default async function ServicePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  setRequestLocale(locale);
  const s = serviceBySlug(slug);
  if (!s) notFound();
  const t = await getTranslations();
  const cat = categoryBySlug(s.category)!;
  const name = tr(s.name, locale);
  const details = isTodo(s.details.en) ? null : tr(s.details, locale);
  const includes = s.includes.filter((i) => !isTodo(i.en));
  const people = showTeam ? s.specialists.map(personById).filter((p) => p !== undefined) : [];
  const said = reviewsFor(s.reviewTags).slice(0, 6).map((r) => ({ ...r, text: excerpt(r.text, 300) }));
  const related = servicesIn(s.category).filter((x) => x.slug !== s.slug).slice(0, 4);
  const duration = isTodo(String(s.duration)) ? null : String(s.duration);

  return (
    <>
      <section className="page-hero" aria-labelledby="page-title">
        <div className="page-hero-bg" aria-hidden />
        <div className="wrap svc-hero">
          <ViewTransition name={`svc-${s.slug}`} share="morph" default="none">
            <div className="svc-hero-media">
              <ServiceMedia service={s} locale={locale} priority sizes="(min-width: 1024px) 50vw, 100vw" />
            </div>
          </ViewTransition>
          <div className="svc-hero-copy" data-enter>
            <div style={{ ["--i" as string]: 0 }}>
              <Breadcrumbs locale={locale} crumbs={[{ href: "/services", label: t("nav.services") }, { href: cat.route.includes("#") ? "/services" : cat.route, label: tr(cat.short, locale) }, { href: `/services/${s.slug}`, label: name }]} />
            </div>
            <p className="eyebrow" style={{ ["--i" as string]: 1 }}>{tr(cat.name, locale)}</p>
            <h1 id="page-title" className="display" style={{ ["--i" as string]: 2 }}>{name}</h1>
            <p className="lead" style={{ ["--i" as string]: 3 }}>{tr(s.summary, locale)}</p>
            <ul className="svc-facts" role="list" style={{ ["--i" as string]: 4 }}>
              {s.signature && <li className="tag"><SparkleIcon />{t("signature.eyebrow")}</li>}
              {duration && <li className="tag"><ClockIcon />{duration}</li>}
              <li className="tag">{t("services.priceOnRequest")}</li>
            </ul>
            <div style={{ ["--i" as string]: 5 }}>
              <BookButtons size="lg" magnetic service={s.slug} />
            </div>
            <div style={{ ["--i" as string]: 6 }}><OfficialLine compact /></div>
          </div>
        </div>
      </section>

      {(details || includes.length > 0) && (
        <section className="section" aria-labelledby="about-title" style={{ paddingTop: "clamp(40px, 6vw, 80px)" }}>
          <div className="wrap detail-grid">
            <h2 id="about-title" className="h2">{includes.length > 0 ? t("services.includes") : name}</h2>
            <div className="stack">
              {details && <p className="lead">{details}</p>}
              {includes.length > 0 && (
                <ul className="includes" role="list">
                  {includes.map((i) => <li key={i.en}>{tr(i, locale)}</li>)}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      {said.length > 0 && (
        <section className="section section-alt" aria-labelledby="said-title">
          <div className="wrap">
            <header className="section-head">
              <p className="eyebrow">{t("reviews.eyebrow")}</p>
              <h2 id="said-title" className="h1">{t("services.guestsSay")}</h2>
            </header>
            <ul className="quote-grid" role="list">
              {said.map((r) => <li key={r.id}><ReviewCard r={r} localGuide={t("reviews.localGuide")} source={t("reviews.fromGoogle")} /></li>)}
            </ul>
          </div>
        </section>
      )}

      {people.length > 0 && (
        <section className="section" aria-labelledby="who-title">
          <div className="wrap">
            <header className="section-head">
              <p className="eyebrow">{t("team.eyebrow")}</p>
              <h2 id="who-title" className="h1">{t("services.specialists")}</h2>
              <p className="meta">{t("team.approval")}</p>
            </header>
            <ul className="people-grid" role="list">
              {people.map((p) => <li key={p.id}><PersonCard person={p} locale={locale} quoteLabel={t("reviews.fromGoogle")} /></li>)}
            </ul>
          </div>
        </section>
      )}

      <section className="section section-alt" aria-labelledby="book-title">
        <div className="wrap stack">
          <h2 id="book-title" className="h1">{t("services.bookThis")}</h2>
          <BookButtons size="lg" service={s.slug} />
          <OfficialLine />
        </div>
      </section>

      {related.length > 0 && (
        <section className="section" aria-labelledby="related-title">
          <div className="wrap">
            <header className="section-head">
              <h2 id="related-title" className="h2">{t("services.related", { category: tr(cat.short, locale) })}</h2>
            </header>
            <ul className="svc-grid" role="list">
              {related.map((x, i) => <li key={x.slug}><ServiceCard service={x} locale={locale} index={i} /></li>)}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
