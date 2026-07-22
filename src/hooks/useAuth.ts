"use client";

import { useState, useEffect, useCallback } from "react";
import {
  auth,
  db,
  onAuthStateChanged,
  addToWatchlist,
  removeFromWatchlist,
  getWatchlist,
  type User,
} from "@/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";
import type { WatchlistItem } from "@/types";

interface AuthState {
  user: User | null;
  loading: boolean;
  watchlist: WatchlistItem[];
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    watchlist: [],
  });

  useEffect(() => {
    let unsubSnapshot: (() => void) | undefined;

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (unsubSnapshot) {
        unsubSnapshot();
        unsubSnapshot = undefined;
      }

      if (user) {
        try {
          const watchlist = await getWatchlist(user.uid);

          setState({
            user,
            loading: false,
            watchlist,
          });

          unsubSnapshot = onSnapshot(doc(db, "users", user.uid), (snap) => {
            if (snap.exists()) {
              setState((prev) => ({
                ...prev,
                watchlist: (snap.data().watchlist || []) as WatchlistItem[],
              }));
            }
          });
        } catch (error) {
          console.error("Failed to load watchlist:", error);

          setState({
            user,
            loading: false,
            watchlist: [],
          });
        }
      } else {
        setState({
          user: null,
          loading: false,
          watchlist: [],
        });
      }
    });

    return () => {
      unsubAuth();
      if (unsubSnapshot) unsubSnapshot();
    };
  }, []);

  const toggleWatchlist = useCallback(
    async (item: Omit<WatchlistItem, "addedAt">) => {
      if (!state.user) return false;

      const exists = state.watchlist.some(
        (w) => w.id === item.id && w.mediaType === item.mediaType
      );

      try {
        if (exists) {
          await removeFromWatchlist(
            state.user.uid,
            item.id,
            item.mediaType
          );
        } else {
          await addToWatchlist(state.user.uid, item);
        }

        return true;
      } catch (error) {
        console.error("Failed to update watchlist:", error);
        return false;
      }
    },
    [state.user, state.watchlist]
  );

  const isInWatchlist = useCallback(
    (id: number, mediaType: string) =>
      state.watchlist.some(
        (w) => w.id === id && w.mediaType === mediaType
      ),
    [state.watchlist]
  );

  return {
    ...state,
    toggleWatchlist,
    isInWatchlist,
  };
}