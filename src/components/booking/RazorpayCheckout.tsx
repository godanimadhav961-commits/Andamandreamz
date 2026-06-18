import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { formatINR } from "@/hooks/useStripe";

type Props = {
  orderId: string;
  razorpayKeyId: string;
  amount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  onSuccess: () => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Razorpay"));
    document.body.appendChild(script);
  });
}

export default function RazorpayCheckout({
  orderId, razorpayKeyId, amount, customerName, customerEmail, customerPhone, onSuccess,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCheckout = async () => {
    setLoading(true);
    setError(null);
    try {
      await loadRazorpayScript();
      const rzp = new window.Razorpay!({
        key: razorpayKeyId,
        amount: Math.round(amount * 100),
        currency: "INR",
        name: "Andaman Fiesta",
        description: "Trip deposit",
        order_id: orderId,
        prefill: { name: customerName, email: customerEmail, contact: customerPhone },
        handler: () => onSuccess(),
        modal: { ondismiss: () => setLoading(false) },
      });
      rzp.open();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Razorpay failed to load");
      setLoading(false);
    }
  };

  useEffect(() => {
    openCheckout();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- auto-open once on mount
  }, []);

  return (
    <div className="space-y-4 text-center py-6">
      {loading && (
        <div className="flex items-center justify-center gap-2 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          Opening Razorpay checkout…
        </div>
      )}
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button onClick={openCheckout} disabled={loading} className="w-full" size="lg">
        Pay deposit · {formatINR(amount)}
      </Button>
    </div>
  );
}
