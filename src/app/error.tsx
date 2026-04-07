"use client";
import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 bg-red-900/20 rounded-2xl flex items-center justify-center mx-auto mb-5">
          <AlertCircle size={32} className="text-[#e50914]"/>
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Something went wrong</h2>
        <p className="text-gray-400 text-sm mb-7 leading-relaxed">
          {error.message?.includes("TMDB") || error.message?.includes("fetch")
            ? "Could not load content. Check your TMDB API key in .env.local"
            : "An unexpected error occurred. Please try again."}
        </p>
        <div className="flex gap-3 justify-center">
          <button onClick={reset} className="flex items-center gap-2 px-5 py-2.5 bg-[#e50914] hover:bg-[#ff2020] text-white rounded-xl text-sm font-semibold transition-colors">
            <RefreshCw size={15}/>Try Again
          </button>
          <Link href="/" className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-semibold transition-colors">Go Home</Link>
        </div>
      </div>
    </div>
  );
}
