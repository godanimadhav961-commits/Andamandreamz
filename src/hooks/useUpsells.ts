import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { ItineraryInput } from "@/lib/itineraryEngine";

export type UpsellOffer = {
  offer_id: string;
  offer_name: string;
  description: string | null;
  price: number;
  category: string;
  is_active: boolean;
};

type UpsellTriggerContext = {
  hotelTier?: string;
  islands?: string[];
  activities?: string[];
  travelerCount?: number;
  totalPrice?: number;
};

const HIGH_INTENT_RULES: { check: (ctx: UpsellTriggerContext) => boolean; categories: string[] }[] = [
  {
    check: (ctx) => ctx.hotelTier === "5-star" || ctx.hotelTier === "boutique",
    categories: ["room_upgrade", "vip_lounge"],
  },
  {
    check: (ctx) => (ctx.islands?.length ?? 0) >= 2,
    categories: ["ferry_upgrade", "vip_lounge"],
  },
  {
    check: (ctx) => ctx.activities?.includes("scuba") || ctx.activities?.includes("snorkeling"),
    categories: ["activity"],
  },
  {
    check: (ctx) => (ctx.travelerCount ?? 0) <= 2,
    categories: ["activity", "room_upgrade"],
  },
  {
    check: (ctx) => (ctx.totalPrice ?? 0) > 50000,
    categories: ["vip_lounge", "ferry_upgrade", "room_upgrade", "activity"],
  },
];

export function useUpsells(context?: UpsellTriggerContext) {
  const [offers, setOffers] = useState<UpsellOffer[]>([]);
  const [triggered, setTriggered] = useState<UpsellOffer[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    supabase
      .from("upsell_offers")
      .select("*")
      .eq("is_active", true)
      .then(({ data }) => {
        const all = (data ?? []) as UpsellOffer[];
        setOffers(all);

        if (context) {
          const matchedCategories = new Set<string>();
          for (const rule of HIGH_INTENT_RULES) {
            if (rule.check(context)) {
              rule.categories.forEach((c) => matchedCategories.add(c));
            }
          }
          setTriggered(all.filter((o) => matchedCategories.has(o.category)));
        } else {
          setTriggered(all);
        }
        setLoading(false);
      });
  }, []);

  const toggle = useCallback((offerId: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(offerId)) next.delete(offerId);
      else next.add(offerId);
      return next;
    });
  }, []);

  const selectedOffers = offers.filter((o) => selected.has(o.offer_id));
  const upsellTotal = selectedOffers.reduce((s, o) => s + o.price, 0);

  return {
    offers,
    triggered,
    selected,
    selectedOffers,
    upsellTotal,
    loading,
    toggle,
  };
}
