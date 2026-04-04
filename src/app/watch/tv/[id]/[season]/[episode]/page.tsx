import { notFound } from "next/navigation";
import { tmdb, tvEmbedUrl, posterUrl } from "@/lib/tmdb";
import EmbedPlayer from "@/components/EmbedPlayer";
import TVEpisodeNav from "@/components/TVEpisodeNav";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Star } from "lucide-react";

export async function generateMetadata({ params }: { params: { id:string; season:string; episode:string } }) {
  try { const s = await tmdb.tv.details(Number(params.id)); return { title: `Watch ${s.name} S${params.season}E${params.episode}` }; } catch { return { title:"Watch" }; }
}

export default async function WatchTVPage({ params }: { params: { id:string; season:string; episode:string } }) {
  const id = Number(params.id);
  const season = Number(params.season);
  const episode = Number(params.episode);
  if (isNaN(id)||isNaN(season)||isNaN(episode)) notFound();

  const [show, seasonData, recs] = await Promise.all([
    tmdb.tv.details(id),
    tmdb.tv.season(id, season),
    tmdb.tv.recommendations(id),
  ]);

  const currentEp = seasonData.episodes?.find(e=>e.episode_number===episode);
  const embedUrl = tvEmbedUrl(id, season, episode);

  return (
    <div className="min-h-screen pt-16 bg-[#070707]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
        <Link href={`/tv/${id}`} className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4 text-sm">
          <ArrowLeft size={15}/>Back to {show.name}
        </Link>
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2">
            <EmbedPlayer src={embedUrl} title={`${show.name} S${season}E${episode}`}/>
            <div className="mt-4">
              <h1 className="text-xl font-['Bebas_Neue'] tracking-wider text-white">{show.name}</h1>
              <p className="text-[#e50914] text-sm mt-0.5 font-medium">
                Season {season} · Episode {episode}{currentEp?.name?` · ${currentEp.name}`:""}
              </p>
              {currentEp?.overview&&<p className="text-gray-400 text-sm mt-3 leading-relaxed">{currentEp.overview}</p>}
              <TVEpisodeNav showId={id} showName={show.name} seasons={show.seasons||[]}
                currentSeason={season} currentEpisode={episode} currentSeasonEpisodes={seasonData.episodes||[]}/>
            </div>
          </div>
          <div className="xl:col-span-1">
            <h2 className="text-sm font-['Bebas_Neue'] tracking-widest uppercase text-white mb-3">More Like This</h2>
            <div className="space-y-2 max-h-[80vh] overflow-y-auto scrollbar-hide">
              {recs.results.slice(0,15).map(rec=>(
                <Link key={rec.id} href={`/watch/tv/${rec.id}/1/1`} className="flex gap-3 group hover:bg-white/5 p-2 rounded-lg transition-colors">
                  <div className="w-20 h-12 rounded overflow-hidden bg-[#1a1a1a] flex-shrink-0 relative">
                    <Image src={posterUrl(rec.poster_path,"w185")} alt={rec.name} fill className="object-cover" unoptimized/>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white line-clamp-2 group-hover:text-[#e50914] transition-colors">{rec.name}</p>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-500">
                      {rec.vote_average>0&&<span className="flex items-center gap-0.5 text-yellow-500"><Star size={9} fill="currentColor"/>{rec.vote_average.toFixed(1)}</span>}
                      <span>{rec.first_air_date?.split("-")[0]}</span>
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
