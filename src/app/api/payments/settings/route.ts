import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { currencyForRequest, normalizePaymentSettings, planConfig } from "@/lib/manual-pricing";
import type { ManualPremiumPlan } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const snap = await getAdminDb().collection("appSettings").doc("payments").get();
    const settings = normalizePaymentSettings(snap.exists ? snap.data() as never : undefined);
    const currency = currencyForRequest(req);
    const plans = (Object.keys(settings.durations) as ManualPremiumPlan[]).map(plan => planConfig(settings, plan, currency));
    return NextResponse.json({ upiId: settings.upiId, qrCode: settings.qrCode, instructions: settings.instructions, currency, plans, supportedCurrencies: settings.supportedCurrencies });
  } catch (error) {
    console.error("Payment settings error:", error);
    const settings = normalizePaymentSettings();
    const currency = currencyForRequest(req);
    const plans = (Object.keys(settings.durations) as ManualPremiumPlan[]).map(plan => planConfig(settings, plan, currency));
    return NextResponse.json({ upiId: settings.upiId, qrCode: settings.qrCode, instructions: settings.instructions, currency, plans, supportedCurrencies: settings.supportedCurrencies });
  }
}