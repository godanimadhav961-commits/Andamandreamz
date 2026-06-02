/**
 * Single source of truth for brand, contact, currency, social, SEO.
 * Change values here to re-skin the entire app.
 */

export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP" | "AUD" | "SGD";

export const SiteConfig = {
  companyName: "Andaman Fiesta",
  shortName: "Fiesta",
  tagline: "17 Years of Island Expertise",
  domain: "andamanfiesta.com",

  brand: {
    logoEmoji: "🌊",
    eyebrow: "Local Island Experts Since 2008",
  },

  // Used by the WhatsApp concierge button + admin "share via WhatsApp" flows.
  allowDirectWhatsAppBooking: true,

  baseCurrency: "INR" as CurrencyCode,

  // Hardcoded fallback exchange rates (1 INR = X foreign).
  // These can be refreshed periodically from an FX API; we keep a sensible default.
  exchangeRates: {
    INR: 1,
    USD: 1 / 83,
    EUR: 1 / 90,
    GBP: 1 / 105,
    AUD: 1 / 55,
    SGD: 1 / 62,
  } as Record<CurrencyCode, number>,

  contact: {
    // E.164 (digits only, with country code) — used to build wa.me links
    whatsapp: "919933202248",
    phoneDisplay: "+91 99332 02248",
    phoneHref: "tel:+919933202248",
    email: "hello@andamanfiesta.com",
    address: "Aberdeen Bazaar, Port Blair, Andaman 744101",
    emergency: "+91 11111 22222",
    hours: "Mon–Sat · 9am to 6pm IST",
  },

  socialLinks: {
    instagram: "https://instagram.com/andamanfiesta",
    facebook: "https://facebook.com/andamanfiesta",
    youtube: "https://youtube.com/andamanfiesta",
    twitter: "https://twitter.com/andamanfiesta",
  },

  seo: {
    title: "Andaman Fiesta | 17+ Years of Trusted Island Tours",
    description:
      "Official Partner of Andaman Tourism Board. Experience the Emerald Isles with local experts who share their home.",
  },
} as const;

export type SiteConfigType = typeof SiteConfig;