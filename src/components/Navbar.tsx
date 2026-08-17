"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { Search, X, Menu, Bookmark, LogIn, LogOut, User, ChevronDown, Film, Tv, Home, Zap, Crown, Shield, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { isAdmin } from "@/lib/firebase";
import { logout } from "@/lib/firebase";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [srch, setSrch]   = useState(false);
  const [query, setQuery] = useState("");
  const [mob, setMob]     = useState(false);
  const [umenu, setUmenu] = useState(false);
  const srchRef = useRef<HTMLInputElement>(null);
  const uRef    = useRef<HTMLDivElement>(null);
  const router  = useRouter();
  const path    = usePathname();
  const { user, loading, isPremium } = useAuth();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  useEffect(() => { if (srch) srchRef.current?.focus(); }, [srch]);
  useEffect(() => { setMob(false); setSrch(false); setUmenu(false); }, [path]);
  useEffect(() => {
    const fn = (e: MouseEvent) => {
      if (uRef.current && !uRef.current.contains(e.target as Node)) setUmenu(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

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
    <nav className="fixed top-0 inset-x-0 z-50 transition-all duration-300"
      style={{
        background: scrolled ? "rgba(8,8,8,0.97)" : "linear-gradient(to bottom,rgba(8,8,8,0.95),transparent)",
        backdropFilter: scrolled ? "blur(24px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(229,9,20,0.12)" : "none",
      }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[64px] flex items-center gap-3">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 flex-shrink-0">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center"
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
        </div>

        {/* ── PREMIUM BUTTON — always visible ── */}
        <Link href="/premium"
          className="flex items-center gap-2 rounded-full font-bold text-[12px] sm:text-[13px] transition-all flex-shrink-0 ml-auto md:ml-2"
          style={isPremium ? {
            padding:"7px 14px",
            background:"rgba(245,158,11,0.12)",
            border:"1px solid rgba(245,158,11,0.4)",
            color:"#fbbf24",
            boxShadow:"0 0 16px rgba(245,158,11,0.15)",
          } : {
            padding:"7px 16px",
            background:"linear-gradient(135deg,#e50914,#c50812)",
            border:"1px solid rgba(229,9,20,0.5)",
            color:"#fff",
            boxShadow:"0 0 20px rgba(229,9,20,0.45), 0 2px 8px rgba(0,0,0,0.4)",
          }}>
          <Crown size={13} fill={isPremium ? "currentColor" : "white"}/>
          <span className="hidden xs:inline sm:inline">
            {isPremium ? "Premium ✓" : "Get Premium"}
          </span>
          {!isPremium && (
            <span className="hidden sm:inline text-[10px] px-1.5 py-0.5 rounded-full font-black ml-0.5"
              style={{ background:"rgba(255,255,255,0.2)" }}>
              AD-FREE
            </span>
          )}
        </Link>

        {/* Right side */}
        <div className="flex items-center gap-1.5 md:ml-auto">

          {/* Search */}
          {srch ? (
            <form onSubmit={doSearch}>
              <div className="relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color:"rgba(229,9,20,0.6)" }}/>
                <input ref={srchRef} value={query} onChange={e=>setQuery(e.target.value)}
                  placeholder="Search…"
                  className="pl-9 pr-8 py-1.5 text-sm w-36 sm:w-52 rounded-full outline-none"
                  style={{ background:"rgba(229,9,20,0.1)", border:"1px solid rgba(229,9,20,0.35)", color:"#fff" }}/>
                <button type="button" onClick={()=>setSrch(false)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                  <X size={12}/>
                </button>
              </div>
            </form>
          ) : (
            <button onClick={()=>setSrch(true)}
              className="p-2 rounded-full text-gray-400 hover:text-white transition-all"
              style={{ background:"rgba(229,9,20,0.06)", border:"1px solid rgba(229,9,20,0.12)" }}>
              <Search size={16}/>
            </button>
          )}

          {/* Watchlist */}
          <Link href="/watchlist"
            className="hidden md:flex p-2 rounded-full text-gray-400 hover:text-white transition-all"
            style={{ background:"rgba(229,9,20,0.06)", border:"1px solid rgba(229,9,20,0.12)" }}>
            <Bookmark size={16}/>
          </Link>

          {/* User menu */}
          {!loading && (
            user ? (
              <div ref={uRef} className="relative">
                <button onClick={()=>setUmenu(v=>!v)}
                  className="flex items-center gap-1.5 pl-1.5 pr-2 py-1 rounded-full transition-all"
                  style={{ border:"1px solid rgba(229,9,20,0.2)", background:umenu?"rgba(229,9,20,0.12)":"rgba(229,9,20,0.06)" }}>
                  <div className="relative w-7 h-7 rounded-full overflow-hidden flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0"
                    style={{ background:"linear-gradient(135deg,#e50914,#ff6b35)" }}>
                    {user.photoURL
                      ? <Image src={user.photoURL} alt="" width={28} height={28} className="object-cover w-full h-full" unoptimized/>
                      : initials}
                    {isPremium && (
                      <div className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center"
                        style={{ background:"linear-gradient(135deg,#f59e0b,#d97706)", border:"1.5px solid #080808" }}>
                        <Crown size={6} className="text-white" fill="white"/>
                      </div>
                    )}
                  </div>
                  <span className="hidden sm:block text-sm text-white font-medium max-w-[60px] truncate">
                    {user.displayName?.split(" ")[0] || "User"}
                  </span>
                  <ChevronDown size={11} className={`text-red-400 transition-transform ${umenu?"rotate-180":""}`}/>
                </button>

                {umenu && (
                  <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl shadow-2xl overflow-hidden"
                    style={{ background:"rgba(10,10,10,0.99)", border:"1px solid rgba(229,9,20,0.2)", backdropFilter:"blur(24px)", zIndex:100 }}>
                    <div className="px-4 py-3" style={{ borderBottom:"1px solid rgba(229,9,20,0.08)" }}>
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-white font-semibold text-sm truncate">{user.displayName||"User"}</p>
                        {isPremium && (
                          <span className="text-[9px] font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                            style={{ background:"rgba(245,158,11,0.15)", color:"#fbbf24", border:"1px solid rgba(245,158,11,0.3)" }}>
                            PREMIUM
                          </span>
                        )}
                      </div>
                      <p className="text-gray-500 text-xs truncate">{user.email}</p>
                    </div>
                    {/* Admin dashboard link — only for admins */}
                    {isAdmin(user.email) && (
                      <Link href="/dashboard"
                        className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] transition-colors hover:bg-white/5"
                        style={{ color:"#ff4444", borderBottom:"1px solid rgba(229,9,20,0.05)" }}>
                        <span style={{ color:"rgba(229,9,20,0.6)" }}><LayoutDashboard size={13}/></span>
                        Admin Dashboard
                      </Link>
                    )}
                    {[
                      { href:"/profile",  label:"My Profile",  icon:<User size={13}/>, highlight:false },
                      { href:"/watchlist",label:"My Watchlist", icon:<Bookmark size={13}/>, highlight:false },
                      { href:"/premium",  label:isPremium?"Manage Premium":"⭐ Get Premium", icon:<Crown size={13}/>, highlight:!isPremium },
                    ].map(i=>(
                      <Link key={i.href} href={i.href}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] transition-colors hover:bg-white/5"
                        style={{ color:i.highlight?"#ff4444":"#9ca3af", borderBottom:"1px solid rgba(229,9,20,0.05)" }}>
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
                className="flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-bold text-white transition-all"
                style={{ background:"rgba(255,255,255,0.08)", border:"1px solid rgba(255,255,255,0.12)" }}>
                <LogIn size={13}/>Sign In
              </Link>
            )
          )}

          {/* Mobile hamburger */}
          <button onClick={()=>setMob(!mob)} className="md:hidden p-2 text-gray-400 hover:text-white">
            {mob ? <X size={20}/> : <Menu size={20}/>}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mob && (
        <div className="md:hidden border-t" style={{ background:"rgba(8,8,8,0.99)", borderColor:"rgba(229,9,20,0.1)" }}>
          <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1">
            {[
              { href:"/",         label:"Home",         icon:<Home size={14}/> },
              { href:"/movies",   label:"Movies",       icon:<Film size={14}/> },
              { href:"/tv",       label:"TV Shows",     icon:<Tv size={14}/> },
              { href:"/watchlist",label:"My Watchlist", icon:<Bookmark size={14}/> },
              { href:"/search",   label:"Search",       icon:<Search size={14}/> },
            ].map(i=>(
              <Link key={i.href} href={i.href}
                className="flex items-center gap-3 px-4 py-3 text-sm text-gray-400 hover:text-white rounded-xl transition-colors"
                style={{ borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
                <span style={{ color:"rgba(229,9,20,0.6)" }}>{i.icon}</span>{i.label}
              </Link>
            ))}

            {/* Premium — big CTA in mobile */}
            <Link href="/premium"
              className="flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl font-bold text-sm mt-2"
              style={{
                background: isPremium
                  ? "rgba(245,158,11,0.1)"
                  : "linear-gradient(135deg,#e50914,#c50812)",
                border: isPremium ? "1px solid rgba(245,158,11,0.3)" : "none",
                color: isPremium ? "#fbbf24" : "#fff",
                boxShadow: isPremium ? "none" : "0 0 20px rgba(229,9,20,0.4)",
              }}>
              <Crown size={16} fill={isPremium?"currentColor":"white"}/>
              {isPremium ? "Premium Plan — Active ✓" : "⚡ Get Premium — Remove All Ads"}
            </Link>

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
  );
}
