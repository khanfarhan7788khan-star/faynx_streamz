import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import { posterUrl } from "@/lib/tmdb";
import type { MediaType } from "@/types";

interface Item { id:number; title:string; posterPath:string|null; rating?:number; year?:string; mediaType:MediaType; }
interface FilterOption { label:string; href:string; }

interface Props {
  title:string; items:Item[]; currentPage:number; totalPages:number;
  baseHref:string; filterOptions:FilterOption[]; activeFilter:string;
}

export default function BrowsePage({ title, items, currentPage, totalPages, baseHref, filterOptions, activeFilter }: Props) {
  return (
    <div className="min-h-screen pt-20 pb-16 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="mb-6">
        <h1 className="text-3xl font-['Bebas_Neue'] tracking-wider text-white mb-4">{title}</h1>
        <div className="flex flex-wrap gap-2">
          {filterOptions.map(opt=>{
            const isActive = baseHref.includes(activeFilter) && opt.href.includes(activeFilter);
            return (
              <Link key={opt.href} href={opt.href}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${isActive?"bg-[#e50914] text-white":"bg-white/10 text-gray-300 hover:bg-white/20 hover:text-white"}`}>
                {opt.label}
              </Link>
            );
          })}
        </div>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3">
        {items.map(item=>(
          <Link key={`${item.id}-${item.mediaType}`} href={`/${item.mediaType}/${item.id}`} className="group">
            <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-[#1a1a1a] mb-2 shadow-lg">
              <Image src={posterUrl(item.posterPath)} alt={item.title} fill className="object-cover transition-transform duration-300 group-hover:scale-105" unoptimized/>
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors"/>
              {item.rating && item.rating>0 && (
                <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/80 rounded-full px-1.5 py-0.5">
                  <Star size={9} className="text-yellow-400" fill="currentColor"/>
                  <span className="text-xs text-white font-semibold">{item.rating.toFixed(1)}</span>
                </div>
              )}
              <div className={`absolute top-2 right-2 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-sm ${item.mediaType==="movie"?"bg-[#e50914]/90":"bg-blue-600/90"} text-white`}>
                {item.mediaType==="movie"?"Film":"TV"}
              </div>
            </div>
            <p className="text-xs sm:text-sm font-medium text-gray-300 group-hover:text-white transition-colors line-clamp-2 leading-tight">{item.title}</p>
            {item.year&&<p className="text-xs text-gray-600 mt-0.5">{item.year}</p>}
          </Link>
        ))}
      </div>
      {totalPages>1&&(
        <div className="flex items-center justify-center gap-2 mt-10 flex-wrap">
          {currentPage>1&&<Link href={`${baseHref}&page=${currentPage-1}`} className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-lg transition-colors">← Prev</Link>}
          {Array.from({length:Math.min(totalPages,7)},(_,i)=>{
            const p = Math.max(1,Math.min(currentPage-3,totalPages-6))+i;
            if(p<1||p>totalPages) return null;
            return (
              <Link key={p} href={`${baseHref}&page=${p}`}
                className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm transition-colors ${p===currentPage?"bg-[#e50914] text-white font-bold":"bg-white/10 text-gray-300 hover:bg-white/20"}`}>
                {p}
              </Link>
            );
          })}
          {currentPage<totalPages&&<Link href={`${baseHref}&page=${currentPage+1}`} className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-lg transition-colors">Next →</Link>}
        </div>
      )}
    </div>
  );
}
