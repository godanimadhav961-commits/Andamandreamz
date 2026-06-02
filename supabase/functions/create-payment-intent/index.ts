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

type Body = {
  packageId?: string;
  itineraryId?: string;
  guestName?: string;
  guestEmail?: string;
  guestPhone?: string;
  checkInDate?: string;
  checkOutDate?: string;
  notes?: string;
};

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
    const { packageId, guestName, guestEmail, guestPhone, checkInDate, checkOutDate, notes } = body;

    if (!packageId || !guestName || !guestEmail || !guestPhone || !checkInDate || !checkOutDate) {
      return bad("Missing required fields");
    }
    if (guestName.trim().length < 3) return bad("Name too short");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) return bad("Invalid email");
    if (!/^\+?\d[\d\s-]{7,}$/.test(guestPhone)) return bad("Invalid phone");
    if (new Date(checkOutDate) <= new Date(checkInDate)) return bad("Check-out must be after check-in");

    const { data: pkg, error: pkgErr } = await supabase
      .from("packages")
      .select("*")
      .eq("package_id", packageId)
      .eq("is_active", true)
      .maybeSingle();
    if (pkgErr || !pkg) return bad("Package not found", 404);

    // Trust server prices.
    const totalPrice = Number(pkg.price);
    const depositPct = Number(pkg.deposit_percentage ?? 50);
    const depositAmount = Math.round((totalPrice * depositPct) / 100);
    const balanceDue = totalPrice - depositAmount;

    // Insert pending booking.
    const { data: booking, error: bookingErr } = await supabase
      .from("bookings")
      .insert({
        guest_name: guestName.trim(),
        guest_email: guestEmail.trim().toLowerCase(),
        guest_phone: guestPhone.trim(),
        package_id: packageId,
        check_in_date: checkInDate,
        check_out_date: checkOutDate,
        total_price: totalPrice,
        balance_due: balanceDue,
        notes: notes?.slice(0, 1000) ?? null,
      })
      .select()
      .single();
    if (bookingErr || !booking) {
      console.error("booking insert failed", bookingErr);
      return bad("Could not create booking", 500);
    }

    // Stripe PaymentIntent. INR -> paise.
    const intent = await stripe.paymentIntents.create({
      amount: depositAmount * 100,
      currency: "inr",
      description: `${pkg.package_name} - ${guestName}`,
      statement_descriptor_suffix: "ANDAMAN",
      receipt_email: guestEmail.trim().toLowerCase(),
      metadata: {
        booking_id: booking.booking_id,
        package_id: pkg.package_id,
        guest_email: guestEmail,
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
        depositAmount,
        totalPrice,
        balanceDue,
        currency: "INR",
        packageName: pkg.package_name,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e: any) {
    console.error("create-payment-intent error", e);
    return bad(e?.message ?? "Server error", 500);
  }
});