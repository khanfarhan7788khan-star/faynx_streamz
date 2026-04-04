"use client";
import { BookmarkPlus, BookmarkCheck } from "lucide-react";
import { useWatchlist } from "@/hooks/useLocalStorage";
import type { MediaType } from "@/types";

export default function WatchlistButton({ id, mediaType, title, posterPath, variant="full" }:
  { id:number; mediaType:MediaType; title:string; posterPath:string|null; variant?:"icon"|"full" }) {
  const { toggle, isInWatchlist } = useWatchlist();
  const inList = isInWatchlist(id, mediaType);
  const handleClick = () => toggle({ id, mediaType, title, posterPath });

  if (variant==="icon") return (
    <button onClick={handleClick} className={`p-2 rounded-full transition-colors ${inList?"bg-[#e50914]/20 text-[#e50914]":"bg-white/10 text-white hover:bg-white/20"}`}>
      {inList ? <BookmarkCheck size={18} fill="currentColor"/> : <BookmarkPlus size={18}/>}
    </button>
  );

  return (
    <button onClick={handleClick}
      className={`flex items-center gap-2 px-5 py-3 rounded-lg font-medium transition-all text-sm border ${inList?"bg-[#e50914]/20 text-[#ff6b6b] border-[#e50914]/50 hover:bg-[#e50914]/30":"bg-white/10 text-white border-white/20 hover:bg-white/20"}`}>
      {inList ? <><BookmarkCheck size={18} fill="currentColor"/>In Watchlist</> : <><BookmarkPlus size={18}/>Add to Watchlist</>}
    </button>
  );
}
