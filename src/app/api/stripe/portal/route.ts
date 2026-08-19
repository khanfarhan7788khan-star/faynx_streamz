import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe-pricing";
import { verifyBearerToken, getAdminDb } from "@/lib/firebase-admin";

export async function POST(req: NextRequest) {
  try {
    const decoded = await verifyBearerToken(req.headers.get("authorization"));
    const user = await getAdminDb().collection("users").doc(decoded.uid).get();
    const customerId = user.data()?.premium?.stripeCustomerId;
    if (!customerId) return NextResponse.json({ error: "No billing account found" }, { status: 404 });
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${appUrl}/premium`,
    });
    return NextResponse.json({ url: session.url });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
