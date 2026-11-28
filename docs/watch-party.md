# Watch Party setup

Watch Party uses the existing Firebase Authentication client and the existing Cloudflare D1 binding (`DB`). It does not add Firebase apps, Realtime Database, service account keys, or a playback provider. The D1 room tables are private server data accessed only by authenticated `/api/watch-party` routes.

## Database migration

Apply `migrations/0003_watch_party.sql` to the D1 database bound as `DB` before enabling the feature. For local development:

```sh
npx wrangler d1 migrations apply faynx-entitlements --local
```

The local D1 migration history showed `0003_watch_party.sql` pending, and the local database lacked `watch_party_rooms`; applying it locally resolved that setup gap. To inspect a deployed database after Cloudflare credentials are available, run `npx wrangler d1 migrations list faynx-entitlements --remote`. Apply the migration remotely only after confirming that the configured database is staging, using `npx wrangler d1 migrations apply faynx-entitlements --remote` against that staging binding.

The current `wrangler.jsonc` binds `DB` to the configured `faynx-entitlements` database and does not define a separate preview database. Do not apply the migration remotely until that binding is confirmed to be the intended staging database. For an isolated preview, create a staging D1 database and configure the preview binding to its ID before applying the migration there. No production migration or deployment is run by this change.

## Preview flow

1. Configure the preview environment with Firebase Authentication and a staging D1 binding that has the existing entitlement migrations and `0003_watch_party.sql` applied.
2. Build and run the Cloudflare preview using the repository's `npm run preview` script.
3. Sign in with two test accounts. Open `/watch-party`, create both access modes, and verify the creator occupies one seat.
4. Test an invite link with its token and a room code without a token. Confirm cross-mode joins fail, then test chat, leave, reconnect, room expiry, and a full room.
5. Confirm movie and TV episode rooms use the existing `resolvePlayback()` result. TV rooms retain their TMDB ID, season, and episode, and the resolver builds the current Nxsha episode URL without a Watch Party-specific URL implementation.

## Enforcement and limits

- The API verifies Firebase ID tokens using the existing Worker-compatible verifier and rate limits room requests and chat sends.
- Room capacities have a SQL `CHECK` constraint and are enforced on the server in the same conditional insert that adds each member. D1 serializes writes, so simultaneous joins cannot claim the final seat twice. The creator is inserted as the first member in the room creation batch.
- Invitation values are generated with Web Crypto and only their SHA-256 hashes are stored in the private D1 room table. The plaintext token is returned only once on room creation and is required on invite-link joins. Shared links carry the token in the URL fragment; the browser removes it after reading, and fragments are not sent in HTTP requests or referrer headers. Room codes are generated separately and cannot substitute for invitation tokens.
- Rooms expire after six hours. Expired and closed rows are removed when a new room is created; expired rooms are rejected immediately even before cleanup.
- Chat is limited to 500 characters, retained to the latest 200 messages per room, and rate limited per authenticated UID.
- D1 polling is scoped to the room page and stops when it unmounts. It refreshes room state and chat every four seconds; this is not a global listener and does not run on normal playback pages.
- The app embeds `https://nxsha.space/embed/...` as a cross-origin iframe. The published [Nxsha embed documentation](https://web.nxsha.space/embed) describes embed/query options, but no active Play, Pause, Seek, state, or current-time control API. A related [ScreenScape message API](https://nxsha.screenscape.me/embed) lists saved-progress/history requests only, on a different embed domain; it does not document active playback controls and is not used here. Synchronized playback is therefore unavailable. The room page uses the existing resolver and leaves the normal player unchanged.
- Capacity 99 is a product limit; it does not guarantee that the video provider or the current four-second polling model will scale to 99 active viewers.
- Unexpected API failures are logged with the operation, phase, safe error category, and (for known missing-table failures) the allowlisted table name. Request bodies, Firebase credentials, and invite tokens are never logged.
