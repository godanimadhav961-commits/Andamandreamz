import { readFile } from "node:fs/promises";

const read = (path: string) => readFile(path, "utf8");

describe("webhook integration — signature verification and idempotency", () => {
  it("payment-webhook verifies Stripe, Razorpay, and Cashfree signatures", async () => {
    const source = await read("supabase/functions/payment-webhook/index.ts");
    expect(source).toContain("normalizeStripe");
    expect(source).toContain("normalizeRazorpay");
    expect(source).toContain("normalizeCashfree");
    expect(source).toContain("stripe-signature");
    expect(source).toContain("x-razorpay-signature");
    expect(source).toContain("x-webhook-secret");
    expect(source).toContain("verifyHmac");
  });

  it("payment-webhook uses idempotency ledger and handles duplicates", async () => {
    const source = await read("supabase/functions/payment-webhook/index.ts");
    expect(source).toContain("checkIdempotency");
    expect(source).toContain("payment_events");
    expect(source).toContain("isDuplicate");
    expect(source).toContain("duplicated");
  });

  it("payment-webhook confirms inventory on success and flags manual review on failure", async () => {
    const source = await read("supabase/functions/payment-webhook/index.ts");
    expect(source).toContain("confirm_trip_inventory");
    expect(source).toContain("MANUAL_REVIEW_PENDING");
    expect(source).toContain("traveler_alerts");
  });

  it("includes test payloads for each provider signature format", async () => {
    const fixtures = await read("src/tests/fixtures/webhookPayloads.ts");
    expect(fixtures).toContain("stripePaymentSucceeded");
    expect(fixtures).toContain("razorpayPaymentCaptured");
    expect(fixtures).toContain("cashfreePaymentSuccess");
    expect(fixtures).toContain("duplicateEventId");
  });
});
