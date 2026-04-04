"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, ChevronUp, Play, Star, Clock } from "lucide-react";
import { posterUrl } from "@/lib/tmdb";
import type { TMDBSeason, TMDBEpisode } from "@/types";

export default function SeasonAccordion({ showId, season }: { showId:number; season:TMDBSeason }) {
  const [open, setOpen] = useState(season.season_number === 1);
  const [episodes, setEpisodes] = useState<TMDBEpisode[]|null>(season.episodes||null);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    if (!open && !episodes) {
      setLoading(true);
      try {
        const res = await fetch(`/api/tv/${showId}/season/${season.season_number}`);
        const data = await res.json();
        setEpisodes(data.episodes||[]);
      } catch { setEpisodes([]); }
      finally { setLoading(false); }
    }
    setOpen(v=>!v);
  };

  return (
    <div className="border border-white/10 rounded-xl overflow-hidden bg-[#141414]">
      <button onClick={toggle} className="w-full flex items-center gap-4 p-4 hover:bg-white/5 transition-colors text-left">
        <div className="w-12 h-16 rounded overflow-hidden flex-shrink-0 bg-[#1a1a1a]">
          <Image src={posterUrl(season.poster_path,"w185")} alt={season.name} width={48} height={64} className="object-cover w-full h-full" unoptimized/>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-white font-semibold">{season.name}</h3>
          <p className="text-gray-400 text-sm">{season.episode_count} Episodes{season.air_date?` · ${season.air_date.split("-")[0]}`:""}</p>
        </div>
        <div className="text-gray-400">{open?<ChevronUp size={18}/>:<ChevronDown size={18}/>}</div>
      </button>

      {open && (
        <div className="border-t border-white/10">
          {loading ? (
            <div className="p-4 space-y-3">
              {Array.from({length:4}).map((_,i)=>(
                <div key={i} className="flex gap-3">
                  <div className="w-32 h-20 skeleton rounded flex-shrink-0"/>
                  <div className="flex-1"><div className="h-4 skeleton rounded w-3/4 mb-2"/><div className="h-3 skeleton rounded w-full"/></div>
                </div>
              ))}
            </div>
          ) : episodes && episodes.length > 0 ? (
            <div className="divide-y divide-white/5">
              {episodes.map(ep => (
                <div key={ep.id} className="flex gap-3 p-3 hover:bg-white/5 transition-colors group">
                  <Link href={`/watch/tv/${showId}/${ep.season_number}/${ep.episode_number}`}
                    className="relative w-32 sm:w-40 flex-shrink-0 rounded overflow-hidden bg-[#1a1a1a]" style={{aspectRatio:"16/9"}}>
                    <Image src={ep.still_path?`https://image.tmdb.org/t/p/w300${ep.still_path}`:"/placeholder.png"}
                      alt={ep.name} fill className="object-cover" unoptimized/>
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="w-9 h-9 rounded-full bg-[#e50914] flex items-center justify-center">
                        <Play size={14} fill="white" className="ml-0.5"/>
                      </div>
                    </div>
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <Link href={`/watch/tv/${showId}/${ep.season_number}/${ep.episode_number}`}
                        className="text-sm font-medium text-white hover:text-[#e50914] transition-colors line-clamp-1">
                        <span className="text-gray-500 mr-1.5">{ep.episode_number}.</span>{ep.name}
                      </Link>
                      <div className="flex items-center gap-2 flex-shrink-0 text-xs text-gray-500">
                        {ep.vote_average>0&&<span className="flex items-center gap-1 text-yellow-500"><Star size={10} fill="currentColor"/>{ep.vote_average.toFixed(1)}</span>}
                        {ep.runtime&&<span className="flex items-center gap-1"><Clock size={10}/>{ep.runtime}m</span>}
                      </div>
                    </div>
                    {ep.air_date&&<p className="text-xs text-gray-600 mb-1">{ep.air_date}</p>}
                    <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">{ep.overview||"No description available."}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center text-gray-600 text-sm">No episodes found</div>
          )}
        </div>
      )}
    </div>
  );
}
