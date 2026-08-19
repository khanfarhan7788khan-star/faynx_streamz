import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2023-10-16",
});

const PRICES: Record<string, string> = {
  monthly:  process.env.STRIPE_PRICE_MONTHLY  || "",
  yearly:   process.env.STRIPE_PRICE_YEARLY   || "",
  lifetime: process.env.STRIPE_PRICE_LIFETIME || "",
};

export async function POST(req: NextRequest) {
  try {
    const { plan, userId, email } = await req.json();
    if (!plan || !userId || !email) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

    const priceId = PRICES[plan];
    if (!priceId) return NextResponse.json({ error: "Invalid plan" }, { status: 400 });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const isLifetime = plan === "lifetime";

    const session = await stripe.checkout.sessions.create({
      mode: isLifetime ? "payment" : "subscription",
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${appUrl}/premium/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url:  `${appUrl}/premium`,
      customer_email: email,
      metadata: { userId, plan },
      ...(isLifetime ? {} : {
        subscription_data: { metadata: { userId, plan } },
      }),
    });

    return NextResponse.json({ url: session.url });
  } catch (err: any) {
    console.error("Stripe checkout error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
