import Link from "next/link";
import type { TMDBGenre } from "@/types";
const EMOJI: Record<number,string> = { 28:"💥",12:"🗺️",16:"🎨",35:"😂",80:"🔫",99:"🎥",18:"🎭",10751:"👨‍👩‍👧",14:"🧙",36:"📜",27:"😱",10402:"🎵",9648:"🔍",10749:"💕",878:"🚀",53:"😰",10752:"⚔️",37:"🤠" };
export default function GenreBrowse({ genres }: { genres:TMDBGenre[] }) {
  return (
    <section className="py-6 px-4 sm:px-6">
      <h2 className="text-base sm:text-lg font-['Bebas_Neue'] tracking-widest uppercase text-white mb-4">🎪 Browse by Genre</h2>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-2">
        {genres.map(g=>(
          <Link key={g.id} href={`/movies?genre=${g.id}&genreName=${encodeURIComponent(g.name)}&filter=genre`}
            className="group rounded-lg p-3 text-center transition-all border border-white/10 hover:border-[#e50914]/50 bg-white/5 hover:bg-white/10">
            <div className="text-2xl mb-1.5">{EMOJI[g.id]||"🎬"}</div>
            <div className="text-xs font-medium text-gray-400 group-hover:text-white transition-colors line-clamp-1">{g.name}</div>
          </Link>
        ))}
      </div>
    </section>
  );
}
