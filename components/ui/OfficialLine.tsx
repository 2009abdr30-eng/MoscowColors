import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { business, t as tr } from "@/lib/content";
import { ShieldCheckIcon } from "./Icons";

/**
 * "Official booking line" trust block, shown beside every booking decision.
 * The two promises ("only this number", "English & Arabic replies") render only once the owner
 * marks them verified in content/business.json. Until then they stay off the page.
 */
export async function OfficialLine({ compact = false, showPolicy = true }: { compact?: boolean; showPolicy?: boolean }) {
  const t = await getTranslations("official");
  const locale = (await getLocale()) as Locale;
  const promises = [business.contactOnlyFromThisNumber, business.repliesIn].filter((p) => p.verified).map((p) => tr(p, locale));
  return (
    <div className={`official ${compact ? "is-compact" : ""}`}>
      <p className="badge">
        <ShieldCheckIcon />
        <span>{t("badge")}</span>
        <span className="ltr tnum official-number">{business.booking.display}</span>
      </p>
      {!compact && (promises.length > 0 || showPolicy) && (
        <p className="official-note meta">
          {promises.map((p) => `${p.replace(/\.$/, "")}. `).join("")}
          {showPolicy && <Link href="/policy" className="link">{t("policy")}</Link>}
        </p>
      )}
    </div>
  );
}
