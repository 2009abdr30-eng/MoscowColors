"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { booking } from "@/lib/booking";
import { track } from "@/lib/analytics";
import { Wordmark, type LogoImage } from "@/components/brand/Wordmark";
import { useScrollState, useSpecular } from "@/components/ui/hooks";
import { CloseIcon, MenuIcon, PhoneIcon, GlobeIcon } from "@/components/ui/Icons";

const links = [
  { href: "/services", key: "services" },
  { href: "/spa", key: "spa" },
  { href: "/huffs", key: "huffs" },
  { href: "/team", key: "team" },
  { href: "/branches", key: "branches" },
  { href: "/book", key: "book" },
] as const;

export function Nav({ locale, logo }: { locale: Locale; logo: LogoImage }) {
  const t = useTranslations();
  const pathname = usePathname();
  const { condensed } = useScrollState();
  const navRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  useSpecular(navRef);

  const other: Locale = locale === "en" ? "ar" : "en";

  // Close menu on route change.
  useEffect(() => setOpen(false), [pathname]);

  // Menu: Escape closes, focus moves in and back, background scroll locked.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.classList.add("no-scroll");
    window.dispatchEvent(new CustomEvent("mc:scroll-lock", { detail: true }));
    const first = menuRef.current?.querySelector<HTMLElement>("a,button");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab" && menuRef.current) {
        const items = [...menuRef.current.querySelectorAll<HTMLElement>("a,button")];
        const firstEl = items[0], lastEl = items.at(-1);
        if (e.shiftKey && document.activeElement === firstEl) { e.preventDefault(); lastEl?.focus(); }
        else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); firstEl?.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      root.classList.remove("no-scroll");
      window.dispatchEvent(new CustomEvent("mc:scroll-lock", { detail: false }));
      document.removeEventListener("keydown", onKey);
      toggleRef.current?.focus();
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header role="banner" className="nav-shell" data-condensed={condensed || undefined}>
      <nav ref={navRef} aria-label={t("a11y.mainNav")} className="nav glass glass-thick" data-specular>
        <Link href="/" className="nav-brand">
          <Wordmark logo={logo} />
          <span className="sr-only">, {t("nav.home")}</span>
        </Link>
        <ul className="nav-links" role="list">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="nav-link" aria-current={isActive(l.href) ? "page" : undefined}>
                {t(`nav.${l.key}`)}
              </Link>
            </li>
          ))}
        </ul>
        <div className="nav-actions">
          <Link href={pathname} locale={other} className="nav-lang" hrefLang={other}>
            <GlobeIcon />
            <span lang={other}>{t("nav.language")}</span>
            <span className="sr-only"> · {t("nav.languageLabel")}</span>
          </Link>
          <a
            href={booking.tel}
            className="btn btn-primary btn-sm nav-book"
            aria-label={t("cta.bookNowAria", { number: booking.display })}
            onClick={() => track("book_click", { method: "call", service: "general", branch: "any", lang: locale, from: "nav" })}
          >
            <PhoneIcon />
            <span>{t("cta.bookNow")}</span>
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="nav-menu-btn"
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? t("a11y.closeMenu") : t("a11y.menu")}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </nav>

      <div id="site-menu" ref={menuRef} className="menu-sheet glass glass-thick" data-open={open || undefined} hidden={!open} role="dialog" aria-modal="true" aria-label={t("a11y.menu")}>
        <ul role="list" className="menu-links">
          <li><Link href="/" className="menu-link" aria-current={pathname === "/" ? "page" : undefined}>{t("nav.home")}</Link></li>
          {links.map((l, i) => (
            <li key={l.href} style={{ ["--i" as string]: i + 1 }}>
              <Link href={l.href} className="menu-link" aria-current={isActive(l.href) ? "page" : undefined}>{t(`nav.${l.key}`)}</Link>
            </li>
          ))}
          <li style={{ ["--i" as string]: 7 }}><Link href="/reviews" className="menu-link">{t("nav.reviews")}</Link></li>
        </ul>
        <div className="menu-foot">
          <a href={booking.tel} className="btn btn-primary btn-lg btn-block" onClick={() => track("book_click", { method: "call", service: "general", branch: "any", lang: locale, from: "menu" })}>
            <PhoneIcon /> {t("cta.bookNow")}
          </a>
          <Link href={pathname} locale={other} className="btn btn-outline btn-lg btn-block" hrefLang={other} lang={other}>
            <GlobeIcon /> {t("nav.language")}
          </Link>
        </div>
      </div>
    </header>
  );
}
