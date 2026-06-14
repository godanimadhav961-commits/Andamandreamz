// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import Stripe from "https://esm.sh/stripe@16.12.0?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? "", {
  apiVersion: "2024-06-20",
  httpClient: Stripe.createFetchHttpClient(),
});

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

type SegmentInput = {
  segment_type: string;
  origin_island_code: string;
  destination_island_code: string;
  start_time: string;
  end_time: string;
  details: Record<string, any>;
  sort_order: number;
};

type Body = {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  startDate: string;
  endDate: string;
  travelerCount: number;
  hotelTier: string;
  totalPrice: number;
  segments: SegmentInput[];
  upsellOfferIds?: string[];
  depositMode?: boolean;
  notes?: string;
  // Prompt 20: legal terms acceptance
  termsAccepted?: boolean;
  termsAcceptedAt?: string;
  acceptedIp?: string;
};

function bad(message: string, status = 400) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// Server-side price recalculation from segments + upsells
async function recalculatePrice(segments: SegmentInput[], upsellOfferIds: string[], travelerCount: number): Promise<number> {
  let total = 0;
  for (const seg of segments) {
    if (seg.details?.price) total += Number(seg.details.price);
  }
  if (upsellOfferIds.length > 0) {
    const { data: offers } = await supabase
      .from("upsell_offers")
      .select("price")
      .in("offer_id", upsellOfferIds)
      .eq("is_active", true);
    if (offers) {
      for (const o of offers) total += Number(o.price);
    }
  }
  // GST 5%
  total = Math.round(total * 1.05);
  return total;
}

async function cleanupPendingCheckout(bookingId?: string, itineraryId?: string): Promise<void> {
  if (bookingId) {
    await supabase.rpc("release_trip_inventory", { p_booking_id: bookingId }).catch(() => null);
    await supabase.from("booking_upsells").delete().eq("booking_id", bookingId);
  }
  if (itineraryId) {
    await supabase.from("itinerary_segments").delete().eq("itinerary_id", itineraryId);
    await supabase.from("trip_itineraries").delete().eq("itinerary_id", itineraryId);
  }
  if (bookingId) {
    await supabase.from("bookings").delete().eq("booking_id", bookingId);
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return bad("Method not allowed", 405);

  try {
    const body = (await req.json()) as Body;
    const {
      guestName, guestEmail, guestPhone,
      startDate, endDate, travelerCount, hotelTier,
      segments, upsellOfferIds = [], depositMode = true, notes,
      termsAccepted = false, termsAcceptedAt, acceptedIp,
    } = body;

    // Validate inputs
    if (!guestName?.trim() || guestName.trim().length < 3) return bad("Name too short");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail ?? "")) return bad("Invalid email");
    if (!/^\+?\d[\d\s-]{7,}$/.test(guestPhone ?? "")) return bad("Invalid phone");
    if (!startDate || !endDate) return bad("Missing dates");
    if (new Date(endDate) < new Date(startDate)) return bad("End date must be after start date");
    if (!travelerCount || travelerCount < 1) return bad("Invalid traveler count");
    if (!segments || segments.length === 0) return bad("No segments provided");

    // Require explicit terms acceptance (Prompt 20)
    if (!termsAccepted) {
      return bad("You must accept the Weather & Ferry Interruption Terms to proceed.", 422);
    }

    // Server-side price — never trust client
    const totalPrice = await recalculatePrice(segments, upsellOfferIds, travelerCount);
    const depositPct = 50;
    const depositAmount = Math.round((totalPrice * depositPct) / 100);
    const balanceDue = totalPrice - depositAmount;
    const chargeAmount = depositMode ? depositAmount : totalPrice;

    // Create booking (package_id is null for itinerary bookings)
    const { data: booking, error: bookingErr } = await supabase
      .from("bookings")
      .insert({
        guest_name: guestName.trim(),
        guest_email: guestEmail.trim().toLowerCase(),
        guest_phone: guestPhone.trim(),
        package_id: null,
        check_in_date: startDate,
        check_out_date: endDate,
        total_price: totalPrice,
        deposit_paid_amount: 0,
        balance_due: balanceDue,
        booking_status: "PENDING",
        payment_status: "PENDING",
        notes: notes?.slice(0, 1000) ?? null,
        // Terms acceptance audit fields (Prompt 20)
        terms_accepted:    true,
        terms_accepted_at: termsAcceptedAt ?? new Date().toISOString(),
        terms_version:     "1.0.0",
        accepted_ip:       acceptedIp ?? null,
      })
      .select()
      .single();
    if (bookingErr || !booking) {
      console.error("booking insert failed", bookingErr);
      return bad("Could not create booking", 500);
    }

    // Create itinerary
    const { data: itinerary, error: itinErr } = await supabase
      .from("trip_itineraries")
      .insert({
        booking_id: booking.booking_id,
        start_date: startDate,
        end_date: endDate,
        traveler_count: travelerCount,
        hotel_tier: hotelTier,
        status: "draft",
        total_price: totalPrice,
      })
      .select()
      .single();
    if (itinErr || !itinerary) {
      // Cleanup booking
      await supabase.from("bookings").delete().eq("booking_id", booking.booking_id);
      return bad("Could not create itinerary", 500);
    }

    // Resolve island codes to IDs
    const { data: islands } = await supabase.from("islands").select("island_id, code");
    const islandCodeToId: Record<string, string> = {};
    if (islands) {
      for (const isl of islands) {
        islandCodeToId[isl.code] = isl.island_id;
      }
    }

    // Insert segments
    const segmentInserts = segments.map((seg, i) => ({
      itinerary_id: itinerary.itinerary_id,
      segment_type: seg.segment_type,
      origin_island_id: islandCodeToId[seg.origin_island_code] ?? null,
      destination_island_id: islandCodeToId[seg.destination_island_code] ?? null,
      start_time: seg.start_time,
      end_time: seg.end_time,
      details: seg.details,
      sort_order: seg.sort_order ?? i,
    }));

    const { error: segErr } = await supabase
      .from("itinerary_segments")
      .insert(segmentInserts);
    if (segErr) {
      console.error("segments insert failed", segErr);
      await cleanupPendingCheckout(booking.booking_id, itinerary.itinerary_id);
      return bad("Could not create itinerary segments", 500);
    }

    // Reserve inventory before payment. Fail closed if any inventory lock cannot be held.
    try {
      const { data: reserveResult, error: reserveError } = await supabase.rpc("reserve_trip_inventory", {
        p_itinerary_id: itinerary.itinerary_id,
        p_booking_id: booking.booking_id,
        p_hold_duration_minutes: 20,
      });
      if (reserveError) {
        console.error("inventory reservation rpc failed", reserveError);
        await cleanupPendingCheckout(booking.booking_id, itinerary.itinerary_id);
        return bad("Inventory reservation failed. Please refresh availability and try again.", 409);
      }
      if (reserveResult && !reserveResult.success) {
        console.warn("inventory reservation rejected", reserveResult.conflicts ?? reserveResult.error);
        await cleanupPendingCheckout(booking.booking_id, itinerary.itinerary_id);
        return bad("Inventory reservation failed. Please refresh availability and try again.", 409);
      }
    } catch (e) {
      console.error("inventory reservation threw", e);
      await cleanupPendingCheckout(booking.booking_id, itinerary.itinerary_id);
      return bad("Inventory reservation failed. Please refresh availability and try again.", 409);
    }

    // Add booking upsells
    if (upsellOfferIds.length > 0) {
      const upsellInserts = upsellOfferIds.map((offerId) => ({
        booking_id: booking.booking_id,
        offer_id: offerId,
        status: "selected",
      }));
      await supabase.from("booking_upsells").insert(upsellInserts);
    }

    // Create Stripe PaymentIntent
    const intent = await stripe.paymentIntents.create({
      amount: chargeAmount * 100,
      currency: "inr",
      description: `Andaman Bespoke Trip ${startDate}→${endDate} (${travelerCount} pax) - ${guestName}`,
      statement_descriptor_suffix: "ANDAMAN",
      receipt_email: guestEmail.trim().toLowerCase(),
      metadata: {
        booking_id: booking.booking_id,
        itinerary_id: itinerary.itinerary_id,
        guest_email: guestEmail,
        is_itinerary: "true",
      },
      automatic_payment_methods: { enabled: true },
    });

    await supabase
      .from("bookings")
      .update({ stripe_payment_intent_id: intent.id })
      .eq("booking_id", booking.booking_id);

    return new Response(
      JSON.stringify({
        clientSecret: intent.client_secret,
        bookingId: booking.booking_id,
        itineraryId: itinerary.itinerary_id,
        depositAmount: chargeAmount,
        totalPrice,
        balanceDue,
        currency: "INR",
        depositMode,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e: any) {
    console.error("create-itinerary-checkout error", e);
    return bad(e?.message ?? "Server error", 500);
  }
});
