import Link from "next/link";
export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center">
        <div className="text-[180px] font-['Bebas_Neue'] leading-none mb-4"
          style={{ color:"transparent", WebkitTextStroke:"2px rgba(229,9,20,0.35)" }}>
          404
        </div>
        <h1 className="text-3xl font-bold text-white mb-3">Page Not Found</h1>
        <p className="text-gray-400 mb-8 max-w-sm mx-auto">The page you're looking for doesn't exist or has been moved.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/" className="px-6 py-3 bg-[#e50914] hover:bg-[#c81505] text-white rounded-lg font-medium transition-colors">Go Home</Link>
          <Link href="/search" className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium transition-colors">Search</Link>
        </div>
      </div>
    </div>
  );
}
