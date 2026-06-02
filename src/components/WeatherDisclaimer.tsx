import { AlertTriangle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "banner" | "card" | "compact";

interface WeatherDisclaimerProps {
  variant?: Variant;
  className?: string;
}

const DISCLAIMER_TEXT = {
  heading: "Weather & Ferry Interruption Notice",
  body: [
    "Ferry schedules are subject to sea weather conditions, coast guard regulations, and port clearance authority decisions beyond our control.",
    "Andaman Fiesta acts as a booking facilitator and is not legally liable for delays, cancellations, or missed connections resulting from third-party transport disruptions.",
    "Any auxiliary modifications (hotel dates, cab sync adjustments) arising from weather delays are handled on a best-effort operational basis, subject to availability.",
  ],
  legal: "By proceeding with this booking, you acknowledge and accept these operational conditions.",
};

export default function WeatherDisclaimer({ variant = "card", className }: WeatherDisclaimerProps) {
  if (variant === "compact") {
    return (
      <div className={cn("flex items-start gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2", className)}>
        <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0 mt-0.5 text-amber-600" />
        <span>
          <strong>Note:</strong> Ferry schedules are subject to weather and coast guard conditions. We act as a facilitator and are not liable for third-party transport disruptions.
        </span>
      </div>
    );
  }

  if (variant === "banner") {
    return (
      <div className={cn("w-full bg-amber-50 border-y border-amber-200 px-4 py-2", className)}>
        <div className="max-w-4xl mx-auto flex items-start gap-2">
          <Info className="h-4 w-4 flex-shrink-0 mt-0.5 text-amber-600" />
          <p className="text-xs text-amber-800">
            <strong className="font-semibold">Operational Notice:</strong>{" "}
            Ferry schedules are subject to sea weather, coast guard orders, and port authority decisions.
            Andaman Fiesta is a booking facilitator and is not liable for third-party transport disruptions.
            Best-effort adjustments will be made to your itinerary in the event of delays.
          </p>
        </div>
      </div>
    );
  }

  // Default: card variant (used in checkout review)
  return (
    <div className={cn("rounded-xl border border-amber-200 bg-amber-50/60 p-4 space-y-3", className)}>
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 text-amber-600 flex-shrink-0" />
        <h3 className="font-semibold text-amber-900 text-sm">{DISCLAIMER_TEXT.heading}</h3>
      </div>
      <ul className="space-y-1.5 pl-5 list-disc">
        {DISCLAIMER_TEXT.body.map((line, i) => (
          <li key={i} className="text-xs text-amber-800 leading-relaxed">{line}</li>
        ))}
      </ul>
      <p className="text-xs text-amber-900 font-medium border-t border-amber-200 pt-2">{DISCLAIMER_TEXT.legal}</p>
    </div>
  );
}

export { DISCLAIMER_TEXT };
