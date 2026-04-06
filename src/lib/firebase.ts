import { initializeApp, getApps } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  GithubAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  serverTimestamp,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyDJ-xekgVrAwTzI_Mwskkff4QT1p_RYFzQ",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "faynx-streamx.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "faynx-streamx",
  storageBucket: "faynx-streamx.appspot.com",
  messagingSenderId: "auto",
  appId: "auto",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
export const githubProvider = new GithubAuthProvider();

// ── Auth helpers ──────────────────────────────────────────────────────────────
export async function signUpWithEmail(email: string, password: string, displayName: string) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName });
  await createUserDoc(cred.user, displayName);
  return cred.user;
}

export async function signInWithEmail(email: string, password: string) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function signInWithGoogle() {
  const cred = await signInWithPopup(auth, googleProvider);
  await createUserDoc(cred.user, cred.user.displayName || "");
  return cred.user;
}

export async function signInWithGithub() {
  const cred = await signInWithPopup(auth, githubProvider);
  await createUserDoc(cred.user, cred.user.displayName || "");
  return cred.user;
}

export async function logout() {
  await signOut(auth);
}

export async function resetPassword(email: string) {
  await sendPasswordResetEmail(auth, email);
}

// ── Firestore user doc ────────────────────────────────────────────────────────
async function createUserDoc(user: User, displayName: string) {
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      uid: user.uid,
      email: user.email,
      displayName: displayName || user.displayName || "Viewer",
      photoURL: user.photoURL || null,
      watchlist: [],
      createdAt: serverTimestamp(),
    });
  }
}

// ── Watchlist (Firestore) ─────────────────────────────────────────────────────
export interface WatchlistItemFS {
  id: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  addedAt: number;
}

export async function addToWatchlist(uid: string, item: Omit<WatchlistItemFS, "addedAt">) {
  const ref = doc(db, "users", uid);
  const entry: WatchlistItemFS = { ...item, addedAt: Date.now() };
  await updateDoc(ref, { watchlist: arrayUnion(entry) });
}

export async function removeFromWatchlist(uid: string, id: number, mediaType: string) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const data = snap.data();
  const updated = (data.watchlist || []).filter(
    (w: WatchlistItemFS) => !(w.id === id && w.mediaType === mediaType)
  );
  await updateDoc(ref, { watchlist: updated });
}

export async function getUserWatchlist(uid: string): Promise<WatchlistItemFS[]> {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return [];
  return snap.data().watchlist || [];
}

export { onAuthStateChanged, type User };
