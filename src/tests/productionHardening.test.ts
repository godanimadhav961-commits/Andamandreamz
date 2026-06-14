import { readFile } from "node:fs/promises";

const read = (path: string) => readFile(path, "utf8");

describe("production hardening gates", () => {
  it("itinerary checkout fails closed when inventory reservation fails", async () => {
    const source = await read("supabase/functions/create-itinerary-checkout/index.ts");

    expect(source).toContain("reserve_trip_inventory");
    expect(source).toContain("cleanupPendingCheckout");
    expect(source).toContain('return bad("Inventory reservation failed');
    expect(source).not.toContain("Continue — payment still proceeds");
    expect(source).not.toContain("reserve_trip_inventory error (non-fatal)");
  });

  it("sensitive logistics tables do not allow public trip reads or writes", async () => {
    const source = await read("supabase/migrations/20260603090000_logistics_rls_hardening.sql");

    expect(source).toContain('DROP POLICY IF EXISTS "Anyone can view itineraries"');
    expect(source).toContain('DROP POLICY IF EXISTS "Anyone can update itineraries"');
    expect(source).toContain('DROP POLICY IF EXISTS "Anyone can update segments"');
    expect(source).toContain('DROP POLICY IF EXISTS "Public view reservations"');
    expect(source).toContain("admin_or_booking_guest");
    expect(source).not.toContain("USING (true)");
  });

  it("payment creation has a provider-neutral entrypoint for all configured gateways", async () => {
    const source = await read("supabase/functions/create-payment-session/index.ts");

    expect(source).toContain('type PaymentProvider = "stripe" | "razorpay" | "cashfree"');
    expect(source).toContain("createStripeSession");
    expect(source).toContain("createRazorpaySession");
    expect(source).toContain("createCashfreeSession");
    expect(source).toContain("provider_event_id");
    expect(source).toContain("provider_payment_events");
  });

  it("proposal language does not claim SSR or SSG unless the app implements it", async () => {
    const proposal = await read("SALES_PROPOSAL.md");
    const viteConfig = await read("vite.config.ts");

    expect(proposal).not.toMatch(/\bSSR\b|\bSSG\b|Server-Side Rendering|Static Site Generation/i);
    expect(viteConfig).not.toMatch(/\bSSR\b|\bSSG\b|Server-Side Rendering|Static Site Generation/i);
  });
});
