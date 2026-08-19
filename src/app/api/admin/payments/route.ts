import { NextRequest, NextResponse } from "next/server";
import { verifyAdminBearerToken, getAdminDb } from "@/lib/firebase-admin";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await verifyAdminBearerToken(req.headers.get("authorization"));
    const status = req.nextUrl.searchParams.get("status");
    const snap = await getAdminDb().collection("manualPayments").get();
    const payments = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Array<Record<string, any> & { id: string }>;
    const filtered = payments
      .filter(payment => !status || payment.status === status)
      .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
    return NextResponse.json({ payments: filtered });
  } catch (error) {
    console.error("Admin payments error:", error);
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
}
