"use client";
import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import { posterUrl } from "@/lib/tmdb";

interface SidebarItem {
  id: number; title: string; posterPath: string | null;
  voteAverage: number; year: string; overview: string; mediaType: "movie"|"tv";
}

export default function WatchSidebar({ items, mediaType }: { items: SidebarItem[]; mediaType: "movie"|"tv" }) {
  return (
    <div className="space-y-1 overflow-y-auto no-scroll" style={{ maxHeight:"80vh" }}>
      {items.map(rec => (
        <Link key={rec.id}
          href={mediaType==="movie" ? `/watch/movie/${rec.id}` : `/watch/tv/${rec.id}/1/1`}
          className="rec-card flex gap-3 group p-2.5 rounded-xl transition-all">
          <div className="w-[68px] h-[102px] rounded-xl overflow-hidden flex-shrink-0 relative"
            style={{ background:"#161616", border:"1px solid rgba(229,9,20,0.08)" }}>
            <Image src={posterUrl(rec.posterPath, "w185")} alt={rec.title} fill className="object-cover" unoptimized />
          </div>
          <div className="flex-1 min-w-0 py-1">
            <p className="text-sm font-semibold text-white lc2 group-hover:text-red-400 transition-colors leading-tight mb-1.5">{rec.title}</p>
            <div className="flex items-center gap-2 text-xs text-gray-600 mb-1">
              {rec.voteAverage > 0 && (
                <span className="star-rating py-0.5 px-1.5 text-[10px]">
                  <Star size={8} fill="currentColor" className="text-yellow-500" />{rec.voteAverage.toFixed(1)}
                </span>
              )}
              {rec.year && <span>{rec.year}</span>}
            </div>
            {rec.overview && <p className="text-xs text-gray-600 lc2 leading-relaxed">{rec.overview}</p>}
          </div>
        </Link>
      ))}
    </div>
  );
}
