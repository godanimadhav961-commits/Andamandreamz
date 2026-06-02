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

const adminClient = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

const ALLOWED_CURRENCIES = new Set(["INR", "USD", "EUR", "GBP", "AUD", "SGD"]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    // Authenticate caller + verify admin role.
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace("Bearer ", "");
    if (!token) return json({ error: "Missing auth" }, 401);

    const userClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: `Bearer ${token}` } } },
    );
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData.user) return json({ error: "Invalid auth" }, 401);

    const { data: role } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", userData.user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!role) return json({ error: "Forbidden — admin only" }, 403);

    const body = await req.json();
    const {
      bookingId,
      amount, // numeric, in major units (e.g. 1500 for ₹1,500)
      currency = "INR",
      dueDate,
      memo,
    } = body ?? {};

    if (!bookingId || typeof bookingId !== "string") return json({ error: "bookingId required" }, 400);
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) return json({ error: "Invalid amount" }, 400);
    const cur = String(currency).toUpperCase();
    if (!ALLOWED_CURRENCIES.has(cur)) return json({ error: "Unsupported currency" }, 400);

    // Load booking to bind invoice + show context in Stripe.
    const { data: booking, error: bookingErr } = await adminClient
      .from("bookings")
      .select("booking_id, guest_name, guest_email, package_id")
      .eq("booking_id", bookingId)
      .maybeSingle();
    if (bookingErr || !booking) return json({ error: "Booking not found" }, 404);

    const { data: pkg } = await adminClient
      .from("packages")
      .select("package_name")
      .eq("package_id", booking.package_id)
      .maybeSingle();

    // Create a one-off Price + Payment Link.
    const product = await stripe.products.create({
      name: `${pkg?.package_name ?? "Andaman booking"} — balance`,
      description: memo?.slice(0, 200) ?? `Booking ${booking.booking_id.slice(0, 8)} for ${booking.guest_name}`,
      metadata: { booking_id: booking.booking_id },
    });
    const stripeAmount = Math.round(numericAmount * 100);
    const price = await stripe.prices.create({
      product: product.id,
      currency: cur.toLowerCase(),
      unit_amount: stripeAmount,
    });
    const link = await stripe.paymentLinks.create({
      line_items: [{ price: price.id, quantity: 1 }],
      metadata: {
        booking_id: booking.booking_id,
        kind: "balance_invoice",
        ...(dueDate ? { due_date: dueDate } : {}),
      },
      after_completion: { type: "hosted_confirmation" },
    });

    // Persist.
    const { data: invoice, error: invErr } = await adminClient
      .from("invoices")
      .insert({
        booking_id: booking.booking_id,
        amount: numericAmount,
        currency: cur,
        due_date: dueDate ?? null,
        memo: memo ?? null,
        stripe_payment_link_id: link.id,
        stripe_payment_link_url: link.url,
        status: "UNPAID",
      })
      .select()
      .single();
    if (invErr) {
      console.error("invoice insert failed", invErr);
      return json({ error: "Could not save invoice" }, 500);
    }

    return json({
      invoice,
      paymentUrl: link.url,
    });
  } catch (e: any) {
    console.error("create-payment-link error", e);
    return json({ error: e?.message ?? "Server error" }, 500);
  }
});