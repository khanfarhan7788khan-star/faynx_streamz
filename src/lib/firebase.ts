"use client";

import type { ConfirmationResult, User } from "firebase/auth";

export type { ConfirmationResult, User };

const firebaseConfig = {
  apiKey:
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ??
    "AIzaSyDuiIW_Q6Zb3b6ygl_XPbdd04aBzK-XKQw",
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ??
    "streamx-faynx-tech.firebaseapp.com",
  projectId:
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "streamx-faynx-tech",
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ??
    "streamx-faynx-tech.firebasestorage.app",
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "512984279547",
  appId:
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID ??
    "1:512984279547:web:ddb948544b8d7c0b1cc35e",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID ?? "G-WVSNEJ92D3",
};

async function getFirebaseAuth() {
  if (typeof window === "undefined") {
    throw new Error("Firebase Authentication is only available in the browser.");
  }

  const [{ getApp, getApps, initializeApp }, authSdk] = await Promise.all([
    import("firebase/app"),
    import("firebase/auth"),
  ]);

  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return authSdk.getAuth(app);
}

export async function subscribeToAuthState(callback: (user: User | null) => void) {
  const auth = await getFirebaseAuth();
  const { onAuthStateChanged } = await import("firebase/auth");
  return onAuthStateChanged(auth, callback);
}

export async function signUpWithEmail(email: string, password: string, name: string) {
  const auth = await getFirebaseAuth();
  const { createUserWithEmailAndPassword, updateProfile } = await import("firebase/auth");
  const result = await createUserWithEmailAndPassword(auth, email, password);
  if (name.trim()) await updateProfile(result.user, { displayName: name.trim() });
  return result.user;
}

export async function signInWithEmail(email: string, password: string) {
  const auth = await getFirebaseAuth();
  const { signInWithEmailAndPassword } = await import("firebase/auth");
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
}

export async function signInWithGoogle() {
  const auth = await getFirebaseAuth();
  const { GoogleAuthProvider, signInWithPopup } = await import("firebase/auth");
  return (await signInWithPopup(auth, new GoogleAuthProvider())).user;
}

export async function signInWithGithub() {
  const auth = await getFirebaseAuth();
  const { GithubAuthProvider, signInWithPopup } = await import("firebase/auth");
  return (await signInWithPopup(auth, new GithubAuthProvider())).user;
}

export async function createPhoneRecaptchaVerifier(containerId: string) {
  const auth = await getFirebaseAuth();
  const { RecaptchaVerifier } = await import("firebase/auth");
  return new RecaptchaVerifier(auth, containerId, { size: "invisible" });
}

export async function sendPhoneCode(phone: string, verifier: import("firebase/auth").RecaptchaVerifier): Promise<ConfirmationResult> {
  const auth = await getFirebaseAuth();
  const { signInWithPhoneNumber } = await import("firebase/auth");
  return signInWithPhoneNumber(auth, phone, verifier);
}

export async function completePhoneSignIn(
  confirmation: ConfirmationResult,
  code: string,
  displayName?: string,
) {
  const result = await confirmation.confirm(code);
  if (displayName?.trim()) {
    const { updateProfile } = await import("firebase/auth");
    await updateProfile(result.user, { displayName: displayName.trim() });
  }
  return result.user;
}

export async function logout() {
  const auth = await getFirebaseAuth();
  const { signOut } = await import("firebase/auth");
  await signOut(auth);
  await fetch("/api/session", { method: "DELETE", cache: "no-store" }).catch(() => undefined);
}

export async function resetPassword(email: string) {
  const auth = await getFirebaseAuth();
  const { sendPasswordResetEmail } = await import("firebase/auth");
  return sendPasswordResetEmail(auth, email);
}

export async function updateDisplayName(user: User, displayName: string) {
  const { updateProfile } = await import("firebase/auth");
  return updateProfile(user, { displayName });
}
