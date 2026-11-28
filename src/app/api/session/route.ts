import { verifyFirebaseToken } from "@/lib/server-auth";
import { getBearerToken } from "@/lib/admin-claims";

export async function POST(request: Request) {
  try {
    const token = getBearerToken(request.headers.get("authorization"));
    const user = await verifyFirebaseToken(request);
    const headers = new Headers({
      "Cache-Control": "no-store, private",
      "Vary": "Authorization",
      "Set-Cookie": `__Host-faynx_id=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=3600`,
    });
    console.info("Session token accepted", {
      httpStatus: 200,
      adminClaimPresent: user.admin,
      sessionCookieIssued: true,
    });
    return Response.json({ verified: true, adminClaimPresent: user.admin, sessionCookieIssued: true }, { status: 200, headers });
  } catch (error) {
    if (error instanceof Response) {
      console.warn("Session token rejected", {
        httpStatus: error.status,
        reason: error.status === 401 ? "authentication_rejected" : `http_${error.status}`,
      });
      const headers = new Headers(error.headers);
      headers.set("Cache-Control", "no-store, private");
      return new Response(error.body, { status: error.status, statusText: error.statusText, headers });
    }
    console.error("Session refresh failed", { httpStatus: 500, reason: "unexpected_server_error" });
    return Response.json({ error: "Authentication failed" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
}

export async function DELETE() {
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store", "Set-Cookie": "__Host-faynx_id=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0" } });
}
