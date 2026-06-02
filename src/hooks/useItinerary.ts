import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { GeneratedItinerary, ItineraryInput } from "@/lib/itineraryEngine";

export type SavedItinerary = {
  itinerary_id: string;
  status: string;
  total_price: number;
  start_date: string;
  end_date: string;
};

export function useSaveItinerary() {
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const saveToSupabase = useCallback(
    async (input: ItineraryInput, itinerary: GeneratedItinerary): Promise<string | null> => {
      setSaving(true);
      setError(null);
      try {
        const { data: islands } = await supabase.from("islands").select("island_id, code");
        const codeToId: Record<string, string> = {};
        if (islands) islands.forEach((i) => (codeToId[i.code] = i.island_id));

        const { data: itin, error: itinErr } = await supabase
          .from("trip_itineraries")
          .insert({
            start_date: itinerary.start_date,
            end_date: itinerary.end_date,
            traveler_count: itinerary.traveler_count,
            hotel_tier: itinerary.hotel_tier,
            status: "draft",
            total_price: itinerary.total_price,
          })
          .select()
          .single();

        if (itinErr || !itin) throw new Error(itinErr?.message ?? "Failed to save itinerary");

        const segmentRows = itinerary.segments.map((seg) => ({
          itinerary_id: itin.itinerary_id,
          segment_type: seg.segment_type,
          origin_island_id: codeToId[seg.origin_island_code] ?? null,
          destination_island_id: codeToId[seg.destination_island_code] ?? null,
          start_time: seg.start_time,
          end_time: seg.end_time,
          details: seg.details as Record<string, unknown>,
          sort_order: seg.sort_order,
        }));

        const { error: segErr } = await supabase
          .from("itinerary_segments")
          .insert(segmentRows);
        if (segErr) console.warn("segments insert error (non-fatal)", segErr);

        setSavedId(itin.itinerary_id);
        return itin.itinerary_id;
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : "Unknown error";
        setError(msg);
        return null;
      } finally {
        setSaving(false);
      }
    },
    []
  );

  return { saveToSupabase, saving, savedId, error };
}

export function useActiveTrips() {
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async (filter?: { date?: string; status?: string }) => {
    setLoading(true);
    try {
      let query = supabase
        .from("trip_itineraries")
        .select(`
          *,
          bookings(booking_id, guest_name, guest_email, guest_phone, booking_status, payment_status, deposit_paid_amount, balance_due),
          itinerary_segments(*),
          inventory_reservations(reservation_id, resource_type, status, hold_expires_at),
          traveler_alerts(alert_id, alert_type, message, severity, is_read)
        `)
        .neq("status", "cancelled")
        .order("start_date", { ascending: true });

      if (filter?.status) query = query.eq("status", filter.status);
      if (filter?.date) {
        query = query.gte("start_date", filter.date).lte("end_date", filter.date);
      }

      const { data, error } = await query;
      if (error) throw error;
      setTrips(data ?? []);
    } catch (e) {
      console.error("useActiveTrips fetch error", e);
    } finally {
      setLoading(false);
    }
  }, []);

  return { trips, loading, fetch };
}

export function useFerrySchedules() {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("ferry_schedules")
      .select(`*, ferry_services(*), routes(*, islands!routes_origin_island_id_fkey(name,code), dest:islands!routes_destination_island_id_fkey(name,code))`)
      .eq("is_active", true);
    setSchedules(data ?? []);
    setLoading(false);
  }, []);

  return { schedules, loading, fetch };
}

export function useScheduleOverrides(date?: string) {
  const [overrides, setOverrides] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from("schedule_overrides")
      .select("*")
      .order("created_at", { ascending: false });
    if (date) query = query.eq("override_date", date);
    const { data } = await query;
    setOverrides(data ?? []);
    setLoading(false);
  }, [date]);

  const applyFerryOverride = useCallback(
    async (params: {
      ferryScheduleId: string;
      overrideDate: string;
      newDeparture: string;
      newArrival: string;
      reason: string;
      isManualException?: boolean;
    }) => {
      const { data, error } = await supabase.rpc("apply_ferry_override", {
        p_ferry_schedule_id: params.ferryScheduleId,
        p_override_date: params.overrideDate,
        p_new_departure: params.newDeparture,
        p_new_arrival: params.newArrival,
        p_reason: params.reason,
        p_is_manual_exception: params.isManualException ?? false,
      });
      if (error) throw error;
      return data;
    },
    []
  );

  return { overrides, loading, fetch, applyFerryOverride };
}
