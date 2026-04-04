import { tmdb } from "@/lib/tmdb";
import SearchClient from "@/components/SearchClient";

export const metadata = { title: "Search" };

export default async function SearchPage({ searchParams }: { searchParams: { q?:string; page?:string } }) {
  const query = searchParams.q || "";
  const page = Number(searchParams.page) || 1;
  let results = null, totalPages = 0, totalResults = 0;

  if (query.trim()) {
    const data = await tmdb.search.multi(query, page);
    results = data.results.filter(r => r.media_type === "movie" || r.media_type === "tv");
    totalPages = data.total_pages;
    totalResults = data.total_results;
  }

  return <SearchClient query={query} page={page} results={results} totalPages={totalPages} totalResults={totalResults}/>;
}
