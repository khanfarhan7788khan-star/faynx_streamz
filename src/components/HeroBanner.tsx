"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play, Info, Star, Calendar, ChevronLeft, ChevronRight, Tv2, Film } from "lucide-react";
import { backdropUrl } from "@/lib/tmdb";

type Item = any;
function isMovie(item: Item) { return "title" in item; }

export default function HeroBanner({ items }: { items: Item[] }) {
  const [cur, setCur] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (items.length <= 1) return;
    const t = setInterval(() => {
      setFading(true);
      setTimeout(() => { setCur(c => (c+1)%items.length); setFading(false); }, 400);
    }, 7000);
    return () => clearInterval(t);
  }, [items.length]);

  const go = (dir: number) => {
    setFading(true);
    setTimeout(() => { setCur(c => (c+dir+items.length)%items.length); setFading(false); }, 300);
  };

  if (!items.length) return (
    <div className="h-[70vh] min-h-[500px] skeleton flex items-end pb-20">
      <div className="max-w-7xl mx-auto px-6 w-full">
        <div className="w-24 h-4 skeleton rounded mb-3"/>
        <div className="w-72 h-14 skeleton rounded mb-4"/>
        <div className="w-80 h-4 skeleton rounded mb-6"/>
        <div className="flex gap-3"><div className="w-32 h-12 skeleton rounded-lg"/><div className="w-32 h-12 skeleton rounded-lg"/></div>
      </div>
    </div>
  );

  const item = items[cur];
  const title = isMovie(item) ? item.title : item.name;
  const date = isMovie(item) ? item.release_date : item.first_air_date;
  const year = date?.split("-")[0];
  const type = isMovie(item) ? "movie" : "tv";

  return (
    <div className="relative h-[72vh] min-h-[520px] max-h-[820px] overflow-hidden">
      <div className={`absolute inset-0 transition-opacity duration-500 ${fading?"opacity-0":"opacity-100"}`}>
        <Image src={backdropUrl(item.backdrop_path,"original")} alt={title} fill className="object-cover" priority unoptimized/>
      </div>
      <div className="hero-gradient absolute inset-0"/>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#070707]"/>

      <div className={`absolute inset-0 flex items-end pb-16 sm:pb-20 transition-all duration-500 ${fading?"opacity-0 translate-y-3":"opacity-100 translate-y-0"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full">
          <div className="max-w-xl">
            <div className="flex items-center gap-3 mb-3">
              <span className={`text-xs font-bold uppercase px-2.5 py-1 rounded flex items-center gap-1.5 ${type==="movie"?"bg-[#e50914]":"bg-blue-600"} text-white`}>
                {type==="movie"?<Film size={11}/>:<Tv2 size={11}/>}{type==="movie"?"Movie":"TV Series"}
              </span>
              {item.vote_average > 0 && (
                <div className="flex items-center gap-1">
                  <Star size={13} className="text-yellow-400" fill="currentColor"/>
                  <span className="text-sm font-semibold text-white">{item.vote_average.toFixed(1)}</span>
                </div>
              )}
              {year && <span className="text-sm text-gray-400">{year}</span>}
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-['Bebas_Neue'] tracking-wider text-white mb-3 leading-tight">{title}</h1>
            <p className="text-gray-300 text-sm sm:text-base line-clamp-3 mb-6 leading-relaxed">{item.overview}</p>
            <div className="flex items-center gap-3 flex-wrap">
              <Link href={`/watch/${type}/${item.id}${type==="tv"?"/1/1":""}`}
                className="flex items-center gap-2 bg-white text-black px-7 py-3 rounded-lg font-bold text-sm hover:bg-gray-100 transition-colors shadow-lg">
                <Play size={17} fill="black"/>Play Now
              </Link>
              <Link href={`/${type}/${item.id}`}
                className="flex items-center gap-2 bg-white/15 backdrop-blur-sm text-white px-6 py-3 rounded-lg font-bold text-sm hover:bg-white/25 transition-colors border border-white/20">
                <Info size={17}/>More Info
              </Link>
            </div>
          </div>
        </div>
      </div>

      {items.length > 1 && (
        <>
          <button onClick={()=>go(-1)} className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 hover:bg-black/80 text-white transition-colors hidden sm:flex"><ChevronLeft size={20}/></button>
          <button onClick={()=>go(1)} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 hover:bg-black/80 text-white transition-colors hidden sm:flex"><ChevronRight size={20}/></button>
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-1.5">
            {items.map((_,i) => (
              <button key={i} onClick={()=>setCur(i)}
                className={`rounded-full transition-all duration-300 ${i===cur?"w-6 h-1.5 bg-[#e50914]":"w-1.5 h-1.5 bg-white/30 hover:bg-white/60"}`}/>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
