import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { categories, categoryBySlug, servicesIn, t as tr, type CategorySlug } from "@/lib/content";
import { PageHero } from "@/components/layout/PageHero";
import { ServiceCard } from "@/components/sections/ServiceCard";
import { BookButtons } from "@/components/ui/BookButtons";
import { OfficialLine } from "@/components/ui/OfficialLine";

/** Links between category pages; categories without a page of their own link to their block on /services. */
export function CategoryNav({ locale, current }: { locale: Locale; current?: CategorySlug }) {
  return (
    <ul className="cat-nav" role="list">
      {categories.map((c) => (
        <li key={c.slug}>
          <Link href={c.route} className="chip" aria-current={c.slug === current ? "page" : undefined}>{tr(c.short, locale)}</Link>
        </li>
      ))}
    </ul>
  );
}

export async function CategoryPage({ locale, slug }: { locale: Locale; slug: CategorySlug }) {
  const t = await getTranslations();
  const cat = categoryBySlug(slug)!;
  const list = servicesIn(slug);
  return (
    <>
      <PageHero
        locale={locale}
        crumbs={[{ href: "/services", label: t("nav.services") }, { href: cat.route, label: tr(cat.short, locale) }]}
        eyebrow={t("services.eyebrow")}
        title={tr(cat.name, locale)}
        lead={tr(cat.intro, locale)}
      >
        <BookButtons size="lg" />
      </PageHero>
      <section className="section" aria-label={tr(cat.name, locale)} style={{ paddingTop: 0 }}>
        <div className="wrap stack">
          <CategoryNav locale={locale} current={slug} />
          <ul className="svc-grid" role="list">
            {list.map((s, i) => <li key={s.slug}><ServiceCard service={s} locale={locale} index={i} /></li>)}
          </ul>
          <p className="meta">{t("services.priceOnRequest")}</p>
          <OfficialLine />
        </div>
      </section>
    </>
  );
}
