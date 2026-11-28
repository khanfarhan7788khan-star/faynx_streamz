"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Mail, Lock, User, Phone, AlertCircle, ArrowRight, Zap, Github, Sparkles } from "lucide-react";
import { createPhoneRecaptchaVerifier, signUpWithEmail, signInWithEmail, signInWithGoogle, signInWithGithub, resetPassword, sendPhoneCode, completePhoneSignIn } from "@/lib/firebase";
import type { RecaptchaVerifier } from "firebase/auth";
import { useAuth } from "@/context/AuthContext";

const ERRS: Record<string, string> = {
  "auth/email-already-in-use": "This email is already registered.",
  "auth/wrong-password": "Incorrect password.",
  "auth/user-not-found": "No account found with this email.",
  "auth/weak-password": "Password must be at least 6 characters.",
  "auth/invalid-email": "Invalid email address.",
  "auth/too-many-requests": "Too many attempts. Please wait.",
  "auth/popup-closed-by-user": "Sign-in was cancelled.",
  "auth/invalid-credential": "Invalid email or password.",
  "auth/invalid-phone-number": "Enter a valid phone number with country code, for example +14155552671.",
  "auth/invalid-verification-code": "The verification code is invalid.",
  "auth/code-expired": "The verification code has expired. Request a new code.",
  "auth/quota-exceeded": "SMS quota exceeded. Please try again later.",
  "auth/captcha-check-failed": "reCAPTCHA verification failed. Please try again.",
};

export default function AuthPage({ mode }: { mode: "login"|"signup" }) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<"login"|"signup">(mode);
  const [name, setName] = useState(""); const [email, setEmail] = useState("");
  const [phone, setPhone] = useState(""); const [verificationCode, setVerificationCode] = useState("");
  const [authMethod, setAuthMethod] = useState<"email"|"phone">("email");
  const [confirmation, setConfirmation] = useState<Awaited<ReturnType<typeof sendPhoneCode>> | null>(null);
  const [pass, setPass] = useState(""); const [conf, setConf] = useState("");
  const [showPw, setShowPw] = useState(false); const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(""); const [ok, setOk] = useState(""); const [reset, setReset] = useState(false);
  const recaptcha = useRef<RecaptchaVerifier | null>(null);
  useEffect(() => {
    if (!authLoading && user) router.replace("/");
  }, [authLoading, user, router]);

  if (authLoading || user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#080808" }}>
        <div className="w-10 h-10 rounded-full border-2 animate-spin" style={{ borderColor: "rgba(229,9,20,0.2)", borderTopColor: "#e50914" }} aria-label="Loading account" />
      </div>
    );
  }

  const clear = () => { setErr(""); setOk(""); };
  const friendly = (code: string) => ERRS[code] || "Something went wrong. Please try again.";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); clear();
    if (reset) {
      if (!email) { setErr("Enter your email."); return; }
      setBusy(true);
      try { await resetPassword(email); setOk("Reset link sent! Check your inbox."); }
      catch (ex: any) { setErr(friendly(ex.code)); }
      finally { setBusy(false); } return;
    }
    if (authMethod === "phone") {
      setBusy(true);
      try {
        if (confirmation) {
          if (!/^\d{6}$/.test(verificationCode)) { setErr("Enter the 6-digit verification code."); return; }
          await completePhoneSignIn(confirmation, verificationCode, name);
          router.push("/");
        } else {
          if (tab === "signup" && !name.trim()) { setErr("Enter your name."); return; }
          if (!/^\+[1-9]\d{7,14}$/.test(phone.trim())) { setErr("Enter your phone number with country code, for example +14155552671."); return; }
          if (!recaptcha.current) {
            recaptcha.current = await createPhoneRecaptchaVerifier("recaptcha-container");
          }
          setConfirmation(await sendPhoneCode(phone.trim(), recaptcha.current));
          setOk("Verification code sent by SMS.");
        }
      } catch (ex: any) {
        setErr(friendly(ex.code));
        setConfirmation(null);
        recaptcha.current?.clear();
        recaptcha.current = null;
      } finally { setBusy(false); }
      return;
    }
    if (tab === "signup") {
      if (!name.trim()) { setErr("Enter your name."); return; }
      if (pass !== conf) { setErr("Passwords don't match."); return; }
      if (pass.length < 6) { setErr("Password must be at least 6 characters."); return; }
    }
    setBusy(true);
    try {
      if (tab === "signup") await signUpWithEmail(email, pass, name.trim());
      else await signInWithEmail(email, pass);
      router.push("/");
    } catch (ex: any) { setErr(friendly(ex.code)); }
    finally { setBusy(false); }
  };

  const google = async () => { clear(); setBusy(true); try { await signInWithGoogle(); router.push("/"); } catch (ex: any) { setErr(friendly(ex.code)); setBusy(false); } };
  const github = async () => { clear(); setBusy(true); try { await signInWithGithub(); router.push("/"); } catch (ex: any) { setErr(friendly(ex.code)); setBusy(false); } };

  return (
    <div className="min-h-screen flex relative overflow-hidden" style={{ background: "#080808" }}>
      {/* Background effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden grid-bg opacity-50" />
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div style={{ position:"absolute", top:"-15%", left:"20%", width:"600px", height:"600px", background:"radial-gradient(circle,rgba(229,9,20,0.1) 0%,transparent 70%)", borderRadius:"50%", filter:"blur(40px)" }} />
        <div style={{ position:"absolute", bottom:"-15%", right:"10%", width:"400px", height:"400px", background:"radial-gradient(circle,rgba(255,107,53,0.06) 0%,transparent 70%)", borderRadius:"50%", filter:"blur(40px)" }} />
      </div>

      {/* Left branding */}
      <div className="hidden lg:flex flex-col justify-between w-[44%] p-14 relative z-10">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background:"linear-gradient(135deg,#e50914,#c50812)", boxShadow:"0 0 30px rgba(229,9,20,0.5)" }}>
            <Zap size={20} className="text-white" fill="white" />
          </div>
          <div>
            <div className="font-['Orbitron'] text-base tracking-[0.2em] leading-tight"
              style={{ background:"linear-gradient(135deg,#ff4444,#e50914,#ff6b35)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
              FAYNX
            </div>
            <div className="font-['Orbitron'] text-[10px] tracking-[0.25em] text-gray-500 leading-tight">STREAMX</div>
          </div>
        </Link>

        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-8"
            style={{ background:"rgba(229,9,20,0.1)", border:"1px solid rgba(229,9,20,0.25)" }}>
            <Sparkles size={12} style={{ color:"#ff4444" }} />
            <span className="text-[11px] font-bold tracking-widest uppercase" style={{ color:"#ff6b6b" }}>FAYNX STREAMX</span>
          </div>
          <h2 className="font-['Orbitron'] font-bold leading-[0.95] mb-6"
            style={{ fontSize:"clamp(2.5rem,4vw,3.8rem)", letterSpacing:"0.04em" }}>
            <span style={{ background:"linear-gradient(135deg,#ff4444,#e50914)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>UNLIMITED</span><br />
            <span className="text-white">MOVIES &amp;</span><br />
            <span style={{ color:"#ff6b35" }}>TV SHOWS</span>
          </h2>
          <p className="text-gray-400 text-[15px] leading-relaxed max-w-sm">
            Stream thousands of titles with HD quality across 17+ servers worldwide.
          </p>
          <div className="mt-10 space-y-4">
            {[
              "17+ servers — switch anytime, never buffer",
              "Multi-language audio — Hindi, Tamil, French & more",
              "Keep discovering movies and TV shows",
              "Free account — no subscription required",
            ].map(f => (
              <div key={f} className="flex items-center gap-3 text-sm text-gray-400">
                <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background:"rgba(229,9,20,0.12)", border:"1px solid rgba(229,9,20,0.3)" }}>
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background:"linear-gradient(135deg,#e50914,#ff6b35)" }} />
                </div>
                {f}
              </div>
            ))}
          </div>
        </div>
        <p className="text-gray-700 text-xs">© {new Date().getFullYear()} FAYNX STREAMX · Powered by TMDB</p>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-6 relative z-10">
        <div className="w-full max-w-[420px]" style={{ animation:"slideUp 0.5s ease forwards" }}>
          <style>{`@keyframes slideUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}`}</style>

          {/* Mobile logo */}
          <Link href="/" className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background:"linear-gradient(135deg,#e50914,#c50812)", boxShadow:"0 0 20px rgba(229,9,20,0.4)" }}>
              <Zap size={17} className="text-white" fill="white" />
            </div>
            <div>
              <div className="font-['Orbitron'] text-sm tracking-[0.2em] leading-tight"
                style={{ background:"linear-gradient(135deg,#ff4444,#e50914)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>FAYNX</div>
              <div className="font-['Orbitron'] text-[9px] tracking-[0.22em] text-gray-500 leading-tight">STREAMX</div>
            </div>
          </Link>

          {/* Card */}
          <div className="rounded-3xl p-8"
            style={{ background:"rgba(14,14,14,0.9)", border:"1px solid rgba(229,9,20,0.18)", backdropFilter:"blur(24px)", boxShadow:"0 0 80px rgba(229,9,20,0.06)" }}>
            {/* Tabs */}
            {!reset && (
              <div className="flex p-1 rounded-2xl mb-7"
                style={{ background:"rgba(229,9,20,0.06)", border:"1px solid rgba(229,9,20,0.12)" }}>
                {(["login","signup"] as const).map(t => (
                  <button key={t} onClick={() => { setTab(t); clear(); }}
                    className="flex-1 py-2.5 text-sm font-bold rounded-xl transition-all"
                    style={{
                      background: tab===t ? "linear-gradient(135deg,#e50914,#c50812)" : "transparent",
                      color: tab===t ? "#fff" : "rgba(255,255,255,0.35)",
                      boxShadow: tab===t ? "0 0 20px rgba(229,9,20,0.4)" : "none",
                    }}>
                    {t==="login" ? "Sign In" : "Create Account"}
                  </button>
                ))}
              </div>
            )}

            <div className="mb-6">
              <h2 className="text-xl font-bold text-white mb-1">
                {reset ? "Reset Password" : tab==="login" ? "Welcome Back" : "Join FAYNX STREAMX"}
              </h2>
              <p className="text-gray-500 text-sm">
                {reset ? "We'll send a reset link to your email." : tab==="login" ? "Sign in to your account" : "Create your free account today"}
              </p>
            </div>

            {err && (
              <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl text-sm mb-5"
                style={{ background:"rgba(229,9,20,0.08)", border:"1px solid rgba(229,9,20,0.25)", color:"#f87171" }}>
                <AlertCircle size={15} className="flex-shrink-0 mt-0.5" />{err}
              </div>
            )}
            {ok && (
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm mb-5"
                style={{ background:"rgba(34,197,94,0.08)", border:"1px solid rgba(34,197,94,0.25)", color:"#4ade80" }}>
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background:"rgba(34,197,94,0.4)" }} />{ok}
              </div>
            )}

            <form onSubmit={submit} className="space-y-3.5">
              {!reset && (
                <div className="flex p-1 rounded-xl" style={{ background:"rgba(229,9,20,0.06)", border:"1px solid rgba(229,9,20,0.12)" }}>
                  {(["email", "phone"] as const).map(method => (
                    <button key={method} type="button" onClick={() => { setAuthMethod(method); setConfirmation(null); clear(); }}
                      className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all"
                      style={{ background:authMethod===method ? "rgba(229,9,20,0.2)" : "transparent", color:authMethod===method ? "#ff6b6b" : "#6b7280" }}>
                      {method === "email" ? <Mail size={13} /> : <Phone size={13} />}
                      {method === "email" ? "Email" : "Phone"}
                    </button>
                  ))}
                </div>
              )}
              {!reset && tab==="signup" && (
                <div className="relative">
                  <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color:"rgba(229,9,20,0.5)" }} />
                  <input aria-label="Full name" type="text" value={name} onChange={e=>setName(e.target.value)} placeholder="Your full name" required disabled={busy} className="sv-input pl-10" />
                </div>
              )}
              {!reset && authMethod==="phone" ? (
                <>
                  <div className="relative">
                    <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color:"rgba(229,9,20,0.5)" }} />
                    <input aria-label="Phone number" type="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Phone number (+1...)" required disabled={busy || !!confirmation} className="sv-input pl-10" />
                  </div>
                  {confirmation && (
                    <div className="relative">
                      <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color:"rgba(229,9,20,0.5)" }} />
                      <input aria-label="SMS verification code" inputMode="numeric" autoComplete="one-time-code" value={verificationCode} onChange={e=>setVerificationCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="6-digit SMS code" required disabled={busy} className="sv-input pl-10" />
                    </div>
                  )}
                </>
              ) : (
                <div className="relative">
                  <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color:"rgba(229,9,20,0.5)" }} />
                  <input aria-label="Email address" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email address" required disabled={busy} className="sv-input pl-10" />
                </div>
              )}
              {!reset && authMethod === "email" && (
                <>
                  <div className="relative">
                    <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color:"rgba(229,9,20,0.5)" }} />
                    <input aria-label="Password" type={showPw?"text":"password"} value={pass} onChange={e=>setPass(e.target.value)}
                      placeholder={tab==="signup"?"Password (min 6 chars)":"Password"} required disabled={busy} className="sv-input pl-10 pr-10" />
                    <button type="button" aria-label={showPw ? "Hide password" : "Show password"} onClick={()=>setShowPw(v=>!v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
                      {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                  {tab==="signup" && (
                    <div className="relative">
                      <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color:"rgba(229,9,20,0.5)" }} />
                      <input aria-label="Confirm password" type={showPw?"text":"password"} value={conf} onChange={e=>setConf(e.target.value)} placeholder="Confirm password" required disabled={busy} className="sv-input pl-10" />
                    </div>
                  )}
                  {tab==="login" && (
                    <div className="flex justify-end -mt-1">
                      <button type="button" onClick={()=>{ setReset(true); clear(); }} className="text-xs text-gray-500 hover:text-red-400 transition-colors">Forgot password?</button>
                    </div>
                  )}
                </>
              )}

              <button type="submit" disabled={busy} className="btn-primary w-full mt-1">
                {busy
                  ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Processing…</>
                  : <>{reset ? "Send Reset Email" : tab==="login" && authMethod==="phone" ? confirmation ? "Verify Code" : "Send SMS Code" : tab==="login" ? "Sign In" : "Create Account"}<ArrowRight size={15} /></>}
              </button>
              {reset && <button type="button" onClick={()=>{ setReset(false); clear(); }} className="w-full text-center text-sm text-gray-500 hover:text-white transition-colors py-1">← Back to sign in</button>}
            </form>
            <div id="recaptcha-container" />

            {!reset && (
              <>
                <div className="divider my-5">OR CONTINUE WITH</div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label:"Google", fn:google, icon:<svg width="15" height="15" viewBox="0 0 24 24"><path fill="#4285f4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34a853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#fbbc05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#ea4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg> },
                    { label:"GitHub", fn:github, icon:<Github size={15} /> },
                  ].map(btn => (
                    <button key={btn.label} onClick={btn.fn} disabled={busy}
                      className="flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-white rounded-xl transition-all disabled:opacity-40"
                      style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)" }}>
                      {btn.icon}{btn.label}
                    </button>
                  ))}
                </div>
                <p className="text-center text-sm text-gray-600 mt-6">
                  {tab==="login" ? "Don't have an account? " : "Already have an account? "}
                  <button onClick={()=>{ setTab(tab==="login"?"signup":"login"); clear(); }}
                    className="font-bold transition-colors" style={{ color:"#ff4444" }}>
                    {tab==="login" ? "Sign up free" : "Sign in"}
                  </button>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
