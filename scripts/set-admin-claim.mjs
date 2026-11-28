#!/usr/bin/env node

const PROJECT_ID = "streamx-faynx-tech";
const args = process.argv.slice(2);
const uid = args.find((arg) => !arg.startsWith("--"));
const confirmed = args.includes("--confirm");
const revoke = args.includes("--revoke");
const allowedFlags = new Set(["--confirm", "--revoke"]);

if (args.some((arg) => arg.startsWith("--") && !allowedFlags.has(arg)) || args.filter((arg) => !arg.startsWith("--")).length !== 1 || !uid || uid.length > 128) {
  console.error("Usage: node scripts/set-admin-claim.mjs <FIREBASE_UID> [--revoke] [--confirm]");
  process.exit(2);
}

const credentialPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || process.env.GOOGLE_APPLICATION_CREDENTIALS;
if (!credentialPath) {
  console.error("Set FIREBASE_SERVICE_ACCOUNT_PATH or GOOGLE_APPLICATION_CREDENTIALS to a protected local service-account JSON file.");
  process.exit(2);
}

let serviceAccount;
try {
  const { readFile } = await import("node:fs/promises");
  serviceAccount = JSON.parse(await readFile(credentialPath, "utf8"));
} catch {
  console.error("Could not read or parse the configured service-account file. Its contents were not displayed.");
  process.exit(2);
}

if (serviceAccount.type !== "service_account" || (serviceAccount.project_id || serviceAccount.projectId) !== PROJECT_ID) {
  console.error(`The configured service account is not for Firebase project ${PROJECT_ID}.`);
  process.exit(2);
}

let appModule;
let authModule;
try {
  [appModule, authModule] = await Promise.all([
    import("firebase-admin/app"),
    import("firebase-admin/auth"),
  ]);
} catch {
  console.error("Firebase Admin SDK is not installed. Run: npm install --no-save firebase-admin");
  process.exit(2);
}

const app = appModule.initializeApp({
  credential: appModule.cert(serviceAccount),
  projectId: PROJECT_ID,
});

try {
  const auth = authModule.getAuth(app);
  const user = await auth.getUser(uid);
  const previousClaims = user.customClaims || {};
  const nextClaims = { ...previousClaims };
  if (revoke) delete nextClaims.admin;
  else nextClaims.admin = true;

  console.log(`Firebase user verified: ${uid}`);
  console.log(`Project verified: ${PROJECT_ID}`);
  console.log(`Requested change: ${revoke ? "remove admin claim" : "set admin: true"}`);

  if (!confirmed) {
    console.log("Dry run only. Verify this UID belongs to your own account, then rerun with --confirm to apply the change.");
    process.exitCode = 0;
  } else {
    await auth.setCustomUserClaims(uid, nextClaims);
    console.log(`Admin claim ${revoke ? "removed" : "set"} for UID ${uid}. Have the user refresh their Firebase ID token.`);
  }
} catch (error) {
  console.error("Firebase user lookup or claim update failed.");
  if (error?.code === "auth/user-not-found") console.error("No Firebase Authentication user exists for the supplied UID.");
  else console.error("Check the local credential's permissions and Firebase Admin Authentication access.");
  process.exitCode = 1;
} finally {
  await appModule.deleteApp(app);
}
