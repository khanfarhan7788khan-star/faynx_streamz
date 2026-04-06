import { tmdb } from "@/lib/tmdb";
import HeroBanner from "@/components/HeroBanner";
import MediaRow from "@/components/MediaRow";
import GenreBrowse from "@/components/GenreBrowse";

function toRow(item: any, mediaType: "movie"|"tv") {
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
  const [trendM, trendTV, popM, topM, nowP, upcom, popTV, topTV, onAir, genres] = await Promise.all([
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
  ].sort(() => Math.random() - 0.5).slice(0, 7);

  return (
  <div>
   <HeroBanner items={heroItems} />

<div className="max-w-5xl mx-auto px-4 py-6 text-gray-300">
  <h1>Faynx - Watch Movies & Streaming Platform</h1>
  <p>
    Faynx is an online streaming platform where you can watch movies and TV shows.
  </p>
</div>

    {/* ✅ SEO CONTENT (CORRECT POSITION) */}
    <div className="max-w-5xl mx-auto px-4 py-6 text-gray-300">
      <h1 className="text-3xl font-bold mb-3">
        Faynx - Watch Movies & Streaming Platform
      </h1>

      <p className="mb-4">
        Faynx is an online streaming platform where you can watch movies,
        TV shows, and trending content anytime. Explore popular, top-rated,
        and latest entertainment all in one place.
      </p>

      <h2 className="text-xl font-semibold mt-4 mb-2">
        Watch Movies Online on Faynx
      </h2>

      <p>
        Discover trending movies, web series, and TV shows. Faynx helps you
        find the best entertainment content easily and stream online anytime.
      </p>
    </div>

    <div className="max-w-7xl mx-auto -mt-4 relative z-10">
      <MediaRow title="🔥 Trending Movies" items={trendM.results.slice(0,20).map(m=>toRow(m,"movie"))} viewAllHref="/movies?filter=trending" showRank cardSize="lg"/>
      <MediaRow title="📺 Trending TV Shows" items={trendTV.results.slice(0,20).map(m=>toRow(m,"tv"))} viewAllHref="/tv?filter=trending" showRank cardSize="lg"/>
      <MediaRow title="🎬 Popular Movies" items={popM.results.slice(0,20).map(m=>toRow(m,"movie"))} viewAllHref="/movies?filter=popular"/>
      <MediaRow title="⭐ Top Rated Movies" items={topM.results.slice(0,20).map(m=>toRow(m,"movie"))} viewAllHref="/movies?filter=top_rated"/>
      <MediaRow title="🎭 Now Playing" items={nowP.results.slice(0,20).map(m=>toRow(m,"movie"))} viewAllHref="/movies?filter=now_playing"/>
      <MediaRow title="🔜 Upcoming Movies" items={upcom.results.slice(0,20).map(m=>toRow(m,"movie"))} viewAllHref="/movies?filter=upcoming"/>
      <MediaRow title="📡 Popular TV Shows" items={popTV.results.slice(0,20).map(m=>toRow(m,"tv"))} viewAllHref="/tv?filter=popular"/>
      <MediaRow title="🏆 Top Rated TV Shows" items={topTV.results.slice(0,20).map(m=>toRow(m,"tv"))} viewAllHref="/tv?filter=top_rated"/>
      <MediaRow title="📻 Currently On Air" items={onAir.results.slice(0,20).map(m=>toRow(m,"tv"))} viewAllHref="/tv?filter=on_air"/>
      <GenreBrowse genres={genres.genres} />
    </div>
  </div>
);
}