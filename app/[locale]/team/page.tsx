import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { reviewFilters, showTeam, team, t as tr } from "@/lib/content";
import { pageMeta } from "@/lib/meta";
import { PageHero } from "@/components/layout/PageHero";
import { PersonCard } from "@/components/sections/Specialists";
import { BookButtons } from "@/components/ui/BookButtons";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  return pageMeta({ locale, path: "/team", key: "team", og: "team" });
}

/** Every specialist a guest named in a review. All entries wait for owner approval (team.json). */
export default async function TeamPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  if (!showTeam) notFound();
  const t = await getTranslations();
  const craftLabel = (c: string) => reviewFilters.find((f) => f.id === c);
  return (
    <>
      <PageHero locale={locale} crumbs={[{ href: "/team", label: t("nav.team") }]} eyebrow={t("team.eyebrow")} title={t("team.title")} lead={t("team.lead")}>
        <p className="meta">{t("team.approval")}</p>
      </PageHero>
      <section className="section" aria-label={t("team.title")} style={{ paddingTop: 0 }}>
        <div className="wrap stack">
          <ul className="people-grid" role="list">
            {team.map((p) => {
              const crafts = p.crafts.map(craftLabel).filter((f) => f !== undefined).map((f) => tr(f.label, locale));
              return (
                <li key={p.id}>
                  <PersonCard person={p} locale={locale} quoteLabel={t("reviews.fromGoogle")} crafts={crafts} craftsLabel={t("team.crafts")} />
                </li>
              );
            })}
          </ul>
          <BookButtons size="lg" />
        </div>
      </section>
    </>
  );
}
