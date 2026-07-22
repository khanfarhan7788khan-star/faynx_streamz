import Link from "next/link";
export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center">
        <div className="font-['Orbitron'] font-bold text-[160px] sm:text-[200px] leading-none mb-4 select-none"
          style={{ color:"transparent", WebkitTextStroke:"2px rgba(229,9,20,0.2)" }}>
          404
        </div>
        <div className="font-['Orbitron'] text-2xl tracking-widest mb-3"
          style={{ background:"linear-gradient(135deg,#ff4444,#e50914)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
          PAGE NOT FOUND
        </div>
        <p className="text-gray-400 text-sm mb-8 max-w-xs mx-auto">The page you're looking for doesn't exist or has been moved.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/" className="btn-primary">Go Home</Link>
          <Link href="/search" className="btn-ghost">Search</Link>
        </div>
      </div>
    </div>
  );
}
