// deno-lint-ignore-file no-explicit-any
// Supplier inventory sync job — runs internal + external adapters, logs stale inventory
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { InternalSupplierAdapter } from "../_shared/suppliers/internal.ts";
import { MakruzzAdapter } from "../_shared/suppliers/makruzz.ts";
import type { SupplierAdapter } from "../_shared/suppliers/types.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const adapters: SupplierAdapter[] = [
    new InternalSupplierAdapter(supabase),
    new MakruzzAdapter(),
  ];

  const today = new Date().toISOString().slice(0, 10);
  const results: Record<string, unknown>[] = [];

  for (const adapter of adapters) {
    const errors: string[] = [];
    let synced = 0;
    let stale = 0;

    try {
      const healthy = await adapter.healthCheck();
      if (!healthy && adapter.name !== "internal") {
        errors.push(`${adapter.name} health check failed — skipping`);
        continue;
      }

      for (const resourceType of adapter.resourceTypes) {
        const availability = await adapter.fetchAvailability(resourceType, today);
        for (const item of availability) {
          if (resourceType === "ferry") {
            const { error } = await supabase
              .from("ferry_schedules")
              .update({ available_seats: item.availableUnits, updated_at: new Date().toISOString() })
              .eq("ferry_schedule_id", item.resourceId);
            if (!error) synced++;
            else errors.push(error.message);
          } else if (resourceType === "cab") {
            const { error } = await supabase
              .from("cab_availability")
              .update({ available_seats: item.availableUnits, updated_at: new Date().toISOString() })
              .eq("availability_id", item.resourceId);
            if (!error) synced++;
            else errors.push(error.message);
          } else if (resourceType === "hotel") {
            const { error } = await supabase
              .from("hotel_room_slots")
              .update({ available_rooms: item.availableUnits, updated_at: new Date().toISOString() })
              .eq("slot_id", item.resourceId);
            if (!error) synced++;
            else errors.push(error.message);
          }
        }
      }

      const { data: staleRows } = await supabase
        .from("inventory_audit_summary")
        .select("resource_id")
        .eq("is_stale", true);
      stale = staleRows?.length ?? 0;
    } catch (e: any) {
      errors.push(e?.message ?? "sync error");
    }

    await supabase.from("inventory_sync_log").insert({
      supplier: adapter.name,
      resource_type: adapter.resourceTypes.join(","),
      synced_count: synced,
      stale_count: stale,
      errors,
    });

    results.push({ supplier: adapter.name, synced, stale, errors });
  }

  return new Response(JSON.stringify({ syncedAt: new Date().toISOString(), results }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
