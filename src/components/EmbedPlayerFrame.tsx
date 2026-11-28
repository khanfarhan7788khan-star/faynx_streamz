
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface Props {
  src: string;
  title: string;
  detailsHref: string;
}

export default function EmbedPlayerFrame({
  src,
  title,
  detailsHref,
}: Props) {
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setFailed(false);
    setLoading(true);
  }, [src]);

  if (failed) {
    return (
      <div
        role="alert"
        className="flex aspect-video w-full flex-col items-center justify-center rounded-2xl border border-white/10 bg-black p-6 text-center"
      >
        <p className="max-w-md text-sm text-gray-300">
          The playback provider could not be loaded. The title may be
          unavailable or embedding may be blocked.
        </p>

        <Link
          href={detailsHref}
          className="mt-5 rounded-lg border border-white/15 px-4 py-2 text-sm text-gray-200 transition hover:border-white/30 hover:text-white"
        >
          Back to title details
        </Link>
      </div>
    );
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black">
      {loading && (
        <div
          role="status"
          className="absolute inset-0 z-10 flex items-center justify-center bg-black text-sm text-gray-400"
        >
          Loading player...
        </div>
      )}

      <iframe
        key={src}
        src={src}
        title={title}
        className="absolute inset-0 h-full w-full border-0"
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        onLoad={() => setLoading(false)}
        onError={() => {
          setLoading(false);
          setFailed(true);
        }}
      />
    </div>
  );
}
