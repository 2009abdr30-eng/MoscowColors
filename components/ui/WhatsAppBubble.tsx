"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { booking, whatsappFor } from "@/lib/booking";
import { track } from "@/lib/analytics";
import { WhatsAppIcon } from "./Icons";

/**
 * WhatsApp as the secondary way to book: one round bubble fixed in the bottom inline-start corner (bottom left in
 * English, bottom right in Arabic) on every page, above the phone tab bar. "Book Now" (a call) is the only booking
 * button inside the pages. On a service page, and on /huffs, the chat opens with that service already named;
 * `names` maps service slug → name in this locale (built in app/[locale]/layout.tsx).
 */
export function WhatsAppBubble({ names }: { names: Record<string, string> }) {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname(); // without the locale prefix
  const slug = pathname.startsWith("/services/")
    ? pathname.split("/")[2]
    : pathname === "/huffs"
      ? "hair-treatments"
      : undefined;
  const name = slug ? names[slug] : undefined;
  const href = whatsappFor(name ? t("services.whatsappText", { service: name }) : undefined);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="wa-bubble"
      onClick={() => track("book_click", { method: "whatsapp", service: name ? slug! : "general", branch: "any", lang: locale, from: "bubble" })}
      data-analytics="book_click:whatsapp"
    >
      <WhatsAppIcon width={28} height={28} />
      <span className="sr-only">{`${t("cta.whatsappAria", { number: booking.display })} (${t("a11y.opensNewTab")})`}</span>
    </a>
  );
}
