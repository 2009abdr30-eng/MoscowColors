import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { type Branch, hoursRows, t as tr } from "@/lib/content";
import { BookButtons } from "@/components/ui/BookButtons";
import { ArrowUpRightIcon, ClockIcon, PinIcon, StarIcon } from "@/components/ui/Icons";
import { MapEmbed } from "./MapEmbed";

export async function BranchCard({ branch, locale, headingLevel = 3, showDetailsLink = true, heading }: { branch: Branch; locale: Locale; headingLevel?: 2 | 3; showDetailsLink?: boolean; heading?: string }) {
  const t = await getTranslations();
  const H = headingLevel === 2 ? "h2" : "h3";
  const name = tr(branch.name, locale);
  return (
    <article className="branch card" aria-labelledby={`branch-${branch.slug}`}>
      <MapEmbed lat={branch.geo.lat} lng={branch.geo.lng} branchName={name} />
      <div className="branch-body">
        <div className="branch-title">
          <H id={`branch-${branch.slug}`} className="h2">{heading ?? name}</H>
          {branch.rating && (
            <a href={branch.reviewsUrl} target="_blank" rel="noopener noreferrer" className="branch-rating">
              <StarIcon /> <span className="tnum">{branch.rating.value}</span>
              <span className="sr-only"> {t("a11y.outOf5")}</span>
              <span className="meta tnum">({branch.rating.count})</span>
              <span className="sr-only"> {t("a11y.reviewsCount", { count: branch.rating.count })}, {t("a11y.opensNewTab")}</span>
            </a>
          )}
        </div>
        <dl className="branch-facts">
          <div>
            <dt><PinIcon /><span className="sr-only">{t("branches.address")}</span></dt>
            <dd>{tr(branch.address, locale)}</dd>
          </div>
          <div>
            <dt><ClockIcon /><span className="sr-only">{t("branches.hours")}</span></dt>
            <dd>
              <table className="hours">
                <caption className="sr-only">{t("branches.hours")}</caption>
                <tbody>
                  {hoursRows(branch, locale).map((r) => (
                    <tr key={r.key} data-closed={r.closed || undefined}>
                      <th scope="row">{r.day}</th>
                      <td className="tnum">{r.closed ? t("branches.closed") : <span className="ltr">{r.opens} – {r.closes}</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </dd>
          </div>
        </dl>
        <div className="branch-actions">
          <BookButtons branch={branch.slug} />
          <a href={branch.directionsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline" aria-label={`${t("cta.directions")}: ${name} (${t("a11y.opensNewTab")})`}>
            {t("cta.directions")} <ArrowUpRightIcon />
          </a>
        </div>
        {showDetailsLink && (
          <Link href={`/branches/${branch.slug}`} className="link branch-more">{t("cta.seeBranch")}</Link>
        )}
      </div>
    </article>
  );
}
