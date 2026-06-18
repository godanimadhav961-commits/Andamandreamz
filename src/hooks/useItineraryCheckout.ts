import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { GeneratedItinerary } from "@/lib/itineraryEngine";
import type { PaymentProvider } from "@/config/paymentConfig";

type CheckoutInput = {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  notes?: string;
  upsellOfferIds?: string[];
  depositMode?: boolean;
  termsAccepted?: boolean;
  termsAcceptedAt?: string;
  acceptedIp?: string;
  paymentProvider?: PaymentProvider;
};

export type CheckoutResult = {
  provider: PaymentProvider;
  clientSecret?: string | null;
  paymentUrl?: string | null;
  orderId?: string | null;
  razorpayKeyId?: string | null;
  bookingId: string;
  itineraryId: string;
  depositAmount: number;
  totalPrice: number;
  balanceDue: number;
  currency: string;
};

export function useItineraryCheckout(itinerary: GeneratedItinerary | null) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createCheckout = useCallback(
    async (input: CheckoutInput): Promise<CheckoutResult | null> => {
      if (!itinerary) {
        setError("No itinerary provided");
        return null;
      }
      setLoading(true);
      setError(null);
      try {
        const { data, error: fnError } = await supabase.functions.invoke(
          "create-itinerary-checkout",
          {
            body: {
              guestName: input.guestName,
              guestEmail: input.guestEmail,
              guestPhone: input.guestPhone,
              startDate: itinerary.start_date,
              endDate: itinerary.end_date,
              travelerCount: itinerary.traveler_count,
              hotelTier: itinerary.hotel_tier,
              totalPrice: itinerary.total_price,
              segments: itinerary.segments,
              upsellOfferIds: input.upsellOfferIds ?? [],
              depositMode: input.depositMode ?? true,
              notes: input.notes,
              termsAccepted: input.termsAccepted ?? false,
              termsAcceptedAt: input.termsAcceptedAt,
              acceptedIp: input.acceptedIp,
              paymentProvider: input.paymentProvider ?? "stripe",
            },
          },
        );
        if (fnError || data?.error) {
          throw new Error(data?.error ?? fnError?.message ?? "Checkout failed");
        }
        return data as CheckoutResult;
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : "Checkout failed";
        setError(msg);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [itinerary],
  );

  return { createCheckout, loading, error };
}
