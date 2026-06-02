import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Plus, Check, Loader2, Ship, Hotel, Car, Waves } from "lucide-react";
import { useUpsells } from "@/hooks/useUpsells";
import type { ItineraryInput } from "@/lib/itineraryEngine";

const CATEGORY_CONFIG: Record<string, { icon: typeof Ship; label: string; color: string }> = {
  ferry_upgrade: { icon: Ship, label: "Ferry Upgrade", color: "hsl(186,62%,42%)" },
  room_upgrade:  { icon: Hotel, label: "Room Upgrade", color: "hsl(14,85%,62%)" },
  activity:      { icon: Waves, label: "Activity", color: "hsl(200,70%,50%)" },
  vip_lounge:    { icon: Car,   label: "VIP Service", color: "hsl(45,90%,55%)" },
};

interface UpsellPanelProps {
  context?: {
    hotelTier?: string;
    islands?: string[];
    activities?: string[];
    travelerCount?: number;
    totalPrice?: number;
  };
  onSelectionChange?: (selectedIds: string[], upsellTotal: number) => void;
}

export default function UpsellPanel({ context, onSelectionChange }: UpsellPanelProps) {
  const { triggered, selected, upsellTotal, loading, toggle } = useUpsells(context);

  const handleToggle = (offerId: string) => {
    toggle(offerId);
    const next = new Set(selected);
    if (next.has(offerId)) next.delete(offerId); else next.add(offerId);
    const selectedOffers = triggered.filter((o) => next.has(o.offer_id));
    const total = selectedOffers.reduce((s, o) => s + o.price, 0);
    onSelectionChange?.(Array.from(next), total);
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground text-sm py-4">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading premium add-ons…
      </div>
    );
  }

  if (triggered.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-amber-500" />
        <span className="text-sm font-semibold text-foreground">Recommended Add-ons</span>
        <span className="text-xs text-muted-foreground ml-auto">Based on your trip</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <AnimatePresence>
          {triggered.map((offer, i) => {
            const isSelected = selected.has(offer.offer_id);
            const cfg = CATEGORY_CONFIG[offer.category] ?? CATEGORY_CONFIG.activity;
            const Icon = cfg.icon;

            return (
              <motion.button
                key={offer.offer_id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                onClick={() => handleToggle(offer.offer_id)}
                className="relative flex items-start gap-3 p-3 rounded-xl border-2 text-left transition-all duration-200 hover:shadow-md"
                style={{
                  borderColor: isSelected ? cfg.color : "hsl(var(--border))",
                  background: isSelected ? `${cfg.color}12` : "hsl(var(--card))",
                }}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{ background: `${cfg.color}20`, color: cfg.color }}
                >
                  <Icon size={14} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold leading-tight">{offer.offer_name}</p>
                  {offer.description && (
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{offer.description}</p>
                  )}
                  <p className="text-sm font-bold mt-1" style={{ color: cfg.color }}>
                    +₹{offer.price.toLocaleString("en-IN")}
                  </p>
                </div>
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-all"
                  style={{
                    background: isSelected ? cfg.color : "hsl(var(--muted))",
                    color: isSelected ? "white" : "hsl(var(--muted-foreground))",
                  }}
                >
                  {isSelected ? <Check size={10} /> : <Plus size={10} />}
                </div>
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>

      {upsellTotal > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center justify-between p-3 rounded-xl"
          style={{ background: "hsla(var(--ocean-teal) / 0.1)", border: "1px solid hsla(var(--ocean-teal) / 0.3)" }}
        >
          <span className="text-sm font-medium" style={{ color: "hsl(var(--ocean-teal))" }}>
            Add-ons selected
          </span>
          <span className="text-sm font-bold" style={{ color: "hsl(var(--ocean-teal))" }}>
            +₹{upsellTotal.toLocaleString("en-IN")}
          </span>
        </motion.div>
      )}
    </div>
  );
}
