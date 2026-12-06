import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { breadcrumbSchema } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";

export type Crumb = { href: string; label: string };

/** Inner-page header: breadcrumb (+ BreadcrumbList JSON-LD), eyebrow, h1, lead. Enters once on load. */
export async function Breadcrumbs({ locale, crumbs }: { locale: Locale; crumbs: Crumb[] }) {
  const t = await getTranslations();
  const items = [{ href: "/", label: t("breadcrumb.home") }, ...crumbs];
  return (
    <nav aria-label={t("a11y.breadcrumb")}>
      <ol className="crumbs" role="list">
        {items.map((c, i) => (
          <li key={c.href}>
            {i === items.length - 1 ? <span aria-current="page">{c.label}</span> : <Link href={c.href}>{c.label}</Link>}
          </li>
        ))}
      </ol>
      <JsonLd data={breadcrumbSchema(items, locale)} />
    </nav>
  );
}

export async function PageHero({
  locale, crumbs, eyebrow, title, lead, children,
}: { locale: Locale; crumbs: Crumb[]; eyebrow?: string; title: ReactNode; lead?: ReactNode; children?: ReactNode }) {
  return (
    <section className="page-hero" aria-labelledby="page-title">
      <div className="page-hero-bg" aria-hidden />
      <div className="wrap">
        <div className="page-hero-inner" data-enter>
          <div style={{ ["--i" as string]: 0 }}><Breadcrumbs locale={locale} crumbs={crumbs} /></div>
          {eyebrow && <p className="eyebrow" style={{ ["--i" as string]: 1 }}>{eyebrow}</p>}
          <h1 id="page-title" className="display" style={{ ["--i" as string]: 2 }}>{title}</h1>
          {lead && <p className="lead" style={{ ["--i" as string]: 3 }}>{lead}</p>}
          {children && <div style={{ ["--i" as string]: 4 }}>{children}</div>}
        </div>
      </div>
    </section>
  );
}
