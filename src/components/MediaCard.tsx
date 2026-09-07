"use client";
import Link from "next/link";
import Image from "next/image";
import { Star, Play, BookmarkPlus, BookmarkCheck } from "lucide-react";
import { posterUrl } from "@/lib/tmdb";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import type { MediaType } from "@/types";

interface Props { id:number;title:string;posterPath:string|null;rating?:number;year?:string;mediaType:MediaType;rank?:number;size?:"sm"|"md"|"lg"; }

export default function MediaCard({ id, title, posterPath, rating, year, mediaType, rank, size="md" }: Props) {
  const { user, toggleWatchlist, isInWatchlist } = useAuth();
  const router = useRouter();
  const inList = isInWatchlist(id, mediaType);
  const w = size==="sm"?"w-[126px]":size==="lg"?"w-[188px]":"w-[152px]";
  const h = size==="sm"?"h-[190px]":size==="lg"?"h-[282px]":"h-[228px]";

  const onWL = async (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (!user) { router.push("/login"); return; }
    await toggleWatchlist({ id, mediaType, title, posterPath });
  };

  return (
    <div className={`group relative ${w} flex-shrink-0`}>
      {rank && (
        <div className="absolute -left-3 bottom-14 z-20 select-none pointer-events-none font-['Orbitron'] font-bold text-[60px] leading-none"
          style={{ color: "transparent", WebkitTextStroke: "1.5px rgba(229,9,20,0.18)" }}>
          {rank}
        </div>
      )}
      <Link href={`/${mediaType}/${id}`} className="block">
        <div className={`relative ${h} rounded-xl overflow-hidden media-card`}
          style={{ background: "#161616", border: "1px solid rgba(229,9,20,0.08)" }}>
          <Image src={posterUrl(posterPath)} alt={title} fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            sizes="220px" unoptimized />

          {/* Hover overlay */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-end pb-3 justify-center"
            style={{ background: "linear-gradient(to top,rgba(8,8,8,0.9) 0%,rgba(8,8,8,0.3) 50%,transparent 100%)" }}>
            <div className="w-11 h-11 rounded-full flex items-center justify-center shadow-xl transform scale-75 group-hover:scale-100 transition-transform"
              style={{ background: "linear-gradient(135deg,#e50914,#c50812)", boxShadow: "0 0 20px rgba(229,9,20,0.6)" }}>
              <Play size={16} fill="white" className="ml-0.5" />
            </div>
          </div>

          {/* Rating */}
          {rating && rating > 0 && (
            <div className="absolute top-2 left-2 star-rating">
              <Star size={9} className="text-yellow-400" fill="currentColor" />
              <span className="text-[11px] font-bold">{rating.toFixed(1)}</span>
            </div>
          )}

          {/* Type */}
          <div className={`absolute top-2 right-2 badge ${mediaType==="movie"?"badge-brand":"badge-blue"}`}>
            {mediaType==="movie" ? "Film" : "TV"}
          </div>

          {/* Watchlist */}
          <button onClick={onWL} aria-label={inList ? `Remove ${title} from watchlist` : `Add ${title} to watchlist`}
            className="absolute bottom-2 right-2 p-1.5 rounded-full opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all z-10"
            style={{ background: inList ? "rgba(229,9,20,0.3)" : "rgba(0,0,0,0.8)", border: "1px solid rgba(229,9,20,0.35)" }}>
            {inList
              ? <BookmarkCheck size={13} style={{ color: "#ff4444" }} fill="currentColor" />
              : <BookmarkPlus size={13} className="text-white" />}
          </button>
        </div>
        <p className="mt-2 text-[13px] font-semibold text-gray-400 lc1 group-hover:text-white transition-colors">{title}</p>
        {year && <p className="text-[11px] text-gray-600 mt-0.5">{year}</p>}
      </Link>
    </div>
  );
}

export function MediaCardSkeleton({ size="md" }: { size?:"sm"|"md"|"lg" }) {
  const w = size==="sm"?"w-[126px]":size==="lg"?"w-[188px]":"w-[152px]";
  const h = size==="sm"?"h-[190px]":size==="lg"?"h-[282px]":"h-[228px]";
  return (
    <div className={`${w} flex-shrink-0`}>
      <div className={`${h} rounded-xl skeleton`} />
      <div className="mt-2 h-3.5 w-4/5 rounded-full skeleton" />
      <div className="mt-1.5 h-3 w-1/3 rounded-full skeleton" />
    </div>
  );
}
