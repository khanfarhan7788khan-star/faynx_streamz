import { tmdb } from "@/lib/tmdb";
import BrowsePage from "@/components/BrowsePage";
export default async function TVPage({ searchParams }: { searchParams: any }) {
  const filter = searchParams.filter || "popular";
  const page = Number(searchParams.page) || 1;
  let data: any, title = "Popular TV Shows";
  try {
    if (filter === "top_rated") { data = await tmdb.tv.topRated(page); title = "Top Rated TV Shows"; }
    else if (filter === "on_air")   { data = await tmdb.tv.onAir(page);  title = "On Air Now"; }
    else if (filter === "trending") { data = await tmdb.tv.trending();    title = "Trending TV Shows"; }
    else                            { data = await tmdb.tv.popular(page); title = "Popular TV Shows"; }
  } catch { data = { results: [], total_pages: 1 }; }
  const items = (data.results || []).map((m: any) => ({ id:m.id, title:m.name, posterPath:m.poster_path, rating:m.vote_average, year:m.first_air_date?.split("-")[0], mediaType:"tv" as const }));
  return <BrowsePage title={title} items={items} currentPage={page} totalPages={Math.min(data.total_pages||1,20)} baseHref={`/tv?filter=${filter}`}
    filters={[
      {label:"Popular",  href:"/tv?filter=popular",  active:filter==="popular"},
      {label:"Top Rated",href:"/tv?filter=top_rated", active:filter==="top_rated"},
      {label:"On Air",   href:"/tv?filter=on_air",    active:filter==="on_air"},
      {label:"Trending", href:"/tv?filter=trending",  active:filter==="trending"},
    ]} />;
}
