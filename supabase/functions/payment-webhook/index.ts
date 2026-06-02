// deno-lint-ignore-file no-explicit-any
// Unified idempotent payment webhook: Stripe / Razorpay / Cashfree
// Features:
//  - payment_events idempotency ledger (prompt 17)
//  - payment state machine via transition_payment_state RPC
//  - inventory failure → manual_review_pending fallback
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import Stripe from "https://esm.sh/stripe@16.12.0?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, stripe-signature, x-razorpay-signature, x-webhook-secret",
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

type NormalizedEvent = {
  gateway: "stripe" | "razorpay" | "cashfree";
  provider_event_id: string;
  event_type: "payment_succeeded" | "payment_failed" | "payment_pending" | "unknown";
  booking_id: string | null;
  amount: number;
  currency: string;
  payload: Record<string, any>;
};

// ─── Gateway normalisers ──────────────────────────────────────────────────────

async function normalizeStripe(raw: string, sig: string): Promise<NormalizedEvent | null> {
  const secret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  if (!secret) throw new Error("STRIPE_WEBHOOK_SECRET not configured");
  const event = await stripe.webhooks.constructEventAsync(raw, sig, secret, undefined, cryptoProvider);

  if (event.type === "payment_intent.succeeded") {
    const pi = event.data.object as Stripe.PaymentIntent;
    return {
      gateway: "stripe", provider_event_id: event.id, event_type: "payment_succeeded",
      booking_id: pi.metadata?.booking_id ?? null,
      amount: (pi.amount_received ?? pi.amount) / 100,
      currency: (pi.currency ?? "inr").toUpperCase(),
      payload: { pi_id: pi.id, charge_id: pi.latest_charge as string, metadata: pi.metadata },
    };
  }
  if (event.type === "payment_intent.payment_failed") {
    const pi = event.data.object as Stripe.PaymentIntent;
    return {
      gateway: "stripe", provider_event_id: event.id, event_type: "payment_failed",
      booking_id: pi.metadata?.booking_id ?? null, amount: pi.amount / 100,
      currency: (pi.currency ?? "inr").toUpperCase(), payload: { pi_id: pi.id },
    };
  }
  return {
    gateway: "stripe", provider_event_id: event.id, event_type: "unknown",
    booking_id: null, amount: 0, currency: "INR", payload: { type: event.type },
  };
}

async function verifyHmac(body: string, sig: string, secret: string): Promise<boolean> {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]
  );
  const expected = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  const hex = Array.from(new Uint8Array(expected)).map(b => b.toString(16).padStart(2, "0")).join("");
  return hex === sig;
}

async function normalizeRazorpay(raw: string, sig: string): Promise<NormalizedEvent | null> {
  const secret = Deno.env.get("RAZORPAY_WEBHOOK_SECRET");
  if (!secret) throw new Error("RAZORPAY_WEBHOOK_SECRET not configured");
  if (!await verifyHmac(raw, sig, secret)) throw new Error("Invalid Razorpay signature");
  const event = JSON.parse(raw);
  const entity = event.payload?.payment?.entity ?? {};
  const eventId = event.id ?? `rp_${entity.id}`;
  let eventType: NormalizedEvent["event_type"] = "unknown";
  if (event.event === "payment.captured") eventType = "payment_succeeded";
  else if (event.event === "payment.failed") eventType = "payment_failed";
  return {
    gateway: "razorpay", provider_event_id: eventId, event_type: eventType,
    booking_id: entity.notes?.booking_id ?? null, amount: (entity.amount ?? 0) / 100,
    currency: (entity.currency ?? "INR").toUpperCase(),
    payload: { payment_id: entity.id, order_id: entity.order_id, notes: entity.notes },
  };
}

async function normalizeCashfree(raw: string, sig: string): Promise<NormalizedEvent | null> {
  const secret = Deno.env.get("CASHFREE_WEBHOOK_SECRET");
  if (!secret) throw new Error("CASHFREE_WEBHOOK_SECRET not configured");
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]
  );
  const expected = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(raw));
  const expectedB64 = btoa(String.fromCharCode(...new Uint8Array(expected)));
  if (expectedB64 !== sig) throw new Error("Invalid Cashfree signature");
  const event = JSON.parse(raw);
  const payment = event.data?.payment ?? {};
  const order = event.data?.order ?? {};
  const eventId = `cf_${order.order_id}_${payment.cf_payment_id ?? Date.now()}`;
  let eventType: NormalizedEvent["event_type"] = "unknown";
  if (event.type === "PAYMENT_SUCCESS_WEBHOOK" || payment.payment_status === "SUCCESS") eventType = "payment_succeeded";
  else if (event.type === "PAYMENT_FAILED_WEBHOOK" || payment.payment_status === "FAILED") eventType = "payment_failed";
  else if (payment.payment_status === "PENDING") eventType = "payment_pending";
  return {
    gateway: "cashfree", provider_event_id: eventId, event_type: eventType,
    booking_id: order.order_tags?.booking_id ?? null,
    amount: Number(payment.payment_amount ?? 0), currency: (payment.payment_currency ?? "INR").toUpperCase(),
    payload: { order_id: order.order_id, payment_id: payment.cf_payment_id },
  };
}

// ─── Idempotency check against payment_events ledger ─────────────────────────

async function checkIdempotency(ev: NormalizedEvent): Promise<{ isDuplicate: boolean }> {
  const { data } = await supabase
    .from("payment_events")
    .select("id, status")
    .eq("event_id", ev.provider_event_id)
    .eq("provider", ev.gateway)
    .maybeSingle();
  return { isDuplicate: !!data };
}

async function recordEvent(ev: NormalizedEvent, status: "pending" | "completed" | "failed" | "duplicated") {
  await supabase.from("payment_events").upsert(
    {
      event_id: ev.provider_event_id,
      provider: ev.gateway,
      event_type: ev.event_type,
      booking_id: ev.booking_id,
      amount: ev.amount,
      currency: ev.currency,
      payload: ev.payload,
      status,
      processed_at: status !== "pending" ? new Date().toISOString() : null,
    },
    { onConflict: "event_id, provider" }
  );
}

// ─── Main event handler ───────────────────────────────────────────────────────

async function handleNormalizedEvent(ev: NormalizedEvent): Promise<void> {
  if (!ev.booking_id) {
    console.warn("No booking_id in event", ev.provider_event_id);
    return;
  }

  // 1. Idempotency gate — if already processed, return 200 silently
  const { isDuplicate } = await checkIdempotency(ev);
  if (isDuplicate) {
    console.log("Duplicate event — already processed", ev.provider_event_id);
    await recordEvent(ev, "duplicated");
    return;
  }

  // 2. Record the event as pending before any side-effects
  await recordEvent(ev, "pending");

  // 3. State machine transition
  const stateTarget =
    ev.event_type === "payment_succeeded" ? "captured" :
    ev.event_type === "payment_failed"    ? "failed"   : null;

  if (stateTarget) {
    await supabase.rpc("transition_payment_state", {
      p_booking_id: ev.booking_id,
      p_new_state:  stateTarget,
      p_event_id:   ev.provider_event_id,
    });
  }

  if (ev.event_type === "payment_succeeded") {
    // 4. Update booking status
    await supabase
      .from("bookings")
      .update({
        booking_status: "CONFIRMED",
        payment_status: "DEPOSIT_PAID",
        deposit_paid_amount: ev.amount,
      })
      .eq("booking_id", ev.booking_id);

    // 5. Confirm inventory reservations — if this fails, flag for manual review
    const { data: inventoryResult, error: invErr } = await supabase
      .rpc("confirm_trip_inventory", { p_booking_id: ev.booking_id });

    const inventoryOk = !invErr && inventoryResult?.success !== false;

    if (!inventoryOk) {
      // Inventory allocation failed after successful payment → manual review required
      console.error("Inventory confirmation failed for booking", ev.booking_id, invErr ?? inventoryResult);
      await supabase
        .from("bookings")
        .update({ booking_status: "MANUAL_REVIEW_PENDING" })
        .eq("booking_id", ev.booking_id);

      // Create a critical alert for the operations team
      await supabase.from("traveler_alerts").insert({
        booking_id: ev.booking_id,
        alert_type: "inventory_conflict",
        message: `Payment received (${ev.gateway.toUpperCase()} ₹${ev.amount}) but inventory confirmation failed. Manual review required.`,
        severity: "critical",
        is_read: false,
      });

      // Mark event as needing follow-up but not as failed (payment succeeded)
      await recordEvent({ ...ev, event_type: "payment_succeeded" }, "completed");
      return;
    }

    // 6. Confirm itinerary
    await supabase
      .from("trip_itineraries")
      .update({ status: "confirmed" })
      .eq("booking_id", ev.booking_id);

    // 7. Record transaction
    await supabase.from("transactions").insert({
      booking_id: ev.booking_id,
      amount: ev.amount,
      currency: ev.currency,
      payment_method: ev.gateway.toUpperCase(),
      stripe_transaction_id: ev.payload.pi_id ?? ev.payload.payment_id ?? ev.provider_event_id,
      status: "SUCCESS",
    });

    await recordEvent(ev, "completed");

  } else if (ev.event_type === "payment_failed") {
    await supabase.from("transactions").insert({
      booking_id: ev.booking_id,
      amount: ev.amount,
      currency: ev.currency,
      payment_method: ev.gateway.toUpperCase(),
      stripe_transaction_id: ev.payload.pi_id ?? ev.payload.payment_id ?? ev.provider_event_id,
      status: "FAILED",
    });
    await recordEvent(ev, "failed");
  } else {
    await recordEvent(ev, "completed");
  }
}

// ─── Entry point ──────────────────────────────────────────────────────────────

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const raw = await req.text();
  const stripeSig    = req.headers.get("stripe-signature");
  const razorpaySig  = req.headers.get("x-razorpay-signature");
  const cashfreeSig  = req.headers.get("x-webhook-secret");

  let normalized: NormalizedEvent | null = null;
  try {
    if (stripeSig)        normalized = await normalizeStripe(raw, stripeSig);
    else if (razorpaySig) normalized = await normalizeRazorpay(raw, razorpaySig);
    else if (cashfreeSig) normalized = await normalizeCashfree(raw, cashfreeSig);
    else return new Response("Unknown gateway — no recognized signature header", { status: 400 });
  } catch (e: any) {
    console.error("webhook verification failed", e?.message);
    return new Response(`Verification failed: ${e?.message}`, { status: 400 });
  }

  try {
    if (normalized) await handleNormalizedEvent(normalized);
    return new Response(JSON.stringify({ received: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error("webhook handler error", e);
    return new Response(`Handler error: ${e?.message}`, { status: 500 });
  }
});
