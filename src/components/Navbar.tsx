"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { Search, X, Menu, Bookmark, LogIn, LogOut, User, ChevronDown, Film, Tv, Home, Flame } from "lucide-react";
import { useAuthContext } from "@/context/AuthContext";
import { logout } from "@/lib/firebase";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading } = useAuthContext();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => { if (searchOpen) searchRef.current?.focus(); }, [searchOpen]);
  useEffect(() => { setMobileOpen(false); setSearchOpen(false); setUserMenuOpen(false); }, [pathname]);

  useEffect(() => {
    const fn = (e: MouseEvent) => { if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setUserMenuOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) { router.push(`/search?q=${encodeURIComponent(query.trim())}`); setSearchOpen(false); setQuery(""); }
  };

  const handleLogout = async () => { await logout(); setUserMenuOpen(false); router.push("/"); };

  const avatar = user?.photoURL;
  const initials = user?.displayName ? user.displayName.split(" ").map(n=>n[0]).join("").slice(0,2).toUpperCase() : user?.email?.[0]?.toUpperCase() || "?";

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled?"bg-[#060606]/96 backdrop-blur-xl shadow-2xl border-b border-white/5":""}`}
      style={{ background: scrolled ? undefined : "linear-gradient(to bottom,rgba(6,6,6,0.92) 0%,transparent 100%)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[62px] flex items-center gap-3">

        {/* Logo */}
        <Link href="/" className="flex-shrink-0 mr-2">
          <span className="text-[22px] font-display tracking-[0.22em]"
            style={{ background:"linear-gradient(135deg,#e50914 0%,#ff6b6b 100%)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
            Faynx Streamx
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-0.5">
          {[
            { href:"/", label:"Home", icon:<Home size={14}/> },
            { href:"/movies", label:"Movies", icon:<Film size={14}/> },
            { href:"/tv", label:"TV Shows", icon:<Tv size={14}/> },
          ].map(l=>(
            <Link key={l.href} href={l.href}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-all duration-150 ${(pathname===l.href||(pathname.startsWith(l.href+"/")&&l.href!=="/"))?"text-white bg-white/10":"text-[#aaa] hover:text-white hover:bg-white/5"}`}>
              {l.icon}{l.label}
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-1 ml-auto">
          {/* Search */}
          {searchOpen ? (
            <form onSubmit={handleSearch} className="flex items-center gap-2 animate-fade-in">
              <div className="relative">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                <input ref={searchRef} value={query} onChange={e=>setQuery(e.target.value)}
                  placeholder="Search movies, shows…"
                  className="bg-white/10 border border-white/15 rounded-full pl-9 pr-10 py-1.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#e50914]/60 w-52 sm:w-72 transition-all"/>
                <button type="button" onClick={()=>setSearchOpen(false)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"><X size={14}/></button>
              </div>
            </form>
          ) : (
            <button onClick={()=>setSearchOpen(true)} className="p-2 text-gray-400 hover:text-white transition-colors rounded-full hover:bg-white/5"><Search size={19}/></button>
          )}

          {/* Watchlist (desktop) */}
          <Link href="/watchlist" className="hidden md:flex p-2 text-gray-400 hover:text-white transition-colors rounded-full hover:bg-white/5"><Bookmark size={19}/></Link>

          {/* Auth */}
          {!loading && (
            user ? (
              <div ref={userMenuRef} className="relative ml-1">
                <button onClick={()=>setUserMenuOpen(v=>!v)}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-full hover:bg-white/10 transition-colors">
                  <div className="w-7 h-7 rounded-full overflow-hidden bg-[#e50914] flex items-center justify-center text-[11px] font-bold flex-shrink-0">
                    {avatar ? <Image src={avatar} alt="" width={28} height={28} className="object-cover w-full h-full" unoptimized/> : initials}
                  </div>
                  <span className="hidden sm:block text-sm text-white font-medium max-w-[100px] truncate">{user.displayName||"Viewer"}</span>
                  <ChevronDown size={13} className={`text-gray-400 transition-transform ${userMenuOpen?"rotate-180":""}`}/>
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 bg-[#111] border border-white/10 rounded-xl shadow-2xl overflow-hidden animate-scale-in py-1">
                    <div className="px-4 py-3 border-b border-white/8">
                      <p className="text-white font-semibold text-sm truncate">{user.displayName||"Viewer"}</p>
                      <p className="text-gray-500 text-xs truncate mt-0.5">{user.email}</p>
                    </div>
                    <Link href="/profile" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors"><User size={15}/>My Profile</Link>
                    <Link href="/watchlist" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors"><Bookmark size={15}/>My Watchlist</Link>
                    <div className="border-t border-white/8 mt-1"/>
                    <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-900/10 transition-colors">
                      <LogOut size={15}/>Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login"
                className="hidden md:flex items-center gap-2 ml-1 px-4 py-1.5 bg-[#e50914] hover:bg-[#ff2020] text-white text-sm font-semibold rounded-full transition-all">
                <LogIn size={14}/>Sign In
              </Link>
            )
          )}

          {/* Mobile menu button */}
          <button onClick={()=>setMobileOpen(!mobileOpen)} className="md:hidden p-2 text-gray-400 hover:text-white transition-colors">
            {mobileOpen?<X size={21}/>:<Menu size={21}/>}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-[#0a0a0a]/98 backdrop-blur-xl border-t border-white/8 animate-fade-in">
          <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-0.5">
            {[
              { href:"/", label:"Home", icon:<Home size={15}/> },
              { href:"/movies", label:"Movies", icon:<Film size={15}/> },
              { href:"/tv", label:"TV Shows", icon:<Tv size={15}/> },
              { href:"/watchlist", label:"Watchlist", icon:<Bookmark size={15}/> },
              { href:"/search", label:"Search", icon:<Search size={15}/> },
            ].map(item=>(
              <Link key={item.href} href={item.href} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/8 rounded-lg transition-colors">
                {item.icon}{item.label}
              </Link>
            ))}
            <div className="border-t border-white/8 my-1.5"/>
            {user ? (
              <>
                <Link href="/profile" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/8 rounded-lg transition-colors"><User size={15}/>My Profile</Link>
                <button onClick={handleLogout} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 hover:bg-red-900/10 rounded-lg transition-colors text-left"><LogOut size={15}/>Sign Out</button>
              </>
            ) : (
              <Link href="/login" className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#e50914] hover:bg-[#ff2020] rounded-lg transition-colors"><LogIn size={15}/>Sign In</Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
