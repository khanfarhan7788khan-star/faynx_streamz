"use client";
import Link from "next/link";
import Image from "next/image";
import { Star, Play, BookmarkPlus, BookmarkCheck } from "lucide-react";
import { posterUrl } from "@/lib/tmdb";
import type { MediaType } from "@/types";

interface Props {
  id: number; title: string; posterPath: string | null;
  rating?: number; year?: string; mediaType: MediaType;
  rank?: number; isInWatchlist?: boolean; onWatchlistToggle?: () => void;
  size?: "sm"|"md"|"lg";
}

export default function MediaCard({ id, title, posterPath, rating, year, mediaType, rank, isInWatchlist, onWatchlistToggle, size="md" }: Props) {
  const w = size==="sm"?"w-[130px]":size==="lg"?"w-[190px]":"w-[155px]";
  const h = size==="sm"?"h-[195px]":size==="lg"?"h-[285px]":"h-[233px]";
  return (
    <div className={`group relative ${w} flex-shrink-0`}>
      {rank && (
        <div className="absolute -left-4 bottom-12 z-20 text-[72px] leading-none select-none pointer-events-none font-['Bebas_Neue']"
          style={{ color:"transparent", WebkitTextStroke:"2px rgba(255,255,255,0.18)" }}>
          {rank}
        </div>
      )}
      <Link href={`/${mediaType}/${id}`} className="block">
        <div className={`relative ${h} rounded-lg overflow-hidden bg-[#1a1a1a] transition-transform duration-200 group-hover:scale-105 group-hover:-translate-y-1 group-hover:shadow-2xl`}>
          <Image src={posterUrl(posterPath)} alt={title} fill className="object-cover transition-transform duration-300 group-hover:scale-110" sizes="200px" unoptimized />
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <div className="w-11 h-11 rounded-full bg-[#e50914] flex items-center justify-center shadow-lg">
              <Play size={18} fill="white" className="ml-0.5" />
            </div>
          </div>
          {rating && rating > 0 && (
            <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/80 backdrop-blur-sm rounded-full px-2 py-0.5">
              <Star size={9} className="text-yellow-400" fill="currentColor"/>
              <span className="text-xs font-semibold text-white">{rating.toFixed(1)}</span>
            </div>
          )}
          <div className={`absolute top-2 right-2 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-sm ${mediaType==="movie"?"bg-[#e50914]/90":"bg-blue-600/90"} text-white`}>
            {mediaType==="movie"?"Movie":"TV"}
          </div>
        </div>
        <p className="mt-2 text-sm font-medium text-white line-clamp-1 group-hover:text-[#ff6b6b] transition-colors">{title}</p>
        {year && <p className="text-xs text-gray-500 mt-0.5">{year}</p>}
      </Link>
      {onWatchlistToggle && (
        <button onClick={e=>{e.preventDefault();onWatchlistToggle();}}
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10"
          aria-label={isInWatchlist?"Remove":"Add to watchlist"}>
          {isInWatchlist
            ? <BookmarkCheck size={18} className="text-[#e50914]" fill="currentColor"/>
            : <BookmarkPlus size={18} className="text-white drop-shadow-lg"/>}
        </button>
      )}
    </div>
  );
}

export function MediaCardSkeleton({ size="md" }: { size?:"sm"|"md"|"lg" }) {
  const w = size==="sm"?"w-[130px]":size==="lg"?"w-[190px]":"w-[155px]";
  const h = size==="sm"?"h-[195px]":size==="lg"?"h-[285px]":"h-[233px]";
  return (
    <div className={`${w} flex-shrink-0`}>
      <div className={`${h} rounded-lg skeleton`}/>
      <div className="mt-2 h-4 w-4/5 rounded skeleton"/>
      <div className="mt-1 h-3 w-1/3 rounded skeleton"/>
    </div>
  );
}
