"use client";
import { useEffect, useState } from "react";
import { X, Zap } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { shouldSuppressAds } from "@/lib/ad-access";

interface Props {
  slot?: "top" | "bottom" | "sidebar";
  className?: string;
}

export const ADS_ENABLED = true;

declare global {
  interface Window {
    adsbygoogle: unknown[];
  }
}

export default function AdBanner({ slot = "bottom", className = "" }: Props) {
  const [dismissed, setDismissed] = useState(false);
  const { adsFree, entitlementLoading } = useAuth();

  const shouldSuppress = !ADS_ENABLED || shouldSuppressAds(adsFree, entitlementLoading);
  const isSidebar = slot === "sidebar";
  const adSlot = slot === "top"
    ? process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP || process.env.NEXT_PUBLIC_ADSENSE_SLOT
    : slot === "bottom"
      ? process.env.NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM || process.env.NEXT_PUBLIC_ADSENSE_SLOT
      : process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR || process.env.NEXT_PUBLIC_ADSENSE_SLOT;

  useEffect(() => {
    if (!adSlot || shouldSuppress) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense can reject a unit while the site is under review.
    }
  }, [adSlot, shouldSuppress]);

  if (shouldSuppress || !adSlot || dismissed) return null;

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
          {/* AdSense unit; slot IDs are supplied through public environment variables. */}
        <div className="flex-1 flex items-center justify-center rounded-xl min-h-[60px] w-full"
          style={{ background:"rgba(255,255,255,0.02)", border:"1px dashed rgba(255,255,255,0.06)" }}>
          {adSlot ? (
            <ins className="adsbygoogle block w-full"
              style={{ minHeight: isSidebar ? 250 : 90 }}
              data-ad-client="ca-pub-3905506819265768"
              data-ad-slot={adSlot}
              data-ad-format="auto"
              data-full-width-responsive="true" />
          ) : null}
        </div>

      </div>
    </div>
  );
}

// Inline dismissible banner version for watch pages
export function AdOverlay() {
  const [dismissed, setDismissed] = useState(false);
  const { adsFree, entitlementLoading } = useAuth();

  if (!ADS_ENABLED || shouldSuppressAds(adsFree, entitlementLoading) || dismissed) return null;

  return (
    <div className="rounded-xl p-3 flex items-center justify-between gap-4"
      style={{ background:"rgba(229,9,20,0.06)", border:"1px solid rgba(229,9,20,0.15)" }}>
      <div className="flex items-center gap-2.5">
        <Zap size={14} style={{ color:"rgba(229,9,20,0.7)" }} fill="currentColor"/>
        <p className="text-sm text-gray-400">Advertisement</p>
      </div>
      <button onClick={() => setDismissed(true)} className="text-gray-700 hover:text-gray-400 transition-colors flex-shrink-0">
        <X size={14}/>
      </button>
    </div>
  );
}
