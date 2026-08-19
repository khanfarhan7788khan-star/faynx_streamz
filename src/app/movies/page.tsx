import { tmdb } from "@/lib/tmdb";
import BrowsePage from "@/components/BrowsePage";
export default async function MoviesPage({ searchParams }: { searchParams: any }) {
  const filter = searchParams.filter || "popular";
  const page = Number(searchParams.page) || 1;
  const gId = searchParams.genre ? Number(searchParams.genre) : undefined;
  const gName = searchParams.genreName || "Genre";
  let data: any, title = "Popular Movies";
  try {
    if (gId)                         { data = await tmdb.movies.byGenre(gId, page); title = `${gName} Movies`; }
    else if (filter === "top_rated") { data = await tmdb.movies.topRated(page);     title = "Top Rated Movies"; }
    else if (filter === "now_playing"){ data = await tmdb.movies.nowPlaying(page);  title = "Now Playing"; }
    else if (filter === "upcoming")  { data = await tmdb.movies.upcoming(page);     title = "Upcoming Movies"; }
    else if (filter === "trending")  { data = await tmdb.movies.trending();          title = "Trending Movies"; }
    else                             { data = await tmdb.movies.popular(page);       title = "Popular Movies"; }
  } catch { data = { results: [], total_pages: 1 }; }
  const items = (data.results || []).map((m: any) => ({ id:m.id, title:m.title, posterPath:m.poster_path, rating:m.vote_average, year:m.release_date?.split("-")[0], mediaType:"movie" as const }));
  const base = gId ? `/movies?filter=genre&genre=${gId}&genreName=${encodeURIComponent(gName)}` : `/movies?filter=${encodeURIComponent(filter)}`;
  return <BrowsePage title={title} items={items} currentPage={page} totalPages={Math.min(data.total_pages||1,20)} baseHref={base}
    filters={[
      {label:"Popular",     href:"/movies?filter=popular",     active:filter==="popular"&&!gId},
      {label:"Top Rated",   href:"/movies?filter=top_rated",   active:filter==="top_rated"},
      {label:"Now Playing", href:"/movies?filter=now_playing", active:filter==="now_playing"},
      {label:"Upcoming",    href:"/movies?filter=upcoming",    active:filter==="upcoming"},
      {label:"Trending",    href:"/movies?filter=trending",    active:filter==="trending"},
    ]} />;
}
