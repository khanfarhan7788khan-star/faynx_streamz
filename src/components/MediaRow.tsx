"use client";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import MediaCard, { MediaCardSkeleton } from "./MediaCard";
import type { MediaType } from "@/types";

interface Item { id:number;title:string;posterPath:string|null;rating?:number;year?:string;mediaType:MediaType; }
interface Props { title:string;items?:Item[];loading?:boolean;viewAllHref?:string;showRank?:boolean;cardSize?:"sm"|"md"|"lg"; }

export default function MediaRow({ title, items, loading, viewAllHref, showRank, cardSize="md" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: "left"|"right") => {
    if (!ref.current) return;
    ref.current.scrollBy({ left: dir==="left" ? -ref.current.clientWidth*0.75 : ref.current.clientWidth*0.75, behavior: "smooth" });
  };

  return (
    <section className="py-5">
      <div className="flex items-center justify-between mb-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="w-1 h-5 rounded-full flex-shrink-0"
            style={{ background: "linear-gradient(to bottom,#e50914,#ff6b35)" }} />
          <h2 className="text-[14px] sm:text-[15px] font-bold text-white tracking-wide">{title}</h2>
        </div>
        <div className="flex items-center gap-2">
          {viewAllHref && (
            <Link href={viewAllHref}
              className="text-[11px] font-bold transition-colors px-3 py-1 rounded-full"
              style={{ color: "#ff4444", border: "1px solid rgba(229,9,20,0.2)", background: "rgba(229,9,20,0.06)" }}>
              View All →
            </Link>
          )}
          <button onClick={() => scroll("left")}
            className="hidden sm:flex p-1.5 rounded-full transition-all text-gray-500 hover:text-white"
            style={{ background: "rgba(229,9,20,0.08)", border: "1px solid rgba(229,9,20,0.15)" }}>
            <ChevronLeft size={14} />
          </button>
          <button onClick={() => scroll("right")}
            className="hidden sm:flex p-1.5 rounded-full transition-all text-gray-500 hover:text-white"
            style={{ background: "rgba(229,9,20,0.08)", border: "1px solid rgba(229,9,20,0.15)" }}>
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
      <div ref={ref} className="row-scroll no-scroll px-4 sm:px-6">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => <MediaCardSkeleton key={i} size={cardSize} />)
          : items?.map((item, i) => (
            <div key={`${item.id}-${item.mediaType}`} style={{ scrollSnapAlign: "start" }}>
              <MediaCard {...item} rank={showRank ? i+1 : undefined} size={cardSize} />
            </div>
          ))}
      </div>
    </section>
  );
}
