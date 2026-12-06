"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { booking } from "@/lib/booking";
import { track } from "@/lib/analytics";
import { useScrollState } from "@/components/ui/hooks";
import { HomeIcon, SparkleIcon, PhoneIcon, JarIcon, PinIcon } from "@/components/ui/Icons";

/** iOS-style floating tab bar (phones). Shrinks while scrolling down, expands on the way up. */
export function TabBar() {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();
  const { down } = useScrollState();

  const tab = (href: string, label: string, Icon: typeof HomeIcon) => {
    const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
    return (
      <li>
        <Link href={href} className="tab" aria-current={active ? "page" : undefined}>
          <Icon />
          <span>{label}</span>
        </Link>
      </li>
    );
  };

  return (
    <nav aria-label={t("a11y.tabBar")} className="tabbar glass glass-thick" data-compact={down || undefined}>
      <ul role="list">
        {tab("/", t("nav.home"), HomeIcon)}
        {tab("/services", t("nav.services"), SparkleIcon)}
        <li>
          <a
            href={booking.tel}
            className="tab tab-book"
            aria-label={t("cta.bookNowAria", { number: booking.display })}
            onClick={() => track("book_click", { method: "call", service: "general", branch: "any", lang: locale, from: "tabbar" })}
          >
            <span className="tab-book-dot"><PhoneIcon /></span>
            <span>{t("cta.bookNow")}</span>
          </a>
        </li>
        {tab("/huffs", t("nav.huffs"), JarIcon)}
        {tab("/branches", t("nav.branches"), PinIcon)}
      </ul>
    </nav>
  );
}
