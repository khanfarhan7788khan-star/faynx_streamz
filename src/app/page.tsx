import { tmdb } from "@/lib/tmdb";
import HeroBanner from "@/components/HeroBanner";
import MediaRow from "@/components/MediaRow";
import GenreBrowse from "@/components/GenreBrowse";
import ContinueWatching from "@/components/ContinueWatching";
import AdBanner from "@/components/AdBanner";
import RewardAdCard from "@/components/RewardAdCard";

const emptyPage = { page: 1, results: [], total_pages: 0, total_results: 0 };

function withFallback<T>(request: Promise<T>, fallback: T): Promise<T> {
  return request.catch(() => fallback);
}

const row = (item: any, mt: "movie"|"tv") => ({
  id: item.id, title: item.title || item.name,
  posterPath: item.poster_path, rating: item.vote_average,
  year: (item.release_date || item.first_air_date)?.split("-")[0], mediaType: mt,
});

export default async function Home() {
  const [tM, tTV, pM, trM, npM, upM, pTV, trTV, onA, genres] = await Promise.all([
    withFallback(tmdb.movies.trending(), emptyPage),
    withFallback(tmdb.tv.trending(), emptyPage),
    withFallback(tmdb.movies.popular(), emptyPage),
    withFallback(tmdb.movies.topRated(), emptyPage),
    withFallback(tmdb.movies.nowPlaying(), emptyPage),
    withFallback(tmdb.movies.upcoming(), emptyPage),
    withFallback(tmdb.tv.popular(), emptyPage),
    withFallback(tmdb.tv.topRated(), emptyPage),
    withFallback(tmdb.tv.onAir(), emptyPage),
    withFallback(tmdb.genres.movies(), { genres: [] }),
  ]);

  const hasCatalogData = [tM, tTV, pM, trM, npM, upM, pTV, trTV, onA]
    .some((response) => response.results.length > 0) || genres.genres.length > 0;

  const heroItems = [
    ...tM.results.slice(0, 4),
    ...tTV.results.slice(0, 3),
  ].sort(() => Math.random() - 0.5).slice(0, 7);

  return (
    <div className="pt-16">
      <RewardAdCard />
      <HeroBanner items={heroItems} />
      <div className="max-w-7xl mx-auto -mt-6 relative" style={{ zIndex: 10 }}>
        <ContinueWatching />

        {!hasCatalogData && (
          <p role="status" className="mx-4 my-6 rounded-xl border border-white/10 bg-white/[.03] p-4 text-center text-sm text-gray-400 sm:mx-6">
            The catalog is temporarily unavailable. Please try again shortly.
          </p>
        )}

        {/* Ad banner */}
        <div className="px-4 sm:px-6 py-2">
          <AdBanner slot="top" />
        </div>

        <MediaRow title="🔥 Trending Movies"  items={tM.results.slice(0,20).map(m=>row(m,"movie"))}  viewAllHref="/movies?filter=trending"   showRank cardSize="lg"/>
        <MediaRow title="📺 Trending TV Shows" items={tTV.results.slice(0,20).map(m=>row(m,"tv"))}    viewAllHref="/tv?filter=trending"        showRank cardSize="lg"/>
        <MediaRow title="🎬 Popular Movies"    items={pM.results.slice(0,20).map(m=>row(m,"movie"))}  viewAllHref="/movies?filter=popular"/>
        <MediaRow title="⭐ Top Rated Movies"  items={trM.results.slice(0,20).map(m=>row(m,"movie"))} viewAllHref="/movies?filter=top_rated"/>

        {/* Mid-page ad */}
        <div className="px-4 sm:px-6 py-2">
          <AdBanner slot="bottom" />
        </div>

        <MediaRow title="🎭 Now Playing"       items={npM.results.slice(0,20).map(m=>row(m,"movie"))} viewAllHref="/movies?filter=now_playing"/>
        <MediaRow title="🔜 Coming Soon"       items={upM.results.slice(0,20).map(m=>row(m,"movie"))} viewAllHref="/movies?filter=upcoming"/>
        <MediaRow title="📡 Popular TV Shows"  items={pTV.results.slice(0,20).map(m=>row(m,"tv"))}    viewAllHref="/tv?filter=popular"/>
        <MediaRow title="🏆 Top Rated TV"      items={trTV.results.slice(0,20).map(m=>row(m,"tv"))}   viewAllHref="/tv?filter=top_rated"/>
        <MediaRow title="📻 On Air Now"        items={onA.results.slice(0,20).map(m=>row(m,"tv"))}    viewAllHref="/tv?filter=on_air"/>
        <GenreBrowse genres={genres.genres} />
      </div>
    </div>
  );
}
