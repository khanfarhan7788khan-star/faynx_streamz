import { notFound } from "next/navigation";
import { tmdb, movieEmbedUrl, posterUrl } from "@/lib/tmdb";
import EmbedPlayer from "@/components/EmbedPlayer";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Star, Clock, Calendar } from "lucide-react";

export async function generateMetadata({ params }: { params: { id:string } }) {
  try { const m = await tmdb.movies.details(Number(params.id)); return { title: `Watch ${m.title}` }; } catch { return { title:"Watch" }; }
}

export default async function WatchMoviePage({ params }: { params: { id:string } }) {
  const id = Number(params.id);
  if (isNaN(id)) notFound();

  const [movie, recs] = await Promise.all([tmdb.movies.details(id), tmdb.movies.recommendations(id)]);
  const embedUrl = movieEmbedUrl(id);
  const year = movie.release_date?.split("-")[0];
  const runtime = movie.runtime ? `${Math.floor(movie.runtime/60)}h ${movie.runtime%60}m` : null;

  return (
    <div className="min-h-screen pt-16 bg-[#070707]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
        <Link href={`/movie/${id}`} className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4 text-sm">
          <ArrowLeft size={15}/>Back to Movie
        </Link>
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2">
            <EmbedPlayer src={embedUrl} title={movie.title}/>
            <div className="mt-4">
              <h1 className="text-2xl font-['Bebas_Neue'] tracking-wider text-white">{movie.title}</h1>
              <div className="flex items-center gap-4 mt-2 text-sm text-gray-400 flex-wrap">
                {movie.vote_average>0&&<div className="flex items-center gap-1 text-yellow-400"><Star size={12} fill="currentColor"/><span className="text-white">{movie.vote_average.toFixed(1)}</span></div>}
                {runtime&&<div className="flex items-center gap-1"><Clock size={12}/>{runtime}</div>}
                {year&&<div className="flex items-center gap-1"><Calendar size={12}/>{year}</div>}
                {movie.genres?.map(g=><span key={g.id} className="px-2 py-0.5 bg-white/10 rounded-full text-xs">{g.name}</span>)}
              </div>
              {movie.overview&&<p className="text-gray-400 text-sm mt-3 leading-relaxed line-clamp-3">{movie.overview}</p>}
            </div>
          </div>
          <div className="xl:col-span-1">
            <h2 className="text-sm font-['Bebas_Neue'] tracking-widest uppercase text-white mb-3">More Like This</h2>
            <div className="space-y-2 max-h-[80vh] overflow-y-auto scrollbar-hide">
              {recs.results.slice(0,15).map(rec=>(
                <Link key={rec.id} href={`/watch/movie/${rec.id}`} className="flex gap-3 group hover:bg-white/5 p-2 rounded-lg transition-colors">
                  <div className="w-20 h-12 rounded overflow-hidden bg-[#1a1a1a] flex-shrink-0 relative">
                    <Image src={posterUrl(rec.poster_path,"w185")} alt={rec.title} fill className="object-cover" unoptimized/>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white line-clamp-2 group-hover:text-[#e50914] transition-colors">{rec.title}</p>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-500">
                      {rec.vote_average>0&&<span className="flex items-center gap-0.5 text-yellow-500"><Star size={9} fill="currentColor"/>{rec.vote_average.toFixed(1)}</span>}
                      <span>{rec.release_date?.split("-")[0]}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
