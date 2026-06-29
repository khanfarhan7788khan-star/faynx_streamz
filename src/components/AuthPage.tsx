"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Mail, Lock, User, AlertCircle, Chrome, Github, ArrowRight, Flame } from "lucide-react";
import { signUpWithEmail, signInWithEmail, signInWithGoogle, signInWithGithub, resetPassword } from "@/lib/firebase";

interface Props { mode: "login" | "signup"; }

export default function AuthPage({ mode }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<"login"|"signup">(mode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [resetMode, setResetMode] = useState(false);

  const clearMessages = () => { setError(""); setSuccess(""); };

  const friendlyError = (code: string) => {
    const map: Record<string,string> = {
      "auth/email-already-in-use": "This email is already registered. Try signing in.",
      "auth/wrong-password": "Incorrect password. Please try again.",
      "auth/user-not-found": "No account found with this email.",
      "auth/weak-password": "Password must be at least 6 characters.",
      "auth/invalid-email": "Please enter a valid email address.",
      "auth/too-many-requests": "Too many attempts. Please wait a moment.",
      "auth/popup-closed-by-user": "Sign-in was cancelled.",
      "auth/network-request-failed": "Network error. Check your connection.",
    };
    return map[code] || "Something went wrong. Please try again.";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    if (resetMode) {
      if (!email) { setError("Enter your email address."); return; }
      setLoading(true);
      try { await resetPassword(email); setSuccess("Password reset email sent! Check your inbox."); }
      catch (err: any) { setError(friendlyError(err.code)); }
      finally { setLoading(false); }
      return;
    }

    if (tab === "signup") {
      if (!name.trim()) { setError("Please enter your name."); return; }
      if (password !== confirmPassword) { setError("Passwords don't match."); return; }
      if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
    }

    setLoading(true);
    try {
      if (tab === "signup") await signUpWithEmail(email, password, name.trim());
      else await signInWithEmail(email, password);
      router.push("/");
    } catch (err: any) {
  console.error("Firebase Error:", err);
  console.error("Code:", err.code);
  console.error("Message:", err.message);

  setError(`${err.code}: ${err.message}`);
} finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    clearMessages(); setLoading(true);
    try { await signInWithGoogle(); router.push("/"); }
    catch (err: any) { setError(friendlyError(err.code)); setLoading(false); }
  };

  const handleGithub = async () => {
    clearMessages(); setLoading(true);
    try { await signInWithGithub(); router.push("/"); }
    catch (err: any) { setError(friendlyError(err.code)); setLoading(false); }
  };

  return (
    <div className="min-h-screen flex noise-bg relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[600px] h-[600px] bg-[#e50914] opacity-[0.07] rounded-full blur-[120px]"/>
        <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-[#e50914] opacity-[0.05] rounded-full blur-[100px]"/>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-[#1a0000] opacity-[0.4] rounded-full blur-[80px]"/>
        {/* Film grain grid lines */}
        <div className="absolute inset-0" style={{backgroundImage:"linear-gradient(rgba(255,255,255,0.013) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.013) 1px,transparent 1px)", backgroundSize:"60px 60px"}}/>
      </div>

      {/* Left panel - branding (desktop only) */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] p-12 relative z-10">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#e50914] rounded-lg flex items-center justify-center brand-glow">
            <Flame size={20} className="text-white"/>
          </div>
          <span className="text-xl font-display tracking-[0.2em] text-white">STREAMVAULT</span>
        </Link>

        <div>
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#e50914]/15 border border-[#e50914]/25 rounded-full text-[#ff6b6b] text-xs font-semibold mb-6">
              <span className="w-1.5 h-1.5 bg-[#e50914] rounded-full animate-pulse"/>
              FREE STREAMING
            </div>
          </div>
          <h2 className="text-5xl font-display tracking-wider text-white leading-tight mb-4">
            Unlimited<br/>Movies &amp;<br/>TV Shows
          </h2>
          <p className="text-gray-400 text-base leading-relaxed max-w-sm">
            Stream thousands of titles instantly. Create your watchlist, track what you've seen, and discover new favorites.
          </p>

          {/* Feature list */}
          <div className="mt-8 space-y-3">
            {["HD streaming with embed player", "Personal watchlist synced to cloud", "Search & discover 1M+ titles", "Free — no subscription needed"].map(f=>(
              <div key={f} className="flex items-center gap-3 text-sm text-gray-400">
                <div className="w-4 h-4 rounded-full bg-[#e50914]/20 border border-[#e50914]/40 flex items-center justify-center flex-shrink-0">
                  <div className="w-1.5 h-1.5 bg-[#e50914] rounded-full"/>
                </div>
                {f}
              </div>
            ))}
          </div>
        </div>

        <p className="text-gray-700 text-xs">Content data provided by TMDB · © 2024Faynx Streamx</p>
      </div>

      {/* Right panel - auth form */}
      <div className="flex-1 flex items-center justify-center p-6 relative z-10">
        <div className="w-full max-w-[400px] animate-slide-up">
          {/* Mobile logo */}
          <Link href="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-[#e50914] rounded-lg flex items-center justify-center"><Flame size={17} className="text-white"/></div>
            <span className="text-lg font-display tracking-[0.2em] text-white">STREAMVAULT</span>
          </Link>

          {/* Card */}
          <div className="glass rounded-2xl p-8">
            {/* Tabs */}
            {!resetMode && (
              <div className="flex bg-white/5 rounded-xl p-1 mb-7">
                {(["login","signup"] as const).map(t=>(
                  <button key={t} onClick={()=>{ setTab(t); clearMessages(); }}
                    className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${tab===t?"bg-[#e50914] text-white shadow-lg":"text-gray-400 hover:text-white"}`}>
                    {t==="login"?"Sign In":"Create Account"}
                  </button>
                ))}
              </div>
            )}

            {resetMode ? (
              <div className="mb-6">
                <h2 className="text-xl font-bold text-white mb-1">Reset Password</h2>
                <p className="text-gray-400 text-sm">Enter your email and we'll send a reset link.</p>
              </div>
            ) : (
              <div className="mb-6">
                <h2 className="text-xl font-bold text-white mb-1">{tab==="login"?"Welcome back":"JoinFaynx Streamx"}</h2>
                <p className="text-gray-400 text-sm">{tab==="login"?"Sign in to your account":"Create your free account today"}</p>
              </div>
            )}

            {/* Error / success */}
            {error && (
              <div className="flex items-start gap-2.5 bg-red-900/25 border border-red-500/30 text-red-300 px-4 py-3 rounded-xl text-sm mb-5">
                <AlertCircle size={16} className="flex-shrink-0 mt-0.5"/>
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="flex items-center gap-2.5 bg-green-900/25 border border-green-500/30 text-green-300 px-4 py-3 rounded-xl text-sm mb-5">
                <div className="w-4 h-4 rounded-full bg-green-500/30 flex items-center justify-center flex-shrink-0"><div className="w-1.5 h-1.5 bg-green-400 rounded-full"/></div>
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {!resetMode && tab==="signup" && (
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"/>
                  <input type="text" value={name} onChange={e=>setName(e.target.value)}
                    placeholder="Your name" required disabled={loading}
                    className="input-field pl-10"/>
                </div>
              )}
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"/>
                <input type="email" value={email} onChange={e=>setEmail(e.target.value)}
                  placeholder="Email address" required disabled={loading}
                  className="input-field pl-10"/>
              </div>
              {!resetMode && (
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"/>
                  <input type={showPwd?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)}
                    placeholder={tab==="signup"?"Create password (min 6 chars)":"Password"} required disabled={loading}
                    className="input-field pl-10 pr-10"/>
                  <button type="button" onClick={()=>setShowPwd(v=>!v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
                    {showPwd?<EyeOff size={16}/>:<Eye size={16}/>}
                  </button>
                </div>
              )}
              {!resetMode && tab==="signup" && (
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"/>
                  <input type={showPwd?"text":"password"} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)}
                    placeholder="Confirm password" required disabled={loading}
                    className="input-field pl-10"/>
                </div>
              )}

              {tab==="login" && !resetMode && (
                <div className="flex justify-end">
                  <button type="button" onClick={()=>{ setResetMode(true); clearMessages(); }}
                    className="text-xs text-gray-400 hover:text-[#e50914] transition-colors">
                    Forgot password?
                  </button>
                </div>
              )}

              <button type="submit" disabled={loading}
                className="btn-brand w-full flex items-center justify-center gap-2 mt-2">
                {loading ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Processing…</>
                ) : (
                  <>{resetMode?"Send Reset Email":tab==="login"?"Sign In":"Create Account"}<ArrowRight size={16}/></>
                )}
              </button>

              {resetMode && (
                <button type="button" onClick={()=>{ setResetMode(false); clearMessages(); }}
                  className="w-full text-center text-sm text-gray-400 hover:text-white transition-colors py-1">
                  ← Back to sign in
                </button>
              )}
            </form>

            {!resetMode && (
              <>
                <div className="divider my-5 text-gray-600 text-xs">OR CONTINUE WITH</div>
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={handleGoogle} disabled={loading}
                    className="flex items-center justify-center gap-2 py-2.5 bg-white/6 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white text-sm font-medium rounded-xl transition-all disabled:opacity-40">
                    <svg width="16" height="16" viewBox="0 0 24 24"><path fill="#4285f4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34a853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#fbbc05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#ea4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                    Google
                  </button>
                  <button onClick={handleGithub} disabled={loading}
                    className="flex items-center justify-center gap-2 py-2.5 bg-white/6 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white text-sm font-medium rounded-xl transition-all disabled:opacity-40">
                    <Github size={16}/>GitHub
                  </button>
                </div>

                <p className="text-center text-sm text-gray-500 mt-5">
                  {tab==="login"?"Don't have an account? ":"Already have an account? "}
                  <button onClick={()=>{ setTab(tab==="login"?"signup":"login"); clearMessages(); }}
                    className="text-[#e50914] hover:text-[#ff6b6b] font-semibold transition-colors">
                    {tab==="login"?"Sign up free":"Sign in"}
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
