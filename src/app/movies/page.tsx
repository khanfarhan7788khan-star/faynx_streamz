import { tmdb } from "@/lib/tmdb";
import BrowsePage from "@/components/BrowsePage";

export async function generateMetadata({ searchParams }: { searchParams: { filter?:string; genreName?:string } }) {
  const label = searchParams.genreName || searchParams.filter || "Popular";
  return { title: `${label} Movies` };
}

export default async function MoviesPage({ searchParams }: { searchParams: { filter?:string; genre?:string; genreName?:string; page?:string } }) {
  const filter = searchParams.filter || "popular";
  const genreId = searchParams.genre ? Number(searchParams.genre) : undefined;
  const genreName = searchParams.genreName;
  const page = Number(searchParams.page) || 1;

  let data: any;
  let title: string;

  if (genreId) {
    data = await tmdb.movies.byGenre(genreId, page);
    title = `${genreName || "Genre"} Movies`;
  } else {
    switch (filter) {
      case "top_rated": data = await tmdb.movies.topRated(page); title = "Top Rated Movies"; break;
      case "now_playing": data = await tmdb.movies.nowPlaying(page); title = "Now Playing"; break;
      case "upcoming": data = await tmdb.movies.upcoming(page); title = "Upcoming Movies"; break;
      case "trending": data = await tmdb.movies.trending(); title = "Trending Movies"; break;
      default: data = await tmdb.movies.popular(page); title = "Popular Movies";
    }
  }

  const items = data.results.map((m: any) => ({
    id: m.id, title: m.title, posterPath: m.poster_path,
    rating: m.vote_average, year: m.release_date?.split("-")[0], mediaType: "movie" as const,
  }));

  const baseHref = genreId
    ? `/movies?filter=genre&genre=${genreId}&genreName=${genreName}`
    : `/movies?filter=${filter}`;

  return (
    <BrowsePage title={title} items={items} currentPage={page}
      totalPages={Math.min(data.total_pages||1, 20)} baseHref={baseHref}
      filterOptions={[
        { label:"Popular", href:"/movies?filter=popular" },
        { label:"Top Rated", href:"/movies?filter=top_rated" },
        { label:"Now Playing", href:"/movies?filter=now_playing" },
        { label:"Upcoming", href:"/movies?filter=upcoming" },
        { label:"Trending", href:"/movies?filter=trending" },
      ]}
      activeFilter={filter}/>
  );
}
