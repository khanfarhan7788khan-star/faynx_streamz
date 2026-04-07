# 🎬Faynx Streamx — Netflix-Style Streaming Site

Full-featured streaming platform built with **Next.js 14**, **Firebase Auth**, **TMDB API** & **nxsha.app embeds**.

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔐 **Auth System** | Email/Password · Google · GitHub · Password Reset |
| 👤 **User Profiles** | Display name, avatar, edit profile, join date |
| 🔖 **Cloud Watchlist** | Saved to Firestore, synced across devices in real-time |
| 🏠 **Home Page** | Auto-rotating hero banner + 9 content rows |
| 🎬 **Movie Pages** | Full details, cast, crew, genres, budget, recommendations |
| 📺 **TV Show Pages** | Seasons & episodes accordion, lazy-loaded per season |
| ▶️ **Video Player** | Embedded via nxsha.app, prev/next episode nav |
| 🔍 **Search** | Multi-search with filters, recent history |
| 🎭 **Browse** | Movies & TV with filters + pagination |
| 🎪 **Genre Browse** | Browse movies by genre from home |
| 📱 **Responsive** | Mobile-first, works on all screen sizes |

---

## 🚀 Quick Start

### Step 1 — Install dependencies
```bash
cdFaynx Streamx
npm install
```

### Step 2 — Configure environment
```bash
copy .env.local.example .env.local
notepad .env.local
```

Only change the TMDB key — Firebase is pre-configured:
```env
NEXT_PUBLIC_TMDB_API_KEY=your_key_here   ← GET FREE KEY BELOW
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyDJ-xekgVrAwTzI_Mwskkff4QT1p_RYFzQ  ← already set
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=faynx-streamx.firebaseapp.com           ← already set
NEXT_PUBLIC_FIREBASE_PROJECT_ID=faynx-streamx                            ← already set
```

**Get free TMDB key:** https://www.themoviedb.org/settings/api

### Step 3 — Enable Firebase Auth providers
Go to https://console.firebase.google.com → `faynx-streamx` project:
1. **Authentication → Sign-in method**
2. Enable: **Email/Password**, **Google**, **GitHub**
3. For GitHub: create OAuth app at https://github.com/settings/developers

### Step 4 — Run
```bash
npm run dev
```
Open http://localhost:3000

---

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx                    # Home
│   ├── layout.tsx                  # Root layout + footer
│   ├── loading.tsx                 # Global loading state
│   ├── error.tsx                   # Global error boundary
│   ├── not-found.tsx               # 404 page
│   ├── login/page.tsx              # Sign in
│   ├── signup/page.tsx             # Create account
│   ├── profile/page.tsx            # User profile
│   ├── watchlist/page.tsx          # My watchlist
│   ├── movie/[id]/page.tsx         # Movie details
│   ├── tv/[id]/page.tsx            # TV show details
│   ├── movies/page.tsx             # Browse movies
│   ├── tv/page.tsx                 # Browse TV shows
│   ├── search/page.tsx             # Search
│   ├── watch/movie/[id]/           # Movie player
│   ├── watch/tv/[id]/[s]/[e]/      # TV episode player
│   └── api/tv/[id]/season/[s]/     # Season episodes API
├── components/
│   ├── Navbar.tsx                  # Top nav with auth menu
│   ├── AuthPage.tsx                # Login/Signup unified component
│   ├── HeroBanner.tsx              # Auto-scrolling hero
│   ├── MediaRow.tsx                # Horizontal scroll rows
│   ├── MediaCard.tsx               # Poster card with watchlist
│   ├── BrowsePage.tsx              # Grid browse + pagination
│   ├── GenreBrowse.tsx             # Genre grid
│   ├── EmbedPlayer.tsx             # Video embed iframe
│   ├── TVEpisodeNav.tsx            # Episode navigation
│   ├── SeasonAccordion.tsx         # Season/episode accordion
│   ├── WatchlistButton.tsx         # Auth-aware bookmark button
│   ├── ProfileClient.tsx           # Profile page client
│   └── SearchClient.tsx            # Search UI
├── context/
│   └── AuthContext.tsx             # Global auth + watchlist state
├── lib/
│   ├── firebase.ts                 # Firebase init + all auth/DB helpers
│   └── tmdb.ts                     # TMDB API client
├── hooks/
│   └── useLocalStorage.ts          # Search history hook
└── types/
    └── index.ts                    # TypeScript types
```

---

## 🔧 Tech Stack
- **Next.js 14** (App Router, Server Components)
- **TypeScript**
- **Tailwind CSS** + Outfit font + Bebas Neue
- **Firebase 10** (Auth + Firestore)
- **TMDB API** (metadata, images)
- **nxsha.app** (video embed player)
- **lucide-react** (icons)

---

## 🌐 Deploy to Vercel
```bash
npx vercel
```
Add env vars in Vercel dashboard → Project → Settings → Environment Variables.
