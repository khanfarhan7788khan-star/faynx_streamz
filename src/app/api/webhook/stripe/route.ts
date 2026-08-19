import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getAdminDb } from "@/lib/firebase-admin";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2023-10-16" });

const getExpiry = (plan: string, periodEnd?: number): number | null => {
  if (plan === "lifetime") return null;
  if (periodEnd) return periodEnd * 1000;
  const now = Date.now();
  if (plan === "weekly") return now + 7 * 24 * 60 * 60 * 1000;
  return plan === "yearly"
    ? now + 365 * 24 * 60 * 60 * 1000
    : now + 30  * 24 * 60 * 60 * 1000;
};

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig  = req.headers.get("stripe-signature")!;
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }

  try {
    const db = getAdminDb();
    if (event.type === "checkout.session.completed") {
      const s      = event.data.object as Stripe.Checkout.Session;
      const userId = s.metadata?.userId;
      const plan   = s.metadata?.plan || "monthly";
      if (userId && s.payment_status === "paid") {
        let expiresAt = getExpiry(plan);
        let stripeSubscriptionId: string | undefined;
        if (s.subscription) {
          const sub = await stripe.subscriptions.retrieve(s.subscription as string);
          expiresAt = getExpiry(plan, sub.current_period_end);
          stripeSubscriptionId = sub.id;
        }
        await db.collection("users").doc(userId).set({
          premium:{ isPremium:true, plan, expiresAt,
            stripeCustomerId:typeof s.customer === "string" ? s.customer : undefined,
            stripeSubscriptionId, purchasedAt:Date.now() }
        }, { merge: true });
      }
    }
    else if (event.type === "invoice.payment_succeeded") {
      const inv    = event.data.object as Stripe.Invoice;
      const subId  = inv.subscription as string;
      if (subId) {
        const sub    = await stripe.subscriptions.retrieve(subId);
        const userId = sub.metadata?.userId;
        const plan   = sub.metadata?.plan || "monthly";
        if (userId) await db.collection("users").doc(userId).set({
          premium:{ isPremium:true, plan,
            expiresAt:getExpiry(plan, sub.current_period_end),
            stripeCustomerId:inv.customer,
            stripeSubscriptionId:subId, purchasedAt:Date.now() }
        }, { merge: true });
      }
    }
    else if (event.type === "customer.subscription.deleted") {
      const sub    = event.data.object as Stripe.Subscription;
      const userId = sub.metadata?.userId;
      if (userId) await db.collection("users").doc(userId).set({
        premium:{ isPremium:false, plan:null, expiresAt:null }
      }, { merge: true });
    }
    else if (event.type === "customer.subscription.updated") {
      const sub = event.data.object as Stripe.Subscription;
      const userId = sub.metadata?.userId;
      const plan = sub.metadata?.plan || "monthly";
      if (userId) await db.collection("users").doc(userId).set({
        premium: {
          isPremium: sub.status === "active" || sub.status === "trialing",
          plan, expiresAt: getExpiry(plan, sub.current_period_end),
          stripeCustomerId: typeof sub.customer === "string" ? sub.customer : undefined,
          stripeSubscriptionId: sub.id,
        },
      }, { merge: true });
    }
    else if (event.type === "invoice.payment_failed") {
      const inv = event.data.object as Stripe.Invoice;
      const subId = inv.subscription as string;
      if (subId) {
        const sub = await stripe.subscriptions.retrieve(subId);
        const userId = sub.metadata?.userId;
        if (userId) await db.collection("users").doc(userId).set({
          premium: { isPremium: false, expiresAt: null },
        }, { merge: true });
      }
    }
  } catch (err) {
    console.error("Webhook error:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
