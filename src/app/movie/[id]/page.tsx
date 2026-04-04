import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Play, Star, Clock, Calendar, Film, DollarSign, Globe } from "lucide-react";
import { tmdb, backdropUrl, posterUrl, profileUrl } from "@/lib/tmdb";
import MediaRow from "@/components/MediaRow";
import WatchlistButton from "@/components/WatchlistButton";

export async function generateMetadata({ params }: { params: { id:string } }) {
  try { const m = await tmdb.movies.details(Number(params.id)); return { title: m.title }; } catch { return { title: "Movie" }; }
}

export default async function MovieDetailPage({ params }: { params: { id:string } }) {
  const id = Number(params.id);
  if (isNaN(id)) notFound();

  const [movie, credits, videos, recs] = await Promise.all([
    tmdb.movies.details(id),
    tmdb.movies.credits(id),
    tmdb.movies.videos(id),
    tmdb.movies.recommendations(id),
  ]);

  const directors = credits.crew.filter(c=>c.job==="Director");
  const writers = credits.crew.filter(c=>["Writer","Screenplay","Story"].includes(c.job)).slice(0,3);
  const trailer = videos.results.find(v=>v.type==="Trailer"&&v.site==="YouTube");
  const year = movie.release_date?.split("-")[0];
  const runtime = movie.runtime ? `${Math.floor(movie.runtime/60)}h ${movie.runtime%60}m` : null;

  return (
    <div className="min-h-screen">
      <div className="relative h-[55vh] min-h-[400px]">
        <Image src={backdropUrl(movie.backdrop_path,"original")} alt={movie.title} fill className="object-cover" priority unoptimized/>
        <div className="absolute inset-0 bg-gradient-to-t from-[#070707] via-[#070707]/50 to-transparent"/>
        <div className="absolute inset-0 bg-gradient-to-r from-[#070707]/70 to-transparent"/>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-48 relative z-10 pb-16">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="flex-shrink-0 mx-auto md:mx-0">
            <div className="w-[180px] sm:w-[220px] rounded-xl overflow-hidden shadow-2xl ring-2 ring-white/10">
              <Image src={posterUrl(movie.poster_path,"w500")} alt={movie.title} width={220} height={330} className="w-full" unoptimized/>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap gap-2 mb-2">
              <span className="text-xs font-bold uppercase px-2 py-1 bg-[#e50914] text-white rounded-sm">Movie</span>
              {movie.genres?.map(g=><span key={g.id} className="text-xs px-2 py-1 bg-white/10 text-gray-300 rounded-full">{g.name}</span>)}
            </div>
            <h1 className="text-3xl sm:text-5xl font-['Bebas_Neue'] tracking-wider text-white mt-2 mb-1">{movie.title}</h1>
            {movie.tagline&&<p className="text-[#e50914] italic text-sm mb-3">"{movie.tagline}"</p>}
            <div className="flex items-center flex-wrap gap-4 mb-4 text-sm text-gray-400">
              {movie.vote_average>0&&<div className="flex items-center gap-1 text-yellow-400"><Star size={13} fill="currentColor"/><span className="text-white font-semibold">{movie.vote_average.toFixed(1)}</span><span className="text-gray-500">({movie.vote_count?.toLocaleString()})</span></div>}
              {runtime&&<div className="flex items-center gap-1"><Clock size={13}/>{runtime}</div>}
              {year&&<div className="flex items-center gap-1"><Calendar size={13}/>{year}</div>}
              {movie.status&&<span className="px-2 py-0.5 bg-white/10 rounded-full text-xs">{movie.status}</span>}
            </div>
            <p className="text-gray-300 leading-relaxed mb-5 max-w-2xl">{movie.overview}</p>
            {directors.length>0&&<div className="mb-2 text-sm"><span className="text-gray-500">Director: </span><span className="text-white">{directors.map(d=>d.name).join(", ")}</span></div>}
            {writers.length>0&&<div className="mb-5 text-sm"><span className="text-gray-500">Writers: </span><span className="text-white">{writers.map(w=>w.name).join(", ")}</span></div>}
            <div className="flex items-center gap-3 flex-wrap">
              <Link href={`/watch/movie/${id}`} className="flex items-center gap-2 bg-[#e50914] hover:bg-[#c81505] text-white px-8 py-3 rounded-lg font-bold transition-colors shadow-lg">
                <Play size={19} fill="white"/>Watch Now
              </Link>
              <WatchlistButton id={id} mediaType="movie" title={movie.title} posterPath={movie.poster_path}/>
              {trailer&&<a href={`https://www.youtube.com/watch?v=${trailer.key}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-5 py-3 rounded-lg font-medium transition-colors border border-white/10"><Film size={17}/>Trailer</a>}
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon:<Globe size={15}/>, label:"Language", value:movie.original_language?.toUpperCase() },
            { icon:<DollarSign size={15}/>, label:"Budget", value:movie.budget?`$${(movie.budget/1e6).toFixed(0)}M`:"N/A" },
            { icon:<DollarSign size={15}/>, label:"Revenue", value:movie.revenue?`$${(movie.revenue/1e6).toFixed(0)}M`:"N/A" },
            { icon:<Star size={15}/>, label:"Popularity", value:Math.round(movie.popularity).toLocaleString() },
          ].map(s=>(
            <div key={s.label} className="bg-white/5 rounded-xl p-4 border border-white/10">
              <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">{s.icon}{s.label}</div>
              <div className="text-white font-semibold">{s.value}</div>
            </div>
          ))}
        </div>

        {credits.cast.length>0&&(
          <section className="mt-8">
            <h2 className="text-xl font-['Bebas_Neue'] tracking-wider uppercase text-white mb-4">Cast</h2>
            <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
              {credits.cast.slice(0,20).map(p=>(
                <div key={p.id} className="flex-shrink-0 w-[88px] text-center">
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-[#1a1a1a] mx-auto mb-2 ring-2 ring-white/10">
                    <Image src={profileUrl(p.profile_path)} alt={p.name} width={64} height={64} className="object-cover w-full h-full" unoptimized/>
                  </div>
                  <p className="text-xs font-medium text-white line-clamp-2">{p.name}</p>
                  <p className="text-xs text-gray-600 line-clamp-1">{p.character}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {recs.results.length>0&&(
          <div className="mt-4">
            <MediaRow title="More Like This" items={recs.results.slice(0,20).map(m=>({ id:m.id, title:m.title, posterPath:m.poster_path, rating:m.vote_average, year:m.release_date?.split("-")[0], mediaType:"movie" as const }))}/>
          </div>
        )}
      </div>
    </div>
  );
}
