type FirebaseJwk = JsonWebKey & { kid: string; alg?: string; use?: string };
let keysCache: { expires: number; keys: FirebaseJwk[] } | undefined;

export function firebaseTokenFailureCode(error: unknown): string {
  if (!(error instanceof Error)) return "verification_failed";
  switch (error.message) {
    case "Malformed Firebase ID token": return "malformed_token";
    case "Invalid JWT header": return "invalid_header";
    case "Firebase signing keys unavailable": return "signing_keys_unavailable";
    case "Unknown Firebase signing key": return "unknown_signing_key";
    case "Invalid Firebase token signature or claims": return "invalid_signature_or_claims";
    default: return "verification_failed";
  }
}

function decodeBase64Url(input: string): Uint8Array<ArrayBuffer> {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - base64.length % 4) % 4));
  const decoded = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new Uint8Array(decoded.buffer as ArrayBuffer, decoded.byteOffset, decoded.byteLength);
}

async function signingKeys(): Promise<FirebaseJwk[]> {
  if (keysCache && keysCache.expires > Date.now()) return keysCache.keys;
  const response = await fetch("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com", { cf: { cacheTtl: 3600, cacheEverything: true } } as RequestInit);
  if (!response.ok) throw new Error("Firebase signing keys unavailable");
  const body = await response.json() as { keys?: FirebaseJwk[] };
  if (!body.keys?.length) throw new Error("Firebase signing keys unavailable");
  keysCache = { keys: body.keys, expires: Date.now() + 50 * 60 * 1000 };
  return body.keys;
}

export async function verifyFirebaseIdToken(token: string, projectId: string): Promise<Record<string, unknown>> {
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Malformed Firebase ID token");
  const header = JSON.parse(new TextDecoder().decode(decodeBase64Url(parts[0]))) as { alg?: string; kid?: string };
  const claims = JSON.parse(new TextDecoder().decode(decodeBase64Url(parts[1]))) as Record<string, unknown>;
  if (header.alg !== "RS256" || !header.kid) throw new Error("Invalid JWT header");
  const jwk = (await signingKeys()).find((key) => key.kid === header.kid && key.kty === "RSA");
  if (!jwk) throw new Error("Unknown Firebase signing key");
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const signatureValid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, decodeBase64Url(parts[2]), new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
  const now = Math.floor(Date.now() / 1000);
  if (!signatureValid || claims.iss !== `https://securetoken.google.com/${projectId}` || claims.aud !== projectId || typeof claims.sub !== "string" || !claims.sub || claims.sub.length > 128 || typeof claims.exp !== "number" || claims.exp <= now || typeof claims.iat !== "number" || claims.iat > now + 300 || typeof claims.auth_time !== "number" || claims.auth_time > now + 300) throw new Error("Invalid Firebase token signature or claims");
  return claims;
}
