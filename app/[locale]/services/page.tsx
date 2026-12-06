import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { categories, servicesIn, t as tr } from "@/lib/content";
import { pageMeta } from "@/lib/meta";
import { PageHero } from "@/components/layout/PageHero";
import { CategoryNav } from "@/components/pages/CategoryPage";
import { ServiceCard } from "@/components/sections/ServiceCard";
import { BookButtons } from "@/components/ui/BookButtons";
import { OfficialLine } from "@/components/ui/OfficialLine";
import { ArrowIcon } from "@/components/ui/Icons";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  return pageMeta({ locale, path: "/services", key: "services", og: "services" });
}

export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();
  return (
    <>
      <PageHero locale={locale} crumbs={[{ href: "/services", label: t("nav.services") }]} eyebrow={t("services.eyebrow")} title={t("services.title")} lead={t("services.lead")}>
        <BookButtons size="lg" />
      </PageHero>
      <section className="section" aria-label={t("services.title")} style={{ paddingTop: 0 }}>
        <div className="wrap">
          <CategoryNav locale={locale} />
          {categories.map((c) => (
            <div key={c.slug} id={c.slug} className="cat-block" style={{ marginTop: "clamp(40px, 5vw, 72px)" }}>
              <header className="cat-head">
                <h2 className="h2">{tr(c.name, locale)}</h2>
                <p className="body">{tr(c.intro, locale)}</p>
                {!c.route.includes("#") && (
                  <Link href={c.route} className="more-link">{t("services.allIn", { category: tr(c.short, locale) })} <ArrowIcon width={18} height={18} /></Link>
                )}
              </header>
              <ul className="svc-grid" role="list">
                {servicesIn(c.slug).map((s, i) => <li key={s.slug}><ServiceCard service={s} locale={locale} index={i} /></li>)}
              </ul>
            </div>
          ))}
          <div className="stack" style={{ marginTop: "clamp(48px, 6vw, 88px)" }}>
            <p className="meta">{t("services.priceOnRequest")}</p>
            <OfficialLine />
          </div>
        </div>
      </section>
    </>
  );
}
