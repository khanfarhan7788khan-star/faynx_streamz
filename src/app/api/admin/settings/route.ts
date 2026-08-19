import { NextRequest, NextResponse } from "next/server";
import { getAdminDb, verifyAdminBearerToken } from "@/lib/firebase-admin";
import { normalizePaymentSettings } from "@/lib/manual-pricing";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await verifyAdminBearerToken(req.headers.get("authorization"));
    const snap = await getAdminDb().collection("appSettings").doc("payments").get();
    return NextResponse.json({ settings: normalizePaymentSettings(snap.exists ? snap.data() as never : undefined) });
  } catch { return NextResponse.json({ error: "Admin access required" }, { status: 403 }); }
}

export async function PUT(req: NextRequest) {
  try {
    const admin = await verifyAdminBearerToken(req.headers.get("authorization"));
    const settings = normalizePaymentSettings(await req.json());
    if (!settings.upiId || !settings.instructions || !settings.prices.INR) return NextResponse.json({ error: "UPI ID, instructions, and INR prices are required" }, { status: 400 });
    await getAdminDb().collection("appSettings").doc("payments").set({ ...settings, updatedAt: Date.now(), updatedBy: { uid: admin.uid, email: admin.email } }, { merge: true });
    return NextResponse.json({ settings });
  } catch (error: any) { return NextResponse.json({ error: error.message || "Unable to save settings" }, { status: 400 }); }
}
