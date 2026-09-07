"use client";
import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { Play, X, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { useContinueWatching } from "@/hooks/useContinueWatching";
import { posterUrl } from "@/lib/tmdb";

export default function ContinueWatching() {
  const { items, remove, clearAll } = useContinueWatching();
  const ref = useRef<HTMLDivElement>(null);

  if (items.length === 0) return null;

  const scroll = (dir: "left" | "right") => {
    if (!ref.current) return;
    ref.current.scrollBy({ left: dir === "left" ? -400 : 400, behavior: "smooth" });
  };

  const getHref = (item: typeof items[0]) =>
    item.mediaType === "movie"
      ? `/watch/movie/${item.id}`
      : `/watch/tv/${item.id}/${item.season || 1}/${item.episode || 1}`;

  const timeAgo = (ts: number) => {
    const diff = Date.now() - ts;
    const mins = Math.floor(diff / 60000);
    const hrs  = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (days > 0)  return `${days}d ago`;
    if (hrs > 0)   return `${hrs}h ago`;
    if (mins > 0)  return `${mins}m ago`;
    return "Just now";
  };

  return (
    <section className="py-5">
      <div className="flex items-center justify-between mb-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="w-1 h-5 rounded-full flex-shrink-0"
            style={{ background: "linear-gradient(to bottom,#e50914,#ff6b35)" }} />
          <h2 className="text-[14px] sm:text-[15px] font-bold text-white tracking-wide">▶ Continue Watching</h2>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={clearAll}
            aria-label="Clear continue watching"
            className="text-[11px] font-bold transition-colors px-3 py-1 rounded-full text-gray-500 hover:text-red-400"
            style={{ border: "1px solid rgba(229,9,20,0.1)", background: "rgba(229,9,20,0.04)" }}>
            Clear All
          </button>
          <button onClick={() => scroll("left")}
            aria-label="Scroll continue watching left"
            className="hidden sm:flex p-1.5 rounded-full transition-all text-gray-500 hover:text-white"
            style={{ background: "rgba(229,9,20,0.08)", border: "1px solid rgba(229,9,20,0.15)" }}>
            <ChevronLeft size={14} />
          </button>
          <button onClick={() => scroll("right")}
            aria-label="Scroll continue watching right"
            className="hidden sm:flex p-1.5 rounded-full transition-all text-gray-500 hover:text-white"
            style={{ background: "rgba(229,9,20,0.08)", border: "1px solid rgba(229,9,20,0.15)" }}>
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      <div ref={ref} className="row-scroll no-scroll px-4 sm:px-6">
        {items.map(item => (
          <div key={`${item.id}-${item.mediaType}`}
            className="group relative flex-shrink-0 w-[240px] sm:w-[280px]">
            <Link href={getHref(item)} className="block">
              {/* Backdrop card */}
              <div className="relative w-full rounded-xl overflow-hidden media-card"
                style={{ aspectRatio: "16/9", background: "#161616", border: "1px solid rgba(229,9,20,0.12)" }}>
                <Image
                  src={item.backdropPath
                    ? `https://image.tmdb.org/t/p/w500${item.backdropPath}`
                    : posterUrl(item.posterPath)}
                  alt={item.title} fill className="object-cover transition-transform duration-500 group-hover:scale-105"
                  unoptimized />

                {/* Dark overlay */}
                <div className="absolute inset-0"
                  style={{ background: "linear-gradient(to top,rgba(8,8,8,0.85) 0%,rgba(8,8,8,0.2) 50%,transparent 100%)" }} />

                {/* Play button */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center shadow-xl transform scale-75 group-hover:scale-100 transition-transform"
                    style={{ background: "linear-gradient(135deg,#e50914,#c50812)", boxShadow: "0 0 30px rgba(229,9,20,0.7)" }}>
                    <Play size={18} fill="white" className="ml-0.5" />
                  </div>
                </div>

                {/* TV badge */}
                {item.mediaType === "tv" && item.season && item.episode && (
                  <div className="absolute top-2 left-2 badge badge-brand">
                    S{item.season} E{item.episode}
                  </div>
                )}

                {/* Time ago */}
                <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] text-gray-400"
                  style={{ background: "rgba(8,8,8,0.7)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <Clock size={8} />{timeAgo(item.watchedAt)}
                </div>

                {/* Progress bar */}
                {item.progress !== undefined && item.progress > 0 && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: "rgba(255,255,255,0.1)" }}>
                    <div className="h-full" style={{ width: `${item.progress}%`, background: "#e50914" }} />
                  </div>
                )}

                {/* Info at bottom */}
                <div className="absolute bottom-0 left-0 right-0 p-2.5">
                  <p className="text-white font-semibold text-[13px] lc1 leading-tight">{item.title}</p>
                  {item.mediaType === "tv" && item.episodeName && (
                    <p className="text-gray-400 text-[11px] lc1 mt-0.5">{item.episodeName}</p>
                  )}
                </div>
              </div>
            </Link>

            {/* Remove button */}
            <button
              onClick={() => remove(item.id, item.mediaType)}
              aria-label={`Remove ${item.title} from continue watching`}
              className="absolute top-2 right-9 p-1.5 rounded-full opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all z-10"
              style={{ background: "rgba(8,8,8,0.8)", border: "1px solid rgba(229,9,20,0.3)" }}>
              <X size={11} style={{ color: "#ff4444" }} />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
