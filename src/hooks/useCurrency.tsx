import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { SiteConfig, type CurrencyCode } from "@/config/siteConfig";

const STORAGE_KEY = "andaman:currency";

type CurrencyMeta = { code: CurrencyCode; symbol: string; flag: string; locale: string };

export const CURRENCIES: CurrencyMeta[] = [
  { code: "INR", symbol: "₹", flag: "🇮🇳", locale: "en-IN" },
  { code: "USD", symbol: "$", flag: "🇺🇸", locale: "en-US" },
  { code: "EUR", symbol: "€", flag: "🇪🇺", locale: "de-DE" },
  { code: "GBP", symbol: "£", flag: "🇬🇧", locale: "en-GB" },
  { code: "AUD", symbol: "A$", flag: "🇦🇺", locale: "en-AU" },
  { code: "SGD", symbol: "S$", flag: "🇸🇬", locale: "en-SG" },
];

type CurrencyContextValue = {
  currency: CurrencyCode;
  meta: CurrencyMeta;
  setCurrency: (c: CurrencyCode) => void;
  /** Convert an INR amount to the active currency. */
  convert: (inrAmount: number) => number;
  /** Format an INR amount in the active currency (e.g. "$1,250"). */
  format: (inrAmount: number, opts?: { decimals?: number }) => string;
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    if (typeof window === "undefined") return SiteConfig.baseCurrency;
    const stored = window.localStorage.getItem(STORAGE_KEY) as CurrencyCode | null;
    return stored && CURRENCIES.some((c) => c.code === stored) ? stored : SiteConfig.baseCurrency;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, currency);
    } catch {
      /* ignore quota errors */
    }
  }, [currency]);

  const setCurrency = useCallback((c: CurrencyCode) => setCurrencyState(c), []);

  const meta = useMemo(
    () => CURRENCIES.find((c) => c.code === currency) ?? CURRENCIES[0],
    [currency],
  );

  const convert = useCallback(
    (inrAmount: number) => inrAmount * (SiteConfig.exchangeRates[currency] ?? 1),
    [currency],
  );

  const format = useCallback(
    (inrAmount: number, opts?: { decimals?: number }) => {
      const amount = convert(inrAmount);
      const decimals = opts?.decimals ?? (currency === "INR" ? 0 : 2);
      return new Intl.NumberFormat(meta.locale, {
        style: "currency",
        currency: meta.code,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(amount);
    },
    [convert, currency, meta],
  );

  const value = useMemo<CurrencyContextValue>(
    () => ({ currency, meta, setCurrency, convert, format }),
    [currency, meta, setCurrency, convert, format],
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used within CurrencyProvider");
  return ctx;
}