"use client";
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import {
  auth, db, onAuthStateChanged, addToWatchlist, removeFromWatchlist,
  getUserWatchlist, type User, type WatchlistItemFS,
} from "@/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  watchlist: WatchlistItemFS[];
  toggleWatchlist: (item: Omit<WatchlistItemFS, "addedAt">) => Promise<boolean>;
  isInWatchlist: (id: number, mediaType: string) => boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null, loading: true, watchlist: [],
  toggleWatchlist: async () => false,
  isInWatchlist: () => false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [watchlist, setWatchlist] = useState<WatchlistItemFS[]>([]);

  useEffect(() => {
    let unsubFirestore: (() => void) | undefined;

    const unsubAuth = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setLoading(false);
      if (unsubFirestore) { unsubFirestore(); unsubFirestore = undefined; }

      if (u) {
        const wl = await getUserWatchlist(u.uid);
        setWatchlist(wl);
        unsubFirestore = onSnapshot(doc(db, "users", u.uid), (snap) => {
          if (snap.exists()) setWatchlist(snap.data().watchlist || []);
        });
      } else {
        setWatchlist([]);
      }
    });

    return () => { unsubAuth(); if (unsubFirestore) unsubFirestore(); };
  }, []);

  const toggleWatchlist = useCallback(async (item: Omit<WatchlistItemFS, "addedAt">) => {
    if (!user) return false;
    const exists = watchlist.some(w => w.id === item.id && w.mediaType === item.mediaType);
    if (exists) await removeFromWatchlist(user.uid, item.id, item.mediaType);
    else await addToWatchlist(user.uid, item);
    return true;
  }, [user, watchlist]);

  const isInWatchlist = useCallback(
    (id: number, mediaType: string) => watchlist.some(w => w.id === id && w.mediaType === mediaType),
    [watchlist]
  );

  return (
    <AuthContext.Provider value={{ user, loading, watchlist, toggleWatchlist, isInWatchlist }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuthContext = () => useContext(AuthContext);
