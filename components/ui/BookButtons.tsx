"use client";

import { useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { booking } from "@/lib/booking";
import { track } from "@/lib/analytics";
import { useMagnetic } from "./hooks";
import { PhoneIcon } from "./Icons";

type Props = {
  service?: string;          // service slug for analytics
  branch?: string;
  size?: "md" | "lg";
  magnetic?: boolean;
  stack?: boolean;
  className?: string;
};

/**
 * The booking action in every page: "Book Now" calls the official line. No forms, no backend.
 * WhatsApp is the secondary way, a round bubble in the corner of every page (components/ui/WhatsAppBubble.tsx).
 */
export function BookButtons({ service, branch, size = "md", magnetic = false, stack = false, className = "" }: Props) {
  const t = useTranslations();
  const locale = useLocale();
  const callRef = useRef<HTMLAnchorElement>(null);
  useMagnetic(magnetic ? callRef : { current: null });
  const sz = size === "lg" ? "btn-lg" : "";
  const props = { service: service ?? "general", branch: branch ?? "any", lang: locale };

  return (
    <div className={`book-buttons ${stack ? "is-stacked" : ""} ${className}`}>
      <a
        ref={callRef}
        href={booking.tel}
        className={`btn btn-primary ${sz}`}
        aria-label={t("cta.bookNowAria", { number: booking.display })}
        onClick={() => track("book_click", { ...props, method: "call" })}
        data-analytics="book_click:call"
      >
        <PhoneIcon />
        <span>{t("cta.bookNow")}</span>
      </a>
    </div>
  );
}
