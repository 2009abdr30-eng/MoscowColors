import type { Locale } from "@/i18n/routing";
import { type Branch, business, isTodo } from "@/lib/content";
import { siteUrl } from "@/lib/site";

const dayFull = { Mo: "Monday", Tu: "Tuesday", We: "Wednesday", Th: "Thursday", Fr: "Friday", Sa: "Saturday", Su: "Sunday" } as const;

/**
 * One local-business node per branch. DaySpa when Google lists the branch as a spa, BeautySalon otherwise.
 * No Review / AggregateRating markup (brief).
 */
export function branchSchema(b: Branch, locale: Locale) {
  const type = /spa/i.test(b.category) ? "DaySpa" : "BeautySalon";
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${siteUrl}/#branch-${b.slug}`,
    name: `${business.name} (${b.name.en})`,
    alternateName: `${business.nameAr} (${b.name.ar})`,
    url: `${siteUrl}/${locale}/branches/${b.slug}`,
    telephone: business.booking.phoneE164,
    image: `${siteUrl}/og/branches.png`,
    address: {
      "@type": "PostalAddress",
      streetAddress: b.street,
      addressLocality: b.locality,
      addressRegion: b.region,
      ...(isTodo(b.postalCode) ? {} : { postalCode: b.postalCode }),
      addressCountry: "EG",
    },
    geo: { "@type": "GeoCoordinates", latitude: b.geo.lat, longitude: b.geo.lng },
    openingHoursSpecification: b.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days.map((d) => dayFull[d]),
      opens: h.opens,
      closes: h.closes,
    })),
    hasMap: b.mapsUrl,
    sameAs: [b.mapsUrl, business.socials.instagram.url, business.socials.facebook.url, business.socials.tiktok.url],
    parentOrganization: { "@id": `${siteUrl}/#org` },
  };
}

export function breadcrumbSchema(items: { label: string; href: string }[], locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.label,
      item: `${siteUrl}/${locale}${it.href === "/" ? "" : it.href}`,
    })),
  };
}
