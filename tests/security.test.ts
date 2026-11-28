import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { Miniflare } from "miniflare";
import { webcrypto } from "node:crypto";
import { verifyFirebaseIdToken } from "../src/lib/firebase-token.ts";
import { assertAdminClaim, getBearerToken } from "../src/lib/admin-claims.ts";
import { createAndPersistRedeemCodes, entitlementIsActive, hashRedeemCode, redeemCodeOutcome, validateGeneratedCodes } from "../src/lib/redeem.ts";
import { redeemCodeAtomically } from "../src/lib/entitlement-store.ts";
import { canJoinByMethod, canReserveSeat, hashInviteToken, isValidRoomCapacity, isValidWatchPartyMedia } from "../src/lib/watch-party.ts";
import type { D1Database } from "../src/types/d1.ts";

Object.defineProperty(globalThis, "crypto", { value: webcrypto, configurable: true });
let database: D1Database;
let miniflare: Miniflare;

before(async () => {
  miniflare = new Miniflare({ workers: [{ config: {
    name: "test", compatibilityDate: "2026-10-01", compatibilityFlags: ["nodejs_compat"],
    manifest: { mainModule: "index.mjs", modules: { "index.mjs": { type: "esm", contents: "export default {fetch(){return new Response('ok')}}" } } },
    env: { DB: { type: "d1", id: "test-db" } },
  } }] });
  database = await miniflare.getD1Database("DB");
  for (const migrationFile of ["0001_entitlements.sql", "0002_allow_repeat_redemptions.sql", "0003_watch_party.sql"]) {
    const migration = await readFile(new URL(`../migrations/${migrationFile}`, import.meta.url), "utf8");
    const statements = migration.split(";").map((statement) => statement.replace(/^\s*--.*$/gm, "").trim()).filter(Boolean);
    await database.batch(statements.map((statement) => database.prepare(statement)));
  }
});
after(async () => { await miniflare?.dispose(); });

test("Firebase token verification accepts a signed project token and rejects invalid signature or claims", async (t) => {
  const pair = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
  const publicJwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
  const keyId = "test-signing-key";
  const oldFetch = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ keys: [{ ...publicJwk, kid: keyId, alg: "RS256", use: "sig" }] });
  const now = Math.floor(Date.now() / 1000);
  const token = async (override: Record<string, unknown> = {}) => {
    const encode = (value: unknown) => btoa(JSON.stringify(value)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
    const head = encode({ alg: "RS256", kid: keyId, typ: "JWT" });
    const body = encode({ iss: "https://securetoken.google.com/streamx-faynx-tech", aud: "streamx-faynx-tech", sub: "user-123", iat: now, exp: now + 3600, auth_time: now, admin: true, ...override });
    const unsigned = `${head}.${body}`;
    const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey, new TextEncoder().encode(unsigned));
    return `${unsigned}.${btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_")}`;
  };
  try {
    await t.test("verifies signature, issuer, audience, and returns the signed admin claim", async () => {
      const claims = await verifyFirebaseIdToken(await token(), "streamx-faynx-tech");
      assert.equal(claims.sub, "user-123"); assert.equal(claims.admin, true);
      assert.doesNotThrow(() => assertAdminClaim(claims));
    });
    await t.test("rejects a forged signature", async () => {
      const signed = await token();
      const parts = signed.split(".");
      parts[2] = `${parts[2][0] === "a" ? "b" : "a"}${parts[2].slice(1)}`;
      const forged = parts.join(".");
      await assert.rejects(verifyFirebaseIdToken(forged, "streamx-faynx-tech"));
    });
    await t.test("rejects wrong audience and expired claims", async () => {
      await assert.rejects(verifyFirebaseIdToken(await token({ aud: "other-project" }), "streamx-faynx-tech"));
      await assert.rejects(verifyFirebaseIdToken(await token({ exp: now - 1 }), "streamx-faynx-tech"));
    });
    await t.test("rejects unprivileged, user-controlled admin data", async () => {
      const claims = await verifyFirebaseIdToken(await token({ admin: false }), "streamx-faynx-tech");
      assert.throws(() => assertAdminClaim(claims), (error: unknown) => error instanceof Response && error.status === 403);
    });
    await t.test("returns 401 when a protected request has no bearer token", () => {
      assert.throws(() => getBearerToken(null), (error: unknown) => error instanceof Response && error.status === 401);
    });
  } finally { globalThis.fetch = oldFetch; }
});

test("concurrent production D1 redemption transactions allow only one single-use claim", async () => {
  const now = Date.now();
  await database.prepare("INSERT INTO redeem_codes(id,token_hash,created_by,created_at,duration_ms,max_redemptions) VALUES('race','hash','admin',?,3600000,1)").bind(now).run();
  const outcomes = await Promise.all([
    redeemCodeAtomically(database, { uid: "race-user-a", codeId: "race", durationMs: 3_600_000, now }),
    redeemCodeAtomically(database, { uid: "race-user-b", codeId: "race", durationMs: 3_600_000, now }),
  ]);
  assert.equal(outcomes.filter((expiry) => expiry !== null).length, 1);
  assert.equal((await database.prepare("SELECT redeemed_count FROM redeem_codes WHERE id='race'").first<{ redeemed_count: number }>())?.redeemed_count, 1);
});

test("multi-use codes can extend one UID's existing expiry more than once", async () => {
  const now = Date.now();
  await database.prepare("INSERT INTO redeem_codes(id,token_hash,created_by,created_at,duration_ms,max_redemptions) VALUES('repeat','hash-repeat','admin',?,3600000,2)").bind(now).run();
  const first = await redeemCodeAtomically(database, { uid: "repeat-user", codeId: "repeat", durationMs: 3_600_000, now });
  const second = await redeemCodeAtomically(database, { uid: "repeat-user", codeId: "repeat", durationMs: 3_600_000, now: now + 1 });
  assert.equal(first, now + 3_600_000);
  assert.equal(second, now + 7_200_000);
});

test("expired and revoked entitlements never pass the authoritative active check", () => {
  const now = 1_000_000;
  assert.equal(entitlementIsActive({ status: "active", starts_at: now - 1, expires_at: now + 1, revoked_at: null }, now), true);
  assert.equal(entitlementIsActive({ status: "active", starts_at: now - 1, expires_at: now, revoked_at: null }, now), false);
  assert.equal(entitlementIsActive({ status: "active", starts_at: now + 1, expires_at: now + 100, revoked_at: null }, now), false);
  assert.equal(entitlementIsActive({ status: "revoked", starts_at: now - 1, expires_at: now + 100, revoked_at: now }, now), false);
});

test("redeem-code lookup normalization preserves generated-code semantics", async () => {
  const generatedForm = "FAYNX-ABCD-EFGH-JK23";
  assert.equal(await hashRedeemCode(generatedForm), await hashRedeemCode("faynx abcd efgh jk23"));
  assert.equal(await hashRedeemCode(generatedForm), await hashRedeemCode("FAYNXABCDEFGHJK23"));
});

test("generated code is persisted, read back through redemption hashing, and atomically redeemable", async () => {
  const now = Date.now();
  const generated = await createAndPersistRedeemCodes(database, {
    count: 1, adminUid: "generation-test-admin", now, durationMs: 3_600_000,
    startsAt: null, redeemBy: null, maxRedemptions: 1, note: "generation flow regression",
  });
  assert.equal(generated.length, 1);
  assert.match(generated[0], /^FAYNX-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);

  const exactResponse = validateGeneratedCodes(generated, 1);
  assert.deepEqual(exactResponse, generated);
  const row = await database.prepare("SELECT id FROM redeem_codes WHERE token_hash = ?")
    .bind(await hashRedeemCode(` ${generated[0].toLowerCase().replaceAll("-", " ")} `))
    .first<{ id: string }>();
  assert.ok(row?.id);

  const expiry = await redeemCodeAtomically(database, { uid: "generated-code-user", codeId: row.id, durationMs: 3_600_000, now });
  assert.equal(expiry, now + 3_600_000);
  assert.equal(await redeemCodeAtomically(database, { uid: "second-generated-code-user", codeId: row.id, durationMs: 3_600_000, now }), null);
});

test("generated-code response validation preserves the exact server code without transformation", () => {
  const serverCode = "FAYNX-a1b2-c3d4-e5f6";
  assert.deepEqual(validateGeneratedCodes([serverCode], 1), [serverCode]);
  assert.throws(() => validateGeneratedCodes([], 1));
});

test("redeem-code availability reports unknown, revoked, expired, scheduled, and exhausted outcomes", () => {
  const now = 10_000;
  const available = { starts_at: null, redeem_by: null, max_redemptions: 2, redeemed_count: 0, revoked_at: null };
  assert.equal(redeemCodeOutcome(null, now), "code_not_found");
  assert.equal(redeemCodeOutcome({ ...available, revoked_at: now }, now), "code_revoked");
  assert.equal(redeemCodeOutcome({ ...available, redeem_by: now }, now), "code_expired");
  assert.equal(redeemCodeOutcome({ ...available, starts_at: now + 1 }, now), "code_not_yet_active");
  assert.equal(redeemCodeOutcome({ ...available, redeemed_count: 2 }, now), "code_limit_reached");
  assert.equal(redeemCodeOutcome(available, now), "available");
});

test("D1 entitlement extension starts at now after expiry and revocation is immediate", async () => {
  const now = Date.now();
  const duration = 3_600_000;
  await database.prepare("INSERT INTO user_entitlements(uid,status,starts_at,expires_at,grant_source,updated_at) VALUES('expired-user','active',?,?, 'code',?)").bind(now - 10000, now - 1000, now - 1000).run();
  await database.prepare(`INSERT INTO user_entitlements(uid,status,starts_at,expires_at,grant_source,updated_at) VALUES(?,'active',?,?, 'code',?)
    ON CONFLICT(uid) DO UPDATE SET status='active', starts_at=excluded.starts_at, expires_at=MAX(user_entitlements.expires_at,excluded.starts_at)+?, revoked_at=NULL, updated_at=excluded.updated_at`)
    .bind("expired-user", now, now + duration, now, duration).run();
  const extended = await database.prepare("SELECT status,starts_at,expires_at,revoked_at FROM user_entitlements WHERE uid='expired-user'").first<{ status: string; starts_at: number; expires_at: number; revoked_at: number | null }>();
  assert.equal(extended?.expires_at, now + duration);
  await database.prepare("UPDATE user_entitlements SET status='revoked',revoked_at=?,updated_at=? WHERE uid='expired-user'").bind(now, now).run();
  const revoked = await database.prepare("SELECT status,starts_at,expires_at,revoked_at FROM user_entitlements WHERE uid='expired-user'").first<{ status: string; starts_at: number; expires_at: number; revoked_at: number | null }>();
  assert.equal(entitlementIsActive(revoked ?? null, now), false);
});

test("Watch Party schema accepts capacities 2 and 99 and rejects values outside the range", async () => {
  const now = Date.now();
  for (const [code, capacity] of [["ABCDEFGH", 2], ["JKLMNPQ2", 99]] as const) {
    await database.prepare(`INSERT INTO watch_party_rooms
      (code,creator_uid,capacity,access_mode,media_type,tmdb_id,season,episode,title,created_at,expires_at)
      VALUES(?, 'host', ?, 'room_code', 'movie', 550, NULL, NULL, 'Test Movie', ?, ?)`)
      .bind(code, capacity, now, now + 60_000).run();
  }
  for (const [code, capacity] of [["QRSTUVW", 1], ["RSTUVWXY", 100], ["VWXYZ234", 2.5]] as const) {
    await assert.rejects(database.prepare(`INSERT INTO watch_party_rooms
      (code,creator_uid,capacity,access_mode,media_type,tmdb_id,season,episode,title,created_at,expires_at)
      VALUES(?, 'host', ?, 'room_code', 'movie', 550, NULL, NULL, 'Test Movie', ?, ?)`)
      .bind(code, capacity, now, now + 60_000).run());
  }
});

test("Watch Party validates capacity bounds, creator seats, access methods, and media requests", () => {
  assert.equal(isValidRoomCapacity(2), true);
  assert.equal(isValidRoomCapacity(99), true);
  assert.equal(isValidRoomCapacity(1), false);
  assert.equal(isValidRoomCapacity(100), false);
  assert.equal(canReserveSeat(1, 2, false), true);
  assert.equal(canReserveSeat(2, 2, false), false);
  assert.equal(canReserveSeat(99, 99, true), true);
  assert.equal(canJoinByMethod("room_code", "room_code", false), true);
  assert.equal(canJoinByMethod("room_code", "invite_link", true), false);
  assert.equal(canJoinByMethod("invite_link", "room_code", false), false);
  assert.equal(canJoinByMethod("invite_link", "invite_link", true), true);
  assert.equal(canJoinByMethod("invite_link", "invite_link", false), false);
  assert.equal(isValidWatchPartyMedia({ mediaType: "movie", tmdbId: 550 }), true);
  assert.equal(isValidWatchPartyMedia({ mediaType: "tv", tmdbId: 1399, season: 1, episode: 1 }), true);
  assert.equal(isValidWatchPartyMedia({ mediaType: "movie", tmdbId: 0 }), false);
  assert.equal(isValidWatchPartyMedia({ mediaType: "tv", tmdbId: 1399, season: 0, episode: 1 }), false);
  assert.equal(isValidWatchPartyMedia({ mediaType: "tv", tmdbId: 1399, season: 1, episode: 1.5 }), false);
});

test("Watch Party database constraints reject malformed TV episode coordinates", async () => {
  const now = Date.now();
  for (const [code, season, episode] of [["TVROOM22", null, 1], ["TVROOM23", 1, null], ["TVROOM24", 1.5, 2]] as const) {
    await assert.rejects(database.prepare(`INSERT INTO watch_party_rooms
      (code,creator_uid,capacity,access_mode,media_type,tmdb_id,season,episode,title,created_at,expires_at)
      VALUES(?, 'host', 3, 'room_code', 'tv', 1399, ?, ?, 'Test Show', ?, ?)`)
      .bind(code, season, episode, now, now + 60_000).run());
  }
});

test("Watch Party membership includes the creator, prevents duplicates, and serializes concurrent joins at capacity", async () => {
  const now = Date.now();
  const code = "RSTUVWXY";
  await database.prepare(`INSERT INTO watch_party_rooms
    (code,creator_uid,capacity,access_mode,media_type,tmdb_id,title,created_at,expires_at)
    VALUES(?, 'host', 2, 'room_code', 'movie', 550, 'Test Movie', ?, ?)`)
    .bind(code, now, now + 60_000).run();
  await database.prepare("INSERT INTO watch_party_members(room_code,uid,display_name,joined_at) VALUES(?, 'host', 'Host', ?)")
    .bind(code, now).run();
  const join = (uid: string) => database.prepare(`INSERT INTO watch_party_members(room_code,uid,display_name,joined_at)
    SELECT ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM watch_party_members WHERE room_code = ?) <
      (SELECT capacity FROM watch_party_rooms WHERE code = ?)
    ON CONFLICT(room_code,uid) DO NOTHING`).bind(code, uid, uid, now, code, code).run();
  const results = await Promise.all([join("guest-a"), join("guest-b")]);
  assert.equal(results.reduce((total, result) => total + (result.meta.changes ?? 0), 0), 1);
  const count = await database.prepare("SELECT COUNT(*) AS count FROM watch_party_members WHERE room_code = ?").bind(code).first<{ count: number }>();
  assert.equal(count?.count, 2);
  const seated = await database.prepare("SELECT uid FROM watch_party_members WHERE room_code = ? AND uid != 'host'").bind(code).first<{ uid: string }>();
  await join(seated!.uid);
  assert.equal((await database.prepare("SELECT COUNT(*) AS count FROM watch_party_members WHERE room_code = ?").bind(code).first<{ count: number }>())?.count, 2);
});

test("Watch Party D1 flow creates a room, joins by its selected method, and rejects full or expired rooms", async () => {
  const now = Date.now();
  const codeRoom = "CODEJOIN2";
  await database.batch([
    database.prepare(`INSERT INTO watch_party_rooms
      (code,creator_uid,capacity,access_mode,media_type,tmdb_id,title,created_at,expires_at)
      VALUES(?, 'host', 2, 'room_code', 'movie', 550, 'Fight Club', ?, ?)`)
      .bind(codeRoom, now, now + 60_000),
    database.prepare("INSERT INTO watch_party_members(room_code,uid,display_name,joined_at) VALUES(?, 'host', 'Host', ?)")
      .bind(codeRoom, now),
  ]);
  assert.equal(canJoinByMethod("room_code", "room_code", false), true);
  const codeJoin = await database.prepare(`INSERT INTO watch_party_members(room_code,uid,display_name,joined_at)
    SELECT ?, 'guest', 'Guest', ? WHERE EXISTS (
      SELECT 1 FROM watch_party_rooms r WHERE r.code = ? AND r.closed_at IS NULL AND r.expires_at > ?
      AND (SELECT COUNT(*) FROM watch_party_members m WHERE m.room_code = r.code) < r.capacity
    ) ON CONFLICT(room_code,uid) DO NOTHING`).bind(codeRoom, now, codeRoom, now).run();
  assert.equal(codeJoin.meta.changes, 1);
  const fullJoin = await database.prepare(`INSERT INTO watch_party_members(room_code,uid,display_name,joined_at)
    SELECT ?, 'late', 'Late', ? WHERE EXISTS (
      SELECT 1 FROM watch_party_rooms r WHERE r.code = ? AND r.closed_at IS NULL AND r.expires_at > ?
      AND (SELECT COUNT(*) FROM watch_party_members m WHERE m.room_code = r.code) < r.capacity
    ) ON CONFLICT(room_code,uid) DO NOTHING`).bind(codeRoom, now, codeRoom, now).run();
  assert.equal(fullJoin.meta.changes, 0);

  const token = "test-only-invite-token";
  const tokenHash = await hashInviteToken(token);
  const inviteRoom = "INVITELK2";
  await database.batch([
    database.prepare(`INSERT INTO watch_party_rooms
      (code,creator_uid,capacity,access_mode,invite_token_hash,media_type,tmdb_id,title,created_at,expires_at)
      VALUES(?, 'host-2', 3, 'invite_link', ?, 'movie', 550, 'Fight Club', ?, ?)`)
      .bind(inviteRoom, tokenHash, now, now + 60_000),
    database.prepare("INSERT INTO watch_party_members(room_code,uid,display_name,joined_at) VALUES(?, 'host-2', 'Host', ?)")
      .bind(inviteRoom, now),
  ]);
  const savedHash = await database.prepare("SELECT invite_token_hash FROM watch_party_rooms WHERE code = ?")
    .bind(inviteRoom).first<{ invite_token_hash: string }>();
  assert.equal(savedHash?.invite_token_hash, tokenHash);
  assert.equal(canJoinByMethod("invite_link", "invite_link", savedHash?.invite_token_hash === tokenHash), true);
  assert.equal(canJoinByMethod("invite_link", "invite_link", false), false);
  assert.equal(canJoinByMethod("invite_link", "room_code", false), false);
  const inviteJoin = await database.prepare(`INSERT INTO watch_party_members(room_code,uid,display_name,joined_at)
    SELECT ?, 'invite-guest', 'Guest', ? WHERE EXISTS (
      SELECT 1 FROM watch_party_rooms r WHERE r.code = ? AND r.closed_at IS NULL AND r.expires_at > ?
      AND (SELECT COUNT(*) FROM watch_party_members m WHERE m.room_code = r.code) < r.capacity
    ) ON CONFLICT(room_code,uid) DO NOTHING`).bind(inviteRoom, now, inviteRoom, now).run();
  assert.equal(inviteJoin.meta.changes, 1);

  await database.prepare("UPDATE watch_party_rooms SET expires_at = ? WHERE code = ?").bind(now - 1, inviteRoom).run();
  const expiredJoin = await database.prepare(`INSERT INTO watch_party_members(room_code,uid,display_name,joined_at)
    SELECT ?, 'after-expiry', 'Guest', ? WHERE EXISTS (
      SELECT 1 FROM watch_party_rooms r WHERE r.code = ? AND r.closed_at IS NULL AND r.expires_at > ?
      AND (SELECT COUNT(*) FROM watch_party_members m WHERE m.room_code = r.code) < r.capacity
    ) ON CONFLICT(room_code,uid) DO NOTHING`).bind(inviteRoom, now, inviteRoom, now).run();
  assert.equal(expiredJoin.meta.changes, 0);
});
