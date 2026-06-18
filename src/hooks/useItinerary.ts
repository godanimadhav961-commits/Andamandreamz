import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { GeneratedItinerary, ItineraryInput } from "@/lib/itineraryEngine";

export type SavedItinerary = {
  itinerary_id: string;
  status: string;
  total_price: number;
  start_date: string;
  end_date: string;
  draftToken?: string;
};

export function useSaveItinerary() {
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [draftToken, setDraftToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const saveToSupabase = useCallback(
    async (_input: ItineraryInput, itinerary: GeneratedItinerary): Promise<string | null> => {
      setSaving(true);
      setError(null);
      try {
        const { data, error: fnError } = await supabase.functions.invoke("create-draft-itinerary", {
          body: {
            startDate: itinerary.start_date,
            endDate: itinerary.end_date,
            travelerCount: itinerary.traveler_count,
            hotelTier: itinerary.hotel_tier,
            totalPrice: itinerary.total_price,
            segments: itinerary.segments,
          },
        });
        if (fnError || data?.error) {
          throw new Error(data?.error ?? fnError?.message ?? "Failed to save draft");
        }
        setSavedId(data.itineraryId);
        setDraftToken(data.draftToken);
        return data.itineraryId;
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : "Unknown error";
        setError(msg);
        return null;
      } finally {
        setSaving(false);
      }
    },
    [],
  );

  return { saveToSupabase, saving, savedId, draftToken, error };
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
      appliedBy?: string;
      severity?: string;
    }) => {
      const { data, error } = await supabase.rpc("apply_schedule_override", {
        p_resource_type: "ferry",
        p_resource_id: params.ferryScheduleId,
        p_override_date: params.overrideDate,
        p_new_start: params.newDeparture,
        p_new_end: params.newArrival,
        p_reason: params.reason,
        p_is_manual_exception: params.isManualException ?? false,
        p_applied_by: params.appliedBy ?? null,
        p_severity: params.severity ?? "info",
      });
      if (error) throw error;
      return data;
    },
    [],
  );

  const previewOverride = useCallback(
    async (params: {
      resourceType: string;
      resourceId: string;
      overrideDate: string;
      newStart: string;
      newEnd: string;
    }) => {
      const { data, error } = await supabase.rpc("preview_schedule_override", {
        p_resource_type: params.resourceType,
        p_resource_id: params.resourceId,
        p_override_date: params.overrideDate,
        p_new_start: params.newStart,
        p_new_end: params.newEnd,
      });
      if (error) throw error;
      return data;
    },
    [],
  );

  return { overrides, loading, fetch, applyFerryOverride, previewOverride };
}

export function useInventoryAudit() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from("inventory_audit_summary").select("*");
    setRows(data ?? []);
    setLoading(false);
  }, []);

  return { rows, loading, fetch };
}
