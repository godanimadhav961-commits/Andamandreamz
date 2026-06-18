// Shared payment session creation for Stripe / Razorpay / Cashfree
import Stripe from "https://esm.sh/stripe@16.12.0?target=deno";
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

export type PaymentProvider = "stripe" | "razorpay" | "cashfree";

export type PaymentSessionInput = {
  provider: PaymentProvider;
  bookingId: string;
  amount: number;
  currency?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  description?: string;
  metadata?: Record<string, string>;
};

export type PaymentSessionResult = {
  provider: PaymentProvider;
  provider_event_id: string;
  bookingId: string;
  amount: number;
  currency: string;
  clientSecret?: string | null;
  paymentUrl?: string | null;
  orderId?: string | null;
  razorpayKeyId?: string | null;
  raw: Record<string, unknown>;
};

function requireEnv(name: string): string {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`${name} is not configured`);
  return value;
}

export async function recordPaymentSession(
  supabase: SupabaseClient,
  session: PaymentSessionResult,
) {
  await supabase.from("provider_payment_events").insert({
    booking_id: session.bookingId,
    gateway: session.provider,
    provider_event_id: session.provider_event_id,
    event_type: "payment_session_created",
    payload: session.raw,
    status: "processed",
  });
}

export async function createPaymentSession(
  supabase: SupabaseClient,
  input: PaymentSessionInput,
): Promise<PaymentSessionResult> {
  const { provider, bookingId, amount } = input;
  if (!bookingId || amount <= 0) throw new Error("Invalid booking or amount");

  if (provider === "stripe") {
    const stripe = new Stripe(requireEnv("STRIPE_SECRET_KEY"), {
      apiVersion: "2024-06-20",
      httpClient: Stripe.createFetchHttpClient(),
    });
    const currency = (input.currency ?? "INR").toLowerCase();
    const intent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency,
      description: input.description ?? `Andaman Fiesta booking ${bookingId}`,
      receipt_email: input.customerEmail,
      metadata: { booking_id: bookingId, provider: "stripe", ...input.metadata },
      automatic_payment_methods: { enabled: true },
    });

    await supabase
      .from("bookings")
      .update({ stripe_payment_intent_id: intent.id })
      .eq("booking_id", bookingId);

    return {
      provider: "stripe",
      provider_event_id: intent.id,
      bookingId,
      amount,
      currency: currency.toUpperCase(),
      clientSecret: intent.client_secret,
      orderId: intent.id,
      raw: { payment_intent_id: intent.id, status: intent.status },
    };
  }

  if (provider === "razorpay") {
    const keyId = requireEnv("RAZORPAY_KEY_ID");
    const keySecret = requireEnv("RAZORPAY_KEY_SECRET");
    const currency = (input.currency ?? "INR").toUpperCase();
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: Math.round(amount * 100),
        currency,
        receipt: bookingId.slice(0, 40),
        notes: { booking_id: bookingId, customer_email: input.customerEmail ?? "" },
      }),
    });
    const order = await res.json();
    if (!res.ok) throw new Error(order?.error?.description ?? "Razorpay order creation failed");

    return {
      provider: "razorpay",
      provider_event_id: order.id,
      bookingId,
      amount,
      currency,
      orderId: order.id,
      razorpayKeyId: keyId,
      raw: { order_id: order.id, key_id: keyId, status: order.status },
    };
  }

  const appId = requireEnv("CASHFREE_APP_ID");
  const secret = requireEnv("CASHFREE_SECRET_KEY");
  const apiVersion = Deno.env.get("CASHFREE_API_VERSION") ?? "2023-08-01";
  const baseUrl = Deno.env.get("CASHFREE_API_BASE_URL") ?? "https://api.cashfree.com/pg";
  const currency = (input.currency ?? "INR").toUpperCase();
  const orderId = `af_${bookingId.replace(/-/g, "").slice(0, 32)}`;

  const res = await fetch(`${baseUrl}/orders`, {
    method: "POST",
    headers: {
      "x-client-id": appId,
      "x-client-secret": secret,
      "x-api-version": apiVersion,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      order_id: orderId,
      order_amount: amount,
      order_currency: currency,
      customer_details: {
        customer_id: bookingId,
        customer_name: input.customerName ?? "Andaman Fiesta Guest",
        customer_email: input.customerEmail,
        customer_phone: input.customerPhone,
      },
      order_tags: { booking_id: bookingId },
    }),
  });
  const order = await res.json();
  if (!res.ok) throw new Error(order?.message ?? "Cashfree order creation failed");

  return {
    provider: "cashfree",
    provider_event_id: order.order_id ?? orderId,
    bookingId,
    amount,
    currency,
    paymentUrl: order.payment_link ?? null,
    orderId: order.order_id ?? orderId,
    raw: {
      order_id: order.order_id ?? orderId,
      payment_session_id: order.payment_session_id,
      payment_link: order.payment_link,
    },
  };
}
