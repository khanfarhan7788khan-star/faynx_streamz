import { failure, json, rateLimit, requireDb, verifyFirebaseToken } from "@/lib/server-auth";
import { entitlementIsActive, hashRedeemCode, normalizeRedeemCode, redeemCodeOutcome } from "@/lib/redeem";
import { redeemCodeAtomically } from "@/lib/entitlement-store";

export async function POST(request: Request) {
  let phase = "authentication";
  let dbBindingPresent = false;
  try {
    const user = await verifyFirebaseToken(request);
    const db = requireDb();
    dbBindingPresent = true;
    phase = "rate_limit";
    await rateLimit(`redeem:${user.uid}`, 8, 60_000);
    let body: { code?: unknown };
    try { body = await request.json() as { code?: unknown }; }
    catch { return json({ error: "Enter a valid redeem code.", errorCode: "invalid_request" }, 400); }
    if (typeof body.code !== "string" || body.code.length > 64 || !normalizeRedeemCode(body.code)) return json({ error: "Enter a valid redeem code.", errorCode: "invalid_request" }, 400);
    const hash = await hashRedeemCode(body.code);
    phase = "code_lookup";
    const code = await db.prepare("SELECT id, duration_ms, starts_at, redeem_by, max_redemptions, redeemed_count, revoked_at FROM redeem_codes WHERE token_hash = ?")
      .bind(hash).first<{ id: string; duration_ms: number; starts_at: number | null; redeem_by: number | null; max_redemptions: number; redeemed_count: number; revoked_at: number | null }>();
    const now = Date.now();
    const outcome = redeemCodeOutcome(code, now);
    if (outcome !== "available") {
      console.info("Redeem code rejected", { operation: "code_redemption", environment: process.env.NODE_ENV || "unknown", dbBindingPresent, outcome });
      const messages: Record<Exclude<typeof outcome, "available">, string> = {
        code_not_found: "That code was not found. Check that you entered the code generated for this site.",
        code_revoked: "That code has been revoked.",
        code_expired: "That code has expired.",
        code_not_yet_active: "That code is not active yet.",
        code_limit_reached: "That code has no remaining uses.",
      };
      return json({ error: messages[outcome], errorCode: outcome }, 400);
    }
    phase = "redemption_transaction";
    const expiry = await redeemCodeAtomically(db, { uid: user.uid, codeId: code.id, durationMs: code.duration_ms, now });
    if (expiry === null) {
      const latest = await db.prepare("SELECT starts_at, redeem_by, max_redemptions, redeemed_count, revoked_at FROM redeem_codes WHERE id = ?")
        .bind(code.id).first<{ starts_at: number | null; redeem_by: number | null; max_redemptions: number; redeemed_count: number; revoked_at: number | null }>();
      const racedOutcome = redeemCodeOutcome(latest, Date.now());
      const errorCode = racedOutcome === "available" ? "redemption_conflict" : racedOutcome;
      console.info("Redeem transaction rejected", { operation: "code_redemption", environment: process.env.NODE_ENV || "unknown", dbBindingPresent, outcome: errorCode });
      return json({ error: "That code is no longer available. Check its status or try another code.", errorCode }, 409);
    }
    console.info("Redeem completed", { operation: "code_redemption", environment: process.env.NODE_ENV || "unknown", dbBindingPresent, outcome: "success" });
    return json({ success: true, expiresAt: expiry });
  } catch (error) {
    if (error instanceof Response) {
      if (error.status === 401) console.info("Redeem request rejected", { operation: "code_redemption", environment: process.env.NODE_ENV || "unknown", dbBindingPresent, outcome: "authentication_required", httpStatus: 401 });
      if (error.status === 503) console.error("Redeem service unavailable", { operation: "code_redemption", environment: process.env.NODE_ENV || "unknown", dbBindingPresent, outcome: dbBindingPresent ? "database_error" : "db_binding_unavailable", phase, httpStatus: 503 });
      return failure(error);
    }
    console.error("Redeem request failed", { operation: "code_redemption", environment: process.env.NODE_ENV || "unknown", dbBindingPresent, outcome: phase === "rate_limit" || phase === "code_lookup" || phase === "redemption_transaction" ? "database_error" : "request_error", phase });
    return json({ error: "Redemption service is temporarily unavailable.", errorCode: phase === "code_lookup" || phase === "redemption_transaction" ? "database_error" : "request_error" }, 503);
  }
}

export async function GET(request: Request) {
  try {
    const user = await verifyFirebaseToken(request);
    await rateLimit(`entitlement:${user.uid}`, 60, 60_000);
    const row = await requireDb().prepare("SELECT status, starts_at, expires_at, revoked_at FROM user_entitlements WHERE uid = ?").bind(user.uid)
      .first<{ status: string; starts_at: number; expires_at: number; revoked_at: number | null }>();
    const now = Date.now();
    const active = entitlementIsActive(row, now);
    return json({ active, expiresAt: active ? row!.expires_at : null });
  } catch (error) { return failure(error); }
}
