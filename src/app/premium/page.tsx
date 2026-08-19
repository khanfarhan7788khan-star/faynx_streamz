"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Crown, Zap, Check, X, Star, Shield, Tv2,
  CreditCard, RefreshCw, Calendar, Infinity, LogIn, ExternalLink
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const PLANS = [
  {
    id: "monthly",
    name: "Monthly",
    icon: <Calendar size={20}/>,
    price: 499,
    period: "/month",
    priceNote: "Billed monthly",
    badge: null,
    color: "rgba(229,9,20,0.15)",
    border: "rgba(229,9,20,0.3)",
  },
  {
    id: "yearly",
    name: "Yearly",
    icon: <Star size={20}/>,
    price: 2999,
    period: "/year",
    priceNote: "Save 50% vs monthly",
    badge: "BEST VALUE",
    color: "rgba(229,9,20,0.22)",
    border: "rgba(229,9,20,0.6)",
  },
  {
    id: "lifetime",
    name: "Lifetime",
    icon: <Infinity size={20}/>,
    price: 7999,
    period: " once",
    priceNote: "Pay once, own forever",
    badge: "MOST POPULAR",
    color: "rgba(255,107,53,0.15)",
    border: "rgba(255,107,53,0.5)",
  },
];

const FEATURES = [
  { name: "Ad-free experience",      free: false, premium: true },
  { name: "All 17+ streaming servers", free: true,  premium: true },
  { name: "HD/4K quality",           free: true,  premium: true },
  { name: "Continue Watching",       free: true,  premium: true },
  { name: "Watchlist sync",          free: true,  premium: true },
  { name: "Priority server access",  free: false, premium: true },
  { name: "No interruptions",        free: false, premium: true },
  { name: "Early feature access",    free: false, premium: true },
];

export default function PremiumPage() {
  const { user, loading, isPremium, premium } = useAuth();
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState("yearly");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [currency, setCurrency] = useState("usd");
  const [prices, setPrices] = useState<Record<string, { amount: number; currency: string }>>({});

  useEffect(() => {
    fetch("/api/stripe/prices")
      .then(res => res.ok ? res.json() : Promise.reject())
      .then(data => { setCurrency(data.currency || "usd"); setPrices(data.prices || {}); })
      .catch(() => {});
  }, []);

  const formatPrice = (plan: typeof PLANS[number]) => {
    const amount = prices[plan.id]?.amount ?? plan.price;
    const code = prices[plan.id]?.currency || currency;
    return new Intl.NumberFormat(undefined, { style: "currency", currency: code.toUpperCase() }).format(amount / 100);
  };

  const handleCheckout = async () => {
    if (!user) { router.push("/login?next=/premium"); return; }
    setBusy(true); setErr("");
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${await user.getIdToken()}` },
        body: JSON.stringify({ plan: selectedPlan }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else setErr(data.error || "Something went wrong. Try again.");
    } catch { setErr("Network error. Check your connection."); }
    finally { setBusy(false); }
  };

  const handlePortal = async () => {
    if (!premium?.stripeCustomerId) return;
    setBusy(true);
    try {
      const res = await fetch("/api/stripe/portal", {
        method: "POST",
        headers: { Authorization: `Bearer ${await user?.getIdToken()}` },
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
    } catch {}
    finally { setBusy(false); }
  };

  const expiryDate = premium?.expiresAt
    ? new Date(premium.expiresAt).toLocaleDateString("en-US", { day:"numeric", month:"long", year:"numeric" })
    : null;
  const daysLeft = premium?.expiresAt
    ? Math.max(0, Math.ceil((premium.expiresAt - Date.now()) / 86400000))
    : null;

  return (
    <div className="min-h-screen pt-20 pb-20 px-4 sm:px-6 relative overflow-hidden" style={{ background:"#080808" }}>
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden grid-bg opacity-40"/>
      <div className="absolute inset-0 pointer-events-none">
        <div style={{ position:"absolute", top:"-10%", left:"50%", transform:"translateX(-50%)", width:"800px", height:"400px", background:"radial-gradient(ellipse,rgba(229,9,20,0.1) 0%,transparent 70%)", filter:"blur(40px)" }}/>
      </div>

      <div className="max-w-5xl mx-auto relative z-10">

        {/* ── ACTIVE PREMIUM BANNER ── */}
        {isPremium && (
          <div className="rounded-2xl p-6 mb-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5"
            style={{ background:"linear-gradient(135deg,rgba(229,9,20,0.15),rgba(255,107,53,0.1))", border:"1px solid rgba(229,9,20,0.35)", boxShadow:"0 0 40px rgba(229,9,20,0.1)" }}>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
                style={{ background:"linear-gradient(135deg,#e50914,#ff6b35)", boxShadow:"0 0 24px rgba(229,9,20,0.5)" }}>
                <Crown size={26} className="text-white" fill="white"/>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="font-['Orbitron'] font-bold text-white text-lg tracking-wider">PREMIUM ACTIVE</h2>
                  <span className="badge badge-gold">✓ AD-FREE</span>
                </div>
                <p className="text-gray-400 text-sm">
                  Plan: <span className="text-white font-semibold capitalize">{premium?.plan}</span>
                  {premium?.expiresAt
                    ? <> · Expires <span className="text-white font-semibold">{expiryDate}</span> ({daysLeft}d left)</>
                    : <> · <span className="text-green-400 font-semibold">Lifetime Access</span></>}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              {premium?.stripeCustomerId && (
                <button onClick={handlePortal} disabled={busy}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white transition-all"
                  style={{ background:"rgba(229,9,20,0.15)", border:"1px solid rgba(229,9,20,0.3)" }}>
                  <CreditCard size={14}/>Manage Billing
                  <ExternalLink size={12}/>
                </button>
              )}
              <Link href="/" className="btn-primary" style={{ padding:"10px 20px", fontSize:"13px" }}>
                <Zap size={14} fill="white"/>Watch Now
              </Link>
            </div>
          </div>
        )}

        {/* ── HEADER ── */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6"
            style={{ background:"rgba(229,9,20,0.1)", border:"1px solid rgba(229,9,20,0.25)" }}>
            <Crown size={14} style={{ color:"#ff4444" }}/>
            <span className="text-[12px] font-bold tracking-widest uppercase" style={{ color:"#ff6b6b" }}>
              FAYNX PREMIUM
            </span>
          </div>
          <h1 className="font-['Orbitron'] font-bold text-white mb-4"
            style={{ fontSize:"clamp(2rem,5vw,3.5rem)", letterSpacing:"0.04em", lineHeight:1 }}>
            STREAM WITHOUT
            <br/>
            <span style={{ background:"linear-gradient(135deg,#e50914,#ff6b35)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
              INTERRUPTIONS
            </span>
          </h1>
          <p className="text-gray-400 text-lg max-w-xl mx-auto leading-relaxed">
            Remove all ads permanently. One payment, unlimited ad-free streaming.
          </p>
        </div>

        {/* ── FEATURE COMPARISON ── */}
        <div className="rounded-2xl overflow-hidden mb-12"
          style={{ border:"1px solid rgba(229,9,20,0.15)" }}>
          <div className="grid grid-cols-3 text-center py-4 px-6"
            style={{ background:"rgba(14,14,14,0.9)", borderBottom:"1px solid rgba(229,9,20,0.1)" }}>
            <div className="text-left text-sm font-bold text-gray-400 uppercase tracking-wider">Feature</div>
            <div className="text-sm font-bold text-gray-500 uppercase tracking-wider">Free</div>
            <div className="text-sm font-bold uppercase tracking-wider"
              style={{ color:"#ff4444" }}>Premium</div>
          </div>
          {FEATURES.map((f, i) => (
            <div key={f.name}
              className="grid grid-cols-3 text-center py-3.5 px-6 items-center"
              style={{ background: i%2===0 ? "rgba(255,255,255,0.01)" : "transparent", borderBottom: i<FEATURES.length-1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>
              <div className="text-left text-sm text-gray-300">{f.name}</div>
              <div className="flex justify-center">
                {f.free
                  ? <Check size={16} className="text-green-500"/>
                  : <X size={16} className="text-gray-700"/>}
              </div>
              <div className="flex justify-center">
                <Check size={16} style={{ color:"#e50914" }}/>
              </div>
            </div>
          ))}
        </div>

        {/* ── PLANS ── */}
        <h2 className="font-['Orbitron'] font-bold text-white text-center text-xl tracking-wider mb-6">
          CHOOSE YOUR PLAN
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {PLANS.map(plan => (
            <button key={plan.id} onClick={() => setSelectedPlan(plan.id)}
              className="relative rounded-2xl p-6 text-left transition-all duration-200 cursor-pointer"
              style={{
                background: selectedPlan===plan.id ? plan.color : "rgba(255,255,255,0.03)",
                border: `2px solid ${selectedPlan===plan.id ? plan.border : "rgba(255,255,255,0.07)"}`,
                boxShadow: selectedPlan===plan.id ? `0 0 30px ${plan.border.replace("0.","0.15")}` : "none",
                transform: selectedPlan===plan.id ? "translateY(-4px)" : "none",
              }}>
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[10px] font-bold text-white whitespace-nowrap"
                  style={{ background:"linear-gradient(135deg,#e50914,#ff6b35)" }}>
                  {plan.badge}
                </div>
              )}
              <div className="flex items-center gap-2 mb-4" style={{ color: selectedPlan===plan.id ? "#ff4444" : "#666" }}>
                {plan.icon}
                <span className="font-bold text-sm tracking-wider uppercase">{plan.name}</span>
              </div>
              <div className="mb-1">
                <span className="text-white font-['Orbitron'] font-bold text-3xl">{formatPrice(plan)}</span>
                <span className="text-gray-500 text-sm">{plan.period}</span>
              </div>
              <p className="text-xs text-gray-600">{plan.priceNote}</p>
              {selectedPlan===plan.id && (
                <div className="mt-3 flex items-center gap-1.5 text-xs font-bold" style={{ color:"#ff4444" }}>
                  <Check size={13}/>Selected
                </div>
              )}
            </button>
          ))}
        </div>

        {/* ── CTA ── */}
        {err && (
          <div className="rounded-xl px-4 py-3 text-sm text-red-400 mb-4 text-center"
            style={{ background:"rgba(229,9,20,0.08)", border:"1px solid rgba(229,9,20,0.2)" }}>
            {err}
          </div>
        )}

        {!user ? (
          <div className="text-center">
            <Link href="/login?next=/premium"
              className="inline-flex items-center gap-2 btn-primary text-base px-10 py-4 rounded-2xl">
              <LogIn size={18}/>Sign In to Continue
            </Link>
            <p className="text-gray-600 text-sm mt-3">Create a free account first</p>
          </div>
        ) : isPremium ? (
          <div className="text-center">
            <p className="text-gray-500 text-sm mb-4">You already have an active premium plan 🎉</p>
            <Link href="/" className="btn-primary inline-flex px-10 py-4 rounded-2xl text-base">
              <Tv2 size={18}/>Start Watching
            </Link>
          </div>
        ) : (
          <div className="text-center">
            <button onClick={handleCheckout} disabled={busy}
              className="btn-primary text-base px-12 py-4 rounded-2xl inline-flex gap-3 items-center mb-4"
              style={{ boxShadow:"0 0 40px rgba(229,9,20,0.4)", fontSize:"16px" }}>
              {busy
                ? <><RefreshCw size={18} className="animate-spin"/>Processing…</>
                : <><Crown size={18} fill="white"/>Get Premium — {formatPrice(PLANS.find(p=>p.id===selectedPlan) || PLANS[1])}</>}
            </button>
            <div className="flex items-center justify-center gap-4 text-xs text-gray-600 mt-2">
              <span className="flex items-center gap-1"><Shield size={11}/>Secure checkout via Stripe</span>
              <span className="flex items-center gap-1"><RefreshCw size={11}/>Cancel anytime</span>
            </div>
          </div>
        )}

        {/* Trust badges */}
        <div className="grid grid-cols-3 gap-4 mt-16 text-center">
          {[
            { icon:<Shield size={22}/>,  title:"Secure Payment",   sub:"256-bit SSL encryption" },
            { icon:<RefreshCw size={22}/>, title:"Cancel Anytime",  sub:"No cancellation fees" },
            { icon:<Zap size={22}/>,     title:"Instant Access",   sub:"Active immediately" },
          ].map(t => (
            <div key={t.title} className="rounded-2xl p-5"
              style={{ background:"rgba(229,9,20,0.04)", border:"1px solid rgba(229,9,20,0.1)" }}>
              <div className="flex justify-center mb-3" style={{ color:"rgba(229,9,20,0.6)" }}>{t.icon}</div>
              <p className="text-white font-bold text-sm mb-1">{t.title}</p>
              <p className="text-gray-600 text-xs">{t.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
