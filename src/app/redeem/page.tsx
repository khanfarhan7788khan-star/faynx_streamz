"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clapperboard,
  KeyRound,
  LoaderCircle,
  MonitorPlay,
  ShieldCheck,
  Sparkles,
  TicketCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const TELEGRAM_URL = "https://t.me/FaynxRedeemeCode";

export default function RedeemPage() {
  const router = useRouter();
  const { user, loading, refreshEntitlement } = useAuth();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [expiry, setExpiry] = useState<number | null>(null);
  const [success, setSuccess] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const requestInFlight = useRef(false);

  useEffect(() => {
    if (!success) return;
    setCountdown(3);
    let remaining = 3;
    const timer = window.setInterval(() => {
      remaining -= 1;
      setCountdown(remaining);
      if (remaining <= 0) {
        window.clearInterval(timer);
        router.replace("/");
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [success, router]);

  async function redeem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requestInFlight.current || busy || success) return;
    const submittedCode = code.trim();
    if (!submittedCode) {
      setError("Enter a redeem code.");
      return;
    }

    requestInFlight.current = true;
    setBusy(true);
    setError("");
    setExpiry(null);

    try {
      if (!user) throw new Error("Sign in before redeeming a code.");
      const token = await user.getIdToken();
      const response = await fetch("/api/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ code: submittedCode }),
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({})) as {
        success?: boolean;
        expiresAt?: number;
        error?: string;
        errorCode?: string;
      };

      if (!response.ok) {
        const messages: Record<string, string> = {
          authentication_required: "Your sign-in expired. Sign in again, then retry the code.",
          code_not_found: "That code was not found. Check that you entered the code generated for this site.",
          code_revoked: "That code has been revoked.",
          code_expired: "That code has expired.",
          code_not_yet_active: "That code is not active yet.",
          code_limit_reached: "That code has no remaining uses.",
          redemption_conflict: "That code was redeemed at the same time by another request. Check your access status before retrying.",
          database_error: "The redemption service is temporarily unavailable. Please try again later.",
        };
        const fallback = response.status === 401
          ? messages.authentication_required
          : data.error || `The request failed (HTTP ${response.status}).`;
        throw new Error(messages[data.errorCode || ""] || fallback);
      }

      if (data.success !== true || typeof data.expiresAt !== "number" || !Number.isFinite(data.expiresAt)) {
        throw new Error("The server response was incomplete. Check your access status before retrying.");
      }

      setExpiry(data.expiresAt);
      setCode("");
      setSuccess(true);
      await refreshEntitlement().catch(() => undefined);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "This code could not be redeemed.");
    } finally {
      requestInFlight.current = false;
      setBusy(false);
    }
  }

  function goBack() {
    try {
      const referrer = document.referrer ? new URL(document.referrer) : null;
      if (referrer?.origin === window.location.origin && window.history.length > 1) {
        router.back();
        return;
      }
    } catch { /* Fall back to the site homepage if the referrer is unavailable. */ }
    router.push("/");
  }

  function goToForm() {
    document.getElementById("redeem-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
    document.getElementById("redeem-code")?.focus({ preventScroll: true });
  }

  return (
    <section className="relative isolate min-h-[calc(100vh-64px)] overflow-hidden bg-[#080808] px-4 py-8 sm:px-6 sm:py-12 lg:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-40 top-0 h-[28rem] w-[28rem] rounded-full bg-red-600/[.08] blur-[110px]" />
        <div className="absolute -right-40 bottom-0 h-[30rem] w-[30rem] rounded-full bg-orange-500/[.05] blur-[120px]" />
        <div className="absolute inset-0 opacity-[.14]" style={{ backgroundImage: "linear-gradient(rgba(229,9,20,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(229,9,20,.08) 1px,transparent 1px)", backgroundSize: "54px 54px", maskImage: "linear-gradient(to bottom,black,transparent 80%)" }} />
      </div>

      <div className="mx-auto max-w-6xl animate-[faynx-promo-fade_450ms_ease-out_both]">
        <header className="mb-7 flex items-center justify-between sm:mb-9">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[.035] px-4 text-sm font-medium text-slate-300 transition hover:border-red-400/30 hover:bg-red-500/[.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-400"
            aria-label="Go back to the previous FAYNX page or homepage"
          >
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>
          <Link href="/" className="group inline-flex items-center gap-2.5" aria-label="FAYNX StreamX homepage">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-red-800 text-white shadow-[0_0_22px_rgba(229,9,20,.28)]">
              <Clapperboard size={17} />
            </span>
            <span className="leading-tight">
              <span className="block text-[11px] font-extrabold tracking-[.2em] text-white">FAYNX</span>
              <span className="block text-[9px] font-semibold tracking-[.22em] text-slate-500">STREAMX</span>
            </span>
          </Link>
        </header>

        <div className="grid gap-5 lg:grid-cols-[1.05fr_.95fr] lg:gap-7">
          <div className="rounded-[28px] border border-white/[.08] bg-gradient-to-br from-[#151215]/95 via-[#0f0f12]/95 to-[#0d0d10]/95 p-6 shadow-[0_22px_90px_rgba(0,0,0,.35)] backdrop-blur-xl sm:p-9 lg:p-10">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-red-400/20 bg-red-500/[.09] text-red-300 shadow-[0_0_32px_rgba(229,9,20,.12)]">
              {success ? <CheckCircle2 size={28} /> : <Sparkles size={26} />}
            </div>
            <p className="text-[10px] font-bold uppercase tracking-[.28em] text-red-300">FAYNX member benefit</p>

            {success ? (
              <div role="status" aria-live="polite" className="mt-3 animate-[faynx-promo-scale_350ms_ease-out_both]">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[.07] px-3 py-1.5 text-xs font-medium text-emerald-300">
                  <CheckCircle2 size={14} /> Confirmed by FAYNX
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Redeem Successful!</h1>
                <p className="mt-4 max-w-lg text-sm leading-6 text-slate-300">Your ad-free access has been activated.</p>
                {expiry !== null && <p className="mt-2 text-xs text-slate-500">Access through {new Date(expiry).toLocaleString()}</p>}
                <div className="mt-7 rounded-2xl border border-emerald-400/15 bg-emerald-400/[.045] p-4">
                  <p className="text-sm text-slate-300">Taking you to the homepage in <span className="font-bold tabular-nums text-emerald-300">{countdown}</span> {countdown === 1 ? "second" : "seconds"}.</p>
                  <button type="button" onClick={() => router.replace("/")} className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-500 px-5 text-sm font-semibold text-[#07120b] transition hover:bg-emerald-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
                    Go to Homepage Now
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">Unlock Ad-Free Viewing</h1>
                <p className="mt-4 max-w-lg text-sm leading-6 text-slate-400">
                  Visit our official Telegram channel to get a redeem code. Apply it to your signed-in account to activate ad-free access for its configured duration.
                </p>

                <div className="mt-7 grid grid-cols-2 gap-2.5">
                  <Benefit icon={<Sparkles size={16} />} title="No Ads" detail="Enjoy the site ad-free" />
                  <Benefit icon={<MonitorPlay size={16} />} title="Better Experience" detail="A cleaner way to browse" />
                  <Benefit icon={<TicketCheck size={16} />} title="All Content" detail="Across the FAYNX catalog" />
                  <Benefit icon={<ShieldCheck size={16} />} title="Secure & Valid" detail="Verified on our server" />
                </div>

                <div className="mt-7 rounded-2xl border border-red-400/20 bg-gradient-to-r from-red-500/[.12] via-red-500/[.07] to-transparent p-4 sm:flex sm:items-center sm:justify-between sm:gap-4 sm:p-5">
                  <div className="mb-4 flex items-start gap-3 sm:mb-0">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-300"><Sparkles size={17} /></span>
                    <div>
                      <h2 className="text-sm font-semibold text-white">Get your code on Telegram</h2>
                      <p className="mt-1 text-xs leading-5 text-slate-400">Use our official channel to find available redeem codes.</p>
                    </div>
                  </div>
                  <div className="grid w-full shrink-0 gap-2 sm:w-auto sm:grid-cols-2">
                    <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className="btn-primary min-h-11 px-5 py-2.5 text-sm">
                      Join Telegram
                    </a>
                    <button type="button" onClick={goToForm} className="btn-ghost min-h-11 px-5 py-2.5 text-sm">
                      Get Redeem Code
                    </button>
                  </div>
                </div>
                <p className="mt-3 text-[11px] leading-5 text-slate-500">Telegram membership is not checked. Access activates only after a valid code is confirmed.</p>
              </>
            )}
          </div>

          {!success && <div id="redeem-form" className="scroll-mt-8 rounded-[28px] border border-red-500/20 bg-[#101014]/90 p-6 shadow-[0_22px_90px_rgba(0,0,0,.38)] backdrop-blur-2xl sm:p-8 lg:p-9">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-400/20 bg-red-500/[.09] text-red-300"><KeyRound size={20} /></span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.23em] text-red-300">Secure redemption</p>
                <h2 className="mt-1 text-xl font-semibold text-white">Enter your code</h2>
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-400">Paste the code you received. Your access starts immediately and extends from your current expiry.</p>

            {loading ? (
              <div role="status" className="mt-8 flex items-center gap-2 text-sm text-slate-400"><LoaderCircle size={16} className="animate-spin" /> Checking sign in…</div>
            ) : !user ? (
              <div className="mt-7 rounded-2xl border border-white/[.08] bg-white/[.025] p-5">
                <p className="text-sm text-slate-300">Sign in to redeem your code and attach access to your account.</p>
                <Link href="/login?next=%2Fredeem" className="btn-primary mt-4 min-h-11 px-5 py-2.5">Sign in to continue</Link>
              </div>
            ) : (
              <form className="mt-7 space-y-4" onSubmit={redeem}>
                <label htmlFor="redeem-code" className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Redeem code</label>
                <div className="relative">
                  <KeyRound aria-hidden="true" size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-red-300/70" />
                  <input
                    id="redeem-code"
                    className="sv-input pl-11 font-mono uppercase tracking-widest"
                    value={code}
                    onChange={(event) => setCode(event.target.value.toUpperCase())}
                    placeholder="FAYNX-XXXX-XXXX-XXXX"
                    autoComplete="off"
                    maxLength={64}
                    required
                    disabled={busy}
                    aria-invalid={!!error}
                    aria-describedby={error ? "redeem-error" : "redeem-security-note"}
                  />
                </div>
                <button type="submit" className="btn-primary min-h-12 w-full" disabled={busy || !code.trim()}>
                  {busy ? <><LoaderCircle size={17} className="animate-spin" /> Verifying code…</> : <><TicketCheck size={17} /> Redeem Code</>}
                </button>
                {error && <p id="redeem-error" role="alert" className="rounded-xl border border-red-400/20 bg-red-500/[.06] p-3 text-sm leading-5 text-red-300">{error}</p>}
              </form>
            )}

            {!loading && user && <p id="redeem-security-note" className="mt-5 flex items-start gap-2.5 border-t border-white/[.07] pt-4 text-xs leading-5 text-slate-500">
              <ShieldCheck size={15} className="mt-0.5 shrink-0 text-emerald-400/80" />
              Codes are validated securely and applied to your signed-in account. Opening Telegram does not redeem a code.
            </p>}

          </div>}
        </div>
      </div>
    </section>
  );
}

function Benefit({ icon, title, detail }: { icon: ReactNode; title: string; detail: string }) {
  return (
    <div className="rounded-2xl border border-white/[.07] bg-white/[.025] p-3.5 transition-colors hover:border-red-400/20 hover:bg-red-500/[.035] sm:p-4">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/[.09] text-red-300">{icon}</span>
      <h3 className="mt-3 text-xs font-semibold text-white sm:text-sm">{title}</h3>
      <p className="mt-1 text-[10px] leading-4 text-slate-500 sm:text-[11px]">{detail}</p>
    </div>
  );
}
