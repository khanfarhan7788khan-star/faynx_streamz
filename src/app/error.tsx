"use client";
import { useEffect } from "react";
import { AlertTriangle, Key } from "lucide-react";
export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  const isTMDBKey = error.message?.includes("TMDB_KEY_MISSING") || error.message?.includes("fetch");
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center max-w-lg rounded-3xl p-10"
        style={{ background:"rgba(14,14,14,0.9)", border:"1px solid rgba(229,9,20,0.2)", boxShadow:"0 0 60px rgba(229,9,20,0.06)" }}>
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
          style={{ background:"rgba(229,9,20,0.1)", border:"1px solid rgba(229,9,20,0.3)" }}>
          {isTMDBKey ? <Key size={28} style={{ color:"#ff4444" }} /> : <AlertTriangle size={28} style={{ color:"#ff4444" }} />}
        </div>
        <h1 className="font-['Orbitron'] text-xl tracking-widest text-white mb-4">
          {isTMDBKey ? "TMDB API KEY MISSING" : "SOMETHING WENT WRONG"}
        </h1>
        {isTMDBKey ? (
          <div className="text-left space-y-3 mb-7">
            <p className="text-gray-400 text-sm text-center mb-4">Your TMDB API key is missing. Here's how to fix it:</p>
            <div className="rounded-xl p-4 text-xs font-mono" style={{ background:"rgba(0,0,0,0.5)", border:"1px solid rgba(229,9,20,0.15)" }}>
              <p className="text-gray-500 mb-2"># In StreamVault/.env.local:</p>
              <p className="text-green-400">NEXT_PUBLIC_TMDB_API_KEY=<span className="text-yellow-400">your_actual_key_here</span></p>
            </div>
            <div className="rounded-xl p-3 text-sm space-y-1.5" style={{ background:"rgba(229,9,20,0.06)", border:"1px solid rgba(229,9,20,0.12)" }}>
              <p className="text-gray-300 font-semibold">Steps:</p>
              <p className="text-gray-400">1. Go to <span className="text-red-400">themoviedb.org/settings/api</span></p>
              <p className="text-gray-400">2. Sign up free → Create API key (v3)</p>
              <p className="text-gray-400">3. Paste key into <span className="text-yellow-400">.env.local</span></p>
              <p className="text-gray-400">4. Restart: <span className="text-green-400">npm run dev</span></p>
            </div>
          </div>
        ) : (
          <p className="text-gray-400 text-sm mb-7">{error.message}</p>
        )}
        <div className="flex gap-3 justify-center">
          <button onClick={reset} className="btn-primary">Try Again</button>
          <a href="/" className="btn-ghost">Go Home</a>
        </div>
      </div>
    </div>
  );
}
