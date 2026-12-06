import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { excerpt, reviewById, showTeam, team, t as tr, type Person } from "@/lib/content";
import { ArrowIcon } from "@/components/ui/Icons";

export function PersonCard({ person, locale, quoteLabel, crafts = [], craftsLabel }: { person: Person; locale: Locale; quoteLabel: string; crafts?: string[]; craftsLabel?: string }) {
  const r = reviewById(person.quoteReview);
  const initials = person.name.en.split(" ").map((w) => w[0]).join("").slice(0, 2);
  return (
    <article className="person glass" data-requires-owner-approval>
      <div className="person-head">
        <span className="person-mono" aria-hidden data-placeholder="team-portrait">{initials}</span>
        <div>
          <h3 className="person-name">{tr(person.name, locale)}</h3>
          <p className="meta">{tr(person.role, locale)}</p>
        </div>
      </div>
      {crafts.length > 0 && (
        <ul className="person-crafts" role="list" aria-label={craftsLabel}>
          {crafts.map((c) => <li key={c} className="tag">{c}</li>)}
        </ul>
      )}
      {r && (
        <blockquote className="person-quote" lang="en" dir="ltr" aria-label={quoteLabel}>
          <p>“{excerpt(r.text, 150)}”</p>
          <footer className="meta">{r.name}</footer>
        </blockquote>
      )}
    </article>
  );
}

export async function Specialists({ locale }: { locale: Locale }) {
  if (!showTeam) return null;
  const t = await getTranslations();
  const people = team.filter((p) => p.quoteReview);
  return (
    <section className="section specialists" aria-labelledby="team-title">
      <div className="specialists-bg" aria-hidden />
      <div className="wrap">
        <header className="section-head section-head-row">
          <div>
            <p className="eyebrow">{t("team.eyebrow")}</p>
            <h2 id="team-title" className="h1" data-reveal="focus">{t("team.title")}</h2>
            <p className="lead">{t("team.lead")}</p>
          </div>
          <Link href="/team" className="btn btn-outline">{t("cta.seeTeam")} <ArrowIcon /></Link>
        </header>
      </div>
      <ul className="rail specialists-rail" role="list" tabIndex={0} aria-label={t("team.title")}>
        {people.map((p) => (
          <li key={p.id}><PersonCard person={p} locale={locale} quoteLabel={t("reviews.fromGoogle")} /></li>
        ))}
      </ul>
    </section>
  );
}
