import type { ManualPremiumPlan, PaymentSettings, PremiumPlanConfig } from "@/types";

export const MANUAL_PLANS: Record<ManualPremiumPlan, { name: string; amount: number; durationDays: number }> = {
  weekly: { name: "Weekly", amount: 49, durationDays: 7 },
  monthly: { name: "Monthly", amount: 99, durationDays: 30 },
  yearly: { name: "Yearly", amount: 299, durationDays: 365 },
};

export const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  upiId: "faynx@upi",
  qrCode: "",
  instructions: "Pay using UPI, scan the QR code, or use bank transfer. Save your UTR / transaction ID.",
  supportedCurrencies: ["INR", "USD", "EUR", "GBP"],
  prices: {
    INR: { weekly: 49, monthly: 99, yearly: 299 },
    USD: { weekly: 0.59, monthly: 1.19, yearly: 3.59 },
    EUR: { weekly: 0.55, monthly: 1.09, yearly: 3.29 },
    GBP: { weekly: 0.47, monthly: 0.93, yearly: 2.79 },
  },
  durations: { weekly: 7, monthly: 30, yearly: 365 },
};

export function normalizePaymentSettings(value?: Partial<PaymentSettings>): PaymentSettings {
  return {
    ...DEFAULT_PAYMENT_SETTINGS,
    ...value,
    prices: { ...DEFAULT_PAYMENT_SETTINGS.prices, ...(value?.prices || {}) },
    durations: { ...DEFAULT_PAYMENT_SETTINGS.durations, ...(value?.durations || {}) },
  };
}

export function planConfig(settings: PaymentSettings, plan: ManualPremiumPlan, currency: string): PremiumPlanConfig {
  const code = currency.toUpperCase();
  const defaults = MANUAL_PLANS[plan];
  const resolvedCurrency = settings.prices[code] ? code : settings.prices.USD ? "USD" : "INR";
  return { id: plan, name: defaults.name, amount: settings.prices[resolvedCurrency]?.[plan] ?? defaults.amount, currency: resolvedCurrency, durationDays: settings.durations[plan] || defaults.durationDays };
}

export function currencyForRequest(request: Request) {
  const country = request.headers.get("x-vercel-ip-country")?.toUpperCase();
  if (country === "IN") return "INR";
  if (["GB"].includes(country || "")) return "GBP";
  if (["DE", "FR", "ES", "IT", "NL", "BE", "AT", "PT", "IE", "FI"].includes(country || "")) return "EUR";
  const language = request.headers.get("accept-language")?.toLowerCase() || "";
  if (language.startsWith("hi") || language.includes("-in") || language.includes("en_in")) return "INR";
  return "USD";
}