import type { TMDBMovie } from "@/types";

export function uniqueMovieRecommendations(
  movies: TMDBMovie[] | undefined,
  currentMovieId: number,
  limit = 12
) {
  const seen = new Set<number>();

  return (movies ?? [])
    .filter((movie) => {
      if (movie.id === currentMovieId || seen.has(movie.id)) return false;
      seen.add(movie.id);
      return true;
    })
    .slice(0, limit);
}