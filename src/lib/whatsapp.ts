import { SiteConfig } from "@/config/siteConfig";

export type WhatsAppBookingContext = {
  packageName?: string;
  startDate?: string;
  endDate?: string;
  adults?: number;
  children?: number;
  interests?: string[];
  estimatedTotal?: string; // already formatted in user's currency
  specialRequests?: string;
};

function line(label: string, value?: string | number) {
  if (value === undefined || value === null || value === "") return null;
  return `${label}: ${value}`;
}

/** Build a polished, multi-line WhatsApp concierge message. */
export function buildBookingMessage(ctx: WhatsAppBookingContext = {}): string {
  const intro = `Hi ${SiteConfig.companyName}! 🌴`;
  const opener = ctx.packageName
    ? `I'm interested in your '${ctx.packageName}' itinerary.`
    : "I'd love help planning a trip to the Andamans.";

  const dates =
    ctx.startDate && ctx.endDate
      ? `📅 Dates: ${ctx.startDate} → ${ctx.endDate}`
      : ctx.startDate
        ? `📅 Preferred dates: ${ctx.startDate}`
        : null;

  const guests =
    ctx.adults || ctx.children
      ? `👥 Guests: ${ctx.adults ?? 0} Adults${ctx.children ? `, ${ctx.children} Children` : ""}`
      : null;

  const interests =
    ctx.interests && ctx.interests.length ? `🎯 Interests: ${ctx.interests.join(", ")}` : null;

  const budget = ctx.estimatedTotal ? `💰 Estimated budget: ${ctx.estimatedTotal}` : null;

  const requests = ctx.specialRequests ? `📝 Special requests: ${ctx.specialRequests}` : null;

  const outro = "Please connect me with a luxury travel designer.";

  return [intro, "", opener, "", dates, guests, interests, budget, requests, "", outro]
    .filter((l): l is string => l !== null)
    .join("\n");
}

/** Build the wa.me URL for a context. */
export function buildWhatsAppUrl(ctx: WhatsAppBookingContext = {}) {
  const text = encodeURIComponent(buildBookingMessage(ctx));
  return `https://wa.me/${SiteConfig.contact.whatsapp}?text=${text}`;
}

/** Lightweight client-side analytics hook (console + window event). */
export function trackWhatsAppClick(ctx: WhatsAppBookingContext) {
  const payload = {
    timestamp: new Date().toISOString(),
    packageName: ctx.packageName ?? null,
    guestCount: (ctx.adults ?? 0) + (ctx.children ?? 0) || null,
    estimatedValue: ctx.estimatedTotal ?? null,
    path: typeof window !== "undefined" ? window.location.pathname : null,
  };
  try {
    // eslint-disable-next-line no-console
    console.info("[whatsapp_click]", payload);
    window.dispatchEvent(new CustomEvent("whatsapp_click", { detail: payload }));
  } catch {
    /* noop */
  }
}