import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { firebaseTokenFailureCode, verifyFirebaseIdToken } from "@/lib/firebase-token";
import { isAdminClaim } from "@/lib/admin-claims";
import AdminDashboard from "./AdminDashboard";
import AdminClaimRefresh from "./AdminClaimRefresh";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const token = (await cookies()).get("__Host-faynx_id")?.value;
  if (!token) {
    console.warn("Admin authorization denied", { reason: "session_cookie_missing" });
    redirect("/login?next=%2Fadmin");
  }
  let claims: Record<string, unknown>;
  try { claims = await verifyFirebaseIdToken(token, process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "streamx-faynx-tech"); }
  catch (error) {
    console.warn("Admin page Firebase token verification failed", { reason: firebaseTokenFailureCode(error) });
    redirect("/login?next=%2Fadmin");
  }
  const adminClaimPresent = isAdminClaim(claims!);
  console.info("Admin page token verified", { adminClaimPresent });
  if (!adminClaimPresent) {
    console.warn("Admin authorization denied", { reason: "admin_claim_missing" });
    return <main className="grid min-h-screen place-items-center bg-[#08090d] p-6 text-center text-slate-100"><div><h1 className="text-2xl font-semibold">Administrator access required</h1><p className="mt-3 text-sm text-slate-500">This Firebase account does not have the required administrator claim.</p><AdminClaimRefresh /></div></main>;
  }
  return <AdminDashboard />;
}
