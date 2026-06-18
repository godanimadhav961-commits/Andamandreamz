// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { createPaymentSession, recordPaymentSession } from "../_shared/paymentSession.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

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
  termsAccepted?: boolean;
  termsAcceptedAt?: string;
  acceptedIp?: string;
  paymentProvider?: "stripe" | "razorpay" | "cashfree";
};

function bad(message: string, status = 400) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function recalculatePrice(
  segments: SegmentInput[],
  upsellOfferIds: string[],
  travelerCount: number,
  islands: string[],
): Promise<number> {
  let total = 0;
  for (const seg of segments) {
    if (seg.details?.price) total += Number(seg.details.price);
  }

  if (upsellOfferIds.length > 0) {
    const { data: validation } = await supabase.rpc("validate_upsell_selection", {
      p_offer_ids: upsellOfferIds,
      p_traveler_count: travelerCount,
      p_islands: islands,
    });
    if (validation && !validation.valid) {
      throw new Error(validation.error ?? "Invalid upsell selection");
    }
    total += Number(validation?.total ?? 0);
  }

  return Math.round(total * 1.05);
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
      paymentProvider = "stripe",
    } = body;

    if (!guestName?.trim() || guestName.trim().length < 3) return bad("Name too short");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail ?? "")) return bad("Invalid email");
    if (!/^\+?\d[\d\s-]{7,}$/.test(guestPhone ?? "")) return bad("Invalid phone");
    if (!startDate || !endDate) return bad("Missing dates");
    if (new Date(endDate) < new Date(startDate)) return bad("End date must be after start date");
    if (!travelerCount || travelerCount < 1) return bad("Invalid traveler count");
    if (!segments || segments.length === 0) return bad("No segments provided");
    if (!termsAccepted) return bad("You must accept the Weather & Ferry Interruption Terms to proceed.", 422);
    if (!["stripe", "razorpay", "cashfree"].includes(paymentProvider)) return bad("Unknown payment provider");

    const islandCodes = [...new Set(segments.flatMap((s) => [s.origin_island_code, s.destination_island_code]))];
    const totalPrice = await recalculatePrice(segments, upsellOfferIds, travelerCount, islandCodes);
    const depositPct = 50;
    const depositAmount = Math.round((totalPrice * depositPct) / 100);
    const balanceDue = totalPrice - depositAmount;
    const chargeAmount = depositMode ? depositAmount : totalPrice;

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
        terms_accepted: true,
        terms_accepted_at: termsAcceptedAt ?? new Date().toISOString(),
        terms_version: "1.0.0",
        accepted_ip: acceptedIp ?? null,
      })
      .select()
      .single();
    if (bookingErr || !booking) {
      console.error("booking insert failed", bookingErr);
      return bad("Could not create booking", 500);
    }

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
      await supabase.from("bookings").delete().eq("booking_id", booking.booking_id);
      return bad("Could not create itinerary", 500);
    }

    const { data: islands } = await supabase.from("islands").select("island_id, code");
    const islandCodeToId: Record<string, string> = {};
    if (islands) {
      for (const isl of islands) islandCodeToId[isl.code] = isl.island_id;
    }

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

    const { error: segErr } = await supabase.from("itinerary_segments").insert(segmentInserts);
    if (segErr) {
      await cleanupPendingCheckout(booking.booking_id, itinerary.itinerary_id);
      return bad("Could not create itinerary segments", 500);
    }

    try {
      const { data: reserveResult, error: reserveError } = await supabase.rpc("reserve_trip_inventory", {
        p_itinerary_id: itinerary.itinerary_id,
        p_booking_id: booking.booking_id,
        p_hold_duration_minutes: 20,
      });
      if (reserveError || (reserveResult && !reserveResult.success)) {
        await cleanupPendingCheckout(booking.booking_id, itinerary.itinerary_id);
        return bad("Inventory reservation failed. Please refresh availability and try again.", 409);
      }
    } catch {
      await cleanupPendingCheckout(booking.booking_id, itinerary.itinerary_id);
      return bad("Inventory reservation failed. Please refresh availability and try again.", 409);
    }

    if (upsellOfferIds.length > 0) {
      await supabase.from("booking_upsells").insert(
        upsellOfferIds.map((offerId) => ({
          booking_id: booking.booking_id,
          offer_id: offerId,
          status: "selected",
        })),
      );
    }

    // Route payment through unified create-payment-session logic
    const session = await createPaymentSession(supabase, {
      provider: paymentProvider,
      bookingId: booking.booking_id,
      amount: chargeAmount,
      currency: "INR",
      customerName: guestName.trim(),
      customerEmail: guestEmail.trim().toLowerCase(),
      customerPhone: guestPhone.trim(),
      description: `Andaman Bespoke Trip ${startDate}→${endDate} (${travelerCount} pax) - ${guestName}`,
      metadata: {
        itinerary_id: itinerary.itinerary_id,
        is_itinerary: "true",
      },
    });
    await recordPaymentSession(supabase, session);

    return new Response(
      JSON.stringify({
        provider: session.provider,
        clientSecret: session.clientSecret,
        paymentUrl: session.paymentUrl,
        orderId: session.orderId,
        razorpayKeyId: session.razorpayKeyId,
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
