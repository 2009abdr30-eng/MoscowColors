import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { branches, business, hoursSummary, logoFor, t as tr } from "@/lib/content";
import { LogoBadge } from "@/components/brand/Wordmark";
import { BookButtons } from "@/components/ui/BookButtons";
import { OfficialLine } from "@/components/ui/OfficialLine";
import { InstagramIcon, FacebookIcon, TikTokIcon } from "@/components/ui/Icons";
import { GlassControls } from "./GlassControls";

export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations();
  const year = new Date().getFullYear();
  const socials = [
    { href: business.socials.instagram.url, label: "Instagram", Icon: InstagramIcon },
    { href: business.socials.facebook.url, label: "Facebook", Icon: FacebookIcon },
    { href: business.socials.tiktok.url, label: "TikTok", Icon: TikTokIcon },
  ];
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <div className="footer-brand">
            <LogoBadge logo={logoFor(locale)} size={152} />
            <p className="lead">{t("footer.tagline")}</p>
          </div>
          <div className="footer-book">
            <OfficialLine />
            <BookButtons />
          </div>
        </div>

        <hr className="hairline" />

        <nav aria-label={t("a11y.footerNav")} className="footer-cols">
          <div>
            <h2 className="footer-h">{t("footer.visit")}</h2>
            <ul role="list" className="footer-list">
              {branches.map((b) => (
                <li key={b.slug}>
                  <Link href={`/branches/${b.slug}`} className="footer-branch">
                    <strong>{tr(b.name, locale)}</strong>
                    <span className="meta">{tr(b.address, locale)}</span>
                    <span className="meta">{hoursSummary(b, locale)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="footer-h">{t("footer.explore")}</h2>
            <ul role="list" className="footer-list footer-links">
              <li><Link href="/services">{t("nav.services")}</Link></li>
              <li><Link href="/spa">{t("nav.spa")}</Link></li>
              <li><Link href="/huffs">HUFFS</Link></li>
              <li><Link href="/team">{t("nav.team")}</Link></li>
              <li><Link href="/reviews">{t("nav.reviews")}</Link></li>
              <li><Link href="/book">{t("nav.book")}</Link></li>
              <li><Link href="/policy">{t("official.policy")}</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="footer-h">{t("footer.follow")}</h2>
            <ul role="list" className="footer-list footer-social">
              {socials.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} (${t("a11y.opensNewTab")})`}>
                    <Icon />
                    <span>{label}</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="meta footer-huffs">{t("footer.huffsNote")}</p>
          </div>
        </nav>

        <hr className="hairline" />

        <div className="footer-bottom">
          <GlassControls />
          <p className="meta">{t("footer.rights", { year })} · {t("official.noPayments")}</p>
        </div>
      </div>
    </footer>
  );
}
