import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import type { SupplierAdapter, SupplierAvailability, SupplierResourceType } from "./types.ts";

/** Reads inventory from internal Supabase tables (seeded / admin-managed data). */
export class InternalSupplierAdapter implements SupplierAdapter {
  readonly name = "internal";
  readonly resourceTypes: SupplierResourceType[] = ["ferry", "hotel", "cab", "activity"];

  constructor(private supabase: SupabaseClient) {}

  async healthCheck(): Promise<boolean> {
    const { error } = await this.supabase.from("islands").select("island_id").limit(1);
    return !error;
  }

  async fetchAvailability(resourceType: SupplierResourceType, date: string): Promise<SupplierAvailability[]> {
    const results: SupplierAvailability[] = [];

    if (resourceType === "ferry") {
      const { data } = await this.supabase
        .from("ferry_schedules")
        .select("ferry_schedule_id, available_seats, base_price")
        .eq("is_active", true);
      for (const row of data ?? []) {
        results.push({
          resourceId: row.ferry_schedule_id,
          resourceType: "ferry",
          availableUnits: row.available_seats ?? 0,
          pricePerUnit: Number(row.base_price ?? 0),
          currency: "INR",
          validFrom: date,
          validUntil: date,
        });
      }
    }

    if (resourceType === "cab") {
      const { data } = await this.supabase
        .from("cab_availability")
        .select("availability_id, available_seats, price_per_trip");
      for (const row of data ?? []) {
        results.push({
          resourceId: row.availability_id,
          resourceType: "cab",
          availableUnits: row.available_seats ?? 0,
          pricePerUnit: Number(row.price_per_trip ?? 0),
          currency: "INR",
          validFrom: date,
          validUntil: date,
        });
      }
    }

    if (resourceType === "hotel") {
      const { data } = await this.supabase
        .from("hotel_room_slots")
        .select("slot_id, available_rooms, price_per_night");
      for (const row of data ?? []) {
        results.push({
          resourceId: row.slot_id,
          resourceType: "hotel",
          availableUnits: row.available_rooms ?? 0,
          pricePerUnit: Number(row.price_per_night ?? 0),
          currency: "INR",
          validFrom: date,
          validUntil: date,
        });
      }
    }

    return results;
  }
}
