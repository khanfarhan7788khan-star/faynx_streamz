"use client";
import { useState } from "react";
import { Loader2, AlertCircle, ExternalLink } from "lucide-react";

export default function EmbedPlayer({ src, title }: { src:string; title:string }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  return (
    <div className="embed-container bg-black shadow-2xl ring-1 ring-white/10">
      {loading && !error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0d0d0d] z-10 gap-3">
          <Loader2 size={36} className="text-[#e50914] animate-spin"/>
          <p className="text-gray-400 text-sm">Loading player…</p>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0d0d0d] z-10 gap-3 px-6 text-center">
          <AlertCircle size={36} className="text-red-500"/>
          <p className="text-white font-medium">Failed to load player</p>
          <p className="text-gray-400 text-sm">The embed may be blocked by your browser.</p>
          <a href={src} target="_blank" rel="noopener noreferrer"
            className="mt-2 flex items-center gap-2 bg-[#e50914] hover:bg-[#c81505] text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors">
            <ExternalLink size={15}/>Open in New Tab
          </a>
        </div>
      )}
      <iframe src={src} title={title} allowFullScreen
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        onLoad={()=>setLoading(false)}
        onError={()=>{setLoading(false);setError(true);}}
        className={`absolute inset-0 w-full h-full border-0 transition-opacity duration-300 ${loading?"opacity-0":"opacity-100"}`}
        referrerPolicy="no-referrer"/>
    </div>
  );
}
