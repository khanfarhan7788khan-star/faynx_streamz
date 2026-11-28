"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { Search, X, Menu, LogIn, LogOut, User, ChevronDown, Film, Tv, Home, Zap, KeyRound, CircleHelp, MessageCircle, FileText, ExternalLink } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { logout } from "@/lib/firebase";
import PWAInstallButton from "@/components/PWAInstallButton";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [srch, setSrch]   = useState(false);
  const [query, setQuery] = useState("");
  const [mob, setMob]     = useState(false);
  const [umenu, setUmenu] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const srchRef = useRef<HTMLInputElement>(null);
  const uRef    = useRef<HTMLDivElement>(null);
  const helpRef = useRef<HTMLDivElement>(null);
  const navRef  = useRef<HTMLElement>(null);
  const router  = useRouter();
  const path    = usePathname();
  const { user, loading } = useAuth();
  const isAuthRoute = path === "/login" || path === "/signup";

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  useEffect(() => { if (srch) srchRef.current?.focus(); }, [srch]);
  useEffect(() => { setMob(false); setSrch(false); setUmenu(false); }, [path]);
  useEffect(() => {
    const fn = (e: PointerEvent) => {
      if (uRef.current && !uRef.current.contains(e.target as Node)) setUmenu(false);
      if (helpRef.current && !helpRef.current.contains(e.target as Node)) setHelpOpen(false);
      if (mob && navRef.current && !navRef.current.contains(e.target as Node)) setMob(false);
    };
    document.addEventListener("pointerdown", fn);
    return () => document.removeEventListener("pointerdown", fn);
  }, [mob]);
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setSrch(false); setMob(false); setUmenu(false); setHelpOpen(false); }
    };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, []);

  if (isAuthRoute) return null;

  const doSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      setSrch(false); setQuery("");
    }
  };
  const doLogout = async () => { await logout(); setUmenu(false); router.push("/"); };

  const initials = user?.displayName
    ? user.displayName.split(" ").map((n: string) => n[0]).join("").slice(0,2).toUpperCase()
    : user?.email?.[0]?.toUpperCase() || "?";

  return (
    <>
    <nav ref={navRef} className="fixed top-0 inset-x-0 z-50 transition-all duration-300"
      style={{
        background: scrolled ? "rgba(8,8,8,0.97)" : "linear-gradient(to bottom,rgba(8,8,8,0.95),transparent)",
        backdropFilter: scrolled ? "blur(24px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(229,9,20,0.12)" : "none",
      }}>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-[64px] flex items-center gap-2 sm:gap-3">

        {/* Logo */}
        <Link href="/" aria-label="FAYNX STREAMX home" className="flex items-center gap-2.5 flex-shrink-0 min-w-11 min-h-11">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background:"linear-gradient(135deg,#e50914,#c50812)", boxShadow:"0 0 20px rgba(229,9,20,0.5)" }}>
            <Zap size={15} className="text-white" fill="white"/>
          </div>
          <div className="hidden sm:block">
            <div className="font-['Orbitron'] text-[11px] tracking-[0.2em] leading-none"
              style={{ background:"linear-gradient(135deg,#ff4444,#e50914,#ff6b35)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
              FAYNX
            </div>
            <div className="font-['Orbitron'] text-[8px] tracking-[0.25em] text-gray-400 leading-none mt-0.5">
              STREAMX
            </div>
          </div>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1 ml-1">
          {[
            { href:"/",       label:"Home",     icon:<Home size={12}/> },
            { href:"/movies", label:"Movies",   icon:<Film size={12}/> },
            { href:"/tv",     label:"TV Shows", icon:<Tv size={12}/> },
            { href:"/redeem", label:"Redeem Code", icon:<KeyRound size={12}/> },
          ].map(l => {
            const active = l.href==="/" ? path==="/" : path.startsWith(l.href);
            return (
              <Link key={l.href} href={l.href}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] font-medium transition-all"
                style={{
                  color: active ? "#fff" : "rgba(255,255,255,0.5)",
                  background: active ? "rgba(229,9,20,0.15)" : "transparent",
                  border: active ? "1px solid rgba(229,9,20,0.3)" : "1px solid transparent",
                }}>
                {l.icon}{l.label}
              </Link>
            );
          })}
          <div ref={helpRef} className="relative">
            <button type="button" onClick={() => setHelpOpen((open) => !open)} aria-expanded={helpOpen} aria-controls="help-menu"
              className="flex items-center gap-1.5 px-3 py-2 min-h-11 rounded-full text-[13px] font-medium text-white/60 hover:text-white hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500">
              <CircleHelp size={14}/> Help <ChevronDown size={12} className={`transition-transform ${helpOpen ? "rotate-180" : ""}`}/>
            </button>
            {helpOpen && <div id="help-menu" className="absolute right-0 top-full mt-2 w-72 rounded-2xl border border-red-500/20 bg-[#0a0a0a]/[.98] p-2 shadow-2xl backdrop-blur-xl">
              <a href="https://t.me/faynx_me" target="_blank" rel="noopener noreferrer" onClick={() => setHelpOpen(false)} className="flex gap-3 rounded-xl p-3 text-gray-300 hover:bg-white/5 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500">
                <MessageCircle size={17} className="mt-0.5 shrink-0 text-red-400"/><span><strong className="block text-sm">Contact Support <ExternalLink size={11} className="ml-1 inline"/></strong><span className="mt-1 block text-xs leading-5 text-gray-500">Need help? Contact our official support channel.</span></span>
              </a>
              <Link href="/faq" onClick={() => setHelpOpen(false)} className="flex items-center gap-3 rounded-xl p-3 text-sm text-gray-300 hover:bg-white/5 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500"><CircleHelp size={17} className="text-red-400"/> FAQ</Link>
              <Link href="/terms" onClick={() => setHelpOpen(false)} className="flex items-center gap-3 rounded-xl p-3 text-sm text-gray-300 hover:bg-white/5 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500"><FileText size={17} className="text-red-400"/> Terms &amp; Policies</Link>
            </div>}
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-1 ml-auto">

          {/* Search */}
          {srch ? (
            <form onSubmit={doSearch}>
              <div className="relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color:"rgba(229,9,20,0.6)" }}/>
                <input ref={srchRef} value={query} onChange={e=>setQuery(e.target.value)}
                  placeholder="Search…"
                  className="pl-9 pr-8 py-1.5 text-sm w-[min(42vw,13rem)] sm:w-52 rounded-full outline-none"
                  style={{ background:"rgba(229,9,20,0.1)", border:"1px solid rgba(229,9,20,0.35)", color:"#fff" }}/>
                <button type="button" onClick={()=>setSrch(false)} aria-label="Close search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                  <X size={12}/>
                </button>
              </div>
            </form>
          ) : (
            <button onClick={()=>setSrch(true)} aria-label="Open search"
              className="min-w-11 min-h-11 flex items-center justify-center rounded-full text-gray-400 hover:text-white transition-all"
              style={{ background:"rgba(229,9,20,0.06)", border:"1px solid rgba(229,9,20,0.12)" }}>
              <Search size={16}/>
            </button>
          )}

          {/* User menu */}
          {!loading && (
            user ? (
              <div ref={uRef} className="relative">
              <button onClick={()=>setUmenu(v=>!v)} aria-label={umenu ? "Close account menu" : "Open account menu"} aria-expanded={umenu} aria-controls="account-menu"
                  className="min-h-11 min-w-11 flex items-center justify-center gap-1.5 pl-1.5 pr-2 rounded-full transition-all"
                  style={{ border:"1px solid rgba(229,9,20,0.2)", background:umenu?"rgba(229,9,20,0.12)":"rgba(229,9,20,0.06)" }}>
                  <div className="relative w-7 h-7 rounded-full overflow-hidden flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0"
                    style={{ background:"linear-gradient(135deg,#e50914,#ff6b35)" }}>
                    {user.photoURL
                      ? <Image src={user.photoURL} alt="" width={28} height={28} className="object-cover w-full h-full" unoptimized/>
                      : initials}
                  </div>
                  <span className="hidden sm:block text-sm text-white font-medium max-w-[60px] truncate">
                    {user.displayName?.split(" ")[0] || "User"}
                  </span>
                  <ChevronDown size={11} className={`text-red-400 transition-transform ${umenu?"rotate-180":""}`}/>
                </button>

                {umenu && (
                  <div id="account-menu" className="absolute right-0 top-full mt-2 w-56 max-w-[calc(100vw-24px)] rounded-2xl shadow-2xl overflow-hidden"
                    style={{ background:"rgba(10,10,10,0.99)", border:"1px solid rgba(229,9,20,0.2)", backdropFilter:"blur(24px)", zIndex:100 }}>
                    <div className="px-4 py-3" style={{ borderBottom:"1px solid rgba(229,9,20,0.08)" }}>
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-white font-semibold text-sm truncate">{user.displayName||"User"}</p>
                      </div>
                      <p className="text-gray-500 text-xs truncate">{user.email}</p>
                    </div>
                    {[
                      { href:"/profile",  label:"My Profile",  icon:<User size={13}/> },
                    ].map(i=>(
                      <Link key={i.href} href={i.href}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] transition-colors hover:bg-white/5"
                        style={{ color:"#9ca3af", borderBottom:"1px solid rgba(229,9,20,0.05)" }}>
                        <span style={{ color:"rgba(229,9,20,0.6)" }}>{i.icon}</span>
                        {i.label}
                      </Link>
                    ))}
                    <button onClick={doLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-red-400 hover:text-red-300 hover:bg-red-950/20 transition-colors text-left">
                      <LogOut size={13}/>Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login"
                className="min-h-11 flex items-center gap-1.5 px-3 rounded-full text-sm font-bold text-white transition-all"
                style={{ background:"rgba(255,255,255,0.08)", border:"1px solid rgba(255,255,255,0.12)" }}>
                <LogIn size={13}/>Sign In
              </Link>
            )
          )}

          <PWAInstallButton />

          {/* Mobile hamburger */}
          <button onClick={()=>setMob(!mob)} aria-label={mob ? "Close navigation menu" : "Open navigation menu"} aria-expanded={mob} aria-controls="mobile-navigation" className="md:hidden min-w-11 min-h-11 flex items-center justify-center rounded-full text-gray-300 hover:text-white hover:bg-white/5">
            {mob ? <X size={20}/> : <Menu size={20}/>}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mob && (
        <div id="mobile-navigation" className="md:hidden border-t max-h-[calc(100dvh-128px)] overflow-y-auto" style={{ background:"rgba(8,8,8,0.99)", borderColor:"rgba(229,9,20,0.1)" }}>
          <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1">
            {[
              { href:"/",         label:"Home",         icon:<Home size={14}/> },
              { href:"/movies",   label:"Movies",       icon:<Film size={14}/> },
              { href:"/tv",       label:"TV Shows",     icon:<Tv size={14}/> },
              { href:"/search",   label:"Search",       icon:<Search size={14}/> },
              { href:"/redeem",   label:"Redeem Code",  icon:<KeyRound size={14}/> },
              { href:"/faq", label:"FAQ", icon:<CircleHelp size={14}/> },
              { href:"/terms", label:"Terms & Policies", icon:<FileText size={14}/> },
            ].map(i=>(
              <Link key={i.href} href={i.href}
                className="flex items-center gap-3 px-4 py-3 text-sm text-gray-400 hover:text-white rounded-xl transition-colors"
                style={{ borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
                <span style={{ color:"rgba(229,9,20,0.6)" }}>{i.icon}</span>{i.label}
              </Link>
            ))}
            <a href="https://t.me/faynx_me" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-4 py-3 text-sm text-gray-400 hover:text-white rounded-xl"><MessageCircle size={14} className="text-red-400"/>Contact Support</a>

            <div style={{ height:1, background:"rgba(229,9,20,0.08)", margin:"6px 0" }}/>
            {user ? (
              <button onClick={doLogout}
                className="flex items-center gap-3 px-4 py-3 text-sm text-red-400 rounded-xl text-left">
                <LogOut size={14}/>Sign Out
              </button>
            ) : (
              <Link href="/login"
                className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-white rounded-xl"
                style={{ background:"rgba(229,9,20,0.1)", border:"1px solid rgba(229,9,20,0.2)" }}>
                <LogIn size={14}/>Sign In
              </Link>
            )}
          </div>
        </div>
      )}

    </nav>
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-[60] px-3 pb-[calc(8px+env(safe-area-inset-bottom))] pt-2"
      style={{ background:"rgba(8,8,8,0.96)", borderTop:"1px solid rgba(229,9,20,0.14)", backdropFilter:"blur(18px)" }}>
      <div className="grid grid-cols-3 gap-1">
        {[
          { href:"/", label:"Home", icon:<Home size={16}/> },
          { href:"/search", label:"Search", icon:<Search size={16}/> },
          { href:"/profile", label:"Profile", icon:<User size={16}/> },
        ].map(item => {
          const active = item.href === "/" ? path === "/" : path.startsWith(item.href);
          return <Link key={item.href} href={item.href} aria-label={item.label}
            className="flex flex-col items-center gap-1 py-1.5 rounded-lg text-[10px] font-semibold"
            style={{ color: active ? "#ff6b6b" : "#6b7280", background: active ? "rgba(229,9,20,0.12)" : "transparent" }}>
            {item.icon}{item.label}
          </Link>;
        })}
      </div>
    </div>
    </>
  );
}
