import { notFound } from "next/navigation";
import { tmdb, posterUrl } from "@/lib/tmdb";
import EmbedPlayer from "@/components/EmbedPlayer";
import WatchSidebar from "@/components/WatchSidebar";
import { AdOverlay } from "@/components/AdBanner";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Star, Clock, Calendar } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  try {
    const { id } = await params;
    const m = await tmdb.movies.details(Number(id));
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
  if (isNaN(id)) notFound();
  const [movie, recs] = await Promise.all([tmdb.movies.details(id), tmdb.movies.recommendations(id)]);
  const rt = movie.runtime ? `${Math.floor(movie.runtime/60)}h ${movie.runtime%60}m` : null;
  const year = movie.release_date?.split("-")[0] ?? "";
  const sidebarItems = recs.results.slice(0,18).map((rec: any) => ({
    id: rec.id, title: rec.title, posterPath: rec.poster_path,
    voteAverage: rec.vote_average, year: rec.release_date?.split("-")[0]??"",
    overview: rec.overview??"", mediaType: "movie" as const,
  }));
  return (
    <div className="min-h-screen pt-16" style={{ background:"#080808" }}>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-5">
        <Link href={`/movie/${id}`}
          className="inline-flex items-center gap-2 text-gray-500 hover:text-red-400 transition-colors mb-4 text-sm">
          <ArrowLeft size={14}/>Back to {movie.title}
        </Link>
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-6">
          <div>
            <EmbedPlayer tmdbId={id} mediaType="movie" title={movie.title}
              posterPath={movie.poster_path} backdropPath={movie.backdrop_path}/>

            {/* Ad overlay — hidden for premium users */}
            <div className="mt-3">
              <AdOverlay/>
            </div>

            <div className="mt-3 p-5 rounded-2xl"
              style={{ background:"rgba(14,14,14,0.9)", border:"1px solid rgba(229,9,20,0.12)" }}>
              <div className="flex items-start gap-4">
                <div className="w-14 h-20 rounded-xl overflow-hidden flex-shrink-0 hidden sm:block"
                  style={{ background:"#161616", border:"1px solid rgba(229,9,20,0.1)" }}>
                  <Image src={posterUrl(movie.poster_path,"w185")} alt={movie.title} width={56} height={80} className="object-cover w-full h-full" unoptimized/>
                </div>
                <div className="flex-1 min-w-0">
                  <h1 className="font-['Orbitron'] text-xl font-bold tracking-wide mb-2"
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
