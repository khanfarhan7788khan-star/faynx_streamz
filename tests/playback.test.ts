import { test } from "node:test";
import assert from "node:assert/strict";
import {
  getPlaybackDetailsHref,
  playbackProviderConfig,
  resolvePlayback,
  type PlaybackProviderConfig,
} from "../src/lib/playback.ts";

// Test-only allowlist fixture; this does not assert provider rights or availability.
const providerFixture: PlaybackProviderConfig = {
  nxsha: {
    enabled: true,
    allowAllMovies: false,
    allowAllTv: false,
    authorizedMovieIds: [987654321],
    authorizedTvIds: [987654322],
  },
};

test("builds the expected movie URL only for an enabled, authorized TMDB ID", () => {
  assert.deepEqual(resolvePlayback({ tmdbId: 987654321, mediaType: "movie" }, providerFixture), {
    kind: "embed",
    provider: "nxsha",
    url: "https://nxsha.space/embed/movie/987654321?color=netflix",
  });
  assert.deepEqual(resolvePlayback({ tmdbId: 550, mediaType: "movie" }, providerFixture), {
    kind: "fallback",
    reason: "no_authorized_source",
  });
});

test("only adds documented optional language and subtitle settings when configured", () => {
  const config = {
    nxsha: {
      ...providerFixture.nxsha,
      language: "hi",
      subtitles: "en",
    },
  } satisfies PlaybackProviderConfig;
  assert.deepEqual(resolvePlayback({ tmdbId: 987654321, mediaType: "movie" }, config), {
    kind: "embed",
    provider: "nxsha",
    url: "https://nxsha.space/embed/movie/987654321?color=netflix&lang=hi&sub=en",
  });
});

test("ignores arbitrary iframe URL input and keeps the fixed provider origin", () => {
  const request = {
    tmdbId: 987654321,
    mediaType: "movie",
    iframeUrl: "https://attacker.example/embed",
  } as Parameters<typeof resolvePlayback>[0];
  const result = resolvePlayback(request, providerFixture);
  assert.equal(result.kind, "embed");
  if (result.kind === "embed") assert.equal(new URL(result.url).origin, "https://nxsha.space");
});

test("production provider settings preserve the configured movie and TV URLs", () => {
  assert.equal(playbackProviderConfig.nxsha.enabled, true);
  assert.equal(playbackProviderConfig.nxsha.allowAllMovies, true);
  assert.deepEqual(playbackProviderConfig.nxsha.authorizedMovieIds, []);
  assert.deepEqual(playbackProviderConfig.nxsha.authorizedTvIds, []);
  assert.deepEqual(resolvePlayback({ tmdbId: 1058424, mediaType: "movie" }), {
    kind: "embed",
    provider: "nxsha",
    url: "https://nxsha.space/embed/movie/1058424?color=netflix",
  });
  assert.deepEqual(resolvePlayback({ tmdbId: 550, mediaType: "movie" }), {
    kind: "embed",
    provider: "nxsha",
    url: "https://nxsha.space/embed/movie/550?color=netflix",
  });
  assert.deepEqual(resolvePlayback({ tmdbId: 987654322, mediaType: "tv", season: 1, episode: 1 }), {
    kind: "embed",
    provider: "nxsha",
    url: "https://nxsha.space/embed/tv/987654322/1/1?color=netflix",
  });
});

test("disabled or incomplete provider configuration safely falls back", () => {
  assert.deepEqual(resolvePlayback({ tmdbId: 987654321, mediaType: "movie" }, {
    nxsha: { enabled: false, allowAllMovies: true, authorizedMovieIds: [987654321], authorizedTvIds: [] },
  }), { kind: "fallback", reason: "no_authorized_source" });
  assert.deepEqual(resolvePlayback({ tmdbId: 987654321, mediaType: "movie" }, {
    nxsha: { enabled: true },
  }), { kind: "fallback", reason: "no_authorized_source" });
  assert.deepEqual(resolvePlayback({ tmdbId: 987654321, mediaType: "movie" }, {}), {
    kind: "fallback",
    reason: "no_authorized_source",
  });
  assert.deepEqual(resolvePlayback({ tmdbId: 987654321, mediaType: "movie" }, null), {
    kind: "fallback",
    reason: "no_authorized_source",
  });
  assert.deepEqual(resolvePlayback({ tmdbId: 987654321, mediaType: "movie" }, { nxsha: null }), {
    kind: "fallback",
    reason: "no_authorized_source",
  });
});

test("rejects invalid TMDB identifiers and unsupported content types", () => {
  for (const tmdbId of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1]) {
    assert.deepEqual(resolvePlayback({ tmdbId, mediaType: "movie" }, providerFixture), {
      kind: "fallback",
      reason: "invalid_tmdb_id",
    });
  }
  assert.deepEqual(resolvePlayback({ tmdbId: 987654321, mediaType: "video" }, providerFixture), {
    kind: "fallback",
    reason: "invalid_media_type",
  });
  assert.deepEqual(resolvePlayback(null), { kind: "fallback", reason: "invalid_media_type" });
});

test("authorized TV content uses the existing Nxsha episode URL format", () => {
  assert.deepEqual(resolvePlayback({ tmdbId: 987654322, mediaType: "tv", season: 1, episode: 2 }, providerFixture), {
    kind: "embed",
    provider: "nxsha",
    url: "https://nxsha.space/embed/tv/987654322/1/2?color=netflix",
  });
});

test("unauthorized TV content falls back without constructing a URL", () => {
  assert.deepEqual(resolvePlayback({ tmdbId: 987654323, mediaType: "tv", season: 1, episode: 2 }, providerFixture), {
    kind: "fallback",
    reason: "no_authorized_source",
  });
});

test("rejects invalid season and episode numbers before provider resolution", () => {
  for (const request of [
    { tmdbId: 987654322, mediaType: "tv", season: 0, episode: 2 },
    { tmdbId: 987654322, mediaType: "tv", season: 1, episode: -1 },
    { tmdbId: 987654322, mediaType: "tv", season: 1.2, episode: 2 },
    { tmdbId: 987654322, mediaType: "tv", season: 1, episode: Number.NaN },
  ]) {
    assert.deepEqual(resolvePlayback(request, providerFixture), {
      kind: "fallback",
      reason: "invalid_episode",
    });
  }
});

test("fallback details links are generated only from validated media type and TMDB ID", () => {
  assert.equal(getPlaybackDetailsHref({ tmdbId: 987654321, mediaType: "movie" }), "/movie/987654321");
  assert.equal(getPlaybackDetailsHref({ tmdbId: 987654322, mediaType: "tv" }), "/tv/987654322");
  assert.equal(getPlaybackDetailsHref({ tmdbId: Number.NaN, mediaType: "movie" }), "/");
  assert.equal(getPlaybackDetailsHref({ tmdbId: 987654321, mediaType: "https://attacker.example" }), "/");
});
