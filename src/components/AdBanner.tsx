"use client";
import { useState } from "react";
import { X, Crown, Zap } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

interface Props {
  slot?: "top" | "bottom" | "sidebar";
  className?: string;
}

export default function AdBanner({ slot = "bottom", className = "" }: Props) {
  const { isPremium, loading } = useAuth();
  const [dismissed, setDismissed] = useState(false);

  // Never show for premium users or while loading
  if (loading || isPremium || dismissed) return null;

  const isTop     = slot === "top";
  const isSidebar = slot === "sidebar";

  return (
    <div className={`relative overflow-hidden ${className}`}
      style={{
        background: "rgba(14,14,14,0.95)",
        border: "1px solid rgba(229,9,20,0.12)",
        borderRadius: isSidebar ? "16px" : "12px",
      }}>

      {/* Ad label */}
      <div className="absolute top-2 left-3 text-[9px] font-bold tracking-widest text-gray-700 uppercase">
        Advertisement
      </div>

      {/* Close button */}
      <button onClick={() => setDismissed(true)}
        className="absolute top-1.5 right-2 p-1 rounded-full text-gray-600 hover:text-gray-300 transition-colors z-10">
        <X size={12}/>
      </button>

      {/* Ad content — placeholder for your real ad network */}
      <div className={`flex ${isSidebar ? "flex-col" : "flex-row"} items-center gap-4 px-4 pt-7 pb-4`}>
        {/* Simulated ad space */}
        <div className="flex-1 flex items-center justify-center rounded-xl min-h-[60px] w-full"
          style={{ background:"rgba(255,255,255,0.02)", border:"1px dashed rgba(255,255,255,0.06)" }}>
          {/* 
            REPLACE THIS DIV CONTENTS with your actual ad network code:
            - Google AdSense: <ins class="adsbygoogle" ...>
            - PropellerAds, PopAds, etc.
            For now shows a "Remove ads" promo
          */}
          <div className="text-center py-4 px-3">
            <p className="text-gray-600 text-xs mb-1">Your ad network code goes here</p>
            <p className="text-gray-700 text-[10px]">e.g. Google AdSense, PropellerAds</p>
          </div>
        </div>

        {/* Remove ads upsell */}
        <div className={`flex-shrink-0 ${isSidebar ? "w-full" : ""}`}>
          <Link href="/premium"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white transition-all whitespace-nowrap"
            style={{ background:"linear-gradient(135deg,#e50914,#c50812)", boxShadow:"0 0 16px rgba(229,9,20,0.35)" }}>
            <Crown size={14} fill="white"/>
            Remove Ads
          </Link>
          <p className="text-[10px] text-gray-700 text-center mt-1">Plans from ₹49</p>
        </div>
      </div>
    </div>
  );
}

// Inline dismissible banner version for watch pages
export function AdOverlay() {
  const { isPremium, loading } = useAuth();
  const [dismissed, setDismissed] = useState(false);

  if (loading || isPremium || dismissed) return null;

  return (
    <div className="rounded-xl p-3 flex items-center justify-between gap-4"
      style={{ background:"rgba(229,9,20,0.06)", border:"1px solid rgba(229,9,20,0.15)" }}>
      <div className="flex items-center gap-2.5">
        <Zap size={14} style={{ color:"rgba(229,9,20,0.7)" }} fill="currentColor"/>
        <p className="text-sm text-gray-400">
          Enjoying FAYNX STREAMX?{" "}
          <Link href="/premium" className="font-bold transition-colors" style={{ color:"#ff4444" }}>
            Go Premium
          </Link>
          {" "}to remove all ads.
        </p>
      </div>
      <button onClick={() => setDismissed(true)} className="text-gray-700 hover:text-gray-400 transition-colors flex-shrink-0">
        <X size={14}/>
      </button>
    </div>
  );
}
