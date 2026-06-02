import { useState } from "react";
import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { formatINR } from "@/hooks/useStripe";

type Props = {
  depositAmount: number;
  onSuccess: () => void;
};

export default function PaymentForm({ depositAmount, onSuccess }: Props) {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setSubmitting(true);
    setErrorMsg(null);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: "if_required",
    });
    if (error) {
      setErrorMsg(error.message ?? "Payment failed");
      setSubmitting(false);
      return;
    }
    if (paymentIntent?.status === "succeeded") {
      onSuccess();
    } else {
      setErrorMsg(`Payment status: ${paymentIntent?.status ?? "unknown"}`);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <PaymentElement options={{ layout: "tabs" }} />
      {errorMsg && (
        <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md p-3">
          {errorMsg}
        </p>
      )}
      <Button
        type="submit"
        disabled={!stripe || submitting}
        className="w-full h-12 text-base font-semibold"
        size="lg"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Processing…
          </>
        ) : (
          <>Pay deposit · {formatINR(depositAmount)}</>
        )}
      </Button>
      <p className="text-xs text-muted-foreground text-center">
        Secured by Stripe. Test card: 4242 4242 4242 4242 · any future expiry · any CVC.
      </p>
    </form>
  );
}