# ⚡ FAYNX STREAMX

Premium 3D streaming platform — Next.js 14 · Firebase Auth · TMDB · 5 Embed Servers

---

## 🚀 Quick Start

**Double-click `INSTALL.bat`** — sets up everything automatically.

Or manually in PowerShell:
```powershell
cd StreamVault
npm install
copy .env.local.example .env.local
notepad .env.local          # paste your TMDB key
npm run dev                 # open http://localhost:3000
```

---

## 🔑 Get Free TMDB Key (2 min)

1. Go to **https://www.themoviedb.org/settings/api**
2. Sign up free → Create API key (v3 auth)
3. Paste into `.env.local` as `NEXT_PUBLIC_TMDB_API_KEY`
4. Restart server: `npm run dev`

> Firebase is **already pre-configured** — no changes needed.

---

## 🔐 Enable Firebase Auth (one-time)

**https://console.firebase.google.com** → project `streamx-faynx-tech`:

1. **Authentication → Sign-in method**
2. Enable: **Email/Password** ✅
3. Enable: **Google** ✅
4. Enable: **GitHub** ✅
5. Enable: **Phone** ✅ and add your deployed domain under **Authentication → Settings → Authorized domains**
   - Create OAuth App at github.com/settings/developers
   - Callback URL: `https://faynx-streamx.firebaseapp.com/__/auth/handler`

## 💳 Premium payments

The site now uses manual payment verification and one-time Premium Codes. The only plans are Weekly (₹49 / 7 days), Monthly (₹99 / 30 days), and Yearly (₹299 / 365 days). Configure UPI ID, QR, instructions, currencies, prices, and durations from the admin Premium / Payments screen.

Premium activation is performed only by the authenticated redemption API after an authorized admin verifies the payment and generates a code. Configure these server-only Vercel variables:

- `FIREBASE_SERVICE_ACCOUNT_KEY` for protected payment/admin writes
- `NEXT_PUBLIC_ADMIN_EMAILS` for the server-side admin allowlist

The public settings endpoint detects India from the deployment country or browser locale and returns INR. Other supported currencies use the configured admin prices, with USD as fallback.

---

## 🔧 Fix ECONNRESET Error

If you see `fetch failed / ECONNRESET` in the console:

```
NEXT_PUBLIC_TMDB_API_KEY=your_tmdb_api_key_here   ← this is wrong
NEXT_PUBLIC_TMDB_API_KEY=abc123xyz456              ← this is right
```

Test your key: `https://api.themoviedb.org/3/movie/popular?api_key=YOUR_KEY`
- ✅ JSON with movies → key works
- ❌ `{"status_code":7}` → wrong key

---

## 📋 All Pages

| Page | Route |
|---|---|
| Home | `/` |
| Browse Movies | `/movies?filter=popular\|top_rated\|now_playing\|upcoming\|trending` |
| Browse TV | `/tv?filter=popular\|top_rated\|on_air\|trending` |
| Movie Detail | `/movie/[id]` |
| TV Show + Seasons | `/tv/[id]` |
| Movie Player | `/watch/movie/[id]` |
| TV Episode Player | `/watch/tv/[id]/[season]/[episode]` |
| Search | `/search?q=...` |
| Sign In | `/login` |
| Create Account | `/signup` |
| My Watchlist | `/watchlist` |
| My Profile | `/profile` |

---

## 🎮 Player Servers

| Button | Server | Notes |
|---|---|---|
| S1 | VidSrc.to | Best quality — default |
| S2 | VidSrc.me | Good backup |
| S3 | 2Embed | Fast CDN |
| S4 | MultiEmbed | Extra backup |
| S5 | NXSha | Original source |

Switch servers anytime with the **Switch Server** button.

---

## 🗂 Project Structure

```
StreamVault/
├── INSTALL.bat              ← Double-click to setup
├── .env.local.example       ← Copy to .env.local
├── package.json
├── src/
│   ├── app/
│   │   ├── page.tsx             Home
│   │   ├── layout.tsx           Root layout + footer
│   │   ├── loading.tsx          Spinner
│   │   ├── error.tsx            Error boundary (shows TMDB key fix)
│   │   ├── not-found.tsx        404
│   │   ├── login/               Sign in
│   │   ├── signup/              Create account
│   │   ├── profile/             User profile
│   │   ├── watchlist/           My watchlist
│   │   ├── movie/[id]/          Movie details
│   │   ├── tv/[id]/             TV show + seasons/episodes
│   │   ├── movies/              Browse movies
│   │   ├── tv/                  Browse TV
│   │   ├── search/              Search
│   │   ├── watch/movie/[id]/    5-server movie player
│   │   ├── watch/tv/.../        5-server TV player + nav
│   │   └── api/tv/.../          Season episodes API
│   ├── components/
│   │   ├── Navbar.tsx           Glassmorphism nav + auth
│   │   ├── HeroBanner.tsx       3D auto-rotating hero
│   │   ├── MediaRow.tsx         Horizontal glow rows
│   │   ├── MediaCard.tsx        3D poster cards
│   │   ├── EmbedPlayer.tsx      5-server player switcher
│   │   ├── TVEpisodeNav.tsx     Season/episode navigation
│   │   ├── SeasonAccordion.tsx  Expandable episode lists
│   │   ├── WatchlistButton.tsx  Auth-aware bookmark
│   │   ├── BrowsePage.tsx       Grid browse + pagination
│   │   ├── GenreBrowse.tsx      Genre grid with emojis
│   │   ├── SearchClient.tsx     Search + history
│   │   └── AuthPage.tsx         Login/signup + OAuth
│   ├── context/
│   │   └── AuthContext.tsx      Global auth + Firestore watchlist
│   ├── lib/
│   │   ├── firebase.ts          Firebase init + auth helpers
│   │   └── tmdb.ts              TMDB API client
│   ├── hooks/
│   │   └── useSearchHistory.ts  localStorage search history
│   └── types/
│       └── index.ts             TypeScript types
└── public/
    └── ph*.png                  Placeholder images
```

---

## 🌐 Deploy to Vercel

```bash
npx vercel
```
Add env vars in Vercel Dashboard → Project → Settings → Environment Variables.

---

## 🛠 Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 14 | App Router, Server Components, API routes |
| TypeScript | Type safety |
| Tailwind CSS | Utility styling |
| Orbitron font | Display/headings |
| Inter font | Body text |
| Firebase 10 | Auth (Email, Google, GitHub) + Firestore |
| TMDB API | Movie/TV metadata, images, search |
| 5 Embed Sources | VidSrc, 2Embed, MultiEmbed, NXSha |
| lucide-react | Icons |
