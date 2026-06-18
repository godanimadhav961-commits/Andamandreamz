/**
 * Payment provider configuration — enabled gateways for checkout UI.
 * Set VITE_PAYMENT_PROVIDERS env var to comma-separated list: stripe,razorpay,cashfree
 */
export type PaymentProvider = "stripe" | "razorpay" | "cashfree";

const envProviders = import.meta.env.VITE_PAYMENT_PROVIDERS as string | undefined;

export const PaymentConfig = {
  defaultProvider: "stripe" as PaymentProvider,
  enabledProviders: (envProviders
    ? envProviders.split(",").map((p) => p.trim())
    : ["stripe", "razorpay", "cashfree"]) as PaymentProvider[],

  labels: {
    stripe: "Card (Stripe)",
    razorpay: "UPI / Card (Razorpay)",
    cashfree: "Cashfree Payment Link",
  } as Record<PaymentProvider, string>,
};

export function isProviderEnabled(provider: PaymentProvider): boolean {
  return PaymentConfig.enabledProviders.includes(provider);
}
