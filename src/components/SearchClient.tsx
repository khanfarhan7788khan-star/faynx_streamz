"use client";
import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Search, Star, X, Loader2 } from "lucide-react";
import { posterUrl } from "@/lib/tmdb";
import { useSearchHistory } from "@/hooks/useLocalStorage";
import type { SearchResult } from "@/types";

interface Props { query:string; page:number; results:SearchResult[]|null; totalPages:number; totalResults:number; }

export default function SearchClient({ query, page, results, totalPages, totalResults }: Props) {
  const router = useRouter();
  const [input, setInput] = useState(query);
  const [filter, setFilter] = useState<"all"|"movie"|"tv">("all");
  const [isPending, startTransition] = useTransition();
  const { history, add, clear } = useSearchHistory();

  useEffect(() => { if (query.trim() && results && results.length>0) add(query); }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    startTransition(()=>router.push(`/search?q=${encodeURIComponent(input.trim())}`));
  };

  const filtered = results?.filter(r=>filter==="all"||r.media_type===filter);

  return (
    <div className="min-h-screen pt-20 pb-16 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="max-w-2xl mx-auto mb-8">
        <form onSubmit={handleSubmit}>
          <div className="relative">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"/>
            <input value={input} onChange={e=>setInput(e.target.value)} placeholder="Search movies, TV shows…"
              className="w-full bg-white/10 border border-white/20 rounded-xl pl-12 pr-12 py-4 text-white placeholder-gray-500 text-lg focus:outline-none focus:border-[#e50914] transition-colors" autoFocus/>
            {input&&<button type="button" onClick={()=>setInput("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"><X size={18}/></button>}
          </div>
        </form>
        {!query && history.length>0 && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm text-gray-400 font-medium">Recent Searches</h3>
              <button onClick={clear} className="text-xs text-gray-600 hover:text-gray-300 transition-colors">Clear</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {history.map(h=>(
                <button key={h} onClick={()=>{ setInput(h); router.push(`/search?q=${encodeURIComponent(h)}`); }}
                  className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-gray-300 text-sm rounded-full transition-colors flex items-center gap-1.5">
                  <Search size={11}/>{h}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {results && results.length>0 && (
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex gap-1 bg-white/5 p-1 rounded-lg">
            {(["all","movie","tv"] as const).map(f=>(
              <button key={f} onClick={()=>setFilter(f)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${filter===f?"bg-white/20 text-white":"text-gray-400 hover:text-white"}`}>
                {f==="all"?"All":f==="movie"?"Movies":"TV Shows"}
              </button>
            ))}
          </div>
          <p className="text-gray-500 text-sm">{totalResults.toLocaleString()} results for <span className="text-white">"{query}"</span></p>
        </div>
      )}

      {isPending && <div className="flex justify-center py-20"><Loader2 size={32} className="text-[#e50914] animate-spin"/></div>}
      {!isPending && !query && (
        <div className="text-center py-20">
          <Search size={48} className="text-gray-700 mx-auto mb-4"/>
          <h2 className="text-xl font-bold text-gray-400 mb-2">Search for Movies & TV Shows</h2>
          <p className="text-gray-600 text-sm">Type something above to get started</p>
        </div>
      )}
      {!isPending && query && results?.length===0 && (
        <div className="text-center py-20">
          <Search size={48} className="text-gray-700 mx-auto mb-4"/>
          <h2 className="text-xl font-bold text-gray-400 mb-2">No results for "{query}"</h2>
          <p className="text-gray-600 text-sm">Try different keywords</p>
        </div>
      )}
      {!isPending && filtered && filtered.length>0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3">
          {filtered.map(item=>{
            const title = item.title||item.name||"Unknown";
            const year = (item.release_date||item.first_air_date)?.split("-")[0];
            return (
              <Link key={`${item.id}-${item.media_type}`} href={`/${item.media_type}/${item.id}`} className="group">
                <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-[#1a1a1a] mb-2">
                  <Image src={posterUrl(item.poster_path)} alt={title} fill className="object-cover transition-transform duration-300 group-hover:scale-105" unoptimized/>
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors"/>
                  <div className={`absolute top-2 right-2 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-sm ${item.media_type==="movie"?"bg-[#e50914]/90":"bg-blue-600/90"} text-white`}>
                    {item.media_type==="movie"?"Film":"TV"}
                  </div>
                  {item.vote_average>0&&(
                    <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/80 rounded-full px-1.5 py-0.5">
                      <Star size={9} className="text-yellow-400" fill="currentColor"/>
                      <span className="text-xs text-white font-semibold">{item.vote_average.toFixed(1)}</span>
                    </div>
                  )}
                </div>
                <p className="text-xs sm:text-sm font-medium text-gray-300 group-hover:text-white transition-colors line-clamp-2 leading-tight">{title}</p>
                {year&&<p className="text-xs text-gray-600 mt-0.5">{year}</p>}
              </Link>
            );
          })}
        </div>
      )}
      {totalPages>1&&(
        <div className="flex items-center justify-center gap-3 mt-10">
          {page>1&&<Link href={`/search?q=${encodeURIComponent(query)}&page=${page-1}`} className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-lg transition-colors">← Prev</Link>}
          <span className="text-gray-400 text-sm">Page {page} of {Math.min(totalPages,20)}</span>
          {page<Math.min(totalPages,20)&&<Link href={`/search?q=${encodeURIComponent(query)}&page=${page+1}`} className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-lg transition-colors">Next →</Link>}
        </div>
      )}
    </div>
  );
}
