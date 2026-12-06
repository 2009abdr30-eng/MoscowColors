import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { branches, business, excerpt, reviewById, t as tr } from "@/lib/content";
import { Caustics } from "@/components/visual/Caustics";
import { BookButtons } from "@/components/ui/BookButtons";
import { ArrowIcon, ShieldCheckIcon, StarIcon } from "@/components/ui/Icons";

export async function Hero({ locale }: { locale: Locale }) {
  const t = await getTranslations();
  const zayed = branches.find((b) => b.slug === "sheikh-zayed");
  const zamalek = branches.find((b) => b.slug === "zamalek");
  const quote = reviewById("haidy-g");

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-bg" aria-hidden>
        <Caustics />
      </div>
      <div className="wrap hero-grid">
        <div className="hero-copy" data-enter>
          <p className="eyebrow" style={{ ["--i" as string]: 0 }}>{t("hero.eyebrow")}</p>
          <h1 id="hero-title" className="display" style={{ ["--i" as string]: 1 }}>
            {t.rich("hero.title", { em: (c) => <em>{c}</em> })}
          </h1>
          <p className="lead" style={{ ["--i" as string]: 2 }}>{t("hero.lead")}</p>
          <div style={{ ["--i" as string]: 3 }}>
            <BookButtons size="lg" magnetic />
          </div>
          <Link href="/services" className="hero-explore" style={{ ["--i" as string]: 4 }}>
            {t("cta.explore")} <ArrowIcon width={18} height={18} />
          </Link>
        </div>

        <aside className="hero-cards" aria-label={t("reviews.fromGoogle")} data-enter>
          {quote && (
            <figure className="hero-quote glass glass-thick" data-specular style={{ ["--i" as string]: 3 }}>
              <blockquote lang="en" dir="ltr"><p>“{excerpt(quote.text, 170)}”</p></blockquote>
              <figcaption className="meta"><bdi>{quote.name}</bdi> · {t("reviews.fromGoogle")}</figcaption>
            </figure>
          )}
          <div className="hero-line glass" style={{ ["--i" as string]: 5 }}>
            <ShieldCheckIcon />
            <div>
              <p className="hero-line-label">{t("official.badge")}</p>
              <p className="ltr tnum hero-line-number">{business.booking.display}</p>
            </div>
          </div>
        </aside>
      </div>

      <div className="wrap">
        <ul className="hero-facts" role="list">
          {[zayed, zamalek].map((b) =>
            b?.rating ? (
              <li key={b.slug}>
                <a href={b.reviewsUrl} target="_blank" rel="noopener noreferrer" className="hero-fact">
                  <span className="hero-fact-value tnum">{b.rating.value.toLocaleString(locale === "ar" ? "ar-EG" : "en")}<StarIcon /><span className="sr-only"> {t("a11y.outOf5")}</span></span>
                  <span className="meta">{tr(b.name, locale)} · {t("hero.onGoogle")}</span>
                  <span className="sr-only"> ({t("a11y.reviewsCount", { count: b.rating.count })}, {t("a11y.opensNewTab")})</span>
                </a>
              </li>
            ) : null,
          )}
          <li className="hero-fact">
            <span className="hero-fact-value">{t("hero.branches")}</span>
            <span className="meta">{branches.map((b) => tr(b.name, locale)).join(locale === "ar" ? " و" : " & ")}</span>
          </li>
          <li className="hero-fact">
            <span className="hero-fact-value hero-fact-small">{t("hero.hours")}</span>
            <span className="meta">{t("hero.closedSundays")}</span>
          </li>
        </ul>
      </div>
    </section>
  );
}
