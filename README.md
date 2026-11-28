# FAYNX STREAMX

Movie and TV discovery, search, details, and playback built with Next.js 15, TMDB, and Firebase Authentication. The app runs on Cloudflare Workers through OpenNext.

## Local development

1. Install dependencies with `npm install`.
2. Copy `.env.local.example` to `.env.local` and fill in the public Firebase web configuration and TMDB API key.
3. Run `npm run dev` and open `http://localhost:3000`.

## Firebase Authentication setup

In the Firebase console for the web app, enable Email/Password, Google, GitHub, and Phone providers as needed. Add the local and production hostnames to Authentication's authorized domains. For GitHub, configure the OAuth app callback URL shown in the Firebase provider settings.

Set these public Firebase configuration variables in the build environment before running the production build if you do not want to use the existing project defaults. Next.js inlines `NEXT_PUBLIC_*` values into the client bundle at build time:

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` (optional)

These values identify the Firebase web app and are safe for browser use. Do not put service-account credentials or other server secrets in `NEXT_PUBLIC_*` variables. Firebase Auth provider configuration, OAuth callback settings, and authorized domains must also be configured in Firebase and the relevant OAuth provider consoles.

The app also needs `NEXT_PUBLIC_TMDB_API_KEY` for TMDB metadata and images.

## Routes

- `/` — Home and trending titles
- `/movies` and `/tv` — Browse and filter
- `/movie/[id]` and `/tv/[id]` — Details
- `/watch/movie/[id]` and `/watch/tv/[id]/[season]/[episode]` — Playback
- `/search` — Search
- `/login` and `/signup` — Firebase Authentication
- `/profile` — Display name and account basics

## Android app

The Android project in [`android/`](android/) is a native Kotlin/Jetpack Compose app for browsing and searching movies and TV, viewing details, and selecting episodes. Playback uses the authorized provider's embedded player. See [`android/README.md`](android/README.md) for API configuration and APK build instructions.

## Cloudflare Workers

Build and preview locally with:

```sh
npx opennextjs-cloudflare build
npx opennextjs-cloudflare preview
```

Deploy only when intended with:

```sh
npx opennextjs-cloudflare deploy
```

`wrangler.jsonc` configures Worker `faynx-streamz-new`, Node.js compatibility, `.open-next/assets`, and exactly one D1 binding: `DB` to `faynx-entitlements`, ID `f0588d53-2502-4202-9755-ee0597c88aaf`, migrations directory `migrations`. No placeholder database ID needs replacement. Provide the public Firebase and TMDB variables to the Cloudflare build environment so they are included in the generated client bundle.

## Admin dashboard, codes, and ads-free access

The admin API verifies Firebase ID tokens using the Firebase Secure Token Service JWK set and the Web Crypto API. It checks the RS256 signature, `kid`, issuer, audience, subject, issue time, expiry, and authentication time. Administrator access requires the signed Firebase custom claim `{ "admin": true }`. The public `NEXT_PUBLIC_ADMIN_EMAILS` value is not used and must not be used to authorize administrators. After Firebase sign-in, `/api/session` places the verified ID token in a short-lived `Secure`, `HttpOnly`, `SameSite=Lax` cookie so the server-rendered `/admin` page can check the claim before returning dashboard content. Administrative APIs separately require a bearer token and the claim. These routes use OpenNext's supported Node.js runtime with Worker APIs; this adapter does not support Next's `runtime = "edge"` setting.

### Provision the first administrator

Use `scripts/set-admin-claim.mjs` from a trusted local workstation. It defaults to dry-run and never runs automatically. The service-account private key shared in chat is compromised: do not use it. Revoke that exact key as described below. The script reads credentials from `FIREBASE_SERVICE_ACCOUNT_PATH` or `GOOGLE_APPLICATION_CREDENTIALS`; `.gitignore` excludes common Firebase service-account JSON names. Install Firebase Admin locally when ready with `npm install --no-save firebase-admin`.

Find your own account in Firebase Console > Authentication > Users, open its user record, and copy the UID. Confirm it belongs to you; do not infer it from email or project ownership. Set the environment variable to a protected, uncompromised credential file for `streamx-faynx-tech`, then run a dry-run and inspect the UID/project before confirming:

```powershell
$env:FIREBASE_SERVICE_ACCOUNT_PATH = 'C:\secure\streamx-faynx-tech-admin.json'
node scripts/set-admin-claim.mjs YOUR_CONFIRMED_FIREBASE_UID
node scripts/set-admin-claim.mjs YOUR_CONFIRMED_FIREBASE_UID --confirm
```

The helper verifies the credential project, retrieves the user by UID, preserves other custom claims, and modifies only `admin`. To revoke admin, run with `--revoke` first as a dry-run, then use `--revoke --confirm`. Refresh the Firebase ID token or sign out and back in. Existing tokens may retain the old claim until expiry.

### Revoke the exposed service-account key

In Google Cloud Console, open IAM & Admin > Service Accounts, select the service account identified by the exposed JSON's `client_email`, open Keys, and delete only the key whose ID matches that file's `private_key_id`. Do not delete unrelated keys. The file is compromised and must not be used. If no safe credential with the needed Firebase Authentication permissions exists, create/use a replacement only after revoking the exposed key and store it outside the repository with restrictive local permissions. This repository cannot revoke a Google Cloud key.

### D1 setup and deployment

The Worker uses the existing D1 binding `DB` for `faynx-entitlements` (ID `f0588d53-2502-4202-9755-ee0597c88aaf`). From the repository root, inspect remote migration state first and apply only any pending migration:

```sh
npx wrangler d1 migrations list faynx-entitlements --remote
# Apply remotely only if the list shows a pending migration:
npx wrangler d1 migrations apply faynx-entitlements --remote
npx wrangler d1 migrations apply faynx-entitlements --local
npm run typecheck
npm test
npm run build
npm run deploy
```

Migrations `0001_entitlements.sql` and `0002_allow_repeat_redemptions.sql` create `redeem_codes`, `redemptions`, `user_entitlements`, `admin_audit_logs`, and `rate_limits`. No Firestore collection or Firebase Admin server credential is required at runtime. `NEXT_PUBLIC_FIREBASE_PROJECT_ID` must match the Firebase project configured in the browser and defaults to `streamx-faynx-tech`; the verifier uses this public project identifier only to validate token issuer and audience. Keep the D1 binding and migrations applied in each production environment. The Cloudflare account needs permission to inspect/apply migrations.

The D1 batch used for redemption atomically claims a code with a one-request nonce, extends the UID entitlement, writes redemption history, and records the audit event. Default code capacity is one; durations accept minutes, hours, or days and are capped at ten years. Rate-limit counters are stored in D1. Codes are SHA-256 hashed at rest; the plaintext appears only in the generate response and the admin browser's one-time result panel. Export contains code metadata and hashes are never exposed.

### Admin workflows and limits

- `/admin` and `/api/admin` support D1-backed overview, users with entitlement records, code generation/list/export/revoke, entitlement grant/expiry adjustment/revoke, redemption history, and audit logs. API data requests require a signed Firebase token and an admin custom claim; write operations are validated and audited.
- `/redeem` requires Firebase sign-in. The redemption API returns clear invalid, window-closed, exhausted, or revoked errors. A code with capacity greater than one may be used more than once, including by the same UID.
- The users view can search only UIDs already present in `user_entitlements`. A total Firebase registered-user count and email lookup are not available because this Worker does not use Firebase Admin's user directory API. Traffic and ad-network statistics are not connected and are not represented as real analytics.
- Admin API rows are capped at the latest 100 records per view; the UI paginates that returned set locally. Code export is likewise capped at the latest 100 rows.

### Advertising behavior

The directly rendered AdSense banner units and the site's informational `AdOverlay` in `src/components/AdBanner.tsx` are suppressed for active entitlements. The global ad scripts previously inserted in `src/app/layout.tsx` and `src/context/AuthContext.tsx` are initialized only after the signed-in user's entitlement check says they do not have active access. If access becomes active after those scripts have already run, the page reloads once to initialize cleanly with the entitlement applied. Third-party providers can inject or retain their own creatives, and this code cannot undo a placement already served by a provider. Verify the provider account terms and test each provider's behavior; the site does not claim control over ads served outside its direct placements or over provider-side behavior.

### External playback providers

`src/lib/playback.ts` enables Nxsha for movie content after the site owner confirmed catalog-wide permission. Movie URLs use the documented `/embed/movie/{tmdbId}?color=netflix` pattern and are built from validated numeric TMDB IDs; arbitrary iframe URLs are not accepted. The [Nxsha embed page](https://web.nxsha.space/embed) documents optional `lang` and `sub` parameters with ISO 639-1 codes; they are omitted by default. TV series and anime series remain on the fallback because the available Nxsha documentation does not provide a verifiable TV iframe URL and season/episode mapping. Anime films use the movie route. The iframe error handler detects browser-level load failures; cross-origin player errors or missing sources may only be visible inside the provider frame. A constructed URL does not guarantee availability or successful playback.

#### Safe local movie playback check

The checked-in configuration has `allowAllMovies: true` based on the site owner's catalog-wide authorization confirmation. Do not reuse this setting for a provider or catalog for which that authorization does not apply. The allowlist remains empty; all valid movie TMDB IDs use the movie URL format.

For a local movie check, use any valid movie TMDB ID. The provider constructs the URL from that ID:

```ts
nxsha: {
  enabled: true,
  allowAllMovies: true,
  authorizedMovieIds: [],
  authorizedTvIds: [],
},
```

Start the app with `npm run dev`, open `http://localhost:3000/movie/<TMDB_MOVIE_ID>`, and select **Watch Now**. The details page should open `/watch/movie/<TMDB_MOVIE_ID>`. The iframe URL should be `https://nxsha.space/embed/movie/<TMDB_MOVIE_ID>?color=netflix` (plus only explicitly configured `lang`/`sub` parameters). The frame uses a descriptive title, a 16:9 layout, and fullscreen/autoplay/picture-in-picture/encrypted-media permissions.

An iframe appearing or loading, and passing code tests, do not establish that the title is playable. Confirm playback only if a title visibly starts in the browser. A blocked frame, provider error, or unavailable source should be reported as unavailable; cross-origin provider errors may not trigger the browser's iframe `onError` handler. Do not inspect, copy, or share cookies, Firebase tokens, or environment variables as part of this check. TV series remain on the fallback.

### Local development and verification

`next.config.mjs` initializes the OpenNext Cloudflare dev proxy for `next dev`; use the local D1 migration command before testing APIs. D1 is not available to the dashboard until the binding is configured and migrations are applied. If the binding is absent, protected APIs respond with `503` rather than showing mock data. Tests exercise Firebase signature and claims validation, admin claim authorization, concurrent D1 redemption claims, expiry, revocation, and entitlement checks.
