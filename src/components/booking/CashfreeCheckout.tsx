import { Button } from "@/components/ui/button";
import { ExternalLink, Loader2 } from "lucide-react";
import { formatINR } from "@/hooks/useStripe";

type Props = {
  paymentUrl: string;
  amount: number;
  onRedirect?: () => void;
};

export default function CashfreeCheckout({ paymentUrl, amount, onRedirect }: Props) {
  const handlePay = () => {
    onRedirect?.();
    window.location.href = paymentUrl;
  };

  return (
    <div className="space-y-4 py-4">
      <p className="text-sm text-muted-foreground text-center">
        You will be redirected to Cashfree&apos;s secure payment page to complete your deposit.
      </p>
      <Button onClick={handlePay} className="w-full h-12" size="lg">
        <ExternalLink className="h-4 w-4 mr-2" />
        Pay deposit · {formatINR(amount)} via Cashfree
      </Button>
      <p className="text-xs text-muted-foreground text-center">
        After payment, return to this page or check your email for confirmation.
      </p>
    </div>
  );
}

export function CashfreePending({ amount }: { amount: number }) {
  return (
    <div className="flex items-center justify-center gap-2 py-8 text-muted-foreground">
      <Loader2 className="h-5 w-5 animate-spin" />
      Preparing Cashfree payment link for {formatINR(amount)}…
    </div>
  );
}
