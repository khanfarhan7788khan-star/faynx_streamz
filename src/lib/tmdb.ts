import type {
  TMDBMovie,
  TMDBTVShow,
  TMDBSeason,
  TMDBCredits,
  TMDBVideo,
  TMDBPaginatedResponse,
  SearchResult,
  TMDBGenre,
} from "@/types";
import {
  diagnoseTMDBTransportError,
  TMDBRequestError,
  tmdbErrorForStatus,
  withTMDBTransportRetry,
} from "@/lib/tmdb-errors";

const KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY?.trim() ?? "";
const BASE = "https://api.themoviedb.org/3";
export const IMG = "https://image.tmdb.org/t/p";

async function get<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  if (!KEY || KEY === "your_tmdb_api_key_here" || KEY === "your_actual_key_here") {
    throw new TMDBRequestError("TMDB_KEY_MISSING");
  }

  const url = new URL(`${BASE}${path}`);
  url.searchParams.set("api_key", KEY);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));

  let response: Response;
  let attempts = 1;
  try {
    const result = await withTMDBTransportRetry(() => fetch(url.toString(), {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(10000),
    }));
    response = result.value;
    attempts = result.attempts;
  } catch (error) {
    // Log only whitelisted error names/codes. Never log the request URL or error message.
    const diagnostic = diagnoseTMDBTransportError(error);
    // Next's dev overlay may render plain objects as `{}`; keep the safe,
    // whitelisted diagnostics visible without ever including the request URL.
    console.error(`TMDB transport failure ${JSON.stringify({ ...diagnostic, attempts })}`);
    throw new TMDBRequestError(diagnostic.category);
  }

  if (!response.ok) {
    throw new TMDBRequestError(tmdbErrorForStatus(response.status));
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new TMDBRequestError("TMDB_RESPONSE_ERROR");
  }
}

export const posterUrl = (path: string | null, size = "w342") =>
  path ? `${IMG}/${size}${path}` : "/ph.png";
export const backdropUrl = (path: string | null, size = "w1280") =>
  path ? `${IMG}/${size}${path}` : "/ph-bd.png";
export const profileUrl = (path: string | null) =>
  path ? `${IMG}/w185${path}` : "/ph-pf.png";

export const tmdb = {
  movies: {
    trending: () => get<TMDBPaginatedResponse<TMDBMovie>>("/trending/movie/week"),
    popular: (page = 1) => get<TMDBPaginatedResponse<TMDBMovie>>("/movie/popular", { page: String(page) }),
    topRated: (page = 1) => get<TMDBPaginatedResponse<TMDBMovie>>("/movie/top_rated", { page: String(page) }),
    nowPlaying: (page = 1) => get<TMDBPaginatedResponse<TMDBMovie>>("/movie/now_playing", { page: String(page) }),
    upcoming: (page = 1) => get<TMDBPaginatedResponse<TMDBMovie>>("/movie/upcoming", { page: String(page) }),
    details: (id: number) => get<TMDBMovie>(`/movie/${id}`),
    credits: (id: number) => get<TMDBCredits>(`/movie/${id}/credits`),
    videos: (id: number) => get<{ results: TMDBVideo[] }>(`/movie/${id}/videos`),
    recommendations: (id: number) => get<TMDBPaginatedResponse<TMDBMovie>>(`/movie/${id}/recommendations`),
    byGenre: (genre: number, page = 1) =>
      get<TMDBPaginatedResponse<TMDBMovie>>("/discover/movie", {
        with_genres: String(genre), page: String(page), sort_by: "popularity.desc",
      }),
  },
  tv: {
    trending: () => get<TMDBPaginatedResponse<TMDBTVShow>>("/trending/tv/week"),
    popular: (page = 1) => get<TMDBPaginatedResponse<TMDBTVShow>>("/tv/popular", { page: String(page) }),
    topRated: (page = 1) => get<TMDBPaginatedResponse<TMDBTVShow>>("/tv/top_rated", { page: String(page) }),
    onAir: (page = 1) => get<TMDBPaginatedResponse<TMDBTVShow>>("/tv/on_the_air", { page: String(page) }),
    details: (id: number) => get<TMDBTVShow>(`/tv/${id}`),
    credits: (id: number) => get<TMDBCredits>(`/tv/${id}/credits`),
    videos: (id: number) => get<{ results: TMDBVideo[] }>(`/tv/${id}/videos`),
    season: (id: number, season: number) => get<TMDBSeason>(`/tv/${id}/season/${season}`),
    recommendations: (id: number) => get<TMDBPaginatedResponse<TMDBTVShow>>(`/tv/${id}/recommendations`),
    byGenre: (genre: number, page = 1) =>
      get<TMDBPaginatedResponse<TMDBTVShow>>("/discover/tv", {
        with_genres: String(genre), page: String(page), sort_by: "popularity.desc",
      }),
  },
  genres: {
    movies: () => get<{ genres: TMDBGenre[] }>("/genre/movie/list"),
    tv: () => get<{ genres: TMDBGenre[] }>("/genre/tv/list"),
  },
  search: {
    multi: (query: string, page = 1) =>
      get<TMDBPaginatedResponse<SearchResult>>("/search/multi", {
        query, page: String(page), include_adult: "false",
      }),
  },
};
