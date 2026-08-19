import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getFirestore, doc, updateDoc } from "firebase/firestore";
import { initializeApp, getApps } from "firebase/app";

// Standalone Firebase init for server-side use
const cfg = {
  apiKey:    process.env.NEXT_PUBLIC_FIREBASE_API_KEY      ?? "AIzaSyDuiIW_Q6Zb3b6ygl_XPbdd04aBzK-XKQw",
  authDomain:process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN  ?? "streamx-faynx-tech.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID   ?? "streamx-faynx-tech",
};
const app = getApps().length ? getApps()[0] : initializeApp(cfg);
const db  = getFirestore(app);

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2023-10-16",
});

const getExpiry = (plan: string, periodEnd?: number): number | null => {
  if (plan === "lifetime") return null;
  if (periodEnd) return periodEnd * 1000;
  const now = Date.now();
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
    if (event.type === "checkout.session.completed") {
      const s      = event.data.object as Stripe.Checkout.Session;
      const userId = s.metadata?.userId;
      const plan   = s.metadata?.plan || "lifetime";
      if (userId) await updateDoc(doc(db,"users",userId),{
        premium:{ isPremium:true, plan, expiresAt:getExpiry(plan),
          stripeCustomerId:s.customer, purchasedAt:Date.now() }
      });
    }
    else if (event.type === "invoice.payment_succeeded") {
      const inv    = event.data.object as Stripe.Invoice;
      const subId  = inv.subscription as string;
      if (subId) {
        const sub    = await stripe.subscriptions.retrieve(subId);
        const userId = sub.metadata?.userId;
        const plan   = sub.metadata?.plan || "monthly";
        if (userId) await updateDoc(doc(db,"users",userId),{
          premium:{ isPremium:true, plan,
            expiresAt:getExpiry(plan, sub.current_period_end),
            stripeCustomerId:inv.customer,
            stripeSubscriptionId:subId, purchasedAt:Date.now() }
        });
      }
    }
    else if (event.type === "customer.subscription.deleted") {
      const sub    = event.data.object as Stripe.Subscription;
      const userId = sub.metadata?.userId;
      if (userId) await updateDoc(doc(db,"users",userId),{
        premium:{ isPremium:false, plan:null, expiresAt:null }
      });
    }
  } catch (err) { console.error("Webhook error:", err); }

  return NextResponse.json({ received: true });
}
