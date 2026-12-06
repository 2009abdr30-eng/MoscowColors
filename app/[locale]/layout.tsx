import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Fraunces, Geist, Alexandria } from "next/font/google";
import { routing, type Locale } from "@/i18n/routing";
import { siteUrl, alternates, ogFor } from "@/lib/site";
import { business, branches, services, logoFor, t as tr } from "@/lib/content";
import { Nav } from "@/components/layout/Nav";
import { TabBar } from "@/components/layout/TabBar";
import { Footer } from "@/components/layout/Footer";
import { ScrollEdge } from "@/components/layout/ScrollEdge";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { Intro } from "@/components/layout/Intro";
import { ClickTracker } from "@/components/layout/ClickTracker";
import { WhatsAppBubble } from "@/components/ui/WhatsAppBubble";
import { JsonLd } from "@/components/seo/JsonLd";

const fraunces = Fraunces({ subsets: ["latin"], axes: ["opsz", "SOFT", "WONK"], style: ["normal", "italic"], variable: "--font-fraunces", display: "swap" });
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap", preload: false });
const alexandria = Alexandria({ subsets: ["arabic"], variable: "--font-alexandria", display: "swap", preload: false });

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F3EE" },
    { media: "(prefers-color-scheme: dark)", color: "#1F0E11" }, // design/tokens.json "night"
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(siteUrl),
    title: { default: t("homeTitle"), template: `%s · ${business.shortName}` },
    description: t("homeDescription"),
    applicationName: t("siteName"),
    alternates: alternates("", locale),
    openGraph: { type: "website", siteName: t("siteName"), locale: locale === "ar" ? "ar_EG" : "en_EG", images: [{ url: ogFor("home"), width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image" },
    formatDetection: { telephone: false },
  };
}

// Runs before paint: restores theme + glass preference and flags the first visit for the intro.
// A fixed string with no user input.
const bootScript = `(function(){try{var d=document.documentElement,s=localStorage;var th=s.getItem('mc-theme');if(th==='light'||th==='dark')d.dataset.theme=th;var g=parseFloat(s.getItem('mc-glass'));if(!isNaN(g)&&g>=0&&g<=1)d.style.setProperty('--glass-tint',String(g));if(!sessionStorage.getItem('mc-intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.dataset.intro='1';sessionStorage.setItem('mc-intro','1')}}catch(e){}})();`;

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "a11y" });
  const plausible = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;

  const org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#org`,
    name: business.name,
    alternateName: business.nameAr,
    url: siteUrl,
    logo: `${siteUrl}/logo.png`, // built by scripts/make-icons.mjs from the owner's logo
    founder: { "@type": "Person", name: business.founder.name },
    telephone: business.booking.phoneE164,
    sameAs: [business.socials.instagram.url, business.socials.facebook.url, business.socials.tiktok.url],
    subOrganization: branches.map((b) => ({ "@id": `${siteUrl}/#branch-${b.slug}` })),
  };

  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={`${fraunces.variable} ${geist.variable} ${alexandria.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        {plausible ? <script defer data-domain={plausible} src="https://plausible.io/js/script.tagged-events.js" /> : null}
        <JsonLd data={org} />
      </head>
      <body>
        <NextIntlClientProvider>
          <a href="#main" className="skip-link">{t("skip")}</a>
          <Intro />
          <ScrollEdge />
          <Nav locale={locale as Locale} logo={logoFor()} />
          <main id="main" tabIndex={-1}>{children}</main>
          <Footer locale={locale as Locale} />
          <TabBar />
          <WhatsAppBubble names={Object.fromEntries(services.map((s) => [s.slug, tr(s.name, locale as Locale)]))} />
          <SmoothScroll />
          <ClickTracker />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
