import { authenticate, database, hashToken, respond, respondError, ROOM_LIFETIME_MS, validMedia, validName } from "@/lib/watch-party-server";
import { isValidRoomCapacity } from "@/lib/watch-party";

function randomRoomCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return [...bytes].map((byte) => alphabet[byte % alphabet.length]).join("");
}

export async function POST(request: Request) {
  let phase = "authentication_and_rate_limit";
  try {
    const user = await authenticate(request);
    phase = "request_validation";
    const input = await request.json() as Record<string, unknown>;
    if (!isValidRoomCapacity(input.capacity)) {
      return respond({ error: "Capacity must be between 2 and 99." }, 400);
    }
    if (input.accessMode !== "room_code" && input.accessMode !== "invite_link") {
      return respond({ error: "Choose Room Code or Invite Link." }, 400);
    }
    if (!validMedia(input) || !validName(input.title)) {
      return respond({ error: "Enter valid movie or episode details." }, 400);
    }

    phase = "database_binding";
    const db = database();
    const now = Date.now();
    phase = "expired_room_cleanup";
    await db.prepare("DELETE FROM watch_party_rooms WHERE expires_at <= ? OR closed_at IS NOT NULL").bind(now).run();
    const expiry = now + ROOM_LIFETIME_MS;
    const tokenBytes = input.accessMode === "invite_link" ? crypto.getRandomValues(new Uint8Array(32)) : null;
    const token = tokenBytes ? [...tokenBytes].map((byte) => byte.toString(16).padStart(2, "0")).join("") : null;
    const tokenHash = token ? await hashToken(token) : null;

    for (let attempt = 0; attempt < 3; attempt++) {
      const code = randomRoomCode();
      try {
        phase = "room_and_creator_insert";
        await db.batch([
          db.prepare(`INSERT INTO watch_party_rooms
            (code, creator_uid, capacity, access_mode, invite_token_hash, media_type, tmdb_id, season, episode, title, created_at, expires_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
            .bind(code, user.uid, Number(input.capacity), input.accessMode, tokenHash,
              input.mediaType, Number(input.tmdbId), input.mediaType === "tv" ? Number(input.season) : null,
              input.mediaType === "tv" ? Number(input.episode) : null, (input.title as string).trim(), now, expiry),
          db.prepare("INSERT INTO watch_party_members(room_code, uid, display_name, joined_at) VALUES (?, ?, ?, ?)")
            .bind(code, user.uid, user.email?.split("@")[0]?.slice(0, 80) || "Host", now),
        ]);
        const inviteUrl = token ? new URL(`/watch-party/${code}`, new URL(request.url).origin) : null;
        if (inviteUrl && token) inviteUrl.hash = `invite=${token}`;
        const inviteLink = inviteUrl?.toString() ?? null;
        return respond({ code, accessMode: input.accessMode, inviteLink, expiresAt: expiry }, 201);
      } catch (error) {
        const collision = error instanceof Error && /UNIQUE constraint failed: watch_party_rooms\.code/i.test(error.message);
        if (!collision || attempt === 2) throw error;
      }
    }
    return respond({ error: "Unable to create a room." }, 503);
  } catch (error) {
    return respondError(error, "create_room", phase);
  }
}
