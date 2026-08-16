import { tmdb } from "@/lib/tmdb";
import HeroBanner from "@/components/HeroBanner";
import MediaRow from "@/components/MediaRow";
import GenreBrowse from "@/components/GenreBrowse";

function toRow(item: any, mediaType: "movie" | "tv") {
  return {
    id: item.id,
    title: item.title || item.name,
    posterPath: item.poster_path,
    rating: item.vote_average,
    year: (item.release_date || item.first_air_date)?.split("-")[0],
    mediaType,
  };
}

export default async function HomePage() {
  const [
    trendM,
    trendTV,
    popM,
    topM,
    nowP,
    upcom,
    popTV,
    topTV,
    onAir,
    genres,
  ] = await Promise.all([
    tmdb.movies.trending(),
    tmdb.tv.trending(),
    tmdb.movies.popular(),
    tmdb.movies.topRated(),
    tmdb.movies.nowPlaying(),
    tmdb.movies.upcoming(),
    tmdb.tv.popular(),
    tmdb.tv.topRated(),
    tmdb.tv.onAir(),
    tmdb.genres.movies(),
  ]);

  const heroItems = [
    ...trendM.results.slice(0, 4),
    ...trendTV.results.slice(0, 3),
  ]
    .sort(() => Math.random() - 0.5)
    .slice(0, 7);

  return (
    <div>
      <HeroBanner items={heroItems} />

      <div className="max-w-7xl mx-auto -mt-4 relative z-10">
        <MediaRow
          title="🔥 Trending Movies"
          items={trendM.results
            .slice(0, 20)
            .map((m: any) => toRow(m, "movie"))}
          viewAllHref="/movies?filter=trending"
          showRank
          cardSize="lg"
        />

        <MediaRow
          title="📺 Trending TV Shows"
          items={trendTV.results
            .slice(0, 20)
            .map((m: any) => toRow(m, "tv"))}
          viewAllHref="/tv?filter=trending"
          showRank
          cardSize="lg"
        />

        <MediaRow
          title="🎬 Popular Movies"
          items={popM.results
            .slice(0, 20)
            .map((m: any) => toRow(m, "movie"))}
          viewAllHref="/movies?filter=popular"
        />

        <MediaRow
          title="⭐ Top Rated Movies"
          items={topM.results
            .slice(0, 20)
            .map((m: any) => toRow(m, "movie"))}
          viewAllHref="/movies?filter=top_rated"
        />

        <MediaRow
          title="🎭 Now Playing"
          items={nowP.results
            .slice(0, 20)
            .map((m: any) => toRow(m, "movie"))}
          viewAllHref="/movies?filter=now_playing"
        />

        <MediaRow
          title="🔜 Upcoming Movies"
          items={upcom.results
            .slice(0, 20)
            .map((m: any) => toRow(m, "movie"))}
          viewAllHref="/movies?filter=upcoming"
        />

        <MediaRow
          title="📡 Popular TV Shows"
          items={popTV.results
            .slice(0, 20)
            .map((m: any) => toRow(m, "tv"))}
          viewAllHref="/tv?filter=popular"
        />

        <MediaRow
          title="🏆 Top Rated TV Shows"
          items={topTV.results
            .slice(0, 20)
            .map((m: any) => toRow(m, "tv"))}
          viewAllHref="/tv?filter=top_rated"
        />

        <MediaRow
          title="📻 Currently On Air"
          items={onAir.results
            .slice(0, 20)
            .map((m: any) => toRow(m, "tv"))}
          viewAllHref="/tv?filter=on_air"
        />

        <GenreBrowse genres={genres.genres} />
      </div>
    </div>
  );
}