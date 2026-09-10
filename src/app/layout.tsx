import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Suspense } from "react";
import "./globals.css";

import { AuthProvider } from "@/context/AuthContext";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: {
    default: "FAYNX STREAMX",
    template: "%s | FAYNX STREAMX",
  },

  description:
    "FAYNX STREAMX — Streaming platform for discovering movies and TV shows.",

  keywords: [
    "FAYNX",
    "FAYNX STREAMX",
    "movies",
    "TV shows",
    "streaming",
    "movie streaming",
    "TV streaming",
  ],

  icons: {
    icon: [
      {
        url: "/favicon.ico",
      },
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
    ],

    apple: "/apple-touch-icon.png",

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

  openGraph: {
    title: "FAYNX STREAMX",
    description:
      "FAYNX STREAMX — Discover movies and TV shows.",
    type: "website",
    siteName: "FAYNX STREAMX",
  },

  twitter: {
    card: "summary_large_image",
    title: "FAYNX STREAMX",
    description:
      "FAYNX STREAMX — Discover movies and TV shows.",
  },

  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#e50914",
  colorScheme: "dark",
};

const footerColumns = [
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
      ["Telegram", "https://t.me/faynx_me"],
    ],
  },
] as const;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Quge5 ad network */}
        <script
          async
          src="https://quge5.com/88/tag.min.js"
          data-zone="276835"
          data-cfasync="false"
        />

        {/* Google AdSense */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3905506819265768"
          crossOrigin="anonymous"
        />

        {/* Browser / Windows theme */}
        <meta
          name="theme-color"
          content="#e50914"
        />

        <meta
          name="msapplication-TileColor"
          content="#e50914"
        />

         {/* ProfitOn domain verification */}
  <meta
    name="profiton-domain-verification"
    content="936bbcae29b2843c1804989bb33afef33e85c643036852c324523733e5a67d1a"
  />
</head>


      <body
        style={{
          background: "#080808",
          margin: 0,
        }}
      >
        <AuthProvider>
          <Suspense fallback={null}>
            <GoogleAnalytics />
          </Suspense>
          <div className="relative min-h-screen">
            {/* =========================================
                GLOBAL AMBIENT BACKGROUND
            ========================================= */}
            <div
              className="fixed inset-0 pointer-events-none overflow-hidden"
              style={{
                zIndex: 0,
              }}
              aria-hidden="true"
            >
              {/* Red ambient glow */}
              <div
                style={{
                  position: "absolute",
                  top: "-20%",
                  left: "30%",
                  width: "60vw",
                  height: "60vw",
                  background:
                    "radial-gradient(circle, rgba(229,9,20,0.04) 0%, transparent 70%)",
                  borderRadius: "50%",
                  filter: "blur(40px)",
                }}
              />

              {/* Orange ambient glow */}
              <div
                style={{
                  position: "absolute",
                  bottom: "-10%",
                  right: "10%",
                  width: "40vw",
                  height: "40vw",
                  background:
                    "radial-gradient(circle, rgba(255,107,53,0.03) 0%, transparent 70%)",
                  borderRadius: "50%",
                  filter: "blur(40px)",
                }}
              />
            </div>

            {/* =========================================
                NAVBAR
            ========================================= */}
            <Navbar />

            {/* =========================================
                MAIN CONTENT
            ========================================= */}
            <main
              className="relative pb-20 md:pb-0"
              style={{
                zIndex: 1,
              }}
            >
              {children}
            </main>

            {/* =========================================
                FOOTER
            ========================================= */}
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
                {/* Footer navigation */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
                  {footerColumns.map((column) => (
                    <div key={column.h}>
                      <p
                        className="text-[10px] font-bold uppercase tracking-widest mb-4"
                        style={{
                          color: "rgba(229,9,20,0.7)",
                        }}
                      >
                        {column.h}
                      </p>

                      <ul className="space-y-2.5">
                        {column.links.map(
                          ([label, href]) => (
                            <li key={href}>
                              <Link
                                href={href}
                                className="text-sm text-gray-600 hover:text-white transition-colors duration-200"
                              >
                                {label}
                              </Link>
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  ))}
                </div>

                {/* Footer bottom */}
                <div
                  className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4"
                  style={{
                    borderTop:
                      "1px solid rgba(229,9,20,0.08)",
                  }}
                >
                  {/* Brand */}
                  <div className="flex items-center gap-3">
                    {/* Logo */}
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
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                      >
                        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                      </svg>
                    </div>

                    {/* Brand text */}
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
                        Your entertainment destination
                      </div>
                    </div>
                  </div>

                  {/* Copyright */}
                  <p className="text-xs text-gray-700 text-center sm:text-right">
                    © {new Date().getFullYear()} FAYNX
                    STREAMX · Powered by TMDB &amp;
                    Firebase
                  </p>
                </div>
              </div>
            </footer>

            <a
              className="telegram-float"
              href="https://t.me/faynx_me"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Need Help? Contact us on Telegram"
              title="Need help? Contact us on Telegram"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M21.9 3.7 18.6 20c-.25 1.15-.9 1.44-1.82.9l-5.03-3.71-2.43 2.34c-.27.27-.5.5-1.03.5l.37-5.12 9.32-8.42c.4-.37-.09-.57-.62-.2L5.82 13.62.86 12.07c-1.08-.34-1.1-1.08.23-1.58L20.46 3c.91-.34 1.7.2 1.44.7Z" />
              </svg>
              <span>Need Help?</span>
            </a>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}