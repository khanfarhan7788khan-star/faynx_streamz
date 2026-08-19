import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getAdminDb, verifyBearerToken } from "@/lib/firebase-admin";
import { normalizePaymentSettings, planConfig } from "@/lib/manual-pricing";
import type { ManualPremiumPlan, PaymentMethod } from "@/types";

export const dynamic = "force-dynamic";

const methods: PaymentMethod[] = ["upi", "qr", "bank_transfer"];

export async function GET(req: NextRequest) {
  try {
    const user = await verifyBearerToken(req.headers.get("authorization"));
    const snap = await getAdminDb().collection("manualPayments").where("userId", "==", user.uid).get();
    return NextResponse.json({ payments: snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) });
  } catch (error) {
    console.error("Payment history error:", error);
    return NextResponse.json({ error: "Unable to load payments" }, { status: 401 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await verifyBearerToken(req.headers.get("authorization"));
    const body = await req.json();
    const plan = body.plan as ManualPremiumPlan;
    const currency = String(body.currency || "INR").toUpperCase();
    if (!["weekly", "monthly", "yearly"].includes(plan) || !methods.includes(body.paymentMethod)) {
      return NextResponse.json({ error: "Invalid plan or payment method" }, { status: 400 });
    }
    if (!body.name || !body.email || !body.phone || !body.utr || !body.paymentDate) {
      return NextResponse.json({ error: "Complete all required payment fields" }, { status: 400 });
    }
    const db = getAdminDb();
    const settingsSnap = await db.collection("appSettings").doc("payments").get();
    const settings = normalizePaymentSettings(settingsSnap.exists ? settingsSnap.data() as never : undefined);
    const expected = planConfig(settings, plan, currency);
    if (Number(body.amount) !== expected.amount || currency !== expected.currency) {
      return NextResponse.json({ error: "Amount or currency does not match the selected plan" }, { status: 400 });
    }
    const screenshot = typeof body.screenshot === "string" ? body.screenshot : "";
    if (screenshot.length > 2_500_000) return NextResponse.json({ error: "Screenshot is too large" }, { status: 413 });
    const duplicate = await db.collection("manualPayments").where("userId", "==", user.uid).where("utr", "==", String(body.utr).trim()).get();
    if (!duplicate.empty) return NextResponse.json({ error: "This transaction has already been submitted" }, { status: 409 });

    const orderId = `FX-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 8).toUpperCase()}`;
    const payment = {
      orderId, userId: user.uid, userEmail: user.email || body.email, userPhone: String(body.phone).trim(), userName: String(body.name).trim(),
      plan, amount: expected.amount, currency: expected.currency, paymentMethod: body.paymentMethod, utr: String(body.utr).trim(), paymentDate: body.paymentDate,
      screenshot, status: "pending", codeStatus: "none", premiumCode: null, activationDate: null, expiryDate: null,
      adminVerification: null, createdAt: Date.now(), updatedAt: Date.now(),
    };
    const ref = db.collection("manualPayments").doc();
    await ref.set(payment);
    await db.collection("adminNotifications").doc().set({ type: "manual_payment", paymentId: ref.id, orderId, ...payment, read: false, createdAt: Date.now() });
    return NextResponse.json({ payment: { id: ref.id, ...payment } }, { status: 201 });
  } catch (error) {
    console.error("Manual payment submission error:", error);
    return NextResponse.json({ error: "Unable to submit payment" }, { status: 500 });
  }
}