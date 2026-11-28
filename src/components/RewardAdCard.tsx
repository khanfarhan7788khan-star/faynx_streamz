import { ArrowUpRight } from "lucide-react";

const SMARTLINK = "https://uplcm.com/4/11609931";

export default function RewardAdCard() {
  return (
    <aside className="border-b border-white/[.08] bg-[#0d0d0f] px-4 py-3 sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-2 text-center sm:justify-between sm:text-left">
        <p className="text-sm text-slate-300">
          <span className="mr-2 text-[10px] font-bold uppercase tracking-[.2em] text-red-300">Sponsored</span>
          Support FAYNX by visiting our sponsored offer.
        </p>
        <a
          href={SMARTLINK}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm font-semibold text-red-300 transition-colors hover:text-red-200"
        >
          Visit offer <ArrowUpRight size={15} />
        </a>
      </div>
    </aside>
  );
}
