"use client";
import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play, Info, Star, Calendar, ChevronLeft, ChevronRight, Film, Tv2, Zap } from "lucide-react";
import { backdropUrl } from "@/lib/tmdb";

type Item = any;
const isMovie = (item: Item) => "title" in item;

export default function HeroBanner({ items }: { items: Item[] }) {
  const [cur, setCur] = useState(0);
  const [fading, setFading] = useState(false);

  const go = useCallback((dir: number) => {
    setFading(true);
    setTimeout(() => { setCur(c => (c + dir + items.length) % items.length); setFading(false); }, 350);
  }, [items.length]);

  useEffect(() => {
    if (items.length <= 1) return;
    const t = setInterval(() => go(1), 9000);
    return () => clearInterval(t);
  }, [items.length, go]);

  if (!items.length) return (
    <div className="h-[68vh] min-h-[600px] max-h-[760px] max-[640px]:min-h-[540px] skeleton flex items-end pb-20">
      <div className="max-w-7xl mx-auto px-6 w-full space-y-4">
        <div className="w-24 h-5 skeleton rounded-full" />
        <div className="w-80 h-16 skeleton rounded-2xl" />
        <div className="w-96 h-4 skeleton rounded-full" />
        <div className="flex gap-3 mt-6">
          <div className="w-36 h-12 skeleton rounded-xl" />
          <div className="w-32 h-12 skeleton rounded-xl" />
        </div>
      </div>
    </div>
  );

  const item = items[cur];
  const title = isMovie(item) ? item.title : item.name;
  const date = isMovie(item) ? item.release_date : item.first_air_date;
  const year = date?.split("-")[0];
  const type = isMovie(item) ? "movie" : "tv";

  return (
    <div className="relative h-[68vh] min-h-[600px] max-h-[760px] max-[640px]:h-[72svh] max-[640px]:min-h-[540px] max-[640px]:max-h-[720px] overflow-hidden">
      {/* Backdrop */}
      <div className={`absolute inset-0 transition-opacity duration-500 ${fading ? "opacity-0" : "opacity-100"}`}>
        <Image src={backdropUrl(item.backdrop_path, "original")} alt={title} fill className="object-cover" priority unoptimized />
      </div>

      {/* Gradients */}
      <div className="hero-grad absolute inset-0" />
      <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom,rgba(8,8,8,0.4) 0%,transparent 30%,transparent 50%,rgba(8,8,8,1) 100%)" }} />

      {/* Subtle scanlines */}
      <div className="absolute inset-0 pointer-events-none opacity-30"
        style={{ backgroundImage: "repeating-linear-gradient(0deg,rgba(0,0,0,0.15) 0px,rgba(0,0,0,0.15) 1px,transparent 1px,transparent 4px)" }} />

      {/* Content */}
      <div className={`absolute inset-x-0 top-16 sm:top-[72px] bottom-0 flex items-end pb-20 sm:pb-28 transition-all duration-500 ${fading ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"}`}
        style={{ zIndex: 2 }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full">
          <div className="max-w-[620px]">
            {/* Badges */}
            <div className="flex items-center gap-2.5 mb-5 flex-wrap">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                style={{ background: "rgba(229,9,20,0.15)", border: "1px solid rgba(229,9,20,0.4)" }}>
                {type === "movie" ? <Film size={10} style={{ color: "#ff4444" }} /> : <Tv2 size={10} style={{ color: "#ff4444" }} />}
                <span className="text-[10px] font-bold tracking-widest uppercase" style={{ color: "#ff6b6b" }}>
                  {type === "movie" ? "Movie" : "Series"}
                </span>
              </div>
              {item.vote_average > 0 && (
                <div className="star-rating">
                  <Star size={10} className="text-yellow-400" fill="currentColor" />
                  <span className="text-xs font-bold">{item.vote_average.toFixed(1)}</span>
                  <span className="text-[10px] text-gray-400">/10</span>
                </div>
              )}
              {year && (
                <div className="px-2.5 py-1 rounded-full text-xs text-gray-300"
                  style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)" }}>
                  {year}
                </div>
              )}
            </div>

            {/* Title */}
            <h1 className="text-white leading-[1.05] mb-4 sm:mb-5 font-['Orbitron'] font-bold break-words"
              style={{ fontSize: "clamp(2rem,5.5vw,4.5rem)", textShadow: "0 0 60px rgba(229,9,20,0.2)", letterSpacing: "0.02em" }}>
              {title}
            </h1>

            {/* Overview */}
            <p className="text-gray-300 text-sm sm:text-[15px] lc3 mb-6 sm:mb-8 leading-relaxed" style={{ maxWidth: 480 }}>
              {item.overview}
            </p>

            {/* Buttons */}
            <div className="flex items-center gap-3 flex-wrap">
              <Link href={`/watch/${type}/${item.id}${type === "tv" ? "/1/1" : ""}`} className="btn-white">
                <Play size={17} fill="#080808" />Watch Now
              </Link>
              <Link href={`/${type}/${item.id}`} className="btn-ghost">
                <Info size={17} />Details
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Nav arrows */}
      {items.length > 1 && (
        <>
          <button onClick={() => go(-1)}
            aria-label="Previous featured title"
            className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full transition-all hidden sm:flex"
            style={{ background: "rgba(8,8,8,0.6)", border: "1px solid rgba(229,9,20,0.2)", zIndex: 3 }}>
            <ChevronLeft size={20} className="text-white" />
          </button>
          <button onClick={() => go(1)}
            aria-label="Next featured title"
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full transition-all hidden sm:flex"
            style={{ background: "rgba(8,8,8,0.6)", border: "1px solid rgba(229,9,20,0.2)", zIndex: 3 }}>
            <ChevronRight size={20} className="text-white" />
          </button>
          {/* Dots */}
          <div className="absolute bottom-8 right-8 flex gap-2" style={{ zIndex: 3 }}>
            {items.map((_, i) => (
              <button key={i}
                aria-label={`Show featured title ${i + 1}`}
                aria-current={i === cur ? "true" : undefined}
                onClick={() => { setFading(true); setTimeout(() => { setCur(i); setFading(false); }, 300); }}
                className="rounded-full transition-all duration-300"
                style={{
                  width: i === cur ? 24 : 6, height: 6,
                  background: i === cur ? "linear-gradient(90deg,#e50914,#ff6b35)" : "rgba(255,255,255,0.2)",
                  boxShadow: i === cur ? "0 0 12px rgba(229,9,20,0.6)" : "none",
                }} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
