// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import Stripe from "https://esm.sh/stripe@16.12.0?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type PaymentProvider = "stripe" | "razorpay" | "cashfree";

type Body = {
  provider?: PaymentProvider;
  bookingId: string;
  amount: number;
  currency?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  description?: string;
};

type PaymentSession = {
  provider: PaymentProvider;
  provider_event_id: string;
  bookingId: string;
  amount: number;
  currency: string;
  clientSecret?: string | null;
  paymentUrl?: string | null;
  orderId?: string | null;
  raw: Record<string, any>;
};

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

function bad(message: string, status = 400) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function requireEnv(name: string): string {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`${name} is not configured`);
  return value;
}

async function recordPaymentSession(session: PaymentSession) {
  await supabase.from("provider_payment_events").insert({
    booking_id: session.bookingId,
    gateway: session.provider,
    provider_event_id: session.provider_event_id,
    event_type: "payment_session_created",
    payload: session.raw,
    status: "processed",
  });
}

async function createStripeSession(body: Required<Pick<Body, "bookingId" | "amount">> & Body): Promise<PaymentSession> {
  const stripe = new Stripe(requireEnv("STRIPE_SECRET_KEY"), {
    apiVersion: "2024-06-20",
    httpClient: Stripe.createFetchHttpClient(),
  });
  const currency = (body.currency ?? "INR").toLowerCase();
  const intent = await stripe.paymentIntents.create({
    amount: Math.round(body.amount * 100),
    currency,
    description: body.description ?? `Andaman Fiesta booking ${body.bookingId}`,
    receipt_email: body.customerEmail,
    metadata: { booking_id: body.bookingId, provider: "stripe" },
    automatic_payment_methods: { enabled: true },
  });

  await supabase
    .from("bookings")
    .update({ stripe_payment_intent_id: intent.id })
    .eq("booking_id", body.bookingId);

  return {
    provider: "stripe",
    provider_event_id: intent.id,
    bookingId: body.bookingId,
    amount: body.amount,
    currency: currency.toUpperCase(),
    clientSecret: intent.client_secret,
    orderId: intent.id,
    raw: { payment_intent_id: intent.id, status: intent.status },
  };
}

async function createRazorpaySession(body: Required<Pick<Body, "bookingId" | "amount">> & Body): Promise<PaymentSession> {
  const keyId = requireEnv("RAZORPAY_KEY_ID");
  const keySecret = requireEnv("RAZORPAY_KEY_SECRET");
  const currency = (body.currency ?? "INR").toUpperCase();
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Authorization": `Basic ${btoa(`${keyId}:${keySecret}`)}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: Math.round(body.amount * 100),
      currency,
      receipt: body.bookingId.slice(0, 40),
      notes: { booking_id: body.bookingId, customer_email: body.customerEmail ?? "" },
    }),
  });
  const order = await res.json();
  if (!res.ok) throw new Error(order?.error?.description ?? "Razorpay order creation failed");

  return {
    provider: "razorpay",
    provider_event_id: order.id,
    bookingId: body.bookingId,
    amount: body.amount,
    currency,
    orderId: order.id,
    raw: { order_id: order.id, key_id: keyId, status: order.status },
  };
}

async function createCashfreeSession(body: Required<Pick<Body, "bookingId" | "amount">> & Body): Promise<PaymentSession> {
  const appId = requireEnv("CASHFREE_APP_ID");
  const secret = requireEnv("CASHFREE_SECRET_KEY");
  const apiVersion = Deno.env.get("CASHFREE_API_VERSION") ?? "2023-08-01";
  const baseUrl = Deno.env.get("CASHFREE_API_BASE_URL") ?? "https://api.cashfree.com/pg";
  const currency = (body.currency ?? "INR").toUpperCase();
  const orderId = `af_${body.bookingId.replace(/-/g, "").slice(0, 32)}`;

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
      order_amount: body.amount,
      order_currency: currency,
      customer_details: {
        customer_id: body.bookingId,
        customer_name: body.customerName ?? "Andaman Fiesta Guest",
        customer_email: body.customerEmail,
        customer_phone: body.customerPhone,
      },
      order_tags: { booking_id: body.bookingId },
    }),
  });
  const order = await res.json();
  if (!res.ok) throw new Error(order?.message ?? "Cashfree order creation failed");

  return {
    provider: "cashfree",
    provider_event_id: order.order_id ?? orderId,
    bookingId: body.bookingId,
    amount: body.amount,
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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return bad("Method not allowed", 405);

  try {
    const body = (await req.json()) as Body;
    const provider = body.provider ?? "stripe";
    if (!["stripe", "razorpay", "cashfree"].includes(provider)) return bad("Unknown payment provider", 400);
    if (!body.bookingId) return bad("Missing bookingId");
    if (!body.amount || body.amount <= 0) return bad("Invalid amount");

    let session: PaymentSession;
    if (provider === "stripe") session = await createStripeSession(body as Required<Pick<Body, "bookingId" | "amount">> & Body);
    else if (provider === "razorpay") session = await createRazorpaySession(body as Required<Pick<Body, "bookingId" | "amount">> & Body);
    else session = await createCashfreeSession(body as Required<Pick<Body, "bookingId" | "amount">> & Body);

    await recordPaymentSession(session);

    return new Response(JSON.stringify(session), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error("create-payment-session error", e);
    return bad(e?.message ?? "Payment session creation failed", 500);
  }
});
