import type { TMDBMovie,TMDBTVShow,TMDBSeason,TMDBCredits,TMDBVideo,TMDBPaginatedResponse,SearchResult,TMDBGenre } from "@/types";

const KEY  = process.env.NEXT_PUBLIC_TMDB_API_KEY || "";
const BASE = "https://api.themoviedb.org/3";
export const IMG = "https://image.tmdb.org/t/p";

async function get<T>(path:string, params:Record<string,string>={}):Promise<T> {
  if(!KEY || KEY==="your_tmdb_api_key_here") throw new Error("TMDB_KEY_MISSING");
  const url = new URL(`${BASE}${path}`);
  url.searchParams.set("api_key", KEY);
  Object.entries(params).forEach(([k,v])=>url.searchParams.set(k,v));
  const r = await fetch(url.toString(), { next:{revalidate:3600}, signal:AbortSignal.timeout(10000) });
  if(!r.ok) throw new Error(`TMDB ${r.status}`);
  return r.json();
}

export const posterUrl   = (p:string|null,s="w342") => p?`${IMG}/${s}${p}`:"/ph.png";
export const backdropUrl = (p:string|null,s="w1280")=> p?`${IMG}/${s}${p}`:"/ph-bd.png";
export const profileUrl  = (p:string|null)           => p?`${IMG}/w185${p}`:"/ph-pf.png";

export const tmdb = {
  movies:{
    trending:()=>get<TMDBPaginatedResponse<TMDBMovie>>("/trending/movie/week"),
    popular:(p=1)=>get<TMDBPaginatedResponse<TMDBMovie>>("/movie/popular",{page:String(p)}),
    topRated:(p=1)=>get<TMDBPaginatedResponse<TMDBMovie>>("/movie/top_rated",{page:String(p)}),
    nowPlaying:(p=1)=>get<TMDBPaginatedResponse<TMDBMovie>>("/movie/now_playing",{page:String(p)}),
    upcoming:(p=1)=>get<TMDBPaginatedResponse<TMDBMovie>>("/movie/upcoming",{page:String(p)}),
    details:(id:number)=>get<TMDBMovie>(`/movie/${id}`),
    credits:(id:number)=>get<TMDBCredits>(`/movie/${id}/credits`),
    videos:(id:number)=>get<{results:TMDBVideo[]}>(`/movie/${id}/videos`),
    recommendations:(id:number)=>get<TMDBPaginatedResponse<TMDBMovie>>(`/movie/${id}/recommendations`),
    byGenre:(g:number,p=1)=>get<TMDBPaginatedResponse<TMDBMovie>>("/discover/movie",{with_genres:String(g),page:String(p),sort_by:"popularity.desc"}),
  },
  tv:{
    trending:()=>get<TMDBPaginatedResponse<TMDBTVShow>>("/trending/tv/week"),
    popular:(p=1)=>get<TMDBPaginatedResponse<TMDBTVShow>>("/tv/popular",{page:String(p)}),
    topRated:(p=1)=>get<TMDBPaginatedResponse<TMDBTVShow>>("/tv/top_rated",{page:String(p)}),
    onAir:(p=1)=>get<TMDBPaginatedResponse<TMDBTVShow>>("/tv/on_the_air",{page:String(p)}),
    details:(id:number)=>get<TMDBTVShow>(`/tv/${id}`),
    credits:(id:number)=>get<TMDBCredits>(`/tv/${id}/credits`),
    videos:(id:number)=>get<{results:TMDBVideo[]}>(`/tv/${id}/videos`),
    season:(id:number,s:number)=>get<TMDBSeason>(`/tv/${id}/season/${s}`),
    recommendations:(id:number)=>get<TMDBPaginatedResponse<TMDBTVShow>>(`/tv/${id}/recommendations`),
    byGenre:(g:number,p=1)=>get<TMDBPaginatedResponse<TMDBTVShow>>("/discover/tv",{with_genres:String(g),page:String(p),sort_by:"popularity.desc"}),
  },
  genres:{ movies:()=>get<{genres:TMDBGenre[]}>("/genre/movie/list"),tv:()=>get<{genres:TMDBGenre[]}>("/genre/tv/list") },
  search:{ multi:(q:string,p=1)=>get<TMDBPaginatedResponse<SearchResult>>("/search/multi",{query:q,page:String(p),include_adult:"false"}) },
};
