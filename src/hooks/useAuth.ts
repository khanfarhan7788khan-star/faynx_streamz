"use client";
import { useState, useEffect, useCallback } from "react";
import {
  auth,
  db,
  onAuthStateChanged,
  addToWatchlist,
  removeFromWatchlist,
  getUserWatchlist,
  type User,
  type WatchlistItemFS,
} from "@/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";

interface AuthState {
  user: User | null;
  loading: boolean;
  watchlist: WatchlistItemFS[];
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({ user: null, loading: true, watchlist: [] });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const wl = await getUserWatchlist(user.uid);
        setState({ user, loading: false, watchlist: wl });

        // Live watchlist sync
        const unsub2 = onSnapshot(doc(db, "users", user.uid), (snap) => {
          if (snap.exists()) {
            setState(prev => ({ ...prev, watchlist: snap.data().watchlist || [] }));
          }
        });
        return () => unsub2();
      } else {
        setState({ user: null, loading: false, watchlist: [] });
      }
    });
    return () => unsub();
  }, []);

  const toggleWatchlist = useCallback(
    async (item: Omit<WatchlistItemFS, "addedAt">) => {
      if (!state.user) return false; // not logged in
      const exists = state.watchlist.some(
        (w) => w.id === item.id && w.mediaType === item.mediaType
      );
      if (exists) {
        await removeFromWatchlist(state.user.uid, item.id, item.mediaType);
      } else {
        await addToWatchlist(state.user.uid, item);
      }
      return true;
    },
    [state.user, state.watchlist]
  );

  const isInWatchlist = useCallback(
    (id: number, mediaType: string) =>
      state.watchlist.some((w) => w.id === id && w.mediaType === mediaType),
    [state.watchlist]
  );

  return { ...state, toggleWatchlist, isInWatchlist };
}
