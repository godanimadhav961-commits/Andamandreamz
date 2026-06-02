import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export type Package = {
  package_id: string;
  package_name: string;
  description: string | null;
  duration_days: number;
  price: number;
  deposit_percentage: number;
  max_capacity: number | null;
  image_url: string | null;
  highlights: string[] | null;
  included_activities: string[] | null;
  available_dates_start: string | null;
  available_dates_end: string | null;
};

export function usePackages() {
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("packages")
        .select("*")
        .eq("is_active", true)
        .order("price", { ascending: true });
      if (error) setError(error.message);
      else setPackages((data ?? []) as unknown as Package[]);
      setLoading(false);
    })();
  }, []);

  return { packages, loading, error };
}

export type IntentResponse = {
  clientSecret: string;
  bookingId: string;
  depositAmount: number;
  totalPrice: number;
  balanceDue: number;
  currency: string;
  packageName: string;
};

export function useCreateIntent() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = useCallback(async (payload: {
    packageId: string;
    guestName: string;
    guestEmail: string;
    guestPhone: string;
    checkInDate: string;
    checkOutDate: string;
    notes?: string;
  }): Promise<IntentResponse | null> => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase.functions.invoke("create-payment-intent", { body: payload });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      return data as IntentResponse;
    } catch (e: any) {
      setError(e?.message ?? "Could not start payment");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { create, loading, error };
}

export async function fetchBooking(bookingId: string) {
  const { data, error } = await supabase.functions.invoke("get-booking", { body: { bookingId } });
  if (error) throw error;
  return data;
}