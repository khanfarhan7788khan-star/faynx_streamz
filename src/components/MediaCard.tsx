"use client";
import Link from "next/link";
import Image from "next/image";
import { Star, Play, BookmarkPlus, BookmarkCheck } from "lucide-react";
import { posterUrl } from "@/lib/tmdb";
import { useAuthContext } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import type { MediaType } from "@/types";

interface Props {
  id: number; title: string; posterPath: string|null;
  rating?: number; year?: string; mediaType: MediaType;
  rank?: number; size?: "sm"|"md"|"lg";
}

export default function MediaCard({ id, title, posterPath, rating, year, mediaType, rank, size="md" }: Props) {
  const { user, toggleWatchlist, isInWatchlist } = useAuthContext();
  const router = useRouter();
  const inList = isInWatchlist(id, mediaType);
  const w = size==="sm"?"w-[128px]":size==="lg"?"w-[188px]":"w-[154px]";
  const h = size==="sm"?"h-[192px]":size==="lg"?"h-[282px]":"h-[231px]";

  const handleWatchlist = async (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (!user) { router.push("/login"); return; }
    await toggleWatchlist({ id, mediaType, title, posterPath });
  };

  return (
    <div className={`group relative ${w} flex-shrink-0`}>
      {rank && (
        <div className="absolute -left-3.5 bottom-14 z-20 text-[68px] leading-none select-none pointer-events-none font-display"
          style={{ color:"transparent", WebkitTextStroke:"2px rgba(255,255,255,0.14)" }}>
          {rank}
        </div>
      )}
      <Link href={`/${mediaType}/${id}`} className="block">
        <div className={`relative ${h} rounded-xl overflow-hidden bg-[#1a1a1a] transition-all duration-200 group-hover:scale-[1.05] group-hover:-translate-y-1 group-hover:shadow-[0_20px_50px_rgba(0,0,0,0.7)]`}>
          <Image src={posterUrl(posterPath)} alt={title} fill className="object-cover transition-transform duration-400 group-hover:scale-110" sizes="200px" unoptimized/>
          {/* Hover overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-end pb-4 gap-2">
            <div className="w-11 h-11 rounded-full bg-[#e50914] flex items-center justify-center shadow-xl transform translate-y-2 group-hover:translate-y-0 transition-transform duration-200">
              <Play size={17} fill="white" className="ml-0.5"/>
            </div>
          </div>
          {/* Rating */}
          {rating && rating>0 && (
            <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/80 backdrop-blur-sm rounded-full px-2 py-0.5">
              <Star size={9} className="text-yellow-400" fill="currentColor"/>
              <span className="text-[11px] font-bold text-white">{rating.toFixed(1)}</span>
            </div>
          )}
          {/* Type badge */}
          <div className={`absolute top-2 right-2 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-sm ${mediaType==="movie"?"bg-[#e50914]/90":"bg-blue-600/90"} text-white`}>
            {mediaType==="movie"?"Movie":"TV"}
          </div>
          {/* Watchlist button on hover */}
          <button onClick={handleWatchlist}
            className="absolute bottom-2 right-2 p-1.5 bg-black/80 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10">
            {inList?<BookmarkCheck size={14} className="text-[#e50914]" fill="currentColor"/>:<BookmarkPlus size={14} className="text-white"/>}
          </button>
        </div>
        <p className="mt-2 text-[13px] font-semibold text-gray-300 line-clamp-1 group-hover:text-white transition-colors">{title}</p>
        {year&&<p className="text-[11px] text-gray-600 mt-0.5">{year}</p>}
      </Link>
    </div>
  );
}

export function MediaCardSkeleton({ size="md" }: { size?:"sm"|"md"|"lg" }) {
  const w = size==="sm"?"w-[128px]":size==="lg"?"w-[188px]":"w-[154px]";
  const h = size==="sm"?"h-[192px]":size==="lg"?"h-[282px]":"h-[231px]";
  return (
    <div className={`${w} flex-shrink-0`}>
      <div className={`${h} rounded-xl skeleton`}/>
      <div className="mt-2 h-3.5 w-4/5 rounded skeleton"/>
      <div className="mt-1 h-3 w-1/3 rounded skeleton"/>
    </div>
  );
}
