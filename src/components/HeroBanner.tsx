"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play, Info, Star, Calendar, ChevronLeft, ChevronRight, Film, Tv2 } from "lucide-react";
import { backdropUrl } from "@/lib/tmdb";
import WatchlistButton from "./WatchlistButton";

type Item = any;
function isMovie(item: Item) { return "title" in item; }

export default function HeroBanner({ items }: { items: Item[] }) {
  const [cur, setCur] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (items.length <= 1) return;
    const t = setInterval(() => {
      setFading(true);
      setTimeout(() => { setCur(c => (c+1)%items.length); setFading(false); }, 450);
    }, 8000);
    return () => clearInterval(t);
  }, [items.length]);

  const go = (dir: number) => {
    setFading(true);
    setTimeout(() => { setCur(c => (c+dir+items.length)%items.length); setFading(false); }, 300);
  };

  if (!items.length) return <div className="h-[75vh] min-h-[540px] skeleton"/>;

  const item = items[cur];
  const title = isMovie(item) ? item.title : item.name;
  const date = isMovie(item) ? item.release_date : item.first_air_date;
  const year = date?.split("-")[0];
  const type = isMovie(item) ? "movie" : "tv";

  return (
    <div className="relative h-[75vh] min-h-[540px] max-h-[860px] overflow-hidden">
      {/* Backdrop */}
      <div className={`absolute inset-0 transition-opacity duration-500 ${fading?"opacity-0":"opacity-100"}`}>
        <Image src={backdropUrl(item.backdrop_path,"original")} alt={title} fill className="object-cover scale-[1.02]" priority unoptimized/>
      </div>

      {/* Gradient overlays */}
      <div className="hero-gradient absolute inset-0"/>
      <div className="absolute inset-0 bg-gradient-to-b from-[#060606]/40 via-transparent to-[#060606]"/>

      {/* Animated scan line */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage:"repeating-linear-gradient(0deg,rgba(0,0,0,0.03) 0px,rgba(0,0,0,0.03) 1px,transparent 1px,transparent 2px)"
      }}/>

      {/* Content */}
      <div className={`absolute inset-0 flex items-end pb-16 sm:pb-20 transition-all duration-500 ${fading?"opacity-0 translate-y-3":"opacity-100 translate-y-0"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full">
          <div className="max-w-[580px]">
            {/* Badges */}
            <div className="flex items-center gap-2.5 mb-4 flex-wrap">
              <span className={`flex items-center gap-1.5 text-xs font-bold uppercase px-3 py-1 rounded-full ${type==="movie"?"bg-[#e50914]/90":"bg-blue-600/90"} text-white`}>
                {type==="movie"?<Film size={10}/>:<Tv2 size={10}/>}
                {type==="movie"?"Movie":"TV Series"}
              </span>
              {item.vote_average>0&&(
                <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-sm border border-white/10 px-2.5 py-1 rounded-full">
                  <Star size={11} className="text-yellow-400" fill="currentColor"/>
                  <span className="text-sm font-bold text-white">{item.vote_average.toFixed(1)}</span>
                </div>
              )}
              {year&&<span className="flex items-center gap-1.5 text-xs text-gray-300 bg-black/40 px-2.5 py-1 rounded-full"><Calendar size={10}/>{year}</span>}
            </div>

            {/* Title */}
            <h1 className="text-[clamp(2rem,6vw,4.5rem)] font-display tracking-wider text-white leading-[0.95] mb-4">{title}</h1>

            {/* Overview */}
            <p className="text-gray-300 text-sm sm:text-[15px] line-clamp-3 mb-7 leading-relaxed max-w-lg">{item.overview}</p>

            {/* Actions */}
            <div className="flex items-center gap-3 flex-wrap">
              <Link href={`/watch/${type}/${item.id}${type==="tv"?"/1/1":""}`}
                className="flex items-center gap-2.5 bg-white text-black px-7 py-3 rounded-xl font-bold text-sm hover:bg-gray-100 transition-all shadow-xl">
                <Play size={17} fill="black"/>Play Now
              </Link>
              <Link href={`/${type}/${item.id}`}
                className="flex items-center gap-2.5 glass text-white px-6 py-3 rounded-xl font-semibold text-sm hover:bg-white/15 transition-all">
                <Info size={17}/>Details
              </Link>
              <WatchlistButton id={item.id} mediaType={type} title={title} posterPath={item.poster_path||item.poster_path} variant="icon"/>
            </div>
          </div>
        </div>
      </div>

      {/* Nav arrows */}
      {items.length>1&&(
        <>
          <button onClick={()=>go(-1)} className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full glass hover:bg-white/15 text-white transition-all hidden sm:flex"><ChevronLeft size={20}/></button>
          <button onClick={()=>go(1)} className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full glass hover:bg-white/15 text-white transition-all hidden sm:flex"><ChevronRight size={20}/></button>
          <div className="absolute bottom-6 right-6 flex gap-1.5">
            {items.map((_,i)=>(
              <button key={i} onClick={()=>setCur(i)}
                className={`rounded-full transition-all duration-300 ${i===cur?"w-6 h-1.5 bg-[#e50914]":"w-1.5 h-1.5 bg-white/25 hover:bg-white/50"}`}/>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
