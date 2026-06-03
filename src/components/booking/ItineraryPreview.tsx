import { useRef } from "react";
import { motion } from "framer-motion";
import { Ship, Hotel, Car, Waves, MapPin, Clock, AlertCircle, FileDown } from "lucide-react";
import type { GeneratedItinerary, ItinerarySegment } from "@/lib/itineraryEngine";
import { usePdfExport } from "@/hooks/usePdfExport";
import { Button } from "@/components/ui/button";

interface ItineraryPreviewProps {
  itinerary: GeneratedItinerary;
  bookingId?: string;
  travelerName?: string;
}

const ISLAND_LABELS: Record<string, string> = {
  PB: "Port Blair",
  HL: "Havelock Island",
  NL: "Neil Island",
};

const SEGMENT_CONFIG: Record<
  string,
  { icon: typeof Ship; color: string; bg: string }
> = {
  ferry: { icon: Ship, color: "hsl(var(--ocean-teal))", bg: "hsla(var(--ocean-teal) / 0.1)" },
  hotel_checkin: { icon: Hotel, color: "hsl(var(--coral))", bg: "hsla(var(--coral) / 0.1)" },
  cab: { icon: Car, color: "hsl(var(--gold))", bg: "hsla(var(--gold) / 0.1)" },
  activity: { icon: Waves, color: "hsl(var(--ocean-light))", bg: "hsla(var(--ocean-light) / 0.1)" },
  custom: { icon: MapPin, color: "hsl(var(--muted-foreground))", bg: "hsl(var(--muted))" },
};

function formatTime(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
  } catch {
    return "";
  }
}

function formatDate(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  } catch {
    return "";
  }
}

function groupSegmentsByDay(segments: ItinerarySegment[]) {
  const days: Record<string, ItinerarySegment[]> = {};
  segments.forEach((seg) => {
    const dayKey = seg.start_time.slice(0, 10);
    if (!days[dayKey]) days[dayKey] = [];
    days[dayKey].push(seg);
  });
  // Sort days
  const sortedKeys = Object.keys(days).sort();
  return sortedKeys.map((key, idx) => ({
    dayNumber: idx + 1,
    date: key,
    segments: days[key].sort((a, b) => a.sort_order - b.sort_order),
  }));
}

function SegmentCard({ segment, index }: { segment: ItinerarySegment; index: number }) {
  const config = SEGMENT_CONFIG[segment.segment_type] || SEGMENT_CONFIG.custom;
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="flex gap-3 items-start"
    >
      {/* Timeline dot */}
      <div className="flex flex-col items-center flex-shrink-0 pt-1">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center"
          style={{ background: config.bg, color: config.color }}
        >
          <Icon size={14} />
        </div>
        <div className="w-px flex-1 min-h-[20px]" style={{ background: "hsl(var(--border))" }} />
      </div>

      {/* Content */}
      <div
        className="flex-1 rounded-xl p-3 mb-2 border"
        style={{ background: "hsl(var(--card))", borderColor: "hsl(var(--border))" }}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-display font-semibold text-sm" style={{ color: "hsl(var(--foreground))" }}>
              {segment.details.title}
            </p>
            {segment.details.description && (
              <p className="text-xs mt-0.5" style={{ color: "hsl(var(--muted-foreground))" }}>
                {segment.details.description}
              </p>
            )}
            {segment.segment_type === "ferry" && (
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: config.bg, color: config.color }}>
                  {ISLAND_LABELS[segment.origin_island_code] || segment.origin_island_code} → {ISLAND_LABELS[segment.destination_island_code] || segment.destination_island_code}
                </span>
              </div>
            )}
          </div>
          {segment.details.price != null && segment.details.price > 0 && (
            <span className="text-xs font-semibold whitespace-nowrap" style={{ color: "hsl(var(--coral))" }}>
              ₹{segment.details.price.toLocaleString("en-IN")}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 mt-2">
          <div className="flex items-center gap-1 text-xs" style={{ color: "hsl(var(--muted-foreground))" }}>
            <Clock size={10} />
            <span>{formatTime(segment.start_time)} – {formatTime(segment.end_time)}</span>
          </div>
          {segment.details.operator_name && (
            <span className="text-xs" style={{ color: "hsl(var(--muted-foreground))" }}>
              • {segment.details.operator_name}
            </span>
          )}
        </div>

        {segment.details.warning && (
          <div className="flex items-center gap-1.5 mt-2 text-xs font-medium" style={{ color: "hsl(var(--destructive))" }}>
            <AlertCircle size={12} />
            <span>{segment.details.warning}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

const ITINERARY_PRINT_ID = "andaman-itinerary-print-target";

export default function ItineraryPreview({ itinerary, bookingId, travelerName }: ItineraryPreviewProps) {
  const days = groupSegmentsByDay(itinerary.segments);
  const { exportPdf, exporting } = usePdfExport();
  const _ref = useRef<HTMLDivElement>(null);

  return (
    <div className="space-y-4">
      {/* PDF Export button */}
      <div className="flex justify-end">
        <Button
          size="sm"
          variant="outline"
          onClick={() => exportPdf(ITINERARY_PRINT_ID, { bookingId, travelerName })}
          disabled={exporting}
          className="text-xs gap-1.5"
        >
          <FileDown size={14} />
          {exporting ? "Generating PDF…" : "Export PDF"}
        </Button>
      </div>

      {/* Printable content target */}
      <div id={ITINERARY_PRINT_ID} ref={_ref} className="space-y-6 bg-white dark:bg-card p-4 rounded-xl">
        {days.map((day) => (
          <motion.div
            key={day.date}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: day.dayNumber * 0.1 }}
          >
            {/* Day Header */}
            <div className="flex items-center gap-3 mb-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center font-display font-bold text-sm text-white"
                style={{ background: "var(--gradient-ocean)" }}
              >
                D{day.dayNumber}
              </div>
              <div>
                <p className="font-display font-semibold text-sm" style={{ color: "hsl(var(--foreground))" }}>
                  Day {day.dayNumber}
                </p>
                <p className="text-xs" style={{ color: "hsl(var(--muted-foreground))" }}>
                  {formatDate(day.date)}
                </p>
              </div>
            </div>

            {/* Segments */}
            <div className="ml-2">
              {day.segments.map((seg, idx) => (
                <SegmentCard key={`${seg.sort_order}-${idx}`} segment={seg} index={idx} />
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
