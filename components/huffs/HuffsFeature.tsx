import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { formatPrice, huffs, t as tr } from "@/lib/content";
import { Picture } from "@/components/visual/Picture";
import { ArrowUpRightIcon, ArrowIcon } from "@/components/ui/Icons";
import { RoutineToggle } from "./RoutineToggle";
import { BeforeAfter } from "./BeforeAfter";

/** Homepage HUFFS feature: product, claim, Salon ↔ At-home toggle, before/after, shop link. */
export async function HuffsFeature({ locale }: { locale: Locale }) {
  const t = await getTranslations();
  const routines = (["salon", "home"] as const).map((k) => ({
    key: k,
    label: tr(huffs.routines[k]!.label, locale),
    title: tr(huffs.routines[k]!.title, locale),
    promise: tr(huffs.routines[k]!.promise, locale),
  }));
  return (
    <section className="section huffs-feature" aria-labelledby="huffs-title">
      <div className="wrap">
        <div className="huffs-panel" data-theme="dark">
          <div className="huffs-stage" aria-hidden>
            <div className="huffs-halo" />
            <div className="huffs-jar huffs-jar-back">
              <Picture id="huffs-cutout-500" locale={locale} sizes="(min-width: 1024px) 18vw, 34vw" alt="" fit="contain" />
            </div>
            <div className="huffs-jar huffs-jar-front">
              <Picture id="huffs-cutout-1000" locale={locale} sizes="(min-width: 1024px) 22vw, 44vw" alt="" fit="contain" />
            </div>
          </div>

          <div className="huffs-copy">
            <p className="eyebrow">{t("huffs.eyebrow")}</p>
            <h2 id="huffs-title" className="h1" data-reveal="focus">{t("huffs.title")}</h2>
            <p className="huffs-claim" lang="en" dir="ltr">
              <span aria-hidden>“</span>{huffs.claim.en}<span aria-hidden>”</span>
              <span className="sr-only"> (huffs.net)</span>
            </p>
            {locale === "ar" && <p className="meta huffs-claim-ar" lang="ar">{huffs.claim.ar}</p>}
            <p className="lead">{t("huffs.lead")}</p>
            <RoutineToggle routines={routines} label={t("huffs.routineLabel")} />
            <div className="huffs-buy">
              {huffs.fromPrice ? (
                <p className="huffs-price">
                  <span className="huffs-price-value tnum">{t("huffs.from", { price: formatPrice(huffs.fromPrice, locale) })}</span>
                  <span className="meta">{t("huffs.sizes")} · {t("huffs.priceChecked")}</span>
                </p>
              ) : null}
              <div className="huffs-actions">
                <a href={huffs.productUrl} target="_blank" rel="noopener" className="btn btn-primary btn-lg" aria-label={`${t("cta.shopHuffs")} (${t("a11y.opensNewTab")})`}>
                  {t("cta.shopHuffs")} <ArrowUpRightIcon />
                </a>
                <Link href="/huffs" className="btn btn-outline btn-lg">
                  HUFFS <ArrowIcon />
                </Link>
              </div>
            </div>
          </div>

          <div className="huffs-ba">
            <h3 className="h3">{t("huffs.beforeAfterTitle")}</h3>
            <BeforeAfter
              before={<Picture id="ba-3-before" locale={locale} sizes="(min-width: 1024px) 30vw, 90vw" />}
              after={<Picture id="ba-3-after" locale={locale} sizes="(min-width: 1024px) 30vw, 90vw" />}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
