import { useState, useMemo, useEffect, useCallback } from "react";
import { Elements } from "@stripe/react-stripe-js";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Check, ChevronLeft, Loader2, Ship, Hotel, Car, Waves, MapPin, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStripePromise, formatINR } from "@/hooks/useStripe";
import PaymentForm from "./PaymentForm";
import PaymentProviderSelector from "./PaymentProviderSelector";
import RazorpayCheckout from "./RazorpayCheckout";
import CashfreeCheckout from "./CashfreeCheckout";
import BookingConfirmation from "./BookingConfirmation";
import UpsellPanel from "./UpsellPanel";
import WeatherDisclaimer from "@/components/WeatherDisclaimer";
import { useItineraryCheckout, type CheckoutResult } from "@/hooks/useItineraryCheckout";
import type { PaymentProvider } from "@/config/paymentConfig";
import { PaymentConfig } from "@/config/paymentConfig";
import type { GeneratedItinerary } from "@/lib/itineraryEngine";
import { format } from "date-fns";

const STEPS = ["Add-ons", "Details", "Review", "Payment", "Done"];

const SEGMENT_ICONS: Record<string, typeof Ship> = {
  ferry: Ship, cab: Car, hotel_checkin: Hotel, activity: Waves, custom: MapPin,
};

type Details = {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  notes: string;
};

const emptyDetails: Details = {
  guestName: "", guestEmail: "", guestPhone: "", notes: "",
};

function fmtTime(iso: string) {
  try { return format(new Date(iso), "HH:mm"); } catch { return ""; }
}

/** Fetch the client's public IP address for terms acceptance audit */
async function fetchClientIp(): Promise<string | null> {
  try {
    const res = await fetch("https://api.ipify.org?format=json", { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return null;
    const data = await res.json();
    return data.ip ?? null;
  } catch {
    return null;
  }
}

interface ItineraryBookingFlowProps {
  itinerary: GeneratedItinerary;
  onCancel?: () => void;
}

export default function ItineraryBookingFlow({ itinerary, onCancel }: ItineraryBookingFlowProps) {
  const [step, setStep] = useState(0);
  const [details, setDetails] = useState<Details>(emptyDetails);
  const [upsellIds, setUpsellIds] = useState<string[]>([]);
  const [upsellTotal, setUpsellTotal] = useState(0);

  // Terms acceptance state (Prompt 20)
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [clientIp, setClientIp] = useState<string | null>(null);

  const [paymentProvider, setPaymentProvider] = useState<PaymentProvider>(PaymentConfig.defaultProvider);

  const [checkoutResult, setCheckoutResult] = useState<CheckoutResult | null>(null);

  const { createCheckout, loading: checkoutLoading, error: checkoutError } = useItineraryCheckout(itinerary);
  const { stripePromise } = useStripePromise();

  const baseTotal = itinerary.total_price;
  const grandTotal = Math.round(baseTotal + upsellTotal);
  const depositAmount = checkoutResult?.depositAmount ?? Math.round(grandTotal * 0.5);

  // Capture IP as soon as the user reaches the Review step
  const handleReachReview = useCallback(async () => {
    setStep(2);
    if (!clientIp) {
      const ip = await fetchClientIp();
      setClientIp(ip);
    }
  }, [clientIp]);

  const detailsValid = useMemo(() => {
    if (details.guestName.trim().length < 3) return false;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.guestEmail)) return false;
    if (!/^\+?\d[\d\s-]{7,}$/.test(details.guestPhone)) return false;
    return true;
  }, [details]);

  const proceedToPayment = async () => {
    if (!termsAccepted) return;
    const result = await createCheckout({
      guestName: details.guestName,
      guestEmail: details.guestEmail,
      guestPhone: details.guestPhone,
      notes: details.notes,
      upsellOfferIds: upsellIds,
      depositMode: true,
      termsAccepted: true,
      termsAcceptedAt: new Date().toISOString(),
      acceptedIp: clientIp ?? undefined,
      paymentProvider,
    });
    if (result) {
      setCheckoutResult(result);
      setStep(3);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Stepper */}
      <ol className="flex items-center gap-1 text-xs mb-8">
        {STEPS.map((label, i) => {
          const done = i < step;
          const active = i === step;
          return (
            <li key={label} className="flex items-center gap-1 flex-1">
              <span className={cn(
                "h-6 w-6 rounded-full grid place-items-center font-semibold border text-[10px] flex-shrink-0 transition-colors",
                done && "bg-primary text-primary-foreground border-primary",
                active && "bg-primary/10 text-primary border-primary",
                !done && !active && "bg-muted text-muted-foreground border-border",
              )}>
                {done ? <Check className="h-3 w-3" /> : i + 1}
              </span>
              <span className={cn("hidden sm:inline truncate", active ? "font-semibold" : "text-muted-foreground")}>
                {label}
              </span>
              {i < STEPS.length - 1 && <span className="flex-1 h-px bg-border mx-1" />}
            </li>
          );
        })}
      </ol>

      {/* Step 0: Add-ons / Upsells */}
      {step === 0 && (
        <div className="space-y-6">
          <div>
            <h2 className="font-display text-2xl font-bold">Enhance your journey</h2>
            <p className="text-muted-foreground text-sm mt-1">Optional premium add-ons tailored to your trip.</p>
          </div>

          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-sm mb-3">Your Itinerary</h3>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {itinerary.segments.slice(0, 8).map((seg, i) => {
                  const Icon = SEGMENT_ICONS[seg.segment_type] ?? MapPin;
                  return (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <Icon className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                      <span className="flex-1 truncate">{seg.details.title}</span>
                      <span className="text-muted-foreground whitespace-nowrap">{fmtTime(seg.start_time)}</span>
                      {seg.details.warning && <AlertTriangle className="h-3 w-3 text-destructive flex-shrink-0" />}
                    </div>
                  );
                })}
                {itinerary.segments.length > 8 && (
                  <p className="text-xs text-muted-foreground">+{itinerary.segments.length - 8} more segments…</p>
                )}
              </div>
              <div className="flex justify-between items-center mt-3 pt-3 border-t text-sm">
                <span className="text-muted-foreground">Base trip price</span>
                <span className="font-bold">{formatINR(baseTotal)}</span>
              </div>
            </CardContent>
          </Card>

          {itinerary.warnings.length > 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 space-y-1">
              {itinerary.warnings.map((w, i) => (
                <p key={i} className="text-xs text-amber-800 flex items-start gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" /> {w}
                </p>
              ))}
            </div>
          )}

          <UpsellPanel
            context={{
              hotelTier: itinerary.hotel_tier,
              activities: itinerary.segments
                .filter((s) => s.segment_type === "activity")
                .map((s) => s.details.activity_id ?? "activity"),
              travelerCount: itinerary.traveler_count,
              totalPrice: baseTotal,
            }}
            onSelectionChange={(ids, total) => { setUpsellIds(ids); setUpsellTotal(total); }}
          />

          <div className="flex justify-between items-center p-4 bg-muted/30 rounded-xl">
            <div>
              <p className="text-sm text-muted-foreground">Total (incl. GST 5%)</p>
              <p className="text-xl font-display font-bold">{formatINR(grandTotal)}</p>
            </div>
            <div className="flex gap-2">
              {onCancel && (
                <Button variant="outline" onClick={onCancel}>
                  <ChevronLeft className="h-4 w-4" /> Back
                </Button>
              )}
              <Button size="lg" onClick={() => setStep(1)}>Continue</Button>
            </div>
          </div>
        </div>
      )}

      {/* Step 1: Guest Details */}
      {step === 1 && (
        <Card>
          <CardContent className="p-6 space-y-5">
            <div>
              <h2 className="font-display text-2xl font-bold">Your details</h2>
              <p className="text-sm text-muted-foreground mt-1">We'll send booking confirmation to your email.</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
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
            </div>
            <Field label="Special requests (optional)">
              <Textarea
                rows={2}
                value={details.notes}
                onChange={(e) => setDetails({ ...details, notes: e.target.value })}
                placeholder="Dietary needs, anniversaries, accessibility…"
              />
            </Field>
            <div className="flex gap-3 justify-between">
              <Button variant="outline" onClick={() => setStep(0)}>
                <ChevronLeft className="h-4 w-4" /> Back
              </Button>
              <Button disabled={!detailsValid} onClick={handleReachReview} size="lg">
                Review booking
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Review & Confirm */}
      {step === 2 && (
        <Card>
          <CardContent className="p-6 space-y-5">
            <div>
              <h2 className="font-display text-2xl font-bold">Confirm booking</h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-2 text-sm">
              <Row label="Guest"        value={details.guestName} />
              <Row label="Email"        value={details.guestEmail} />
              <Row label="Phone"        value={details.guestPhone} />
              <Row label="Travel dates" value={`${itinerary.start_date} → ${itinerary.end_date}`} />
              <Row label="Travellers"   value={String(itinerary.traveler_count)} />
              <Row label="Hotel tier"   value={itinerary.hotel_tier} />
            </div>

            <div className="rounded-xl border bg-muted/30 p-4 space-y-2">
              <Row label="Base trip price"        value={formatINR(baseTotal)} />
              {upsellTotal > 0 && <Row label="Add-ons" value={`+${formatINR(upsellTotal)}`} />}
              <Row label="Grand total (incl. GST)" value={formatINR(grandTotal)} strong />
              <Row label="Deposit (50%)"           value={formatINR(Math.round(grandTotal * 0.5))} strong />
              <Row label="Balance due"             value={formatINR(Math.round(grandTotal * 0.5))} muted />
              <p className="text-xs text-muted-foreground pt-1">
                Deposit locks your itinerary. Balance is due 7 days before departure.
              </p>
            </div>

            {/* Payment provider selector */}
            <PaymentProviderSelector
              value={paymentProvider}
              onChange={setPaymentProvider}
              disabled={checkoutLoading}
            />

            {/* Weather & Ferry Disclaimer (Prompt 20) */}
            <WeatherDisclaimer variant="card" />

            {/* Terms acceptance checkbox (Prompt 20) */}
            <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/20 p-3">
              <Checkbox
                id="terms-accept"
                checked={termsAccepted}
                onCheckedChange={(v) => setTermsAccepted(v === true)}
                className="mt-0.5"
              />
              <label htmlFor="terms-accept" className="text-sm leading-snug cursor-pointer select-none">
                I have read and accept the{" "}
                <strong>Weather &amp; Ferry Interruption Terms</strong> above.
                I understand that ferry schedules are subject to coast guard and weather conditions
                and that Andaman Fiesta is not liable for third-party transport disruptions.
              </label>
            </div>

            {checkoutError && (
              <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md p-3">
                {checkoutError}
              </p>
            )}

            <div className="flex gap-3 justify-between">
              <Button variant="outline" onClick={() => setStep(1)} disabled={checkoutLoading}>
                <ChevronLeft className="h-4 w-4" /> Back
              </Button>
              <Button
                size="lg"
                onClick={proceedToPayment}
                disabled={checkoutLoading || !termsAccepted}
                title={!termsAccepted ? "Please accept the terms above to continue" : undefined}
              >
                {checkoutLoading ? (
                  <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Securing reservation…</>
                ) : (
                  <>Pay deposit · {formatINR(Math.round(grandTotal * 0.5))}</>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Payment */}
      {step === 3 && checkoutResult && checkoutResult.provider === "stripe" && stripePromise && checkoutResult.clientSecret && (
        <Card>
          <CardContent className="p-6">
            <div className="mb-5">
              <h2 className="font-display text-2xl font-bold">Secure payment</h2>
              <p className="text-muted-foreground text-sm mt-1">
                Deposit {formatINR(checkoutResult.depositAmount)} — locks your itinerary for 20 minutes.
              </p>
            </div>
            <Elements
              stripe={stripePromise}
              options={{ clientSecret: checkoutResult.clientSecret, appearance: { theme: "stripe" } }}
            >
              <PaymentForm depositAmount={checkoutResult.depositAmount} onSuccess={() => setStep(4)} />
            </Elements>
            <WeatherDisclaimer variant="compact" className="mt-4" />
            <button
              onClick={() => setStep(2)}
              className="mt-3 text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
            >
              <ChevronLeft className="h-3 w-3" /> Back to review
            </button>
          </CardContent>
        </Card>
      )}

      {step === 3 && checkoutResult && checkoutResult.provider === "razorpay" && checkoutResult.orderId && checkoutResult.razorpayKeyId && (
        <Card>
          <CardContent className="p-6">
            <h2 className="font-display text-2xl font-bold mb-4">Pay with Razorpay</h2>
            <RazorpayCheckout
              orderId={checkoutResult.orderId}
              razorpayKeyId={checkoutResult.razorpayKeyId}
              amount={checkoutResult.depositAmount}
              customerName={details.guestName}
              customerEmail={details.guestEmail}
              customerPhone={details.guestPhone}
              onSuccess={() => setStep(4)}
            />
            <WeatherDisclaimer variant="compact" className="mt-4" />
          </CardContent>
        </Card>
      )}

      {step === 3 && checkoutResult && checkoutResult.provider === "cashfree" && checkoutResult.paymentUrl && (
        <Card>
          <CardContent className="p-6">
            <h2 className="font-display text-2xl font-bold mb-4">Pay with Cashfree</h2>
            <CashfreeCheckout
              paymentUrl={checkoutResult.paymentUrl}
              amount={checkoutResult.depositAmount}
            />
            <WeatherDisclaimer variant="compact" className="mt-4" />
          </CardContent>
        </Card>
      )}

      {step === 3 && checkoutResult && checkoutResult.provider === "stripe" && !stripePromise && (
        <div className="text-center py-16 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-3" /> Loading secure payment…
        </div>
      )}

      {step === 4 && checkoutResult && (
        <BookingConfirmation
          bookingId={checkoutResult.bookingId}
          guestEmail={details.guestEmail}
        />
      )}
    </div>
  );
}

function Field({ label, required, hint, children }: {
  label: string; required?: boolean; hint?: string; children: React.ReactNode;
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

function Row({ label, value, strong, muted }: {
  label: string; value: React.ReactNode; strong?: boolean; muted?: boolean;
}) {
  return (
    <div className={cn("flex justify-between gap-3", muted && "text-muted-foreground")}>
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("text-right", strong && "font-display text-lg font-bold text-foreground")}>
        {value}
      </span>
    </div>
  );
}
