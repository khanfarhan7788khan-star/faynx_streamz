"use client";

import { useEffect } from "react";
import { AlertTriangle, Key } from "lucide-react";
import { isTMDBErrorCode, type TMDBErrorCode } from "@/lib/tmdb-errors";

const tmdbMessages: Record<TMDBErrorCode, { title: string; description: string }> = {
  TMDB_KEY_MISSING: {
    title: "TMDB API KEY MISSING",
    description: "The TMDB API key was not available to this Next.js process.",
  },
  TMDB_KEY_INVALID: {
    title: "TMDB API KEY INVALID",
    description: "TMDB rejected the configured API key. Check its status in your TMDB account.",
  },
  TMDB_RATE_LIMITED: {
    title: "TMDB RATE LIMIT",
    description: "TMDB is temporarily rate limiting requests. Wait a moment, then try again.",
  },
  TMDB_TIMEOUT: {
    title: "TMDB CONNECTION TIMED OUT",
    description: "The connection to TMDB did not respond in time. Check your network or proxy and try again.",
  },
  TMDB_NETWORK_ERROR: {
    title: "TMDB NETWORK ERROR",
    description: "FAYNX could not reach TMDB. Check your connection and try again.",
  },
  TMDB_SERVICE_ERROR: {
    title: "TMDB TEMPORARILY UNAVAILABLE",
    description: "TMDB returned a server error. Please try again later.",
  },
  TMDB_REQUEST_ERROR: {
    title: "TMDB REQUEST FAILED",
    description: "TMDB could not complete this request. Please try again.",
  },
  TMDB_RESPONSE_ERROR: {
    title: "TMDB RESPONSE ERROR",
    description: "TMDB returned a response FAYNX could not read. Please try again.",
  },
};

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  const category = isTMDBErrorCode(error.message) ? error.message : null;
  const tmdbError = category ? tmdbMessages[category] : null;

  useEffect(() => {
    // Log only a known category; errors may include URLs or other request details.
    console.error("Application route error", { category: category ?? "UNEXPECTED" });
  }, [category]);

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center max-w-lg rounded-3xl p-10"
        style={{ background: "rgba(14,14,14,0.9)", border: "1px solid rgba(229,9,20,0.2)", boxShadow: "0 0 60px rgba(229,9,20,0.06)" }}>
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
          style={{ background: "rgba(229,9,20,0.1)", border: "1px solid rgba(229,9,20,0.3)" }}>
          {tmdbError && category !== "TMDB_NETWORK_ERROR" ?
            <Key size={28} style={{ color: "#ff4444" }} /> :
            <AlertTriangle size={28} style={{ color: "#ff4444" }} />}
        </div>
        <h1 className="font-['Orbitron'] text-xl tracking-widest text-white mb-4">
          {tmdbError?.title ?? "SOMETHING WENT WRONG"}
        </h1>
        {tmdbError ? (
          <div className="text-left space-y-3 mb-7">
            <p className="text-gray-400 text-sm text-center mb-4">{tmdbError.description}</p>
            {category === "TMDB_KEY_MISSING" && (
              <div className="rounded-xl p-4 text-xs font-mono" style={{ background: "rgba(0,0,0,0.5)", border: "1px solid rgba(229,9,20,0.15)" }}>
                <p className="text-gray-500 mb-2"># In the project root .env.local:</p>
                <p className="text-green-400">NEXT_PUBLIC_TMDB_API_KEY=<span className="text-yellow-400">your_tmdb_api_key_here</span></p>
                <p className="mt-2 text-gray-400">Restart the Next.js development server after changing environment files.</p>
              </div>
            )}
          </div>
        ) : (
          <p className="text-gray-400 text-sm mb-7">The page could not be loaded. Please try again.</p>
        )}
        <div className="flex gap-3 justify-center">
          <button onClick={reset} className="btn-primary">Try Again</button>
          <a href="/" className="btn-ghost">Go Home</a>
        </div>
      </div>
    </div>
  );
}
