import { notFound } from "next/navigation";
import { tmdb } from "@/lib/tmdb";
import EmbedPlayer from "@/components/EmbedPlayer";
import TVEpisodeNav from "@/components/TVEpisodeNav";
import WatchSidebar from "@/components/WatchSidebar";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Star, Calendar, Users } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string; season: string; episode: string }>;
}) {
  try {
    const { id, season, episode } = await params;
    const s = await tmdb.tv.details(Number(id));
    return { title: `Watch ${s.name} S${season}E${episode}` };
  } catch {
    return { title: "Watch" };
  }
}

export default async function WatchTV({
  params,
}: {
  params: Promise<{ id: string; season: string; episode: string }>;
}) {
  const { id: idParam, season: seasonParam, episode: episodeParam } = await params;
  const id = Number(idParam),
    season = Number(seasonParam),
    episode = Number(episodeParam);
  if (isNaN(id)||isNaN(season)||isNaN(episode)) notFound();
  const [show,seasonData,recs] = await Promise.all([
    tmdb.tv.details(id), tmdb.tv.season(id,season), tmdb.tv.recommendations(id),
  ]);
  const ep = seasonData.episodes?.find(e=>e.episode_number===episode);
  const sidebarItems = recs.results.slice(0,18).map((rec:any)=>({
    id:rec.id, title:rec.name, posterPath:rec.poster_path,
    voteAverage:rec.vote_average, year:rec.first_air_date?.split("-")[0]??"",
    overview:rec.overview??"", mediaType:"tv" as const,
  }));
  return (
    <div className="min-h-screen pt-16" style={{ background:"#080808" }}>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-3 sm:py-5">
        <Link href={`/tv/${id}`}
          className="inline-flex max-w-full items-center gap-2 text-gray-500 hover:text-red-400 transition-colors mb-3 sm:mb-4 text-sm">
          <ArrowLeft size={14} className="flex-shrink-0"/><span className="truncate">{show.name}</span>
        </Link>
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-6">
          <div>
            <div className="mb-3 flex justify-end"><Link className="btn-ghost !px-3 !py-2 text-xs" href={`/watch-party?mediaType=tv&tmdbId=${id}&season=${season}&episode=${episode}&title=${encodeURIComponent(`${show.name} S${season}E${episode}`)}`}><Users size={14} /> Create Watch Party</Link></div>
            <EmbedPlayer tmdbId={id} mediaType="tv" season={season} episode={episode}
              title={`${show.name} S${season}E${episode}`}
              posterPath={show.poster_path} backdropPath={show.backdrop_path} episodeName={ep?.name}/>

            <div className="mt-3 p-5 rounded-2xl"
              style={{ background:"rgba(14,14,14,0.9)", border:"1px solid rgba(229,9,20,0.12)" }}>
              <div className="flex items-start gap-4">
                {ep?.still_path&&(
                  <div className="w-28 h-16 rounded-xl overflow-hidden flex-shrink-0 hidden sm:block relative"
                    style={{ background:"#161616", border:"1px solid rgba(229,9,20,0.1)" }}>
                    <Image src={`https://image.tmdb.org/t/p/w300${ep.still_path}`} alt={ep.name} fill className="object-cover" unoptimized/>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="badge badge-brand">S{season} · E{episode}</span>
                    {ep?.vote_average&&ep.vote_average>0&&<div className="star-rating"><Star size={10} fill="currentColor" className="text-yellow-400"/>{ep.vote_average.toFixed(1)}</div>}
                    {ep?.air_date&&<span className="badge badge-blue"><Calendar size={10}/>{ep.air_date.split("-")[0]}</span>}
                  </div>
                  <h1 className="font-['Orbitron'] text-lg font-bold tracking-wide mb-1 break-words"
                    style={{ background:"linear-gradient(135deg,#ff4444,#e50914)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
                    {show.name} — {ep?.name||`Episode ${episode}`}
                  </h1>
                  {ep?.overview&&<p className="text-gray-500 text-sm leading-relaxed lc2">{ep.overview}</p>}
                </div>
              </div>
              <div className="mt-5 pt-5" style={{ borderTop:"1px solid rgba(229,9,20,0.1)" }}>
                <TVEpisodeNav showId={id} showName={show.name} seasons={show.seasons||[]}
                  currentSeason={season} currentEpisode={episode} currentSeasonEpisodes={seasonData.episodes||[]}/>
              </div>
            </div>
          </div>
          <div>
            <h2 className="text-xs font-bold font-['Orbitron'] tracking-[0.15em] uppercase mb-3" style={{ color:"rgba(229,9,20,0.6)" }}>More Like This</h2>
            <WatchSidebar items={sidebarItems} mediaType="tv"/>
          </div>
        </div>
      </div>
    </div>
  );
}
