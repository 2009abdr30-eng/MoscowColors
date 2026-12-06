import { ViewTransition } from "react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { excerpt, reviewById, serviceBySlug, t as tr } from "@/lib/content";
import { ServiceMedia } from "@/components/visual/ServiceMedia";
import { ArrowIcon } from "@/components/ui/Icons";

const picks = [
  { slug: "moroccan-bath", review: "haidy-g" },
  { slug: "divine-aqua-therapy", review: "iman-a" },
  { slug: "permanent-makeup", review: "francielen-a" },
];

export async function Signature({ locale }: { locale: Locale }) {
  const t = await getTranslations();
  return (
    <section className="section signature" aria-labelledby="sig-title">
      <div className="wrap">
        <header className="section-head">
          <p className="eyebrow">{t("signature.eyebrow")}</p>
          <h2 id="sig-title" className="h1" data-reveal="focus">{t("signature.title")}</h2>
          <p className="lead">{t("signature.lead")}</p>
        </header>
        <ol className="sig-grid" role="list">
          {picks.map(({ slug, review }, i) => {
            const s = serviceBySlug(slug);
            if (!s) return null;
            const r = reviewById(review);
            return (
              <li key={slug} className={`sig-item sig-${i + 1}`}>
                <Link href={`/services/${slug}`} className="sig-card card card-link">
                  <ViewTransition name={`svc-${slug}`} share="morph" default="none">
                    <div className="sig-media zoom" data-reveal="wipe">
                      <div className="sig-parallax">
                        <ServiceMedia service={s} locale={locale} sizes="(min-width: 1024px) 50vw, 100vw" />
                      </div>
                    </div>
                  </ViewTransition>
                  <div className="sig-body">
                    <span className="sig-num tnum" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                    <h3 id={`sig-${slug}`} className="h2">{tr(s.name, locale)}</h3>
                    <p className="body">{tr(s.summary, locale)}</p>
                    {r && (
                      <blockquote className="sig-quote" lang="en" dir="ltr">
                        <p>“{excerpt(r.text, 110)}”</p>
                        <footer className="meta">{r.name}</footer>
                      </blockquote>
                    )}
                    <span className="sig-cta">{t("cta.viewTreatment")} <ArrowIcon width={18} height={18} /></span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
