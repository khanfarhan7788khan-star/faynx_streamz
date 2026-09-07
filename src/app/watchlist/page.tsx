"use client";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { BookmarkX, Play, BookmarkPlus, LogIn, Zap } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { removeFromWatchlist } from "@/lib/firebase";
import { posterUrl } from "@/lib/tmdb";

export default function WatchlistPage() {
  const { user, loading, watchlist } = useAuth();

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center pt-16">
      <div className="w-12 h-12 rounded-full border-2 border-t-2 animate-spin"
        style={{ borderColor:"rgba(229,9,20,0.15)", borderTopColor:"#e50914" }} />
    </div>
  );

  if (!user) return (
    <div className="min-h-screen flex items-center justify-center pt-16 px-6">
      <div className="text-center max-w-sm">
        <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6"
          style={{ background:"rgba(229,9,20,0.08)", border:"1px solid rgba(229,9,20,0.2)", boxShadow:"0 0 40px rgba(229,9,20,0.06)" }}>
          <BookmarkPlus size={32} style={{ color:"rgba(229,9,20,0.7)" }} />
        </div>
        <h1 className="font-['Orbitron'] text-xl tracking-widest mb-3"
          style={{ background:"linear-gradient(135deg,#ff4444,#e50914)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
          SIGN IN TO VIEW
        </h1>
        <p className="text-gray-500 text-sm mb-8 leading-relaxed">Create a free account to save movies and shows to your personal watchlist.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/login" className="btn-primary"><LogIn size={15}/>Sign In</Link>
          <Link href="/signup" className="btn-ghost">Sign Up Free</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen pt-20 pb-16 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-1 h-7 rounded-full" style={{ background:"linear-gradient(to bottom,#e50914,#ff6b35)" }} />
        <div>
          <h1 className="font-['Orbitron'] font-bold text-2xl tracking-wide"
            style={{ background:"linear-gradient(135deg,#ff4444,#e50914)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
            MY WATCHLIST
          </h1>
          <p className="text-gray-600 text-sm mt-0.5">{watchlist.length} title{watchlist.length!==1?"s":""} saved</p>
        </div>
      </div>

      {watchlist.length === 0 ? (
        <div className="text-center py-24">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6"
            style={{ background:"rgba(229,9,20,0.06)", border:"1px solid rgba(229,9,20,0.12)" }}>
            <BookmarkPlus size={32} style={{ color:"rgba(229,9,20,0.4)" }} />
          </div>
          <h2 className="font-['Orbitron'] text-lg tracking-widest text-gray-400 mb-2">NOTHING SAVED YET</h2>
          <p className="text-gray-600 text-sm mb-8">Browse movies and shows and click the bookmark to save.</p>
          <div className="flex gap-3 justify-center">
            <Link href="/movies" className="btn-primary">Browse Movies</Link>
            <Link href="/tv" className="btn-ghost">Browse TV</Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3">
          {[...watchlist].sort((a,b) => b.addedAt-a.addedAt).map(item => (
            <div key={`${item.id}-${item.mediaType}`} className="group relative">
              <Link href={`/${item.mediaType}/${item.id}`}>
                <div className="relative aspect-[2/3] rounded-xl overflow-hidden mb-2 shadow-lg media-card"
                  style={{ background:"#161616", border:"1px solid rgba(229,9,20,0.08)" }}>
                  <Image src={posterUrl(item.posterPath)} alt={item.title} fill
                    className="object-cover transition-transform duration-400 group-hover:scale-105" unoptimized />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                    style={{ background:"rgba(8,8,8,0.55)" }}>
                    <div className="w-10 h-10 rounded-full flex items-center justify-center shadow-xl"
                      style={{ background:"linear-gradient(135deg,#e50914,#c50812)", boxShadow:"0 0 20px rgba(229,9,20,0.6)" }}>
                      <Play size={15} fill="white" className="ml-0.5" />
                    </div>
                  </div>
                  <div className={`absolute top-2 right-2 badge ${item.mediaType==="movie"?"badge-brand":"badge-blue"}`}>
                    {item.mediaType==="movie" ? "Film" : "TV"}
                  </div>
                </div>
                <p className="text-[12px] sm:text-[13px] font-semibold text-gray-400 group-hover:text-white transition-colors lc2 leading-tight">{item.title}</p>
              </Link>
              <button onClick={() => user && removeFromWatchlist(user.uid, item.id, item.mediaType)} aria-label={`Remove ${item.title} from watchlist`}
                className="absolute top-2 left-2 p-1.5 rounded-full opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all"
                style={{ background:"rgba(8,8,8,0.85)", border:"1px solid rgba(229,9,20,0.3)" }}>
                <BookmarkX size={13} style={{ color:"#ff4444" }} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
