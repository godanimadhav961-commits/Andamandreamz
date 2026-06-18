import { PaymentConfig, type PaymentProvider } from "@/config/paymentConfig";
import { cn } from "@/lib/utils";
import { CreditCard, IndianRupee, Link2 } from "lucide-react";

const ICONS: Record<PaymentProvider, typeof CreditCard> = {
  stripe: CreditCard,
  razorpay: IndianRupee,
  cashfree: Link2,
};

type Props = {
  value: PaymentProvider;
  onChange: (provider: PaymentProvider) => void;
  disabled?: boolean;
};

export default function PaymentProviderSelector({ value, onChange, disabled }: Props) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">Payment method</p>
      <div className="grid gap-2 sm:grid-cols-3">
        {PaymentConfig.enabledProviders.map((provider) => {
          const Icon = ICONS[provider];
          const active = value === provider;
          return (
            <button
              key={provider}
              type="button"
              disabled={disabled}
              onClick={() => onChange(provider)}
              className={cn(
                "flex items-center gap-2 rounded-lg border p-3 text-sm transition-colors",
                active
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-border hover:border-primary/50",
                disabled && "opacity-50 cursor-not-allowed",
              )}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              <span>{PaymentConfig.labels[provider]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
