import { useEffect, useState } from "react";
import { loadStripe, type Stripe } from "@stripe/stripe-js";
import { supabase } from "@/integrations/supabase/client";

let stripePromise: Promise<Stripe | null> | null = null;

export function useStripePromise() {
  const [promise, setPromise] = useState<Promise<Stripe | null> | null>(stripePromise);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (stripePromise) return;
    (async () => {
      try {
        const { data, error } = await supabase.functions.invoke("get-stripe-config");
        if (error) throw error;
        const key = (data as any)?.publishableKey;
        if (!key) throw new Error("Stripe key not configured");
        stripePromise = loadStripe(key);
        setPromise(stripePromise);
      } catch (e: any) {
        setError(e?.message ?? "Could not load Stripe");
      }
    })();
  }, []);

  return { stripePromise: promise, error };
}

export const formatINR = (amount: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);