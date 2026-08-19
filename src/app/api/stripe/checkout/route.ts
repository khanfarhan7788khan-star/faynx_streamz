import { NextRequest, NextResponse } from "next/server";
import { getCurrencyFromRequest, getPriceId, stripe, type Plan } from "@/lib/stripe-pricing";
import { verifyBearerToken } from "@/lib/firebase-admin";

export async function POST(req: NextRequest) {
  try {
    const { plan } = await req.json() as { plan?: Plan };
    if (!plan || !["monthly", "yearly", "lifetime"].includes(plan)) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
    }

    const decoded = await verifyBearerToken(req.headers.get("authorization"));
    const currency = getCurrencyFromRequest(req);
    const priceId = getPriceId(plan, currency);
    if (!priceId) return NextResponse.json({ error: "Invalid plan" }, { status: 400 });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const isLifetime = plan === "lifetime";

    const session = await stripe.checkout.sessions.create({
      mode: isLifetime ? "payment" : "subscription",
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${appUrl}/premium/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url:  `${appUrl}/premium`,
      customer_email: decoded.email,
      metadata: { userId: decoded.uid, plan, currency },
      ...(isLifetime ? {} : {
        subscription_data: { metadata: { userId: decoded.uid, plan, currency } },
      }),
    });

    return NextResponse.json({ url: session.url });
  } catch (err: any) {
    console.error("Stripe checkout error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
