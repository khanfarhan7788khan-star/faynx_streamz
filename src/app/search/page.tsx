import { tmdb } from "@/lib/tmdb";
import SearchClient from "@/components/SearchClient";
export const metadata = { title: "Search" };
export default async function SearchPage({ searchParams }: { searchParams: any }) {
  const q = searchParams.q || ""; const page = Number(searchParams.page) || 1;
  let results = null, tp = 0, tr = 0;
  if (q.trim()) { try { const d = await tmdb.search.multi(q, page); results = d.results.filter((r: any) => r.media_type==="movie"||r.media_type==="tv"); tp = d.total_pages; tr = d.total_results; } catch {} }
  return <SearchClient query={q} page={page} results={results} totalPages={tp} totalResults={tr} />;
}
