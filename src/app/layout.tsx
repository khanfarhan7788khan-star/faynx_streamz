import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: {
    default: "FAYNX STREAMX",
    template: "%s | FAYNX STREAMX",
  },
  description:
    "FAYNX STREAMX — Premium streaming platform. Watch movies and TV shows in HD across 17+ servers.",
  icons: {
    icon: [
      {
        url: "/favicon-16x16.png",
        sizes: "16x16",
        type: "image/png",
      },
      {
        url: "/favicon-32x32.png",
        sizes: "32x32",
        type: "image/png",
      },
      {
        url: "/favicon.ico",
      },
    ],
    apple: [
      {
        url: "/apple-touch-icon.png",
      },
    ],
    other: [
      {
        rel: "android-chrome-192x192",
        url: "/android-chrome-192x192.png",
      },
      {
        rel: "android-chrome-512x512",
        url: "/android-chrome-512x512.png",
      },
    ],
  },
  manifest: "/site.webmanifest",
  keywords: [
    "streaming",
    "movies",
    "tv shows",
    "watch online",
    "faynx",
    "streamx",
    "free streaming",
  ],
  openGraph: {
    title: "FAYNX STREAMX",
    description: "Premium free streaming — Movies & TV Shows in HD",
    type: "website",
    siteName: "FAYNX STREAMX",
  },
};

export const viewport: Viewport = {
  themeColor: "#e50914",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link
          rel="icon"
          href="/favicon-32x32.png"
          type="image/png"
          sizes="32x32"
        />
        <link
          rel="icon"
          href="/favicon-16x16.png"
          type="image/png"
          sizes="16x16"
        />
        <link
          rel="apple-touch-icon"
          href="/apple-touch-icon.png"
        />
        <meta name="theme-color" content="#e50914" />
        <meta
          name="msapplication-TileColor"
          content="#e50914"
        />
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3905506819265768"
          crossOrigin="anonymous"
        />
      </head>

      <body style={{ background: "#080808" }}>
        {/* FAYNX Advertisement Script */}
        <Script
          src="https://quge5.com/88/tag.min.js"
          data-zone="270463"
          data-cfasync="false"
          strategy="afterInteractive"
        />

        

        <AuthProvider>
          <div className="relative min-h-screen">

            {/* Global ambient glow */}
            <div
              className="fixed inset-0 pointer-events-none overflow-hidden"
              style={{ zIndex: 0 }}
            >
              <div
                style={{
                  position: "absolute",
                  top: "-20%",
                  left: "30%",
                  width: "60vw",
                  height: "60vw",
                  background:
                    "radial-gradient(circle,rgba(229,9,20,0.04) 0%,transparent 70%)",
                  borderRadius: "50%",
                  filter: "blur(40px)",
                }}
              />

              <div
                style={{
                  position: "absolute",
                  bottom: "-10%",
                  right: "10%",
                  width: "40vw",
                  height: "40vw",
                  background:
                    "radial-gradient(circle,rgba(255,107,53,0.03) 0%,transparent 70%)",
                  borderRadius: "50%",
                  filter: "blur(40px)",
                }}
              />
            </div>

            {/* Navbar */}
            <Navbar />

            {/* Main Content */}
            <main
              className="relative"
              style={{ zIndex: 1 }}
            >
              {children}
            </main>

            {/* Footer */}
            <footer
              className="relative mt-24 py-16 px-6"
              style={{
                background: "rgba(10,10,10,0.98)",
                borderTop:
                  "1px solid rgba(229,9,20,0.1)",
                zIndex: 1,
              }}
            >
              <div className="max-w-7xl mx-auto">

                <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
                  {[
                    {
                      h: "Navigate",
                      links: [
                        ["Home", "/"],
                        ["Movies", "/movies"],
                        ["TV Shows", "/tv"],
                        ["Search", "/search"],
                        ["Watchlist", "/watchlist"],
                      ],
                    },
                    {
                      h: "Movies",
                      links: [
                        ["Popular", "/movies?filter=popular"],
                        ["Top Rated", "/movies?filter=top_rated"],
                        ["Now Playing", "/movies?filter=now_playing"],
                        ["Upcoming", "/movies?filter=upcoming"],
                      ],
                    },
                    {
                      h: "TV Shows",
                      links: [
                        ["Popular", "/tv?filter=popular"],
                        ["Top Rated", "/tv?filter=top_rated"],
                        ["On Air", "/tv?filter=on_air"],
                        ["Trending", "/tv?filter=trending"],
                      ],
                    },
                    {
                      h: "Account",
                      links: [
                        ["Sign In", "/login"],
                        ["Sign Up", "/signup"],
                        ["Profile", "/profile"],
                        ["Watchlist", "/watchlist"],
                      ],
                    },
                  ].map((col) => (
                    <div key={col.h}>
                      <p
                        className="text-[10px] font-bold uppercase tracking-widest mb-4"
                        style={{
                          color: "rgba(229,9,20,0.7)",
                        }}
                      >
                        {col.h}
                      </p>

                      <ul className="space-y-2.5">
                        {col.links.map(([label, href]) => (
                          <li key={href}>
                            <a
                              href={href}
                              className="text-sm text-gray-600 hover:text-white transition-colors"
                            >
                              {label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div
                  className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4"
                  style={{
                    borderTop:
                      "1px solid rgba(229,9,20,0.08)",
                  }}
                >
                  <div className="flex items-center gap-3">

                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center"
                      style={{
                        background:
                          "linear-gradient(135deg,#e50914,#c50812)",
                        boxShadow:
                          "0 0 16px rgba(229,9,20,0.4)",
                      }}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="white"
                      >
                        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                      </svg>
                    </div>

                    <div>
                      <div
                        className="font-['Orbitron'] text-sm tracking-[0.18em]"
                        style={{
                          background:
                            "linear-gradient(135deg,#ff4444,#e50914,#ff6b35)",
                          WebkitBackgroundClip:
                            "text",
                          WebkitTextFillColor:
                            "transparent",
                        }}
                      >
                        FAYNX STREAMX
                      </div>

                      <div className="text-[10px] text-gray-700 mt-0.5">
                        Premium streaming experience
                      </div>
                    </div>

                  </div>

                  <p className="text-xs text-gray-700">
                    © {new Date().getFullYear()} FAYNX STREAMX ·
                    Powered by TMDB &amp; Firebase
                  </p>
                </div>

              </div>
            </footer>

          </div>
        </AuthProvider>
      </body>
    </html>
  );
}