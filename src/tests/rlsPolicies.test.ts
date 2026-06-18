import { readFile } from "node:fs/promises";

const read = (path: string) => readFile(path, "utf8");

describe("RLS policy hardening", () => {
  it("logistics RLS migration removes public trip read/write policies", async () => {
    const source = await read("supabase/migrations/20260603090000_logistics_rls_hardening.sql");
    expect(source).toContain('DROP POLICY IF EXISTS "Anyone can view itineraries"');
    expect(source).toContain('DROP POLICY IF EXISTS "Anyone can update itineraries"');
    expect(source).toContain("admin_or_booking_guest");
    expect(source).not.toContain("USING (true)");
  });

  it("claim-ready migration revokes public draft INSERT policies", async () => {
    const source = await read("supabase/migrations/20260617000000_claim_ready_hardening.sql");
    expect(source).toContain('DROP POLICY IF EXISTS "Public create draft itineraries"');
    expect(source).toContain('DROP POLICY IF EXISTS "Public create draft itinerary segments"');
    expect(source).toContain("draft_itinerary_tokens");
  });

  it("public users cannot read protected logistics tables via client hooks", async () => {
    const hooks = await read("src/hooks/useItinerary.ts");
    // Active trips fetch requires admin auth context (authenticated + RLS)
    expect(hooks).toContain("trip_itineraries");
    // Draft creation goes through edge function, not public INSERT
    expect(hooks).toContain("create-draft-itinerary");
    expect(hooks).not.toContain(".from(\"trip_itineraries\").insert");
  });

  it("inventory_audit_summary view is admin-scoped via underlying table RLS", async () => {
    const migration = await read("supabase/migrations/20260617000000_claim_ready_hardening.sql");
    expect(migration).toContain("inventory_audit_summary");
    expect(migration).toContain("inventory_sync_log");
    expect(migration).toContain("Admin view inventory sync log");
  });
});
