import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { getAdminDb, verifyBearerToken } from "@/lib/firebase-admin";
import { normalizePaymentSettings } from "@/lib/manual-pricing";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const user = await verifyBearerToken(req.headers.get("authorization"));
    const code = String((await req.json()).code || "").trim().toUpperCase();
    if (!/^FAYNX-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) return NextResponse.json({ error: "Invalid premium code" }, { status: 400 });
    const db = getAdminDb();
    const codeRef = db.collection("premiumCodes").doc(createHash("sha256").update(code).digest("hex"));
    const userRef = db.collection("users").doc(user.uid);
    const now = Date.now();
    const result = await db.runTransaction(async transaction => {
      const codeSnap = await transaction.get(codeRef);
      if (!codeSnap.exists) throw new Error("Invalid premium code");
      const data = codeSnap.data() as Record<string, any>;
      if (data.status === "used") throw new Error("This code has already been used");
      if (data.status === "expired") throw new Error("This code has expired");
      if (data.userId !== user.uid) throw new Error("This code belongs to another account");
      const paymentRef = db.collection("manualPayments").doc(data.paymentId);
      const paymentSnap = await transaction.get(paymentRef);
      if (!paymentSnap.exists || paymentSnap.data()?.status !== "verified") throw new Error("Payment is not verified");
      const settingsSnap = await transaction.get(db.collection("appSettings").doc("payments"));
      const settings = normalizePaymentSettings(settingsSnap.exists ? settingsSnap.data() as never : undefined);
      if (data.expiresAt && data.expiresAt <= now) { transaction.update(codeRef, { status: "expired", updatedAt: now }); throw new Error("This code has expired"); }
      const duration = settings.durations[data.plan as keyof typeof settings.durations] || 30;
      const currentUser = await transaction.get(userRef);
      const previous = currentUser.data()?.premium;
      const base = previous?.isPremium && previous.expiresAt && previous.expiresAt > now ? previous.expiresAt : now;
      const expiryDate = base + duration * 86400000;
      transaction.update(codeRef, { status: "used", redeemedBy: user.uid, redeemedAt: now, updatedAt: now });
      transaction.update(paymentRef, { status: "activated", codeStatus: "used", activationDate: now, expiryDate, updatedAt: now });
      transaction.set(userRef, { premium: { isPremium: true, plan: data.plan, expiresAt: expiryDate, paymentId: data.paymentId, purchasedAt: now } }, { merge: true });
      return { plan: data.plan, expiresAt: expiryDate };
    });
    return NextResponse.json({ success: true, ...result });
  } catch (error: any) { return NextResponse.json({ error: error.message || "Unable to redeem code" }, { status: 400 }); }
}
