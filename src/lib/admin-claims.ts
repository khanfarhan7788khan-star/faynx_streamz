export function isAdminClaim(claims: Record<string, unknown>): boolean {
  return claims.admin === true;
}

export function assertAdminClaim(claims: Record<string, unknown>): void {
  if (!isAdminClaim(claims)) throw new Response("Administrator access required", { status: 403 });
}

export function getBearerToken(authorization: string | null): string {
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) throw new Response("Authentication required", { status: 401 });
  return token;
}
