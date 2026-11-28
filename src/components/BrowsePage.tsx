import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import { posterUrl } from "@/lib/tmdb";
import type { MediaType } from "@/types";

interface Item { id:number;title:string;posterPath:string|null;rating?:number;year?:string;mediaType:MediaType; }
interface Filter { label:string;href:string;active:boolean; }
interface Props { title:string;items:Item[];currentPage:number;totalPages:number;baseHref:string;filters:Filter[]; }

export default function BrowsePage({ title, items, currentPage, totalPages, baseHref, filters }: Props) {
  return (
    <div className="min-h-screen pt-20 pb-16 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-1 h-7 rounded-full flex-shrink-0"
            style={{ background: "linear-gradient(to bottom,#e50914,#ff6b35)" }} />
          <h1 className="font-['Orbitron'] font-bold text-2xl tracking-wide"
            style={{ background:"linear-gradient(135deg,#ff4444,#e50914)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
            {title}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {filters.map(f => (
            <Link key={f.href} href={f.href}
              className="px-4 py-2 rounded-full text-sm font-semibold transition-all"
              style={{
                background: f.active ? "linear-gradient(135deg,#e50914,#c50812)" : "rgba(229,9,20,0.06)",
                color: f.active ? "#fff" : "rgba(255,255,255,0.4)",
                border: f.active ? "1px solid rgba(229,9,20,0.6)" : "1px solid rgba(229,9,20,0.12)",
                boxShadow: f.active ? "0 0 16px rgba(229,9,20,0.3)" : "none",
              }}>
              {f.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 min-[380px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3">
        {items.map(item => (
          <Link key={`${item.id}-${item.mediaType}`} href={`/${item.mediaType}/${item.id}`} className="group">
            <div className="relative aspect-[2/3] rounded-xl overflow-hidden mb-2 shadow-lg media-card"
              style={{ background:"#161616", border:"1px solid rgba(229,9,20,0.08)" }}>
              <Image src={posterUrl(item.posterPath)} alt={item.title} fill
                className="object-cover transition-transform duration-400 group-hover:scale-105" unoptimized />
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ background:"linear-gradient(to top,rgba(8,8,8,0.7),transparent 60%)" }} />
              {item.rating && item.rating > 0 && (
                <div className="absolute top-2 left-2 star-rating">
                  <Star size={9} className="text-yellow-400" fill="currentColor" />
                  <span className="text-[11px] font-bold">{item.rating.toFixed(1)}</span>
                </div>
              )}
              <div className={`absolute top-2 right-2 badge ${item.mediaType==="movie"?"badge-brand":"badge-blue"}`}>
                {item.mediaType==="movie" ? "Film" : "TV"}
              </div>
            </div>
            <p className="text-[12px] sm:text-[13px] font-semibold text-gray-400 group-hover:text-white transition-colors lc2 leading-tight">{item.title}</p>
            {item.year && <p className="text-[11px] text-gray-600 mt-0.5">{item.year}</p>}
          </Link>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-12 flex-wrap">
          {currentPage > 1 && (
            <Link href={`${baseHref}&page=${currentPage-1}`}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all"
              style={{ background:"rgba(229,9,20,0.08)", border:"1px solid rgba(229,9,20,0.15)" }}>
              ← Prev
            </Link>
          )}
          {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
            const p = Math.max(1, Math.min(currentPage-3, totalPages-6)) + i;
            if (p < 1 || p > totalPages) return null;
            return (
              <Link key={p} href={`${baseHref}&page=${p}`}
                className="w-10 h-10 flex items-center justify-center rounded-xl text-sm font-bold transition-all"
                style={{
                  background: p===currentPage ? "linear-gradient(135deg,#e50914,#c50812)" : "rgba(229,9,20,0.06)",
                  color: p===currentPage ? "#fff" : "rgba(255,255,255,0.4)",
                  border: p===currentPage ? "1px solid rgba(229,9,20,0.5)" : "1px solid rgba(229,9,20,0.1)",
                  boxShadow: p===currentPage ? "0 0 14px rgba(229,9,20,0.4)" : "none",
                }}>
                {p}
              </Link>
            );
          })}
          {currentPage < totalPages && (
            <Link href={`${baseHref}&page=${currentPage+1}`}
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
