import { getCloudflareContext } from "@opennextjs/cloudflare";
import { firebaseTokenFailureCode, verifyFirebaseIdToken } from "@/lib/firebase-token";
import { assertAdminClaim, getBearerToken, isAdminClaim } from "@/lib/admin-claims";
import type { D1Database } from "@/types/d1";

export interface AuthUser { uid: string; email?: string; admin: boolean }
type Env = { DB?: D1Database };
const PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "streamx-faynx-tech";

export function env(): Env {
  return getCloudflareContext().env as Env;
}

export async function verifyFirebaseToken(request: Request): Promise<AuthUser> {
  const bearer = getBearerToken(request.headers.get("authorization"));
  try {
    const claims = await verifyFirebaseIdToken(bearer, PROJECT_ID);
    return { uid: claims.sub as string, email: typeof claims.email === "string" ? claims.email : undefined, admin: isAdminClaim(claims) };
  } catch (error) {
    console.warn("Firebase ID token verification failed", { reason: firebaseTokenFailureCode(error) });
    throw new Response("Invalid or expired authentication token", { status: 401 });
  }
}

export async function requireAdmin(request: Request): Promise<AuthUser> {
  const user = await verifyFirebaseToken(request);
  assertAdminClaim({ admin: user.admin });
  return user;
}

export function requireDb(): D1Database {
  const db = env().DB;
  if (!db) throw new Response("Service temporarily unavailable", { status: 503 });
  return db;
}

export async function rateLimit(key: string, limit: number, windowMs: number): Promise<void> {
  const db = requireDb();
  const now = Date.now();
  await db.prepare(`INSERT INTO rate_limits(rate_key, window_started_at, attempts) VALUES(?, ?, 1)
    ON CONFLICT(rate_key) DO UPDATE SET
      attempts = CASE WHEN window_started_at <= ? THEN 1 ELSE attempts + 1 END,
      window_started_at = CASE WHEN window_started_at <= ? THEN excluded.window_started_at ELSE window_started_at END`)
    .bind(key, now, now - windowMs, now - windowMs).run();
  const row = await db.prepare("SELECT attempts FROM rate_limits WHERE rate_key = ?").bind(key).first<{ attempts: number }>();
  if (!row || row.attempts > limit) throw new Response("Too many requests", { status: 429, headers: { "Retry-After": String(Math.ceil(windowMs / 1000)) } });
}

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store, private", "Vary": "Authorization" } });
}

export function failure(error: unknown): Response {
  if (error instanceof Response) {
    const headers = new Headers(error.headers);
    headers.set("Cache-Control", "no-store, private");
    return new Response(error.body, { status: error.status, statusText: error.statusText, headers });
  }
  console.error("Admin service request failed", error instanceof Error ? error.message : "unknown error");
  return json({ error: "Service temporarily unavailable" }, 503);
}
