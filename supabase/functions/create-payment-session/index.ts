// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { createPaymentSession, recordPaymentSession } from "../_shared/paymentSession.ts";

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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return bad("Method not allowed", 405);

  try {
    const body = (await req.json()) as Body;
    const provider = body.provider ?? "stripe";
    if (!["stripe", "razorpay", "cashfree"].includes(provider)) return bad("Unknown payment provider", 400);
    if (!body.bookingId) return bad("Missing bookingId");
    if (!body.amount || body.amount <= 0) return bad("Invalid amount");

    const session = await createPaymentSession(supabase, {
      provider,
      bookingId: body.bookingId,
      amount: body.amount,
      currency: body.currency,
      customerName: body.customerName,
      customerEmail: body.customerEmail,
      customerPhone: body.customerPhone,
      description: body.description,
    });
    await recordPaymentSession(supabase, session);

    return new Response(JSON.stringify(session), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error("create-payment-session error", e);
    return bad(e?.message ?? "Payment session creation failed", 500);
  }
});
