import { z } from "zod";
import type { LogoImage } from "@/components/brand/Wordmark";
import businessJson from "@/content/business.json";
import branchesJson from "@/content/branches.json";
import servicesJson from "@/content/services.json";
import teamJson from "@/content/team.json";
import reviewsJson from "@/content/reviews.json";
import faqJson from "@/content/faq.json";
import huffsJson from "@/content/huffs.json";
import imagesJson from "@/content/images.generated.json";
import type { Locale } from "@/i18n/routing";

/** Values the owner still has to supply. Never rendered. */
export const TODO = "TODO_OWNER";
export const isTodo = (v: unknown) => typeof v === "string" && v.startsWith(TODO);

const L = z.object({ en: z.string(), ar: z.string() });
export type Localized = z.infer<typeof L>;
export const t = (v: Localized, locale: Locale) => v[locale];

const Business = z.object({
  name: z.string(),
  shortName: z.string(),
  nameAr: z.string(),
  founder: z.object({ name: z.string(), nameAr: z.string(), role: L }),
  booking: z.object({ phoneE164: z.string().regex(/^\+\d{10,15}$/), display: z.string(), tel: z.string().startsWith("tel:+"), whatsapp: z.url().startsWith("https://wa.me/") }),
  contactOnlyFromThisNumber: L.extend({ verified: z.boolean() }),
  repliesIn: L.extend({ verified: z.boolean() }),
  socials: z.object({
    instagram: z.object({ url: z.url(), handle: z.string(), followers: z.string() }),
    instagramPmu: z.object({ url: z.url(), handle: z.string() }),
    facebook: z.object({ url: z.url() }),
    tiktok: z.object({ url: z.url() }),
  }),
});

const Day = z.enum(["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]);
const Branch = z.object({
  slug: z.string(),
  name: L,
  address: L,
  street: z.string(),
  locality: z.string(),
  region: z.string(),
  postalCode: z.string(),
  geo: z.object({ lat: z.number(), lng: z.number() }),
  category: z.string(),
  hours: z.array(z.object({ days: z.array(Day), opens: z.string(), closes: z.string() })),
  closedOn: z.array(Day),
  rating: z.object({ value: z.number(), count: z.number() }).nullable(),
  mapsUrl: z.url(),
  reviewsUrl: z.url(),
  directionsUrl: z.url(),
  embedQuery: z.string(),
  fetchedAt: z.string(),
  verified: z.boolean(),
});

const CategorySlug = z.enum(["spa", "hair", "skin", "brows-lips", "nails"]);
export type CategorySlug = z.infer<typeof CategorySlug>;
const Category = z.object({ slug: CategorySlug, route: z.string(), name: L, short: L, intro: L });
const Service = z.object({
  slug: z.string(),
  category: CategorySlug,
  signature: z.boolean().optional(),
  name: L,
  summary: L,
  details: L,
  includes: z.array(L),
  specialists: z.array(z.string()),
  reviewTags: z.array(z.string()),
  price: z.union([z.string(), z.number()]),
  duration: z.union([z.string(), z.number()]),
  image: z.string(),
  imageFocus: z.string().optional(), // CSS object-position for photos whose subject is off-centre
  source: z.string(),
  verified: z.boolean(),
});

const Person = z.object({
  id: z.string(),
  name: L,
  role: L,
  crafts: z.array(z.string()),
  branch: z.string().nullable(),
  quoteReview: z.string().nullable(),
  featured: z.boolean(),
  requiresOwnerApproval: z.literal(true),
});

const Review = z.object({
  id: z.string(),
  name: z.string().regex(/^[^\s]+( [A-Z]\.)?$/, "Use first name + last initial"),
  localGuide: z.boolean().optional(),
  when: z.string(),
  branch: z.string().optional(),
  tags: z.array(z.string()),
  text: z.string(),
  verified: z.literal(true),
});

const Faq = z.object({ id: z.string(), q: L, a: L, verified: z.boolean(), render: z.boolean().optional() });

const Huffs = z.object({
  productUrl: z.url(),
  storeUrl: z.url(),
  howToUrl: z.url(),
  tagline: L,
  claim: L,
  currency: z.string(),
  fromPrice: z.number().nullable(),
  fetchedAt: z.string(),
  variants: z.array(z.object({ title: z.string(), size: z.string(), price: z.number(), available: z.boolean() })),
  keyPoints: z.array(L),
  routines: z.record(z.enum(["salon", "home"]), z.object({ label: L, title: L, promise: L, steps: z.array(L), note: L })),
  storePromises: z.array(L),
  contact: z.object({ phoneDisplay: z.string(), tel: z.string(), email: z.email() }),
  beforeAfter: z.array(z.object({ id: z.string(), file: z.string() })),
});

const ImageEntry = z.object({
  width: z.number(), height: z.number(), widths: z.array(z.number()), alpha: z.boolean(),
  blur: z.string(), color: z.string(), alt: L, post: z.string().nullable(), group: z.string(),
  generated: z.boolean().optional(), // AI-generated stand-in, not a photo of the salon (assets/SOURCES.md)
});

export const business = Business.parse(businessJson);
export const branches = z.array(Branch).parse(branchesJson);
export const categories = z.array(Category).parse(servicesJson.categories);
export const services = z.array(Service).parse(servicesJson.services);
const teamParsed = z.object({ showOnSite: z.boolean(), people: z.array(Person) }).parse(teamJson);
export const team = teamParsed.showOnSite ? teamParsed.people : [];
export const showTeam = teamParsed.showOnSite;
const reviewsParsed = z.object({ fetchedAt: z.string(), items: z.array(Review), filters: z.array(z.object({ id: z.string(), label: L })) }).parse(reviewsJson);
export const reviews = reviewsParsed.items;
export const reviewFilters = reviewsParsed.filters;
export const faq = z.array(Faq).parse(faqJson.items).filter((f) => !isTodo(f.a.en) && (f.verified || f.render));
export const huffs = Huffs.parse(huffsJson);
export const images = z.record(z.string(), ImageEntry).parse(imagesJson);

export type Branch = z.infer<typeof Branch>;
export type Service = z.infer<typeof Service>;
export type Person = z.infer<typeof Person>;
export type Review = z.infer<typeof Review>;
export type ImageEntry = z.infer<typeof ImageEntry>;

/**
 * The logo's numbers for LogoBadge (components/brand/Wordmark.tsx), small enough to pass to the client nav.
 * Without a locale it is decorative (beside the wordmark text); with one it carries the logo's alt text.
 */
export const logoFor = (locale?: "en" | "ar"): LogoImage => {
  const img = images.logo;
  if (!img) throw new Error(`content/images.generated.json has no "logo": run pnpm images`);
  return { width: img.width, height: img.height, widths: img.widths, ...(locale ? { alt: img.alt[locale] } : {}) };
};

export const serviceBySlug = (slug: string) => services.find((s) => s.slug === slug);
export const branchBySlug = (slug: string) => branches.find((b) => b.slug === slug);
export const personById = (id: string) => team.find((p) => p.id === id);
export const reviewById = (id: string | null) => (id ? reviews.find((r) => r.id === id) : undefined);
export const servicesIn = (cat: CategorySlug) => services.filter((s) => s.category === cat);
export const categoryBySlug = (slug: string) => categories.find((c) => c.slug === slug);

/** Reviews that match a service's tags (verbatim, never edited). */
export const reviewsFor = (tags: string[]) => reviews.filter((r) => r.tags.some((tag) => tags.includes(tag)));

/** Reviews for a filter chip. */
export const reviewsByFilter = (id: string) =>
  id === "all" ? reviews : reviews.filter((r) => r.tags.includes(id) || (id === "massage" && r.tags.includes("scalp")));

/** The longest run of whole sentences that fits in `max` characters. Never rewrites. */
export function excerpt(text: string, max = 160) {
  if (text.length <= max) return text;
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [text];
  let out = "";
  for (const s of sentences) {
    if ((out + s).length > max) break;
    out += s;
  }
  return (out || sentences[0] || text).trim();
}

const dayOrder = ["Sa", "Su", "Mo", "Tu", "We", "Th", "Fr"] as const;
const dayNames: Record<Locale, Record<string, string>> = {
  en: { Mo: "Monday", Tu: "Tuesday", We: "Wednesday", Th: "Thursday", Fr: "Friday", Sa: "Saturday", Su: "Sunday" },
  ar: { Mo: "الاثنين", Tu: "الثلاثاء", We: "الأربعاء", Th: "الخميس", Fr: "الجمعة", Sa: "السبت", Su: "الأحد" },
};
const timeFmt = {
  en: new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false }),
  ar: new Intl.DateTimeFormat("ar-EG", { hour: "numeric", minute: "2-digit", hour12: true }),
};
export function formatTime(hhmm: string, locale: Locale) {
  const [h = 0, m = 0] = hhmm.split(":").map(Number);
  return timeFmt[locale].format(new Date(2026, 0, 1, h, m));
}
export function hoursRows(b: Branch, locale: Locale) {
  return dayOrder.map((d) => {
    const slot = b.hours.find((h) => h.days.includes(d));
    return { key: d, day: dayNames[locale][d], closed: !slot, opens: slot ? formatTime(slot.opens, locale) : null, closes: slot ? formatTime(slot.closes, locale) : null };
  });
}
export function hoursSummary(b: Branch, locale: Locale) {
  const slot = b.hours[0];
  if (!slot) return "";
  const closed = b.closedOn.map((d) => dayNames[locale][d]).join(", ");
  return locale === "ar"
    ? `${formatTime(slot.opens, locale)} – ${formatTime(slot.closes, locale)} · ${closed} إجازة`
    : `${formatTime(slot.opens, locale)}–${formatTime(slot.closes, locale)} · closed ${closed}s`;
}

const priceFmt = {
  en: new Intl.NumberFormat("en-EG", { style: "currency", currency: "EGP", currencyDisplay: "code", maximumFractionDigits: 0 }),
  ar: new Intl.NumberFormat("ar-EG", { style: "currency", currency: "EGP", maximumFractionDigits: 0 }),
};
const volFmt = { en: new Intl.NumberFormat("en"), ar: new Intl.NumberFormat("ar-EG") };
/** "500 ml" → "500 ml" / "٥٠٠ مل" */
export const formatVolume = (size: string, locale: Locale) => {
  const n = parseInt(size, 10);
  return Number.isFinite(n) ? `${volFmt[locale].format(n)} ${locale === "ar" ? "مل" : "ml"}` : size;
};

/** EGP 2,900 → shown as "LE 2,900" in English, the way huffs.net writes it. */
export const formatPrice = (n: number, locale: Locale) =>
  locale === "en" ? priceFmt.en.format(n).replace("EGP", "LE").replace(/ /g, " ") : priceFmt.ar.format(n);

export const whatsappFor = (text?: string) =>
  text ? `${business.booking.whatsapp}?text=${encodeURIComponent(text)}` : business.booking.whatsapp;
