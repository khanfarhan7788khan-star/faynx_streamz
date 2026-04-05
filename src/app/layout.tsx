import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: { default: "Faynx Streamx", template: "%s – Faynx Streamx" },
  description: "Stream thousands of movies and TV shows for free.",
  verification: {
    google: "QvpuQ4ZvsFhAoGx_YwUAvPzi4VT4FhD7OUsaKiAooLQ",
  },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main>{children}</main>
        <footer className="bg-[#0d0d0d] border-t border-white/5 mt-20 py-12 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
              <div>
                <h4 className="text-white font-semibold mb-3 text-sm">Browse</h4>
                <ul className="space-y-2 text-sm text-gray-500">
                  <li><a href="/" className="hover:text-white transition-colors">Home</a></li>
                  <li><a href="/movies" className="hover:text-white transition-colors">Movies</a></li>
                  <li><a href="/tv" className="hover:text-white transition-colors">TV Shows</a></li>
                  <li><a href="/search" className="hover:text-white transition-colors">Search</a></li>
                  <li><a href="/watchlist" className="hover:text-white transition-colors">Watchlist</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-3 text-sm">Movies</h4>
                <ul className="space-y-2 text-sm text-gray-500">
                  <li><a href="/movies?filter=popular" className="hover:text-white transition-colors">Popular</a></li>
                  <li><a href="/movies?filter=top_rated" className="hover:text-white transition-colors">Top Rated</a></li>
                  <li><a href="/movies?filter=now_playing" className="hover:text-white transition-colors">Now Playing</a></li>
                  <li><a href="/movies?filter=upcoming" className="hover:text-white transition-colors">Upcoming</a></li>
                  <li><a href="/movies?filter=trending" className="hover:text-white transition-colors">Trending</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-3 text-sm">TV Shows</h4>
                <ul className="space-y-2 text-sm text-gray-500">
                  <li><a href="/tv?filter=popular" className="hover:text-white transition-colors">Popular</a></li>
                  <li><a href="/tv?filter=top_rated" className="hover:text-white transition-colors">Top Rated</a></li>
                  <li><a href="/tv?filter=on_air" className="hover:text-white transition-colors">On Air</a></li>
                  <li><a href="/tv?filter=trending" className="hover:text-white transition-colors">Trending</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-3 text-sm">Faynx Streamx</h4>
                <p className="text-sm text-gray-600 leading-relaxed">Free streaming of movies and TV shows. Powered by TMDB.</p>
              </div>
            </div>
            <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-2xl font-['Bebas_Neue'] tracking-widest text-white">Faynx Streamx</span>
              <p className="text-xs text-gray-700">© {new Date().getFullYear()} Faynx Streamx</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
