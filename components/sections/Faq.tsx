import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { faq, t as tr } from "@/lib/content";
import { ChevronIcon } from "@/components/ui/Icons";
import { JsonLd } from "@/components/seo/JsonLd";

/** Native <details> accordion: keyboard and screen-reader friendly with zero JS. Only answered questions render. */
export async function Faq({ locale, withSchema = false }: { locale: Locale; withSchema?: boolean }) {
  const t = await getTranslations("faq");
  return (
    <section className="section faq" aria-labelledby="faq-title">
      <div className="wrap faq-grid">
        <header className="section-head">
          <p className="eyebrow">{t("eyebrow")}</p>
          <h2 id="faq-title" className="h1">{t("title")}</h2>
        </header>
        <div className="faq-list">
          {faq.map((f) => (
            <details key={f.id} className="faq-item" name="faq">
              <summary>
                <span>{tr(f.q, locale)}</span>
                <ChevronIcon className="faq-chev" />
              </summary>
              <div className="faq-a"><p>{tr(f.a, locale)}</p></div>
            </details>
          ))}
        </div>
      </div>
      {withSchema && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faq.filter((f) => f.verified).map((f) => ({ "@type": "Question", name: tr(f.q, locale), acceptedAnswer: { "@type": "Answer", text: tr(f.a, locale) } })),
          }}
        />
      )}
    </section>
  );
}
