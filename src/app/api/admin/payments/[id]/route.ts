import { NextRequest, NextResponse } from "next/server";
import { createHash, randomBytes } from "crypto";
import { getAdminDb, verifyAdminBearerToken } from "@/lib/firebase-admin";

export const dynamic = "force-dynamic";

function hashCode(code: string) { return createHash("sha256").update(code).digest("hex"); }
function makeCode() {
  const value = randomBytes(9).toString("base64url").replace(/[-_]/g, "").toUpperCase().slice(0, 12);
  return `FAYNX-${value.slice(0, 4)}-${value.slice(4, 8)}-${value.slice(8, 12)}`;
}

export async function PATCH(req: NextRequest, { params: rawParams }: { params: Promise<{ id: string }> }) {
  const params = await rawParams;
  try {
    const admin = await verifyAdminBearerToken(req.headers.get("authorization"));
    const { action } = await req.json();
    const db = getAdminDb();
    const paymentRef = db.collection("manualPayments").doc(params.id);
    const result = await db.runTransaction(async transaction => {
      const paymentSnap = await transaction.get(paymentRef);
      if (!paymentSnap.exists) throw new Error("Payment not found");
      const payment = paymentSnap.data() as Record<string, any>;
      const now = Date.now();
      if (action === "verify") {
        if (payment.status !== "pending") throw new Error("Only pending payments can be verified");
        transaction.update(paymentRef, { status: "verified", adminVerification: { adminId: admin.uid, adminEmail: admin.email, verifiedAt: now }, updatedAt: now });
        return { status: "verified" };
      }
      if (action === "reject") {
        if (["activated", "rejected"].includes(payment.status)) throw new Error("Payment cannot be rejected");
        transaction.update(paymentRef, { status: "rejected", adminVerification: { adminId: admin.uid, adminEmail: admin.email, rejectedAt: now }, updatedAt: now });
        return { status: "rejected" };
      }
      if (action === "generate_code") {
        if (payment.status !== "verified") throw new Error("Verify the payment before generating a code");
        if (payment.premiumCode) throw new Error("A code has already been generated");
        const code = makeCode();
        const codeHash = hashCode(code);
        const codeRef = db.collection("premiumCodes").doc(codeHash);
        if ((await transaction.get(codeRef)).exists) throw new Error("Code collision, please try again");
        const settingsSnap = await transaction.get(db.collection("appSettings").doc("payments"));
        const durationDays = (settingsSnap.data()?.durations?.[payment.plan] || 30) as number;
        transaction.create(codeRef, { codeHash, codePreview: `${code.slice(0, 10)}...`, paymentId: params.id, orderId: payment.orderId, userId: payment.userId, plan: payment.plan, status: "generated", expiresAt: now + durationDays * 86400000, createdAt: now, updatedAt: now });
        transaction.update(paymentRef, { premiumCode: code, codeStatus: "generated", codeHash, updatedAt: now });
        return { status: "generated", code };
      }
      throw new Error("Unknown action");
    });
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Unable to update payment" }, { status: 400 });
  }
}
