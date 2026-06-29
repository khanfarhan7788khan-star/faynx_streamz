import type { TMDBMovie, TMDBTVShow, TMDBSeason, TMDBCredits, TMDBVideo, TMDBPaginatedResponse, SearchResult, TMDBGenre } from "@/types";

const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY || "";
const BASE_URL = "https://api.themoviedb.org/3";
export const IMAGE_BASE = "https://image.tmdb.org/t/p";
export const EMBED_BASE = process.env.NEXT_PUBLIC_EMBED_BASE || "https://web.nxsha.space/watch";

async function fetchTMDB<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.set("api_key", API_KEY);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url.toString(), { next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`);
  return res.json();
}

export const posterUrl = (path: string | null, size = "w342") =>
  path ? `${IMAGE_BASE}/${size}${path}` : "/placeholder.png";
export const backdropUrl = (path: string | null, size = "w1280") =>
  path ? `${IMAGE_BASE}/${size}${path}` : "/placeholder-backdrop.png";
export const profileUrl = (path: string | null) =>
  path ? `${IMAGE_BASE}/w185${path}` : "/placeholder-profile.png";
export const movieEmbedUrl = (id: number) => `${EMBED_BASE}/movie/${id}`;
export const tvEmbedUrl = (id: number, season: number, episode: number) =>
  `${EMBED_BASE}/tv/${id}/${season}/${episode}`;

export const tmdb = {
  movies: {
    trending: () => fetchTMDB<TMDBPaginatedResponse<TMDBMovie>>("/trending/movie/week"),
    popular: (page = 1) => fetchTMDB<TMDBPaginatedResponse<TMDBMovie>>("/movie/popular", { page: String(page) }),
    topRated: (page = 1) => fetchTMDB<TMDBPaginatedResponse<TMDBMovie>>("/movie/top_rated", { page: String(page) }),
    nowPlaying: (page = 1) => fetchTMDB<TMDBPaginatedResponse<TMDBMovie>>("/movie/now_playing", { page: String(page) }),
    upcoming: (page = 1) => fetchTMDB<TMDBPaginatedResponse<TMDBMovie>>("/movie/upcoming", { page: String(page) }),
    details: (id: number) => fetchTMDB<TMDBMovie>(`/movie/${id}`),
    credits: (id: number) => fetchTMDB<TMDBCredits>(`/movie/${id}/credits`),
    videos: (id: number) => fetchTMDB<{ results: TMDBVideo[] }>(`/movie/${id}/videos`),
    recommendations: (id: number) => fetchTMDB<TMDBPaginatedResponse<TMDBMovie>>(`/movie/${id}/recommendations`),
    byGenre: (genreId: number, page = 1) => fetchTMDB<TMDBPaginatedResponse<TMDBMovie>>("/discover/movie", { with_genres: String(genreId), page: String(page), sort_by: "popularity.desc" }),
  },
  tv: {
    trending: () => fetchTMDB<TMDBPaginatedResponse<TMDBTVShow>>("/trending/tv/week"),
    popular: (page = 1) => fetchTMDB<TMDBPaginatedResponse<TMDBTVShow>>("/tv/popular", { page: String(page) }),
    topRated: (page = 1) => fetchTMDB<TMDBPaginatedResponse<TMDBTVShow>>("/tv/top_rated", { page: String(page) }),
    onAir: (page = 1) => fetchTMDB<TMDBPaginatedResponse<TMDBTVShow>>("/tv/on_the_air", { page: String(page) }),
    details: (id: number) => fetchTMDB<TMDBTVShow>(`/tv/${id}`),
    credits: (id: number) => fetchTMDB<TMDBCredits>(`/tv/${id}/credits`),
    videos: (id: number) => fetchTMDB<{ results: TMDBVideo[] }>(`/tv/${id}/videos`),
    season: (id: number, seasonNumber: number) => fetchTMDB<TMDBSeason>(`/tv/${id}/season/${seasonNumber}`),
    recommendations: (id: number) => fetchTMDB<TMDBPaginatedResponse<TMDBTVShow>>(`/tv/${id}/recommendations`),
    byGenre: (genreId: number, page = 1) => fetchTMDB<TMDBPaginatedResponse<TMDBTVShow>>("/discover/tv", { with_genres: String(genreId), page: String(page), sort_by: "popularity.desc" }),
  },
  genres: {
    movies: () => fetchTMDB<{ genres: TMDBGenre[] }>("/genre/movie/list"),
    tv: () => fetchTMDB<{ genres: TMDBGenre[] }>("/genre/tv/list"),
  },
  search: {
    multi: (query: string, page = 1) => fetchTMDB<TMDBPaginatedResponse<SearchResult>>("/search/multi", { query, page: String(page), include_adult: "false" }),
  },
};
