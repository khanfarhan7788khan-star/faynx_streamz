import type { D1Database } from "@/types/d1";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function createRedeemCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  const symbols = Array.from(bytes, (byte) => ALPHABET[byte % ALPHABET.length]);
  return `FAYNX-${symbols.slice(0, 4).join("")}-${symbols.slice(4, 8).join("")}-${symbols.slice(8).join("")}`;
}

export function normalizeRedeemCode(code: string): string {
  return code.replace(/[^a-z0-9]/gi, "").toUpperCase();
}

export async function hashRedeemCode(code: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(normalizeRedeemCode(code)));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function validateGeneratedCodes(value: unknown, expectedCount: number): string[] {
  if (!Array.isArray(value) || value.length !== expectedCount || value.some((code) => typeof code !== "string" || code.length === 0)) {
    throw new Error("The server did not confirm all generated codes. Check the code list before trying again.");
  }
  // Return the server values unchanged: displayed and copied codes must match the response exactly.
  return value as string[];
}

export async function createAndPersistRedeemCodes(db: D1Database, input: {
  count: number;
  adminUid: string;
  now: number;
  durationMs: number;
  startsAt: number | null;
  redeemBy: number | null;
  maxRedemptions: number;
  note: string;
}): Promise<string[]> {
  const codes: string[] = [];
  const rows: { id: string; tokenHash: string }[] = [];
  const statements = [];

  for (let index = 0; index < input.count; index++) {
    const code = createRedeemCode();
    const id = crypto.randomUUID();
    const tokenHash = await hashRedeemCode(code);
    codes.push(code);
    rows.push({ id, tokenHash });
    statements.push(db.prepare("INSERT INTO redeem_codes(id,token_hash,created_by,created_at,duration_ms,starts_at,redeem_by,max_redemptions,note) VALUES(?,?,?,?,?,?,?,?,?)")
      .bind(id, tokenHash, input.adminUid, input.now, input.durationMs, input.startsAt, input.redeemBy, input.maxRedemptions, input.note));
  }
  await db.batch(statements);

  // Verify the committed rows through the same normalized hash lookup used by redemption.
  const found = await Promise.all(rows.map(({ tokenHash }) => db.prepare("SELECT id FROM redeem_codes WHERE token_hash = ?")
    .bind(tokenHash).first<{ id: string }>()));
  if (found.some((row, index) => row?.id !== rows[index].id)) {
    try {
      await db.batch(rows.map(({ id }) => db.prepare("UPDATE redeem_codes SET revoked_at = ? WHERE id = ? AND redeemed_count = 0 AND revoked_at IS NULL").bind(input.now, id)));
    } catch {
      // No code is returned unless persistence and read-back both succeed.
    }
    throw new Error("redeem_code_readback_failed");
  }
  try {
    await db.prepare("INSERT INTO admin_audit_logs(id,actor_uid,action,target_id,details_json,created_at) VALUES(?,?,'codes.generated',NULL,?,?)")
      .bind(crypto.randomUUID(), input.adminUid, JSON.stringify({ count: input.count, durationMs: input.durationMs, uses: input.maxRedemptions }), input.now).run();
  } catch {
    try {
      await db.batch(rows.map(({ id }) => db.prepare("UPDATE redeem_codes SET revoked_at = ? WHERE id = ? AND redeemed_count = 0 AND revoked_at IS NULL").bind(input.now, id)));
    } catch {
      // No code is returned unless both persistence and its audit record succeed.
    }
    throw new Error("redeem_code_audit_write_failed");
  }
  return codes;
}

export type RedeemCodeOutcome = "available" | "code_not_found" | "code_revoked" | "code_expired" | "code_not_yet_active" | "code_limit_reached";
export function redeemCodeOutcome(row: { starts_at: number | null; redeem_by: number | null; max_redemptions: number; redeemed_count: number; revoked_at: number | null } | null, now: number): RedeemCodeOutcome {
  if (!row) return "code_not_found";
  if (row.revoked_at) return "code_revoked";
  if (row.redeem_by !== null && row.redeem_by <= now) return "code_expired";
  if (row.starts_at !== null && row.starts_at > now) return "code_not_yet_active";
  if (row.redeemed_count >= row.max_redemptions) return "code_limit_reached";
  return "available";
}

export function durationToMs(amount: number, unit: string): number | null {
  const factor: Record<string, number> = { minutes: 60_000, hours: 3_600_000, days: 86_400_000 };
  const ms = amount * (factor[unit] ?? 0);
  return Number.isFinite(ms) && ms >= 60_000 && ms <= 3650 * 86_400_000 ? ms : null;
}

export function entitlementIsActive(row: { status: string; starts_at: number; expires_at: number; revoked_at: number | null } | null, now: number): boolean {
  return !!row && row.status === "active" && row.starts_at <= now && row.expires_at > now && !row.revoked_at;
}
