"use client";
import { useRouter } from "next/navigation";
import { BookmarkPlus, BookmarkCheck } from "lucide-react";
import { useAuthContext } from "@/context/AuthContext";

interface Props {
  id: number; mediaType: "movie"|"tv"; title: string; posterPath: string|null;
  variant?: "icon"|"full";
}

export default function WatchlistButton({ id, mediaType, title, posterPath, variant="full" }: Props) {
  const { user, toggleWatchlist, isInWatchlist } = useAuthContext();
  const router = useRouter();
  const inList = isInWatchlist(id, mediaType);

  const handleClick = async () => {
    if (!user) { router.push("/login"); return; }
    await toggleWatchlist({ id, mediaType, title, posterPath });
  };

  if (variant==="icon") return (
    <button onClick={handleClick} title={inList?"Remove from watchlist":"Add to watchlist"}
      className={`p-2 rounded-full transition-all ${inList?"bg-[#e50914]/20 text-[#e50914]":"bg-white/10 text-white hover:bg-white/20"}`}>
      {inList?<BookmarkCheck size={18} fill="currentColor"/>:<BookmarkPlus size={18}/>}
    </button>
  );

  return (
    <button onClick={handleClick}
      className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all text-sm border ${inList?"bg-[#e50914]/15 text-[#ff6b6b] border-[#e50914]/40 hover:bg-[#e50914]/25":"bg-white/8 text-white border-white/15 hover:bg-white/15"}`}>
      {inList?<><BookmarkCheck size={17} fill="currentColor"/>In Watchlist</>:<><BookmarkPlus size={17}/>Add to Watchlist</>}
    </button>
  );
}
