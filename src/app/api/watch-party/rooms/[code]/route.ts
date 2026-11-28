import { authenticate, activeRoom, addMember, database, displayName, hashToken, isMember, respond, respondError, ROOM_CODE_PATTERN } from "@/lib/watch-party-server";
import { canJoinByMethod } from "@/lib/watch-party";

type Context = { params: Promise<{ code: string }> };

export async function GET(request: Request, { params }: Context) {
  let phase = "authentication_and_rate_limit";
  try {
    const user = await authenticate(request);
    const { code } = await params;
    if (!ROOM_CODE_PATTERN.test(code)) return respond({ error: "Room not found." }, 404);
    phase = "database_binding";
    const db = database();
    phase = "room_lookup";
    const room = await activeRoom(db, code);
    if (!room) return respond({ error: "This room has expired or closed." }, 410);
    const member = await isMember(db, code, user.uid);
    const invite = request.headers.get("x-watch-party-invite");
    if (!member && room.access_mode === "invite_link") {
      phase = "invitation_validation";
      if (!invite || await hashToken(invite) !== (await db.prepare("SELECT invite_token_hash FROM watch_party_rooms WHERE code = ?").bind(code).first<{ invite_token_hash: string }>())?.invite_token_hash) {
        return respond({ error: "A valid invitation link is required." }, 403);
      }
    }
    if (!member && room.access_mode === "room_code" && invite) {
      return respond({ error: "This room accepts its room code only." }, 403);
    }
    phase = "room_members_and_count";
    const [members, count] = await Promise.all([
      db.prepare("SELECT uid, display_name AS displayName, joined_at AS joinedAt FROM watch_party_members WHERE room_code = ? ORDER BY joined_at")
        .bind(code).all<{ uid: string; displayName: string; joinedAt: number }>(),
      db.prepare("SELECT COUNT(*) AS count FROM watch_party_members WHERE room_code = ?").bind(code).first<{ count: number }>(),
    ]);
    return respond({ room, members: members.results, count: count?.count ?? 0, isMember: member });
  } catch (error) { return respondError(error, "read_room", phase); }
}

export async function POST(request: Request, { params }: Context) {
  let phase = "authentication_and_rate_limit";
  try {
    const user = await authenticate(request);
    const { code } = await params;
    if (!ROOM_CODE_PATTERN.test(code)) return respond({ error: "Room not found." }, 404);
    const input = await request.json() as { method?: unknown; invite?: unknown };
    phase = "database_binding";
    const db = database();
    phase = "room_lookup";
    const room = await activeRoom(db, code);
    if (!room) return respond({ error: "This room has expired or closed." }, 410);
    if (input.method !== "room_code" && input.method !== "invite_link") {
      return respond({ error: "Choose the joining method allowed by this room." }, 400);
    }
    let validInvite = false;
    if (room.access_mode === "invite_link") {
      phase = "invitation_validation";
      const stored = await db.prepare("SELECT invite_token_hash FROM watch_party_rooms WHERE code = ?")
        .bind(code).first<{ invite_token_hash: string }>();
      validInvite = typeof input.invite === "string" && !!stored?.invite_token_hash && await hashToken(input.invite) === stored.invite_token_hash;
    }
    const inviteWasProvided = typeof input.invite === "string" && input.invite.length > 0;
    if (!canJoinByMethod(room.access_mode, input.method, room.access_mode === "room_code" ? inviteWasProvided : validInvite)) {
      return respond({ error: room.access_mode === "room_code" ? "This room accepts its room code only." : "This room requires a valid invitation link." }, 403);
    }
    phase = "membership_insert";
    await addMember(db, room, user, displayName(user));
    return respond({ joined: true });
  } catch (error) { return respondError(error, "join_room", phase); }
}

export async function DELETE(request: Request, { params }: Context) {
  let phase = "authentication_and_rate_limit";
  try {
    const user = await authenticate(request);
    const { code } = await params;
    if (!ROOM_CODE_PATTERN.test(code)) return respond({ error: "Room not found." }, 404);
    phase = "database_binding";
    const db = database();
    phase = "room_lookup";
    const room = await db.prepare("SELECT creator_uid FROM watch_party_rooms WHERE code = ?").bind(code).first<{ creator_uid: string }>();
    if (!room) return respond({ left: true });
    const now = Date.now();
    if (room.creator_uid === user.uid) {
      phase = "host_close_and_leave";
      await db.batch([
        db.prepare("UPDATE watch_party_rooms SET closed_at = ? WHERE code = ? AND closed_at IS NULL").bind(now, code),
        db.prepare("DELETE FROM watch_party_members WHERE room_code = ? AND uid = ?").bind(code, user.uid),
      ]);
    } else {
      phase = "member_leave";
      await db.prepare("DELETE FROM watch_party_members WHERE room_code = ? AND uid = ?").bind(code, user.uid).run();
    }
    return respond({ left: true });
  } catch (error) { return respondError(error, "leave_room", phase); }
}
