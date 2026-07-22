export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-5">
        <div className="relative w-14 h-14">
          <div className="absolute inset-0 rounded-full border-2" style={{ borderColor:"rgba(229,9,20,0.12)" }} />
          <div className="absolute inset-0 rounded-full border-t-2 animate-spin" style={{ borderColor:"#e50914" }} />
          <div className="absolute inset-2 rounded-full border-t-2 animate-spin"
            style={{ borderColor:"#ff6b35", animationDirection:"reverse", animationDuration:"0.7s" }} />
        </div>
        <span className="font-['Orbitron'] text-xs tracking-[0.2em]"
          style={{ background:"linear-gradient(135deg,#ff4444,#e50914)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
          LOADING
        </span>
      </div>
    </div>
  );
}
