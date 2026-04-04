"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Search, X, Menu, Bookmark, Film, Tv, Home, ChevronDown } from "lucide-react";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => { if (searchOpen) searchRef.current?.focus(); }, [searchOpen]);
  useEffect(() => { setMobileOpen(false); setSearchOpen(false); }, [pathname]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) { router.push(`/search?q=${encodeURIComponent(query.trim())}`); setSearchOpen(false); setQuery(""); }
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-[#070707]/95 backdrop-blur-md shadow-xl" : ""}`}
      style={{ background: scrolled ? undefined : "linear-gradient(to bottom,rgba(7,7,7,0.9) 0%,transparent 100%)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
        {/* Logo */}
        <Link href="/" className="flex-shrink-0">
          <span className="text-2xl font-['Bebas_Neue'] tracking-[0.2em]" style={{ background:"linear-gradient(135deg,#e50914,#ff6b6b)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
            Faynx Streamx
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-1 ml-4">
          {[
            { href:"/", label:"Home" },
            { href:"/movies", label:"Movies" },
            { href:"/tv", label:"TV Shows" },
            { href:"/watchlist", label:"Watchlist" },
          ].map(l => (
            <Link key={l.href} href={l.href}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${pathname===l.href||pathname.startsWith(l.href+"/")&&l.href!=="/" ? "text-white bg-white/10" : "text-gray-300 hover:text-white hover:bg-white/5"}`}>
              {l.label}
            </Link>
          ))}
        </div>

        {/* Right */}
        <div className="flex items-center gap-1 ml-auto">
          {searchOpen ? (
            <form onSubmit={handleSearch} className="flex items-center gap-2">
              <input ref={searchRef} value={query} onChange={e => setQuery(e.target.value)}
                placeholder="Search movies, shows…"
                className="bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-[#e50914] w-56 sm:w-72" />
              <button type="button" onClick={() => setSearchOpen(false)} className="p-1.5 text-gray-400 hover:text-white"><X size={18}/></button>
            </form>
          ) : (
            <button onClick={() => setSearchOpen(true)} className="p-2 text-gray-300 hover:text-white transition-colors" aria-label="Search"><Search size={20}/></button>
          )}
          <Link href="/watchlist" className="hidden md:flex p-2 text-gray-300 hover:text-white transition-colors"><Bookmark size={20}/></Link>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 text-gray-300 hover:text-white"><Menu size={22}/></button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-[#0d0d0d]/98 backdrop-blur-md border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-1">
            {[
              { href:"/", label:"Home", icon:<Home size={16}/> },
              { href:"/movies", label:"Movies", icon:<Film size={16}/> },
              { href:"/movies?filter=popular", label:"  Popular Movies", icon:null },
              { href:"/movies?filter=top_rated", label:"  Top Rated", icon:null },
              { href:"/tv", label:"TV Shows", icon:<Tv size={16}/> },
              { href:"/tv?filter=popular", label:"  Popular TV", icon:null },
              { href:"/watchlist", label:"Watchlist", icon:<Bookmark size={16}/> },
              { href:"/search", label:"Search", icon:<Search size={16}/> },
            ].map(item => (
              <Link key={item.href} href={item.href}
                className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                {item.icon}{item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
