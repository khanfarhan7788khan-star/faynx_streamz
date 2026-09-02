import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Play,
  Star,
  Clock,
  Calendar,
  Film,
  Globe,
  DollarSign,
} from "lucide-react";
import { tmdb, backdropUrl, posterUrl, profileUrl } from "@/lib/tmdb";
import { uniqueMovieRecommendations } from "@/lib/recommendations";
import MediaRow from "@/components/MediaRow";
import WatchlistButton from "@/components/WatchlistButton";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  try {
    const { id } = await params;
    const m = await tmdb.movies.details(Number(id));
    return { title: m.title };
  } catch {
    return { title: "Movie" };
  }
}

export default async function MovieDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: idParam } = await params;
  const id = Number(idParam);

  if (isNaN(id)) notFound();

  const [movie, credits, videos, recs] = await Promise.all([
    tmdb.movies.details(id),
    tmdb.movies.credits(id),
    tmdb.movies.videos(id),
    tmdb.movies.recommendations(id).catch(() => null),
  ]);
  const recommendedMovies = uniqueMovieRecommendations(recs?.results, id);

  const directors = credits.crew.filter((c) => c.job === "Director");

  const writers = credits.crew
    .filter((c) => ["Writer", "Screenplay", "Story"].includes(c.job))
    .slice(0, 3);

  const trailer = videos.results.find(
    (v) => v.type === "Trailer" && v.site === "YouTube"
  );

  const year = movie.release_date?.split("-")[0];

  const runtime = movie.runtime
    ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`
    : null;

  return (
    <div className="min-h-screen">
      {/* Backdrop */}
      <div className="relative h-[60vh] min-h-[420px]">
        <Image
          src={backdropUrl(movie.backdrop_path, "original")}
          alt={movie.title}
          fill
          className="object-cover"
          priority
          unoptimized
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top,#030305 0%,rgba(3,3,5,0.6) 40%,rgba(3,3,5,0.2) 70%,transparent 100%)",
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to right,rgba(3,3,5,0.8),transparent 60%)",
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg,rgba(139,92,246,0.012) 0px,rgba(139,92,246,0.012) 1px,transparent 1px,transparent 4px)",
          }}
        />
      </div>

      <div
        className="max-w-7xl mx-auto px-4 sm:px-6 -mt-56 relative pb-16"
        style={{ zIndex: 10 }}
      >
        <div className="flex flex-col md:flex-row gap-8">
          {/* Poster */}
          <div className="flex-shrink-0 mx-auto md:mx-0">
            <div
              className="w-[175px] sm:w-[220px] rounded-2xl overflow-hidden shadow-2xl"
              style={{
                border: "1px solid rgba(139,92,246,0.3)",
                boxShadow:
                  "0 0 60px rgba(139,92,246,0.15), 0 30px 60px rgba(0,0,0,0.5)",
              }}
            >
              <Image
                src={posterUrl(movie.poster_path, "w500")}
                alt={movie.title}
                width={220}
                height={330}
                className="w-full"
                unoptimized
              />
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="badge badge-brand">Movie</span>

              {movie.genres?.map((g) => (
                <span key={g.id} className="badge badge-blue">
                  {g.name}
                </span>
              ))}
            </div>

            <h1
              className="font-display tracking-wider text-white mb-2"
              style={{
                fontSize: "clamp(2rem,4vw,3.5rem)",
                textShadow: "0 0 40px rgba(139,92,246,0.3)",
                letterSpacing: "0.04em",
              }}
            >
              {movie.title}
            </h1>

            {movie.tagline && (
              <p className="text-purple-400/70 italic text-sm mb-4">
                "{movie.tagline}"
              </p>
            )}

            <div className="flex items-center flex-wrap gap-3 mb-5 text-sm text-gray-400">
              {movie.vote_average > 0 && (
                <div className="star-rating">
                  <Star
                    size={12}
                    fill="currentColor"
                    className="text-yellow-400"
                  />
                  <span className="text-white font-bold">
                    {movie.vote_average.toFixed(1)}
                  </span>
                  <span className="text-gray-500 text-xs">
                    ({movie.vote_count?.toLocaleString()})
                  </span>
                </div>
              )}

              {runtime && (
                <span className="flex items-center gap-1.5 badge badge-blue">
                  <Clock size={11} />
                  {runtime}
                </span>
              )}

              {year && (
                <span className="flex items-center gap-1.5 badge badge-blue">
                  <Calendar size={11} />
                  {year}
                </span>
              )}

              {movie.status && (
                <span
                  className="badge"
                  style={{
                    background:
                      movie.status === "Released"
                        ? "rgba(34,197,94,0.1)"
                        : "rgba(245,158,11,0.1)",
                    color:
                      movie.status === "Released" ? "#4ade80" : "#fbbf24",
                    border: `1px solid ${
                      movie.status === "Released"
                        ? "rgba(34,197,94,0.3)"
                        : "rgba(245,158,11,0.3)"
                    }`,
                  }}
                >
                  {movie.status}
                </span>
              )}
            </div>

            <p
              className="text-gray-300 leading-relaxed mb-6 text-[15px]"
              style={{ maxWidth: 600 }}
            >
              {movie.overview}
            </p>

            {directors.length > 0 && (
              <p className="text-sm mb-2">
                <span className="text-gray-600">Director: </span>
                <span className="text-white font-medium">
                  {directors.map((d) => d.name).join(", ")}
                </span>
              </p>
            )}

            {writers.length > 0 && (
              <p className="text-sm mb-6">
                <span className="text-gray-600">Writers: </span>
                <span className="text-white font-medium">
                  {writers.map((w) => w.name).join(", ")}
                </span>
              </p>
            )}

            <div className="flex items-center gap-3 flex-wrap">
              <Link
                href={`/watch/movie/${id}`}
                className="btn-primary"
              >
                <Play size={17} fill="white" />
                Watch Now
              </Link>

              <WatchlistButton
                id={id}
                mediaType="movie"
                title={movie.title}
                posterPath={movie.poster_path}
              />

              {trailer && (
                <a
                  href={`https://www.youtube.com/watch?v=${trailer.key}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost"
                >
                  <Film size={16} />
                  Trailer
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            {
              icon: <Globe size={14} />,
              label: "Language",
              value: movie.original_language?.toUpperCase(),
            },
            {
              icon: <DollarSign size={14} />,
              label: "Budget",
              value: movie.budget
                ? `$${(movie.budget / 1e6).toFixed(0)}M`
                : "N/A",
            },
            {
              icon: <DollarSign size={14} />,
              label: "Revenue",
              value: movie.revenue
                ? `$${(movie.revenue / 1e6).toFixed(0)}M`
                : "N/A",
            },
            {
              icon: <Star size={14} />,
              label: "Popularity",
              value: Math.round(movie.popularity).toLocaleString(),
            },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-2xl p-4"
              style={{
                background: "rgba(139,92,246,0.06)",
                border: "1px solid rgba(139,92,246,0.15)",
              }}
            >
              <div className="flex items-center gap-2 text-purple-400 text-xs mb-2">
                {s.icon}
                {s.label}
              </div>

              <div className="text-white font-bold">{s.value}</div>
            </div>
          ))}
        </div>

        {/* Cast */}
        {credits.cast.length > 0 && (
          <section className="mt-10">
            <div className="flex items-center gap-3 mb-5">
              <div
                className="w-1 h-5 rounded-full"
                style={{
                  background:
                    "linear-gradient(to bottom,#8b5cf6,#06b6d4)",
                }}
              />

              <h2 className="font-display text-xl tracking-widest grad-brand">
                CAST
              </h2>
            </div>

            <div className="flex gap-3 overflow-x-auto no-scroll pb-2">
              {credits.cast.slice(0, 20).map((p) => (
                <div
                  key={p.id}
                  className="flex-shrink-0 w-[82px] text-center"
                >
                  <div
                    className="w-16 h-16 rounded-full overflow-hidden mx-auto mb-2"
                    style={{
                      border: "2px solid rgba(139,92,246,0.3)",
                      boxShadow: "0 0 12px rgba(139,92,246,0.1)",
                    }}
                  >
                    <Image
                      src={profileUrl(p.profile_path)}
                      alt={p.name}
                      width={64}
                      height={64}
                      className="object-cover w-full h-full"
                      unoptimized
                    />
                  </div>

                  <p className="text-[11px] font-semibold text-white lc2 leading-tight">
                    {p.name}
                  </p>

                  <p className="text-[10px] text-gray-600 lc1 mt-0.5">
                    {p.character}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Recommendations */}
        {recommendedMovies.length > 0 && (
          <div className="mt-6">
            <MediaRow
              title="Recommended for You"
              items={recommendedMovies.map((m) => ({
                id: m.id,
                title: m.title,
                posterPath: m.poster_path,
                rating: m.vote_average,
                year: m.release_date?.split("-")[0],
                mediaType: "movie" as const,
              }))}
            />
          </div>
        )}
      </div>
    </div>
  );
}
