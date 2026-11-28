import { notFound } from "next/navigation";
import { tmdb, posterUrl } from "@/lib/tmdb";
import { uniqueMovieRecommendations } from "@/lib/recommendations";
import EmbedPlayer from "@/components/EmbedPlayer";
import WatchSidebar from "@/components/WatchSidebar";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Star, Clock, Users } from "lucide-react";

function isValidMovieId(id: number): boolean {
  return Number.isSafeInteger(id) && id > 0;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  try {
    const { id } = await params;
    const movieId = Number(id);
    if (!isValidMovieId(movieId)) return { title: "Watch" };
    const m = await tmdb.movies.details(movieId);
    return { title: `Watch ${m.title}` };
  } catch {
    return { title: "Watch" };
  }
}

export default async function WatchMovie({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: idParam } = await params;
  const id = Number(idParam);
  if (!isValidMovieId(id)) notFound();
  const [movie, recs] = await Promise.all([
    tmdb.movies.details(id),
    tmdb.movies.recommendations(id).catch(() => null),
  ]);
  const recommendedMovies = uniqueMovieRecommendations(recs?.results, id);
  const rt = movie.runtime ? `${Math.floor(movie.runtime/60)}h ${movie.runtime%60}m` : null;
  const year = movie.release_date?.split("-")[0] ?? "";
  const sidebarItems = recommendedMovies.map((rec) => ({
    id: rec.id, title: rec.title, posterPath: rec.poster_path,
    voteAverage: rec.vote_average, year: rec.release_date?.split("-")[0]??"",
    overview: rec.overview??"", mediaType: "movie" as const,
  }));
  return (
    <div className="min-h-screen pt-16" style={{ background:"#080808" }}>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-3 sm:py-5">
        <Link href={`/movie/${id}`}
          className="inline-flex max-w-full items-center gap-2 text-gray-500 hover:text-red-400 transition-colors mb-3 sm:mb-4 text-sm">
          <ArrowLeft size={14} className="flex-shrink-0"/><span className="truncate">Back to {movie.title}</span>
        </Link>
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-6">
          <div>
            <div className="mb-3 flex justify-end"><Link className="btn-ghost !px-3 !py-2 text-xs" href={`/watch-party?mediaType=movie&tmdbId=${id}&title=${encodeURIComponent(movie.title)}`}><Users size={14} /> Create Watch Party</Link></div>
            <EmbedPlayer tmdbId={id} mediaType="movie" title={movie.title}
              posterPath={movie.poster_path} backdropPath={movie.backdrop_path}/>

            <div className="mt-3 p-5 rounded-2xl"
              style={{ background:"rgba(14,14,14,0.9)", border:"1px solid rgba(229,9,20,0.12)" }}>
              <div className="flex items-start gap-4">
                <div className="w-14 h-20 rounded-xl overflow-hidden flex-shrink-0 hidden sm:block"
                  style={{ background:"#161616", border:"1px solid rgba(229,9,20,0.1)" }}>
                  <Image src={posterUrl(movie.poster_path,"w185")} alt={movie.title} width={56} height={80} className="object-cover w-full h-full" unoptimized/>
                </div>
                <div className="flex-1 min-w-0">
                  <h1 className="font-['Orbitron'] text-xl font-bold tracking-wide mb-2 break-words"
                    style={{ background:"linear-gradient(135deg,#ff4444,#e50914)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
                    {movie.title}
                  </h1>
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    {movie.vote_average>0&&<div className="star-rating"><Star size={11} fill="currentColor" className="text-yellow-400"/>{movie.vote_average.toFixed(1)}</div>}
                    {rt&&<span className="badge badge-blue"><Clock size={10}/>{rt}</span>}
                    {year&&<span className="badge badge-blue">{year}</span>}
                    {movie.genres?.map(g=><span key={g.id} className="badge badge-brand">{g.name}</span>)}
                  </div>
                  {movie.overview&&<p className="text-gray-500 text-sm leading-relaxed lc2">{movie.overview}</p>}
                </div>
              </div>
            </div>
          </div>
          <div>
            <h2 className="text-xs font-bold font-['Orbitron'] tracking-[0.15em] uppercase mb-3" style={{ color:"rgba(229,9,20,0.6)" }}>More Like This</h2>
            <WatchSidebar items={sidebarItems} mediaType="movie"/>
          </div>
        </div>
      </div>
    </div>
  );
}
