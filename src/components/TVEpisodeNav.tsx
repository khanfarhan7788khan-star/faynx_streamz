"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Play, List } from "lucide-react";
import type { TMDBSeason, TMDBEpisode } from "@/types";

interface Props {
  showId:number; showName:string; seasons:TMDBSeason[];
  currentSeason:number; currentEpisode:number; currentSeasonEpisodes:TMDBEpisode[];
}

export default function TVEpisodeNav({ showId, showName, seasons, currentSeason, currentEpisode, currentSeasonEpisodes }: Props) {
  const [showList, setShowList] = useState(false);
  const router = useRouter();
  const mainSeasons = seasons.filter(s=>s.season_number>0);
  const total = currentSeasonEpisodes.length;
  const prevEp = currentEpisode>1 ? currentEpisode-1 : null;
  const nextEp = currentEpisode<total ? currentEpisode+1 : null;
  const prevSeason = mainSeasons.find(s=>s.season_number===currentSeason-1);
  const nextSeason = mainSeasons.find(s=>s.season_number===currentSeason+1);

  return (
    <div className="mt-5 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <select value={currentSeason} onChange={e=>router.push(`/watch/tv/${showId}/${e.target.value}/1`)}
          className="bg-white/10 border border-white/20 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-[#e50914] cursor-pointer">
          {mainSeasons.map(s=><option key={s.id} value={s.season_number} className="bg-[#141414]">{s.name}</option>)}
        </select>
        <div className="flex items-center gap-2">
          {prevEp ? (
            <Link href={`/watch/tv/${showId}/${currentSeason}/${prevEp}`}
              className="flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-lg transition-colors">
              <ChevronLeft size={15}/>Prev
            </Link>
          ) : prevSeason ? (
            <Link href={`/watch/tv/${showId}/${prevSeason.season_number}/1`}
              className="flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-lg transition-colors">
              <ChevronLeft size={15}/>S{prevSeason.season_number}
            </Link>
          ) : null}
          <span className="text-gray-500 text-sm px-1">E{currentEpisode}/{total}</span>
          {nextEp ? (
            <Link href={`/watch/tv/${showId}/${currentSeason}/${nextEp}`}
              className="flex items-center gap-1.5 px-3 py-2 bg-[#e50914] hover:bg-[#c81505] text-white text-sm rounded-lg transition-colors font-medium">
              Next<ChevronRight size={15}/>
            </Link>
          ) : nextSeason ? (
            <Link href={`/watch/tv/${showId}/${nextSeason.season_number}/1`}
              className="flex items-center gap-1.5 px-3 py-2 bg-[#e50914] hover:bg-[#c81505] text-white text-sm rounded-lg transition-colors font-medium">
              S{nextSeason.season_number}<ChevronRight size={15}/>
            </Link>
          ) : null}
        </div>
        <button onClick={()=>setShowList(v=>!v)}
          className="flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-lg transition-colors">
          <List size={15}/>Episodes
        </button>
      </div>
      {showList && (
        <div className="bg-[#141414] rounded-xl border border-white/10 overflow-hidden">
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Season {currentSeason} Episodes</h3>
            <span className="text-xs text-gray-500">{total} episodes</span>
          </div>
          <div className="max-h-64 overflow-y-auto scrollbar-hide divide-y divide-white/5">
            {currentSeasonEpisodes.map(ep=>(
              <Link key={ep.id} href={`/watch/tv/${showId}/${currentSeason}/${ep.episode_number}`}
                className={`flex items-center gap-3 px-4 py-3 hover:bg-white/10 transition-colors ${ep.episode_number===currentEpisode?"bg-[#e50914]/15 border-l-2 border-[#e50914]":""}`}>
                <span className="text-xs text-gray-500 w-5 font-mono">{ep.episode_number}</span>
                <p className={`flex-1 text-sm line-clamp-1 ${ep.episode_number===currentEpisode?"text-[#e50914] font-medium":"text-gray-300"}`}>{ep.name}</p>
                {ep.episode_number===currentEpisode&&<Play size={11} className="text-[#e50914]" fill="currentColor"/>}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
