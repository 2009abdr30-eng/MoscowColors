import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { business, images } from "@/lib/content";
import { Picture } from "@/components/visual/Picture";
import { InstagramIcon, ArrowUpRightIcon } from "@/components/ui/Icons";

const posts = ["ig-10", "ig-09", "ig-01", "ig-11", "ig-04", "ig-08"];

/** Static, curated grid of the business's own posts. Each tile links to its post. No live feed (needs a business token). */
export async function InstagramGrid({ locale }: { locale: Locale }) {
  const t = await getTranslations();
  const ig = business.socials.instagram;
  return (
    <section className="section insta" aria-labelledby="ig-title">
      <div className="wrap">
        <header className="section-head section-head-row">
          <div>
            <p className="eyebrow">{t("instagram.eyebrow")}</p>
            <h2 id="ig-title" className="h1" data-reveal="focus">{t("instagram.title")}</h2>
            <p className="lead">{t("instagram.lead", { followers: ig.followers, handle: ig.handle })}</p>
          </div>
          <a href={ig.url} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
            <InstagramIcon /> {t("cta.followInstagram", { handle: ig.handle })}
          </a>
        </header>
        <ul className="insta-grid" role="list">
          {posts.map((id, i) => {
            const img = images[id];
            if (!img?.post) return null;
            return (
              <li key={id} className={`insta-tile insta-${i + 1}`}>
                <a href={img.post} target="_blank" rel="noopener noreferrer" className="insta-link zoom" aria-label={`${t("instagram.postAlt", { alt: img.alt[locale] })} (${t("a11y.opensNewTab")})`}>
                  <Picture id={id} locale={locale} sizes="(min-width: 1024px) 22vw, 45vw" alt="" className="media-fill" />
                  <span className="insta-icon glass glass-thin" aria-hidden><ArrowUpRightIcon width={16} height={16} /></span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
