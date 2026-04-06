import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
  title: { default: "Faynx Streamx", template: "%s – Faynx Streamx" },
  description: "Stream thousands of movies and TV shows free.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Navbar />
          <main>{children}</main>
          <footer className="border-t border-white/5 mt-20 py-12 px-6" style={{background:"#0a0a0a"}}>
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
                <div>
                  <h4 className="text-white font-semibold mb-3 text-sm">Browse</h4>
                  <ul className="space-y-2 text-sm text-gray-600">
                    {[["Home","/"],["Movies","/movies"],["TV Shows","/tv"],["Search","/search"],["Watchlist","/watchlist"]].map(([l,h])=>(
                      <li key={h}><a href={h} className="hover:text-white transition-colors">{l}</a></li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-white font-semibold mb-3 text-sm">Movies</h4>
                  <ul className="space-y-2 text-sm text-gray-600">
                    {[["Popular","/movies?filter=popular"],["Top Rated","/movies?filter=top_rated"],["Now Playing","/movies?filter=now_playing"],["Upcoming","/movies?filter=upcoming"]].map(([l,h])=>(
                      <li key={h}><a href={h} className="hover:text-white transition-colors">{l}</a></li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-white font-semibold mb-3 text-sm">TV Shows</h4>
                  <ul className="space-y-2 text-sm text-gray-600">
                    {[["Popular","/tv?filter=popular"],["Top Rated","/tv?filter=top_rated"],["On Air","/tv?filter=on_air"],["Trending","/tv?filter=trending"]].map(([l,h])=>(
                      <li key={h}><a href={h} className="hover:text-white transition-colors">{l}</a></li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-white font-semibold mb-3 text-sm">Faynx Streamx</h4>
                  <p className="text-sm text-gray-700 leading-relaxed">Free streaming platform. Powered by TMDB &amp; Firebase.</p>
                </div>
              </div>
              <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="text-2xl font-display tracking-[0.2em] text-white">Faynx Streamx</span>
                <p className="text-xs text-gray-700">© {new Date().getFullYear()} Faynx Streamx · Data by TMDB</p>
              </div>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
