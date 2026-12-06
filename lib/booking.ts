import business from "@/content/business.json";

/**
 * Booking constants for client components. Imports only business.json (no Zod, no other content),
 * so the browser bundle stays small. lib/content.ts still validates the same file at build time.
 */
export const booking = {
  tel: business.booking.tel,
  display: business.booking.display,
  whatsapp: business.booking.whatsapp,
} as const;

export const brandName = business.name;

export const whatsappFor = (text?: string) =>
  text ? `${booking.whatsapp}?text=${encodeURIComponent(text)}` : booking.whatsapp;
