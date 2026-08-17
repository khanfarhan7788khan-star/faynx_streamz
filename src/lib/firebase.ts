import { initializeApp, getApps } from "firebase/app";
import {
  getAuth, GoogleAuthProvider, GithubAuthProvider,
  createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signInWithPopup, signOut, sendPasswordResetEmail, updateProfile,
  onAuthStateChanged, type User,
} from "firebase/auth";
import {
  getFirestore, doc, setDoc, getDoc, updateDoc,
  arrayUnion, serverTimestamp, onSnapshot, collection,
} from "firebase/firestore";
import type { WatchlistItem } from "@/types";

const cfg = {
  apiKey:            process.env.NEXT_PUBLIC_FIREBASE_API_KEY      ?? "AIzaSyDJ-xekgVrAwTzI_Mwskkff4QT1p_RYFzQ",
  authDomain:        process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN  ?? "faynx-streamx.firebaseapp.com",
  projectId:         process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID   ?? "faynx-streamx",
  storageBucket:     "faynx-streamx.appspot.com",
  messagingSenderId: "000000000000",
  appId:             "1:000000000000:web:000000000000",
};

const app  = getApps().length ? getApps()[0] : initializeApp(cfg);
export const auth = getAuth(app);
export const db   = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
export const githubProvider = new GithubAuthProvider();

// ── Premium types ─────────────────────────────────────────────────────────────
export type PremiumPlan = "monthly" | "yearly" | "lifetime";
export interface PremiumData {
  isPremium: boolean;
  plan: PremiumPlan | null;
  expiresAt: number | null;  // timestamp ms, null = lifetime
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  purchasedAt?: number;
}

// Check if user is currently premium (expiry-aware)
export function isPremiumActive(data: PremiumData | null): boolean {
  if (!data || !data.isPremium) return false;
  if (data.expiresAt === null) return true;  // lifetime
  return Date.now() < data.expiresAt;
}

async function ensureDoc(user: User, displayName?: string) {
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      uid: user.uid, email: user.email,
      displayName: displayName || user.displayName || "Viewer",
      photoURL: user.photoURL || null, watchlist: [],
      premium: { isPremium: false, plan: null, expiresAt: null },
      createdAt: serverTimestamp(),
    });
  }
}

export const signUpWithEmail = async (email: string, password: string, name: string) => {
  const c = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(c.user, { displayName: name });
  await ensureDoc(c.user, name);
  return c.user;
};
export const signInWithEmail  = async (email: string, password: string) => { const c = await signInWithEmailAndPassword(auth, email, password); return c.user; };
export const signInWithGoogle = async () => { const c = await signInWithPopup(auth, googleProvider); await ensureDoc(c.user); return c.user; };
export const signInWithGithub = async () => { const c = await signInWithPopup(auth, githubProvider); await ensureDoc(c.user); return c.user; };
export const logout           = () => signOut(auth);
export const resetPassword    = (email: string) => sendPasswordResetEmail(auth, email);

// ── Watchlist ─────────────────────────────────────────────────────────────────
export const addToWatchlist = async (uid: string, item: Omit<WatchlistItem, "addedAt">) =>
  updateDoc(doc(db, "users", uid), { watchlist: arrayUnion({ ...item, addedAt: Date.now() }) });

export const removeFromWatchlist = async (uid: string, id: number, mediaType: string) => {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return;
  const updated = (snap.data().watchlist || []).filter(
    (w: WatchlistItem) => !(w.id === id && w.mediaType === mediaType)
  );
  await updateDoc(doc(db, "users", uid), { watchlist: updated });
};

export const getWatchlist = async (uid: string): Promise<WatchlistItem[]> => {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? (snap.data().watchlist || []) : [];
};

// ── Premium ───────────────────────────────────────────────────────────────────
export const getPremiumData = async (uid: string): Promise<PremiumData | null> => {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? (snap.data().premium || null) : null;
};

export const setPremium = async (uid: string, data: Partial<PremiumData>) =>
  updateDoc(doc(db, "users", uid), { premium: data });

export { onAuthStateChanged, onSnapshot, type User };

// ── Admin helpers ─────────────────────────────────────────────────────────────
export const ADMIN_EMAILS = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || "")
  .split(",").map(e => e.trim().toLowerCase()).filter(Boolean);

export const isAdmin = (email: string | null) =>
  !!email && ADMIN_EMAILS.includes(email.toLowerCase());
