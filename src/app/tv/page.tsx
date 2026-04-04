import { tmdb } from "@/lib/tmdb";
import BrowsePage from "@/components/BrowsePage";

export async function generateMetadata({ searchParams }: { searchParams: { filter?:string } }) {
  const labels: Record<string,string> = { popular:"Popular", top_rated:"Top Rated", on_air:"On Air", trending:"Trending" };
  return { title: `${labels[searchParams.filter||"popular"]||"Popular"} TV Shows` };
}

export default async function TVPage({ searchParams }: { searchParams: { filter?:string; page?:string } }) {
  const filter = searchParams.filter || "popular";
  const page = Number(searchParams.page) || 1;

  let data: any;
  let title: string;

  switch (filter) {
    case "top_rated": data = await tmdb.tv.topRated(page); title = "Top Rated TV Shows"; break;
    case "on_air": data = await tmdb.tv.onAir(page); title = "Currently On Air"; break;
    case "trending": data = await tmdb.tv.trending(); title = "Trending TV Shows"; break;
    default: data = await tmdb.tv.popular(page); title = "Popular TV Shows";
  }

  const items = data.results.map((m: any) => ({
    id: m.id, title: m.name, posterPath: m.poster_path,
    rating: m.vote_average, year: m.first_air_date?.split("-")[0], mediaType: "tv" as const,
  }));

  return (
    <BrowsePage title={title} items={items} currentPage={page}
      totalPages={Math.min(data.total_pages||1, 20)} baseHref={`/tv?filter=${filter}`}
      filterOptions={[
        { label:"Popular", href:"/tv?filter=popular" },
        { label:"Top Rated", href:"/tv?filter=top_rated" },
        { label:"On Air", href:"/tv?filter=on_air" },
        { label:"Trending", href:"/tv?filter=trending" },
      ]}
      activeFilter={filter}/>
  );
}
