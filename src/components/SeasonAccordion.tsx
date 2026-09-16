"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, ChevronUp, Play, Star, Clock } from "lucide-react";
import { posterUrl } from "@/lib/tmdb";
import type { TMDBSeason, TMDBEpisode } from "@/types";

export default function SeasonAccordion({ showId, season }: { showId: number; season: TMDBSeason }) {
  const [open, setOpen] = useState(season.season_number === 1);
  const [eps, setEps] = useState<TMDBEpisode[]|null>(season.episodes || null);
  const [loading, setLoading] = useState(false);

  const loadEpisodes = async () => {
    if (eps || loading) return;
    setLoading(true);
    try {
      const r = await fetch(`/api/tv/${showId}/season/${season.season_number}`);
      const d = await r.json();
      setEps(d.episodes || []);
    } catch { setEps([]); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (open) void loadEpisodes();
  }, [open]);

  const toggle = () => {
    setOpen(v => !v);
  };

  return (
    <div className="rounded-2xl overflow-hidden season-card">
      <button onClick={toggle}
        className="w-full flex items-center gap-4 p-4 text-left season-btn transition-colors"
        style={{ borderBottom: open ? "1px solid rgba(229,9,20,0.1)" : "none" }}>
        <div className="w-12 h-16 rounded-xl overflow-hidden flex-shrink-0"
          style={{ background:"#161616", border:"1px solid rgba(229,9,20,0.1)" }}>
          <Image src={posterUrl(season.poster_path,"w185")} alt={season.name} width={48} height={64} className="object-cover w-full h-full" unoptimized />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-white font-semibold text-sm">{season.name}</h3>
          <p className="text-gray-500 text-xs mt-0.5">
            {season.episode_count} Episodes{season.air_date ? ` · ${season.air_date.split("-")[0]}` : ""}
          </p>
        </div>
        <span style={{ color:"rgba(229,9,20,0.6)" }} className="flex-shrink-0">
          {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </span>
      </button>

      {open && (
        <div>
          {loading ? (
            <div className="p-4 space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex gap-3">
                  <div className="w-32 skeleton rounded-xl flex-shrink-0" style={{ height:72 }} />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 skeleton rounded-lg w-3/4" />
                    <div className="h-3 skeleton rounded-lg" />
                  </div>
                </div>
              ))}
            </div>
          ) : eps && eps.length > 0 ? (
            <div className="divide-y" style={{ borderColor:"rgba(229,9,20,0.06)" }}>
              {eps.map(ep => (
                <div key={ep.id} className="ep-row flex gap-3 p-3.5 group transition-colors">
                  <Link href={`/watch/tv/${showId}/${ep.season_number}/${ep.episode_number}`}
                    className="relative w-32 sm:w-40 flex-shrink-0 rounded-xl overflow-hidden"
                    style={{ aspectRatio:"16/9", background:"#161616" }}>
                    <Image
                      src={ep.still_path ? `https://image.tmdb.org/t/p/w300${ep.still_path}` : "/ph.png"}
                      alt={ep.name} fill className="object-cover" unoptimized />
                    <div className="ep-overlay absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ background:"rgba(0,0,0,0.6)" }}>
                      <div className="w-9 h-9 rounded-full flex items-center justify-center"
                        style={{ background:"linear-gradient(135deg,#e50914,#c50812)" }}>
                        <Play size={14} fill="white" className="ml-0.5" />
                      </div>
                    </div>
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <Link href={`/watch/tv/${showId}/${ep.season_number}/${ep.episode_number}`}
                        className="text-sm font-semibold text-white hover:text-red-400 transition-colors lc1">
                        <span className="text-gray-600 mr-1.5">{ep.episode_number}.</span>{ep.name}
                      </Link>
                      <div className="flex items-center gap-2 flex-shrink-0 text-xs text-gray-500">
                        {ep.vote_average > 0 && (
                          <span className="star-rating py-0.5 px-1.5">
                            <Star size={9} fill="currentColor" className="text-yellow-400" />{ep.vote_average.toFixed(1)}
                          </span>
                        )}
                        {ep.runtime && <span className="flex items-center gap-1"><Clock size={9} />{ep.runtime}m</span>}
                      </div>
                    </div>
                    {ep.air_date && <p className="text-[11px] text-gray-600 mb-1">{ep.air_date}</p>}
                    <p className="text-xs text-gray-500 lc2 leading-relaxed">{ep.overview || "No description available."}</p>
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
