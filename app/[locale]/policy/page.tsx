import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { faq, t as tr } from "@/lib/content";
import { pageMeta } from "@/lib/meta";
import { PageHero } from "@/components/layout/PageHero";
import { BookButtons } from "@/components/ui/BookButtons";
import { OfficialLine } from "@/components/ui/OfficialLine";
import { ShieldCheckIcon } from "@/components/ui/Icons";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  return pageMeta({ locale, path: "/policy", key: "policy", og: "policy" });
}

/**
 * Booking & deposit policy. Only the booking steps are confirmed; deposits, changes and lateness
 * stay "being finalised" until the owner supplies the wording (OWNER_CHECKLIST.md). Nothing is invented here.
 */
export default async function PolicyPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();
  const howTo = faq.find((f) => f.id === "how-to-book");
  const pending = (["deposits", "changes", "lateness"] as const).map((k) => t(`policy.sections.${k}`));
  return (
    <>
      <PageHero locale={locale} crumbs={[{ href: "/policy", label: t("official.policy") }]} eyebrow={t("policy.eyebrow")} title={t("policy.title")} lead={t("policy.lead")} />
      <section className="section" aria-label={t("policy.title")} style={{ paddingTop: 0 }}>
        <div className="wrap stack" style={{ maxWidth: "calc(860px + var(--gutter) * 2)", marginInline: 0 }}>
          {howTo && (
            <div className="prose">
              <h2 className="h2">{t("policy.sections.booking")}</h2>
              <p>{tr(howTo.a, locale)}</p>
            </div>
          )}
          <div className="notice" role="note">
            <ShieldCheckIcon />
            <p>{t("policy.pending")}</p>
          </div>
          <div className="prose">
            <h2 className="h3">{t("policy.covers")}</h2>
          </div>
          <ul className="pending-list" role="list">
            {pending.map((p) => (
              <li key={p}>
                <span className="h3">{p}</span>
                <span className="tag">{t("policy.beingFinalised")}</span>
              </li>
            ))}
          </ul>
          <OfficialLine showPolicy={false} />
          <BookButtons size="lg" />
        </div>
      </section>
    </>
  );
}
