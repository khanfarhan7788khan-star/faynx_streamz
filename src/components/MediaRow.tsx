"use client";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import MediaCard, { MediaCardSkeleton } from "./MediaCard";
import type { MediaType } from "@/types";

interface Item { id:number; title:string; posterPath:string|null; rating?:number; year?:string; mediaType:MediaType; }
interface Props { title:string; items?:Item[]; loading?:boolean; viewAllHref?:string; showRank?:boolean; cardSize?:"sm"|"md"|"lg"; }

export default function MediaRow({ title, items, loading, viewAllHref, showRank, cardSize="md" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir:"left"|"right") => {
    if (!ref.current) return;
    ref.current.scrollBy({ left: dir==="left" ? -ref.current.clientWidth*0.7 : ref.current.clientWidth*0.7, behavior:"smooth" });
  };
  return (
    <section className="py-5">
      <div className="flex items-center justify-between mb-4 px-4 sm:px-6">
        <h2 className="text-base sm:text-lg font-bold text-white font-['Bebas_Neue'] tracking-widest uppercase">{title}</h2>
        <div className="flex items-center gap-2">
          {viewAllHref && <Link href={viewAllHref} className="text-xs text-[#e50914] hover:text-[#ff6b6b] font-medium transition-colors">View All →</Link>}
          <button onClick={()=>scroll("left")} className="hidden sm:flex p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"><ChevronLeft size={15}/></button>
          <button onClick={()=>scroll("right")} className="hidden sm:flex p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"><ChevronRight size={15}/></button>
        </div>
      </div>
      <div ref={ref} className="flex gap-3 overflow-x-auto scrollbar-hide px-4 sm:px-6 pb-2" style={{scrollSnapType:"x mandatory"}}>
        {loading
          ? Array.from({length:8}).map((_,i)=><MediaCardSkeleton key={i} size={cardSize}/>)
          : items?.map((item,i)=>(
            <div key={`${item.id}-${item.mediaType}`} style={{scrollSnapAlign:"start"}}>
              <MediaCard {...item} rank={showRank?i+1:undefined} size={cardSize}/>
            </div>
          ))}
      </div>
    </section>
  );
}
