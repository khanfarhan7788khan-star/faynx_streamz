import { NextRequest, NextResponse } from "next/server";
import { getCurrencyFromRequest, getPrices } from "@/lib/stripe-pricing";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const currency = getCurrencyFromRequest(req);
    return NextResponse.json({ currency, prices: await getPrices(currency) });
  } catch (error) {
    console.error("Stripe prices error:", error);
    return NextResponse.json({ error: "Pricing is temporarily unavailable" }, { status: 503 });
  }
}
