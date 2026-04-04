"use client";
import { useWatchlist } from "@/hooks/useLocalStorage";
import Link from "next/link";
import Image from "next/image";
import { BookmarkX, Play, BookmarkPlus } from "lucide-react";
import { posterUrl } from "@/lib/tmdb";

export default function WatchlistPage() {
  const { watchlist, remove } = useWatchlist();
  return (
    <div className="min-h-screen pt-20 pb-16 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-['Bebas_Neue'] tracking-wider text-white">My Watchlist</h1>
        <p className="text-gray-500 mt-1 text-sm">{watchlist.length} title{watchlist.length!==1?"s":""} saved</p>
      </div>

      {watchlist.length === 0 ? (
        <div className="text-center py-24">
          <BookmarkPlus size={56} className="text-gray-700 mx-auto mb-5"/>
          <h2 className="text-xl font-bold text-gray-400 mb-2">Your watchlist is empty</h2>
          <p className="text-gray-600 text-sm mb-8">Browse movies and TV shows and click the bookmark icon to save them here.</p>
          <div className="flex gap-3 justify-center">
            <Link href="/movies" className="px-5 py-2.5 bg-[#e50914] hover:bg-[#c81505] text-white rounded-lg text-sm font-medium transition-colors">Browse Movies</Link>
            <Link href="/tv" className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-medium transition-colors">Browse TV</Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3">
          {[...watchlist].sort((a,b)=>b.addedAt-a.addedAt).map(item=>(
            <div key={`${item.id}-${item.mediaType}`} className="group relative">
              <Link href={`/${item.mediaType}/${item.id}`}>
                <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-[#1a1a1a] mb-2 shadow-lg">
                  <Image src={posterUrl(item.posterPath)} alt={item.title} fill className="object-cover transition-transform duration-300 group-hover:scale-105" unoptimized/>
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-[#e50914] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play size={16} fill="white" className="ml-0.5"/>
                    </div>
                  </div>
                  <div className={`absolute top-2 right-2 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-sm ${item.mediaType==="movie"?"bg-[#e50914]/90":"bg-blue-600/90"} text-white`}>
                    {item.mediaType==="movie"?"Film":"TV"}
                  </div>
                </div>
                <p className="text-xs sm:text-sm font-medium text-gray-300 group-hover:text-white transition-colors line-clamp-2 leading-tight">{item.title}</p>
              </Link>
              <button onClick={()=>remove(item.id, item.mediaType)}
                className="absolute top-2 left-2 p-1.5 bg-black/80 rounded-full text-gray-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                aria-label="Remove from watchlist">
                <BookmarkX size={14}/>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
