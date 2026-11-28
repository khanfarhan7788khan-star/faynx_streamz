
import Link from "next/link";
import EmbedPlayerFrame from "@/components/EmbedPlayerFrame";
import {
  getPlaybackDetailsHref,
  resolvePlayback,
} from "@/lib/playback";

interface Props {
  tmdbId: number;
  mediaType: string;
  title: string;
  season?: number;
  episode?: number;
  posterPath?: string | null;
  backdropPath?: string | null;
  episodeName?: string;
}

const fallbackMessages = {
  invalid_media_type: "This content type cannot be played here.",
  invalid_tmdb_id: "This title has an invalid TMDB identifier.",
  invalid_episode: "This episode has an invalid season or episode number.",
  unsupported_tv_source:
    "TV playback is not configured for this episode yet.",
  no_authorized_source:
    "No authorized playback source is configured for this title.",
} as const;

export default function EmbedPlayer({
  tmdbId,
  mediaType,
  title,
  season,
  episode,
}: Props) {
  const request = {
    tmdbId,
    mediaType,
    season,
    episode,
  };

  const resolution = resolvePlayback(request);
  const detailsHref = getPlaybackDetailsHref(request);

  if (resolution.kind === "fallback") {
    return (
      <section
        aria-label="Video playback"
        className="flex aspect-video w-full flex-col items-center justify-center rounded-2xl border border-white/10 bg-black p-6 text-center"
      >
        <h2 className="text-lg font-semibold text-white">
          {title}
        </h2>

        <p
          role="status"
          className="mt-2 max-w-md text-sm text-gray-400"
        >
          {fallbackMessages[resolution.reason]}
        </p>

        <Link
          href={detailsHref}
          className="mt-5 rounded-lg border border-white/15 px-4 py-2 text-sm text-gray-200 transition hover:border-white/30 hover:text-white"
        >
          Back to title details
        </Link>
      </section>
    );
  }

  return (
    <section aria-label="Video playback" className="w-full">
      <h2 className="mb-2 text-sm font-semibold text-gray-200">{title}</h2>
      <EmbedPlayerFrame
        src={resolution.url}
        title={`${title} video player`}
        detailsHref={detailsHref}
      />

      <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-center text-xs text-gray-500">
        <p>
          If playback fails or the provider has no available source,
          return to title details.
        </p>

        <Link
          href={detailsHref}
          className="rounded-lg border border-white/15 px-3 py-1.5 text-gray-300 transition hover:border-white/30 hover:text-white"
        >
          Back to title details
        </Link>
      </div>
    </section>
  );
}
