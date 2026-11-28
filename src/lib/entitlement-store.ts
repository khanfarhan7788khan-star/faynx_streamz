import type { D1Database } from "@/types/d1";

export async function redeemCodeAtomically(db: D1Database, input: {
  uid: string; codeId: string; durationMs: number; now: number;
}): Promise<number | null> {
  const { uid, codeId, durationMs, now } = input;
  const claimNonce = crypto.randomUUID();
  const redemptionId = crypto.randomUUID();
  const results = await db.batch([
    db.prepare(`UPDATE redeem_codes SET redeemed_count = redeemed_count + 1, last_claim_nonce = ?
      WHERE id = ? AND revoked_at IS NULL AND (starts_at IS NULL OR starts_at <= ?)
      AND (redeem_by IS NULL OR redeem_by > ?) AND redeemed_count < max_redemptions`)
      .bind(claimNonce, codeId, now, now),
    db.prepare(`INSERT INTO user_entitlements(uid,status,starts_at,expires_at,grant_source,source_id,updated_at)
      SELECT ?, 'active', ?, ?, 'code', id, ? FROM redeem_codes WHERE id = ? AND last_claim_nonce = ?
      ON CONFLICT(uid) DO UPDATE SET
        status = 'active', starts_at = excluded.starts_at,
        expires_at = MAX(user_entitlements.expires_at, excluded.starts_at) + ?,
        grant_source = 'code', source_id = excluded.source_id, revoked_at = NULL, updated_at = excluded.updated_at`)
      .bind(uid, now, now + durationMs, now, codeId, claimNonce, durationMs),
    db.prepare(`INSERT INTO redemptions(id,code_id,uid,redeemed_at,duration_ms,entitlement_expires_at)
      SELECT ?, ?, ?, ?, ?, expires_at FROM user_entitlements
      WHERE uid = ? AND grant_source = 'code' AND source_id = ? AND updated_at = ?
        AND EXISTS(SELECT 1 FROM redeem_codes WHERE id = ? AND last_claim_nonce = ?)`)
      .bind(redemptionId, codeId, uid, now, durationMs, uid, codeId, now, codeId, claimNonce),
    db.prepare(`INSERT INTO admin_audit_logs(id,actor_uid,action,target_id,details_json,created_at)
      SELECT ?, ?, 'code.redeemed', ?, '{}', ? WHERE EXISTS(SELECT 1 FROM redemptions WHERE id = ?)`)
      .bind(crypto.randomUUID(), uid, codeId, now, redemptionId),
  ]);
  const claimChanges = results[0].meta?.changes ?? 0;
  const redemptionChanges = results[2].meta?.changes ?? 0;
  if (!claimChanges || !redemptionChanges) return null;
  const entitlement = await db.prepare("SELECT expires_at FROM user_entitlements WHERE uid = ?").bind(uid).first<{ expires_at: number }>();
  return entitlement?.expires_at ?? null;
}
