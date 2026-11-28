import { json, rateLimit, requireDb, verifyFirebaseToken, type AuthUser } from "@/lib/server-auth";
import type { D1Database } from "@/types/d1";
import { hashInviteToken, isValidWatchPartyMedia } from "@/lib/watch-party";

export const ROOM_LIFETIME_MS = 6 * 60 * 60 * 1000;
export const ROOM_CODE_PATTERN = /^[A-HJ-NP-Z2-9]{8}$/;

export interface WatchPartyRoom {
  code: string;
  creator_uid: string;
  capacity: number;
  access_mode: "room_code" | "invite_link";
  media_type: "movie" | "tv";
  tmdb_id: number;
  season: number | null;
  episode: number | null;
  title: string;
  created_at: number;
  expires_at: number;
  closed_at: number | null;
}

export async function authenticate(request: Request): Promise<AuthUser> {
  const user = await verifyFirebaseToken(request);
  await rateLimit(`watch-party:${user.uid}`, 180, 60_000);
  return user;
}

export async function roomByCode(db: D1Database, code: string) {
  return db.prepare("SELECT code, creator_uid, capacity, access_mode, media_type, tmdb_id, season, episode, title, created_at, expires_at, closed_at FROM watch_party_rooms WHERE code = ?")
    .bind(code).first<WatchPartyRoom>();
}

export async function activeRoom(db: D1Database, code: string) {
  const room = await roomByCode(db, code);
  if (!room || room.closed_at !== null || room.expires_at <= Date.now()) return null;
  return room;
}

export async function isMember(db: D1Database, code: string, uid: string) {
  return !!await db.prepare("SELECT 1 AS present FROM watch_party_members WHERE room_code = ? AND uid = ?")
    .bind(code, uid).first();
}

export async function addMember(db: D1Database, room: WatchPartyRoom, user: AuthUser, name: string) {
  const result = await db.prepare(`INSERT INTO watch_party_members(room_code, uid, display_name, joined_at)
    SELECT ?, ?, ?, ? WHERE EXISTS (
      SELECT 1 FROM watch_party_rooms r
      WHERE r.code = ? AND r.closed_at IS NULL AND r.expires_at > ?
        AND (SELECT COUNT(*) FROM watch_party_members m WHERE m.room_code = r.code) < r.capacity
    ) ON CONFLICT(room_code, uid) DO NOTHING`)
    .bind(room.code, user.uid, name, Date.now(), room.code, Date.now()).run();
  if ((result.meta.changes ?? 0) > 0) return;
  if (await isMember(db, room.code, user.uid)) return;
  throw new Response("Room is full, closed, or expired", { status: 409 });
}

export function displayName(user: AuthUser) {
  const name = (user.email?.split("@")[0] || "Guest").trim().slice(0, 80);
  return name || "Guest";
}

function failureDetails(error: unknown) {
  if (error instanceof Response) {
    const status = error.status;
    const category = status === 401 ? "authentication_required"
      : status === 403 ? "access_denied"
      : status === 404 ? "room_not_found"
      : status === 409 ? "room_conflict"
      : status === 410 ? "room_expired"
      : status === 429 ? "rate_limited"
      : status === 503 ? "service_unavailable"
      : "request_rejected";
    return { status, category };
  }

  const message = error instanceof Error ? error.message : "";
  const missingTable = message.match(/no such table:\s*(watch_party_rooms|watch_party_members|watch_party_messages|rate_limits)/i)?.[1];
  return {
    status: 503,
    category: missingTable ? "missing_database_table" : "unexpected_backend_error",
    ...(missingTable ? { missingTable } : {}),
    errorType: error instanceof Error && /^[A-Za-z]{1,40}$/.test(error.name) ? error.name : "UnknownError",
  };
}

function clientMessage(status: number) {
  if (status === 401) return "Sign in again to use Watch Party.";
  if (status === 403) return "This room requires its selected joining method.";
  if (status === 404) return "Room not found.";
  if (status === 409) return "Room is full, closed, or expired.";
  if (status === 410) return "This room has expired or closed.";
  if (status === 429) return "Too many requests. Please wait and try again.";
  if (status === 400) return "Check the room details and try again.";
  return "Service temporarily unavailable";
}

export function respondError(error: unknown, operation: string, phase: string) {
  const details = failureDetails(error);
  if (details.status >= 500) console.error("Watch Party API failure", { operation, phase, ...details });
  else if (details.status === 401 || details.status === 403 || details.status === 409 || details.status === 410) {
    console.info("Watch Party request rejected", { operation, phase, status: details.status, category: details.category });
  }
  return Response.json({ error: clientMessage(details.status) }, {
    status: details.status,
    headers: { "Cache-Control": "no-store, private", "Vary": "Authorization" },
  });
}

export function respond(data: unknown, status = 200) {
  return json(data, status);
}

export function database() {
  return requireDb();
}

export const hashToken = hashInviteToken;

export const validMedia = isValidWatchPartyMedia;

export function validName(input: unknown) {
  return typeof input === "string" && input.trim().length > 0 && input.trim().length <= 200;
}
