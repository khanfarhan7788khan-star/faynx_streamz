export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-2 border-[#e50914]/20 border-t-[#e50914] rounded-full animate-spin"/>
        <p className="text-gray-500 text-sm font-body">Loading…</p>
      </div>
    </div>
  );
}
