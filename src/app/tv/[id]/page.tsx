import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Play, Star, Clock, Calendar, Film, Tv2 } from "lucide-react";
import { tmdb, backdropUrl, posterUrl, profileUrl } from "@/lib/tmdb";
import MediaRow from "@/components/MediaRow";
import WatchlistButton from "@/components/WatchlistButton";
import SeasonAccordion from "@/components/SeasonAccordion";

export async function generateMetadata({ params }: { params: { id:string } }) {
  try { const s = await tmdb.tv.details(Number(params.id)); return { title: s.name }; } catch { return { title:"TV Show" }; }
}

export default async function TVDetailPage({ params }: { params: { id:string } }) {
  const id = Number(params.id);
  if (isNaN(id)) notFound();

  const [show, credits, videos, recs] = await Promise.all([
    tmdb.tv.details(id),
    tmdb.tv.credits(id),
    tmdb.tv.videos(id),
    tmdb.tv.recommendations(id),
  ]);

  const trailer = videos.results.find(v=>v.type==="Trailer"&&v.site==="YouTube");
  const year = show.first_air_date?.split("-")[0];
  const runtime = show.episode_run_time?.[0] ? `~${show.episode_run_time[0]}m/ep` : null;
  const mainSeasons = (show.seasons||[]).filter(s=>s.season_number>0);
  const specials = (show.seasons||[]).filter(s=>s.season_number===0);

  return (
    <div className="min-h-screen">
      <div className="relative h-[55vh] min-h-[400px]">
        <Image src={backdropUrl(show.backdrop_path,"original")} alt={show.name} fill className="object-cover" priority unoptimized/>
        <div className="absolute inset-0 bg-gradient-to-t from-[#070707] via-[#070707]/50 to-transparent"/>
        <div className="absolute inset-0 bg-gradient-to-r from-[#070707]/70 to-transparent"/>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-48 relative z-10 pb-16">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="flex-shrink-0 mx-auto md:mx-0">
            <div className="w-[180px] sm:w-[220px] rounded-xl overflow-hidden shadow-2xl ring-2 ring-white/10">
              <Image src={posterUrl(show.poster_path,"w500")} alt={show.name} width={220} height={330} className="w-full" unoptimized/>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap gap-2 mb-2">
              <span className="text-xs font-bold uppercase px-2 py-1 bg-blue-600 text-white rounded-sm">TV Series</span>
              {show.genres?.map(g=><span key={g.id} className="text-xs px-2 py-1 bg-white/10 text-gray-300 rounded-full">{g.name}</span>)}
            </div>
            <h1 className="text-3xl sm:text-5xl font-['Bebas_Neue'] tracking-wider text-white mt-2 mb-1">{show.name}</h1>
            {show.tagline&&<p className="text-blue-400 italic text-sm mb-3">"{show.tagline}"</p>}
            <div className="flex items-center flex-wrap gap-4 mb-4 text-sm text-gray-400">
              {show.vote_average>0&&<div className="flex items-center gap-1 text-yellow-400"><Star size={13} fill="currentColor"/><span className="text-white font-semibold">{show.vote_average.toFixed(1)}</span><span className="text-gray-500">({show.vote_count?.toLocaleString()})</span></div>}
              {runtime&&<div className="flex items-center gap-1"><Clock size={13}/>{runtime}</div>}
              {year&&<div className="flex items-center gap-1"><Calendar size={13}/>{year}</div>}
              {show.number_of_seasons&&<div className="flex items-center gap-1"><Tv2 size={13}/>{show.number_of_seasons} Season{show.number_of_seasons>1?"s":""}</div>}
              {show.status&&(
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${show.status==="Returning Series"?"bg-green-900/50 text-green-400":show.status==="Ended"?"bg-red-900/50 text-red-400":"bg-yellow-900/50 text-yellow-400"}`}>
                  {show.status}
                </span>
              )}
            </div>
            <p className="text-gray-300 leading-relaxed mb-5 max-w-2xl">{show.overview}</p>
            {show.created_by&&show.created_by.length>0&&<div className="mb-2 text-sm"><span className="text-gray-500">Created by: </span><span className="text-white">{show.created_by.map(c=>c.name).join(", ")}</span></div>}
            {show.networks&&show.networks.length>0&&<div className="mb-5 text-sm"><span className="text-gray-500">Network: </span><span className="text-white">{show.networks.map(n=>n.name).join(", ")}</span></div>}
            <div className="flex items-center gap-3 flex-wrap">
              <Link href={`/watch/tv/${id}/1/1`} className="flex items-center gap-2 bg-[#e50914] hover:bg-[#c81505] text-white px-8 py-3 rounded-lg font-bold transition-colors shadow-lg">
                <Play size={19} fill="white"/>Watch S1E1
              </Link>
              <WatchlistButton id={id} mediaType="tv" title={show.name} posterPath={show.poster_path}/>
              {trailer&&<a href={`https://www.youtube.com/watch?v=${trailer.key}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-5 py-3 rounded-lg font-medium transition-colors border border-white/10"><Film size={17}/>Trailer</a>}
            </div>
          </div>
        </div>

        {[...mainSeasons,...specials].length>0&&(
          <section className="mt-10">
            <h2 className="text-xl font-['Bebas_Neue'] tracking-wider uppercase text-white mb-5">Seasons & Episodes</h2>
            <div className="space-y-3">
              {[...mainSeasons,...specials].map(s=><SeasonAccordion key={s.id} showId={id} season={s}/>)}
            </div>
          </section>
        )}

        {credits.cast.length>0&&(
          <section className="mt-10">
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
            <MediaRow title="More Like This" items={recs.results.slice(0,20).map(m=>({ id:m.id, title:m.name, posterPath:m.poster_path, rating:m.vote_average, year:m.first_air_date?.split("-")[0], mediaType:"tv" as const }))}/>
          </div>
        )}
      </div>
    </div>
  );
}
