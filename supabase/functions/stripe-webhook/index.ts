// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import Stripe from "https://esm.sh/stripe@16.12.0?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, stripe-signature",
};

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? "", {
  apiVersion: "2024-06-20",
  httpClient: Stripe.createFetchHttpClient(),
});
const cryptoProvider = Stripe.createSubtleCryptoProvider();

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const sig = req.headers.get("stripe-signature");
  const secret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  const raw = await req.text();

  let event: Stripe.Event;
  try {
    if (!sig || !secret) throw new Error("Missing signature or secret");
    event = await stripe.webhooks.constructEventAsync(raw, sig, secret, undefined, cryptoProvider);
  } catch (e: any) {
    console.error("webhook verify failed", e?.message);
    return new Response(`Bad signature: ${e?.message}`, { status: 400 });
  }

  try {
    if (event.type === "payment_intent.succeeded") {
      const pi = event.data.object as Stripe.PaymentIntent;
      const bookingId = pi.metadata?.booking_id;
      if (!bookingId) return new Response("no booking_id", { status: 200 });

      const amount = (pi.amount_received ?? pi.amount) / 100;
      const chargeId = (pi.latest_charge as string) ?? null;

      await supabase
        .from("bookings")
        .update({
          booking_status: "CONFIRMED",
          payment_status: "DEPOSIT_PAID",
          deposit_paid_amount: amount,
          stripe_payment_intent_id: pi.id,
        })
        .eq("booking_id", bookingId);

      await supabase.from("transactions").insert({
        booking_id: bookingId,
        amount,
        currency: (pi.currency ?? "inr").toUpperCase(),
        payment_method: "STRIPE_CARD",
        stripe_transaction_id: chargeId ?? pi.id,
        status: "SUCCESS",
      });
    } else if (event.type === "payment_intent.payment_failed") {
      const pi = event.data.object as Stripe.PaymentIntent;
      const bookingId = pi.metadata?.booking_id;
      if (bookingId) {
        await supabase.from("transactions").insert({
          booking_id: bookingId,
          amount: pi.amount / 100,
          currency: (pi.currency ?? "inr").toUpperCase(),
          payment_method: "STRIPE_CARD",
          stripe_transaction_id: pi.id,
          status: "FAILED",
        });
      }
    }
    return new Response(JSON.stringify({ received: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error("webhook handler error", e);
    return new Response(`Handler error: ${e?.message}`, { status: 500 });
  }
});