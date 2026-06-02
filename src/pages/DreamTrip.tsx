import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  AlertCircle,
  Calendar,
  Users,
  Loader2,
  Sparkles,
  Save,
  CreditCard,
  MapPin,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import SEOHelmet from "@/components/SEOHelmet";
import ItineraryPreview from "@/components/booking/ItineraryPreview";
import {
  generateItinerary,
  type ItineraryInput,
  type GeneratedItinerary,
} from "@/lib/itineraryEngine";
import { useSaveItinerary } from "@/hooks/useItinerary";

const TOTAL_STEPS = 5;
const STEP_LABELS = ["Islands", "Dates", "Activities", "Preview", "Confirm"];

const islands = [
  {
    id: "port-blair",
    label: "Port Blair",
    emoji: "🏛️",
    desc: "Gateway to the Andamans",
    enabled: true,
  },
  {
    id: "havelock",
    label: "Havelock Island",
    emoji: "🏝️",
    desc: "Home of Radhanagar Beach",
    enabled: true,
  },
  {
    id: "neil",
    label: "Neil Island",
    emoji: "🌺",
    desc: "The Vegetable Bowl",
    enabled: true,
  },
  {
    id: "baratang",
    label: "Baratang Island",
    emoji: "🌿",
    desc: "Limestone caves & mangroves",
    enabled: false,
  },
  {
    id: "diglipur",
    label: "Diglipur",
    emoji: "🗻",
    desc: "Saddle Peak & turtle nesting",
    enabled: false,
  },
  {
    id: "ross",
    label: "Ross Island",
    emoji: "🏚️",
    desc: "Colonial-era heritage",
    enabled: false,
  },
];

const activities = [
  { id: "scuba", label: "Scuba Diving", emoji: "🤿" },
  { id: "snorkeling", label: "Snorkeling", emoji: "🐚" },
  { id: "kayaking", label: "Kayaking", emoji: "🚣" },
  { id: "jungle-trek", label: "Jungle Trekking", emoji: "🌿" },
  { id: "glass-boat", label: "Glass Bottom Boat", emoji: "🚢" },
  { id: "sport-fishing", label: "Sport Fishing", emoji: "🎣" },
  { id: "sunset-cruise", label: "Sunset Cruise", emoji: "🌅" },
  { id: "beach-dinner", label: "Private Beach Dinner", emoji: "🍽️" },
  { id: "island-hop", label: "Island Hopping", emoji: "🏄" },
  { id: "marine-tour", label: "Marine Life Tours", emoji: "🐢" },
];

const hotelTiers = [
  {
    id: "3-star" as const,
    label: "3-Star Comfort",
    desc: "Clean, comfortable stays with essential amenities.",
    icon: "⭐⭐⭐",
  },
  {
    id: "4-star" as const,
    label: "4-Star Premium",
    desc: "Upscale resorts with pools and spa facilities.",
    icon: "⭐⭐⭐⭐",
  },
  {
    id: "5-star" as const,
    label: "5-Star Luxury",
    desc: "World-class resorts with private beach access.",
    icon: "⭐⭐⭐⭐⭐",
  },
  {
    id: "boutique" as const,
    label: "Boutique Villa",
    desc: "Exclusive private villas immersed in nature.",
    icon: "🏡",
  },
];

interface FormData {
  islands: string[];
  startDate: string;
  endDate: string;
  travelerCount: number;
  hotelTier: "3-star" | "4-star" | "5-star" | "boutique" | "";
  activities: string[];
}

type FieldErrors = Partial<
  Record<
    "islands" | "startDate" | "endDate" | "hotelTier" | "activities",
    string
  >
>;

const stepVariants = {
  enter: (dir: number) => ({ opacity: 0, x: dir > 0 ? 60 : -60 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir > 0 ? -60 : 60 }),
};

export default function DreamTrip() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formData, setFormData] = useState<FormData>({
    islands: [],
    startDate: "",
    endDate: "",
    travelerCount: 2,
    hotelTier: "",
    activities: [],
  });

  // Itinerary generation state
  const [itinerary, setItinerary] = useState<GeneratedItinerary | null>(null);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [draftSaved, setDraftSaved] = useState(false);
  const { saveToSupabase, saving: savingToDb } = useSaveItinerary();

  const today = new Date().toISOString().slice(0, 10);

  const tripDays =
    formData.startDate && formData.endDate
      ? Math.ceil(
          (new Date(formData.endDate).getTime() -
            new Date(formData.startDate).getTime()) /
            (1000 * 60 * 60 * 24)
        ) + 1
      : 0;

  const validateStep = (s: number): FieldErrors => {
    const e: FieldErrors = {};
    if (s === 1 && formData.islands.length === 0)
      e.islands = "Please select at least one island.";
    if (s === 2) {
      if (!formData.startDate) e.startDate = "Start date is required.";
      if (!formData.endDate) e.endDate = "End date is required.";
      else if (formData.endDate < formData.startDate)
        e.endDate = "End date must be after start date.";
      else if (tripDays < 3)
        e.endDate = "Trip must be at least 3 days.";
      if (!formData.hotelTier) e.hotelTier = "Please choose a hotel tier.";
    }
    if (s === 3 && formData.activities.length === 0)
      e.activities = "Pick at least one activity.";
    return e;
  };

  const handleGenerateItinerary = useCallback(async () => {
    setGenerating(true);
    setGenError(null);
    try {
      const input: ItineraryInput = {
        islands: formData.islands,
        startDate: formData.startDate,
        endDate: formData.endDate,
        travelerCount: formData.travelerCount,
        hotelTier: formData.hotelTier as ItineraryInput["hotelTier"],
        activities: formData.activities,
      };
      const result = await generateItinerary(input);
      setItinerary(result);
    } catch (err: any) {
      setGenError(err?.message || "Failed to generate itinerary.");
    } finally {
      setGenerating(false);
    }
  }, [formData]);

  const goNext = async () => {
    if (step === 3) {
      // Validate step 3 then generate itinerary
      const e = validateStep(3);
      setErrors(e);
      if (Object.keys(e).length > 0) return;
      setDirection(1);
      setStep(4);
      setErrors({});
      // Generate after transition
      setTimeout(() => handleGenerateItinerary(), 100);
      return;
    }

    const e = validateStep(step);
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    setDirection(1);
    setStep((s) => Math.min(s + 1, TOTAL_STEPS));
    setErrors({});
  };

  const goBack = () => {
    if (step === 4) {
      // Going back from preview clears the generated itinerary
      setItinerary(null);
      setGenError(null);
    }
    setDirection(-1);
    setStep((s) => Math.max(s - 1, 1));
    setErrors({});
  };

  const toggleIsland = (id: string) => {
    const island = islands.find((i) => i.id === id);
    if (!island?.enabled) return;
    setFormData((f) => ({
      ...f,
      islands: f.islands.includes(id)
        ? f.islands.filter((x) => x !== id)
        : [...f.islands, id],
    }));
    if (errors.islands) setErrors((e) => ({ ...e, islands: undefined }));
  };

  const toggleActivity = (id: string) => {
    setFormData((f) => ({
      ...f,
      activities: f.activities.includes(id)
        ? f.activities.filter((x) => x !== id)
        : [...f.activities, id],
    }));
    if (errors.activities) setErrors((e) => ({ ...e, activities: undefined }));
  };

  const saveDraft = async () => {
    if (!itinerary) return;
    // Always save locally first as fallback
    localStorage.setItem(
      "andaman-draft-itinerary",
      JSON.stringify({ formData, itinerary, savedAt: new Date().toISOString() })
    );
    // Also persist to Supabase so it's accessible from ops dashboard
    const input: ItineraryInput = {
      islands: formData.islands,
      startDate: formData.startDate,
      endDate: formData.endDate,
      travelerCount: formData.travelerCount,
      hotelTier: formData.hotelTier as ItineraryInput["hotelTier"],
      activities: formData.activities,
    };
    await saveToSupabase(input, itinerary);
    setDraftSaved(true);
    setTimeout(() => setDraftSaved(false), 3000);
  };

  const proceedToCheckout = () => {
    if (!itinerary) return;
    navigate("/book", {
      state: {
        itinerary,
        formData,
      },
    });
  };

  return (
    <div
      className="h-screen max-h-screen flex flex-col overflow-hidden bg-background"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <SEOHelmet
        title="Bespoke Trip Builder | Custom Andaman Itinerary | Andaman Fiesta"
        description="Build a fully custom multi-island Andaman itinerary in under 3 minutes. Select islands, dates, activities — get an instant day-by-day plan with real ferry, cab, and hotel scheduling."
        path="/dream-trip"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Trip Builder", path: "/dream-trip" },
        ]}
      />

      {/* Sticky Header */}
      <div
        className="flex-shrink-0 px-6 py-3 flex items-center justify-between z-20"
        style={{
          background: "hsla(var(--ocean-deep) / 0.92)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid hsla(186,62%,52%,0.2)",
        }}
      >
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 transition-all duration-300 hover:opacity-80"
          style={{ color: "hsl(var(--ocean-light))" }}
        >
          <span className="text-2xl">🌊</span>
          <div className="text-left">
            <div className="font-display font-bold text-sm text-white leading-tight">
              Andaman
            </div>
            <div
              className="text-[10px] tracking-[0.2em] uppercase"
              style={{ color: "hsl(var(--ocean-light))" }}
            >
              Trip Builder
            </div>
          </div>
        </button>
        <button
          onClick={() => navigate("/")}
          className="p-2 rounded-full transition-all duration-300 hover:scale-110"
          style={{ color: "hsl(var(--ocean-light))" }}
          aria-label="Close"
        >
          <X size={20} />
        </button>
      </div>

      {/* Sticky Step Indicator */}
      <div className="flex-shrink-0 py-3 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="flex items-center justify-center gap-1 md:gap-2 px-4">
          {STEP_LABELS.map((label, i) => {
            const num = i + 1;
            const isComplete = step > num;
            const isCurrent = step === num;
            return (
              <div key={num} className="flex items-center gap-1 md:gap-2">
                <div className="flex flex-col items-center gap-0.5">
                  <motion.div
                    animate={{ scale: isCurrent ? 1.1 : 1 }}
                    className="w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center font-semibold text-[10px] md:text-xs transition-all duration-500"
                    style={{
                      background: isComplete
                        ? "hsl(var(--ocean-teal))"
                        : isCurrent
                        ? "hsl(var(--coral))"
                        : "hsl(var(--muted))",
                      color:
                        isComplete || isCurrent
                          ? "white"
                          : "hsl(var(--muted-foreground))",
                      boxShadow: isCurrent
                        ? "0 0 20px hsla(14,85%,62%,0.5)"
                        : "none",
                    }}
                  >
                    {isComplete ? <Check size={12} /> : num}
                  </motion.div>
                  <span
                    className="text-[9px] md:text-[10px] font-medium hidden sm:block"
                    style={{
                      color: isCurrent
                        ? "hsl(var(--coral))"
                        : isComplete
                        ? "hsl(var(--ocean-teal))"
                        : "hsl(var(--muted-foreground))",
                    }}
                  >
                    {label}
                  </span>
                </div>
                {num < TOTAL_STEPS && (
                  <div
                    className="w-5 md:w-8 h-0.5 rounded-full transition-all duration-500"
                    style={{
                      background:
                        step > num
                          ? "hsl(var(--ocean-teal))"
                          : "hsl(var(--border))",
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Scrollable Middle */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        <div className="max-w-3xl mx-auto px-4 md:px-6 py-5 md:py-6">
          <div className="text-center mb-4 md:mb-5">
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[10px] font-semibold tracking-[0.3em] uppercase mb-1"
              style={{ color: "hsl(var(--coral))" }}
            >
              Bespoke Itinerary
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="font-display text-xl md:text-3xl font-bold"
              style={{ color: "hsl(var(--ocean-deep))" }}
            >
              Build Your Dream Trip
            </motion.h1>
          </div>

          <div className="overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              {/* STEP 1: Islands */}
              {step === 1 && (
                <motion.div
                  key="step1"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                >
                  <StepCard
                    title="Choose Your Islands"
                    subtitle="Select one or more islands for your itinerary."
                  >
                    <div
                      className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 ${
                        errors.islands
                          ? "p-2 rounded-2xl ring-2 ring-destructive/40"
                          : ""
                      }`}
                    >
                      {islands.map((island) => (
                        <button
                          key={island.id}
                          onClick={() => toggleIsland(island.id)}
                          disabled={!island.enabled}
                          className="relative flex flex-col items-start gap-1 p-4 rounded-2xl border-2 text-left transition-all duration-300 hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                          style={{
                            borderColor:
                              formData.islands.includes(island.id)
                                ? "hsl(var(--ocean-teal))"
                                : "hsl(var(--border))",
                            background: formData.islands.includes(island.id)
                              ? "hsla(var(--ocean-teal) / 0.1)"
                              : "hsl(var(--card))",
                            boxShadow: formData.islands.includes(island.id)
                              ? "0 0 16px hsla(186,62%,42%,0.2)"
                              : "none",
                          }}
                        >
                          <div className="flex items-center gap-2 w-full">
                            <span className="text-2xl">{island.emoji}</span>
                            <div className="flex-1">
                              <span
                                className="font-display font-semibold text-sm leading-tight block"
                                style={{
                                  color: formData.islands.includes(island.id)
                                    ? "hsl(var(--ocean-teal))"
                                    : "hsl(var(--foreground))",
                                }}
                              >
                                {island.label}
                              </span>
                              <span
                                className="text-[11px]"
                                style={{
                                  color: "hsl(var(--muted-foreground))",
                                }}
                              >
                                {island.desc}
                              </span>
                            </div>
                          </div>
                          {!island.enabled && (
                            <span
                              className="absolute top-2 right-2 text-[9px] px-2 py-0.5 rounded-full font-semibold"
                              style={{
                                background: "hsl(var(--muted))",
                                color: "hsl(var(--muted-foreground))",
                              }}
                            >
                              Coming Soon
                            </span>
                          )}
                          {formData.islands.includes(island.id) && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                              style={{
                                background: "hsl(var(--ocean-teal))",
                              }}
                            >
                              <Check size={10} className="text-white" />
                            </motion.div>
                          )}
                        </button>
                      ))}
                    </div>
                    <FieldError message={errors.islands} />
                  </StepCard>
                </motion.div>
              )}

              {/* STEP 2: Dates, Travelers & Hotel */}
              {step === 2 && (
                <motion.div
                  key="step2"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                >
                  <StepCard
                    title="Trip Dates & Preferences"
                    subtitle="When are you travelling and how many in your group?"
                  >
                    <div className="space-y-5">
                      {/* Date pickers */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label
                            className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider mb-1.5"
                            style={{
                              color: "hsl(var(--muted-foreground))",
                            }}
                          >
                            <Calendar size={12} /> Start Date
                          </label>
                          <input
                            type="date"
                            min={today}
                            value={formData.startDate}
                            onChange={(e) => {
                              setFormData((f) => ({
                                ...f,
                                startDate: e.target.value,
                                endDate:
                                  f.endDate && f.endDate < e.target.value
                                    ? ""
                                    : f.endDate,
                              }));
                              if (errors.startDate)
                                setErrors((er) => ({
                                  ...er,
                                  startDate: undefined,
                                }));
                            }}
                            className="w-full px-4 py-3 rounded-xl border text-sm transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ocean-teal))]/50"
                            style={{
                              borderColor: errors.startDate
                                ? "hsl(var(--destructive))"
                                : "hsl(var(--border))",
                              background: "hsl(var(--card))",
                              color: "hsl(var(--foreground))",
                            }}
                          />
                          <FieldError message={errors.startDate} />
                        </div>
                        <div>
                          <label
                            className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider mb-1.5"
                            style={{
                              color: "hsl(var(--muted-foreground))",
                            }}
                          >
                            <Calendar size={12} /> End Date
                          </label>
                          <input
                            type="date"
                            min={formData.startDate || today}
                            value={formData.endDate}
                            onChange={(e) => {
                              setFormData((f) => ({
                                ...f,
                                endDate: e.target.value,
                              }));
                              if (errors.endDate)
                                setErrors((er) => ({
                                  ...er,
                                  endDate: undefined,
                                }));
                            }}
                            className="w-full px-4 py-3 rounded-xl border text-sm transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ocean-teal))]/50"
                            style={{
                              borderColor: errors.endDate
                                ? "hsl(var(--destructive))"
                                : "hsl(var(--border))",
                              background: "hsl(var(--card))",
                              color: "hsl(var(--foreground))",
                            }}
                          />
                          <FieldError message={errors.endDate} />
                        </div>
                      </div>

                      {/* Duration badge */}
                      {tripDays > 0 && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold"
                          style={{
                            background: "hsla(var(--ocean-teal) / 0.1)",
                            color: "hsl(var(--ocean-teal))",
                            border:
                              "1px solid hsla(var(--ocean-teal) / 0.3)",
                          }}
                        >
                          <MapPin size={12} /> {tripDays} day
                          {tripDays !== 1 ? "s" : ""},{" "}
                          {tripDays - 1} night
                          {tripDays - 1 !== 1 ? "s" : ""}
                        </motion.div>
                      )}

                      {/* Traveler count */}
                      <div>
                        <label
                          className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider mb-2"
                          style={{
                            color: "hsl(var(--muted-foreground))",
                          }}
                        >
                          <Users size={12} /> Travellers
                        </label>
                        <div className="flex items-center gap-4">
                          <button
                            onClick={() =>
                              setFormData((f) => ({
                                ...f,
                                travelerCount: Math.max(
                                  1,
                                  f.travelerCount - 1
                                ),
                              }))
                            }
                            className="w-10 h-10 rounded-full border-2 text-lg font-bold transition-all duration-300 hover:border-[hsl(var(--ocean-teal))] hover:text-[hsl(var(--ocean-teal))]"
                            style={{
                              borderColor: "hsl(var(--border))",
                              color: "hsl(var(--foreground))",
                              background: "hsl(var(--card))",
                            }}
                          >
                            −
                          </button>
                          <span
                            className="text-3xl font-display font-bold w-16 text-center tabular-nums"
                            style={{ color: "hsl(var(--foreground))" }}
                          >
                            {formData.travelerCount}
                          </span>
                          <button
                            onClick={() =>
                              setFormData((f) => ({
                                ...f,
                                travelerCount: Math.min(
                                  20,
                                  f.travelerCount + 1
                                ),
                              }))
                            }
                            className="w-10 h-10 rounded-full border-2 text-lg font-bold transition-all duration-300 hover:border-[hsl(var(--ocean-teal))] hover:text-[hsl(var(--ocean-teal))]"
                            style={{
                              borderColor: "hsl(var(--border))",
                              color: "hsl(var(--foreground))",
                              background: "hsl(var(--card))",
                            }}
                          >
                            +
                          </button>
                          <span
                            className="text-xs"
                            style={{
                              color: "hsl(var(--muted-foreground))",
                            }}
                          >
                            {formData.travelerCount === 1
                              ? "Solo adventurer"
                              : formData.travelerCount === 2
                              ? "Just the two of you"
                              : `${formData.travelerCount} travellers`}
                          </span>
                        </div>
                      </div>

                      {/* Hotel tier */}
                      <div>
                        <label
                          className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider mb-2"
                          style={{
                            color: "hsl(var(--muted-foreground))",
                          }}
                        >
                          Hotel Comfort Level
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {hotelTiers.map((tier) => (
                            <button
                              key={tier.id}
                              onClick={() => {
                                setFormData((f) => ({
                                  ...f,
                                  hotelTier: tier.id,
                                }));
                                if (errors.hotelTier)
                                  setErrors((e) => ({
                                    ...e,
                                    hotelTier: undefined,
                                  }));
                              }}
                              className="w-full text-left p-3 rounded-xl border-2 transition-all duration-300 hover:shadow-md"
                              style={{
                                borderColor:
                                  formData.hotelTier === tier.id
                                    ? "hsl(var(--ocean-teal))"
                                    : errors.hotelTier
                                    ? "hsl(var(--destructive))"
                                    : "hsl(var(--border))",
                                background:
                                  formData.hotelTier === tier.id
                                    ? "hsla(var(--ocean-teal) / 0.08)"
                                    : "hsl(var(--card))",
                                boxShadow:
                                  formData.hotelTier === tier.id
                                    ? "0 0 16px hsla(186,62%,42%,0.2)"
                                    : "none",
                              }}
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-base">
                                  {tier.icon}
                                </span>
                                <div className="flex-1">
                                  <div
                                    className="font-display font-semibold text-sm"
                                    style={{
                                      color: "hsl(var(--foreground))",
                                    }}
                                  >
                                    {tier.label}
                                  </div>
                                  <div
                                    className="text-[11px] mt-0.5"
                                    style={{
                                      color:
                                        "hsl(var(--muted-foreground))",
                                    }}
                                  >
                                    {tier.desc}
                                  </div>
                                </div>
                                {formData.hotelTier === tier.id && (
                                  <div
                                    className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                                    style={{
                                      background:
                                        "hsl(var(--ocean-teal))",
                                    }}
                                  >
                                    <Check
                                      size={10}
                                      className="text-white"
                                    />
                                  </div>
                                )}
                              </div>
                            </button>
                          ))}
                        </div>
                        <FieldError message={errors.hotelTier} />
                      </div>
                    </div>
                  </StepCard>
                </motion.div>
              )}

              {/* STEP 3: Activities */}
              {step === 3 && (
                <motion.div
                  key="step3"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                >
                  <StepCard
                    title="Choose Activities"
                    subtitle="What experiences interest you? We'll weave them into your itinerary."
                  >
                    <div
                      className={`grid grid-cols-2 md:grid-cols-3 gap-3 ${
                        errors.activities
                          ? "p-2 rounded-2xl ring-2 ring-destructive/40"
                          : ""
                      }`}
                    >
                      {activities.map((act) => (
                        <SelectButton
                          key={act.id}
                          label={act.label}
                          emoji={act.emoji}
                          selected={formData.activities.includes(act.id)}
                          onClick={() => toggleActivity(act.id)}
                        />
                      ))}
                    </div>
                    <FieldError message={errors.activities} />
                  </StepCard>
                </motion.div>
              )}

              {/* STEP 4: Preview */}
              {step === 4 && (
                <motion.div
                  key="step4"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                >
                  {generating && (
                    <div className="flex flex-col items-center justify-center py-20">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{
                          repeat: Infinity,
                          duration: 2,
                          ease: "linear",
                        }}
                        className="w-16 h-16 rounded-full flex items-center justify-center mb-6"
                        style={{
                          background: "var(--gradient-ocean)",
                          boxShadow: "var(--shadow-ocean)",
                        }}
                      >
                        <Sparkles size={24} className="text-white" />
                      </motion.div>
                      <h3
                        className="font-display text-xl font-bold mb-2"
                        style={{ color: "hsl(var(--foreground))" }}
                      >
                        Crafting your paradise itinerary…
                      </h3>
                      <p
                        className="text-sm"
                        style={{
                          color: "hsl(var(--muted-foreground))",
                        }}
                      >
                        Scheduling ferries, hotels, and cabs across your
                        islands.
                      </p>
                    </div>
                  )}

                  {genError && !generating && (
                    <div className="flex flex-col items-center py-16">
                      <AlertCircle
                        size={48}
                        style={{ color: "hsl(var(--destructive))" }}
                        className="mb-4"
                      />
                      <h3
                        className="font-display text-xl font-bold mb-2"
                        style={{ color: "hsl(var(--foreground))" }}
                      >
                        Something went wrong
                      </h3>
                      <p
                        className="text-sm mb-6 text-center max-w-md"
                        style={{
                          color: "hsl(var(--muted-foreground))",
                        }}
                      >
                        {genError}
                      </p>
                      <button
                        onClick={handleGenerateItinerary}
                        className="px-6 py-3 rounded-full text-sm font-medium text-white transition-all hover:scale-105"
                        style={{
                          background: "var(--gradient-sunset)",
                          boxShadow: "var(--shadow-gold)",
                        }}
                      >
                        Try Again
                      </button>
                    </div>
                  )}

                  {itinerary && !generating && !genError && (
                    <div>
                      {/* Warnings */}
                      {itinerary.warnings.length > 0 && (
                        <div
                          className="rounded-xl p-3 mb-4 space-y-1"
                          style={{
                            background: "hsla(38, 92%, 50%, 0.08)",
                            border:
                              "1px solid hsla(38, 92%, 50%, 0.3)",
                          }}
                        >
                          {itinerary.warnings.map((w, i) => (
                            <div
                              key={i}
                              className="flex items-start gap-2 text-xs"
                              style={{ color: "hsl(38, 92%, 40%)" }}
                            >
                              <AlertCircle
                                size={12}
                                className="flex-shrink-0 mt-0.5"
                              />
                              <span>{w}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Trip info badges */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        <span
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
                          style={{
                            background:
                              "hsla(var(--ocean-teal) / 0.1)",
                            color: "hsl(var(--ocean-teal))",
                          }}
                        >
                          <Users size={11} />{" "}
                          {itinerary.traveler_count} traveller
                          {itinerary.traveler_count !== 1 ? "s" : ""}
                        </span>
                        <span
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
                          style={{
                            background: "hsla(var(--coral) / 0.1)",
                            color: "hsl(var(--coral))",
                          }}
                        >
                          {itinerary.hotel_tier} hotel
                        </span>
                        <span
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
                          style={{
                            background: "hsl(var(--muted))",
                            color: "hsl(var(--muted-foreground))",
                          }}
                        >
                          <Calendar size={11} />{" "}
                          {itinerary.start_date} → {itinerary.end_date}
                        </span>
                      </div>

                      <ItineraryPreview itinerary={itinerary} />
                    </div>
                  )}
                </motion.div>
              )}

              {/* STEP 5: Confirm */}
              {step === 5 && itinerary && (
                <motion.div
                  key="step5"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                >
                  <StepCard
                    title="Confirm Your Trip"
                    subtitle="Review your itinerary summary and proceed to checkout."
                  >
                    <div className="space-y-4">
                      {/* Price summary */}
                      <div
                        className="rounded-2xl p-5"
                        style={{
                          background: "var(--gradient-ocean)",
                          boxShadow: "var(--shadow-ocean)",
                        }}
                      >
                        <p className="text-white/70 text-xs uppercase tracking-wider mb-1">
                          Total Estimated Price
                        </p>
                        <p className="font-display text-4xl font-bold text-white">
                          ₹
                          {itinerary.total_price.toLocaleString("en-IN")}
                        </p>
                        <p className="text-white/60 text-xs mt-1">
                          For {itinerary.traveler_count} traveller
                          {itinerary.traveler_count !== 1 ? "s" : ""} ·{" "}
                          {itinerary.segments.length} segments ·{" "}
                          {itinerary.hotel_tier} hotels
                        </p>
                      </div>

                      {/* Quick summary */}
                      <div className="space-y-2">
                        <SummaryRow
                          label="Islands"
                          value={formData.islands
                            .map(
                              (i) =>
                                islands.find((x) => x.id === i)?.label ||
                                i
                            )
                            .join(", ")}
                        />
                        <SummaryRow
                          label="Dates"
                          value={`${formData.startDate} → ${formData.endDate} (${tripDays} days)`}
                        />
                        <SummaryRow
                          label="Travellers"
                          value={String(formData.travelerCount)}
                        />
                        <SummaryRow
                          label="Activities"
                          value={formData.activities
                            .map(
                              (a) =>
                                activities.find((x) => x.id === a)
                                  ?.label || a
                            )
                            .join(", ")}
                        />
                      </div>

                      {/* Action buttons */}
                      <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <button
                          onClick={saveDraft}
                          className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border-2 text-sm font-medium transition-all duration-300 hover:shadow-md"
                          style={{
                            borderColor: "hsl(var(--border))",
                            color: "hsl(var(--foreground))",
                            background: "hsl(var(--card))",
                          }}
                        >
                          {draftSaved ? (
                            <>
                              <Check size={16} /> Saved!
                            </>
                          ) : (
                            <>
                              <Save size={16} /> Save as Draft
                            </>
                          )}
                        </button>
                        <button
                          onClick={proceedToCheckout}
                          className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-medium text-white transition-all duration-300 hover:scale-105 hover:shadow-lg"
                          style={{
                            background: "var(--gradient-sunset)",
                            boxShadow: "var(--shadow-gold)",
                          }}
                        >
                          <CreditCard size={16} /> Proceed to Checkout
                        </button>
                      </div>
                    </div>
                  </StepCard>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Sticky Footer Nav */}
      <div className="flex-shrink-0 px-6 py-3 border-t border-border bg-background/95 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <button
            onClick={goBack}
            disabled={step === 1}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full font-medium text-sm transition-all duration-300 hover:opacity-80 disabled:opacity-40 disabled:pointer-events-none"
            style={{ color: "hsl(var(--foreground))" }}
          >
            <ChevronLeft size={16} /> Back
          </button>

          {step < 4 && (
            <button
              onClick={goNext}
              className="flex items-center gap-2 px-7 py-3 rounded-full font-medium text-sm text-white transition-all duration-300 hover:scale-105 hover:shadow-lg"
              style={{
                background: "var(--gradient-sunset)",
                boxShadow: "var(--shadow-gold)",
              }}
            >
              {step === 3 ? (
                <>
                  <Sparkles size={14} /> Generate Itinerary
                </>
              ) : (
                <>
                  Next <ChevronRight size={16} />
                </>
              )}
            </button>
          )}

          {step === 4 && itinerary && !generating && (
            <button
              onClick={() => {
                setDirection(1);
                setStep(5);
              }}
              className="flex items-center gap-2 px-7 py-3 rounded-full font-medium text-sm text-white transition-all duration-300 hover:scale-105 hover:shadow-lg"
              style={{
                background: "var(--gradient-ocean)",
                boxShadow: "var(--shadow-ocean)",
              }}
            >
              Confirm & Continue <ChevronRight size={16} />
            </button>
          )}

          {step === 4 && generating && (
            <div
              className="flex items-center gap-2 px-7 py-3 rounded-full text-sm"
              style={{ color: "hsl(var(--muted-foreground))" }}
            >
              <Loader2 size={14} className="animate-spin" /> Generating…
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Helper Components ─── */

function FieldError({ message }: { message?: string }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -4, height: 0 }}
          animate={{ opacity: 1, y: 0, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="flex items-center gap-2 mt-2 text-xs font-medium"
          style={{ color: "hsl(var(--destructive))" }}
        >
          <AlertCircle size={12} /> <span>{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function StepCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="rounded-3xl p-5 md:p-6 shadow-xl"
      style={{
        background: "hsl(var(--card))",
        border: "1px solid hsl(var(--border))",
        boxShadow: "var(--shadow-card)",
      }}
    >
      <h2
        className="font-display text-lg font-bold mb-1"
        style={{ color: "hsl(var(--foreground))" }}
      >
        {title}
      </h2>
      <p
        className="text-xs mb-4"
        style={{ color: "hsl(var(--muted-foreground))" }}
      >
        {subtitle}
      </p>
      {children}
    </div>
  );
}

function SelectButton({
  label,
  emoji,
  selected,
  onClick,
}: {
  label: string;
  emoji: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="relative flex items-center gap-2 px-4 py-3.5 rounded-2xl border-2 text-sm font-medium text-left transition-all duration-300 hover:shadow-md hover:-translate-y-0.5"
      style={{
        borderColor: selected
          ? "hsl(var(--ocean-teal))"
          : "hsl(var(--border))",
        background: selected
          ? "hsla(var(--ocean-teal) / 0.1)"
          : "hsl(var(--card))",
        color: selected
          ? "hsl(var(--ocean-teal))"
          : "hsl(var(--foreground))",
        boxShadow: selected
          ? "0 0 16px hsla(186,62%,42%,0.2)"
          : "none",
      }}
    >
      <span>{emoji}</span>
      <span className="leading-tight">{label}</span>
      {selected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-2 right-2 w-4 h-4 rounded-full flex items-center justify-center"
          style={{ background: "hsl(var(--ocean-teal))" }}
        >
          <Check size={9} className="text-white" />
        </motion.div>
      )}
    </button>
  );
}

function SummaryRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex justify-between gap-3 text-sm">
      <span style={{ color: "hsl(var(--muted-foreground))" }}>
        {label}
      </span>
      <span
        className="text-right font-medium"
        style={{ color: "hsl(var(--foreground))" }}
      >
        {value}
      </span>
    </div>
  );
}
