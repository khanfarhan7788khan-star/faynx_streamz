import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Play, Star, Clock, Calendar, Film, Tv2, Users } from "lucide-react";
import { tmdb, backdropUrl, posterUrl, profileUrl } from "@/lib/tmdb";
import MediaRow from "@/components/MediaRow";
import SeasonAccordion from "@/components/SeasonAccordion";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  try {
    const { id } = await params;
    const s = await tmdb.tv.details(Number(id));
    return { title: s.name };
  } catch {
    return { title: "TV Show" };
  }
}

export default async function TVDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: idParam } = await params;
  const id = Number(idParam);

  if (isNaN(id)) notFound();

  const [show, credits, videos, recs] = await Promise.all([
    tmdb.tv.details(id),
    tmdb.tv.credits(id),
    tmdb.tv.videos(id),
    tmdb.tv.recommendations(id),
  ]);

  const trailer = videos.results.find(
    (v) => v.type === "Trailer" && v.site === "YouTube"
  );

  const year = show.first_air_date?.split("-")[0];

  const runtime = show.episode_run_time?.[0]
    ? `~${show.episode_run_time[0]}m/ep`
    : null;

  const mainS = (show.seasons || []).filter((s) => s.season_number > 0);
  const specials = (show.seasons || []).filter((s) => s.season_number === 0);
  const firstSeason = mainS[0];
  const firstEpisode = firstSeason?.episode_count ? 1 : null;

  return (
    <div className="min-h-screen">
      <div className="relative h-[60vh] min-h-[420px]">
        <Image
          src={backdropUrl(show.backdrop_path, "original")}
          alt={show.name}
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
                src={posterUrl(show.poster_path, "w500")}
                alt={show.name}
                width={220}
                height={330}
                className="w-full"
                unoptimized
              />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="badge badge-blue">TV Series</span>
              {show.genres?.map((g) => (
                <span key={g.id} className="badge badge-brand">
                  {g.name}
                </span>
              ))}
            </div>

            <h1
              className="font-['Orbitron'] tracking-wider text-white mb-2 break-words"
              style={{
                fontSize: "clamp(2rem,4vw,3.5rem)",
                textShadow: "0 0 40px rgba(229,9,20,0.22)",
                letterSpacing: "0.04em",
              }}
            >
              {show.name}
            </h1>

            {show.tagline && (
              <p className="text-red-300/70 italic text-sm mb-4">
                "{show.tagline}"
              </p>
            )}

            <div className="flex items-center flex-wrap gap-3 mb-5 text-sm text-gray-400">
              {show.vote_average > 0 && (
                <div className="star-rating">
                  <Star
                    size={12}
                    fill="currentColor"
                    className="text-yellow-400"
                  />
                  <span className="text-white font-bold">
                    {show.vote_average.toFixed(1)}
                  </span>
                </div>
              )}

              {runtime && (
                <span className="badge badge-blue">
                  <Clock size={11} />
                  {runtime}
                </span>
              )}

              {year && (
                <span className="badge badge-blue">
                  <Calendar size={11} />
                  {year}
                </span>
              )}

              {show.number_of_seasons && (
                <span className="badge badge-brand">
                  <Tv2 size={11} />
                  {show.number_of_seasons} Season
                  {show.number_of_seasons > 1 ? "s" : ""}
                </span>
              )}

              {show.status && (
                <span
                  className="badge"
                  style={{
                    background:
                      show.status === "Returning Series"
                        ? "rgba(34,197,94,0.1)"
                        : "rgba(239,68,68,0.1)",
                    color:
                      show.status === "Returning Series"
                        ? "#4ade80"
                        : "#f87171",
                    border: `1px solid ${
                      show.status === "Returning Series"
                        ? "rgba(34,197,94,0.3)"
                        : "rgba(239,68,68,0.3)"
                    }`,
                  }}
                >
                  {show.status}
                </span>
              )}
            </div>

            <p
              className="text-gray-300 leading-relaxed mb-6 text-[15px]"
              style={{ maxWidth: 600 }}
            >
              {show.overview}
            </p>

            {show.created_by && show.created_by.length > 0 && (
              <p className="text-sm mb-2">
                <span className="text-gray-600">Created by: </span>
                <span className="text-white font-medium">
                  {show.created_by.map((c) => c.name).join(", ")}
                </span>
              </p>
            )}

            {show.networks && show.networks.length > 0 && (
              <p className="text-sm mb-6">
                <span className="text-gray-600">Network: </span>
                <span className="text-white font-medium">
                  {show.networks.map((n) => n.name).join(", ")}
                </span>
              </p>
            )}

            <div className="flex items-center gap-3 flex-wrap">
              <Link
                href={firstSeason && firstEpisode ? `/watch/tv/${id}/${firstSeason.season_number}/${firstEpisode}` : `#seasons`}
                className="btn-primary"
              >
                <Play size={17} fill="white" />
                {firstSeason && firstEpisode ? `Watch S${firstSeason.season_number}E${firstEpisode}` : "Choose Episode"}
              </Link>

              {firstSeason && firstEpisode && <Link href={`/watch-party?mediaType=tv&tmdbId=${id}&season=${firstSeason.season_number}&episode=${firstEpisode}&title=${encodeURIComponent(show.name)}`} className="btn-ghost"><Users size={16} /> Watch with friends</Link>}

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

        {[...mainS, ...specials].length > 0 && (
          <section id="seasons" className="mt-12">
            <div className="flex items-center gap-3 mb-5">
              <div
                className="w-1 h-5 rounded-full"
                style={{
                  background: "linear-gradient(to bottom,#8b5cf6,#06b6d4)",
                }}
              />
              <h2 className="font-['Orbitron'] text-xl tracking-widest grad-brand">
                SEASONS & EPISODES
              </h2>
            </div>
            <div className="space-y-3">
              {[...mainS, ...specials].map((s) => (
                <SeasonAccordion key={s.id} showId={id} season={s} />
              ))}
            </div>
          </section>
        )}

        {credits.cast.length > 0 && (
          <section className="mt-10">
            <div className="flex items-center gap-3 mb-5">
              <div
                className="w-1 h-5 rounded-full"
                style={{
                  background: "linear-gradient(to bottom,#8b5cf6,#06b6d4)",
                }}
              />
              <h2 className="font-['Orbitron'] text-xl tracking-widest grad-brand">
                CAST
              </h2>
            </div>
            <div className="flex gap-3 overflow-x-auto no-scroll pb-2">
              {credits.cast.slice(0, 20).map((p) => (
                <div key={p.id} className="flex-shrink-0 w-[82px] text-center">
                  <div
                    className="w-16 h-16 rounded-full overflow-hidden mx-auto mb-2"
                    style={{
                      border: "2px solid rgba(139,92,246,0.3)",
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

        {recs.results.length > 0 && (
          <div className="mt-6">
            <MediaRow
              title="More Like This"
              items={recs.results.slice(0, 20).map((m: any) => ({
                id: m.id,
                title: m.name,
                posterPath: m.poster_path,
                rating: m.vote_average,
                year: m.first_air_date?.split("-")[0],
                mediaType: "tv" as const,
              }))}
            />
          </div>
        )}
      </div>
    </div>
  );
}
