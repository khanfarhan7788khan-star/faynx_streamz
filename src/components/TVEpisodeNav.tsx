"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Play, List } from "lucide-react";
import type { TMDBSeason, TMDBEpisode } from "@/types";

interface Props { showId:number;showName:string;seasons:TMDBSeason[];currentSeason:number;currentEpisode:number;currentSeasonEpisodes:TMDBEpisode[]; }

export default function TVEpisodeNav({ showId, showName, seasons, currentSeason, currentEpisode, currentSeasonEpisodes }: Props) {
  const [showList, setShowList] = useState(false);
  const router = useRouter();
  const main = seasons.filter(s => s.season_number > 0);
  const total = currentSeasonEpisodes.length;
  const prev = currentEpisode > 1 ? currentEpisode-1 : null;
  const next = currentEpisode < total ? currentEpisode+1 : null;
  const prevS = main.find(s => s.season_number === currentSeason-1);
  const nextS = main.find(s => s.season_number === currentSeason+1);

  const navBtn = (href: string, label: string, isPrimary=false) => (
    <Link href={href}
      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-white transition-all"
      style={{
        background: isPrimary ? "linear-gradient(135deg,#e50914,#c50812)" : "rgba(229,9,20,0.08)",
        border: `1px solid rgba(229,9,20,${isPrimary?"0.5":"0.15"})`,
        boxShadow: isPrimary ? "0 0 16px rgba(229,9,20,0.3)" : "none",
      }}>
      {label}
    </Link>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <select value={currentSeason}
          onChange={e => router.push(`/watch/tv/${showId}/${e.target.value}/1`)}
          className="text-sm rounded-xl px-3 py-2 text-white outline-none cursor-pointer font-medium"
          style={{ background:"rgba(229,9,20,0.08)", border:"1px solid rgba(229,9,20,0.2)", color:"#fff" }}>
          {main.map(s => <option key={s.id} value={s.season_number} style={{ background:"#161616" }}>{s.name}</option>)}
        </select>

        <div className="flex items-center gap-2">
          {prev ? navBtn(`/watch/tv/${showId}/${currentSeason}/${prev}`, "← Prev")
            : prevS ? navBtn(`/watch/tv/${showId}/${prevS.season_number}/1`, `← S${prevS.season_number}`)
            : null}
          <span className="text-gray-500 text-sm px-1">E{currentEpisode}/{total}</span>
          {next ? navBtn(`/watch/tv/${showId}/${currentSeason}/${next}`, "Next →", true)
            : nextS ? navBtn(`/watch/tv/${showId}/${nextS.season_number}/1`, `S${nextS.season_number} →`, true)
            : null}
        </div>

        <button onClick={() => setShowList(v => !v)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-white text-sm font-semibold transition-all"
          style={{ background:"rgba(229,9,20,0.08)", border:"1px solid rgba(229,9,20,0.15)" }}>
          <List size={14} />Episodes
        </button>
      </div>

      {showList && (
        <div className="rounded-2xl overflow-hidden" style={{ background:"rgba(14,14,14,0.95)", border:"1px solid rgba(229,9,20,0.15)" }}>
          <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom:"1px solid rgba(229,9,20,0.1)" }}>
            <h3 className="text-sm font-bold text-white">Season {currentSeason} Episodes</h3>
            <span className="text-xs text-gray-500">{total} eps</span>
          </div>
          <div className="max-h-60 overflow-y-auto no-scroll divide-y" style={{ borderColor:"rgba(229,9,20,0.06)" }}>
            {currentSeasonEpisodes.map(ep => (
              <Link key={ep.id} href={`/watch/tv/${showId}/${currentSeason}/${ep.episode_number}`}
                className="flex items-center gap-3 px-4 py-3 transition-colors"
                style={{
                  background: ep.episode_number===currentEpisode ? "rgba(229,9,20,0.1)" : "transparent",
                  borderLeft: ep.episode_number===currentEpisode ? "2px solid #e50914" : "2px solid transparent",
                }}>
                <span className="text-xs text-gray-600 w-5 font-mono">{ep.episode_number}</span>
                <p className={`flex-1 text-sm lc1 ${ep.episode_number===currentEpisode ? "font-semibold" : "text-gray-400"}`}
                  style={{ color: ep.episode_number===currentEpisode ? "#ff6b6b" : undefined }}>
                  {ep.name}
                </p>
                {ep.episode_number===currentEpisode && <Play size={10} fill="currentColor" style={{ color:"#e50914" }} />}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
