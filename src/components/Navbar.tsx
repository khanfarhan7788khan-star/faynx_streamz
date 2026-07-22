"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { Search, X, Menu, Bookmark, LogIn, LogOut, User, ChevronDown, Film, Tv, Home, Zap } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { logout } from "@/lib/firebase";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [srch, setSrch] = useState(false);
  const [query, setQuery] = useState("");
  const [mob, setMob] = useState(false);
  const [umenu, setUmenu] = useState(false);
  const srchRef = useRef<HTMLInputElement>(null);
  const uRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const path = usePathname();
  const { user, loading } = useAuth();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  useEffect(() => { if (srch) srchRef.current?.focus(); }, [srch]);
  useEffect(() => { setMob(false); setSrch(false); setUmenu(false); }, [path]);
  useEffect(() => {
    const fn = (e: MouseEvent) => { if (uRef.current && !uRef.current.contains(e.target as Node)) setUmenu(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  const doSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) { router.push(`/search?q=${encodeURIComponent(query.trim())}`); setSrch(false); setQuery(""); }
  };
  const doLogout = async () => { await logout(); setUmenu(false); router.push("/"); };
  const initials = user?.displayName
    ? user.displayName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()
    : user?.email?.[0]?.toUpperCase() || "?";

  const navLinks = [
    { href: "/", label: "Home", icon: <Home size={13} /> },
    { href: "/movies", label: "Movies", icon: <Film size={13} /> },
    { href: "/tv", label: "TV Shows", icon: <Tv size={13} /> },
  ];

  return (
    <nav
      className="fixed top-0 inset-x-0 z-50 transition-all duration-300"
      style={{
        background: scrolled
          ? "rgba(8,8,8,0.97)"
          : "linear-gradient(to bottom, rgba(8,8,8,0.92), transparent)",
        backdropFilter: scrolled ? "blur(24px) saturate(180%)" : "none",
        borderBottom: scrolled ? "1px solid rgba(229,9,20,0.1)" : "none",
        boxShadow: scrolled ? "0 0 40px rgba(0,0,0,0.5)" : "none",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[62px] flex items-center gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 mr-2 group">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center relative overflow-hidden"
            style={{ background: "linear-gradient(135deg,#e50914,#c50812)", boxShadow: "0 0 20px rgba(229,9,20,0.5)" }}>
            <Zap size={15} className="text-white relative z-10" fill="white" />
          </div>
          <div className="hidden sm:block">
            <div className="font-['Orbitron'] text-[11px] tracking-[0.2em] leading-none"
              style={{ background: "linear-gradient(135deg,#ff4444,#e50914,#ff6b35)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              FAYNX
            </div>
            <div className="font-['Orbitron'] text-[8px] tracking-[0.25em] text-gray-400 leading-none mt-0.5">
              STREAMX
            </div>
          </div>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-0.5">
          {navLinks.map(l => {
            const active = l.href === "/" ? path === "/" : path.startsWith(l.href);
            return (
              <Link key={l.href} href={l.href}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-all duration-200"
                style={{
                  color: active ? "#fff" : "rgba(255,255,255,0.45)",
                  background: active ? "rgba(229,9,20,0.15)" : "transparent",
                  border: active ? "1px solid rgba(229,9,20,0.3)" : "1px solid transparent",
                }}>
                {l.icon}{l.label}
              </Link>
            );
          })}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-1.5 ml-auto">
          {srch ? (
            <form onSubmit={doSearch} className="flex items-center gap-2 animate-fade-in">
              <div className="relative">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "rgba(229,9,20,0.6)" }} />
                <input ref={srchRef} value={query} onChange={e => setQuery(e.target.value)}
                  placeholder="Search movies, shows…"
                  className="pl-9 pr-9 py-1.5 text-sm w-48 sm:w-64 rounded-full outline-none transition-all text-white"
                  style={{ background: "rgba(229,9,20,0.08)", border: "1px solid rgba(229,9,20,0.3)", color: "#fff" }} />
                <button type="button" onClick={() => setSrch(false)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                  <X size={13} />
                </button>
              </div>
            </form>
          ) : (
            <button onClick={() => setSrch(true)}
              className="p-2 rounded-full transition-all text-gray-400 hover:text-white"
              style={{ background: "rgba(229,9,20,0.06)", border: "1px solid rgba(229,9,20,0.12)" }}>
              <Search size={17} />
            </button>
          )}

          <Link href="/watchlist"
            className="hidden md:flex p-2 rounded-full transition-all text-gray-400 hover:text-white"
            style={{ background: "rgba(229,9,20,0.06)", border: "1px solid rgba(229,9,20,0.12)" }}>
            <Bookmark size={17} />
          </Link>

          {/* Auth */}
          {!loading && (
            user ? (
              <div ref={uRef} className="relative ml-1">
                <button onClick={() => setUmenu(v => !v)}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-full transition-all"
                  style={{ border: "1px solid rgba(229,9,20,0.2)", background: umenu ? "rgba(229,9,20,0.12)" : "rgba(229,9,20,0.06)" }}>
                  <div className="w-7 h-7 rounded-full overflow-hidden flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0"
                    style={{ background: "linear-gradient(135deg,#e50914,#ff6b35)" }}>
                    {user.photoURL
                      ? <Image src={user.photoURL} alt="" width={28} height={28} className="object-cover w-full h-full" unoptimized />
                      : initials}
                  </div>
                  <span className="hidden sm:block text-sm text-white font-medium max-w-[80px] truncate">
                    {user.displayName || "User"}
                  </span>
                  <ChevronDown size={12} className={`text-red-400 transition-transform ${umenu ? "rotate-180" : ""}`} />
                </button>

                {umenu && (
                  <div className="absolute right-0 top-full mt-2 w-52 rounded-2xl shadow-2xl overflow-hidden"
                    style={{ background: "rgba(10,10,10,0.98)", border: "1px solid rgba(229,9,20,0.2)", backdropFilter: "blur(24px)" }}>
                    <div className="px-4 py-3" style={{ borderBottom: "1px solid rgba(229,9,20,0.08)" }}>
                      <p className="text-white font-semibold text-sm truncate">{user.displayName || "User"}</p>
                      <p className="text-gray-500 text-xs truncate mt-0.5">{user.email}</p>
                    </div>
                    {[{ href: "/profile", label: "My Profile", icon: <User size={13} /> }, { href: "/watchlist", label: "My Watchlist", icon: <Bookmark size={13} /> }].map(i => (
                      <Link key={i.href} href={i.href}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-gray-400 hover:text-white transition-colors"
                        style={{ borderBottom: "1px solid rgba(229,9,20,0.05)" }}>
                        <span style={{ color: "rgba(229,9,20,0.7)" }}>{i.icon}</span>{i.label}
                      </Link>
                    ))}
                    <button onClick={doLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-red-400 hover:text-red-300 hover:bg-red-900/10 transition-colors text-left">
                      <LogOut size={13} />Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login"
                className="hidden md:flex items-center gap-1.5 ml-1 px-4 py-2 rounded-full text-sm font-bold text-white transition-all"
                style={{ background: "linear-gradient(135deg,#e50914,#c50812)", boxShadow: "0 2px 16px rgba(229,9,20,0.4)" }}>
                <LogIn size={13} />Sign In
              </Link>
            )
          )}

          <button onClick={() => setMob(!mob)} className="md:hidden p-2 text-gray-400 hover:text-white transition-colors">
            {mob ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mob && (
        <div className="md:hidden animate-fade-in"
          style={{ background: "rgba(8,8,8,0.99)", backdropFilter: "blur(24px)", borderTop: "1px solid rgba(229,9,20,0.1)" }}>
          <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-0.5">
            {[...navLinks,
              { href: "/watchlist", label: "Watchlist", icon: <Bookmark size={13} /> },
              { href: "/search", label: "Search", icon: <Search size={13} /> }
            ].map(i => (
              <Link key={i.href} href={i.href}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-400 hover:text-white rounded-xl transition-colors"
                style={{ border: "1px solid transparent" }}>
                <span style={{ color: "rgba(229,9,20,0.6)" }}>{i.icon}</span>{i.label}
              </Link>
            ))}
            <div style={{ height: 1, background: "rgba(229,9,20,0.08)", margin: "6px 0" }} />
            {user ? (
              <>
                <Link href="/profile" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-400 hover:text-white rounded-xl transition-colors">
                  <User size={13} style={{ color: "rgba(229,9,20,0.6)" }} />My Profile
                </Link>
                <button onClick={doLogout} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 rounded-xl text-left">
                  <LogOut size={13} />Sign Out
                </button>
              </>
            ) : (
              <Link href="/login"
                className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white rounded-xl transition-colors"
                style={{ background: "linear-gradient(135deg,#e50914,#c50812)" }}>
                <LogIn size={13} />Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
