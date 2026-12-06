import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { branches, business, hoursSummary, t as tr } from "@/lib/content";
import { pageMeta } from "@/lib/meta";
import { PageHero } from "@/components/layout/PageHero";
import { OfficialLine } from "@/components/ui/OfficialLine";
import { Faq } from "@/components/sections/Faq";
import { ArrowUpRightIcon, PhoneIcon, ShieldCheckIcon, WhatsAppIcon } from "@/components/ui/Icons";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  return pageMeta({ locale, path: "/book", key: "book", og: "book" });
}

/**
 * Booking without a backend (owner's instruction): one card calls the official line,
 * the other opens WhatsApp. Both are plain links, so they work with JavaScript off.
 */
export default async function BookPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();
  const { tel, whatsapp, display } = business.booking;
  return (
    <>
      <PageHero locale={locale} crumbs={[{ href: "/book", label: t("nav.book") }]} eyebrow={t("book.eyebrow")} title={t("book.title")} lead={t("book.lead")} />
      <section className="section" aria-label={t("book.title")} style={{ paddingTop: 0 }}>
        <div className="wrap stack">
          <div className="book-grid">
            <a href={tel} className="book-card book-card-primary card card-link" data-track="call">
              <span className="book-card-icon" aria-hidden><PhoneIcon /></span>
              <h2 className="h2">{t("book.callTitle")}</h2>
              <p className="book-card-number ltr tnum">{display}</p>
              <p className="body">{t("book.callBody")}</p>
              <span className="btn btn-lg" aria-hidden><PhoneIcon /> {t("cta.bookNow")}</span>
            </a>
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="book-card card card-link" data-track="whatsapp">
              <span className="book-card-icon" aria-hidden><WhatsAppIcon className="wa-glyph" /></span>
              <h2 className="h2">{t("book.waTitle")}</h2>
              <p className="book-card-number ltr tnum">{display}</p>
              <p className="body">{t("book.waBody")}</p>
              <span className="btn btn-outline btn-lg" aria-hidden><WhatsAppIcon className="wa-glyph" /> {t("cta.whatsapp")} <ArrowUpRightIcon /></span>
              <span className="sr-only"> ({t("a11y.opensNewTab")})</span>
            </a>
          </div>

          <OfficialLine />

          <div className="notice" role="note">
            <ShieldCheckIcon />
            <div>
              <p><strong>{t("book.safety")}</strong></p>
              <p>{t("book.safetyBody")}</p>
            </div>
          </div>

          <ul className="branch-grid" role="list">
            {branches.map((b) => (
              <li key={b.slug} className="card" style={{ padding: "clamp(20px, 3vw, 28px)" }}>
                <h2 className="h3"><Link href={`/branches/${b.slug}`}>{tr(b.name, locale)}</Link></h2>
                <p className="meta">{tr(b.address, locale)}</p>
                <p className="meta">{hoursSummary(b, locale)}</p>
                <a href={b.directionsUrl} target="_blank" rel="noopener noreferrer" className="more-link" aria-label={`${t("cta.directions")}: ${tr(b.name, locale)} (${t("a11y.opensNewTab")})`}>
                  {t("cta.directions")} <ArrowUpRightIcon width={16} height={16} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Faq locale={locale} />
    </>
  );
}
