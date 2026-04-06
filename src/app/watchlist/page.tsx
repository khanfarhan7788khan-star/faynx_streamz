"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { BookmarkX, Play, BookmarkPlus, LogIn } from "lucide-react";
import { useAuthContext } from "@/context/AuthContext";
import { removeFromWatchlist } from "@/lib/firebase";
import { posterUrl } from "@/lib/tmdb";

export default function WatchlistPage() {
  const { user, loading, watchlist } = useAuthContext();
  const router = useRouter();

  const handleRemove = async (id: number, mediaType: string) => {
    if (!user) return;
    await removeFromWatchlist(user.uid, id, mediaType);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center pt-16">
      <div className="w-10 h-10 border-2 border-[#e50914]/30 border-t-[#e50914] rounded-full animate-spin"/>
    </div>
  );

  if (!user) return (
    <div className="min-h-screen flex items-center justify-center pt-16 px-6">
      <div className="text-center max-w-sm">
        <div className="w-16 h-16 bg-[#e50914]/15 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <BookmarkPlus size={30} className="text-[#e50914]"/>
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Sign In to View Watchlist</h1>
        <p className="text-gray-400 text-sm mb-6">Create an account to save movies and TV shows to your personal watchlist.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/login" className="flex items-center gap-2 px-6 py-3 bg-[#e50914] hover:bg-[#ff2020] text-white rounded-xl font-semibold transition-colors"><LogIn size={16}/>Sign In</Link>
          <Link href="/signup" className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-semibold transition-colors">Sign Up Free</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen pt-20 pb-16 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-display tracking-wider text-white">My Watchlist</h1>
        <p className="text-gray-500 mt-1 text-sm">{watchlist.length} title{watchlist.length!==1?"s":""} saved</p>
      </div>

      {watchlist.length === 0 ? (
        <div className="text-center py-24">
          <BookmarkPlus size={52} className="text-gray-700 mx-auto mb-5"/>
          <h2 className="text-xl font-bold text-gray-400 mb-2">Nothing saved yet</h2>
          <p className="text-gray-600 text-sm mb-8">Browse movies and shows and click the bookmark icon to save them here.</p>
          <div className="flex gap-3 justify-center">
            <Link href="/movies" className="px-5 py-2.5 bg-[#e50914] hover:bg-[#ff2020] text-white rounded-xl text-sm font-semibold transition-colors">Browse Movies</Link>
            <Link href="/tv" className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-semibold transition-colors">Browse TV</Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3">
          {[...watchlist].sort((a,b)=>b.addedAt-a.addedAt).map(item=>(
            <div key={`${item.id}-${item.mediaType}`} className="group relative">
              <Link href={`/${item.mediaType}/${item.id}`}>
                <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-[#1a1a1a] mb-2 shadow-lg">
                  <Image src={posterUrl(item.posterPath)} alt={item.title} fill className="object-cover transition-transform duration-300 group-hover:scale-105" unoptimized/>
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-[#e50914] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                      <Play size={16} fill="white" className="ml-0.5"/>
                    </div>
                  </div>
                  <div className={`absolute top-2 right-2 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-sm ${item.mediaType==="movie"?"bg-[#e50914]/90":"bg-blue-600/90"} text-white`}>
                    {item.mediaType==="movie"?"Film":"TV"}
                  </div>
                </div>
                <p className="text-xs sm:text-sm font-medium text-gray-300 group-hover:text-white transition-colors line-clamp-2 leading-tight">{item.title}</p>
              </Link>
              <button onClick={()=>handleRemove(item.id, item.mediaType)}
                className="absolute top-2 left-2 p-1.5 bg-black/80 rounded-full text-gray-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
                <BookmarkX size={14}/>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
