import { createAndPersistRedeemCodes, durationToMs } from "@/lib/redeem";
import { failure, json, rateLimit, requireAdmin, requireDb } from "@/lib/server-auth";
import type { D1Result } from "@/types/d1";

export async function GET(request: Request) {
  try {
    const admin = await requireAdmin(request);
    await rateLimit(`admin:${admin.uid}`, 120, 60_000);
    const db = requireDb();
    const url = new URL(request.url);
    const view = url.searchParams.get("view") || "overview";
    if (view === "rewards") {
      const [settings, attempts, total, active, expired, rejected] = await Promise.all([
        db.prepare("SELECT offer_enabled, reward_duration_hours, activation_enabled, updated_at, updated_by FROM reward_settings WHERE id=1").first(),
        db.prepare("SELECT id,uid,provider,status,verification_status,reward_duration_ms,created_at,activated_at,expires_at,provider_transaction_id FROM reward_attempts ORDER BY created_at DESC LIMIT 100").all(),
        db.prepare("SELECT COUNT(*) AS count FROM reward_attempts").first<{ count: number }>(),
        db.prepare("SELECT COUNT(*) AS count FROM reward_attempts WHERE status='active' AND expires_at>?").bind(Date.now()).first<{ count: number }>(),
        db.prepare("SELECT COUNT(*) AS count FROM reward_attempts WHERE status='expired'").first<{ count: number }>(),
        db.prepare("SELECT COUNT(*) AS count FROM reward_attempts WHERE status='rejected'").first<{ count: number }>(),
      ]);
      return json({ settings, rows: attempts.results, stats: { total: total?.count ?? 0, active: active?.count ?? 0, expired: expired?.count ?? 0, rejected: rejected?.count ?? 0 } });
    }
    if (view === "codes") {
      const rows = await db.prepare(`SELECT id, created_by, created_at, duration_ms, starts_at, redeem_by,
        max_redemptions, redeemed_count, note, revoked_at FROM redeem_codes ORDER BY created_at DESC LIMIT 100`).all();
      const now = Date.now();
      return json({ rows: rows.results.map((row) => ({ ...row, status: row.revoked_at ? "Revoked" : row.starts_at && Number(row.starts_at) > now ? "Scheduled" : row.redeem_by && Number(row.redeem_by) <= now ? "Expired" : Number(row.redeemed_count) >= Number(row.max_redemptions) ? "Exhausted" : Number(row.redeemed_count) ? "Redeemed" : "Active" })) });
    }
    if (view === "redemptions") {
      const rows = await db.prepare(`SELECT r.id, r.code_id, r.uid, r.redeemed_at, r.duration_ms, r.entitlement_expires_at, c.note
        FROM redemptions r JOIN redeem_codes c ON c.id = r.code_id ORDER BY r.redeemed_at DESC LIMIT 100`).all();
      return json({ rows: rows.results });
    }
    if (view === "audit") {
      const rows = await db.prepare("SELECT id, actor_uid, action, target_id, details_json, created_at FROM admin_audit_logs ORDER BY created_at DESC LIMIT 100").all();
      return json({ rows: rows.results });
    }
    if (view === "users") {
      const query = url.searchParams.get("q")?.trim().slice(0, 128) || "";
      const rows = await db.prepare(`SELECT e.uid,e.status,e.starts_at,e.expires_at,e.grant_source,e.source_id,e.revoked_at,e.updated_at,
        (SELECT COUNT(*) FROM redemptions r WHERE r.uid=e.uid) AS redemption_count
        FROM user_entitlements e WHERE (? = '' OR e.uid LIKE '%' || ? || '%') ORDER BY e.updated_at DESC LIMIT 100`)
        .bind(query, query).all();
      return json({ rows: rows.results });
    }
    const [codes, redemptions, active, revoked, exhausted, expired] = await Promise.all([
      db.prepare("SELECT COUNT(*) AS count FROM redeem_codes").first(),
      db.prepare("SELECT COUNT(*) AS count FROM redemptions").first(),
      db.prepare("SELECT COUNT(*) AS count FROM user_entitlements WHERE status = 'active' AND starts_at <= ? AND expires_at > ? AND revoked_at IS NULL").bind(Date.now(), Date.now()).first(),
      db.prepare("SELECT COUNT(*) AS count FROM redeem_codes WHERE revoked_at IS NOT NULL").first(),
      db.prepare("SELECT COUNT(*) AS count FROM redeem_codes WHERE redeemed_count >= max_redemptions AND revoked_at IS NULL").first(),
      db.prepare("SELECT COUNT(*) AS count FROM redeem_codes WHERE redeem_by <= ? AND revoked_at IS NULL").bind(Date.now()).first(),
    ]);
    const recent = await db.prepare(`SELECT r.uid, r.redeemed_at, r.duration_ms, r.entitlement_expires_at, c.note
      FROM redemptions r JOIN redeem_codes c ON c.id = r.code_id ORDER BY r.redeemed_at DESC LIMIT 8`).all();
    return json({ stats: { codes: codes?.count ?? 0, redemptions: redemptions?.count ?? 0, activeEntitlements: active?.count ?? 0, revokedCodes: revoked?.count ?? 0, exhaustedCodes: exhausted?.count ?? 0, expiredCodes: expired?.count ?? 0 }, recent: recent.results });
  } catch (error) { return failure(error); }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin(request);
    await rateLimit(`admin:${admin.uid}`, 30, 60_000);
    const db = requireDb();
    const body = await request.json() as Record<string, unknown>;
    const now = Date.now();
    if (body.action === "update-reward-settings") {
      const durationHours = Number(body.durationHours);
      if (typeof body.offerEnabled !== "boolean" || ![1, 3, 6, 12, 24].includes(durationHours)) return json({ error: "Choose a duration of 1, 3, 6, 12, or 24 hours." }, 400);
      await db.batch([
        db.prepare("UPDATE reward_settings SET offer_enabled=?,reward_duration_hours=?,activation_enabled=0,updated_at=?,updated_by=? WHERE id=1").bind(body.offerEnabled ? 1 : 0, durationHours, now, admin.uid),
        db.prepare("INSERT INTO admin_audit_logs(id,actor_uid,action,target_id,details_json,created_at) VALUES(?,?,'reward.settings_updated','uplcm',?,?)").bind(crypto.randomUUID(), admin.uid, JSON.stringify({ offerEnabled: body.offerEnabled, durationHours, activationEnabled: false }), now),
      ]);
      return json({ success: true, activationEnabled: false });
    }
    if (body.action === "generate") {
      const count = Number(body.count);
      const durationMs = durationToMs(Number(body.duration), String(body.unit));
      const uses = body.maxRedemptions === undefined ? 1 : Number(body.maxRedemptions);
      const note = typeof body.note === "string" ? body.note.trim().slice(0, 240) : "";
      const startsAt = body.startsAt ? Date.parse(String(body.startsAt)) : null;
      const redeemBy = body.redeemBy ? Date.parse(String(body.redeemBy)) : null;
      if (!Number.isInteger(count) || count < 1 || count > 99 || !durationMs || !Number.isInteger(uses) || uses < 1 || uses > 10000 || (startsAt !== null && (!Number.isFinite(startsAt) || startsAt <= now - 60_000)) || (redeemBy !== null && (!Number.isFinite(redeemBy) || redeemBy <= now)) || (startsAt && redeemBy && redeemBy <= startsAt)) return json({ error: "Check code count (up to 99), duration, use limit, and redemption dates." }, 400);
      console.info("Redeem code generation started", { operation: "admin_code_generation", environment: process.env.NODE_ENV || "unknown", dbBindingPresent: true, count });
      let created: string[];
      try {
        created = await createAndPersistRedeemCodes(db, {
          count, adminUid: admin.uid, now, durationMs, startsAt, redeemBy, maxRedemptions: uses, note,
        });
      } catch (error) {
        const outcome = error instanceof Error && error.message === "redeem_code_readback_failed" ? "readback_failed" : error instanceof Error && error.message === "redeem_code_audit_write_failed" ? "audit_write_failed" : "insert_failed";
        console.error("Redeem code generation failed", { operation: "admin_code_generation", environment: process.env.NODE_ENV || "unknown", dbBindingPresent: true, outcome });
        return json({ error: "Codes could not be saved, verified, and recorded. No codes were returned.", errorCode: "code_persistence_failed" }, 503);
      }
      console.info("Redeem code generation succeeded", { operation: "admin_code_generation", environment: process.env.NODE_ENV || "unknown", dbBindingPresent: true, outcome: "insert_and_readback_verified", count: created.length });
      return json({ codes: created }, 201);
    }
    if (body.action === "revoke-code") {
      if (typeof body.id !== "string") return json({ error: "Code id is required." }, 400);
      const result = await db.batch([
        db.prepare("UPDATE redeem_codes SET revoked_at = ? WHERE id = ? AND redeemed_count = 0 AND revoked_at IS NULL").bind(now, body.id),
        db.prepare("INSERT INTO admin_audit_logs(id,actor_uid,action,target_id,details_json,created_at) SELECT ?,?,'code.revoked',?,'{}',? WHERE EXISTS(SELECT 1 FROM redeem_codes WHERE id = ? AND revoked_at = ?)")
          .bind(crypto.randomUUID(), admin.uid, body.id, now, body.id, now),
      ]);
      if (!(result[0] as D1Result).meta?.changes) return json({ error: "Code was not found, already used, or already revoked." }, 409);
      return json({ success: true });
    }
    if (body.action === "grant" || body.action === "revoke-entitlement" || body.action === "set-expiry") {
      const uid = typeof body.uid === "string" ? body.uid.trim() : "";
      if (!uid || uid.length > 128) return json({ error: "A valid Firebase UID is required." }, 400);
      if (body.action === "revoke-entitlement") {
        await db.batch([
          db.prepare("UPDATE user_entitlements SET status = 'revoked', revoked_at = ?, updated_at = ? WHERE uid = ?").bind(now, now, uid),
          db.prepare("INSERT INTO admin_audit_logs(id,actor_uid,action,target_id,details_json,created_at) VALUES(?,?,'entitlement.revoked',?,'{}',?)").bind(crypto.randomUUID(), admin.uid, uid, now),
        ]);
        return json({ success: true });
      }
      if (body.action === "set-expiry") {
        const expiresAt = Date.parse(String(body.expiresAt || ""));
        if (!Number.isFinite(expiresAt) || expiresAt <= now) return json({ error: "Expiry must be a future date and time." }, 400);
        const result = await db.batch([
          db.prepare("UPDATE user_entitlements SET expires_at=?,updated_at=? WHERE uid=? AND status='active' AND revoked_at IS NULL").bind(expiresAt, now, uid),
          db.prepare("INSERT INTO admin_audit_logs(id,actor_uid,action,target_id,details_json,created_at) SELECT ?,?,'entitlement.expiry_changed',?,?,? WHERE EXISTS(SELECT 1 FROM user_entitlements WHERE uid=? AND expires_at=? AND updated_at=?)")
            .bind(crypto.randomUUID(), admin.uid, uid, JSON.stringify({ expiresAt }), now, uid, expiresAt, now),
        ]);
        if (!(result[0] as D1Result).meta?.changes) return json({ error: "No active entitlement exists for this UID." }, 404);
        return json({ success: true });
      }
      const durationMs = durationToMs(Number(body.duration), String(body.unit));
      if (!durationMs) return json({ error: "Duration must be from one minute to ten years." }, 400);
      await db.batch([
        db.prepare(`INSERT INTO user_entitlements(uid,status,starts_at,expires_at,grant_source,source_id,revoked_at,updated_at)
          VALUES(?,'active',?,?, 'admin', ?, NULL, ?)
          ON CONFLICT(uid) DO UPDATE SET status='active', starts_at=excluded.starts_at,
          expires_at=MAX(user_entitlements.expires_at,excluded.starts_at)+?,grant_source='admin',source_id=excluded.source_id,revoked_at=NULL,updated_at=excluded.updated_at`)
          .bind(uid, now, now + durationMs, admin.uid, now, durationMs),
        db.prepare("INSERT INTO admin_audit_logs(id,actor_uid,action,target_id,details_json,created_at) VALUES(?,?,'entitlement.granted',?,?,?)")
          .bind(crypto.randomUUID(), admin.uid, uid, JSON.stringify({ durationMs }), now),
      ]);
      return json({ success: true });
    }
    return json({ error: "Unsupported action." }, 400);
  } catch (error) { return failure(error); }
}
