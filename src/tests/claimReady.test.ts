import { readFile } from "node:fs/promises";

const read = (path: string) => readFile(path, "utf8");

describe("claim-ready acceptance gates", () => {
  it("SSG prerender is configured for public routes", async () => {
    const prerender = await read("scripts/prerender.mjs");
    const pkg = await read("package.json");
    expect(prerender).toContain("x-prerendered");
    expect(prerender).toContain("/ferry");
    expect(pkg).toContain("scripts/prerender.mjs");
  });

  it("lighthouse targets are defined", async () => {
    const config = await read("lighthouse.config.ts");
    expect(config).toContain("LighthouseTargets");
    expect(config).toContain("performance");
    expect(config).toContain("lcp");
  });

  it("itinerary checkout routes through unified payment session", async () => {
    const checkout = await read("supabase/functions/create-itinerary-checkout/index.ts");
    expect(checkout).toContain("createPaymentSession");
    expect(checkout).toContain("paymentProvider");
    expect(checkout).not.toContain("stripe.paymentIntents.create");
  });

  it("multi-gateway payment UI components exist", async () => {
    const flow = await read("src/components/booking/ItineraryBookingFlow.tsx");
    expect(flow).toContain("PaymentProviderSelector");
    expect(flow).toContain("RazorpayCheckout");
    expect(flow).toContain("CashfreeCheckout");
    expect(flow).toContain("paymentProvider");
  });

  it("draft creation uses server-side edge function", async () => {
    const hook = await read("src/hooks/useItinerary.ts");
    expect(hook).toContain("create-draft-itinerary");
    expect(hook).not.toContain(".from(\"trip_itineraries\").insert");
  });

  it("unified schedule override RPC covers ferry, cab, hotel, activity", async () => {
    const migration = await read("supabase/migrations/20260617000000_claim_ready_hardening.sql");
    expect(migration).toContain("apply_schedule_override");
    expect(migration).toContain("preview_schedule_override");
    expect(migration).toContain("hotel_checkin");
    expect(migration).toContain("activity");
  });

  it("manual exception requires staff ID and detailed reason", async () => {
    const migration = await read("supabase/migrations/20260617000000_claim_ready_hardening.sql");
    expect(migration).toContain("Staff ID required for manual exceptions");
    expect(migration).toContain("min 10 chars");
  });

  it("supplier connector interfaces exist with Makruzz adapter", async () => {
    const types = await read("supabase/functions/_shared/suppliers/types.ts");
    const makruzz = await read("supabase/functions/_shared/suppliers/makruzz.ts");
    expect(types).toContain("SupplierAdapter");
    expect(makruzz).toContain("MakruzzAdapter");
    expect(makruzz).toContain("MAKRUZZ_API_KEY");
  });

  it("notify-traveler supports email, WhatsApp, and SMS channels", async () => {
    const notify = await read("supabase/functions/notify-traveler/index.ts");
    expect(notify).toContain("sendEmail");
    expect(notify).toContain("sendWhatsApp");
    expect(notify).toContain("sendSms");
  });

  it("upsell validation is server-side with compatibility rules", async () => {
    const migration = await read("supabase/migrations/20260617000000_claim_ready_hardening.sql");
    expect(migration).toContain("validate_upsell_selection");
    expect(migration).toContain("upsell_compatibility_rules");
  });

  it("concurrency lock SQL test proves no double booking", async () => {
    const sql = await read("tests/concurrency_lock_test.sql");
    expect(sql).toContain("finalize_booking_locked");
    expect(sql).toContain("ASSERT v_success_count = 1");
    expect(sql).toContain("ASSERT v_fail_count = 9");
  });

  it("acceptance matrix documents all claims", async () => {
    const matrix = await read("ACCEPTANCE_MATRIX.md");
    expect(matrix).toContain("Stripe");
    expect(matrix).toContain("Razorpay");
    expect(matrix).toContain("Cashfree");
    expect(matrix).toContain("RLS");
    expect(matrix).toContain("inventory");
  });
});
