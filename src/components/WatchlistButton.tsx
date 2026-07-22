"use client";
import { useRouter } from "next/navigation";
import { BookmarkPlus, BookmarkCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import type { MediaType } from "@/types";

interface Props { id:number;mediaType:MediaType;title:string;posterPath:string|null;variant?:"icon"|"full"; }

export default function WatchlistButton({ id, mediaType, title, posterPath, variant="full" }: Props) {
  const { user, toggleWatchlist, isInWatchlist } = useAuth();
  const router = useRouter();
  const inList = isInWatchlist(id, mediaType);
  const handle = async () => {
    if (!user) { router.push("/login"); return; }
    await toggleWatchlist({ id, mediaType, title, posterPath });
  };
  if (variant==="icon") return (
    <button onClick={handle} title={inList?"Remove from watchlist":"Add to watchlist"}
      className="p-2.5 rounded-full transition-all"
      style={{
        background: inList ? "rgba(229,9,20,0.2)" : "rgba(255,255,255,0.08)",
        border: inList ? "1px solid rgba(229,9,20,0.45)" : "1px solid rgba(255,255,255,0.12)",
        backdropFilter: "blur(8px)",
      }}>
      {inList
        ? <BookmarkCheck size={17} style={{ color: "#ff4444" }} fill="currentColor" />
        : <BookmarkPlus size={17} className="text-white" />}
    </button>
  );
  return (
    <button onClick={handle}
      className="flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-all"
      style={{
        background: inList ? "rgba(229,9,20,0.12)" : "rgba(255,255,255,0.07)",
        border: inList ? "1px solid rgba(229,9,20,0.4)" : "1px solid rgba(255,255,255,0.1)",
        color: inList ? "#ff6b6b" : "#fff",
      }}>
      {inList
        ? <><BookmarkCheck size={16} fill="currentColor" />In Watchlist</>
        : <><BookmarkPlus size={16} />Add to Watchlist</>}
    </button>
  );
}
