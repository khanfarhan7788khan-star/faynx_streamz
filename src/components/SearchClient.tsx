"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Search, Star, X } from "lucide-react";
import { posterUrl } from "@/lib/tmdb";
import { useSearchHistory } from "@/hooks/useSearchHistory";
import type { SearchResult } from "@/types";

interface Props { query:string;page:number;results:SearchResult[]|null;totalPages:number;totalResults:number; }

export default function SearchClient({ query, page, results, totalPages, totalResults }: Props) {
  const router = useRouter();
  const [input, setInput] = useState(query);
  const [filter, setFilter] = useState<"all"|"movie"|"tv">("all");
  const [pending, startT] = useTransition();
  const { history, add, clear } = useSearchHistory();

  const doSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    add(input.trim());
    startT(() => router.push(`/search?q=${encodeURIComponent(input.trim())}`));
  };
  const filtered = results?.filter(r => filter==="all" || r.media_type===filter);

  return (
    <div className="min-h-screen pt-20 pb-16 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="max-w-2xl mx-auto mb-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-1 h-7 rounded-full" style={{ background:"linear-gradient(to bottom,#e50914,#ff6b35)" }} />
          <h1 className="font-['Orbitron'] font-bold text-2xl tracking-wide"
            style={{ background:"linear-gradient(135deg,#ff4444,#e50914)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
            SEARCH
          </h1>
        </div>
        <form onSubmit={doSearch}>
          <div className="relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color:"rgba(229,9,20,0.5)" }} />
            <input value={input} onChange={e=>setInput(e.target.value)}
              placeholder="Search movies and TV shows…"
              className="sv-input pl-12 pr-12 py-4 text-base rounded-2xl" autoFocus />
            {input && (
              <button type="button" onClick={()=>setInput("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors">
                <X size={16} />
              </button>
            )}
          </div>
        </form>

        {!query && history.length > 0 && (
          <div className="mt-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color:"rgba(229,9,20,0.6)" }}>Recent Searches</p>
              <button onClick={clear} className="text-xs text-gray-600 hover:text-gray-300 transition-colors">Clear all</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {history.map(h => (
                <button key={h} onClick={() => { setInput(h); add(h); startT(()=>router.push(`/search?q=${encodeURIComponent(h)}`)); }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm text-gray-300 hover:text-white transition-all"
                  style={{ background:"rgba(229,9,20,0.06)", border:"1px solid rgba(229,9,20,0.15)" }}>
                  <Search size={10} style={{ color:"rgba(229,9,20,0.5)" }} />{h}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {results && results.length > 0 && (
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex gap-1 p-1 rounded-xl"
            style={{ background:"rgba(229,9,20,0.05)", border:"1px solid rgba(229,9,20,0.1)" }}>
            {(["all","movie","tv"] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className="px-4 py-1.5 rounded-lg text-sm font-semibold transition-all"
                style={{
                  background: filter===f ? "rgba(229,9,20,0.2)" : "transparent",
                  color: filter===f ? "#fff" : "rgba(255,255,255,0.35)",
                  boxShadow: filter===f ? "0 0 12px rgba(229,9,20,0.15)" : "none",
                }}>
                {f==="all" ? "All" : f==="movie" ? "Movies" : "TV Shows"}
              </button>
            ))}
          </div>
          <p className="text-gray-600 text-sm">
            {totalResults.toLocaleString()} results for <span style={{ color:"#ff6b6b" }}>"{query}"</span>
          </p>
        </div>
      )}

      {pending && (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 rounded-full border-2 border-t-2 animate-spin"
            style={{ borderColor:"rgba(229,9,20,0.15)", borderTopColor:"#e50914" }} />
        </div>
      )}

      {!pending && !query && (
        <div className="text-center py-24">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
            style={{ background:"rgba(229,9,20,0.06)", border:"1px solid rgba(229,9,20,0.12)" }}>
            <Search size={28} style={{ color:"rgba(229,9,20,0.4)" }} />
          </div>
          <h2 className="text-xl font-bold text-gray-400 mb-2">Find your next watch</h2>
          <p className="text-gray-600 text-sm">Search for movies, TV shows, and more</p>
        </div>
      )}

      {!pending && query && results?.length === 0 && (
        <div className="text-center py-24">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
            style={{ background:"rgba(229,9,20,0.06)", border:"1px solid rgba(229,9,20,0.12)" }}>
            <Search size={28} style={{ color:"rgba(229,9,20,0.4)" }} />
          </div>
          <h2 className="text-xl font-bold text-gray-400 mb-2">No results for "{query}"</h2>
          <p className="text-gray-600 text-sm">Try different keywords</p>
        </div>
      )}

      {!pending && filtered && filtered.length > 0 && (
        <div className="grid grid-cols-2 min-[380px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3">
          {filtered.map(item => {
            const title = item.title || item.name || "?";
            const year = (item.release_date || item.first_air_date)?.split("-")[0];
            return (
              <Link key={`${item.id}-${item.media_type}`} href={`/${item.media_type}/${item.id}`} className="group">
                <div className="relative aspect-[2/3] rounded-xl overflow-hidden mb-2 media-card"
                  style={{ background:"#161616", border:"1px solid rgba(229,9,20,0.08)" }}>
                  <Image src={posterUrl(item.poster_path)} alt={title} fill
                    className="object-cover transition-transform duration-400 group-hover:scale-105" unoptimized />
                  <div className={`absolute top-2 right-2 badge ${item.media_type==="movie"?"badge-brand":"badge-blue"}`}>
                    {item.media_type==="movie" ? "Film" : "TV"}
                  </div>
                  {item.vote_average > 0 && (
                    <div className="absolute top-2 left-2 star-rating">
                      <Star size={9} className="text-yellow-400" fill="currentColor" />
                      <span className="text-[11px] font-bold">{item.vote_average.toFixed(1)}</span>
                    </div>
                  )}
                </div>
                <p className="text-[12px] sm:text-[13px] font-semibold text-gray-400 group-hover:text-white transition-colors lc2 leading-tight">{title}</p>
                {year && <p className="text-[11px] text-gray-600 mt-0.5">{year}</p>}
              </Link>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-12">
          {page > 1 && (
            <Link href={`/search?q=${encodeURIComponent(query)}&page=${page-1}`}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all"
              style={{ background:"rgba(229,9,20,0.08)", border:"1px solid rgba(229,9,20,0.15)" }}>
              ← Prev
            </Link>
          )}
          <span className="text-gray-500 text-sm px-2">Page {page} of {Math.min(totalPages,20)}</span>
          {page < Math.min(totalPages,20) && (
            <Link href={`/search?q=${encodeURIComponent(query)}&page=${page+1}`}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all"
              style={{ background:"rgba(229,9,20,0.08)", border:"1px solid rgba(229,9,20,0.15)" }}>
              Next →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
