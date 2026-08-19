import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

let adminApp: App | undefined;

function getAdminApp() {
  if (adminApp) return adminApp;
  if (getApps().length) {
    adminApp = getApps()[0];
    return adminApp;
  }

  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!serviceAccount) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_KEY is not configured");
  }

  adminApp = initializeApp({
    credential: cert(JSON.parse(serviceAccount)),
  });
  return adminApp;
}

export function getAdminAuth() {
  return getAuth(getAdminApp());
}

export function getAdminDb() {
  return getFirestore(getAdminApp());
}

export async function verifyBearerToken(authorization: string | null) {
  if (!authorization?.startsWith("Bearer ")) throw new Error("Missing authorization token");
  return getAdminAuth().verifyIdToken(authorization.slice(7));
}

export async function verifyAdminBearerToken(authorization: string | null) {
  const decoded = await verifyBearerToken(authorization);
  const admins = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || "")
    .split(",").map(email => email.trim().toLowerCase()).filter(Boolean);
  if (!decoded.email || !admins.includes(decoded.email.toLowerCase())) {
    throw new Error("Admin access required");
  }
  return decoded;
}
