import { failure, json, rateLimit, requireDb, verifyFirebaseToken } from "@/lib/server-auth";

const SMARTLINK = "https://uplcm.com/4/11609931";
const SETTINGS_FALLBACK = { offerEnabled: true, durationHours: 24, activationEnabled: false };

export async function GET(request: Request) {
  try {
    const user = await verifyFirebaseToken(request);
    const db = requireDb();
    await rateLimit(`rewards-read:${user.uid}`, 60, 60_000);
    const [settings, attempts] = await Promise.all([
      db.prepare("SELECT offer_enabled, reward_duration_hours, activation_enabled FROM reward_settings WHERE id=1")
        .first<{ offer_enabled: number; reward_duration_hours: number; activation_enabled: number }>(),
      db.prepare("SELECT id, status, verification_status, created_at, expires_at, reward_duration_ms FROM reward_attempts WHERE uid=? ORDER BY created_at DESC LIMIT 20")
        .bind(user.uid).all(),
    ]);
    return json({
      smartlink: SMARTLINK,
      settings: settings ? { offerEnabled: !!settings.offer_enabled, durationHours: settings.reward_duration_hours, activationEnabled: !!settings.activation_enabled } : SETTINGS_FALLBACK,
      attempts: attempts.results,
      message: "Reward verification is currently unavailable. Visiting the sponsored offer does not activate ad-free access.",
    });
  } catch (error) { return failure(error); }
}

export async function POST(request: Request) {
  try {
    const user = await verifyFirebaseToken(request);
    const db = requireDb();
    await rateLimit(`rewards-attempt:${user.uid}`, 3, 24 * 60 * 60_000);
    const setting = await db.prepare("SELECT offer_enabled FROM reward_settings WHERE id=1").first<{ offer_enabled: number }>();
    if (setting?.offer_enabled === 0) return json({ error: "The sponsored offer is temporarily unavailable." }, 403);
    const id = crypto.randomUUID();
    const now = Date.now();
    await db.batch([
      db.prepare(`INSERT INTO reward_attempts(id, uid, provider, status, verification_status, reward_duration_ms, created_at)
        VALUES(?, ?, 'uplcm', 'pending', 'unavailable', 0, ?)`)
        .bind(id, user.uid, now),
      db.prepare("INSERT INTO admin_audit_logs(id,actor_uid,action,target_id,details_json,created_at) VALUES(?,?,'reward.offer_attempt',?,?,?)")
        .bind(crypto.randomUUID(), user.uid, id, JSON.stringify({ provider: "uplcm", verificationStatus: "unavailable" }), now),
    ]);
    return json({ attemptId: id, smartlink: SMARTLINK, verificationAvailable: false }, 201);
  } catch (error) { return failure(error); }
}
