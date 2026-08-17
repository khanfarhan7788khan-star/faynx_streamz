"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle, Zap, Crown, Star, ArrowRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function PremiumSuccess() {
  const { user, isPremium } = useAuth();
  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
    const t = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) { clearInterval(t); window.location.href = "/"; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center px-6 relative overflow-hidden"
      style={{ background: "#080808" }}>
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div style={{ position:"absolute", top:"20%", left:"50%", transform:"translateX(-50%)", width:"600px", height:"600px", background:"radial-gradient(circle,rgba(229,9,20,0.12) 0%,transparent 70%)", borderRadius:"50%", filter:"blur(40px)" }}/>
      </div>

      <div className="text-center max-w-md relative z-10 animate-fade-in">
        {/* Icon */}
        <div className="relative w-24 h-24 mx-auto mb-8">
          <div className="absolute inset-0 rounded-full animate-ping opacity-20"
            style={{ background: "rgba(229,9,20,0.5)" }}/>
          <div className="relative w-24 h-24 rounded-full flex items-center justify-center"
            style={{ background: "linear-gradient(135deg,#e50914,#ff6b35)", boxShadow: "0 0 60px rgba(229,9,20,0.5)" }}>
            <Crown size={40} className="text-white" fill="white"/>
          </div>
        </div>

        <h1 className="font-['Orbitron'] text-3xl font-bold tracking-wider text-white mb-3">
          WELCOME TO PREMIUM!
        </h1>
        <p className="text-gray-400 text-base mb-2">
          Your subscription is now active, {user?.displayName || "friend"}.
        </p>
        <p className="text-gray-600 text-sm mb-8">
          Ads have been automatically removed. Enjoy uninterrupted streaming!
        </p>

        {/* Benefits */}
        <div className="rounded-2xl p-6 mb-8 text-left space-y-3"
          style={{ background:"rgba(229,9,20,0.06)", border:"1px solid rgba(229,9,20,0.2)" }}>
          {[
            "✅ All ads permanently removed",
            "✅ Priority server access",
            "✅ Unlimited watchlist",
            "✅ Early access to new features",
          ].map(b => (
            <div key={b} className="text-sm text-gray-300 flex items-center gap-2">
              <span>{b}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/" className="btn-primary">
            <Zap size={16} fill="white"/>Start Watching
            <ArrowRight size={14}/>
          </Link>
          <Link href="/premium" className="btn-ghost">
            Manage Plan
          </Link>
        </div>

        <p className="text-gray-700 text-xs mt-6">
          Redirecting to home in {countdown}s…
        </p>
      </div>
    </div>
  );
}
