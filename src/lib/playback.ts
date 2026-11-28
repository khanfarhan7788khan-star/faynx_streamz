
export type PlaybackRequest = {
  tmdbId: number;
  mediaType: string;
  season?: number;
  episode?: number;
};

export type PlaybackFallbackReason =
  | "invalid_media_type"
  | "invalid_tmdb_id"
  | "invalid_episode"
  | "unsupported_tv_source"
  | "no_authorized_source";

export type PlaybackResolution =
  | { kind: "embed"; provider: "nxsha"; url: string }
  | { kind: "fallback"; reason: PlaybackFallbackReason };

export type PlaybackProviderConfig = {
  nxsha: {
    enabled: boolean;
    allowAllMovies: boolean;
    allowAllTv: boolean;
    authorizedMovieIds: readonly number[];
    authorizedTvIds: readonly number[];
    language?: string;
    subtitles?: string;
  };
};

type PlaybackConfigInput = {
  nxsha?: Partial<PlaybackProviderConfig["nxsha"]> | null;
} | null;

export const playbackProviderConfig: PlaybackProviderConfig = {
  nxsha: {
    enabled: true,
    allowAllMovies: true,
    allowAllTv: true,
    authorizedMovieIds: [],
    authorizedTvIds: [],
  },
};

const NXSHA_ORIGIN = "https://nxsha.space";
const LANGUAGE_CODE = /^[a-z]{2}$/i;

function isValidPositiveInteger(
  value: number | undefined,
): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value > 0
  );
}

function isAuthorized(
  id: number,
  ids: readonly number[] | undefined,
): boolean {
  return Array.isArray(ids) && ids.includes(id);
}

function configuredLanguage(
  value: string | undefined,
): string | null {
  return value && LANGUAGE_CODE.test(value)
    ? value.toLowerCase()
    : null;
}

function fallback(
  reason: PlaybackFallbackReason,
): PlaybackResolution {
  return { kind: "fallback", reason };
}

export function resolvePlayback(
  request: PlaybackRequest | null | undefined,
  config: PlaybackConfigInput = playbackProviderConfig,
): PlaybackResolution {
  if (
    !request ||
    (request.mediaType !== "movie" &&
      request.mediaType !== "tv")
  ) {
    return fallback("invalid_media_type");
  }

  if (!isValidPositiveInteger(request.tmdbId)) {
    return fallback("invalid_tmdb_id");
  }

  const provider = config?.nxsha;

  if (provider?.enabled !== true) {
    return fallback("no_authorized_source");
  }

  const isMovie = request.mediaType === "movie";

  if (isMovie) {
    const allowed =
      provider.allowAllMovies === true ||
      isAuthorized(request.tmdbId, provider.authorizedMovieIds);

    if (!allowed) {
      return fallback("no_authorized_source");
    }
  } else {
    if (
      !isValidPositiveInteger(request.season) ||
      !isValidPositiveInteger(request.episode)
    ) {
      return fallback("invalid_episode");
    }

    const allowed =
      provider.allowAllTv === true ||
      isAuthorized(request.tmdbId, provider.authorizedTvIds);

    if (!allowed) {
      return fallback("no_authorized_source");
    }
  }

  const path = isMovie
    ? `/embed/movie/${request.tmdbId}`
    : `/embed/tv/${request.tmdbId}/${request.season}/${request.episode}`;

  const url = new URL(path, NXSHA_ORIGIN);
  url.searchParams.set("color", "netflix");

  const language = configuredLanguage(provider.language);
  const subtitles = configuredLanguage(provider.subtitles);

  if (language) url.searchParams.set("lang", language);
  if (subtitles) url.searchParams.set("sub", subtitles);

  return {
    kind: "embed",
    provider: "nxsha",
    url: url.toString(),
  };
}

export function getPlaybackDetailsHref(
  request: PlaybackRequest | null | undefined,
): string {
  if (!request || !isValidPositiveInteger(request.tmdbId)) {
    return "/";
  }

  if (request.mediaType === "movie") {
    return `/movie/${request.tmdbId}`;
  }

  if (request.mediaType === "tv") {
    return `/tv/${request.tmdbId}`;
  }

  return "/";
}
