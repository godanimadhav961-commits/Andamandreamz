import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Elements } from "@stripe/react-stripe-js";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Check, ChevronLeft, Loader2, Users, Calendar as CalIcon, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePackages, useCreateIntent, type Package, type IntentResponse } from "@/hooks/useBooking";
import { useStripePromise, formatINR } from "@/hooks/useStripe";
import PaymentForm from "./PaymentForm";
import BookingConfirmation from "./BookingConfirmation";
import ItineraryBookingFlow from "./ItineraryBookingFlow";
import type { GeneratedItinerary } from "@/lib/itineraryEngine";

const STEPS = ["Package", "Details", "Summary", "Payment", "Done"];

type Details = {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkInDate: string;
  checkOutDate: string;
  notes: string;
};

const emptyDetails: Details = {
  guestName: "",
  guestEmail: "",
  guestPhone: "",
  checkInDate: "",
  checkOutDate: "",
  notes: "",
};

/** Router: detect itinerary state and branch to the right flow. No hooks after early return. */
export default function BookingWithPayment() {
  const location = useLocation();
  const itinerary = (location.state as { itinerary?: GeneratedItinerary } | null)?.itinerary;
  if (itinerary) {
    return <ItineraryBookingFlow itinerary={itinerary} onCancel={() => window.history.back()} />;
  }
  return <PackageBookingFlow />;
}

/** All hook calls live here — no conditional returns before hooks. */
function PackageBookingFlow() {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<Package | null>(null);
  const [details, setDetails] = useState<Details>(emptyDetails);
  const [intent, setIntent] = useState<IntentResponse | null>(null);

  const { packages, loading } = usePackages();
  const { create, loading: creating, error: createError } = useCreateIntent();
  const { stripePromise } = useStripePromise();

  const depositAmount = useMemo(() => {
    if (!selected) return 0;
    return Math.round((Number(selected.price) * (selected.deposit_percentage ?? 50)) / 100);
  }, [selected]);

  const detailsValid = useMemo(() => {
    if (details.guestName.trim().length < 3) return false;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.guestEmail)) return false;
    if (!/^\+?\d[\d\s-]{7,}$/.test(details.guestPhone)) return false;
    if (!details.checkInDate || !details.checkOutDate) return false;
    if (new Date(details.checkOutDate) <= new Date(details.checkInDate)) return false;
    return true;
  }, [details]);

  const proceedToPayment = async () => {
    if (!selected) return;
    const res = await create({
      packageId: selected.package_id,
      ...details,
    });
    if (res) {
      setIntent(res);
      setStep(3);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 md:py-14">
      <Stepper current={step} />

      <div className="mt-8">
        {step === 0 && (
          <PackageStep
            packages={packages}
            loading={loading}
            selectedId={selected?.package_id ?? null}
            onSelect={(p) => {
              setSelected(p);
              setStep(1);
            }}
          />
        )}

        {step === 1 && selected && (
          <DetailsStep
            pkg={selected}
            details={details}
            setDetails={setDetails}
            valid={detailsValid}
            onBack={() => setStep(0)}
            onNext={() => setStep(2)}
          />
        )}

        {step === 2 && selected && (
          <SummaryStep
            pkg={selected}
            details={details}
            depositAmount={depositAmount}
            balance={Number(selected.price) - depositAmount}
            onBack={() => setStep(1)}
            onProceed={proceedToPayment}
            loading={creating}
            error={createError}
          />
        )}

        {step === 3 && intent && stripePromise && (
          <Card>
            <CardContent className="p-6 md:p-8">
              <div className="mb-6">
                <h2 className="font-display text-2xl md:text-3xl font-bold">Secure payment</h2>
                <p className="text-muted-foreground text-sm mt-1">
                  Pay {formatINR(intent.depositAmount)} deposit for {intent.packageName}
                </p>
              </div>
              <Elements
                stripe={stripePromise}
                options={{
                  clientSecret: intent.clientSecret,
                  appearance: { theme: "stripe" },
                }}
              >
                <PaymentForm depositAmount={intent.depositAmount} onSuccess={() => setStep(4)} />
              </Elements>
              <button
                onClick={() => setStep(2)}
                className="mt-4 text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
              >
                <ChevronLeft className="h-3 w-3" /> Back to summary
              </button>
            </CardContent>
          </Card>
        )}

        {step === 3 && intent && !stripePromise && (
          <div className="text-center py-16 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin mx-auto mb-3" />
            Loading secure payment…
          </div>
        )}

        {step === 4 && intent && (
          <BookingConfirmation bookingId={intent.bookingId} guestEmail={details.guestEmail} />
        )}
      </div>
    </div>
  );
}

/* ----------------- Stepper ----------------- */
function Stepper({ current }: { current: number }) {
  return (
    <ol className="flex items-center gap-1 md:gap-2 text-xs md:text-sm">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex items-center gap-1 md:gap-2 flex-1">
            <span
              className={cn(
                "h-7 w-7 rounded-full grid place-items-center font-semibold border transition-colors",
                done && "bg-primary text-primary-foreground border-primary",
                active && "bg-primary/10 text-primary border-primary",
                !done && !active && "bg-muted text-muted-foreground border-border",
              )}
            >
              {done ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <span className={cn("hidden sm:inline", active ? "font-semibold" : "text-muted-foreground")}>{label}</span>
            {i < STEPS.length - 1 && <span className="flex-1 h-px bg-border mx-1" />}
          </li>
        );
      })}
    </ol>
  );
}

/* ----------------- Step 1: Packages ----------------- */
function PackageStep({
  packages,
  loading,
  selectedId,
  onSelect,
}: {
  packages: Package[];
  loading: boolean;
  selectedId: string | null;
  onSelect: (p: Package) => void;
}) {
  if (loading) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin mx-auto mb-3" /> Loading packages…
      </div>
    );
  }
  return (
    <div>
      <h2 className="font-display text-2xl md:text-3xl font-bold mb-2">Choose your expedition</h2>
      <p className="text-muted-foreground mb-6">Every package is fully customisable after booking.</p>
      <div className="grid sm:grid-cols-2 gap-4">
        {packages.map((p) => (
          <button
            key={p.package_id}
            onClick={() => onSelect(p)}
            className={cn(
              "text-left rounded-xl border bg-card p-5 transition-all hover:border-primary hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary",
              selectedId === p.package_id && "border-primary ring-2 ring-primary",
            )}
          >
            {p.image_url && (
              <img src={p.image_url} alt={p.package_name} className="rounded-lg aspect-[16/9] object-cover w-full mb-4" />
            )}
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold">{p.package_name}</h3>
                <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-3">
                  <span className="inline-flex items-center gap-1"><CalIcon className="h-3 w-3" /> {p.duration_days} days</span>
                  {p.max_capacity && <span className="inline-flex items-center gap-1"><Users className="h-3 w-3" /> up to {p.max_capacity}</span>}
                </p>
              </div>
              <div className="text-right">
                <div className="text-xs text-muted-foreground">from</div>
                <div className="font-display text-xl font-bold">{formatINR(Number(p.price))}</div>
              </div>
            </div>
            {p.description && <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{p.description}</p>}
            {p.highlights && p.highlights.length > 0 && (
              <ul className="mt-3 space-y-1">
                {p.highlights.slice(0, 3).map((h) => (
                  <li key={h} className="text-xs flex items-center gap-1.5 text-muted-foreground">
                    <Sparkles className="h-3 w-3 text-primary" /> {h}
                  </li>
                ))}
              </ul>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ----------------- Step 2: Details ----------------- */
function DetailsStep({
  pkg,
  details,
  setDetails,
  valid,
  onBack,
  onNext,
}: {
  pkg: Package;
  details: Details;
  setDetails: (d: Details) => void;
  valid: boolean;
  onBack: () => void;
  onNext: () => void;
}) {
  const today = new Date().toISOString().slice(0, 10);
  return (
    <Card>
      <CardContent className="p-6 md:p-8 space-y-5">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Booking</div>
          <h2 className="font-display text-2xl md:text-3xl font-bold">{pkg.package_name}</h2>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <Field label="Full name" required>
            <Input
              value={details.guestName}
              onChange={(e) => setDetails({ ...details, guestName: e.target.value })}
              placeholder="Priya Sharma"
              autoComplete="name"
            />
          </Field>
          <Field label="Email" required>
            <Input
              type="email"
              value={details.guestEmail}
              onChange={(e) => setDetails({ ...details, guestEmail: e.target.value })}
              placeholder="you@email.com"
              autoComplete="email"
            />
          </Field>
          <Field label="WhatsApp / Phone" required hint="+91 followed by 10 digits">
            <Input
              type="tel"
              value={details.guestPhone}
              onChange={(e) => setDetails({ ...details, guestPhone: e.target.value })}
              placeholder="+91 98765 43210"
              autoComplete="tel"
            />
          </Field>
          <div />
          <Field label="Check-in" required>
            <Input
              type="date"
              min={pkg.available_dates_start ?? today}
              max={pkg.available_dates_end ?? undefined}
              value={details.checkInDate}
              onChange={(e) => setDetails({ ...details, checkInDate: e.target.value })}
            />
          </Field>
          <Field label="Check-out" required>
            <Input
              type="date"
              min={details.checkInDate || pkg.available_dates_start || today}
              max={pkg.available_dates_end ?? undefined}
              value={details.checkOutDate}
              onChange={(e) => setDetails({ ...details, checkOutDate: e.target.value })}
            />
          </Field>
        </div>

        <Field label="Special requests (optional)">
          <Textarea
            rows={3}
            value={details.notes}
            onChange={(e) => setDetails({ ...details, notes: e.target.value })}
            placeholder="Dietary preferences, anniversary surprises, accessibility needs…"
          />
        </Field>

        <div className="flex flex-col-reverse sm:flex-row gap-3 justify-between pt-2">
          <Button variant="outline" onClick={onBack}>
            <ChevronLeft className="h-4 w-4" /> Back
          </Button>
          <Button disabled={!valid} onClick={onNext} size="lg">Review summary</Button>
        </div>
      </CardContent>
    </Card>
  );
}

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs uppercase tracking-wider text-muted-foreground">
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

/* ----------------- Step 3: Summary ----------------- */
function SummaryStep({
  pkg,
  details,
  depositAmount,
  balance,
  onBack,
  onProceed,
  loading,
  error,
}: {
  pkg: Package;
  details: Details;
  depositAmount: number;
  balance: number;
  onBack: () => void;
  onProceed: () => void;
  loading: boolean;
  error: string | null;
}) {
  return (
    <Card>
      <CardContent className="p-6 md:p-8 space-y-6">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Review</div>
          <h2 className="font-display text-2xl md:text-3xl font-bold">Confirm your booking</h2>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 text-sm">
          <Row label="Package" value={pkg.package_name} />
          <Row label="Duration" value={`${pkg.duration_days} days`} />
          <Row label="Guest" value={details.guestName} />
          <Row label="Email" value={details.guestEmail} />
          <Row label="Phone" value={details.guestPhone} />
          <Row label="Check-in" value={details.checkInDate} />
          <Row label="Check-out" value={details.checkOutDate} />
        </div>

        <div className="rounded-xl border bg-muted/30 p-5 space-y-2">
          <Row label="Total package price" value={formatINR(Number(pkg.price))} />
          <Row label={`Deposit (${pkg.deposit_percentage ?? 50}%)`} value={formatINR(depositAmount)} strong />
          <Row label="Balance due" value={formatINR(balance)} muted />
          <p className="text-xs text-muted-foreground pt-2">
            Pay the deposit now to confirm your booking. Balance is due 7 days before travel.
          </p>
        </div>

        {error && (
          <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md p-3">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse sm:flex-row gap-3 justify-between">
          <Button variant="outline" onClick={onBack} disabled={loading}>
            <ChevronLeft className="h-4 w-4" /> Back
          </Button>
          <Button size="lg" onClick={onProceed} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Preparing payment…
              </>
            ) : (
              <>Proceed to payment · {formatINR(depositAmount)}</>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function Row({
  label,
  value,
  strong,
  muted,
}: {
  label: string;
  value: React.ReactNode;
  strong?: boolean;
  muted?: boolean;
}) {
  return (
    <div className={cn("flex justify-between gap-3", muted && "text-muted-foreground")}>
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("text-right", strong && "font-display text-lg font-bold text-foreground")}>{value}</span>
    </div>
  );
}