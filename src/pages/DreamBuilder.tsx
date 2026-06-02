import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowLeft, Check, Sparkles, RotateCcw, Star } from "lucide-react";
import PageShell from "@/components/PageShell";
import SEOHelmet from "@/components/SEOHelmet";
import { Button } from "@/components/ui/button";
import { packages, type Package } from "@/data/packages";
import { useCurrency } from "@/hooks/useCurrency";

type Vibe = "Honeymoon" | "Adventure" | "Scuba" | "Family" | "Luxury" | "Backpacking";
type Budget = "under-30k" | "30-60k" | "60-100k" | "over-100k";
type Duration = "short" | "medium" | "long";

type FormData = {
  budget: Budget | null;
  vibes: Vibe[];
  duration: Duration | null;
  travelers: number;
};

const VIBES: { value: Vibe; label: string; emoji: string }[] = [
  { value: "Honeymoon", label: "Honeymoon", emoji: "💕" },
  { value: "Adventure", label: "Adventure", emoji: "🏔️" },
  { value: "Scuba", label: "Scuba & Diving", emoji: "🤿" },
  { value: "Family", label: "Family", emoji: "👨‍👩‍👧" },
  { value: "Luxury", label: "Luxury", emoji: "✨" },
  { value: "Backpacking", label: "Backpacking", emoji: "🎒" },
];

const BUDGETS: { value: Budget; label: string; range: [number, number]; sub: string }[] = [
  { value: "under-30k", label: "Under ₹30k", range: [0, 30000], sub: "per person" },
  { value: "30-60k", label: "₹30k – ₹60k", range: [30000, 60000], sub: "per person" },
  { value: "60-100k", label: "₹60k – ₹1L", range: [60000, 100000], sub: "per person" },
  { value: "over-100k", label: "Over ₹1L", range: [100000, 1000000], sub: "premium" },
];

const DURATIONS: { value: Duration; label: string; days: [number, number] }[] = [
  { value: "short", label: "3 – 4 days", days: [3, 4] },
  { value: "medium", label: "5 – 7 days", days: [5, 7] },
  { value: "long", label: "8+ days", days: [8, 30] },
];

function scorePackage(p: Package, f: FormData): number {
  let score = 0;

  // Vibe match (max 45)
  if (f.vibes.length) {
    const haystack = (p.title + " " + p.subtitle + " " + p.highlights.join(" ") + " " + p.description).toLowerCase();
    const matches = f.vibes.filter((v) => haystack.includes(v.toLowerCase()));
    score += Math.min(45, (matches.length / f.vibes.length) * 45);
  } else {
    score += 20;
  }

  // Budget match (max 25)
  if (f.budget) {
    const [lo, hi] = BUDGETS.find((b) => b.value === f.budget)!.range;
    if (p.priceValue >= lo && p.priceValue <= hi) score += 25;
    else {
      const dist = p.priceValue < lo ? lo - p.priceValue : p.priceValue - hi;
      score += Math.max(0, 25 - (dist / Math.max(lo, 1)) * 25);
    }
  } else score += 15;

  // Duration match (max 20)
  if (f.duration) {
    const [lo, hi] = DURATIONS.find((d) => d.value === f.duration)!.days;
    const m = p.duration.match(/(\d+)/);
    const days = m ? Number(m[1]) : 5;
    if (days >= lo && days <= hi) score += 20;
    else score += Math.max(0, 20 - Math.abs(days - (lo + hi) / 2) * 3);
  } else score += 10;

  // Rating bonus (max 10)
  score += Math.min(10, (p.rating - 4) * 10);

  return Math.round(Math.min(100, Math.max(0, score)));
}

const STEP_COUNT = 4;

export default function DreamBuilder() {
  const navigate = useNavigate();
  const { format } = useCurrency();
  const [step, setStep] = useState(0); // 0..3 questions, 4 results
  const [form, setForm] = useState<FormData>({ budget: null, vibes: [], duration: null, travelers: 2 });

  const canNext = useMemo(() => {
    if (step === 0) return !!form.budget;
    if (step === 1) return form.vibes.length > 0;
    if (step === 2) return !!form.duration;
    if (step === 3) return form.travelers > 0;
    return true;
  }, [step, form]);

  const results = useMemo(() => {
    if (step !== 4) return [];
    return packages
      .map((p) => ({ pkg: p, score: scorePackage(p, form) }))
      .sort((a, b) => b.score - a.score)
      .filter((r) => r.score >= 70)
      .slice(0, 3);
  }, [step, form]);

  function toggleVibe(v: Vibe) {
    setForm((f) => ({ ...f, vibes: f.vibes.includes(v) ? f.vibes.filter((x) => x !== v) : [...f.vibes, v] }));
  }

  function reset() {
    setStep(0);
    setForm({ budget: null, vibes: [], duration: null, travelers: 2 });
  }

  return (
    <PageShell
      eyebrow="AI-Powered Match"
      title="Find Your Dream Trip"
      subtitle="Answer 4 quick questions. We'll match you with packages scored against your taste."
      heroImage="https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?w=1920&q=90"
    >
      <SEOHelmet
        title="Dream Trip Builder — Personalized Andaman Packages | Andaman Fiesta"
        description="Get AI-matched Andaman package recommendations based on your budget, vibe, duration, and group size."
        path="/dream-builder"
      />

      <section className="max-w-4xl mx-auto px-6 py-16">
        {/* Progress */}
        {step < 4 && (
          <div className="mb-10">
            <div className="flex items-center justify-between mb-3 text-xs tracking-[0.2em] uppercase text-muted-foreground">
              <span>Step {step + 1} of {STEP_COUNT}</span>
              <span>{Math.round(((step + 1) / STEP_COUNT) * 100)}%</span>
            </div>
            <div className="h-1 rounded-full bg-muted overflow-hidden">
              <motion.div
                className="h-full"
                initial={{ width: 0 }}
                animate={{ width: `${((step + 1) / STEP_COUNT) * 100}%` }}
                transition={{ duration: 0.5 }}
                style={{ background: "var(--gradient-ocean)" }}
              />
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === 0 && (
            <StepBlock key="budget" title="What's your budget?" subtitle="Per person, for the full trip.">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {BUDGETS.map((b) => (
                  <Option key={b.value} selected={form.budget === b.value} onClick={() => setForm({ ...form, budget: b.value })}>
                    <div className="text-lg font-display font-semibold">{b.label}</div>
                    <div className="text-xs text-muted-foreground mt-1">{b.sub}</div>
                  </Option>
                ))}
              </div>
            </StepBlock>
          )}

          {step === 1 && (
            <StepBlock key="vibe" title="What's your vibe?" subtitle="Pick all that apply.">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {VIBES.map((v) => (
                  <Option key={v.value} selected={form.vibes.includes(v.value)} onClick={() => toggleVibe(v.value)}>
                    <div className="text-2xl mb-2">{v.emoji}</div>
                    <div className="font-medium">{v.label}</div>
                  </Option>
                ))}
              </div>
            </StepBlock>
          )}

          {step === 2 && (
            <StepBlock key="duration" title="How long can you stay?">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {DURATIONS.map((d) => (
                  <Option key={d.value} selected={form.duration === d.value} onClick={() => setForm({ ...form, duration: d.value })}>
                    <div className="text-lg font-display font-semibold">{d.label}</div>
                  </Option>
                ))}
              </div>
            </StepBlock>
          )}

          {step === 3 && (
            <StepBlock key="travelers" title="How many travellers?">
              <div className="flex items-center justify-center gap-6 py-8">
                <button
                  onClick={() => setForm((f) => ({ ...f, travelers: Math.max(1, f.travelers - 1) }))}
                  className="h-14 w-14 rounded-full border-2 border-border text-2xl hover:border-primary hover:text-primary transition"
                >−</button>
                <div className="text-6xl font-display font-bold w-32 text-center tabular-nums">{form.travelers}</div>
                <button
                  onClick={() => setForm((f) => ({ ...f, travelers: Math.min(20, f.travelers + 1) }))}
                  className="h-14 w-14 rounded-full border-2 border-border text-2xl hover:border-primary hover:text-primary transition"
                >+</button>
              </div>
              <div className="text-center text-muted-foreground text-sm">
                {form.travelers === 1 ? "Solo adventurer" : form.travelers === 2 ? "Just the two of you" : `${form.travelers} travellers`}
              </div>
            </StepBlock>
          )}

          {step === 4 && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="text-center mb-10">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs tracking-[0.2em] uppercase mb-4">
                  <Sparkles size={14} /> Your Matches
                </div>
                <h2 className="font-display text-3xl md:text-4xl font-bold">
                  {results.length > 0 ? "Hand-picked for you" : "Let's chat with a concierge"}
                </h2>
                <p className="text-muted-foreground mt-2">
                  {results.length > 0
                    ? "Based on your budget, vibe, duration, and group size."
                    : "No package scored above 70% — but we can build something custom."}
                </p>
              </div>

              {results.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {results.map(({ pkg, score }, i) => (
                    <motion.div
                      key={pkg.id}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.15 }}
                      className="group relative rounded-2xl overflow-hidden border border-border bg-card"
                      style={{ boxShadow: "0 20px 60px -25px hsl(var(--primary) / 0.4)" }}
                    >
                      <Link to={`/packages/${pkg.slug}`} className="block">
                        <div className="relative h-56 overflow-hidden">
                          <img src={pkg.image} alt={pkg.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                          <div className="absolute top-3 right-3 bg-emerald-100 text-emerald-700 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-lg">
                            <Check size={12} /> {score}% Match
                          </div>
                          <div className="absolute bottom-3 left-4 right-4 text-white">
                            <div className="text-xs opacity-80">{pkg.duration}</div>
                            <div className="font-display font-semibold text-xl">{pkg.title}</div>
                          </div>
                        </div>
                        <div className="p-5">
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-3">
                            <Star size={12} className="fill-amber-400 text-amber-400" />
                            <span className="font-medium text-foreground">{pkg.rating}</span>
                            <span>· {pkg.reviews} reviews</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">From</div>
                              <div className="font-display font-bold text-lg">{format(pkg.priceValue)}</div>
                            </div>
                            <span className="inline-flex items-center gap-1 text-sm text-primary font-medium group-hover:gap-2 transition-all">
                              Explore <ArrowRight size={14} />
                            </span>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center">
                  <Button size="lg" onClick={() => navigate("/dream-trip")} className="rounded-full">
                    Talk to a concierge <ArrowRight size={16} className="ml-2" />
                  </Button>
                </div>
              )}

              <div className="flex items-center justify-center gap-3 mt-12">
                <Button variant="outline" onClick={reset} className="rounded-full">
                  <RotateCcw size={14} className="mr-2" /> Start over
                </Button>
                <Button variant="outline" onClick={() => navigate("/dream-trip")} className="rounded-full">
                  Custom plan with a human
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Step nav */}
        {step < 4 && (
          <div className="flex items-center justify-between mt-10">
            <Button variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
              <ArrowLeft size={16} className="mr-2" /> Back
            </Button>
            <Button
              size="lg"
              onClick={() => setStep((s) => Math.min(4, s + 1))}
              disabled={!canNext}
              className="rounded-full px-8"
            >
              {step === STEP_COUNT - 1 ? "See my matches" : "Continue"}
              <ArrowRight size={16} className="ml-2" />
            </Button>
          </div>
        )}
      </section>
    </PageShell>
  );
}

function StepBlock({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.4 }}
    >
      <h2 className="font-display text-3xl md:text-4xl font-bold mb-2">{title}</h2>
      {subtitle && <p className="text-muted-foreground mb-8">{subtitle}</p>}
      {children}
    </motion.div>
  );
}

function Option({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative p-5 rounded-xl border-2 text-left transition-all ${
        selected
          ? "border-primary bg-primary/5 shadow-lg"
          : "border-border hover:border-primary/40 hover:bg-muted/30"
      }`}
    >
      {selected && (
        <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
          <Check size={12} />
        </div>
      )}
      {children}
    </button>
  );
}