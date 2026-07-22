import Link from "next/link";
import type { TMDBGenre } from "@/types";
const E: Record<number,string> = { 28:"💥",12:"🗺️",16:"🎨",35:"😂",80:"🔫",99:"🎥",18:"🎭",10751:"👨‍👩‍👧",14:"🧙",36:"📜",27:"😱",10402:"🎵",9648:"🔍",10749:"💕",878:"🚀",53:"😰",10752:"⚔️",37:"🤠" };
export default function GenreBrowse({ genres }: { genres: TMDBGenre[] }) {
  return (
    <section className="py-6 px-4 sm:px-6">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-1 h-5 rounded-full" style={{ background:"linear-gradient(to bottom,#e50914,#ff6b35)" }} />
        <h2 className="text-[15px] sm:text-base font-bold text-white tracking-wide">Browse by Genre</h2>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-2">
        {genres.map(g => (
          <Link key={g.id}
            href={`/movies?filter=genre&genre=${g.id}&genreName=${encodeURIComponent(g.name)}`}
            className="genre-card group rounded-2xl p-3 text-center">
            <div className="text-[20px] mb-1.5">{E[g.id] || "🎬"}</div>
            <div className="text-[10px] font-semibold text-gray-500 group-hover:text-white transition-colors lc1">{g.name}</div>
          </Link>
        ))}
      </div>
    </section>
  );
}
