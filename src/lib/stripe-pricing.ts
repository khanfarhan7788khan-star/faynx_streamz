import Stripe from "stripe";

export type Plan = "monthly" | "yearly" | "lifetime";
export type Currency = "inr" | "usd" | "eur" | "gbp" | "aud" | "cad";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2023-10-16",
});

const planKeys: Record<Plan, string> = {
  monthly: "MONTHLY",
  yearly: "YEARLY",
  lifetime: "LIFETIME",
};

function countryCurrency(country: string | null, language: string | null): Currency {
  const code = country?.toUpperCase();
  if (code === "IN") return "inr";
  if (code === "GB") return "gbp";
  if (["DE", "FR", "ES", "IT", "NL", "BE", "AT", "PT", "IE", "FI"].includes(code || "")) return "eur";
  if (code === "AU") return "aud";
  if (code === "CA") return "cad";
  if (language?.toLowerCase().startsWith("hi")) return "inr";
  return "usd";
}

export function getCurrencyFromRequest(request: Request): Currency {
  return countryCurrency(
    request.headers.get("x-vercel-ip-country") || request.headers.get("cf-ipcountry"),
    request.headers.get("accept-language"),
  );
}

export function getPriceId(plan: Plan, currency: Currency) {
  const key = `STRIPE_PRICE_${planKeys[plan]}_${currency.toUpperCase()}`;
  return process.env[key] || (currency === "usd" ? process.env[`STRIPE_PRICE_${planKeys[plan]}`] : "") || "";
}

export async function getPrices(currency: Currency) {
  const entries = await Promise.all((Object.keys(planKeys) as Plan[]).map(async plan => {
    const id = getPriceId(plan, currency);
    if (!id) return [plan, null] as const;
    const price = await stripe.prices.retrieve(id);
    return [plan, {
      amount: price.unit_amount || 0,
      currency: price.currency.toUpperCase(),
      recurring: price.recurring?.interval || null,
    }] as const;
  }));
  return Object.fromEntries(entries);
}
