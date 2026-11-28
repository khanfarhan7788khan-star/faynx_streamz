"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Clapperboard, ShieldCheck, Sparkles, X } from "lucide-react";
import { usePathname } from "next/navigation";

const DISMISSED_KEY = "faynx-adfree-promo-dismissed";
const SHOWN_KEY = "faynx-adfree-promo-shown";

export default function AdFreePromoModal() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const shownInMemory = useRef(false);

  const close = useCallback(() => {
    try { window.sessionStorage.setItem(DISMISSED_KEY, "1"); } catch { /* Keep the dismissal in memory. */ }
    setOpen(false);
  }, []);

  useEffect(() => {
    if (pathname !== "/") {
      if (open) {
        try {
          window.sessionStorage.setItem(DISMISSED_KEY, "1");
        } catch { /* Storage may be blocked; the modal still closes for this route. */ }
        setOpen(false);
      }
      return;
    }

    if (shownInMemory.current) return;
    try {
      if (window.sessionStorage.getItem(DISMISSED_KEY) || window.sessionStorage.getItem(SHOWN_KEY)) return;
    } catch { /* Continue without persistence when browser storage is unavailable. */ }

    const timer = window.setTimeout(() => {
      if (shownInMemory.current) return;
      shownInMemory.current = true;
      try {
        if (window.sessionStorage.getItem(DISMISSED_KEY) || window.sessionStorage.getItem(SHOWN_KEY)) return;
        window.sessionStorage.setItem(SHOWN_KEY, "1");
      } catch { /* The in-memory state still limits this mount to one appearance. */ }
      setOpen(true);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [pathname, open]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  if (!open || pathname !== "/") return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 px-4 py-5 backdrop-blur-sm sm:px-6"
      onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}
      style={{ animation: "faynx-promo-fade 220ms ease-out both" }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="adfree-promo-title"
        aria-describedby="adfree-promo-description"
        className="relative my-auto w-full max-w-xl overflow-y-auto rounded-3xl border border-red-500/25 bg-[#101014]/95 p-6 shadow-[0_0_80px_rgba(229,9,20,0.16)] backdrop-blur-2xl sm:p-9"
        style={{ maxHeight: "min(90dvh, 680px)", animation: "faynx-promo-scale 260ms cubic-bezier(.2,.8,.2,1) both" }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 h-64 w-64 rounded-full bg-red-600/10 blur-3xl" />
        <button
          type="button"
          onClick={close}
          aria-label="Close ad-free access promotion"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-black/30 text-slate-400 transition hover:border-white/20 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-400"
        >
          <X size={18} />
        </button>

        <div className="relative">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-red-400/20 bg-red-500/10 text-red-300 shadow-[0_0_30px_rgba(229,9,20,0.14)]">
            <Clapperboard size={25} />
          </div>
          <p className="text-[10px] font-bold uppercase tracking-[.26em] text-red-300">FAYNX member benefit</p>
          <h2 id="adfree-promo-title" className="mt-3 pr-7 text-2xl font-bold leading-tight text-white sm:text-3xl">Unlock Ad-Free Viewing</h2>
          <p id="adfree-promo-description" className="mt-3 max-w-md text-sm leading-6 text-slate-400">
            Get a redeem code from our official Telegram channel, then apply it to your account for ad-free viewing during its configured duration.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Benefit icon={<Sparkles size={14} />} label="No Ads" />
            <Benefit icon={<Clapperboard size={14} />} label="Better Experience" />
            <Benefit icon={<ShieldCheck size={14} />} label="Secure Redemption" />
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <a
              href="https://t.me/FaynxRedeemeCode"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary inline-flex min-h-12 items-center justify-center text-center"
            >
              Join Telegram
            </a>
            <Link href="/redeem" onClick={close} className="btn-ghost inline-flex min-h-12 items-center justify-center text-center">
              Redeem Code
            </Link>
          </div>
          <p className="mt-4 text-center text-[11px] text-slate-600">Telegram membership alone does not activate access.</p>
        </div>
      </section>
    </div>
  );
}

function Benefit({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-white/[.07] bg-white/[.025] px-3 py-2.5 text-xs text-slate-300">
      <span className="text-red-300">{icon}</span>
      <span>{label}</span>
    </div>
  );
}
