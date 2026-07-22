import { notFound } from "next/navigation";
import { tmdb, posterUrl } from "@/lib/tmdb";
import EmbedPlayer from "@/components/EmbedPlayer";
import WatchSidebar from "@/components/WatchSidebar";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Star, Clock, Calendar } from "lucide-react";

export async function generateMetadata({ params }: any) {
  try { const m = await tmdb.movies.details(Number(params.id)); return { title: `Watch ${m.title}` }; }
  catch { return { title: "Watch" }; }
}

export default async function WatchMovie({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (isNaN(id)) notFound();

  const [movie, recs] = await Promise.all([
    tmdb.movies.details(id),
    tmdb.movies.recommendations(id),
  ]);

  const year = movie.release_date?.split("-")[0] ?? "";
  const rt = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : null;

  const sidebarItems = recs.results.slice(0, 18).map((rec: any) => ({
    id: rec.id,
    title: rec.title,
    posterPath: rec.poster_path,
    voteAverage: rec.vote_average,
    year: rec.release_date?.split("-")[0] ?? "",
    overview: rec.overview ?? "",
    mediaType: "movie" as const,
  }));

  return (
    <div className="min-h-screen pt-16" style={{ background: "#030305" }}>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-5">
        <Link href={`/movie/${id}`}
          className="inline-flex items-center gap-2 text-gray-500 hover:text-purple-400 transition-colors mb-4 text-sm">
          <ArrowLeft size={14} />Back to {movie.title}
        </Link>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-6">
          {/* Player */}
          <div>
            <EmbedPlayer tmdbId={id} mediaType="movie" title={movie.title} />
            <div className="mt-4 p-5 rounded-2xl" style={{ background: "rgba(13,13,26,0.8)", border: "1px solid rgba(139,92,246,0.15)" }}>
              <div className="flex items-start gap-4">
                <div className="w-14 h-20 rounded-xl overflow-hidden bg-dark-700 flex-shrink-0 hidden sm:block"
                  style={{ border: "1px solid rgba(139,92,246,0.2)" }}>
                  <Image src={posterUrl(movie.poster_path, "w185")} alt={movie.title} width={56} height={80} className="object-cover w-full h-full" unoptimized />
                </div>
                <div className="flex-1 min-w-0">
                  <h1 className="font-display text-xl tracking-widest grad-brand mb-2">{movie.title}</h1>
                  <div className="flex items-center gap-3 flex-wrap text-sm mb-2">
                    {movie.vote_average > 0 && (
                      <div className="star-rating">
                        <Star size={11} fill="currentColor" className="text-yellow-400" />{movie.vote_average.toFixed(1)}
                      </div>
                    )}
                    {rt && <span className="badge badge-blue"><Clock size={10} />{rt}</span>}
                    {year && <span className="badge badge-blue">{year}</span>}
                    {movie.genres?.map(g => <span key={g.id} className="badge badge-brand">{g.name}</span>)}
                  </div>
                  {movie.overview && <p className="text-gray-500 text-sm leading-relaxed lc2">{movie.overview}</p>}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div>
            <h2 className="text-xs font-bold font-display tracking-[0.15em] uppercase text-purple-400 mb-3">More Like This</h2>
            <WatchSidebar items={sidebarItems} mediaType="movie" />
          </div>
        </div>
      </div>
    </div>
  );
}
