import { authenticate, activeRoom, database, displayName, isMember, respond, respondError, ROOM_CODE_PATTERN } from "@/lib/watch-party-server";
import { rateLimit } from "@/lib/server-auth";

type Context = { params: Promise<{ code: string }> };

export async function GET(request: Request, { params }: Context) {
  let phase = "authentication_and_rate_limit";
  try {
    const user = await authenticate(request);
    const { code } = await params;
    if (!ROOM_CODE_PATTERN.test(code)) return respond({ error: "Room not found." }, 404);
    phase = "database_binding";
    const db = database();
    phase = "room_membership_check";
    if (!await activeRoom(db, code) || !await isMember(db, code, user.uid)) {
      return respond({ error: "Join this active room to read its chat." }, 403);
    }
    const after = Math.max(0, Number(new URL(request.url).searchParams.get("after")) || 0);
    phase = "chat_read";
    const result = await db.prepare(`SELECT id, uid, display_name AS displayName, body, created_at AS createdAt
      FROM watch_party_messages WHERE room_code = ? AND id > ? ORDER BY id ASC LIMIT 100`)
      .bind(code, after).all<{ id: number; uid: string; displayName: string; body: string; createdAt: number }>();
    return respond({ messages: result.results });
  } catch (error) { return respondError(error, "read_chat", phase); }
}

export async function POST(request: Request, { params }: Context) {
  let phase = "authentication_and_rate_limit";
  try {
    const user = await authenticate(request);
    phase = "chat_rate_limit";
    await rateLimit(`watch-party-chat:${user.uid}`, 8, 10_000);
    const { code } = await params;
    if (!ROOM_CODE_PATTERN.test(code)) return respond({ error: "Room not found." }, 404);
    const input = await request.json() as { body?: unknown };
    if (typeof input.body !== "string" || !input.body.trim() || input.body.trim().length > 500) {
      return respond({ error: "Messages must contain 1 to 500 characters." }, 400);
    }
    phase = "database_binding";
    const db = database();
    phase = "room_membership_check";
    if (!await activeRoom(db, code) || !await isMember(db, code, user.uid)) {
      return respond({ error: "Join this active room before chatting." }, 403);
    }
    phase = "chat_insert_and_trim";
    const result = await db.prepare(`INSERT INTO watch_party_messages(room_code, uid, display_name, body, created_at)
      VALUES (?, ?, ?, ?, ?) RETURNING id, uid, display_name AS displayName, body, created_at AS createdAt`)
      .bind(code, user.uid, displayName(user), input.body.trim(), Date.now())
      .first<{ id: number; uid: string; displayName: string; body: string; createdAt: number }>();
    await db.prepare(`DELETE FROM watch_party_messages WHERE room_code = ? AND id NOT IN
      (SELECT id FROM watch_party_messages WHERE room_code = ? ORDER BY id DESC LIMIT 200)`).bind(code, code).run();
    return respond({ message: result }, 201);
  } catch (error) { return respondError(error, "send_chat", phase); }
}
